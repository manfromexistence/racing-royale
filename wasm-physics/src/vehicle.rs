//! 4-wheel Pacejka Magic Formula vehicle dynamics.
//!
//! Runs at a fixed 120 Hz internal substep and produces a flat, interpolation-ready
//! state buffer for the JS renderer (no per-frame JS object allocations).

pub const NUM_WHEELS: usize = 4;
pub const STATE_STRIDE: usize = 64;

// ---- Chassis ----
pub const MASS: f32 = 1400.0;
const INERTIA_Z: f32 = 2100.0;
const CG_H: f32 = 0.55;
const GRAVITY: f32 = 9.81;
const WHEELBASE: f32 = 2.76;
const CG_FRONT: f32 = 1.30; // CG to front axle (x offset)
const CG_REAR: f32 = 1.46; // CG to rear axle
const TRACK: f32 = 1.56;
const WHEEL_R: f32 = 0.35;
const WHEEL_I: f32 = 1.35;

// ---- Drivetrain ----
const GEAR_COUNT: usize = 6;
const GEARS: [f32; GEAR_COUNT] = [3.30, 2.12, 1.52, 1.15, 0.92, 0.78];
const REVERSE_RATIO: f32 = 3.10;
const FINAL_DRIVE: f32 = 3.60;
const PEAK_TORQUE: f32 = 330.0;
const IDLE_RPM: f32 = 900.0;
const REDLINE_RPM: f32 = 7400.0;

// ---- Tire model tuning (Pacejka) ----
const MU_FRONT: f32 = 1.42;
const MU_REAR: f32 = 1.36;
const MU_REAR_HANDBRAKE: f32 = 0.50;
const B_F: f32 = 9.6;
const C_F: f32 = 1.38;
const E_F: f32 = 0.94;
const B_R: f32 = 9.1;
const C_R: f32 = 1.42;
const E_R: f32 = 1.06; // forgiving post-peak curvature for controllable drift
const B_X: f32 = 11.0;
const C_X: f32 = 1.60;
const E_X: f32 = 0.90;

#[inline]
fn pacejka(x: f32, b: f32, c: f32, d: f32, e: f32) -> f32 {
    let bx = b * x;
    d * (c * (bx - e * (bx - bx.atan())).atan()).sin()
}

#[derive(Clone, Copy, Default)]
pub struct WheelState {
    pub spin_angle: f32,
    pub omega: f32,
    pub slip_ratio: f32,
    pub slip_angle: f32,
    pub slip_intensity: f32,
    pub fz: f32,
    pub compression: f32,
    pub steer: f32,
}

#[derive(Clone, Copy, PartialEq)]
enum AutoShift {
    None,
    ShiftUp,
    ShiftDown,
}

pub struct Vehicle {
    pub wheelbase: f32,
    pub track: f32,
    pub front_track: f32,
    // Pose / motion
    pub x: f32,
    pub z: f32,
    pub heading: f32,
    pub prev_x: f32,
    pub prev_z: f32,
    pub prev_heading: f32,
    pub v_long: f32,
    pub v_lat: f32,
    pub yaw_rate: f32,

    // Render/UI outputs
    pub wheels: [WheelState; NUM_WHEELS],
    pub rpm: f32,
    pub gear: f32, // -1 = reverse, 0 = neutral, 1..6
    pub steer_angle: f32,
    pub drift_angle: f32,
    pub long_accel: f32,
    pub lat_accel: f32,
    pub speed_mps: f32,

    // Inputs
    pub throttle: f32,
    pub steer_input: f32,
    pub handbrake: f32,
    pub is_wrecked: bool,

    // Config synced from the JS speed preset
    pub speed_cap: f32,
    pub accel_scale: f32,
    pub brake_scale: f32,

    // Internal drivetrain state
    gear_index: usize, // 0 = reverse, 1..=6 forward
    shift_timer: f32,
    shift_pending: AutoShift,
    wheel_omega: [f32; NUM_WHEELS],
}

impl Vehicle {
    pub fn new() -> Self {
        Self {
            wheelbase: WHEELBASE,
            track: TRACK,
            front_track: TRACK,
            x: 0.0,
            z: 0.0,
            heading: 0.0,
            prev_x: 0.0,
            prev_z: 0.0,
            prev_heading: 0.0,
            v_long: 0.0,
            v_lat: 0.0,
            yaw_rate: 0.0,
            wheels: [WheelState::default(); NUM_WHEELS],
            rpm: IDLE_RPM,
            gear: 0.0,
            steer_angle: 0.0,
            drift_angle: 0.0,
            long_accel: 0.0,
            lat_accel: 0.0,
            speed_mps: 0.0,
            throttle: 0.0,
            steer_input: 0.0,
            handbrake: 0.0,
            is_wrecked: false,
            speed_cap: 17.8816,
            accel_scale: 64.0,
            brake_scale: 80.0,
            gear_index: 1,
            shift_timer: 0.0,
            shift_pending: AutoShift::None,
            wheel_omega: [0.0; NUM_WHEELS],
        }
    }

    pub fn reset(&mut self, x: f32, z: f32, heading: f32) {
        self.x = x;
        self.z = z;
        self.heading = heading;
        self.prev_x = x;
        self.prev_z = z;
        self.prev_heading = heading;
        self.v_long = 0.0;
        self.v_lat = 0.0;
        self.yaw_rate = 0.0;
        self.rpm = IDLE_RPM;
        self.gear_index = 1;
        self.shift_timer = 0.0;
        self.shift_pending = AutoShift::None;
        self.wheel_omega = [0.0; NUM_WHEELS];
        for w in self.wheels.iter_mut() {
            *w = WheelState::default();
        }
        self.steer_angle = 0.0;
        self.drift_angle = 0.0;
        self.long_accel = 0.0;
        self.lat_accel = 0.0;
        self.speed_mps = 0.0;
    }

    pub fn world_velocity(&self) -> (f32, f32) {
        let (sh, ch) = self.heading.sin_cos();
        (
            self.v_long * sh + self.v_lat * ch,
            self.v_long * ch - self.v_lat * sh,
        )
    }

    /// One fixed 120 Hz substep.
    pub fn step(&mut self, dt: f32) {
        self.prev_x = self.x;
        self.prev_z = self.z;
        self.prev_heading = self.heading;

        let input_throttle = if self.is_wrecked { 0.0 } else { self.throttle.clamp(-1.0, 1.0) };
        let input_steer = if self.is_wrecked { 0.0 } else { self.steer_input.clamp(-1.0, 1.0) };
        let handbrake = if self.is_wrecked { 0.0 } else { self.handbrake.clamp(0.0, 1.0) };

        let speed = (self.v_long * self.v_long + self.v_lat * self.v_lat).sqrt();

        // ---- Steering (speed sensitive + subtle counter-steer / drift stability assist) ----
        let steer_max = (0.68 - 0.42 * (speed / (speed + 14.0))).max(0.16);
        // Slip angle of the chassis (beta). Positive = velocity points to the car's left.
        let beta = if speed > 2.5 {
            self.v_lat.atan2(self.v_long.abs().max(1.0))
        } else {
            0.0
        };
        // Counter-steer assist: gently point front wheels along the travel direction when sliding.
        let assist = if speed > 5.0 {
            let gain = if handbrake > 0.35 { 0.42 } else { 0.30 };
            (beta * gain).clamp(-0.36, 0.36)
        } else {
            0.0
        };
        let steer_target = (input_steer * steer_max + assist).clamp(-0.72, 0.72);
        // Snappy turn-in, even faster return-to-center / opposite-lock for keyboard steering.
        let steer_rate = if input_steer.abs() < 0.05 {
            26.0
        } else if input_steer * self.steer_angle < 0.0 {
            24.0
        } else {
            18.0
        };
        let steer_blend = 1.0 - (-steer_rate * dt).exp();
        self.steer_angle += (steer_target - self.steer_angle) * steer_blend;

        // ---- Ackermann steering angles ----
        let mut wheel_steer = [0.0f32; NUM_WHEELS];
        let tan_d = self.steer_angle.tan();
        if tan_d.abs() > 1e-4 {
            let turn_radius = self.wheelbase / tan_d;
            let half_track = self.front_track * 0.5;
            let inner = self.wheelbase / (turn_radius - half_track * self.steer_angle.signum());
            let outer = self.wheelbase / (turn_radius + half_track * self.steer_angle.signum());
            let dl = inner.atan();
            let dr = outer.atan();
            // Left wheel is index 0 (front-left), right wheel index 1 (front-right)
            if self.steer_angle >= 0.0 {
                wheel_steer[0] = dl;
                wheel_steer[1] = dr;
            } else {
                wheel_steer[1] = dl;
                wheel_steer[0] = dr;
            }
        } else {
            wheel_steer[0] = self.steer_angle;
            wheel_steer[1] = self.steer_angle;
        }

        // ---- Automatic gearbox ----
        let gear_ratio = if self.gear_index == 0 {
            REVERSE_RATIO
        } else {
            GEARS[(self.gear_index - 1).min(GEAR_COUNT - 1)]
        };
        let wheel_rpm = (self.v_long.abs() / WHEEL_R) * gear_ratio * FINAL_DRIVE * 60.0
            / (2.0 * core::f32::consts::PI);
        // Clutch slip at low speed keeps the engine off its stall floor
        let mut rpm = wheel_rpm.max(IDLE_RPM);
        if speed < 4.0 {
            rpm = rpm.max(IDLE_RPM + input_throttle.abs() * 1800.0);
        }
        rpm = rpm.clamp(IDLE_RPM, REDLINE_RPM);

        if self.shift_timer > 0.0 {
            self.shift_timer -= dt;
            if self.shift_timer <= 0.0 {
                match self.shift_pending {
                    AutoShift::ShiftUp => {
                        if self.gear_index < GEAR_COUNT {
                            self.gear_index += 1;
                        }
                    }
                    AutoShift::ShiftDown => {
                        if self.gear_index > 1 {
                            self.gear_index -= 1;
                        }
                    }
                    AutoShift::None => {}
                }
                self.shift_pending = AutoShift::None;
            }
        } else {
            // Shift hysteresis: up near redline, down only after falling well below peak torque
            if self.gear_index >= 1 && self.gear_index < GEAR_COUNT && rpm > 6600.0 && input_throttle > 0.0 {
                self.shift_timer = 0.22;
                self.shift_pending = AutoShift::ShiftUp;
            } else if self.gear_index > 1 && rpm < 2350.0 && input_throttle > 0.0 {
                self.shift_timer = 0.16;
                self.shift_pending = AutoShift::ShiftDown;
            }
        }
        let shifting = self.shift_timer > 0.0;

        // Reverse engagement
        if input_throttle < -0.05 && self.v_long < 0.8 && self.gear_index != 0 {
            self.gear_index = 0;
        } else if input_throttle > 0.05 && self.gear_index == 0 && self.v_long > -0.8 {
            self.gear_index = 1;
        }

        // ---- Engine torque ----
        let rpm_norm = ((rpm - 4300.0) / 4200.0).clamp(-1.0, 1.0);
        let torque_curve = (1.0 - rpm_norm * rpm_norm * 0.75).max(0.3);
        let mut engine_torque = PEAK_TORQUE * torque_curve * input_throttle.abs();
        // Speed presets above ~120 m/s are game-scale; scale engine output with the preset cap.
        let power_mult = (self.speed_cap / 90.0).max(1.0);
        engine_torque *= power_mult;

        let drive_torque_total = if shifting || self.gear_index == 0 || input_throttle <= 0.0 {
            0.0
        } else {
            engine_torque * gear_ratio * FINAL_DRIVE
        };

        // ---- Wheel loads: static + longitudinal/lateral weight transfer + downforce ----
        let fz_static_f = MASS * GRAVITY * CG_REAR / WHEELBASE;
        let fz_static_r = MASS * GRAVITY * CG_FRONT / WHEELBASE;
        let long_transfer = (MASS * self.long_accel * CG_H / self.wheelbase).clamp(-fz_static_f * 0.45, fz_static_r * 0.45);
        let lat_transfer = if self.track == 0.0 { 0.0 } else { (MASS * self.lat_accel * CG_H / self.track.max(1.0) * 0.5).clamp(-3000.0, 3000.0) };
        let downforce = (0.0012 * speed * speed).min(4000.0) * 0.5; // per axle
        let fz_front = (fz_static_f - long_transfer + downforce).max(120.0);
        let fz_rear = (fz_static_r + long_transfer + downforce).max(120.0);
        // lat_accel positive = acceleration to the left => load moves to the right wheels
        let fz_fl = (fz_front * 0.5 + lat_transfer).max(60.0);
        let fz_fr = (fz_front * 0.5 - lat_transfer).max(60.0);
        let fz_rl = (fz_rear * 0.5 + lat_transfer).max(60.0);
        let fz_rr = (fz_rear * 0.5 - lat_transfer).max(60.0);
        let wheel_fz = [fz_fl, fz_fr, fz_rl, fz_rr];

        // ---- Per-wheel tire forces ----
        let front = CG_FRONT * self.wheelbase / WHEELBASE;
        let rear = CG_REAR * self.wheelbase / WHEELBASE;
        let wheel_x = [front, front, -rear, -rear];
        let wheel_y = [self.front_track * 0.5, -self.front_track * 0.5, self.track * 0.5, -self.track * 0.5];

        let forward_brake = input_throttle < -0.05 && self.v_long > 0.8;
        let reverse_drive = self.gear_index == 0 && input_throttle < 0.0 && !shifting;

        let mut total_fx = 0.0;
        let mut total_fy = 0.0;
        let mut total_yaw_torque = 0.0;

        for i in 0..NUM_WHEELS {
            let is_front = i < 2;
            let is_rear = !is_front;
            let delta = wheel_steer[i];
            let (sin_d, cos_d) = delta.sin_cos();

            // Velocity at this wheel contact patch in body frame
            let vx_w = self.v_long - self.yaw_rate * wheel_y[i];
            let vy_w = self.v_lat + self.yaw_rate * wheel_x[i];
            // Rotate into wheel frame
            let wx = vx_w * cos_d + vy_w * sin_d;
            let wy = -vx_w * sin_d + vy_w * cos_d;

            let lock_rear = is_rear && handbrake > 0.35;

            // Low-speed regularization: denominator floor prevents tiny-speed spikes / NaNs
            let v_eps = 2.2;
            let kappa = (self.wheel_omega[i] * WHEEL_R - wx) / wx.abs().max(v_eps);

            let alpha = (wy / wx.abs().max(1.6)).atan();

            let mu = if is_front {
                MU_FRONT
            } else if lock_rear {
                MU_REAR_HANDBRAKE
            } else {
                MU_REAR
            };
            // Grip falls off slightly on very low-friction (wet) surfaces — not modelled; keep constant.
            let fz = wheel_fz[i];
            let d_x = mu * fz * 1.05;
            let d_y = mu * fz;

            let fx_raw = pacejka(kappa, B_X, C_X, d_x, E_X);
            let fy_raw = if is_front {
                -pacejka(alpha, B_F, C_F, d_y, E_F)
            } else {
                -pacejka(alpha, B_R, C_R, d_y, E_R)
            };

            // Combined-slip friction ellipse clamp (preserves drift feel without blowing the circle)
            let mag = (fx_raw * fx_raw + fy_raw * fy_raw).sqrt();
            let max_grip = d_y.max(d_x) * 1.06;
            let (fx, fy) = if mag > max_grip && mag > 1e-3 {
                let s = max_grip / mag;
                (fx_raw * s, fy_raw * s)
            } else {
                (fx_raw, fy_raw)
            };

            // ---- Wheel rotational dynamics ----
            if lock_rear {
                self.wheel_omega[i] = 0.0;
            } else {
                let drive = if is_rear {
                    if reverse_drive {
                        -engine_torque * REVERSE_RATIO * FINAL_DRIVE * 0.5
                    } else {
                        drive_torque_total * 0.5
                    }
                } else {
                    0.0
                };
                let brake_dir = if self.wheel_omega[i].abs() > 0.2 {
                    self.wheel_omega[i].signum()
                } else if wx.abs() > 0.2 {
                    wx.signum()
                } else {
                    0.0
                };
                let brake_req = if forward_brake || (input_throttle.abs() < 0.05 && self.v_long * self.v_long > 0.01) {
                    // Brake pressure blends from input when opposing motion, otherwise engine braking
                    let pedal = if forward_brake { input_throttle.abs() } else { 0.06 };
                    let share = if is_front { 0.62 } else { 0.38 };
                    self.brake_scale.min(9000.0) * pedal * share
                } else {
                    0.0
                };
                let brake = brake_dir * brake_req;
                let traction = fx * WHEEL_R;
                let mut new_omega = self.wheel_omega[i] + (drive - brake - traction) / WHEEL_I * dt;
                // Prevent brake torque from reversing the wheel through zero (stops jitter at rest)
                if brake_req > 0.0 && self.wheel_omega[i] * new_omega < 0.0 && drive.abs() < brake_req {
                    new_omega = 0.0;
                }
                if !new_omega.is_finite() {
                    new_omega = 0.0;
                }
                self.wheel_omega[i] = new_omega.clamp(-420.0, 420.0);
            }

            // Combine into body frame
            let body_fx = fx * cos_d - fy * sin_d;
            let body_fy = fx * sin_d + fy * cos_d;
            total_fx += body_fx;
            total_fy += body_fy;
            total_yaw_torque += wheel_x[i] * body_fy - wheel_y[i] * body_fx;

            // Per-wheel outputs
            let slip_intensity = ((kappa / 0.16).powi(2) + (alpha / 0.14).powi(2)).sqrt().clamp(0.0, 3.0);
            let load_ratio = (wheel_fz[i] / (MASS * GRAVITY * 0.25)).clamp(0.0, 2.5);
            let w = &mut self.wheels[i];
            w.omega = self.wheel_omega[i];
            w.slip_ratio = kappa;
            w.slip_angle = alpha;
            w.slip_intensity = slip_intensity;
            w.fz = fz;
            w.steer = delta;
            // Suspension compression (metres) derived from dynamic load
            w.compression = ((load_ratio - 1.0) * 0.055).clamp(-0.07, 0.09);
            w.spin_angle = (w.spin_angle + w.omega * dt) % (core::f32::consts::TAU);
        }

        // ---- Longitudinal / lateral force bookkeeping + aero/rolling resistance ----
        let drag_accel = -0.00055 * self.v_long * self.v_long.abs();
        let rolling = if input_throttle.abs() < 0.02 && speed > 0.2 {
            -0.22 * self.v_long.signum()
        } else {
            0.0
        };

        let fx_total = total_fx / MASS + drag_accel + rolling;
        let fy_total = total_fy / MASS;

        // Drift stability assist: damp yaw when sliding, but loosen it under handbrake so the rear steps out
        let yaw_assist = if speed > 6.0 {
            let slide = beta.abs();
            let mut damping = 0.28 + slide * 0.85;
            if handbrake > 0.35 {
                damping *= 0.40;
            }
            -self.yaw_rate * damping.min(1.4)
        } else {
            0.0
        };
        let yaw_accel = total_yaw_torque / INERTIA_Z + yaw_assist;

        // Body-frame integration (rotating frame: Coriolis terms couple v_long / v_lat)
        let prev_v_long = self.v_long;
        let prev_yaw = self.yaw_rate;
        self.v_long += (fx_total + self.yaw_rate * self.v_lat) * dt;
        self.v_lat += (fy_total - self.yaw_rate * self.v_long) * dt;
        self.yaw_rate += yaw_accel * dt;

        // Low-speed regularization: no creeping / jitter at 0 MPH
        if speed < 0.45 && input_throttle.abs() < 0.02 {
            let decay = (-9.0 * dt).exp();
            self.v_long *= decay;
            self.v_lat *= decay;
            self.yaw_rate *= decay;
            if speed < 0.06 {
                self.v_long = 0.0;
                self.v_lat = 0.0;
                self.yaw_rate = 0.0;
            }
        }
        if !self.v_long.is_finite() {
            self.v_long = 0.0;
        }
        if !self.v_lat.is_finite() {
            self.v_lat = 0.0;
        }
        if !self.yaw_rate.is_finite() {
            self.yaw_rate = 0.0;
        }

        // Speed limit honouring the HUD preset (applies to both directions)
        let cap = self.speed_cap.max(1.0);
        if self.v_long > cap {
            self.v_long = cap;
        } else if self.v_long < -cap * 0.35 {
            self.v_long = -cap * 0.35;
        }

        // Heading + world-space position integration
        self.heading += self.yaw_rate * dt;
        if self.heading > core::f32::consts::PI {
            self.heading -= core::f32::consts::TAU;
        } else if self.heading < -core::f32::consts::PI {
            self.heading += core::f32::consts::TAU;
        }
        let (sh, ch) = self.heading.sin_cos();
        let world_vx = self.v_long * sh + self.v_lat * ch;
        let world_vz = self.v_long * ch - self.v_lat * sh;
        self.x += world_vx * dt;
        self.z += world_vz * dt;

        // Filtered accelerations for weight transfer / chassis pitch & roll
        let raw_long_accel = (self.v_long - prev_v_long) / dt;
        self.long_accel += (raw_long_accel.clamp(-60.0, 60.0) - self.long_accel) * (1.0 - (-12.0 * dt).exp());
        let raw_lat_accel = self.v_long * self.yaw_rate;
        self.lat_accel += (raw_lat_accel.clamp(-80.0, 80.0) - self.lat_accel) * (1.0 - (-12.0 * dt).exp());

        self.rpm = rpm;
        self.gear = if self.gear_index == 0 {
            -1.0
        } else {
            self.gear_index as f32
        };
        self.speed_mps = (self.v_long * self.v_long + self.v_lat * self.v_lat).sqrt();
        self.drift_angle = if speed > 3.0 {
            beta
        } else {
            0.0
        };
        self.yaw_rate = self.yaw_rate.clamp(-6.0, 6.0);
        let _ = prev_yaw;
    }

    /// Default (non-interpolated) in-place values, used when writing a reset state.
    pub fn write_state(&self, out: &mut [f32], alpha: f32) {
        let a = alpha.clamp(0.0, 1.0);
        let mut d_heading = self.heading - self.prev_heading;
        if d_heading > core::f32::consts::PI {
            d_heading -= core::f32::consts::TAU;
        } else if d_heading < -core::f32::consts::PI {
            d_heading += core::f32::consts::TAU;
        }
        let rx = self.prev_x + (self.x - self.prev_x) * a;
        let rz = self.prev_z + (self.z - self.prev_z) * a;
        let rh = self.prev_heading + d_heading * a;

        out[0] = rx;
        out[1] = 0.0; // y filled by JS ground height
        out[2] = rz;
        out[3] = rh;
        out[4] = self.v_long;
        let (vx, vz) = self.world_velocity();
        out[5] = vx;
        out[6] = vz;
        out[7] = self.yaw_rate;
        out[8] = self.rpm;
        out[9] = self.gear;
        out[10] = self.drift_angle;
        out[11] = self.steer_angle;
        out[12] = self.throttle;
        out[13] = self.handbrake;
        out[14] = self.speed_mps;
        out[15] = self.long_accel;
        out[16] = self.lat_accel;
        // Wheels at offset 20, 8 floats each: spin, omega, kappa, alpha, slipIntensity, fz, compression, steer
        for i in 0..NUM_WHEELS {
            let base = 20 + i * 8;
            let w = &self.wheels[i];
            out[base] = w.spin_angle;
            out[base + 1] = w.omega;
            out[base + 2] = w.slip_ratio;
            out[base + 3] = w.slip_angle;
            out[base + 4] = w.slip_intensity;
            out[base + 5] = w.fz;
            out[base + 6] = w.compression;
            out[base + 7] = w.steer;
        }
        // Remaining tail slots stay zero for forward compatibility.
        for v in out[52..STATE_STRIDE].iter_mut() {
            *v = 0.0;
        }
    }
}
