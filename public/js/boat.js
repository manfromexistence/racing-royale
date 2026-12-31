import { marine } from './fleet-profiles.js';
import * as THREE from 'three/webgpu';
import {
  Fn,
  float,
  vec2,
  vec3,
  uniform,
  attribute,
  positionLocal,
  positionWorld,
  normalWorld,
  cameraPosition,
  uv,
  time,
  sin,
  cos,
  abs,
  floor,
  fract,
  min,
  max,
  clamp,
  mix,
  smoothstep,
  pow,
  dot,
  length
} from 'three/tsl';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { LoftGeometry } from 'three/addons/geometries/LoftGeometry.js';

// Multi-part procedural 3D NYC Harbor Speedboat / Coastal Patrol Cruiser:
// Deep-V planing hull with chine strakes, flared bow, teak cockpit deck, helm console,
// bolster seats, wrap-around tinted marine windshield, stainless radar arch with GPS dome,
// navigation strobes, twin outboard propulsion pods, spinning twin propellers, and dynamic water wake.

function createSuperellipseLoft(profile, radialSegments = 32, caps = [true, true]) {
  const segs = Math.max(8, radialSegments);
  const sections = profile.map((row) => {
    const [z, cx = 0, cy = 0, rx = 1, ry = 1, expTop = 1.2, expBot = 1.2, deadrise = 0.5, flare = 0.85] = row;
    const ring = [];
    for (let i = 0; i < segs; i++) {
      // Wind counter-clockwise so outward normals face away from hull center
      const theta = (i / segs) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const exp = sinT >= 0 ? expTop : expBot;
      const p = Math.max(0.35, 2.0 / Math.max(0.5, exp));
      const sx = Math.sign(cosT) * Math.pow(Math.abs(cosT), p) * Math.max(0.02, rx);
      let sy = Math.sign(sinT) * Math.pow(Math.abs(sinT), p) * Math.max(0.02, ry);
      if (sinT < 0) {
        // Deep-V hull keel shaping on bottom half
        const keelFactor = 1.0 - Math.abs(cosT) * (1.0 - deadrise);
        sy *= keelFactor;
      } else {
        // Bow flare on upper freeboard
        const flareScale = 1.0 + Math.max(0, sinT) * (flare - 0.8) * 0.35;
        sy *= flareScale;
      }
      ring.push(new THREE.Vector3(cx + sx, cy + sy, z));
    }
    return ring.reverse();
  });

  return new LoftGeometry(sections, {
    capStart: Boolean(caps[0]),
    capEnd: Boolean(caps[1])
  });
}

function paintParts(parts) {
  const painted = [];
  const tmpColor = new THREE.Color();

  for (const item of parts) {
    if (!item || !item.geo) continue;
    const g = item.geo.index ? item.geo : mergeVertices(item.geo);
    const count = g.attributes.position.count;
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }
    if (!g.attributes.uv) {
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    }
    tmpColor.setHex(item.col ?? 0xffffff);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      colors[i3] = tmpColor.r;
      colors[i3 + 1] = tmpColor.g;
      colors[i3 + 2] = tmpColor.b;
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    painted.push(g);
  }

  return mergeGeometries(painted, false);
}

let _boatLoftedMat = null;

function createLoftedBoatMaterial() {
  if (_boatLoftedMat) return _boatLoftedMat;

  const mat = new THREE.MeshStandardNodeMaterial({
    roughness: 0.24,
    metalness: 0.42
  });

  mat.colorNode = Fn(() => {
    const vColor = attribute('color', 'vec3');
    const N = normalWorld.normalize();
    const V = cameraPosition.sub(positionWorld).normalize();
    const p = positionLocal;

    // Detect dark tinted marine windshield glass by its blue-charcoal vertex color (keep smoothstep low < high for WGSL)
    const isLowR = float(1.0).sub(smoothstep(0.14, 0.28, vColor.r));
    const isLowG = float(1.0).sub(smoothstep(0.18, 0.32, vColor.g));
    const isGlass = isLowR.mul(isLowG);
    const fresnel = pow(float(1.0).sub(max(N.dot(V), float(0.0))), float(3.0));

    const skyReflect = vec3(0.42, 0.68, 0.96);
    const horizonReflect = vec3(0.86, 0.94, 1.0);
    const reflGrad = smoothstep(-0.15, 0.55, N.y);
    const glassReflect = mix(horizonReflect, skyReflect, reflGrad);

    // Waterline spray & glossy marine gelcoat sheen on hull sides
    const hullSheen = smoothstep(-0.2, 0.85, p.y).mul(fresnel).mul(0.22);
    const bodyBase = vColor.add(vec3(0.05, 0.08, 0.12).mul(hullSheen));

    const glassCol = mix(vColor, glassReflect, clamp(fresnel.mul(0.82).add(0.18), 0.0, 0.92));
    return mix(bodyBase, glassCol, isGlass);
  })();

  _boatLoftedMat = mat;
  return mat;
}

function buildBoatBodyGeometry() {
  const C = {
    hullWhite:     0xf4f7fb, // High-gloss marine gelcoat white
    hullNavy:      0x0e294b, // Deep Harbor Patrol navy blue hull stripe
    hullBottom:    0x0b1624, // Anti-fouling dark graphite bottom hull
    accentCyan:    0x00b4d8, // Coast Guard / Harbor racing cyan accent stripe
    accentGold:    0xf59e0b, // High-visibility safety amber/gold stripe
    rubRail:       0x14181f, // Heavy-duty rubber gunwale fender
    teakDeck:      0x8c5832, // Warm marine teak cockpit decking
    cockpitGray:   0xd8dfe8, // Non-skid fiberglass inner liner
    consoleDark:   0x1b222c, // Carbon/slate helm console & instrument dash
    seatLeather:   0x252f3d, // Marine vinyl bolster upholstery
    seatTrim:      0xe63946, // Racing red seat piping
    glass:         0x122235, // Raked tinted polycarbonate windshield
    chrome:        0xdce3ec, // Polished 316 marine stainless steel
    engineCowling: 0x161c24, // Twin V8 outboard motor cowlings
    navRed:        0xff2a2a, // Port navigation light
    navGreen:      0x10b981, // Starboard navigation light
    searchlight:   0xfff6d6  // High-output halogen marine searchlights
  };

  // 1. DEEP-V PLANING HULL (Lower anti-fouling hull + flared bow + chine strakes)
  // Boat faces +Z (bow at z = +4.45, stern transom at z = -3.85)
  const lowerHull = createSuperellipseLoft([
    [ -3.85, 0.0, -0.18, 1.38, 0.54, 1.28, 1.28, 0.25, 0.65 ],
    [ -2.60, 0.0, -0.22, 1.48, 0.58, 1.25, 1.25, 0.28, 0.70 ],
    [ -0.80, 0.0, -0.24, 1.54, 0.60, 1.22, 1.22, 0.30, 0.72 ],
    [  1.10, 0.0, -0.20, 1.42, 0.62, 1.18, 1.18, 0.32, 0.78 ],
    [  2.65, 0.0, -0.08, 1.02, 0.64, 1.12, 1.12, 0.36, 0.85 ],
    [  3.80, 0.0,  0.14, 0.44, 0.58, 1.05, 1.05, 0.42, 0.90 ],
    [  4.42, 0.0,  0.42, 0.05, 0.32, 1.00, 1.00, 0.48, 0.95 ]
  ], 32, [true, true]);

  // 2. UPPER FREEBOARD HULL & FLARED BOW DECK (Navy & White topsides)
  const upperHull = createSuperellipseLoft([
    [ -3.82, 0.0, 0.48, 1.44, 0.46, 1.35, 1.35, 0.75, 0.85 ],
    [ -2.40, 0.0, 0.50, 1.54, 0.48, 1.32, 1.32, 0.75, 0.85 ],
    [ -0.50, 0.0, 0.54, 1.60, 0.52, 1.28, 1.28, 0.72, 0.85 ],
    [  1.30, 0.0, 0.60, 1.50, 0.54, 1.22, 1.22, 0.68, 0.86 ],
    [  2.85, 0.0, 0.68, 1.12, 0.50, 1.15, 1.15, 0.64, 0.88 ],
    [  3.95, 0.0, 0.76, 0.52, 0.38, 1.08, 1.08, 0.58, 0.92 ],
    [  4.52, 0.0, 0.82, 0.06, 0.14, 1.00, 1.00, 0.52, 0.96 ]
  ], 32, [true, true]);

  // 3. HEAVY-DUTY GUNWALE RUB-RAIL BAND AROUND PERIMETER
  const rubRail = createSuperellipseLoft([
    [ -3.86, 0.0, 0.62, 1.49, 0.09, 1.38, 1.38, 0.82, 0.82 ],
    [ -1.80, 0.0, 0.66, 1.59, 0.09, 1.34, 1.34, 0.82, 0.82 ],
    [  0.60, 0.0, 0.72, 1.61, 0.09, 1.28, 1.28, 0.82, 0.82 ],
    [  2.60, 0.0, 0.80, 1.22, 0.08, 1.18, 1.18, 0.80, 0.80 ],
    [  4.00, 0.0, 0.86, 0.56, 0.07, 1.10, 1.10, 0.78, 0.78 ],
    [  4.56, 0.0, 0.90, 0.08, 0.06, 1.00, 1.00, 0.75, 0.75 ]
  ], 28, [true, true]);

  // 4. RACING CYAN & GOLD SHEER STRIPE
  const sheerStripe = createSuperellipseLoft([
    [ -3.80, 0.0, 0.42, 1.46, 0.12, 1.35, 1.35, 0.80, 0.80 ],
    [ -1.50, 0.0, 0.46, 1.57, 0.13, 1.32, 1.32, 0.80, 0.80 ],
    [  1.00, 0.0, 0.52, 1.52, 0.13, 1.24, 1.24, 0.78, 0.78 ],
    [  2.90, 0.0, 0.62, 1.10, 0.11, 1.15, 1.15, 0.74, 0.74 ],
    [  4.15, 0.0, 0.72, 0.36, 0.08, 1.05, 1.05, 0.70, 0.70 ]
  ], 24, [true, true]);

  // 5. TEAK COCKPIT SOLE & FOREDECK SUNPAD
  const teakCockpit = new THREE.BoxGeometry(2.38, 0.12, 4.45);
  teakCockpit.translate(0, 0.56, -0.95);

  const foredeckPad = createSuperellipseLoft([
    [ 1.35, 0.0, 0.88, 1.18, 0.10, 1.25, 1.25, 0.85, 0.85 ],
    [ 2.60, 0.0, 0.92, 0.88, 0.10, 1.18, 1.18, 0.85, 0.85 ],
    [ 3.65, 0.0, 0.95, 0.40, 0.08, 1.08, 1.08, 0.85, 0.85 ]
  ], 20, [true, true]);

  // 6. RAKED WRAP-AROUND TINTED POLYCARBONATE WINDSHIELD
  const windshield = createSuperellipseLoft([
    [ -0.55, 0.0, 1.12, 1.28, 0.36, 1.32, 1.32, 0.82, 0.82 ],
    [  0.25, 0.0, 1.18, 1.26, 0.42, 1.28, 1.28, 0.78, 0.78 ],
    [  1.05, 0.0, 1.06, 1.16, 0.28, 1.20, 1.20, 0.72, 0.72 ],
    [  1.42, 0.0, 0.92, 0.92, 0.08, 1.12, 1.12, 0.65, 0.65 ]
  ], 24, [true, true]);

  // 7. HELM CONSOLE, INSTRUMENT POD & CAPTAIN/PASSENGER BOLSTER SEATS
  const helmConsole = new THREE.BoxGeometry(1.85, 0.68, 0.95);
  helmConsole.translate(0, 0.88, 0.45);

  const steeringWheel = new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16);
  steeringWheel.rotateX(Math.PI * 0.32);
  steeringWheel.translate(0.48, 1.12, 0.02);

  const seatParts = [];
  for (const side of [-0.54, 0.54]) {
    const cushion = new THREE.BoxGeometry(0.62, 0.18, 0.62);
    cushion.translate(side, 0.84, -0.55);
    const backrest = new THREE.BoxGeometry(0.60, 0.68, 0.16);
    backrest.rotateX(-0.12);
    backrest.translate(side, 1.18, -0.82);
    const pedestal = new THREE.CylinderGeometry(0.11, 0.14, 0.32, 12);
    pedestal.translate(side, 0.68, -0.55);
    seatParts.push({ geo: cushion, col: C.seatLeather });
    seatParts.push({ geo: backrest, col: C.seatLeather });
    seatParts.push({ geo: pedestal, col: C.chrome });
  }

  // Stern lounge bench seat
  const sternBench = new THREE.BoxGeometry(2.24, 0.36, 0.72);
  sternBench.translate(0, 0.78, -2.68);
  const sternBackrest = new THREE.BoxGeometry(2.24, 0.42, 0.22);
  sternBackrest.translate(0, 1.08, -2.98);

  // 8. STAINLESS STEEL RADAR ARCH, BIMINI TOP & MARINE ELECTRONICS
  const archParts = [];
  for (const side of [-1.24, 1.24]) {
    const leg = new THREE.CylinderGeometry(0.055, 0.065, 1.48, 12);
    leg.rotateX(-0.22);
    leg.translate(side, 1.46, -1.05);
    archParts.push({ geo: leg, col: C.chrome });

    // Bow stainless safety rails
    const bowRail = new THREE.CylinderGeometry(0.025, 0.025, 2.45, 10);
    bowRail.rotateX(Math.PI * 0.48);
    bowRail.rotateY(side > 0 ? -0.22 : 0.22);
    bowRail.translate(side * 0.72, 1.04, 2.55);
    archParts.push({ geo: bowRail, col: C.chrome });
  }

  const archCrossbar = new THREE.BoxGeometry(2.58, 0.09, 0.38);
  archCrossbar.translate(0, 2.16, -1.22);
  archParts.push({ geo: archCrossbar, col: C.chrome });

  // Marine radar dome on top of arch
  const radarDome = new THREE.CylinderGeometry(0.38, 0.42, 0.22, 20);
  radarDome.translate(0, 2.32, -1.22);
  archParts.push({ geo: radarDome, col: C.hullWhite });

  // Twin forward searchlights on radar arch
  for (const side of [-0.68, 0.68]) {
    const lamp = new THREE.CylinderGeometry(0.09, 0.08, 0.18, 12);
    lamp.rotateX(Math.PI * 0.5);
    lamp.translate(side, 2.26, -1.02);
    archParts.push({ geo: lamp, col: C.searchlight });
  }

  // Port (red) and Starboard (green) navigation lights
  const portLight = new THREE.SphereGeometry(0.075, 10, 10);
  portLight.translate(-1.32, 2.16, -1.18);
  archParts.push({ geo: portLight, col: C.navRed });

  const stbdLight = new THREE.SphereGeometry(0.075, 10, 10);
  stbdLight.translate(1.32, 2.16, -1.18);
  archParts.push({ geo: stbdLight, col: C.navGreen });

  // 9. TWIN V8 OUTBOARD RACING ENGINES AT STERN TRANSOM
  const engineParts = [];
  for (const side of [-0.58, 0.58]) {
    const cowling = createSuperellipseLoft([
      [ -4.38, side, 0.62, 0.28, 0.42, 1.2, 1.2, 0.85, 0.85 ],
      [ -4.05, side, 0.68, 0.32, 0.48, 1.2, 1.2, 0.85, 0.85 ],
      [ -3.72, side, 0.64, 0.26, 0.40, 1.2, 1.2, 0.85, 0.85 ]
    ], 14, [true, true]);
    engineParts.push({ geo: cowling, col: C.engineCowling });

    const cowlStripe = new THREE.BoxGeometry(0.58, 0.08, 0.66);
    cowlStripe.translate(side, 0.82, -4.05);
    engineParts.push({ geo: cowlStripe, col: C.accentCyan });

    const lowerUnit = new THREE.BoxGeometry(0.14, 0.85, 0.36);
    lowerUnit.translate(side, 0.02, -4.08);
    engineParts.push({ geo: lowerUnit, col: C.engineCowling });
  }

  // Stern swim platform
  const swimPlatform = new THREE.BoxGeometry(2.56, 0.10, 0.55);
  swimPlatform.translate(0, 0.28, -3.95);

  // Measure the wetted body before merging the radar, seats and outboards.
  lowerHull.computeBoundingBox();
  upperHull.computeBoundingBox();
  const hullBounds=lowerHull.boundingBox.clone().union(upperHull.boundingBox);
  const body=paintParts([
    { geo: lowerHull,     col: C.hullBottom },
    { geo: upperHull,     col: C.hullNavy },
    { geo: sheerStripe,   col: C.accentCyan },
    { geo: rubRail,       col: C.rubRail },
    { geo: teakCockpit,   col: C.teakDeck },
    { geo: foredeckPad,   col: C.hullWhite },
    { geo: windshield,    col: C.glass },
    { geo: helmConsole,   col: C.consoleDark },
    { geo: steeringWheel, col: C.chrome },
    { geo: sternBench,    col: C.seatLeather },
    { geo: sternBackrest, col: C.seatTrim },
    { geo: swimPlatform,  col: C.hullWhite },
    ...seatParts,
    ...archParts,
    ...engineParts
  ]);
  body.userData.hullBounds=hullBounds;
  return body;
}

function buildBoatPropellerGeometry() {
  const parts = [];
  const C_BRONZE = 0xd99b26;
  const C_HUB = 0x1e2530;

  for (const side of [-0.58, 0.58]) {
    const hub = new THREE.CylinderGeometry(0.065, 0.055, 0.24, 12);
    hub.rotateX(Math.PI * 0.5);
    hub.translate(side, -0.32, -4.28);
    parts.push({ geo: hub, col: C_HUB });

    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3;
      const blade = new THREE.BoxGeometry(0.03, 0.28, 0.12);
      blade.translate(0, 0.14, 0);
      blade.rotateY(0.45);
      blade.rotateZ(angle);
      blade.translate(side, -0.32, -4.32);
      parts.push({ geo: blade, col: C_BRONZE });
    }
  }

  return paintParts(parts);
}

// Fast deterministic 2D -> 1D hash & smooth value noise in TSL for churning water foam
const wakeHash2D = Fn(([p]) => {
  return fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453));
});

const wakeNoise2D = Fn(([p]) => {
  const pv = vec2(p).toVar();
  const i = floor(pv).toVar();
  const f = fract(pv).toVar();
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0))).toVar();
  const a = wakeHash2D(i);
  const b = wakeHash2D(i.add(vec2(1.0, 0.0)));
  const c = wakeHash2D(i.add(vec2(0.0, 1.0)));
  const d = wakeHash2D(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
});

const wakeFbm = Fn(([p]) => {
  const pv = vec2(p).toVar();
  const n1 = wakeNoise2D(pv).mul(0.52);
  const n2 = wakeNoise2D(pv.mul(2.13).add(vec2(3.7, 7.1))).mul(0.31);
  const n3 = wakeNoise2D(pv.mul(4.47).add(vec2(11.3, 2.9))).mul(0.17);
  return n1.add(n2).add(n3);
});

/**
 * Builds a sleek, water-hugging 3D Kelvin V-wake & chine whitewater surface sheet:
 * - Hugs the river surface (y in 0.015..0.12) with zero mid-air shells or spotted fenders
 * - Symmetric across Port (+X, screen left) and Starboard (-X, screen right)
 */
function buildBoatWakeGeometry() {
  const uSegs = 40;
  const vSegs = 48;
  const vertCount = (uSegs + 1) * (vSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const normals = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices = [];

  let ptr = 0;
  let uvPtr = 0;
  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    // v = 0 at bow entry (z = +3.55) -> v = 1 at far wake trail (z = -18.5)
    const z = 3.55 - v * 22.05;
    // Parabolic Kelvin wake envelope widening smoothly from bow chine to far stern wake
    const halfWidth = 0.18 + 1.55 * Math.pow(v, 0.58) + 4.85 * Math.pow(v, 1.15);

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const s = (u - 0.5) * 2.0; // -1 (starboard/right) .. 0 (centerline) .. +1 (port/left)
      const absS = Math.abs(s);
      const x = s * halfWidth;

      // Subtle water-hugging wave crests along the symmetric Kelvin V-arms + central prop-wash ridge
      const armDist = Math.abs(absS - 0.68);
      const armCrest = Math.exp(-(armDist * armDist) / 0.032) * Math.sin(Math.min(1, v * 1.35) * Math.PI) * 0.085;
      const sternEnv = Math.max(0, Math.min(1, (v - 0.24) / 0.22)) * Math.max(0, 1 - Math.max(0, v - 0.52) / 0.48);
      const propRidge = Math.exp(-(absS * absS) / 0.075) * sternEnv * 0.095;
      const edgeTaper = Math.max(0, 1.0 - Math.pow(absS, 3.0));
      const y = (0.014 + armCrest + propRidge) * edgeTaper * (1.0 - 0.68 * Math.pow(v, 1.7));

      positions[ptr] = x;
      positions[ptr + 1] = y;
      positions[ptr + 2] = z;
      normals[ptr] = 0;
      normals[ptr + 1] = 1;
      normals[ptr + 2] = 0;
      ptr += 3;
      uvs[uvPtr++] = u;
      uvs[uvPtr++] = v;
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a procedural TSL water-surface Kelvin V-wake & churning whitewater material:
 * - Strictly symmetric across Port (left) and Starboard (right) via `s = abs(vUv.x - 0.5) * 2.0`
 * - Wrapped time phase (`fract(time * ...)`) so noise never loses 32-bit float precision
 * - Smooth noise-feathered boundaries with zero straight lines or polka-dot artifacts
 */
function createBoatWakeMaterial() {
  const uWakeSpeed = uniform(0.0);
  const uWakeSteer = uniform(0.0);

  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Dynamic vertex displacement: curves the wake trail smoothly when steering
  mat.positionNode = Fn(() => {
    const pos = positionLocal;
    const vUv = uv();
    const turnBend = uWakeSteer.mul(vUv.y).mul(vUv.y).mul(float(3.2));
    return vec3(pos.x.add(turnBend), pos.y, pos.z);
  })();

  // Frothy water-foam color shading: river cyan-blue tint in thin areas -> bright aerated white foam on crests
  mat.colorNode = Fn(() => {
    const vUv = uv();
    const s = abs(vUv.x.sub(0.5)).mul(2.0);
    const flowT = fract(time.mul(0.28)).mul(24.0);
    const n1 = wakeFbm(vec2(s.mul(5.5).add(1.3), vUv.y.mul(12.0).sub(flowT)));
    const n2 = wakeNoise2D(vec2(s.mul(11.0).add(n1.mul(1.5)), vUv.y.mul(20.0).sub(flowT.mul(1.25))));
    const armPeak = float(1.0).sub(smoothstep(0.0, 0.32, abs(s.sub(0.64))));
    const centerWash = float(1.0).sub(smoothstep(0.0, 0.42, s)).mul(smoothstep(0.18, 0.36, vUv.y));
    const foamWhiteness = clamp(
      smoothstep(0.30, 0.74, n1.mul(0.62).add(n2.mul(0.38))).add(armPeak.mul(0.28)).add(centerWash.mul(0.35)),
      float(0.0),
      float(1.0)
    );
    const waterTint = vec3(0.54, 0.83, 0.96);
    const brightFoam = vec3(0.96, 0.99, 1.0);
    return mix(waterTint, brightFoam, foamWhiteness);
  })();

  // Symmetric lacy foam opacity with soft noise-feathered outer and trailing edges
  mat.opacityNode = Fn(() => {
    const vUv = uv();
    const spdNorm = clamp(uWakeSpeed.div(18.0), float(0.0), float(1.35));
    const flowT = fract(time.mul(0.32)).mul(24.0);

    // Symmetric lateral coordinate: 0 at centerline, 1 at both left (port) and right (starboard) edges
    const s = abs(vUv.x.sub(0.5)).mul(2.0);

    // Multi-scale scrolling water turbulence (identical on left and right sides)
    const fbmLow = wakeFbm(vec2(s.mul(5.2).add(2.1), vUv.y.mul(10.5).sub(flowT)));
    const fbmHigh = wakeNoise2D(vec2(s.mul(14.0).add(fbmLow.mul(1.4)), vUv.y.mul(22.0).sub(flowT.mul(1.5))));
    const cellBubbles = smoothstep(0.32, 0.74, fbmLow.mul(0.64).add(fbmHigh.mul(0.36)));

    const noisyS = clamp(s.add(fbmLow.sub(0.5).mul(0.24)), float(0.0), float(1.4));
    // Symmetric Port & Starboard Kelvin V-wake wave arms peaking around s ~ 0.64
    const vArm = float(1.0).sub(smoothstep(0.0, 0.35, abs(noisyS.sub(0.64))));
    // Forward hull chine whitewater hugging the sides of the boat (vUv.y in 0.04..0.34)
    const chineFoam = float(1.0)
      .sub(smoothstep(0.0, 0.30, abs(noisyS.sub(0.52))))
      .mul(smoothstep(0.03, 0.12, vUv.y))
      .mul(float(1.0).sub(smoothstep(0.28, 0.45, vUv.y)));
    // Central turbulent twin-propeller wash behind the transom
    const propWashCenter = float(1.0)
      .sub(smoothstep(0.0, 0.48, noisyS))
      .mul(smoothstep(0.20, 0.34, vUv.y));

    const wakeBody = clamp(
      vArm.mul(0.88).add(chineFoam.mul(0.85)).add(propWashCenter.mul(0.96)),
      float(0.0),
      float(1.0)
    );
    const wakeOuterFade = float(1.0).sub(smoothstep(0.66, 0.96, noisyS));
    const wakeFrontFade = smoothstep(0.02, 0.12, vUv.y.add(fbmLow.sub(0.5).mul(0.05)));
    const wakeRearFade = float(1.0).sub(smoothstep(0.52, 0.98, vUv.y.add(fbmLow.sub(0.5).mul(0.18))));

    const kelvinAlpha = wakeBody
      .mul(float(0.42).add(cellBubbles.mul(0.58)))
      .mul(wakeOuterFade)
      .mul(wakeFrontFade)
      .mul(wakeRearFade);

    return clamp(kelvinAlpha.mul(float(0.32).add(spdNorm.mul(0.54))), float(0.0), float(0.84));
  })();

  mat.userData.uWakeSpeed = uWakeSpeed;
  mat.userData.uWakeSteer = uWakeSteer;
  return mat;
}

let _splashFoamTex = null;
function getProceduralSplashFoamTexture() {
  if (_splashFoamTex) return _splashFoamTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const hash = (x, y) => {
    const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return h - Math.floor(h);
  };
  const noise = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const fbm = (x, y) => {
    let v = 0;
    let amp = 0.5;
    let freq = 1.0;
    for (let i = 0; i < 4; i++) {
      v += amp * noise(x * freq, y * freq);
      freq *= 2.07;
      amp *= 0.5;
    }
    return v;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * 2 - 1;
      const ny = (y / size) * 2 - 1;
      const angle = Math.atan2(ny, nx);
      const wave =
        0.12 * Math.sin(angle * 4 + 0.5) +
        0.08 * Math.cos(angle * 7 - 1.1) +
        0.05 * Math.sin(angle * 11 + 2.3);
      const r = Math.hypot(nx, ny) / Math.max(0.4, 0.88 + wave);
      if (r >= 1.0) continue;

      const radialEnv = Math.pow(1 - r * r, 1.55);
      const n1 = fbm(nx * 3.8 + 2.4, ny * 3.8 + 6.1);
      const n2 = fbm(nx * 7.5 + n1 * 2.1, ny * 7.5 - n1 * 1.9);
      // Lacy foam ring & cellular water bubbles
      const ringBoost = 0.65 + 0.55 * Math.sin(Math.min(1, r * 1.25) * Math.PI);
      const density = Math.max(0, Math.min(1, radialEnv * ringBoost * (0.35 + 0.85 * n2)));

      const idx = (y * size + x) * 4;
      data[idx] = Math.min(255, Math.floor(215 + 40 * n1));
      data[idx + 1] = Math.min(255, Math.floor(242 + 13 * n1));
      data[idx + 2] = 255;
      data[idx + 3] = Math.floor(density * 235);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _splashFoamTex = tex;
  return tex;
}

let _waterSprayMistTex = null;
function getProceduralWaterSprayTexture() {
  if (_waterSprayMistTex) return _waterSprayMistTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const hash = (x, y) => {
    const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return h - Math.floor(h);
  };
  const noise = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const fbm = (x, y) => {
    let v = 0;
    let amp = 0.52;
    let freq = 1.0;
    for (let i = 0; i < 4; i++) {
      v += amp * noise(x * freq, y * freq);
      freq *= 2.12;
      amp *= 0.48;
    }
    return v;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * 2 - 1;
      const ny = (y / size) * 2 - 1;
      const r = Math.hypot(nx, ny);
      if (r >= 1.0) continue;

      // Soft feathered liquid spray cluster with fine water droplets around rim
      const n1 = fbm(nx * 4.2 + 5.1, ny * 4.2 + 1.7);
      const n2 = fbm(nx * 9.5 + n1 * 1.8, ny * 9.5 - n1 * 1.8);
      const radialSoft = Math.pow(Math.max(0, 1.0 - r * r), 1.85);
      const dropletBreakup = Math.max(0, Math.min(1, (n1 * 0.55 + n2 * 0.45 - 0.18) * 1.45));
      const alpha = Math.max(0, Math.min(1, radialSoft * (0.42 + 0.58 * dropletBreakup)));

      const idx = (y * size + x) * 4;
      data[idx] = Math.min(255, Math.floor(228 + 27 * n1));
      data[idx + 1] = Math.min(255, Math.floor(246 + 9 * n1));
      data[idx + 2] = 255;
      data[idx + 3] = Math.floor(alpha * 220);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _waterSprayMistTex = tex;
  return tex;
}

/**
 * Builds a 3-plane crossed water-spray puff geometry so each 3D splash particle looks
 * volumetric and feathery from every camera angle (rear chase, side orbit, or overhead)
 * with zero hard geometric polyhedron facets.
 */
function buildWaterSprayPuffGeometry() {
  const p1 = new THREE.PlaneGeometry(0.9, 0.9);
  const p2 = new THREE.PlaneGeometry(0.9, 0.9);
  p2.rotateY(Math.PI * 0.5);
  const p3 = new THREE.PlaneGeometry(0.9, 0.9);
  p3.rotateX(Math.PI * 0.38);
  p3.rotateY(Math.PI * 0.25);
  return mergeGeometries([p1, p2, p3], false);
}

/**
 * World-Space 3D Boat Water Splash & Trailing Foam Ring System.
 * - Spawns symmetric, feathery 3D water spray plumes from BOTH the Port (left, +X) and Starboard (right, -X)
 *   bow chines, twin outboard propellers, and wave landing impacts.
 * - Spawns world-space expanding lacy foam patches on the river surface along both sides of the hull.
 */
function createBoatSplashSystem(scene) {
  const MAX_DROPLETS = 320;
  const MAX_FOAM_RINGS = 140;
  const foamTex = getProceduralSplashFoamTexture();
  const sprayTex = getProceduralWaterSprayTexture();

  // 1. 3D Feathered Airborne Water Spray & Splash Plumes
  const dropletGeo = buildWaterSprayPuffGeometry();
  const dropletMat = new THREE.MeshBasicNodeMaterial({
    map: sprayTex,
    color: 0xf4fcff,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const dropletMesh = new THREE.InstancedMesh(dropletGeo, dropletMat, MAX_DROPLETS);
  dropletMesh.frustumCulled = false;
  dropletMesh.castShadow = false;
  dropletMesh.receiveShadow = false;

  // 2. World-Space Expanding Water Surface Foam Rings
  const foamGeo = new THREE.PlaneGeometry(1.0, 1.0, 1, 1);
  foamGeo.rotateX(-Math.PI * 0.5);
  const foamMat = new THREE.MeshBasicNodeMaterial({
    map: foamTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  const foamMesh = new THREE.InstancedMesh(foamGeo, foamMat, MAX_FOAM_RINGS);
  foamMesh.frustumCulled = false;
  foamMesh.castShadow = false;
  foamMesh.receiveShadow = false;

  const dummy = new THREE.Object3D();
  const hiddenMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

  const droplets = [];
  for (let i = 0; i < MAX_DROPLETS; i++) {
    dropletMesh.setMatrixAt(i, hiddenMatrix);
    droplets.push({
      active: false,
      x: 0,
      y: -100,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      age: 0,
      maxAge: 0.55,
      size: 0.35,
      rotX: 0,
      rotY: 0,
      rotZ: 0
    });
  }

  const foamRings = [];
  for (let i = 0; i < MAX_FOAM_RINGS; i++) {
    foamMesh.setMatrixAt(i, hiddenMatrix);
    foamRings.push({
      active: false,
      x: 0,
      y: -100,
      z: 0,
      vx: 0,
      vz: 0,
      age: 0,
      maxAge: 1.25,
      startScale: 0.85,
      endScale: 3.4,
      rotY: 0,
      rotSpeed: 0
    });
  }

  dropletMesh.instanceMatrix.needsUpdate = true;
  foamMesh.instanceMatrix.needsUpdate = true;
  scene.add(dropletMesh, foamMesh);

  let dropletCursor = 0;
  let foamCursor = 0;
  let spawnAccum = 0;
  let foamAccum = 0;
  let prevAirborne = false;

  const spawnDroplet = (x, y, z, vx, vy, vz, size = 0.42, maxAge = 0.55) => {
    const d = droplets[dropletCursor];
    dropletCursor = (dropletCursor + 1) % MAX_DROPLETS;
    d.active = true;
    d.x = x;
    d.y = y;
    d.z = z;
    d.vx = vx;
    d.vy = vy;
    d.vz = vz;
    d.age = 0;
    d.maxAge = maxAge;
    d.size = size;
    d.rotX = Math.random() * Math.PI * 2;
    d.rotY = Math.random() * Math.PI * 2;
    d.rotZ = Math.random() * Math.PI * 2;
  };

  const spawnFoamRing = (x, y, z, vx = 0, vz = 0, startScale = 0.9, endScale = 3.2, maxAge = 1.25) => {
    const f = foamRings[foamCursor];
    foamCursor = (foamCursor + 1) % MAX_FOAM_RINGS;
    f.active = true;
    f.x = x;
    f.y = y;
    f.z = z;
    f.vx = vx;
    f.vz = vz;
    f.age = 0;
    f.maxAge = maxAge;
    f.startScale = startScale;
    f.endScale = endScale;
    f.rotY = Math.random() * Math.PI * 2;
    f.rotSpeed = (Math.random() - 0.5) * 1.4;
  };

  return {
    dropletMesh,
    foamMesh,
    update(dt, boat, inWater, waterY, steerInput = 0) {
      if (dt <= 0) return;

      const spd = Math.abs(boat.speed || 0);
      const profile = marine[boat.fleet?.id] ?? marine.speedboat;
      const lengthRatio = (boat.fleet?.halfL ?? 4.25)/4.25;
      const widthRatio = (boat.fleet?.halfW ?? 1.48)/1.48;
      const sinH = Math.sin(boat.heading || 0);
      const cosH = Math.cos(boat.heading || 0);
      // Local +X axis in world coordinates (Port / Left side when viewing boat from behind)
      const latX = cosH;
      const latZ = -sinH;

      const isAirborne = boat.position.y > waterY + 0.42;

      // Big 360-degree splash burst when boat slams back down onto the water after a wave jump
      if (prevAirborne && !isAirborne && inWater && (boat.verticalVel || 0) <= 0.5) {
        const burstCount = 42;
        for (let i = 0; i < burstCount; i++) {
          const ang = (i / burstCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
          const outX = Math.cos(ang);
          const outZ = Math.sin(ang);
          const radialSpd = 2.6 + Math.random() * 4.8 + Math.min(7.5, spd * 0.22);
          spawnDroplet(
            boat.position.x + outX * 1.35,
            waterY + 0.16,
            boat.position.z + outZ * 2.1,
            outX * radialSpd + sinH * boat.speed * 0.35,
            2.2 + Math.random() * 3.8,
            outZ * radialSpd + cosH * boat.speed * 0.35,
            0.52 + Math.random() * 0.38,
            0.48 + Math.random() * 0.38
          );
        }
        for (let k = -1; k <= 1; k++) {
          spawnFoamRing(
            boat.position.x + sinH * k * 1.6,
            waterY + 0.04,
            boat.position.z + cosH * k * 1.6,
            0,
            0,
            1.8,
            5.8,
            1.55
          );
        }
      }
      prevAirborne = isAirborne;

      // Continuous symmetric Port (left) & Starboard (right) bow chine spray & stern prop wash while moving on water
      if (inWater && !isAirborne && spd > 0.65) {
        const intensity = Math.min(2.4, 0.35 + spd / 15.0);
        const ticksPerSec = 48.0 * intensity * profile.wake;
        spawnAccum += ticksPerSec * dt;

        while (spawnAccum >= 1.0) {
          spawnAccum -= 1.0;

          // 1) Symmetric Port (side = +1, Left) & Starboard (side = -1, Right) Bow Chine Spray
          // Use a shared longitudinal station zBase so both sides emit balanced, low, natural water spray
          const zBase = 2.95 - Math.random() * 4.15; // Forward bow entry (+2.95) to mid-hull chine (-1.20)
          const hullProgress = Math.max(0, Math.min(1, (3.25 - zBase) / 4.65));
          const chineHalfW = 0.20 + 1.18 * Math.pow(hullProgress, 0.66);

          for (const side of [-1, 1]) {
            const zJitter = (Math.random() - 0.5) * 0.24;
            const zLocal = (zBase + zJitter)*lengthRatio;
            const wx = boat.position.x + sinH * zLocal + latX * (side * chineHalfW * widthRatio);
            const wz = boat.position.z + cosH * zLocal + latZ * (side * chineHalfW * widthRatio);

            // Subtle, balanced turn modulation so neither side ever disappears or explodes disproportionately
            const turnMod = 1.0 + Math.max(-0.2, Math.min(0.35, -side * steerInput * 0.28));
            const outSpd = (1.65 + Math.random() * 2.35) * Math.min(2.0, 0.48 + spd * 0.058) * turnMod;
            const upSpd = (1.15 + Math.random() * 1.85) * Math.min(1.65, 0.45 + spd * 0.042) * turnMod;
            const fwdCarry = boat.speed * (0.48 + Math.random() * 0.24);

            const vx = latX * (side * outSpd) + sinH * fwdCarry + (Math.random() - 0.5) * 0.75;
            const vz = latZ * (side * outSpd) + cosH * fwdCarry + (Math.random() - 0.5) * 0.75;
            const spraySize = (0.36 + Math.random() * 0.34) * Math.min(1.55, 0.78 + spd * 0.028);

            spawnDroplet(
              wx,
              waterY + 0.10 + Math.random() * 0.10,
              wz,
              vx,
              upSpd,
              vz,
              spraySize,
              0.38 + Math.random() * 0.28
            );
          }

          // 2) Twin Outboard Propeller Rooster-Tail Spray at Stern (zLocal = -4.25)
          for (const propSign of [-1, 1]) {
            if (profile !== marine.boat && Math.random() < 0.55) {
              const propSide = propSign * (0.50 + (Math.random() - 0.5) * 0.18);
              const sternX = boat.position.x - sinH * 4.25 * lengthRatio + latX * propSide;
              const sternZ = boat.position.z - cosH * 4.25 * lengthRatio + latZ * propSide;
              const jetBack = -Math.sign(boat.speed || 1) * (2.6 + Math.min(11.0, spd * 0.32) + Math.random() * 2.4);
              const steerDeflect = steerInput * Math.min(4.2, spd * 0.18);
              const rVx = sinH * (boat.speed * 0.25 + jetBack) + latX * (steerDeflect + (Math.random() - 0.5) * 1.4);
              const rVz = cosH * (boat.speed * 0.25 + jetBack) + latZ * (steerDeflect + (Math.random() - 0.5) * 1.4);
              const rVy = 1.35 + Math.min(3.1, spd * 0.085) + Math.random() * 1.65;

              spawnDroplet(
                sternX,
                waterY + 0.10,
                sternZ,
                rVx,
                rVy,
                rVz,
                0.42 + Math.random() * 0.36,
                0.40 + Math.random() * 0.32
              );
            }
          }
        }

        // World-space expanding water-surface foam rings trailing symmetrically along Port & Starboard chines + stern
        const foamPerSec = 24.0 * profile.wake * Math.min(2.2, 0.45 + spd / 15.0);
        foamAccum += foamPerSec * dt;
        while (foamAccum >= 1.0) {
          foamAccum -= 1.0;
          // Stern prop-wash foam patch
          const sternJitter = (Math.random() - 0.5) * 1.05;
          spawnFoamRing(
            boat.position.x - sinH * 4.1 * lengthRatio + latX * sternJitter,
            waterY + 0.035,
            boat.position.z - cosH * 4.1 * lengthRatio + latZ * sternJitter,
            latX * sternJitter * 0.55,
            latZ * sternJitter * 0.55,
            1.2 + Math.random() * 0.45,
            3.0 + Math.min(3.2, spd * 0.12),
            1.15 + Math.random() * 0.40
          );

          // Symmetric Port (left, +1) & Starboard (right, -1) bow/mid-chine foam patches on water surface
          const chineZ = (1.6 - Math.random() * 3.2)*lengthRatio;
          const chineW = (0.55 + (1.8 - chineZ) * 0.26)*widthRatio;
          for (const side of [-1, 1]) {
            spawnFoamRing(
              boat.position.x + sinH * chineZ + latX * (side * chineW),
              waterY + 0.032,
              boat.position.z + cosH * chineZ + latZ * (side * chineW),
              latX * (side * (1.15 + Math.min(2.6, spd * 0.075))),
              latZ * (side * (1.15 + Math.min(2.6, spd * 0.075))),
              0.85 + Math.random() * 0.32,
              2.55 + Math.min(2.6, spd * 0.10),
              0.95 + Math.random() * 0.35
            );
          }
        }
      }

      // Update airborne 3D splash droplets
      let anyDroplets = false;
      for (let i = 0; i < MAX_DROPLETS; i++) {
        const d = droplets[i];
        if (!d.active) continue;
        d.age += dt;
        if (d.age >= d.maxAge) {
          d.active = false;
          dropletMesh.setMatrixAt(i, hiddenMatrix);
          anyDroplets = true;
          continue;
        }

        // Ballistic gravity + aerodynamic drag
        d.vy -= 14.2 * dt;
        d.vx *= Math.exp(-2.1 * dt);
        d.vz *= Math.exp(-2.1 * dt);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;

        // Splashdown on river surface
        if (d.y <= waterY + 0.03 && d.vy < 0) {
          d.active = false;
          dropletMesh.setMatrixAt(i, hiddenMatrix);
          anyDroplets = true;
          if (Math.random() < 0.25) {
            spawnFoamRing(d.x, waterY + 0.028, d.z, 0, 0, 0.65, 2.05, 0.78);
          }
          continue;
        }

        const life = d.age / d.maxAge;
        // Swell quickly then feather out into fine mist
        const env = Math.sin(Math.pow(life, 0.62) * Math.PI);
        const s = Math.max(0.01, d.size * (0.65 + 0.65 * env));
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(d.rotX + d.age * 2.2, d.rotY + d.age * 1.8, d.rotZ + d.age * 1.5);
        const stretchY = 0.85 + Math.min(0.65, Math.abs(d.vy) * 0.08);
        dummy.scale.set(s, s * stretchY, s);
        dummy.updateMatrix();
        dropletMesh.setMatrixAt(i, dummy.matrix);
        anyDroplets = true;
      }
      if (anyDroplets) {
        dropletMesh.instanceMatrix.needsUpdate = true;
      }

      // Update world-space expanding water-surface foam rings
      let anyFoam = false;
      for (let i = 0; i < MAX_FOAM_RINGS; i++) {
        const f = foamRings[i];
        if (!f.active) continue;
        f.age += dt;
        if (f.age >= f.maxAge) {
          f.active = false;
          foamMesh.setMatrixAt(i, hiddenMatrix);
          anyFoam = true;
          continue;
        }

        f.x += f.vx * dt;
        f.z += f.vz * dt;
        f.vx *= Math.exp(-2.4 * dt);
        f.vz *= Math.exp(-2.4 * dt);
        f.rotY += f.rotSpeed * dt;

        const life = f.age / f.maxAge;
        // Expand outward rapidly, then feather/shrink smoothly into the water at the end of life
        const expand = f.startScale + (f.endScale - f.startScale) * Math.pow(life, 0.58);
        const fade = life < 0.65 ? 1.0 : Math.max(0.01, 1.0 - (life - 0.65) / 0.35);
        const scaleXZ = expand * fade;

        dummy.position.set(f.x, waterY + 0.03 + (1.0 - life) * 0.015, f.z);
        dummy.rotation.set(0, f.rotY, 0);
        dummy.scale.set(scaleXZ, 1.0, scaleXZ);
        dummy.updateMatrix();
        foamMesh.setMatrixAt(i, dummy.matrix);
        anyFoam = true;
      }
      if (anyFoam) {
        foamMesh.instanceMatrix.needsUpdate = true;
      }
    }
  };
}

export {
  createLoftedBoatMaterial,
  createBoatWakeMaterial,
  createBoatSplashSystem,
  buildBoatBodyGeometry,
  buildBoatPropellerGeometry,
  buildBoatWakeGeometry
};
