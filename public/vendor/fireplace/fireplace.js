//#region src/math.ts
var e = (e, t) => [
	e[0] - t[0],
	e[1] - t[1],
	e[2] - t[2]
], t = (e, t) => [
	e[0] + t[0],
	e[1] + t[1],
	e[2] + t[2]
], n = (e, t) => [
	e[0] * t,
	e[1] * t,
	e[2] * t
], r = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], i = (e, t) => [
	e[1] * t[2] - e[2] * t[1],
	e[2] * t[0] - e[0] * t[2],
	e[0] * t[1] - e[1] * t[0]
], a = (e) => Math.hypot(e[0], e[1], e[2]), o = (e, t, n) => [
	e[0] + (t[0] - e[0]) * n,
	e[1] + (t[1] - e[1]) * n,
	e[2] + (t[2] - e[2]) * n
], s = (e) => n(e, 1 / (a(e) || 1));
function c(e, t, n, r) {
	let i = 1 / Math.tan(e / 2), a = /* @__PURE__ */ new Float32Array(16);
	return a[0] = i / t, a[5] = i, a[10] = r / (n - r), a[11] = -1, a[14] = n * r / (n - r), a;
}
function l(t, n, a) {
	let o = s(e(t, n)), c = s(i(a, o)), l = i(o, c), u = /* @__PURE__ */ new Float32Array(16);
	return u[0] = c[0], u[1] = l[0], u[2] = o[0], u[3] = 0, u[4] = c[1], u[5] = l[1], u[6] = o[1], u[7] = 0, u[8] = c[2], u[9] = l[2], u[10] = o[2], u[11] = 0, u[12] = -r(c, t), u[13] = -r(l, t), u[14] = -r(o, t), u[15] = 1, u;
}
function u(e, t) {
	let n = /* @__PURE__ */ new Float32Array(16);
	for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
		let a = 0;
		for (let n = 0; n < 4; n++) a += e[n * 4 + i] * t[r * 4 + n];
		n[r * 4 + i] = a;
	}
	return n;
}
function d(e) {
	let t = /* @__PURE__ */ new Float32Array(16), [n, r, i, a, o, s, c, l, u, d, f, p, m, h, g, _] = e, v = n * s - r * o, y = n * c - i * o, b = n * l - a * o, x = r * c - i * s, S = r * l - a * s, C = i * l - a * c, w = u * h - d * m, T = u * g - f * m, E = u * _ - p * m, D = d * g - f * h, O = d * _ - p * h, k = f * _ - p * g, A = 1 / (v * k - y * O + b * D + x * E - S * T + C * w);
	return t[0] = (s * k - c * O + l * D) * A, t[1] = (i * O - r * k - a * D) * A, t[2] = (h * C - g * S + _ * x) * A, t[3] = (f * S - d * C - p * x) * A, t[4] = (c * E - o * k - l * T) * A, t[5] = (n * k - i * E + a * T) * A, t[6] = (g * b - m * C - _ * y) * A, t[7] = (u * C - f * b + p * y) * A, t[8] = (o * O - s * E + l * w) * A, t[9] = (r * E - n * O - a * w) * A, t[10] = (m * S - h * b + _ * v) * A, t[11] = (d * b - u * S - p * v) * A, t[12] = (s * T - o * D - c * w) * A, t[13] = (n * D - r * T + i * w) * A, t[14] = (h * y - m * x - g * v) * A, t[15] = (u * x - d * y + f * v) * A, t;
}
function f(e, t, n, r) {
	let i = e[0] * t + e[4] * n + e[8] * r + e[12], a = e[1] * t + e[5] * n + e[9] * r + e[13], o = e[2] * t + e[6] * n + e[10] * r + e[14], s = e[3] * t + e[7] * n + e[11] * r + e[15];
	return [
		i / s,
		a / s,
		o / s
	];
}
function p(e, t) {
	let [n, r, i, a] = e, o = 2 * (r * t[2] - i * t[1]), s = 2 * (i * t[0] - n * t[2]), c = 2 * (n * t[1] - r * t[0]);
	return [
		t[0] + a * o + (r * c - i * s),
		t[1] + a * s + (i * o - n * c),
		t[2] + a * c + (n * s - r * o)
	];
}
function m(e, t) {
	let [n, r, i, a] = e, [o, s, c, l] = t;
	return [
		a * o + n * l + r * c - i * s,
		a * s - n * c + r * l + i * o,
		a * c + n * s - r * o + i * l,
		a * l - n * o - r * s - i * c
	];
}
function h(e, t, n) {
	let r = e[0] * t[0] + e[1] * t[1] + e[2] * t[2] + e[3] * t[3] < 0 ? -1 : 1, i = [
		0,
		1,
		2,
		3
	].map((i) => e[i] + (r * t[i] - e[i]) * n), a = Math.hypot(...i) || 1;
	return [
		i[0] / a,
		i[1] / a,
		i[2] / a,
		i[3] / a
	];
}
function g(e, t) {
	let n = Math.sin(t / 2), r = s(e);
	return [
		r[0] * n,
		r[1] * n,
		r[2] * n,
		Math.cos(t / 2)
	];
}
function _(e, t, n) {
	let [r, i, a] = e, [o, s, c] = t, [l, u, d] = n, f = r + s + d, p;
	if (f > 0) {
		let e = .5 / Math.sqrt(f + 1);
		p = [
			(c - u) * e,
			(l - a) * e,
			(i - o) * e,
			.25 / e
		];
	} else if (r > s && r > d) {
		let e = 2 * Math.sqrt(1 + r - s - d);
		p = [
			.25 * e,
			(o + i) / e,
			(l + a) / e,
			(c - u) / e
		];
	} else if (s > d) {
		let e = 2 * Math.sqrt(1 + s - r - d);
		p = [
			(o + i) / e,
			.25 * e,
			(u + c) / e,
			(l - a) / e
		];
	} else {
		let e = 2 * Math.sqrt(1 + d - r - s);
		p = [
			(l + a) / e,
			(u + c) / e,
			.25 * e,
			(i - o) / e
		];
	}
	let m = Math.hypot(...p);
	return [
		p[0] / m,
		p[1] / m,
		p[2] / m,
		p[3] / m
	];
}
function v(e, t) {
	let n = i(e, t), a = r(e, t);
	if (a < -.999999) return g(Math.abs(e[0]) < .9 ? i(e, [
		1,
		0,
		0
	]) : i(e, [
		0,
		1,
		0
	]), Math.PI);
	let o = [
		n[0],
		n[1],
		n[2],
		1 + a
	], s = Math.hypot(...o);
	return [
		o[0] / s,
		o[1] / s,
		o[2] / s,
		o[3] / s
	];
}
//#endregion
//#region src/camera.ts
var y = 38, b = 1.6, x = class {
	mode = "orbit";
	yaw = 0;
	pitch = .14;
	distance = 1.75;
	target = [
		0,
		.3,
		-.18
	];
	fovDeg = y;
	halfWidth = .5;
	place = [
		0,
		0,
		0
	];
	home = "";
	fitting = !0;
	limits = {
		yaw: .6,
		pitch: [-.05, .5],
		zoom: [.8, 2.8]
	};
	zoomRange = [.8, 2.8];
	flight = null;
	eye = [
		0,
		0,
		0
	];
	viewProj = /* @__PURE__ */ new Float32Array(16);
	invViewProj = /* @__PURE__ */ new Float32Array(16);
	get fovY() {
		return this.fovDeg * Math.PI / 180;
	}
	frame(e) {
		this.halfWidth = e.frameWidth, this.limits = e.orbit, this.flight = null, this.home = e.views[0].key, this.apply(e.views[0]);
	}
	setView(e, t = !0) {
		matchMedia("(prefers-reduced-motion: reduce)").matches && (t = !1), this.flight = t ? {
			from: {
				eye: [...this.eye],
				target: [...this.target],
				fov: this.fovDeg
			},
			view: e,
			t: 0
		} : null, t || this.apply(e);
	}
	get destination() {
		return this.flight?.view ?? null;
	}
	apply(e) {
		this.mode = e.kind, this.fitting = e.key === this.home, this.yaw = e.yaw, this.pitch = e.pitch, this.fovDeg = e.fov ?? y, e.kind === "orbit" ? (this.target = [...e.target], this.distance = e.distance, this.zoomRange = [Math.min(this.limits.zoom[0], e.distance), Math.max(this.limits.zoom[1], e.distance)]) : (this.place = [...e.target], this.target = t(this.place, this.lookDir()));
	}
	poseOf(e, n) {
		let r = e.fov ?? y;
		if (e.kind === "look") return {
			eye: [...e.target],
			target: t(e.target, C(e.yaw, e.pitch)),
			fov: r
		};
		let i = e.key === this.home ? this.fit(e.distance, n, r) : e.distance;
		return {
			eye: S(e.target, e.yaw, e.pitch, i),
			target: [...e.target],
			fov: r
		};
	}
	fit(e, t, n) {
		let r = this.halfWidth / (t * Math.tan(n * Math.PI / 360));
		return Math.min(Math.max(e, r), Math.max(e, 3.6));
	}
	lookDir() {
		return C(this.yaw, this.pitch);
	}
	update(n, r = 0) {
		let i, a = this.flight;
		if (a) {
			a.t = Math.min(a.t + r / b, 1);
			let e = this.poseOf(a.view, n), t = a.t * a.t * (3 - 2 * a.t);
			i = {
				eye: o(a.from.eye, e.eye, t),
				target: o(a.from.target, e.target, t),
				fov: a.from.fov + (e.fov - a.from.fov) * t
			}, this.target = i.target, a.t >= 1 && (this.flight = null, this.apply(a.view));
		} else if (this.mode === "look") this.target = t(this.place, this.lookDir()), i = {
			eye: this.place,
			target: this.target,
			fov: this.fovDeg
		};
		else {
			let e = this.fitting ? this.fit(this.distance, n, this.fovDeg) : this.distance;
			i = {
				eye: S(this.target, this.yaw, this.pitch, e),
				target: this.target,
				fov: this.fovDeg
			};
		}
		this.eye = i.eye, this.fovDeg = i.fov;
		let f = Math.abs(s(e(i.target, i.eye))[1]) > .999 ? [
			0,
			0,
			-1
		] : [
			0,
			1,
			0
		], p = l(i.eye, i.target, f), m = c(this.fovY, n, .05, 260);
		this.viewProj = u(m, p), this.invViewProj = d(this.viewProj);
	}
	orbit(e, t) {
		if (this.land(), this.mode === "look") {
			let n = this.fovDeg / y;
			this.yaw = (this.yaw - e * n) % (Math.PI * 2), this.pitch = Math.min(1.5, Math.max(-.35, this.pitch + t * n));
			return;
		}
		let { yaw: n, pitch: r } = this.limits;
		this.yaw = Number.isFinite(n) ? Math.min(n, Math.max(-n, this.yaw + e)) : (this.yaw + e) % (Math.PI * 2), this.pitch = Math.min(r[1], Math.max(r[0], this.pitch + t));
	}
	zoom(e) {
		if (this.land(), this.mode === "look") {
			this.fovDeg = Math.min(75, Math.max(12, this.fovDeg * e));
			return;
		}
		this.distance = Math.min(this.zoomRange[1], Math.max(this.zoomRange[0], this.distance * e));
	}
	land() {
		if (!this.flight) return;
		let e = this.flight.view;
		this.flight = null, this.apply(e);
	}
	ray(t, n) {
		let r = f(this.invViewProj, t, n, 1);
		return {
			origin: this.eye,
			dir: s(e(r, this.eye))
		};
	}
};
function S(e, t, n, r) {
	let i = Math.cos(n);
	return [
		e[0] + r * Math.sin(t) * i,
		e[1] + r * Math.sin(n),
		e[2] + r * Math.cos(t) * i
	];
}
function C(e, t) {
	let n = Math.cos(t);
	return [
		-Math.sin(e) * n,
		Math.sin(t),
		-Math.cos(e) * n
	];
}
//#endregion
//#region src/config.ts
var w = {
	frontHalfWidth: .42,
	backHalfWidth: .3,
	depth: .42,
	height: .84
}, T = {
	halfWidth: .3,
	depth: .12
}, E = 1 / 60, D = {
	low: {
		label: "Low",
		cells: 62208,
		pressureIterations: 12,
		pixels: 4e5,
		fps: 30,
		logEvery: 4,
		flameDetail: 1,
		mixRef: .006,
		fuelLayer: 1.5,
		sootScale: .7,
		coolRef: .0067,
		swirl: .5,
		steadyFire: !0,
		flameLight: 2.2
	},
	medium: {
		label: "Medium",
		cells: 497664,
		pressureIterations: 20,
		pixels: 24e5
	},
	high: {
		label: "High",
		cells: 1179648,
		pressureIterations: 24,
		pixels: 24e5
	},
	ultra: {
		label: "Ultra",
		cells: 7776e3,
		pressureIterations: 44,
		pixels: 83e5,
		smooth: !0,
		traceCells: 2.5
	}
}, O = {
	nx: 24,
	ns: 48,
	nt: 32,
	maxLogs: 24
}, k = {
	oak: {
		short: "Oak",
		label: "Oak, seasoned",
		density: 650,
		moisture: .15,
		charYield: .26,
		bark: [
			.2,
			.15,
			.11
		],
		heart: .7
	},
	birch: {
		short: "Birch",
		label: "Birch, seasoned",
		density: 600,
		moisture: .17,
		charYield: .24,
		bark: [
			.66,
			.64,
			.6
		],
		heart: .12
	},
	pine: {
		short: "Pine",
		label: "Pine, dry",
		density: 450,
		moisture: .12,
		charYield: .2,
		bark: [
			.3,
			.18,
			.1
		],
		heart: .45
	},
	damp: {
		short: "Damp",
		label: "Damp wood",
		density: 550,
		moisture: .45,
		charYield: .25,
		bark: [
			.15,
			.12,
			.09
		],
		heart: .55
	},
	encina: {
		short: "Encina",
		label: "Holm oak (encina)",
		density: 820,
		moisture: .15,
		charYield: .28,
		bark: [
			.19,
			.17,
			.15
		],
		heart: .8
	},
	olivo: {
		short: "Olive",
		label: "Olive wood",
		density: 800,
		moisture: .14,
		charYield: .27,
		bark: [
			.34,
			.31,
			.25
		],
		heart: .6
	},
	mesquite: {
		short: "Mesquite",
		label: "Mesquite",
		density: 780,
		moisture: .12,
		charYield: .29,
		bark: [
			.24,
			.13,
			.08
		],
		heart: .92
	},
	pinon: {
		short: "Piñon",
		label: "Piñon pine",
		density: 560,
		moisture: .12,
		charYield: .21,
		bark: [
			.33,
			.26,
			.2
		],
		heart: .5
	},
	kindling: {
		short: "Kindling",
		label: "Kindling",
		density: 440,
		moisture: .08,
		charYield: .18,
		bark: [
			.6,
			.46,
			.31
		],
		heart: .25
	},
	acacia: {
		short: "Acacia",
		label: "Acacia branches",
		density: 830,
		moisture: .07,
		charYield: .28,
		bark: [
			.42,
			.38,
			.33
		],
		heart: .85,
		size: {
			radius: [.014, .024],
			length: [.34, .42]
		},
		crooked: 1
	},
	tamarisk: {
		short: "Tamarisk",
		label: "Tamarisk branches",
		density: 620,
		moisture: .08,
		charYield: .24,
		bark: [
			.47,
			.42,
			.37
		],
		heart: .5,
		size: {
			radius: [.012, .02],
			length: [.32, .4]
		},
		crooked: .8
	},
	ghada: {
		short: "Ghada",
		label: "Ghada (saxaul)",
		density: 950,
		moisture: .06,
		charYield: .3,
		bark: [
			.55,
			.52,
			.46
		],
		heart: .7,
		size: {
			radius: [.018, .028],
			length: [.3, .38]
		},
		crooked: 1.2
	}
}, A = .02, j = {
	minX: -.24,
	maxX: .24,
	minZ: -.33,
	maxZ: -.09,
	top: .039
};
function M() {
	let e = [];
	for (let t = 0; t < 8; t++) {
		let n = -.21 + t * .06;
		e.push([[
			n,
			.034,
			j.maxZ + .004
		], [
			n,
			.16,
			j.maxZ + .02
		]]), e.push([[
			n,
			.034,
			j.minZ - .004
		], [
			n,
			.14,
			j.minZ - .018
		]]);
	}
	return e;
}
var ee = {
	gravity: 9.81,
	draft: 2.1,
	expansion: 0,
	buoyancy: .6,
	vorticity: 8,
	turbulence: 6,
	damping: .2,
	burnRate: 150,
	ignitionTemp: 620,
	heatRelease: 8e3,
	stoich: 4,
	sootYield: 1.5,
	sootBurn: 8,
	cooling: 60,
	smokeYield: 1.5,
	smokeDecay: .15,
	burnSpeed: 1,
	flameRadiation: .8,
	emission: 30,
	absorption: 3,
	smoke: 25,
	blueGlow: .3,
	glowBoost: 100,
	haze: 14,
	sparks: 40,
	smoothing: 1,
	exposure: 4,
	lightGain: .25,
	bloom: .03,
	saturation: 1,
	starlight: 1.3,
	debugView: 0
}, N = "struct Frame {\nviewProj: mat4x4<f32>,\ninvViewProj: mat4x4<f32>,\ncamPos: vec3<f32>,\ntime: f32,\nsimOrigin: vec3<f32>,\nsimH: f32,\nsimDims: vec3<f32>,\nnumLights: u32,\nresolution: vec2<f32>,\nexposure: f32,\nkEmit: f32,\nkAbs: f32,\nkBlue: f32,\ntIgnite: f32,\ndebugView: u32,\nadaptMax: f32,\nglowBoost: f32,\nbloom: f32,\nlightGain: f32,\nstepScale: f32,\ntAmb: f32,\nframeIdx: f32,\nadaptMin: f32,\nkSmoke: f32,\nvolBlend: f32,\nhaze: f32,\nframeDt: f32,\nopening: vec4<f32>,\ncandles: array<vec4<f32>, 4>,\nlamps: array<vec4<f32>, 4>,\nembers: array<vec4<f32>, 6>,\nsky: vec4<f32>,\nsun: vec4<f32>,\nsunColour: vec4<f32>,\nbed: vec4<f32>,\nclock: vec4<f32>,\nstarsToWorld: array<vec4<f32>, 3>,\nworldToGalaxy: array<vec4<f32>, 3>,\nmoon: vec4<f32>,\nmoonSun: vec4<f32>,\nsunDir: vec4<f32>,\nskyLook: vec4<f32>,\ngrade: vec4<f32>,\nfades: array<vec4<f32>, 8>,\nfire: vec4<f32>,\n};", te = "const BB_LAST: u32 = 511u;\nfn blackbody(T: f32) -> vec3<f32> {\nlet x = clamp((T - 400.0) / 2000.0, 0.0, 1.0) * f32(BB_LAST);\nlet i = u32(x);\nlet j = min(i + 1u, BB_LAST);\nreturn mix(bb[i].rgb, bb[j].rgb, x - f32(i));\n}\nfn glow(T: f32) -> vec3<f32> {\nlet c = blackbody(T);\nlet lum = max(dot(c, vec3<f32>(0.2126, 0.7152, 0.0722)), 1e-9);\nreturn c * pow(lum, -0.4);\n}\nfn flameEmission(s: vec4<f32>) -> vec3<f32> {\nlet T = s.x;\nlet soot = max(s.w, 0.0);\nlet react = max(s.y, 0.0) * clamp(s.z, 0.0, 1.0) * smoothstep(F.tIgnite - 60.0, F.tIgnite + 60.0, T);\nreturn F.kEmit * soot * blackbody(T) + F.kBlue * react * vec3<f32>(0.2, 0.45, 1.0);\n}\nfn pcg3d(v0: vec3<u32>) -> vec3<u32> {\nvar v = v0 * 1664525u + 1013904223u;\nv.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\nv ^= v >> vec3<u32>(16u);\nv.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\nreturn v;\n}\nfn hash33(p: vec3<i32>) -> vec3<f32> {\nreturn vec3<f32>(pcg3d(bitcast<vec3<u32>>(p))) * (1.0 / 4294967296.0);\n}\nfn hash31(p: vec3<i32>) -> f32 {\nreturn hash33(p).x;\n}\nfn valueNoise(p: vec3<f32>) -> f32 {\nlet i = vec3<i32>(floor(p));\nlet f = fract(p);\nlet u = f * f * (3.0 - 2.0 * f);\nlet n000 = hash31(i);\nlet n100 = hash31(i + vec3<i32>(1, 0, 0));\nlet n010 = hash31(i + vec3<i32>(0, 1, 0));\nlet n110 = hash31(i + vec3<i32>(1, 1, 0));\nlet n001 = hash31(i + vec3<i32>(0, 0, 1));\nlet n101 = hash31(i + vec3<i32>(1, 0, 1));\nlet n011 = hash31(i + vec3<i32>(0, 1, 1));\nlet n111 = hash31(i + vec3<i32>(1, 1, 1));\nreturn mix(\nmix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),\nmix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),\nu.z);\n}\nfn fbm(p0: vec3<f32>) -> f32 {\nvar p = p0;\nvar a = 0.5;\nvar s = 0.0;\nfor (var i = 0; i < 4; i++) {\ns += a * valueNoise(p);\np = p * 2.03 + vec3<f32>(1.7, 9.2, 3.1);\na *= 0.5;\n}\nreturn s / 0.9375;\n}\nfn voronoi(p: vec3<f32>) -> vec3<f32> {\nlet n = vec3<i32>(floor(p));\nlet f = fract(p);\nvar d1 = 8.0;\nvar d2 = 8.0;\nvar id = 0.0;\nfor (var k = -1; k <= 1; k++) {\nfor (var j = -1; j <= 1; j++) {\nfor (var i = -1; i <= 1; i++) {\nlet g = vec3<i32>(i, j, k);\nlet h = hash33(n + g);\nlet r = vec3<f32>(g) + h - f;\nlet d = dot(r, r);\nif (d < d1) {\nd2 = d1;\nd1 = d;\nid = h.z;\n} else if (d < d2) {\nd2 = d;\n}\n}\n}\n}\nreturn vec3<f32>(sqrt(d1), sqrt(d2), id);\n}", ne = "const PI: f32 = 3.14159265;\nconst CANDLE_TEMP: f32 = 1850.0;\nfn openingTop(x: f32) -> f32 {\nlet u = x / F.opening.x;\nif (abs(u) >= 1.0) { return 0.0; }\nreturn F.opening.y + (F.opening.z - F.opening.y) * sqrt(1.0 - u * u);\n}\nfn throughOpening(p: vec3<f32>, lp: vec3<f32>) -> f32 {\nif (F.opening.x <= 0.0) { return 1.0; }\nlet lightInside = lp.z < 0.0;\nif (lightInside && p.z <= 0.001) { return 1.0; }\nif (!lightInside && p.z > -0.01) { return 1.0; }\nlet c = mix(p, lp, p.z / (p.z - lp.z));\nlet inside = min(F.opening.x - abs(c.x), min(c.y, openingTop(c.x) - c.y));\nreturn smoothstep(-0.01, 0.03, inside);\n}\nstruct Lit {\ndiffuse: vec3<f32>,\nspecular: vec3<f32>,\n};\nfn addLight(acc: ptr<function, Lit>, p: vec3<f32>, N: vec3<f32>, V: vec3<f32>, gloss: f32, lp: vec3<f32>, intensity: vec3<f32>) {\nlet toLight = lp - p;\nlet d2 = dot(toLight, toLight) + 0.004;\nlet L = toLight * inverseSqrt(d2);\nlet ndl = dot(N, L);\nif (ndl <= 0.0) { return; }\nlet E = intensity * (ndl * throughOpening(p, lp) / d2);\n(*acc).diffuse += E;\nlet H = normalize(L + V);\n(*acc).specular += E * pow(max(dot(N, H), 0.0), gloss) * (gloss + 8.0) / 8.0;\n}\nfn lampProfile(kind: f32, dir: vec3<f32>) -> f32 {\nif (kind < 0.5) {\nreturn 0.12 + 0.88 * smoothstep(0.5, 0.72, abs(dir.y));\n}\nreturn (1.0 - 0.85 * smoothstep(0.5, 0.85, dir.y)) * (1.0 - 0.7 * smoothstep(0.75, 0.95, -dir.y));\n}\nfn fireCentre() -> vec3<f32> {\nif (F.opening.x <= 0.0) { return vec3<f32>(0.5 * (F.bed.x + F.bed.y), 0.3, 0.5 * (F.bed.z + F.bed.w)); }\nreturn vec3<f32>(0.0, 0.3, -0.1);\n}\nfn outsideLight(p: vec3<f32>, N: vec3<f32>) -> vec3<f32> {\nlet hemi = F.sky.rgb * (0.55 + 0.45 * N.y);\nlet direct = F.sunColour.rgb * max(dot(N, F.sun.xyz), 0.0);\nvar cavity = 1.0;\nif (F.opening.x > 0.0 && p.z < -0.001 && abs(p.x) < 0.5 && p.y < 0.9) {\ncavity = mix(0.06, 0.6, smoothstep(-0.4, 0.0, p.z));\n}\nreturn (hemi + direct) * cavity;\n}\nfn shade(p: vec3<f32>, N: vec3<f32>, albedo: vec3<f32>, spec: f32, gloss: f32, emission: vec3<f32>) -> vec3<f32> {\nlet V = normalize(F.camPos - p);\nvar lit = Lit(vec3<f32>(0.0), vec3<f32>(0.0));\nvar total = vec3<f32>(0.0);\nfor (var i = 0u; i < F.numLights; i++) {\nlet intensity = lights[2u * i + 1u].rgb;\ntotal += intensity;\naddLight(&lit, p, N, V, gloss, lights[2u * i].xyz, intensity);\n}\nfor (var i = 0u; i < 3u; i++) {\nlet ember = F.embers[2u * i + 1u].rgb;\nif (ember.r + ember.g + ember.b <= 0.0) { continue; }\naddLight(&lit, p, N, V, gloss, F.embers[2u * i].xyz, ember);\ntotal += ember;\n}\nfor (var i = 0u; i < 4u; i++) {\nlet c = F.candles[i];\nif (c.w <= 0.0) { continue; }\nlet candle = blackbody(CANDLE_TEMP) * c.w;\naddLight(&lit, p, N, V, gloss, c.xyz + vec3<f32>(0.0, 0.015, 0.0), candle);\ntotal += candle;\n}\nlet open = F.opening.x <= 0.0;\nlet inRoom = select(smoothstep(-0.05, 0.05, p.z), 1.0, open);\nlet fromFire = p - fireCentre();\nlet spread = select(7.0, 2.5, open);\nlet near = 1.0 / (1.0 + dot(fromFire, fromFire) / spread);\nvar bounce = total * mix(0.05, 0.15 * F.opening.w * near, inRoom);\nfor (var i = 0u; i < 2u; i++) {\nlet lp = F.lamps[2u * i];\nlet lc = F.lamps[2u * i + 1u].rgb;\nif (lc.r + lc.g + lc.b <= 0.0) { continue; }\nlet dir = normalize(p - lp.xyz);\naddLight(&lit, p, N, V, gloss, lp.xyz, lc * lampProfile(lp.w, dir));\nlet fromLamp = p - lp.xyz;\nbounce += lc * mix(0.02, 0.15 * F.opening.w, inRoom) / (1.0 + dot(fromLamp, fromLamp) / spread);\n}\nreturn albedo / PI * (lit.diffuse + bounce) + albedo * outsideLight(p, N) + spec * lit.specular / PI + emission;\n}\nfn skyGradient(d: vec3<f32>) -> vec3<f32> {\nlet up = max(d.y, 0.0);\nlet tod = F.sun.w;\nlet sunDir = F.sunDir.xyz;\nvar col: vec3<f32>;\nif (tod < 0.5) {\ncol = mix(vec3<f32>(0.0016, 0.0022, 0.0042), vec3<f32>(0.0005, 0.0008, 0.0019), pow(up, 0.5));\ncol += vec3<f32>(0.0004, 0.0007, 0.0004) * smoothstep(0.3, 0.0, up) * (1.0 - F.skyLook.z);\n} else if (tod < 1.5) {\nlet toward = pow(max(dot(normalize(vec3<f32>(d.x, 0.0, d.z)), normalize(vec3<f32>(sunDir.x, 0.0, sunDir.z) + vec3<f32>(1e-5, 0.0, 0.0))), 0.0), 3.0);\nlet horizon = mix(vec3<f32>(0.012, 0.014, 0.028), vec3<f32>(0.06, 0.028, 0.012), toward);\ncol = mix(horizon, vec3<f32>(0.004, 0.008, 0.026), pow(up, 0.45));\n} else {\ncol = mix(vec3<f32>(0.26, 0.3, 0.34), vec3<f32>(0.07, 0.13, 0.3), pow(up, 0.6));\ncol += vec3<f32>(1.0, 0.9, 0.7) * 0.4 * pow(max(dot(d, sunDir), 0.0), 64.0);\n}\nlet glow = F.skyLook.z * (1.0 - 0.3 * F.grade.y);\ncol += glow * (vec3<f32>(0.0035, 0.0055, 0.011) * (0.7 + 0.3 * up) + vec3<f32>(0.005, 0.007, 0.011) * pow(max(dot(d, F.moon.xyz), 0.0), 6.0));\nreturn col;\n}\nfn seen(p: vec3<f32>, N: vec3<f32>, albedo: vec3<f32>, spec: f32, gloss: f32, emission: vec3<f32>) -> vec3<f32> {\nvar colour = shade(p, N, albedo, spec, gloss, emission);\nif (F.opening.x <= 0.0) {\nlet away = p - F.camPos;\nlet haze = 1.0 - exp(-max(length(away) - 20.0, 0.0) / 380.0);\ncolour = mix(colour, skyGradient(normalize(away)), haze);\n}\nreturn colour;\n}", re = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var scal: texture_3d<f32>;\n@group(0) @binding(2) var<storage, read> bb: array<vec4<f32>>;\n@group(0) @binding(3) var<storage, read_write> lights: array<vec4<f32>>;\nconst BLOCKS = vec3<u32>(4u, 3u, 2u);\nconst WG: u32 = 256u;\nvar<workgroup> sPos: array<vec4<f32>, 256>;\nvar<workgroup> sCol: array<vec4<f32>, 256>;\n@compute @workgroup_size(256)\nfn main(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_index) li: u32) {\nlet b = wid.x;\nlet dims = vec3<u32>(F.simDims);\nlet blockSize = (dims + BLOCKS - 1u) / BLOCKS;\nlet bc = vec3<u32>(b % BLOCKS.x, (b / BLOCKS.x) % BLOCKS.y, b / (BLOCKS.x * BLOCKS.y));\nlet start = bc * blockSize;\nlet ext = min(start + blockSize, dims) - start;\nlet n = ext.x * ext.y * ext.z;\nvar accPos = vec4<f32>(0.0);\nvar accCol = vec3<f32>(0.0);\nfor (var k = li; k < n; k += WG) {\nlet cell = start + vec3<u32>(k % ext.x, (k / ext.x) % ext.y, k / (ext.x * ext.y));\nlet e = flameEmission(textureLoad(scal, cell, 0));\nlet w = dot(e, vec3<f32>(0.2126, 0.7152, 0.0722));\naccPos += vec4<f32>((vec3<f32>(cell) + 0.5) * w, w);\naccCol += e;\n}\nsPos[li] = accPos;\nsCol[li] = vec4<f32>(accCol, 0.0);\nworkgroupBarrier();\nfor (var stride = WG / 2u; stride > 0u; stride = stride >> 1u) {\nif (li < stride) {\nsPos[li] += sPos[li + stride];\nsCol[li] += sCol[li + stride];\n}\nworkgroupBarrier();\n}\nif (li == 0u) {\nlet total = sPos[0];\nvar centre = vec3<f32>(start) + vec3<f32>(ext) * 0.5;\nif (total.w > 1e-6) { centre = total.xyz / total.w; }\nlet pos = F.simOrigin + centre * F.simH;\nlet intensity = sCol[0].rgb * (F.simH * F.simH * F.simH) * F.lightGain;\nlet prevPos = lights[2u * b];\nlet prevCol = lights[2u * b + 1u];\nlet a = select(0.4, 1.0, prevPos.w == 0.0);\nlights[2u * b] = vec4<f32>(mix(prevPos.xyz, pos, a), 1.0);\nlights[2u * b + 1u] = vec4<f32>(mix(prevCol.rgb, intensity, a), 0.0);\n}\n}", ie = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var<storage, read> bb: array<vec4<f32>>;\n@group(0) @binding(2) var<storage, read> lights: array<vec4<f32>>;\n@group(0) @binding(3) var fieldOut: texture_storage_3d<rgba16float, write>;\n@compute @workgroup_size(4, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nlet dims = textureDimensions(fieldOut);\nif (any(gid >= dims)) { return; }\nlet uvw = (vec3<f32>(gid) + 0.5) / vec3<f32>(dims);\nlet p = F.simOrigin + uvw * F.simDims * F.simH;\nvar e = vec3<f32>(0.0);\nfor (var i = 0u; i < F.numLights; i++) {\nlet l = lights[2u * i].xyz - p;\ne += lights[2u * i + 1u].rgb / (dot(l, l) + 0.004);\n}\nfor (var i = 0u; i < 3u; i++) {\nlet le = F.embers[2u * i].xyz - p;\ne += F.embers[2u * i + 1u].rgb / (dot(le, le) + 0.004);\n}\nlet outside = select(0.15, 1.0, F.opening.x <= 0.0);\ne += (F.sky.rgb + 0.5 * F.sunColour.rgb) * (4.0 * PI * outside);\ntextureStore(fieldOut, gid, vec4<f32>(e / (4.0 * PI), 0.0));\n}", ae = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var linSamp: sampler;\n@group(0) @binding(2) var scal: texture_3d<f32>;\n@group(0) @binding(3) var depthTex: texture_depth_2d;\n@group(0) @binding(4) var<storage, read> bb: array<vec4<f32>>;\n@group(0) @binding(5) var vel: texture_3d<f32>;\n@group(0) @binding(6) var smokeTex: texture_3d<f32>;\n@group(0) @binding(7) var lightField: texture_3d<f32>;\n@group(0) @binding(8) var flameNoise: texture_3d<f32>;\n@group(0) @binding(9) var repeatSamp: sampler;\n@group(0) @binding(10) var carriedA: texture_3d<f32>;\n@group(0) @binding(11) var carriedB: texture_3d<f32>;\nconst SMOKE_ALBEDO: f32 = 0.85;\nconst SOOT_ALBEDO: f32 = 0.15;\nconst SMOKE_SEEN: f32 = 2.5;\nconst CO_BLUE: f32 = 40.0;\n@vertex\nfn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> {\nlet p = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u));\nreturn vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);\n}\nfn smoothSample(tex: texture_3d<f32>, uvw: vec3<f32>) -> vec4<f32> {\nlet size = vec3<f32>(textureDimensions(tex));\nlet c = uvw * size - 0.5;\nlet i = floor(c);\nlet f = c - i;\nlet f2 = f * f;\nlet f3 = f2 * f;\nlet w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0;\nlet w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;\nlet w2 = (1.0 + 3.0 * f + 3.0 * f2 - 3.0 * f3) / 6.0;\nlet w3 = f3 / 6.0;\nlet g0 = w0 + w1;\nlet g1 = w2 + w3;\nlet h0 = (i - 0.5 + w1 / g0) / size;\nlet h1 = (i + 1.5 + w3 / g1) / size;\nlet s000 = textureSampleLevel(tex, linSamp, vec3<f32>(h0.x, h0.y, h0.z), 0.0);\nlet s100 = textureSampleLevel(tex, linSamp, vec3<f32>(h1.x, h0.y, h0.z), 0.0);\nlet s010 = textureSampleLevel(tex, linSamp, vec3<f32>(h0.x, h1.y, h0.z), 0.0);\nlet s110 = textureSampleLevel(tex, linSamp, vec3<f32>(h1.x, h1.y, h0.z), 0.0);\nlet s001 = textureSampleLevel(tex, linSamp, vec3<f32>(h0.x, h0.y, h1.z), 0.0);\nlet s101 = textureSampleLevel(tex, linSamp, vec3<f32>(h1.x, h0.y, h1.z), 0.0);\nlet s011 = textureSampleLevel(tex, linSamp, vec3<f32>(h0.x, h1.y, h1.z), 0.0);\nlet s111 = textureSampleLevel(tex, linSamp, vec3<f32>(h1.x, h1.y, h1.z), 0.0);\nlet z0 = g0.y * (g0.x * s000 + g1.x * s100) + g1.y * (g0.x * s010 + g1.x * s110);\nlet z1 = g0.y * (g0.x * s001 + g1.x * s101) + g1.y * (g0.x * s011 + g1.x * s111);\nreturn g0.z * z0 + g1.z * z1;\n}\nfn fieldSample(tex: texture_3d<f32>, uvw: vec3<f32>) -> vec4<f32> {\nif (F.grade.z > 0.5) { return smoothSample(tex, uvw); }\nreturn textureSampleLevel(tex, linSamp, uvw, 0.0);\n}\nconst DETAIL_SIZE = vec3<f32>(0.024, 0.06, 0.12);\nconst DETAIL_PERIOD: f32 = 8.0;\nconst DETAIL_CYCLE: f32 = 0.3;\nconst FLAME_SHARE: f32 = 0.35;\nconst FLAME_EDGE: f32 = 0.3;\nfn carriedNoise(p: vec3<f32>, moved: vec3<f32>, seed: vec3<f32>, across: vec3<f32>, along: vec3<f32>) -> f32 {\nlet was = p - moved;\nlet at = vec3<f32>(dot(was, across), was.y, dot(was, along));\nreturn textureSampleLevel(flameNoise, repeatSamp, at / (DETAIL_SIZE * DETAIL_PERIOD) + seed, 0.0).x;\n}\nfn flowNoise(p: vec3<f32>, uvw: vec3<f32>, across: vec3<f32>, along: vec3<f32>) -> f32 {\nlet cycle = F.time / DETAIL_CYCLE;\nlet ageA = fract(cycle);\nlet ageB = fract(cycle + 0.5);\nlet wA = 1.0 - abs(2.0 * ageA - 1.0);\nlet wB = 1.0 - wA;\nlet seedA = hash33(vec3<i32>(i32(floor(cycle)), 0, 101));\nlet seedB = hash33(vec3<i32>(i32(floor(cycle + 0.5)), 1, 101));\nlet nA = carriedNoise(p, textureSampleLevel(carriedA, linSamp, uvw, 0.0).xyz, seedA, across, along);\nlet nB = carriedNoise(p, textureSampleLevel(carriedB, linSamp, uvw, 0.0).xyz, seedB, across, along);\nreturn (wA * nA + wB * nB) * inverseSqrt(max(wA * wA + wB * wB, 1e-4));\n}\nfn flameSoot(s: vec4<f32>, p: vec3<f32>, uvw: vec3<f32>, across: vec3<f32>, along: vec3<f32>) -> f32 {\nlet soot = max(s.w, 0.0);\nlet flame = smoothstep(800.0, 1100.0, s.x) * (1.0 - smoothstep(1900.0, 2200.0, s.x)) * F.grade.w;\nif (flame <= 0.0 || soot <= 1e-4) { return soot; }\nlet share = 1.0 - (1.0 - FLAME_SHARE) * flame;\nlet level = log(share / max(1.0 - share, 1e-4)) / 1.702;\nlet inFlame = 1.0 - smoothstep(level - FLAME_EDGE, level + FLAME_EDGE, flowNoise(p, uvw, across, along));\nreturn soot * inFlame / share;\n}\nfn heatRamp(x: f32) -> vec3<f32> {\nreturn clamp(vec3<f32>(x * 3.0, x * 3.0 - 1.0, x * 3.0 - 2.0), vec3<f32>(0.0), vec3<f32>(1.0));\n}\nfn debugSample(s: vec4<f32>, uvw: vec3<f32>) -> vec4<f32> {\nvar r = vec4<f32>(0.0);\nswitch (F.debugView) {\ncase 1u: {\nlet x = clamp((s.x - F.tAmb) / 1500.0, 0.0, 1.0);\nr = vec4<f32>(heatRamp(x) * x * 4.0, x * 12.0);\n}\ncase 2u: {\nlet x = clamp(s.y * 4.0, 0.0, 1.0);\nr = vec4<f32>(vec3<f32>(0.2, 1.0, 0.3) * x * 4.0, x * 12.0);\n}\ncase 3u: {\nlet x = clamp(1.0 - s.z, 0.0, 1.0);\nr = vec4<f32>(vec3<f32>(0.3, 0.5, 1.0) * x * 4.0, x * 12.0);\n}\ncase 4u: {\nlet x = clamp(s.w * 3.0, 0.0, 1.0);\nr = vec4<f32>(vec3<f32>(x * 4.0), x * 12.0);\n}\ndefault: {\nlet q = uvw * F.simDims;\nlet inv = 1.0 / (F.simDims + 1.0);\nlet v = vec3<f32>(\ntextureSampleLevel(vel, linSamp, (q + vec3<f32>(0.5, 0.0, 0.0)) * inv, 0.0).x,\ntextureSampleLevel(vel, linSamp, (q + vec3<f32>(0.0, 0.5, 0.0)) * inv, 0.0).y,\ntextureSampleLevel(vel, linSamp, (q + vec3<f32>(0.0, 0.0, 0.5)) * inv, 0.0).z);\nlet x = clamp(length(v) / 3.0, 0.0, 1.0);\nr = vec4<f32>(heatRamp(x) * x * 4.0, x * 6.0);\n}\n}\nreturn r;\n}\nstruct VolumeOut {\n@location(0) light: vec4<f32>,\n@location(1) heat: vec4<f32>,\n};\n@fragment\nfn fs(@builtin(position) fragPos: vec4<f32>) -> VolumeOut {\nvar out: VolumeOut;\nout.light = vec4<f32>(0.0, 0.0, 0.0, 1.0);\nout.heat = vec4<f32>(0.0);\nlet pix = vec2<i32>(fragPos.xy);\nlet ndc = vec2<f32>(fragPos.x / F.resolution.x * 2.0 - 1.0, 1.0 - fragPos.y / F.resolution.y * 2.0);\nlet ro = F.camPos;\nlet pf = F.invViewProj * vec4<f32>(ndc, 1.0, 1.0);\nlet rd = normalize(pf.xyz / pf.w - ro);\nlet ps = F.invViewProj * vec4<f32>(ndc, textureLoad(depthTex, pix, 0), 1.0);\nlet tScene = length(ps.xyz / ps.w - ro);\nlet size = F.simDims * F.simH;\nlet bmin = F.simOrigin;\nlet inv = 1.0 / rd;\nlet t0 = (bmin - ro) * inv;\nlet t1 = (bmin + size - ro) * inv;\nlet tlo = min(t0, t1);\nlet thi = max(t0, t1);\nlet tNear = max(max(tlo.x, tlo.y), max(tlo.z, 0.0));\nlet tFar = min(min(thi.x, thi.y), min(thi.z, tScene));\nif (tNear >= tFar) {\nreturn out;\n}\nlet ahead = F.invViewProj * vec4<f32>(0.0, 0.0, 1.0, 1.0);\nlet look = ahead.xyz / ahead.w - ro;\nlet along = normalize(vec3<f32>(look.x, 0.0, look.z) + vec3<f32>(0.0, 0.0, 1e-6));\nlet across = vec3<f32>(-along.z, 0.0, along.x);\nlet stepLen = F.simH * F.stepScale;\nlet steady = F.fire.x > 0.5;\nlet jitter = select(hash33(vec3<i32>(pix, i32(F.frameIdx))).x, 0.5, steady);\nvar t = tNear + jitter * stepLen;\nvar L = vec3<f32>(0.0);\nvar Tr = 1.0;\nvar heat = 0.0;\nvar step = 0;\nloop {\nif (t >= tFar || Tr < 0.005) { break; }\nvar nudge = vec3<f32>(0.0);\nif (!steady) {\nlet r = hash33(vec3<i32>(pix, i32(F.frameIdx) * 64 + step)).yz - 0.5;\nnudge = vec3<f32>(r.x, 0.0, r.y) * (mix(0.9, 0.35, F.grade.w) * F.simH);\n}\nlet uvw = (ro + rd * t + nudge - bmin) / size;\nstep++;\nvar s = fieldSample(scal, uvw);\nlet ds = min(stepLen, tFar - t);\nheat += max(s.x - 450.0, 0.0) * 0.001 * ds;\nvar e: vec3<f32>;\nvar sigma: f32;\nif (F.debugView == 0u || F.debugView >= 7u) {\nif (F.grade.w > 0.0) { s.w = flameSoot(s, ro + rd * t, uvw, across, along); }\nlet aux = fieldSample(smokeTex, uvw);\nvar smoke = F.kSmoke * max(aux.x, 0.0);\nvar fade = 1.0;\nif (F.opening.x <= 0.0) {\nlet edge = min(min(uvw.x, 1.0 - uvw.x), min(uvw.z, 1.0 - uvw.z));\nlet up = clamp((1.0 - uvw.y) / 0.5, 0.0, 1.0);\nsmoke *= up * up * smoothstep(0.0, 0.15, edge);\nfade = smoothstep(1.0, 0.86, uvw.y);\n}\nlet soot = F.kAbs * max(s.w, 0.0) * fade;\nsigma = soot + smoke;\ne = flameEmission(s) * fade;\nlet coFlame = max(aux.y, 0.0) * clamp(s.z, 0.0, 1.0) * smoothstep(820.0, 980.0, s.x);\ne += F.kBlue * CO_BLUE * coFlame * vec3<f32>(0.15, 0.35, 1.0) * fade;\nif (sigma > 1e-3) {\ne += textureSampleLevel(lightField, linSamp, uvw, 0.0).rgb * (smoke * SMOKE_ALBEDO * SMOKE_SEEN + soot * SOOT_ALBEDO);\n}\nif (F.debugView == 8u) {\ne *= 0.15;\nsigma *= 0.2;\n}\n} else if (F.debugView == 6u) {\nlet x = clamp(textureSampleLevel(smokeTex, linSamp, uvw, 0.0).x * 2.0, 0.0, 1.0);\ne = vec3<f32>(x * 4.0);\nsigma = x * 12.0;\n} else {\nlet d = debugSample(s, uvw);\ne = d.rgb;\nsigma = d.a;\n}\nlet a = exp(-sigma * ds);\nL += Tr * select(e * ds, e * (1.0 - a) / sigma, sigma > 1e-4);\nTr *= a;\nt += stepLen;\n}\nout.light = vec4<f32>(L, Tr);\nout.heat = vec4<f32>(heat, 0.0, 0.0, 0.0);\nreturn out;\n}", oe = "@group(0) @binding(0) var noiseOut: texture_storage_3d<rgba16float, write>;\nconst PERIOD: i32 = 8;\nconst NOISE_STD: f32 = 0.19;\nfn pcg4d(v0: vec4<u32>) -> vec4<u32> {\nvar v = v0 * 1664525u + 1013904223u;\nv.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;\nv ^= v >> vec4<u32>(16u);\nv.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;\nreturn v;\n}\nfn gradient(cell: vec3<i32>, channel: u32) -> vec3<f32> {\nlet c = vec3<u32>((cell % PERIOD + PERIOD) % PERIOD);\nlet h = pcg4d(vec4<u32>(c, channel));\nlet z = f32(h.x) / 4294967296.0 * 2.0 - 1.0;\nlet a = f32(h.y) / 4294967296.0 * 6.2831853;\nlet r = sqrt(1.0 - z * z);\nreturn vec3<f32>(r * cos(a), r * sin(a), z);\n}\nfn gradientNoise(p: vec3<f32>, channel: u32) -> f32 {\nlet i = vec3<i32>(floor(p));\nlet f = fract(p);\nlet u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);\nvar n = 0.0;\nfor (var k = 0; k < 8; k++) {\nlet o = vec3<i32>(k & 1, (k >> 1) & 1, (k >> 2) & 1);\nlet w = mix(1.0 - u, u, vec3<f32>(o));\nn += w.x * w.y * w.z * dot(gradient(i + o, channel), f - vec3<f32>(o));\n}\nreturn n;\n}\n@compute @workgroup_size(4, 4, 4)\nfn main(@builtin(global_invocation_id) id: vec3<u32>) {\nlet size = textureDimensions(noiseOut);\nif (any(id >= size)) { return; }\nlet p = vec3<f32>(id) * f32(PERIOD) / vec3<f32>(size);\nvar v = vec4<f32>(0.0);\nfor (var c = 0u; c < 4u; c++) {\nv[c] = gradientNoise(p, c) / NOISE_STD;\n}\ntextureStore(noiseOut, id, v);\n}", se = "struct Carry {\ndims: vec3<f32>,\nh: f32,\ndt: f32,\nrenewA: f32,\nrenewB: f32,\npad: f32,\n};\n@group(0) @binding(0) var<uniform> C: Carry;\n@group(0) @binding(1) var vel: texture_3d<f32>;\n@group(0) @binding(2) var samp: sampler;\n@group(0) @binding(3) var inA: texture_3d<f32>;\n@group(0) @binding(4) var inB: texture_3d<f32>;\n@group(0) @binding(5) var outA: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(6) var outB: texture_storage_3d<rgba16float, write>;\n@compute @workgroup_size(4, 4, 4)\nfn main(@builtin(global_invocation_id) id: vec3<u32>) {\nif (any(vec3<f32>(id) >= C.dims)) { return; }\nlet c = vec3<f32>(id) + 0.5;\nlet inv = 1.0 / (C.dims + 1.0);\nlet v = vec3<f32>(\ntextureSampleLevel(vel, samp, (c + vec3<f32>(0.5, 0.0, 0.0)) * inv, 0.0).x,\ntextureSampleLevel(vel, samp, (c + vec3<f32>(0.0, 0.5, 0.0)) * inv, 0.0).y,\ntextureSampleLevel(vel, samp, (c + vec3<f32>(0.0, 0.0, 0.5)) * inv, 0.0).z);\nlet moved = v * C.dt;\nlet back = (c - moved / C.h) / C.dims;\nlet a = select(textureSampleLevel(inA, samp, back, 0.0).xyz + moved, vec3<f32>(0.0), C.renewA > 0.5);\nlet b = select(textureSampleLevel(inB, samp, back, 0.0).xyz + moved, vec3<f32>(0.0), C.renewB > 0.5);\ntextureStore(outA, id, vec4<f32>(a, 0.0));\ntextureStore(outB, id, vec4<f32>(b, 0.0));\n}", ce = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var<storage, read> bb: array<vec4<f32>>;\n@group(0) @binding(2) var<storage, read> lights: array<vec4<f32>>;\n@group(0) @binding(3) var keptAlbedo: texture_2d<f32>;\n@group(0) @binding(4) var keptNormal: texture_2d<f32>;\n@group(0) @binding(5) var keptEmission: texture_2d<f32>;\n@group(0) @binding(6) var keptDepth: texture_depth_2d;\n@vertex\nfn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> {\nlet p = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u));\nreturn vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);\n}\nstruct Relit {\n@location(0) colour: vec4<f32>,\n@builtin(frag_depth) depth: f32,\n};\n@fragment\nfn fs(@builtin(position) pos: vec4<f32>) -> Relit {\nlet pix = vec2<i32>(pos.xy);\nvar out: Relit;\nout.depth = textureLoad(keptDepth, pix, 0);\nout.colour = vec4<f32>(0.0, 0.0, 0.0, 1.0);\nif (out.depth >= 1.0) { return out; }\nlet e = textureLoad(keptEmission, pix, 0);\nif (e.w > 0.5) {\nout.colour = vec4<f32>(e.rgb, 1.0);\nreturn out;\n}\nlet a = textureLoad(keptAlbedo, pix, 0);\nlet n = textureLoad(keptNormal, pix, 0);\nlet ndc = vec2<f32>(pos.x / F.resolution.x * 2.0 - 1.0, 1.0 - pos.y / F.resolution.y * 2.0);\nlet w = F.invViewProj * vec4<f32>(ndc, out.depth, 1.0);\nout.colour = vec4<f32>(seen(w.xyz / w.w, n.xyz, a.rgb, a.w, n.w, e.rgb), 1.0);\nreturn out;\n}", le = "@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var samp: sampler;\nconst EDGE_THRESHOLD: f32 = 0.125;\nconst EDGE_THRESHOLD_MIN: f32 = 0.0312;\nconst SUBPIXEL: f32 = 0.75;\nconst STEPS = array<f32, 10>(1.0, 1.0, 1.0, 1.0, 1.5, 2.0, 2.0, 2.0, 4.0, 8.0);\n@vertex\nfn vs(@builtin(vertex_index) vi: u32) -> @builtin(position) vec4<f32> {\nlet p = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u));\nreturn vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);\n}\nfn luma(c: vec3<f32>) -> f32 {\nreturn dot(c, vec3<f32>(0.299, 0.587, 0.114));\n}\nfn lumaAt(uv: vec2<f32>) -> f32 {\nreturn luma(textureSampleLevel(src, samp, uv, 0.0).rgb);\n}\n@fragment\nfn fs(@builtin(position) pos: vec4<f32>) -> @location(0) vec4<f32> {\nlet px = 1.0 / vec2<f32>(textureDimensions(src));\nlet uv = pos.xy * px;\nlet centre = textureSampleLevel(src, samp, uv, 0.0);\nlet m = luma(centre.rgb);\nlet n = lumaAt(uv + vec2<f32>(0.0, -px.y));\nlet s = lumaAt(uv + vec2<f32>(0.0, px.y));\nlet e = lumaAt(uv + vec2<f32>(px.x, 0.0));\nlet w = lumaAt(uv + vec2<f32>(-px.x, 0.0));\nlet lo = min(m, min(min(n, s), min(e, w)));\nlet hi = max(m, max(max(n, s), max(e, w)));\nlet range = hi - lo;\nif (range < max(EDGE_THRESHOLD_MIN, hi * EDGE_THRESHOLD)) {\nreturn centre;\n}\nlet nw = lumaAt(uv + vec2<f32>(-px.x, -px.y));\nlet ne = lumaAt(uv + vec2<f32>(px.x, -px.y));\nlet sw = lumaAt(uv + vec2<f32>(-px.x, px.y));\nlet se = lumaAt(uv + vec2<f32>(px.x, px.y));\nlet around = (2.0 * (n + s + e + w) + nw + ne + sw + se) / 12.0;\nlet lone = smoothstep(0.0, 1.0, clamp(abs(around - m) / range, 0.0, 1.0));\nlet subpixel = lone * lone * SUBPIXEL;\nlet changeUpDown = abs(nw + sw - 2.0 * w) + 2.0 * abs(n + s - 2.0 * m) + abs(ne + se - 2.0 * e);\nlet changeAcross = abs(nw + ne - 2.0 * n) + 2.0 * abs(w + e - 2.0 * m) + abs(sw + se - 2.0 * s);\nlet alongX = changeUpDown >= changeAcross;\nlet before = select(w, n, alongX);\nlet after = select(e, s, alongX);\nlet gradBefore = abs(before - m);\nlet gradAfter = abs(after - m);\nvar stepAcross = select(px.x, px.y, alongX);\nvar otherSide = after;\nvar gradient = gradAfter;\nif (gradBefore >= gradAfter) {\nstepAcross = -stepAcross;\notherSide = before;\ngradient = gradBefore;\n}\nvar onEdge = uv;\nif (alongX) { onEdge.y += 0.5 * stepAcross; } else { onEdge.x += 0.5 * stepAcross; }\nlet edgeLuma = 0.5 * (m + otherSide);\nlet enough = 0.25 * gradient;\nlet along = select(vec2<f32>(0.0, px.y), vec2<f32>(px.x, 0.0), alongX);\nvar uvA = onEdge + along;\nvar uvB = onEdge - along;\nvar dA = lumaAt(uvA) - edgeLuma;\nvar dB = lumaAt(uvB) - edgeLuma;\nvar doneA = abs(dA) >= enough;\nvar doneB = abs(dB) >= enough;\nfor (var i = 0; i < 10; i++) {\nif (doneA && doneB) { break; }\nif (!doneA) {\nuvA += along * STEPS[i];\ndA = lumaAt(uvA) - edgeLuma;\ndoneA = abs(dA) >= enough;\n}\nif (!doneB) {\nuvB -= along * STEPS[i];\ndB = lumaAt(uvB) - edgeLuma;\ndoneB = abs(dB) >= enough;\n}\n}\nlet distA = select(uvA.y - uv.y, uvA.x - uv.x, alongX);\nlet distB = select(uv.y - uvB.y, uv.x - uvB.x, alongX);\nlet nearerA = distA < distB;\nlet dist = min(distA, distB);\nlet span = distA + distB;\nlet darker = m < edgeLuma;\nlet endTurn = select(dB, dA, nearerA) < 0.0;\nlet edgeBlend = select(0.0, 0.5 - dist / span, endTurn != darker);\nlet blend = max(edgeBlend, subpixel);\nvar at = uv;\nif (alongX) { at.y += blend * stepAcross; } else { at.x += blend * stepAcross; }\nreturn vec4<f32>(textureSampleLevel(src, samp, at, 0.0).rgb, 1.0);\n}", ue = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var linSamp: sampler;\n@group(0) @binding(2) var scal: texture_3d<f32>;\n@group(0) @binding(3) var<storage, read> bb: array<vec4<f32>>;\n@group(0) @binding(4) var<storage, read> lights: array<vec4<f32>>;\n@group(0) @binding(5) var bedMap: texture_2d<f32>;\nconst MAT_FIREBRICK: u32 = 0u;\nconst MAT_BRICK: u32 = 1u;\nconst MAT_HEARTH: u32 = 2u;\nconst MAT_IRON: u32 = 3u;\nconst MAT_EMBERS: u32 = 5u;\nconst MAT_FLOOR: u32 = 6u;\nconst MAT_MANTEL: u32 = 7u;\nconst MAT_SOOT: u32 = 8u;\nconst MAT_BRASS: u32 = 9u;\nconst MAT_PLASTER: u32 = 10u;\nconst MAT_DADO: u32 = 11u;\nconst MAT_ADOBE: u32 = 12u;\nconst MAT_TALAVERA: u32 = 13u;\nconst MAT_TERRACOTTA: u32 = 14u;\nconst MAT_BEAM: u32 = 15u;\nconst MAT_POTTERY: u32 = 16u;\nconst MAT_BARK: u32 = 17u;\nconst MAT_END_GRAIN: u32 = 18u;\nconst MAT_WAX: u32 = 19u;\nconst MAT_FLAME: u32 = 20u;\nconst MAT_RUG: u32 = 21u;\nconst MAT_SKY: u32 = 22u;\nconst MAT_GROUND: u32 = 23u;\nconst MAT_STONE: u32 = 24u;\nconst MAT_SHADE: u32 = 26u;\nconst MAT_GLASS: u32 = 27u;\nconst MAT_FIRELIGHTER: u32 = 28u;\nconst MAT_MATCH: u32 = 29u;\nconst MAT_MATCH_HEAD: u32 = 30u;\nconst MAT_JAR: u32 = 31u;\nconst MAT_TIN: u32 = 32u;\nconst MAT_GLOW: u32 = 33u;\nconst MAT_CRITTER: u32 = 34u;\nconst MAT_SPLIT_WOOD: u32 = 35u;\nconst MAT_DRIFTWOOD: u32 = 36u;\nconst MAT_WICKER: u32 = 37u;\nconst MAT_FABRIC: u32 = 38u;\nconst MAT_BOOK: u32 = 39u;\nconst MAT_PAINTING: u32 = 40u;\nconst MAT_GILT: u32 = 41u;\nconst MAT_CLOCK_FACE: u32 = 42u;\nconst MAT_PAINT: u32 = 43u;\nconst MAT_FINISH: u32 = 44u;\nconst MAT_FUR: u32 = 45u;\nconst MAT_LEAF: u32 = 46u;\nconst MAT_CERAMIC: u32 = 47u;\nconst MAT_PAGES: u32 = 48u;\nconst MAT_PLATE: u32 = 49u;\nconst MAT_CHILE: u32 = 50u;\nconst MAT_NEEDLES: u32 = 51u;\nconst MAT_SAND: u32 = 52u;\nconst MAT_TENT: u32 = 53u;\nconst MAT_KETTLE: u32 = 54u;\nconst MAT_TEA_GLASS: u32 = 55u;\nconst MAT_MOUNTAIN: u32 = 56u;\nconst MAT_HAIR: u32 = 57u;\nconst TALAVERA_TILE: f32 = 0.105;\nconst FLAME_HEIGHT: f32 = 0.03;\nconst FLAME_WIDTH: f32 = 0.0065;\nstruct VIn {\n@location(0) pos: vec3<f32>,\n@location(1) nrm: vec3<f32>,\n@location(2) uv: vec2<f32>,\n@location(3) mat: f32,\n@location(4) extra: vec3<f32>,\n};\nstruct VOut {\n@builtin(position) clip: vec4<f32>,\n@location(0) wpos: vec3<f32>,\n@location(1) nrm: vec3<f32>,\n@location(2) uv: vec2<f32>,\n@location(3) @interpolate(flat) mat: u32,\n@location(4) @interpolate(flat) extra: vec3<f32>,\n@location(5) @interpolate(flat) clear: u32,\n@location(6) place: vec3<f32>,\n};\nconst SEE_THROUGH: u32 = 128u;\nfn bayer4(pix: vec2<f32>) -> f32 {\nvar m = array<f32, 16>(0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);\nlet i = (u32(pix.y) & 3u) * 4u + (u32(pix.x) & 3u);\nreturn (m[i] + 0.5) / 16.0;\n}\nfn seeThrough(id: u32, pix: vec2<f32>, p: vec3<f32>) -> bool {\nlet near = smoothstep(0.6, 0.3, distance(p, F.camPos));\nlet fade = F.fades[id / 4u][id % 4u];\nreturn max(near, fade) > bayer4(pix);\n}\nfn bedAt(p: vec3<f32>) -> vec4<f32> {\nlet uv = vec2<f32>((p.x - F.bed.x) / (F.bed.y - F.bed.x), (p.z - F.bed.z) / (F.bed.w - F.bed.z));\nreturn textureSampleLevel(bedMap, linSamp, uv, 0.0);\n}\n@vertex\nfn vs(v: VIn) -> VOut {\nvar o: VOut;\nlet tagged = u32(v.mat + 0.5);\nlet mat = tagged % SEE_THROUGH;\no.clear = tagged / SEE_THROUGH;\nvar pos = v.pos;\nvar nrm = v.nrm;\nif (mat == MAT_FLAME) {\nlet lit = F.candles[u32(clamp(v.nrm.x, 0.0, 3.0) + 0.5)].w;\nlet t = F.time;\nlet phase = dot(v.pos, vec3<f32>(37.0, 11.0, 23.0));\nlet stretch = 1.0 + 0.1 * sin(t * 11.0 + phase) * sin(t * 3.7 + 2.0 * phase);\nlet up = v.uv.y;\nlet width = FLAME_WIDTH * pow(max(sin(3.14159 * pow(up, 0.55)), 0.0), 0.8);\nlet right = normalize(cross(vec3<f32>(0.0, 1.0, 0.0), F.camPos - v.pos));\nlet sway = vec3<f32>(sin(t * 1.9 + phase), 0.0, cos(t * 1.3 + phase)) * (0.0025 * up * up);\nlet on = select(0.0, 1.0, lit > 0.0);\npos = v.pos + (right * (v.uv.x * width) + vec3<f32>(0.0, up * FLAME_HEIGHT * stretch, 0.0) + sway) * on;\nnrm = vec3<f32>(0.0, 0.0, 1.0);\n} else if (mat == MAT_EMBERS) {\nlet depth = clamp(bedAt(v.pos).z, 0.0, 1.5);\npos.y = 0.0015 + (v.pos.y - 0.0015) * depth;\nnrm = normalize(mix(vec3<f32>(0.0, 1.0, 0.0), v.nrm, min(depth, 1.0)));\n} else if (mat == MAT_FUR) {\nif (v.extra.x < 5.0) {\nlet q = v.extra;\nlet ribs = smoothstep(-0.17, -0.07, q.z) * smoothstep(0.17, 0.07, q.z) * smoothstep(0.012, 0.045, q.y);\npos = v.pos + v.nrm * (0.003 * sin(F.time * 1.25) * ribs);\n}\n} else if (mat == MAT_GLOW) {\nlet toCam = F.camPos - v.pos;\nlet dist = length(toCam);\nlet right = normalize(cross(vec3<f32>(0.0, 1.0, 0.0), toCam));\nlet up = cross(normalize(toCam), right);\nlet pixel = 0.69 * dist / F.resolution.y;\nlet radius = max(v.nrm.y, 1.4 * pixel);\npos = v.pos + (right * v.uv.x + up * v.uv.y) * radius;\nlet r = v.nrm.y / radius;\nnrm = vec3<f32>(v.nrm.x * r * r, v.nrm.z, 0.0);\n}\no.clip = F.viewProj * vec4<f32>(pos, 1.0);\no.wpos = pos;\no.nrm = nrm;\no.uv = v.uv;\no.mat = mat;\no.extra = v.extra;\no.place = v.extra;\nreturn o;\n}\nstruct Surface {\nalbedo: vec3<f32>,\nemission: vec3<f32>,\nspec: f32,\ngloss: f32,\n};\nfn simSample(p: vec3<f32>) -> vec4<f32> {\nreturn textureSampleLevel(scal, linSamp, (p - F.simOrigin) / (F.simDims * F.simH), 0.0);\n}\nfn bricks(uv: vec2<f32>, size: vec2<f32>, joint: f32) -> vec2<f32> {\nlet row = floor(uv.y / size.y);\nlet shifted = uv.x / size.x + select(0.0, 0.5, (i32(row) & 1) == 1);\nlet col = floor(shifted);\nlet local = vec2<f32>(fract(shifted) * size.x, uv.y - row * size.y);\nlet edge = min(min(local.x, size.x - local.x), min(local.y, size.y - local.y));\nlet mortar = 1.0 - smoothstep(joint * 0.5 - 0.0015, joint * 0.5 + 0.0015, edge);\nreturn vec2<f32>(mortar, hash31(vec3<i32>(i32(col), i32(row), 17)));\n}\nfn firebrick(p: vec3<f32>, uv: vec2<f32>, N: vec3<f32>) -> Surface {\nlet b = bricks(uv, vec2<f32>(0.23, 0.065), 0.006);\nvar col = vec3<f32>(0.52, 0.4, 0.29) * (0.75 + 0.5 * b.y) * (0.85 + 0.3 * valueNoise(p * 60.0));\ncol = mix(col, vec3<f32>(0.33, 0.31, 0.29), b.x);\nif (N.y > 0.5) {\ncol = mix(col, vec3<f32>(0.3, 0.29, 0.28), 0.55 + 0.4 * fbm(p * 20.0));\n} else {\nlet above = 1.0 - 0.35 * smoothstep(0.15, 0.4, abs(p.x));\nlet soot = smoothstep(-0.05, 0.55, p.y) * above + 0.3 * (fbm(p * 7.0) - 0.5) + 0.15;\ncol *= mix(1.0, 0.08, clamp(soot, 0.0, 1.0));\n}\nreturn Surface(col, vec3<f32>(0.0), 0.02, 8.0);\n}\nfn redBrick(p: vec3<f32>, uv: vec2<f32>) -> Surface {\nlet b = bricks(uv, vec2<f32>(0.215, 0.075), 0.01);\nvar col = vec3<f32>(0.42, 0.15, 0.09) * (0.7 + 0.6 * b.y) * (0.8 + 0.4 * valueNoise(p * 45.0));\ncol = mix(col, vec3<f32>(0.42, 0.4, 0.37), b.x);\nlet stain = smoothstep(0.15, 0.0, abs(p.x) - 0.35) * smoothstep(0.62, 0.72, p.y) * smoothstep(1.0, 0.7, p.y);\ncol *= mix(1.0, 0.35, stain * (0.6 + 0.4 * fbm(p * 10.0)));\nreturn Surface(col, vec3<f32>(0.0), 0.03, 10.0);\n}\nfn hearthStone(p: vec3<f32>, uv: vec2<f32>) -> Surface {\nlet tile = uv / 0.3;\nlet f = fract(tile);\nlet edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y));\nlet id = hash31(vec3<i32>(vec2<i32>(floor(tile)), 5));\nvar col = vec3<f32>(0.13, 0.125, 0.12) * (0.75 + 0.5 * id) * (0.8 + 0.4 * fbm(p * 18.0));\ncol *= mix(0.4, 1.0, smoothstep(0.0, 0.015, edge));\nreturn Surface(col, vec3<f32>(0.0), 0.35, 40.0);\n}\nfn floorPlanks(p: vec3<f32>) -> Surface {\nlet width = 0.12;\nlet row = floor(p.z / width);\nlet along = p.x + hash31(vec3<i32>(i32(row), 3, 9)) * 2.0;\nlet board = floor(along / 1.1);\nlet id = hash31(vec3<i32>(i32(row), i32(board), 11));\nlet across = fract(p.z / width);\nlet endGap = fract(along / 1.1);\nlet gap = smoothstep(0.0, 0.025, min(across, 1.0 - across)) * smoothstep(0.0, 0.004, min(endGap, 1.0 - endGap));\nlet grain = fbm(vec3<f32>(along * 2.5, p.z * 70.0, id * 13.0));\nvar col = vec3<f32>(0.34, 0.19, 0.1) * (0.7 + 0.5 * id) * (0.75 + 0.5 * grain);\ncol *= mix(0.3, 1.0, gap);\nreturn Surface(col, vec3<f32>(0.0), 0.4, 60.0);\n}\nfn mantelWood(p: vec3<f32>) -> Surface {\nlet grain = fbm(vec3<f32>(p.x * 3.0, p.y * 80.0, p.z * 80.0));\nlet col = vec3<f32>(0.2, 0.11, 0.06) * (0.7 + 0.6 * grain);\nreturn Surface(col, vec3<f32>(0.0), 0.25, 30.0);\n}\nfn iron(uv: vec2<f32>) -> Surface {\nlet rust = fbm(vec3<f32>(uv * 80.0, 3.7));\nlet col = mix(vec3<f32>(0.03, 0.03, 0.03), vec3<f32>(0.09, 0.05, 0.03), smoothstep(0.5, 0.8, rust));\nreturn Surface(col, vec3<f32>(0.0), 0.3, 25.0);\n}\nfn embers(p: vec3<f32>) -> Surface {\nlet t = F.time;\nlet bed = bedAt(p);\nlet cover = smoothstep(0.003, 0.22, bed.z);\nlet amount = clamp(bed.z, 0.0, 1.0);\nlet bedAsh = bed.w;\nlet chunks = voronoi(p * 55.0 + (fbm(p * 40.0) - 0.5) * 0.8);\nlet gap = 1.0 - smoothstep(0.0, 0.13, chunks.y - chunks.x);\nlet lump = chunks.z;\nlet n = fbm(vec3<f32>(p.x * 22.0, p.z * 22.0, t * 0.02));\nlet breathe = fbm(vec3<f32>(p.x * 14.0 + t * 0.07, p.z * 14.0, t * 0.3));\nlet gas = simSample(p + vec3<f32>(0.0, F.simH * 2.0, 0.0));\nlet heat = smoothstep(600.0, 1300.0, gas.x);\nlet hottest = step(0.84, lump);\nlet skin = n + 0.25 * (lump - 0.5) + 0.45 * (1.0 - amount) + 0.5 * (1.0 - cover) + 0.6 * bedAsh * (1.0 - gap) - 0.45 * hottest * bedAsh;\nlet ash = smoothstep(0.66, 0.9, skin) * 0.95;\nlet seam = gap * smoothstep(0.25, 0.65, valueNoise(p * 70.0 + vec3<f32>(0.0, t * 0.05, 0.0)) + 0.3 * (1.0 - bedAsh));\nlet T = ((bed.x + F.glowBoost) * (0.84 + 0.12 * lump + 0.16 * breathe) + 100.0 * heat) * mix(1.0, 1.04, seam);\nlet coal = mix(vec3<f32>(0.03, 0.028, 0.027), vec3<f32>(0.42, 0.41, 0.39), ash);\nlet oldAsh = vec3<f32>(0.36, 0.35, 0.33) * (0.75 + 0.4 * fbm(p * 20.0));\nlet lumpy = smoothstep(0.0, 0.25, cover);\nlet albedo = mix(oldAsh, coal, lumpy);\nlet hot = smoothstep(620.0, 760.0, bed.x);\nlet g = glow(T - 60.0 * ash);\nlet through = mix(1.0, 0.06, ash) * mix(1.0, 0.55 + 0.45 * seam, bedAsh);\nlet glowLevel = dot(g, vec3<f32>(0.2126, 0.7152, 0.0722));\nlet ashLit = vec3<f32>(0.66, 0.6, 0.53) * glowLevel * 0.55 * ash;\nreturn Surface(albedo, (g * through + ashLit) * cover * hot, 0.0, 1.0);\n}\nfn bumped(N: vec3<f32>, p: vec3<f32>, amp: f32, freq: f32) -> vec3<f32> {\nlet e = 0.3 / freq;\nlet h = fbm(p * freq);\nlet g = vec3<f32>(\nfbm((p + vec3<f32>(e, 0.0, 0.0)) * freq),\nfbm((p + vec3<f32>(0.0, e, 0.0)) * freq),\nfbm((p + vec3<f32>(0.0, 0.0, e)) * freq)) - h;\nlet grad = g * (amp / e);\nreturn normalize(N - (grad - N * dot(grad, N)));\n}\nfn smokeStain(p: vec3<f32>) -> f32 {\nif (p.z < -0.005 || p.z > 0.05 || abs(p.x) > 0.8) { return 0.0; }\nlet top = openingTop(clamp(p.x, -F.opening.x * 0.999, F.opening.x * 0.999));\nlet above = p.y - top;\nlet spread = smoothstep(0.62, 0.15, abs(p.x) - 0.25 * max(above, 0.0));\nlet fresh = smoothstep(-0.03, 0.03, above);\nreturn clamp(exp(-max(above, 0.0) / 0.2) * spread * fresh * (0.45 + 0.6 * fbm(p * 7.0 + vec3<f32>(0.0, -1.3, 0.0))), 0.0, 1.0);\n}\nfn plaster(p: vec3<f32>) -> Surface {\nlet broad = fbm(p * 4.0);\nlet grit = valueNoise(p * 160.0);\nvar col = vec3<f32>(0.86, 0.81, 0.71) * (0.86 + 0.16 * broad + 0.05 * grit);\ncol *= 1.0 - 0.8 * smokeStain(p);\nreturn Surface(col, vec3<f32>(0.0), 0.02, 6.0);\n}\nfn dado(p: vec3<f32>) -> Surface {\nvar col = vec3<f32>(0.52, 0.2, 0.11) * (0.85 + 0.2 * fbm(p * 5.0));\nlet worn = smoothstep(0.68, 0.82, fbm(p * 13.0 + 4.0));\ncol = mix(col, vec3<f32>(0.8, 0.74, 0.64), worn * 0.5);\nreturn Surface(col, vec3<f32>(0.0), 0.03, 8.0);\n}\nfn adobe(p: vec3<f32>, N: vec3<f32>) -> Surface {\nlet broad = fbm(p * 5.0);\nlet fine = fbm(p * 38.0);\nlet baked = smoothstep(0.38, 0.04, p.y) * smoothstep(0.45, 0.1, abs(p.x));\nvar col = mix(vec3<f32>(0.52, 0.41, 0.3), vec3<f32>(0.55, 0.3, 0.18), baked) * (0.8 + 0.3 * broad) * (0.9 + 0.2 * fine);\nlet cells = voronoi(p * 9.0 + (fbm(p * 5.0) - 0.5) * 1.2);\nlet cracked = smoothstep(0.55, 0.7, fbm(p * 3.0 + 7.0));\ncol *= 1.0 - 0.32 * cracked * (1.0 - smoothstep(0.0, 0.02, cells.y - cells.x));\nvar glaze = 0.0;\nif (N.y > 0.6) {\ncol = mix(col, vec3<f32>(0.3, 0.29, 0.28) * (0.8 + 0.4 * fine), 0.6 + 0.35 * fbm(p * 20.0));\n} else {\nlet streaks = fbm(vec3<f32>(p.x * 16.0, p.y * 2.5, p.z * 16.0));\nlet soot = smoothstep(-0.05, 0.55, p.y) + 0.3 * (streaks - 0.5) + 0.3 * smoothstep(-0.12, -0.38, p.z) + 0.2 * smoothstep(0.3, 0.0, abs(p.x)) - 0.12;\ncol *= mix(1.0, 0.06, clamp(soot, 0.0, 1.0));\nglaze = smoothstep(0.58, 0.74, fbm(p * 7.0 + 3.0)) * smoothstep(0.25, 0.55, p.y);\n}\nreturn Surface(col, vec3<f32>(0.0), mix(0.02, 0.3, glaze), mix(6.0, 45.0, glaze));\n}\nfn talavera(uv: vec2<f32>, p: vec3<f32>) -> Surface {\nlet g = uv / TALAVERA_TILE;\nlet cell = floor(g);\nlet f = fract(g) - 0.5;\nlet id = hash31(vec3<i32>(vec2<i32>(cell), 13));\nlet wobble = (valueNoise(vec3<f32>(uv * 90.0, 2.0)) - 0.5) * 0.035;\nlet edge = 0.5 - max(abs(f.x), abs(f.y));\nlet grout = 1.0 - smoothstep(0.012, 0.028, edge);\nlet r = length(f);\nlet a = atan2(f.y, f.x);\nlet rosette = (i32(cell.x + cell.y) & 1) == 0;\nvar petal = 0.17 + 0.09 * abs(cos(4.0 * a));\nif (!rosette) {\npetal = 0.09 + 0.2 * pow(abs(cos(2.0 * a)), 12.0) + 0.2 * pow(abs(sin(2.0 * a)), 12.0);\n}\nlet flower = smoothstep(0.012, -0.004, r - petal + wobble);\nlet outline = smoothstep(0.012, 0.003, abs(r - petal + wobble) - 0.004);\nlet eye = smoothstep(0.01, -0.004, r - 0.05 + wobble);\nlet rc = length(abs(f) - vec2<f32>(0.5));\nlet corner = smoothstep(0.01, -0.004, rc - 0.19 + wobble);\nlet ring = smoothstep(0.012, 0.003, abs(rc - 0.19 + wobble) - 0.012);\nlet border = smoothstep(0.01, 0.002, abs(edge - 0.055 + wobble * 0.5) - 0.006);\nlet glaze = vec3<f32>(0.9, 0.87, 0.78);\nlet cobalt = vec3<f32>(0.05, 0.11, 0.45);\nlet yellow = vec3<f32>(0.88, 0.58, 0.1);\nvar col = glaze;\ncol = mix(col, yellow, corner);\ncol = mix(col, cobalt, ring);\ncol = mix(col, select(yellow, cobalt, rosette), flower);\ncol = mix(col, cobalt, outline * select(1.0, 0.0, rosette));\ncol = mix(col, select(cobalt, yellow, rosette), eye);\ncol = mix(col, cobalt, border * (1.0 - corner) * (1.0 - ring));\ncol *= 0.93 + 0.1 * id;\ncol = mix(col, vec3<f32>(0.5, 0.47, 0.42), grout);\ncol *= 1.0 - 0.7 * smokeStain(p);\nreturn Surface(col, vec3<f32>(0.0), mix(0.55, 0.05, grout), 90.0);\n}\nfn terracotta(uv: vec2<f32>) -> Surface {\nlet size = 0.3;\nlet g = uv / size;\nlet cell = floor(g);\nlet f = fract(g);\nlet id = hash31(vec3<i32>(vec2<i32>(cell), 21));\nlet wob = (valueNoise(vec3<f32>(uv * 40.0, 5.0)) - 0.5) * 0.006;\nlet edge = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * size + wob;\nlet grout = 1.0 - smoothstep(0.004, 0.008, edge);\nvar col = vec3<f32>(0.56, 0.26, 0.13) * (0.78 + 0.4 * id);\ncol *= 0.8 + 0.35 * fbm(vec3<f32>(uv * 8.0, id * 9.0));\ncol = mix(col, col * vec3<f32>(0.6, 0.5, 0.45), smoothstep(0.55, 0.85, fbm(vec3<f32>(uv * 3.5, id * 5.0))) * 0.6);\ncol = mix(col, vec3<f32>(0.4, 0.36, 0.31), grout);\nreturn Surface(col, vec3<f32>(0.0), mix(0.25, 0.02, grout), 30.0);\n}\nfn beam(p: vec3<f32>) -> Surface {\nlet grain = fbm(vec3<f32>(p.x * 1.5, p.y * 60.0, p.z * 60.0));\nlet adze = smoothstep(0.15, 0.95, fract(p.x * 8.0 + (fbm(p * 10.0) - 0.5) * 1.2));\nvar col = vec3<f32>(0.27, 0.16, 0.09) * (0.6 + 0.55 * grain) * (0.82 + 0.25 * adze);\nlet crack = smoothstep(0.035, 0.0, abs(fbm(vec3<f32>(p.x * 2.0, p.y * 22.0, p.z * 22.0)) - 0.5));\ncol *= 1.0 - 0.7 * crack * step(0.6, fbm(p * 3.0));\nreturn Surface(col, vec3<f32>(0.0), 0.1, 16.0);\n}\nfn pottery(uv: vec2<f32>, p: vec3<f32>) -> Surface {\nvar col = vec3<f32>(0.6, 0.3, 0.16) * (0.82 + 0.25 * fbm(p * 30.0));\nlet h = uv.y;\nlet band = smoothstep(0.004, 0.0, abs(h - 0.24) - 0.012) + smoothstep(0.003, 0.0, abs(h - 0.075) - 0.006);\nlet wave = smoothstep(0.004, 0.0, abs(h - 0.2 - 0.012 * sin(uv.x * 6.2832 * 14.0)) - 0.003);\ncol = mix(col, vec3<f32>(0.13, 0.07, 0.05), clamp(band, 0.0, 1.0));\ncol = mix(col, vec3<f32>(0.86, 0.78, 0.62), wave);\nreturn Surface(col, vec3<f32>(0.0), 0.35, 28.0);\n}\nfn bark(uv: vec2<f32>, tint: vec3<f32>) -> Surface {\nlet own = dot(tint, vec3<f32>(1.0)) > 0.0;\nlet colour = select(vec3<f32>(0.25, 0.21, 0.17), tint * 1.1, own);\nlet ridge = fbm(vec3<f32>(uv.x * 7.0, uv.y * 60.0, 3.1) + (fbm(vec3<f32>(uv * 25.0, 1.7)) - 0.5) * 1.2);\nlet furrow = smoothstep(0.35, 0.62, ridge);\nlet base = colour * (0.7 + 0.5 * fbm(vec3<f32>(uv * 45.0, 9.0)));\nvar col = mix(base * 0.28, base, furrow);\nlet pale = smoothstep(0.4, 0.55, colour.g);\nlet marks = smoothstep(0.72, 0.88, fbm(vec3<f32>(uv.x * 90.0, uv.y * 7.0, 4.0)));\ncol = mix(col, base * (1.0 - 0.85 * marks), pale);\nif (own) {\nlet gone = smoothstep(0.7, 0.76, fbm(vec3<f32>(uv.x * 9.0, uv.y * 14.0, tint.r * 40.0)));\ncol = mix(col, vec3<f32>(0.5, 0.4, 0.28) * (0.8 + 0.3 * fbm(vec3<f32>(uv.x * 5.0, uv.y * 120.0, 2.0))), gone);\n}\nreturn Surface(col, vec3<f32>(0.0), 0.03, 8.0);\n}\nfn woodColour(tone: f32, heart: f32) -> vec3<f32> {\nlet sap = mix(vec3<f32>(0.8, 0.68, 0.5), vec3<f32>(0.66, 0.5, 0.34), tone * 0.6);\nlet core = mix(vec3<f32>(0.74, 0.62, 0.45), vec3<f32>(0.33, 0.17, 0.09), tone);\nreturn mix(sap, core, heart);\n}\nfn endGrain(uv: vec2<f32>, extra: vec3<f32>) -> Surface {\nlet R = max(extra.x, 0.01);\nlet r = uv.x;\nlet rel = r / R;\nlet dir = vec2<f32>(cos(uv.y), sin(uv.y));\nlet c = dir * r;\nlet wob = (fbm(vec3<f32>(c * 25.0, extra.z)) - 0.5) * 0.005;\nlet ring = fract((r + wob) / 0.0032);\nlet late = smoothstep(0.62, 0.95, ring);\nlet heart = smoothstep(0.8, 0.6, rel + (fbm(vec3<f32>(dir * 3.0, extra.z + 1.0)) - 0.5) * 0.1);\nvar col = woodColour(extra.y, heart) * (1.0 - 0.25 * late) * (0.9 + 0.15 * fbm(vec3<f32>(c * 60.0, extra.z)));\nlet a = valueNoise(vec3<f32>(dir * 5.0, extra.z * 1.7));\nlet check = smoothstep(0.012, 0.0, abs(a - 0.5) - 0.003 * rel) * smoothstep(0.25, 0.75, rel);\ncol *= 1.0 - 0.75 * check;\nlet saw = 0.5 + 0.5 * sin(dot(c, vec2<f32>(0.8, 0.6)) * 800.0 + fbm(vec3<f32>(c * 40.0, 2.0)) * 3.0);\ncol *= 0.93 + 0.07 * saw;\ncol *= mix(0.55, 1.0, smoothstep(0.0015, 0.004, r));\ncol = mix(col, vec3<f32>(0.13, 0.1, 0.08) * (0.8 + 0.4 * fbm(vec3<f32>(c * 90.0, 3.0))), smoothstep(0.9, 0.95, rel));\nreturn Surface(col, vec3<f32>(0.0), 0.03, 8.0);\n}\nfn splitWood(uv: vec2<f32>, extra: vec3<f32>, p: vec3<f32>) -> Surface {\nlet R = max(extra.x, 0.01);\nlet heart = smoothstep(0.8, 0.6, uv.y / R);\nvar col = woodColour(extra.y, heart);\nlet fibre = fbm(vec3<f32>(uv.x * 5.0, uv.y * 260.0, extra.z));\nlet streak = fbm(vec3<f32>(uv.x * 1.2, uv.y * 70.0, extra.z + 3.0));\nlet torn = smoothstep(0.66, 0.74, fbm(vec3<f32>(uv.x * 14.0, uv.y * 140.0, extra.z + 5.0)));\ncol *= (0.7 + 0.42 * fibre) * (0.85 + 0.25 * streak) * (1.0 - 0.35 * torn);\nlet rings = 0.5 + 0.5 * sin(uv.y * 1900.0 + (fbm(vec3<f32>(uv.x * 3.0, uv.y * 40.0, extra.z)) - 0.5) * 8.0);\ncol *= 0.9 + 0.12 * rings;\ncol = mix(col, vec3<f32>(0.45, 0.43, 0.4) * (0.8 + 0.3 * fibre), 0.3 * smoothstep(0.55, 0.8, fbm(p * 7.0)));\nreturn Surface(col, vec3<f32>(0.0), 0.04, 10.0);\n}\nfn driftwood(uv: vec2<f32>, p: vec3<f32>) -> Surface {\nlet grain = fbm(vec3<f32>(uv.x * 7.0, uv.y * 110.0, 2.3));\nvar col = vec3<f32>(0.6, 0.56, 0.5) * (0.72 + 0.38 * grain);\nlet crack = smoothstep(0.035, 0.0, abs(fbm(vec3<f32>(uv.x * 2.5, uv.y * 45.0, 7.1)) - 0.5));\ncol *= 1.0 - 0.65 * crack;\ncol = mix(col, vec3<f32>(0.38, 0.29, 0.21), 0.35 * smoothstep(0.5, 0.8, fbm(p * 18.0)));\nreturn Surface(col, vec3<f32>(0.0), 0.05, 10.0);\n}\nfn candleGlow(p: vec3<f32>, reach: f32) -> vec3<f32> {\nvar lit = vec3<f32>(0.0);\nfor (var i = 0u; i < 4u; i++) {\nlet c = F.candles[i];\nif (c.w <= 0.0) { continue; }\nlit += blackbody(CANDLE_TEMP) * c.w * 900.0 * exp(-length(p - c.xyz) / reach);\n}\nreturn lit;\n}\nfn wax(p: vec3<f32>) -> Surface {\nreturn Surface(vec3<f32>(0.88, 0.76, 0.5), candleGlow(p, 0.01), 0.25, 20.0);\n}\nfn candleFlame(uv: vec2<f32>) -> Surface {\nlet across = abs(uv.x);\nlet up = uv.y;\nlet core = (1.0 - across * across) * smoothstep(1.0, 0.25, up);\nlet T = 1500.0 + 520.0 * core;\nlet blue = smoothstep(0.28, 0.0, up) * (1.0 - across);\nlet edge = smoothstep(1.0, 0.6, across);\nlet e = (glow(T) * (1.2 + 2.5 * core) * (1.0 - 0.8 * blue) + vec3<f32>(0.04, 0.08, 0.35) * blue) * edge;\nreturn Surface(vec3<f32>(0.0), e, 0.0, 1.0);\n}\nfn milkyWay(d: vec3<f32>) -> vec3<f32> {\nlet g = vec3<f32>(dot(F.worldToGalaxy[0].xyz, d), dot(F.worldToGalaxy[1].xyz, d), dot(F.worldToGalaxy[2].xyz, d));\nlet b = asin(clamp(g.z, -1.0, 1.0));\nlet l = atan2(g.y, g.x);\nlet centre = 0.5 + 0.5 * cos(l);\nlet width = 0.075 + 0.09 * centre * centre;\nlet disc = exp(-b * b / (2.0 * width * width)) * (0.22 + 0.78 * centre);\nlet bulge = exp(-(l * l + 2.5 * b * b) / (2.0 * 0.19 * 0.19));\nlet clouds = 0.35 + 1.3 * fbm(g * 16.0) * (0.5 + 0.5 * fbm(g * 5.0 + 2.0));\nlet riftAlong = smoothstep(-0.3, -0.05, l) * smoothstep(1.5, 1.2, l);\nlet rift = exp(-pow((b - 0.03 - 0.02 * sin(l * 5.0)) / 0.028, 2.0)) * riftAlong * (0.5 + 0.7 * fbm(g * 25.0));\nlet lanes = smoothstep(0.55, 0.8, fbm(g * 10.0 + 5.0)) * exp(-b * b / 0.006);\nlet dust = clamp(1.0 - 0.9 * rift - 0.35 * lanes, 0.08, 1.0);\nlet light = (disc * clouds + 1.4 * bulge) * dust;\nreturn mix(vec3<f32>(0.85, 0.88, 1.0), vec3<f32>(1.0, 0.88, 0.72), clamp(bulge * 2.0, 0.0, 1.0)) * light * 0.011;\n}\nfn moonAlbedo(lat: f32, lon: f32) -> f32 {\nvar maria = array<vec3<f32>, 16>(\nvec3<f32>(33.0, -16.0, 16.0), vec3<f32>(28.0, 17.0, 9.0), vec3<f32>(8.5, 31.0, 11.0), vec3<f32>(17.0, 59.0, 8.0),\nvec3<f32>(-8.0, 51.0, 9.0), vec3<f32>(-15.0, 35.0, 5.5), vec3<f32>(-21.0, -17.0, 10.0), vec3<f32>(-24.0, -39.0, 6.0),\nvec3<f32>(13.0, 4.0, 4.0), vec3<f32>(7.0, -31.0, 7.0), vec3<f32>(-10.0, -23.0, 5.0), vec3<f32>(20.0, -55.0, 16.0),\nvec3<f32>(5.0, -60.0, 13.0), vec3<f32>(38.0, -48.0, 10.0), vec3<f32>(56.0, -20.0, 6.0), vec3<f32>(56.0, 15.0, 6.0));\nvar dark = 0.0;\nfor (var i = 0; i < 16; i++) {\nlet m = maria[i];\nlet dLon = (lon - m.y) * cos(radians(lat));\nlet dist = length(vec2<f32>(lat - m.x, dLon));\ndark = max(dark, smoothstep(m.z * 1.15, m.z * 0.6, dist + 3.0 * (valueNoise(vec3<f32>(lat * 0.2, lon * 0.2, 3.0)) - 0.5)));\n}\nlet tycho = length(vec2<f32>(lat + 43.0, (lon + 11.0) * cos(radians(lat))));\nlet rays = smoothstep(0.8, 1.0, valueNoise(vec3<f32>(atan2(lat + 43.0, lon + 11.0) * 6.0, 0.0, 1.0))) * smoothstep(40.0, 5.0, tycho);\nreturn mix(1.0, 0.52, dark) * (0.92 + 0.12 * valueNoise(vec3<f32>(lat * 0.5, lon * 0.5, 7.0))) + 0.5 * smoothstep(2.5, 1.0, tycho) + 0.15 * rays;\n}\nfn moonDisc(d: vec3<f32>) -> vec3<f32> {\nlet m = F.moon.xyz;\nlet r = F.moonSun.w;\nlet c = dot(d, m);\nlet halo = vec3<f32>(0.012, 0.013, 0.016) * pow(F.moon.w, 2.0) * exp(-acos(clamp(c, -1.0, 1.0)) / 0.04);\nif (c < cos(r)) { return halo; }\nlet pole = normalize(vec3<f32>(F.starsToWorld[0].z, F.starsToWorld[1].z, F.starsToWorld[2].z));\nlet east = normalize(cross(pole, m));\nlet north = cross(m, east);\nlet q = vec2<f32>(dot(d, -east), dot(d, north)) / sin(r);\nlet z = sqrt(max(1.0 - dot(q, q), 0.0));\nlet n = -east * q.x + north * q.y - m * z;\nlet lit = dot(n, F.moonSun.xyz);\nlet shade = smoothstep(-0.03, 0.12, lit) * (0.65 + 0.35 * sqrt(max(lit, 0.0)));\nlet albedo = moonAlbedo(degrees(asin(clamp(q.y, -1.0, 1.0))), degrees(atan2(q.x, max(z, 1e-3))));\nlet earthshine = 0.012 * (1.0 - F.moon.w);\nlet edge = smoothstep(1.0, 0.97, length(q));\nreturn (vec3<f32>(1.0, 0.97, 0.9) * 1.8 * albedo * (shade + earthshine)) * edge + halo;\n}\nfn sky(d: vec3<f32>) -> vec3<f32> {\nvar col = skyGradient(d);\nif (F.skyLook.y > 0.0) {\ncol += milkyWay(d) * F.skyLook.y * (1.0 + 0.8 * F.grade.y) * smoothstep(-0.02, 0.2, d.y);\n}\nif (F.moon.w >= 0.0) {\ncol += moonDisc(d) * smoothstep(-0.01, 0.01, d.y);\n}\nreturn col;\n}\nfn ground(p: vec3<f32>) -> Surface {\nlet r = length(p.xz);\nlet n = fbm(p * 3.0);\nlet fine = fbm(p * 40.0);\nvar col = mix(vec3<f32>(0.16, 0.18, 0.07), vec3<f32>(0.3, 0.27, 0.12), smoothstep(0.35, 0.7, fbm(p * 0.9 + 4.0))) * (0.75 + 0.5 * fine);\ncol = mix(col, vec3<f32>(0.2, 0.12, 0.13) * (0.8 + 0.4 * fine), smoothstep(0.62, 0.75, fbm(p * 1.7 + 13.0)) * 0.7);\nlet flower = step(0.985, valueNoise(p * 70.0)) * smoothstep(3.0, 6.0, r) * (1.0 - smoothstep(22.0, 28.0, r));\ncol = mix(col, select(vec3<f32>(0.35, 0.28, 0.6), vec3<f32>(0.7, 0.14, 0.08), valueNoise(p * 9.0) > 0.5), flower);\nlet bare = smoothstep(2.6, 1.2, r + 0.5 * (n - 0.5));\ncol = mix(col, vec3<f32>(0.2, 0.15, 0.1) * (0.75 + 0.5 * fine), bare);\nlet ash = smoothstep(0.45, 0.2, r + 0.08 * (n - 0.5));\ncol = mix(col, vec3<f32>(0.31, 0.3, 0.28) * (0.7 + 0.5 * fine), ash);\ncol *= mix(1.0, 0.25, smoothstep(0.75, 0.9, fbm(p * 30.0 + 11.0)) * ash);\ncol = mix(col, vec3<f32>(0.12, 0.08, 0.05) * (0.7 + 0.5 * fine), smoothstep(30.0, 38.0, r) * 0.8);\nlet crowns = voronoi(p * 0.45);\nlet canopy = vec3<f32>(0.03, 0.045, 0.03) * (0.5 + 0.9 * (1.0 - crowns.x)) * (0.8 + 0.4 * fbm(p * 0.2));\ncol = mix(col, canopy, smoothstep(55.0, 70.0, r));\nreturn Surface(col, vec3<f32>(0.0), 0.02, 4.0);\n}\nfn mountain(uv: vec2<f32>, p: vec3<f32>, N: vec3<f32>) -> Surface {\nlet h = uv.x;\nlet ridge = uv.y;\nlet steep = 1.0 - N.y;\nlet broad = fbm(p * 0.25);\nlet fine = fbm(p * 1.7);\nlet snowline = 0.36 + 0.1 * (broad - 0.5) - 0.1 * (1.0 - ridge);\nvar snow = smoothstep(snowline - 0.02, snowline + 0.06, h);\nsnow *= 1.0 - smoothstep(0.2, 0.34, steep + 0.2 * (fine - 0.5));\nlet bare = mix(0.56, 0.76, smoothstep(0.35, 0.82, h)) + 0.2 * (broad - 0.5) + 0.12 * (fbm(p * 0.7) - 0.5) + 0.06 * (fine - 0.5);\nsnow *= 1.0 - smoothstep(bare - 0.03, bare + 0.03, ridge) * smoothstep(0.93, 0.8, h);\nlet glacier = smoothstep(0.7, 0.4, h) * smoothstep(0.75, 0.35, ridge);\nlet crevasses = smoothstep(0.6, 0.8, valueNoise(vec3<f32>(p.x * 1.1, h * 60.0, p.z * 1.1)));\nvar ice = mix(vec3<f32>(0.8, 0.83, 0.88), vec3<f32>(0.5, 0.53, 0.56), glacier * 0.75) * (0.9 + 0.12 * fine);\nice *= 1.0 - 0.3 * crevasses * glacier;\nlet rock = mix(vec3<f32>(0.08, 0.075, 0.075), vec3<f32>(0.19, 0.15, 0.12), smoothstep(0.35, 0.75, fine));\nlet meadow = vec3<f32>(0.09, 0.09, 0.05) * (0.8 + 0.4 * fine);\nlet forest = vec3<f32>(0.025, 0.038, 0.028) * (0.7 + 0.5 * fbm(p * 0.9));\nvar col = mix(forest, meadow, smoothstep(0.2, 0.26, h + 0.04 * (broad - 0.5)));\ncol = mix(col, rock, smoothstep(0.26, 0.34, h + 0.04 * (broad - 0.5)));\ncol = mix(col, ice, snow);\nlet afterglow = select(0.0, 1.0, F.sun.w > 0.5 && F.sun.w < 1.5) * snow;\nreturn Surface(col, vec3<f32>(0.022, 0.009, 0.012) * afterglow, 0.05 * snow, 8.0);\n}\nfn hair(p: vec3<f32>) -> Surface {\nlet locks = fbm(vec3<f32>(p.x * 45.0, p.y * 9.0, p.z * 45.0));\nlet col = mix(vec3<f32>(0.045, 0.035, 0.03), vec3<f32>(0.13, 0.075, 0.045), locks) * (0.8 + 0.4 * fbm(p * 160.0));\nreturn Surface(col, vec3<f32>(0.0), 0.05, 5.0);\n}\nfn stone(p: vec3<f32>, N: vec3<f32>) -> Surface {\nlet speck = valueNoise(p * 400.0);\nvar col = vec3<f32>(0.36, 0.35, 0.33) * (0.75 + 0.35 * fbm(p * 25.0)) * (0.85 + 0.3 * speck);\nlet lichen = smoothstep(0.62, 0.75, fbm(p * 18.0 + 5.0)) * smoothstep(0.2, 0.8, N.y);\ncol = mix(col, vec3<f32>(0.42, 0.44, 0.3), lichen * 0.7);\nlet toFire = normalize(vec3<f32>(-p.x, 0.0, -p.z));\nlet soot = smoothstep(0.2, 0.9, dot(N, toFire)) * smoothstep(0.5, 0.3, length(p.xz)) * smoothstep(0.12, 0.02, p.y);\ncol *= 1.0 - 0.7 * clamp(soot * (0.6 + 0.6 * fbm(p * 12.0)), 0.0, 1.0);\nreturn Surface(col, vec3<f32>(0.0), 0.08, 12.0);\n}\nfn needles(p: vec3<f32>) -> Surface {\nlet fine = valueNoise(p * 110.0);\nvar col = vec3<f32>(0.055, 0.085, 0.045) * (0.55 + 0.8 * fbm(p * 5.0)) * (0.7 + 0.55 * fine);\ncol = mix(col, vec3<f32>(0.1, 0.13, 0.05), smoothstep(0.62, 0.85, fine) * 0.45);\nreturn Surface(col, vec3<f32>(0.0), 0.03, 6.0);\n}\nfn sand(p: vec3<f32>) -> Surface {\nlet r = length(p.xz);\nvar col = vec3<f32>(0.66, 0.37, 0.2) * (0.86 + 0.16 * fbm(p * 1.3)) * (0.9 + 0.12 * valueNoise(p * 500.0));\ncol = mix(col, col * 1.12, smoothstep(0.5, 3.0, p.y) * 0.5);\nlet ash = smoothstep(0.46, 0.2, r + 0.07 * (fbm(p * 8.0) - 0.5));\ncol = mix(col, vec3<f32>(0.3, 0.29, 0.28) * (0.7 + 0.5 * fbm(p * 30.0)), ash);\ncol *= 1.0 - 0.75 * smoothstep(0.75, 0.9, fbm(p * 35.0 + 11.0)) * ash;\nlet trodden = smoothstep(1.8, 0.8, r) * (1.0 - ash);\ncol *= 1.0 - 0.12 * trodden * fbm(p * 12.0);\nreturn Surface(col, vec3<f32>(0.0), 0.02, 6.0);\n}\nfn ripples(N: vec3<f32>, p: vec3<f32>) -> vec3<f32> {\nlet r = length(p.xz);\nlet k = 2.0 * PI / 0.085;\nlet phase = dot(p.xz, normalize(vec2<f32>(0.94, 0.33))) * k + 4.0 * fbm(p * 1.5);\nlet patchy = smoothstep(0.3, 0.7, fbm(p * 0.35 + 9.0));\nlet slope = cos(phase) * 0.16 * smoothstep(1.2, 3.0, r) * (1.0 - smoothstep(12.0, 30.0, distance(p, F.camPos))) * patchy;\nlet across = normalize(vec3<f32>(0.94, 0.0, 0.33));\nreturn normalize(N - across * slope);\n}\nfn tentCloth(uv: vec2<f32>, p: vec3<f32>) -> Surface {\nlet s = uv.y / 0.62;\nlet id = hash31(vec3<i32>(i32(floor(s)), 5, 11));\nlet f = fract(s);\nlet weave = 0.78 + 0.34 * valueNoise(vec3<f32>(uv.x * 260.0, uv.y * 60.0, 1.0));\nvar col = mix(vec3<f32>(0.045, 0.04, 0.036), vec3<f32>(0.085, 0.06, 0.042), id) * weave * (0.85 + 0.3 * fbm(p * 3.0));\nlet pale = step(0.62, id) * smoothstep(0.02, 0.0, abs(f - 0.13) - 0.012);\ncol = mix(col, vec3<f32>(0.36, 0.31, 0.24) * weave, pale * 0.85);\ncol *= mix(1.0, 0.5, smoothstep(0.035, 0.0, min(f, 1.0 - f)));\nreturn Surface(col, vec3<f32>(0.0), 0.03, 4.0);\n}\nfn kettleMetal(uv: vec2<f32>, p: vec3<f32>) -> Surface {\nlet soot = smoothstep(0.1, 0.02, uv.y + 0.03 * (fbm(p * 40.0) - 0.5));\nvar col = mix(vec3<f32>(0.34, 0.33, 0.31), vec3<f32>(0.02, 0.018, 0.016), soot) * (0.85 + 0.25 * fbm(p * 80.0));\nreturn Surface(col, vec3<f32>(0.0), mix(0.55, 0.05, soot), mix(50.0, 4.0, soot));\n}\nfn teaGlass() -> Surface {\nreturn Surface(vec3<f32>(0.2, 0.07, 0.02), vec3<f32>(0.0), 0.8, 120.0);\n}\nfn lampShade(uv: vec2<f32>) -> Surface {\nlet pleat = 0.85 + 0.15 * sin(uv.y * 520.0);\nlet glowing = F.lamps[1].rgb * F.lamps[1].w * pleat;\nreturn Surface(vec3<f32>(0.78, 0.7, 0.56) * pleat, glowing, 0.02, 4.0);\n}\nfn lanternGlass() -> Surface {\nreturn Surface(vec3<f32>(0.02), F.lamps[1].rgb * F.lamps[1].w * 1.6, 0.6, 120.0);\n}\nfn jar(p: vec3<f32>) -> Surface {\nreturn Surface(vec3<f32>(0.04, 0.05, 0.05), candleGlow(p, 0.03) * 0.15, 0.6, 120.0);\n}\nfn firelighter(p: vec3<f32>, N: vec3<f32>, uv: vec2<f32>) -> Surface {\nvar col = vec3<f32>(0.86, 0.83, 0.74) * (0.8 + 0.25 * fbm(p * 300.0));\nlet top = smoothstep(0.3, 0.9, N.y);\ncol = mix(col, vec3<f32>(0.05, 0.04, 0.035), clamp(uv.x * 1.5 + top * uv.y * 0.6, 0.0, 1.0));\nlet flame = glow(1250.0 + 150.0 * fbm(p * 200.0 + F.time * 3.0)) * uv.y * top * 0.8;\nreturn Surface(col, flame, 0.2, 20.0);\n}\nfn matchStick(uv: vec2<f32>) -> Surface {\nlet charred = smoothstep(uv.y + 0.004, uv.y - 0.004, uv.x);\nlet col = mix(vec3<f32>(0.78, 0.63, 0.42), vec3<f32>(0.04, 0.03, 0.03), charred);\nlet ember = glow(1000.0) * smoothstep(0.012, 0.0, abs(uv.x - uv.y)) * step(0.001, uv.y) * 0.5;\nreturn Surface(col, ember, 0.05, 8.0);\n}\nfn matchHead(uv: vec2<f32>) -> Surface {\nlet col = mix(vec3<f32>(0.5, 0.06, 0.04), vec3<f32>(0.03, 0.025, 0.025), step(0.0005, uv.y));\nreturn Surface(col, vec3<f32>(0.0), 0.2, 20.0);\n}\nstruct Look {\nN: vec3<f32>,\ns: Surface,\nunlit: bool,\n};\nfn lookAt(in: VOut) -> Look {\nlet p = in.wpos;\nif (in.clear > 0u && seeThrough(in.clear, in.clip.xy, p)) { discard; }\nif (in.mat == MAT_SKY) {\nreturn Look(vec3<f32>(0.0), Surface(vec3<f32>(0.0), sky(normalize(p - F.camPos)), 0.0, 1.0), true);\n}\nif (in.mat == MAT_GLOW) {\nlet d2 = dot(in.uv, in.uv);\nif (d2 > 1.0) { discard; }\nlet tint = select(vec3<f32>(0.55, 1.0, 0.18) * 60.0, vec3<f32>(0.85, 1.0, 0.55) * 8.0, in.nrm.y > 0.5);\nreturn Look(vec3<f32>(0.0), Surface(vec3<f32>(0.0), tint * in.nrm.x * (1.0 - d2) * (1.0 - d2), 0.0, 1.0), true);\n}\nvar N = select(normalize(F.camPos - p), normalize(in.nrm), dot(in.nrm, in.nrm) > 1e-12);\nif (in.mat == MAT_LEAF && dot(N, F.camPos - p) < 0.0) { N = -N; }\nif (in.mat == MAT_RUG && (in.uv.y < 0.0 || in.uv.y > 1.0) && !fringeThread(in.uv, in.extra)) { discard; }\nvar s: Surface;\nswitch (in.mat) {\ncase MAT_FIREBRICK: { s = firebrick(p, in.uv, N); }\ncase MAT_BRICK: { s = redBrick(p, in.uv); }\ncase MAT_HEARTH: { s = hearthStone(p, in.uv); }\ncase MAT_IRON: { s = iron(in.uv); }\ncase MAT_BRASS: { s = Surface(vec3<f32>(0.5, 0.35, 0.12), vec3<f32>(0.0), 0.7, 60.0); }\ncase MAT_PLASTER: {\ns = plaster(p);\nN = bumped(N, p, 0.0012, 9.0);\n}\ncase MAT_DADO: {\ns = dado(p);\nN = bumped(N, p, 0.0008, 9.0);\n}\ncase MAT_ADOBE: {\nN = bumped(bumped(N, p, 0.0035, 7.0), p, 0.0006, 45.0);\ns = adobe(p, N);\n}\ncase MAT_TALAVERA: { s = talavera(in.uv, p); }\ncase MAT_TERRACOTTA: { s = terracotta(in.uv); }\ncase MAT_BEAM: {\ns = beam(p);\nN = bumped(N, p, 0.002, 14.0);\n}\ncase MAT_POTTERY: { s = pottery(in.uv, p); }\ncase MAT_BARK: { s = bark(in.uv, in.extra); }\ncase MAT_END_GRAIN: { s = endGrain(in.uv, in.extra); }\ncase MAT_SPLIT_WOOD: { s = splitWood(in.uv, in.extra, p); }\ncase MAT_DRIFTWOOD: { s = driftwood(in.uv, p); }\ncase MAT_WAX: { s = wax(p); }\ncase MAT_FLAME: { s = candleFlame(in.uv); }\ncase MAT_RUG: {\nif (in.uv.y < 0.0 || in.uv.y > 1.0) {\ns = Surface(vec3<f32>(0.72, 0.64, 0.48) * (0.8 + 0.3 * valueNoise(vec3<f32>(in.uv * 400.0, 1.0))), vec3<f32>(0.0), 0.0, 1.0);\n} else {\ns = Surface(rugColour(in.uv, in.extra), vec3<f32>(0.0), 0.0, 1.0);\n}\n}\ncase MAT_WICKER: { s = wicker(in.uv); }\ncase MAT_FABRIC: { s = fabric(p, in.extra); }\ncase MAT_BOOK: { s = bookCover(in.uv, in.extra, p); }\ncase MAT_PAGES: { s = pages(p); }\ncase MAT_PAINTING: { s = painting(in.uv, in.extra.x); }\ncase MAT_GILT: { s = gilt(p); }\ncase MAT_CLOCK_FACE: { s = clockFace(in.uv); }\ncase MAT_PAINT: { s = paint(p, in.extra); }\ncase MAT_FINISH: { s = finish(p, in.extra); }\ncase MAT_FUR: { s = catFur(in.place, N); }\ncase MAT_LEAF: { s = leafSurface(in.uv, in.extra); }\ncase MAT_CERAMIC: { s = ceramic(p, in.extra); }\ncase MAT_PLATE: { s = talaveraPlate(in.uv); }\ncase MAT_CHILE: { s = chile(p); }\ncase MAT_EMBERS: { s = embers(p); }\ncase MAT_FLOOR: { s = floorPlanks(p); }\ncase MAT_MANTEL: { s = mantelWood(p); }\ncase MAT_SOOT: { s = Surface(vec3<f32>(0.02), vec3<f32>(0.0), 0.0, 1.0); }\ncase MAT_GROUND: {\ns = ground(p);\nN = bumped(N, p, 0.004, 12.0);\n}\ncase MAT_STONE: {\ns = stone(p, N);\nN = bumped(N, p, 0.004, 22.0);\n}\ncase MAT_NEEDLES: { s = needles(p); }\ncase MAT_SAND: {\ns = sand(p);\nN = ripples(N, p);\n}\ncase MAT_TENT: {\nif (dot(N, F.camPos - p) < 0.0) { N = -N; }\ns = tentCloth(in.uv, p);\n}\ncase MAT_KETTLE: { s = kettleMetal(in.uv, p); }\ncase MAT_TEA_GLASS: { s = teaGlass(); }\ncase MAT_HAIR: { s = hair(p); }\ncase MAT_MOUNTAIN: {\nN = bumped(bumped(N, p, 0.1, 0.8), p, 0.03, 3.2);\ns = mountain(in.uv, p, N);\n}\ncase MAT_SHADE: { s = lampShade(in.uv); }\ncase MAT_GLASS: { s = lanternGlass(); }\ncase MAT_JAR: { s = jar(p); }\ncase MAT_TIN: { s = Surface(vec3<f32>(0.05, 0.08, 0.06), vec3<f32>(0.0), 0.45, 40.0); }\ncase MAT_CRITTER: {\nlet toward = select(F.camPos, F.lamps[0].xyz, in.uv.x > 0.5);\nif (dot(N, toward - p) < 0.0) { N = -N; }\ns = Surface(select(vec3<f32>(0.025, 0.02, 0.02), vec3<f32>(0.6, 0.54, 0.42), in.uv.x > 0.5), vec3<f32>(0.0), 0.02, 4.0);\n}\ncase MAT_FIRELIGHTER: { s = firelighter(p, N, in.uv); }\ncase MAT_MATCH: { s = matchStick(in.uv); }\ncase MAT_MATCH_HEAD: { s = matchHead(in.uv); }\ndefault: { s = Surface(vec3<f32>(0.5), vec3<f32>(0.0), 0.0, 1.0); }\n}\nreturn Look(N, s, false);\n}\n@fragment\nfn fs(in: VOut) -> @location(0) vec4<f32> {\nlet l = lookAt(in);\nif (l.unlit) { return vec4<f32>(l.s.emission, 1.0); }\nreturn vec4<f32>(seen(in.wpos, l.N, l.s.albedo, l.s.spec, l.s.gloss, l.s.emission), 1.0);\n}\nstruct Kept {\n@location(0) albedo: vec4<f32>,\n@location(1) normal: vec4<f32>,\n@location(2) emission: vec4<f32>,\n};\n@fragment\nfn fsKeep(in: VOut) -> Kept {\nlet l = lookAt(in);\nvar k: Kept;\nk.albedo = vec4<f32>(l.s.albedo, l.s.spec);\nk.normal = vec4<f32>(l.N, l.s.gloss);\nk.emission = vec4<f32>(l.s.emission, select(0.0, 1.0, l.unlit));\nreturn k;\n}", de = "fn wicker(uv: vec2<f32>) -> Surface {\nlet u = uv.x * 96.0;\nlet v = uv.y / 0.011;\nlet across = fract(v);\nlet over = (i32(floor(u)) + i32(floor(v))) & 1;\nlet bulge = sin(3.14159 * across);\nvar col = vec3<f32>(0.5, 0.37, 0.21) * (0.55 + 0.45 * bulge) * select(0.82, 1.0, over == 0);\ncol *= 0.8 + 0.3 * fbm(vec3<f32>(uv.x * 500.0, uv.y * 40.0, 1.0));\ncol *= mix(0.3, 1.0, smoothstep(0.0, 0.14, across) * smoothstep(1.0, 0.86, across));\nreturn Surface(col, vec3<f32>(0.0), 0.06, 10.0);\n}\nfn fabric(p: vec3<f32>, colour: vec3<f32>) -> Surface {\nlet weave = 0.5 + 0.5 * sin(p.x * 1100.0 + p.z * 700.0) * sin(p.y * 1100.0);\nlet col = colour * (0.78 + 0.3 * fbm(p * 25.0)) * (0.93 + 0.07 * weave);\nreturn Surface(col, vec3<f32>(0.0), 0.02, 3.0);\n}\nfn bookCover(uv: vec2<f32>, extra: vec3<f32>, p: vec3<f32>) -> Surface {\nlet h = hash31(vec3<i32>(i32(extra.x * 9973.0), 3, 7));\nvar palette = array<vec3<f32>, 8>(\nvec3<f32>(0.36, 0.06, 0.05), vec3<f32>(0.07, 0.19, 0.11), vec3<f32>(0.07, 0.1, 0.24), vec3<f32>(0.3, 0.16, 0.07),\nvec3<f32>(0.55, 0.46, 0.32), vec3<f32>(0.1, 0.08, 0.07), vec3<f32>(0.45, 0.27, 0.07), vec3<f32>(0.22, 0.05, 0.12));\nvar col = palette[u32(h * 8.0) % 8u] * (0.75 + 0.45 * fract(h * 13.7));\ncol *= 0.85 + 0.2 * fbm(p * 90.0);\nvar spec = 0.06;\nif (extra.z > 0.0) {\nlet t = uv.y / extra.z;\nlet band = smoothstep(0.012, 0.004, abs(t - 0.09)) + smoothstep(0.012, 0.004, abs(t - 0.9))\n+ smoothstep(0.035, 0.025, abs(t - 0.66)) * step(0.45, fract(h * 7.3));\nlet gilt = clamp(band, 0.0, 1.0);\ncol = mix(col, vec3<f32>(0.6, 0.44, 0.16), gilt * 0.9);\nspec = mix(spec, 0.55, gilt);\n}\nreturn Surface(col, vec3<f32>(0.0), spec, 24.0);\n}\nfn pages(p: vec3<f32>) -> Surface {\nlet col = vec3<f32>(0.8, 0.74, 0.6) * (0.88 + 0.12 * fbm(p * 200.0));\nreturn Surface(col, vec3<f32>(0.0), 0.02, 4.0);\n}\nfn painting(uv: vec2<f32>, seed: f32) -> Surface {\nlet s = seed * 17.0;\nlet stroke = fbm(vec3<f32>(uv.x * 70.0, uv.y * 28.0, s)) - 0.5;\nlet q = uv + vec2<f32>(stroke * 0.012, stroke * 0.006);\nvar col = mix(vec3<f32>(0.86, 0.6, 0.32), vec3<f32>(0.26, 0.33, 0.48), smoothstep(0.45, 0.98, q.y));\nlet cloud = smoothstep(0.55, 0.75, fbm(vec3<f32>(q.x * 4.0, q.y * 10.0, s + 2.0)));\ncol = mix(col, vec3<f32>(0.93, 0.78, 0.58), cloud * smoothstep(0.55, 0.85, q.y) * 0.7);\nlet far = 0.52 + 0.07 * fbm(vec3<f32>(q.x * 3.0, s, 1.0)) - 0.04 * sin(q.x * 5.0 + s);\ncol = mix(col, vec3<f32>(0.36, 0.4, 0.47), smoothstep(far + 0.004, far - 0.004, q.y));\nlet near = 0.4 + 0.09 * fbm(vec3<f32>(q.x * 5.0, s + 4.0, 2.0));\ncol = mix(col, vec3<f32>(0.27, 0.31, 0.15) * (0.75 + 0.45 * fbm(vec3<f32>(q * 30.0, s))), smoothstep(near + 0.004, near - 0.004, q.y));\nlet lake = smoothstep(0.27, 0.25, q.y) * smoothstep(0.08, 0.12, q.y) * smoothstep(0.12, 0.3, q.x) * smoothstep(0.95, 0.78, q.x);\ncol = mix(col, vec3<f32>(0.62, 0.52, 0.42), lake * 0.85);\nlet trees = smoothstep(0.52, 0.6, fbm(vec3<f32>(q.x * 12.0, q.y * 6.0, s + 7.0)) + 0.35 * smoothstep(0.3, 0.0, q.y) - 0.4 * smoothstep(0.2, 0.5, q.y));\ncol = mix(col, vec3<f32>(0.1, 0.13, 0.07), trees);\nlet rim = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));\ncol *= vec3<f32>(1.0, 0.92, 0.76) * (0.8 + 0.2 * smoothstep(0.0, 0.15, rim)) * (0.85 + 0.3 * stroke);\nreturn Surface(col * 0.85, vec3<f32>(0.0), 0.18, 30.0);\n}\nfn gilt(p: vec3<f32>) -> Surface {\nlet rub = smoothstep(0.66, 0.8, fbm(p * 40.0));\nlet col = mix(vec3<f32>(0.72, 0.52, 0.2), vec3<f32>(0.4, 0.16, 0.08), rub * 0.5) * (0.9 + 0.1 * fbm(p * 90.0));\nreturn Surface(col, vec3<f32>(0.0), mix(0.9, 0.3, rub), 60.0);\n}\nfn clockFace(uv: vec2<f32>) -> Surface {\nlet r = length(uv);\nlet a = atan2(uv.x, uv.y);\nvar col = vec3<f32>(0.86, 0.82, 0.72) * (0.95 + 0.05 * valueNoise(vec3<f32>(uv * 30.0, 1.0)));\nlet hourGap = abs(fract(a / (6.2832 / 12.0) + 0.5) - 0.5) * (6.2832 / 12.0) * r;\nlet minuteGap = abs(fract(a / (6.2832 / 60.0) + 0.5) - 0.5) * (6.2832 / 60.0) * r;\nvar ink = smoothstep(0.035, 0.02, hourGap) * step(0.68, r) * step(r, 0.88);\nink = max(ink, smoothstep(0.012, 0.005, minuteGap) * step(0.82, r) * step(r, 0.88));\nink = max(ink, smoothstep(0.012, 0.0, abs(r - 0.9)));\nlet secs = F.clock.x;\nlet hand = fn_hand(uv, fract(secs / 43200.0) * 6.2832, 0.5, 0.055);\nlet minute = fn_hand(uv, fract(secs / 3600.0) * 6.2832, 0.78, 0.035);\nink = max(ink, max(hand, minute));\nink = max(ink, smoothstep(0.07, 0.05, r));\ncol = mix(col, vec3<f32>(0.03, 0.025, 0.02), ink);\nreturn Surface(col, vec3<f32>(0.0), 0.5, 60.0);\n}\nfn fn_hand(uv: vec2<f32>, a: f32, len: f32, width: f32) -> f32 {\nlet dir = vec2<f32>(sin(a), cos(a));\nlet along = dot(uv, dir);\nlet across = abs(dot(uv, vec2<f32>(dir.y, -dir.x)));\nlet taper = width * (1.0 - 0.7 * clamp(along / len, 0.0, 1.0));\nreturn smoothstep(0.01, 0.0, across - taper) * step(-0.12, along) * step(along, len);\n}\nfn paint(p: vec3<f32>, colour: vec3<f32>) -> Surface {\nreturn Surface(colour * (0.92 + 0.1 * fbm(p * 6.0) + 0.03 * valueNoise(p * 300.0)), vec3<f32>(0.0), 0.02, 5.0);\n}\nfn finish(p: vec3<f32>, colour: vec3<f32>) -> Surface {\nlet grain = fbm(vec3<f32>(p.x * 5.0 + p.z * 3.0, p.y * 60.0, p.z * 20.0 + p.x * 12.0));\nlet col = colour * (0.7 + 0.5 * grain);\nreturn Surface(col, vec3<f32>(0.0), 0.3, 40.0);\n}\nfn catFur(e: vec3<f32>, N: vec3<f32>) -> Surface {\nlet part = floor((e.x + 5.0) / 10.0);\nlet q = e - vec3<f32>(part * 10.0, 0.0, 0.0);\nlet black = vec3<f32>(0.014, 0.011, 0.008);\nlet pale = vec3<f32>(0.55, 0.47, 0.36);\nlet warm = vec3<f32>(0.27, 0.16, 0.075);\nvar col = vec3<f32>(0.2, 0.145, 0.085) * (0.7 + 0.6 * valueNoise(q * 900.0));\nvar dark = 0.0;\nvar light = 0.0;\nvar ink = 0.0;\nif (part < 0.5) {\nlet phase = (q.z + 0.3 * (0.14 - q.y)) * 290.0 + fbm(q * 13.0) * 9.0 + fbm(q * 45.0) * 2.5;\nlet broken = smoothstep(0.3, 0.62, fbm(q * vec3<f32>(40.0, 60.0, 25.0) + 3.0));\ndark = smoothstep(0.1, 0.8, sin(phase)) * broken;\ndark = max(dark, smoothstep(0.45, 0.88, N.y) * (0.7 + 0.3 * fbm(q * 50.0)));\ndark *= smoothstep(0.012, 0.045, q.y) * (0.8 + 0.25 * valueNoise(q * 800.0));\ncol = mix(col, warm, smoothstep(0.075, 0.03, q.y) * 0.65);\nlight = smoothstep(0.028, 0.006, q.y) * 0.45;\n} else if (part < 1.5) {\nlet ax = abs(q.x);\ncol = mix(col, warm, smoothstep(0.018, 0.034, ax) * smoothstep(0.012, -0.01, q.y) * 0.6);\nlet brow = smoothstep(0.011, 0.02, q.y) * smoothstep(0.032, 0.014, ax);\ndark = smoothstep(0.72, 0.97, cos(q.x * 760.0 + fbm(q * 45.0) * 2.5)) * brow * 0.85;\ndark = max(dark, smoothstep(0.0, -0.035, q.z) * smoothstep(0.0, 0.03, q.y) * 0.6);\nlet back = 0.036 - q.z;\nlet cheek = smoothstep(0.022, 0.03, ax) * smoothstep(0.05, 0.02, back);\nlet l1 = smoothstep(0.0024, 0.001, abs(q.y - (0.005 - 0.3 * back)));\nlet l2 = smoothstep(0.0022, 0.0009, abs(q.y - (-0.007 - 0.22 * back)));\ndark = max(dark, max(l1, l2) * cheek);\nlight = smoothstep(0.03, 0.042, q.z) * smoothstep(0.001, -0.009, q.y) * 0.85;\nlight = max(light, smoothstep(-0.016, -0.026, q.y) * smoothstep(0.0, 0.02, q.z) * 0.95);\nlet ex = ax - 0.0205;\nlet lid = 0.0085 - 10.0 * ex * ex;\nlet eye = smoothstep(0.0115, 0.0085, abs(ex)) * smoothstep(0.02, 0.028, q.z);\nlet d = abs(q.y - lid);\nlet rim = smoothstep(0.005, 0.003, d) * eye;\nlight = max(light, rim * 0.8);\ndark *= 1.0 - rim;\nink = smoothstep(0.0014, 0.0005, d) * eye;\n} else if (part < 2.5) {\ncol = warm * (0.8 + 0.4 * valueNoise(q * 900.0));\ndark = smoothstep(0.3, 0.9, sin((q.z - 0.6 * q.y) * 330.0 + fbm(q * 30.0) * 3.0)) * 0.85;\ndark = max(dark, smoothstep(-0.185, -0.205, q.z));\n} else if (part < 3.5) {\ndark = smoothstep(0.2, 0.85, sin(q.x * 200.0 + fbm(q * 30.0) * 1.5));\ndark = max(dark, smoothstep(0.3, 0.34, q.x));\n} else if (part < 4.5) {\nlet inside = smoothstep(-0.4, 0.4, q.z);\ncol = mix(vec3<f32>(0.075, 0.058, 0.045), vec3<f32>(0.5, 0.35, 0.3), inside);\nlight = inside * max(smoothstep(0.5, 0.95, abs(q.x)), smoothstep(0.35, 0.0, q.y)) * 0.6;\n} else if (part < 5.5) {\nlet r = length((q.xy - vec2<f32>(0.0, -0.0015)) / vec2<f32>(0.0062, 0.0042));\nlet nose = mix(vec3<f32>(0.5, 0.27, 0.22), vec3<f32>(0.14, 0.07, 0.06), smoothstep(0.7, 1.0, r));\nreturn Surface(nose * (0.9 + 0.15 * fbm(q * 900.0)), vec3<f32>(0.0), 0.3, 30.0);\n} else {\ncol = mix(warm * 1.1, pale, 0.25) * (0.85 + 0.3 * valueNoise(q * 900.0));\ndark = smoothstep(0.3, 0.9, sin(q.z * 280.0 + 1.0)) * 0.4 * smoothstep(0.004, -0.008, q.z);\nif (part > 6.5) {\ndark = max(dark, 0.7);\n}\n}\ncol = mix(col, black, dark);\ncol = mix(col, pale, light);\ncol = mix(col, black, ink);\ncol *= 0.82 + 0.3 * fbm(q * 480.0);\nreturn Surface(col, vec3<f32>(0.0), 0.04, 6.0);\n}\nfn leafSurface(uv: vec2<f32>, colour: vec3<f32>) -> Surface {\nlet rib = smoothstep(0.07, 0.0, abs(uv.x));\nlet vein = smoothstep(0.08, 0.0, abs(fract((uv.y - abs(uv.x) * 0.3) * 8.0) - 0.5) - 0.42) * smoothstep(0.05, 0.25, abs(uv.x));\nvar col = colour * (0.8 + 0.3 * fbm(vec3<f32>(uv * 18.0, 3.0)));\ncol = mix(col, colour * 1.9 + vec3<f32>(0.05, 0.05, 0.0), max(rib * 0.7, vein * 0.3));\nreturn Surface(col, vec3<f32>(0.0), 0.35, 30.0);\n}\nfn ceramic(p: vec3<f32>, colour: vec3<f32>) -> Surface {\nreturn Surface(colour * (0.9 + 0.12 * fbm(p * 40.0)), vec3<f32>(0.0), 0.5, 70.0);\n}\nfn talaveraPlate(uv: vec2<f32>) -> Surface {\nlet glaze = vec3<f32>(0.9, 0.87, 0.78);\nlet cobalt = vec3<f32>(0.05, 0.11, 0.45);\nlet yellow = vec3<f32>(0.88, 0.58, 0.1);\nlet green = vec3<f32>(0.1, 0.34, 0.16);\nlet wob = (valueNoise(vec3<f32>(uv * 25.0, 4.0)) - 0.5) * 0.03;\nlet r = length(uv) + wob;\nlet a = atan2(uv.y, uv.x);\nlet turn = a / 6.2832 * 12.0;\nvar col = glaze;\nif (r < 0.3 + 0.12 * cos(a * 8.0)) { col = cobalt; }\nif (r < 0.12) { col = yellow; }\nif (r < 0.05) { col = cobalt; }\nif (abs(r - 0.5) < 0.025) { col = cobalt; }\nlet la = fract(turn) - 0.5;\nlet lr = (r - 0.665) / 0.1;\nif (r > 0.55 && r < 0.78 && abs(la) * 2.2 + lr * lr * 0.9 < 0.5) {\ncol = select(green, cobalt, (i32(floor(turn + 12.0)) & 1) == 0);\n}\nif (length(vec2<f32>(fract(turn + 0.5) - 0.5, (r - 0.665) * 3.0)) < 0.09) { col = yellow; }\nif (abs(r - 0.83) < 0.03) { col = yellow; }\nif (r > 0.88) {\ncol = cobalt;\nif (length(vec2<f32>(fract(turn * 2.0) - 0.5, (r - 0.94) * 8.0)) < 0.22) { col = glaze; }\n}\nreturn Surface(col * (0.95 + 0.05 * valueNoise(vec3<f32>(uv * 60.0, 1.0))), vec3<f32>(0.0), 0.6, 90.0);\n}\nfn chile(p: vec3<f32>) -> Surface {\nlet col = vec3<f32>(0.42, 0.04, 0.03) * (0.65 + 0.55 * fbm(p * 140.0));\nreturn Surface(col, vec3<f32>(0.0), 0.45, 40.0);\n}\nfn kilim(uv: vec2<f32>, size: vec2<f32>) -> vec3<f32> {\nlet red = vec3<f32>(0.46, 0.06, 0.05);\nlet navy = vec3<f32>(0.05, 0.06, 0.15);\nlet cream = vec3<f32>(0.8, 0.7, 0.5);\nlet orange = vec3<f32>(0.76, 0.33, 0.07);\nlet black = vec3<f32>(0.03, 0.025, 0.025);\nlet cell = 0.012;\nlet W = floor(size / cell);\nlet P = floor(uv * size / cell);\nlet edge = min(min(P.x, W.x - 1.0 - P.x), min(P.y, W.y - 1.0 - P.y));\nlet abrash = 0.88 + 0.14 * fbm(vec3<f32>(0.0, uv.y * size.y * 3.0, 5.0));\nif (edge < 2.0) { return black; }\nif (edge < 4.0) { return cream; }\nif (edge < 13.0) {\nlet along = select(P.x, P.y, min(P.x, W.x - 1.0 - P.x) <= min(P.y, W.y - 1.0 - P.y));\nlet a = abs((along % 12.0) - 5.5);\nlet b = abs(edge - 8.5);\nlet d = a + b;\nif (d < 2.0) { return cream; }\nif (d < 4.0) { return orange; }\nif (d < 5.0) { return red * abrash; }\nreturn navy;\n}\nif (edge < 15.0) { return cream; }\nlet F = P - 15.0;\nlet D = vec2<f32>(20.0, 28.0);\nlet ga = F - (floor(F / (2.0 * D)) * 2.0 * D + D);\nlet gb = F - (floor((F + D) / (2.0 * D)) * 2.0 * D);\nlet da = abs(ga.x) / D.x + abs(ga.y) / D.y;\nlet db = abs(gb.x) / D.x + abs(gb.y) / D.y;\nlet d = min(da, db);\nlet ring = floor(d * 7.0);\nlet dots = ((i32(P.x) + i32(P.y)) & 1) == 0;\nif (ring < 1.0) { return select(orange, cream, d < 0.07); }\nif (ring < 2.0) { return navy; }\nif (ring < 3.0) { return select(orange, cream, dots); }\nif (ring < 4.0) { return red * abrash; }\nif (ring < 5.0) { return navy; }\nif (ring < 6.0) { return select(red * abrash, cream, dots && (i32(P.x) % 4 == 0)); }\nreturn select(orange, cream, (i32(P.x + P.y) % 3) == 0);\n}\nfn persian(uv: vec2<f32>, size: vec2<f32>) -> vec3<f32> {\nlet red = vec3<f32>(0.4, 0.05, 0.05);\nlet navy = vec3<f32>(0.04, 0.06, 0.16);\nlet ivory = vec3<f32>(0.78, 0.7, 0.52);\nlet gold = vec3<f32>(0.7, 0.5, 0.15);\nlet p = uv * size;\nlet edge = min(min(p.x, size.x - p.x), min(p.y, size.y - p.y));\nif (edge < 0.02) { return navy * 0.6; }\nif (edge < 0.035) { return ivory; }\nif (edge < 0.15) {\nlet along = select(p.x, p.y, min(p.x, size.x - p.x) <= min(p.y, size.y - p.y));\nlet c = vec2<f32>((fract(along / 0.12) - 0.5) * 0.12, edge - 0.0925);\nlet r = length(c);\nlet petals = 0.035 + 0.012 * cos(atan2(c.y, c.x) * 6.0);\nif (r < 0.012) { return gold; }\nif (r < petals) { return red; }\nreturn navy;\n}\nif (edge < 0.165) { return ivory; }\nlet c = p - size * 0.5;\nlet a = atan2(c.y, c.x);\nlet m = length(c / vec2<f32>(0.9, 1.25) * size.x) / size.x;\nlet lobes = 0.2 + 0.03 * cos(a * 8.0);\nif (m < lobes * 0.35) { return gold; }\nif (m < lobes * 0.65) { return ivory * 0.9; }\nif (m < lobes) { return navy; }\nif (m < lobes + 0.012) { return ivory; }\nlet k = abs(c) - (size * 0.5 - 0.165);\nif (length(k / vec2<f32>(0.35, 0.45)) < 0.9 && k.x > -0.35 && k.y > -0.45) { return navy; }\nlet f = (fract(p / 0.09) - 0.5) * 0.09;\nlet fr = length(f);\nif (fr < 0.008) { return gold; }\nif (fr < 0.016 + 0.005 * cos(atan2(f.y, f.x) * 5.0)) { return ivory * 0.85; }\nreturn red;\n}\nfn sadu(uv: vec2<f32>, size: vec2<f32>) -> vec3<f32> {\nlet red = vec3<f32>(0.5, 0.07, 0.05);\nlet black = vec3<f32>(0.03, 0.025, 0.025);\nlet white = vec3<f32>(0.8, 0.74, 0.6);\nlet orange = vec3<f32>(0.75, 0.35, 0.08);\nlet cell = 0.012;\nlet P = floor(uv * size / cell);\nlet W = floor(size / cell);\nlet x = min(P.x, W.x - 1.0 - P.x);\nif (x < 3.0) { return black; }\nif (x < 6.0) { return select(red, white, (i32(P.y) & 1) == 0); }\nif (x < 10.0) { return red; }\nif (x < 12.0) { return white; }\nif (x < 20.0) {\nlet t = P.y % 8.0;\nlet h = x - 12.0;\nreturn select(black, orange, h < 8.0 - abs(t - 4.0) * 2.0);\n}\nif (x < 22.0) { return white; }\nlet mid = floor(W.x * 0.5);\nlet a = abs(P.x - mid);\nlet b = abs((P.y % 20.0) - 9.5);\nlet d = a / max(mid - 22.0, 1.0) * 10.0 + b;\nif (d < 2.0) { return orange; }\nif (d < 5.0) { return white; }\nif (d < 8.0) { return red; }\nreturn black;\n}\nfn bands(uv: vec2<f32>, size: vec2<f32>) -> vec3<f32> {\nlet red = vec3<f32>(0.5, 0.07, 0.05);\nlet black = vec3<f32>(0.03, 0.025, 0.025);\nlet white = vec3<f32>(0.8, 0.74, 0.6);\nlet orange = vec3<f32>(0.75, 0.35, 0.08);\nlet cell = 0.01;\nlet P = floor(uv * size / cell);\nlet W = floor(size.x / cell);\nlet x = u32(max(min(P.x, W - 1.0 - P.x), 0.0)) % 24u;\nif (x < 2u) { return black; }\nif (x < 3u) { return white; }\nif (x < 9u) { return red; }\nif (x < 10u) { return black; }\nif (x < 12u) { return select(white, black, (i32(P.y) & 1) == 0); }\nif (x < 13u) { return black; }\nif (x < 19u) {\nlet a = abs(f32(x) - 15.5);\nlet b = abs((P.y % 6.0) - 2.5);\nreturn select(black, orange, a + b < 2.6);\n}\nif (x < 20u) { return black; }\nif (x < 21u) { return white; }\nreturn red;\n}\nfn rugColour(uv: vec2<f32>, extra: vec3<f32>) -> vec3<f32> {\nlet size = vec2<f32>(max(extra.y, 0.1), max(extra.z, 0.1));\nlet kind = u32(extra.x + 0.5);\nvar col: vec3<f32>;\nswitch (kind) {\ncase 1u: { col = kilim(uv, size); }\ncase 2u: { col = persian(uv, size); }\ncase 3u: { col = sadu(uv, size); }\ncase 4u: { col = bands(uv, size); }\ndefault: { col = kilim(uv, size); }\n}\nlet wool = 0.82 + 0.2 * valueNoise(vec3<f32>(uv * size * 300.0, 2.0)) + 0.08 * fbm(vec3<f32>(uv * size * 8.0, 1.0));\nreturn col * wool;\n}\nfn fringeThread(uv: vec2<f32>, extra: vec3<f32>) -> bool {\nlet width = max(extra.y, 0.1);\nlet t = uv.x * width / 0.006;\nlet beyond = select(-uv.y, uv.y - 1.0, uv.y > 1.0) * max(extra.z, 0.1);\nlet len = 0.035 + 0.015 * hash31(vec3<i32>(i32(t), select(0, 1, uv.y > 1.0), 9));\nreturn fract(t) < 0.55 && beyond < len;\n}", fe = "@group(0) @binding(0) var<uniform> F: Frame;\nfn starsToWorld(v: vec3<f32>) -> vec3<f32> {\nreturn vec3<f32>(dot(F.starsToWorld[0].xyz, v), dot(F.starsToWorld[1].xyz, v), dot(F.starsToWorld[2].xyz, v));\n}\nfn onDome(d: vec3<f32>) -> vec3<f32> {\nlet R = F.skyLook.w * 0.995;\nlet o = F.camPos;\nlet b = dot(o, d);\nlet c = dot(o, o) - R * R;\nreturn o + d * (-b + sqrt(max(b * b - c, 0.0)));\n}\nfn refraction(alt: f32) -> f32 {\nlet h = max(degrees(alt), -1.0);\nreturn radians(1.02 / tan(radians(h + 10.3 / (h + 5.11))) / 60.0) * clamp((degrees(alt) + 5.0) / 4.0, 0.0, 1.0);\n}\nfn starHash(i: u32) -> vec3<f32> {\nvar v = vec3<u32>(i, 7u, 11u) * 1664525u + 1013904223u;\nv.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\nv ^= v >> vec3<u32>(16u);\nv.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\nreturn vec3<f32>(v) * (1.0 / 4294967296.0);\n}\nstruct StarOut {\n@builtin(position) clip: vec4<f32>,\n@location(0) corner: vec2<f32>,\n@location(1) colour: vec3<f32>,\n};\nconst STAR_GAIN: f32 = 5.0;\n@vertex\nfn vsStar(@builtin(vertex_index) vi: u32, @builtin(instance_index) inst: u32, @location(0) star: vec4<f32>, @location(1) look: vec4<f32>) -> StarOut {\nvar o: StarOut;\no.clip = vec4<f32>(0.0, 0.0, 2.0, 1.0);\nvar d = normalize(starsToWorld(star.xyz));\nif (look.w > 0.5) { d = normalize(star.xyz); }\nvar alt = asin(clamp(d.y, -1.0, 1.0));\nif (look.w < 0.5) {\nlet raised = alt + refraction(alt);\nlet level = normalize(vec3<f32>(d.x, 0.0, d.z) + vec3<f32>(1e-6, 0.0, 0.0));\nd = level * cos(raised) + vec3<f32>(0.0, sin(raised), 0.0);\nalt = raised;\n}\nif (alt < -0.005) { return o; }\nlet airmass = 1.0 / (sin(max(alt, 0.0)) + 0.15 * pow(degrees(max(alt, 0.0)) + 3.885, -1.253));\nlet mag = star.w + 0.2 * (min(airmass, 40.0) - 1.0);\nlet boost = F.grade.y;\nlet faintest = F.skyLook.x + boost * (0.9 + 0.6 * F.skyLook.z);\nlet seen = smoothstep(faintest + 0.3, faintest - 0.7, mag);\nif (seen <= 0.0) { return o; }\nlet shown = 1.0 + (mag - 1.0) * (1.0 - 0.2 * boost);\nlet h = starHash(inst);\nvar twinkle = 1.0;\nif (look.w < 0.5) {\nlet low = 1.0 - smoothstep(0.1, 0.9, alt);\ntwinkle = 1.0 + (0.12 + 0.4 * low) * sin(F.time * (4.0 + 9.0 * h.x) + h.y * 40.0) * sin(F.time * (1.3 + 2.0 * h.z) + h.x * 20.0);\n}\nlet px = 1.45 + 0.45 * max(2.5 - mag, 0.0);\nlet flux = pow(10.0, -0.4 * shown);\no.colour = look.rgb * STAR_GAIN * (1.0 + 0.5 * boost) * flux / (px * px) * twinkle * seen;\nvar corners = array<vec2<f32>, 6>(vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, 1.0));\nlet corner = corners[vi % 6u];\nlet c = F.viewProj * vec4<f32>(onDome(d), 1.0);\no.clip = vec4<f32>(c.xy + corner * px * 2.0 / F.resolution * c.w, c.z, c.w);\no.corner = corner;\nreturn o;\n}\n@fragment\nfn fsStar(in: StarOut) -> @location(0) vec4<f32> {\nlet r2 = dot(in.corner, in.corner);\nif (r2 > 1.0) { discard; }\nreturn vec4<f32>(in.colour * exp(-3.5 * r2), 0.0);\n}\nstruct LineOut {\n@builtin(position) clip: vec4<f32>,\n@location(0) fade: f32,\n};\n@vertex\nfn vsLine(@location(0) star: vec4<f32>) -> LineOut {\nvar o: LineOut;\nlet d = normalize(starsToWorld(star.xyz));\no.clip = F.viewProj * vec4<f32>(onDome(d), 1.0);\no.fade = smoothstep(-0.02, 0.1, d.y);\nreturn o;\n}\n@fragment\nfn fsLine(in: LineOut) -> @location(0) vec4<f32> {\nreturn vec4<f32>(vec3<f32>(0.018, 0.026, 0.045) * in.fade * clamp(F.skyLook.x - 1.5, 0.0, 1.0), 0.0);\n}", pe = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var<storage, read> bb: array<vec4<f32>>;\n@group(0) @binding(2) var<storage, read> lights: array<vec4<f32>>;\n@group(0) @binding(3) var<storage, read> logs: array<LogGPU>;\n@group(0) @binding(4) var geoMap: texture_2d_array<f32>;\n@group(0) @binding(5) var fluxMap: texture_2d_array<f32>;\n@group(0) @binding(6) var mapSamp: sampler;\n@group(0) @binding(7) var<storage, read> look: array<vec4<f32>>;\n@group(0) @binding(8) var<storage, read> prod: array<vec4<f32>>;\nstruct VOut {\n@builtin(position) clip: vec4<f32>,\n@location(0) wpos: vec3<f32>,\n@location(1) nrm: vec3<f32>,\n@location(2) uv: vec2<f32>,\n@location(3) cap: f32,\n@location(4) @interpolate(flat) log: u32,\n};\nfn radiusAt(log: u32, uv: vec2<f32>) -> f32 {\nreturn textureSampleLevel(geoMap, mapSamp, uv, i32(log), 0.0).x;\n}\n@vertex\nfn vs(@location(0) tpl: vec4<f32>, @builtin(instance_index) inst: u32) -> VOut {\nvar o: VOut;\no.log = inst;\nlet L = logs[inst];\nif (L.a.w < 0.5) {\no.clip = vec4<f32>(0.0, 0.0, 2.0, 1.0);\nreturn o;\n}\nlet theta = tpl.y * TAU;\nlet radial = L.e1.xyz * cos(theta) + L.e2.xyz * sin(theta);\nlet tangent = -L.e1.xyz * sin(theta) + L.e2.xyz * cos(theta);\nvar uv = tpl.xy;\nvar s = 0.0;\nvar radius = 0.0;\nvar n = radial;\nif (tpl.z < 0.5) {\ns = tpl.x * L.axis.w;\nradius = radiusAt(inst, uv);\nlet du = 1.0 / f32(LOG_NS);\nlet dv = 1.0 / f32(MAP_NT);\nlet dRds = (radiusAt(inst, uv + vec2<f32>(du, 0.0)) - radiusAt(inst, uv - vec2<f32>(du, 0.0))) / (2.0 * du * L.axis.w);\nlet dRdt = (radiusAt(inst, uv + vec2<f32>(0.0, dv)) - radiusAt(inst, uv - vec2<f32>(0.0, dv))) / (2.0 * dv * TAU);\nn = normalize(radial - dRds * L.axis.xyz - dRdt / max(radius, 1e-3) * tangent);\no.cap = 0.0;\n} else {\nlet endB = tpl.z > 1.5;\nuv.x = select(0.5 / f32(LOG_NS), 1.0 - 0.5 / f32(LOG_NS), endB);\ns = select(0.0, L.axis.w, endB);\nradius = radiusAt(inst, uv) * tpl.w;\nn = L.axis.xyz * select(-1.0, 1.0, endB);\no.cap = select(-1.0, 1.0, endB);\n}\nvar wpos = L.a.xyz + L.axis.xyz * s + radial * radius;\nlet crook = L.spin.w;\nif (crook > 0.0) {\nlet u = s + L.vel.w;\nlet seed = L.look.w;\nlet bendA = sin(u * 13.0 + seed * 5.0) * 0.6 + sin(u * 29.0 + seed * 11.0) * 0.4;\nlet bendB = sin(u * 17.0 + seed * 3.0) * 0.6 + sin(u * 37.0 + seed * 7.0) * 0.4;\nwpos += (L.e1.xyz * bendA + L.e2.xyz * bendB) * crook * 0.011;\n}\no.clip = F.viewProj * vec4<f32>(wpos, 1.0);\no.wpos = wpos;\no.nrm = n;\no.uv = uv;\nreturn o;\n}\nfn woodPoint(L: LogGPU, p: vec3<f32>) -> vec3<f32> {\nlet rel = p - L.a.xyz;\nreturn vec3<f32>(dot(rel, L.axis.xyz) + L.vel.w, dot(rel, L.e1.xyz), dot(rel, L.e2.xyz));\n}\nfn barkColour(L: LogGPU, m: vec2<f32>, p: vec3<f32>) -> vec3<f32> {\nlet ridge = fbm(vec3<f32>(m.x * 6.0, m.y * 60.0, L.look.w) + (fbm(p * 25.0) - 0.5) * 1.5);\nlet furrow = smoothstep(0.35, 0.6, ridge);\nlet base = L.look.rgb * (0.7 + 0.5 * fbm(p * 40.0));\nlet ridged = mix(base * 0.25, base, furrow);\nlet pale = smoothstep(0.4, 0.55, L.look.g);\nlet marks = smoothstep(0.72, 0.88, fbm(vec3<f32>(m.x * 90.0, m.y * 7.0, L.look.w * 3.0)));\nreturn mix(ridged, base * (1.0 - 0.85 * marks), pale);\n}\nfn charColour(cellId: f32) -> vec3<f32> {\nreturn vec3<f32>(0.022, 0.02, 0.019) * (0.7 + 0.6 * cellId);\n}\nfn moistureColour(mc: f32, charred: f32, facing: f32) -> vec3<f32> {\nvar stops = array<vec3<f32>, 6>(\nvec3<f32>(0.941, 0.863, 0.659), vec3<f32>(0.851, 0.698, 0.353), vec3<f32>(0.435, 0.682, 0.416),\nvec3<f32>(0.227, 0.608, 0.71), vec3<f32>(0.184, 0.388, 0.769), vec3<f32>(0.294, 0.165, 0.604));\nlet x = clamp(mc * 10.0, 0.0, 4.999);\nlet i = u32(x);\nlet c = pow(mix(stops[i], stops[i + 1u], x - f32(i)), vec3<f32>(2.2));\nreturn mix(c, vec3<f32>(0.02), charred) * 0.55 * (0.45 + 0.55 * facing);\n}\n@fragment\nfn fs(in: VOut) -> @location(0) vec4<f32> {\nlet L = logs[in.log];\nlet N = normalize(in.nrm);\nlet p = in.wpos;\nlet q = woodPoint(L, p);\nvar albedo: vec3<f32>;\nvar emission = vec3<f32>(0.0);\nif (in.cap == 0.0) {\nlet geo = textureSampleLevel(geoMap, mapSamp, in.uv, i32(in.log), 0.0);\nlet moisture = textureSampleLevel(fluxMap, mapSamp, in.uv, i32(in.log), 0.0).w;\nlet Ts = geo.y;\nlet m = vec2<f32>(in.uv.x * L.axis.w + L.vel.w, in.uv.y * TAU * L.e2.w);\nvar col = barkColour(L, m, q);\nlet toast = smoothstep(420.0, 650.0, Ts + (fbm(q * 30.0) - 0.5) * 120.0);\ncol = mix(col, vec3<f32>(0.09, 0.055, 0.035), toast);\ncol *= 1.0 - 0.25 * clamp(moisture, 0.0, 1.0);\nlet cells = voronoi(vec3<f32>(m.x * 34.0, m.y * 44.0, L.look.w) + (fbm(q * 30.0) - 0.5) * 0.6);\nlet crack = 1.0 - smoothstep(0.015, 0.07, cells.y - cells.x);\nlet ragged = (fbm(vec3<f32>(m.x * 40.0, m.y * 40.0, L.look.w)) - 0.5) * 0.9;\nlet charMix = smoothstep(0.25, 0.55, geo.z + ragged);\nif (F.debugView == 8u) {\nreturn vec4<f32>(moistureColour(moisture * L.wood.z / L.wood.x, charMix, abs(dot(N, normalize(F.camPos - p)))), 1.0);\n}\ncol = mix(col, charColour(cells.z), charMix);\nlet ash = clamp(geo.w * (1.0 - crack) * (0.6 + 0.8 * fbm(q * 60.0)), 0.0, 0.92) * charMix;\nalbedo = mix(col, vec3<f32>(0.58, 0.56, 0.53) * (0.85 + 0.25 * fbm(q * 90.0)), ash);\nlet flicker = 50.0 * (fbm(q * 11.0 + F.time * 0.04) - 0.5);\nlet breathe = 70.0 * (fbm(vec3<f32>(q.x * 4.0, q.y * 4.0 + F.time * 0.21, q.z * 4.0 - F.time * 0.13)) - 0.5);\nlet open = crack * smoothstep(0.3, 0.7, fbm(q * 18.0) + 0.3 * smoothstep(900.0, 1200.0, Ts));\nlet tGlow = Ts + F.glowBoost + flicker + breathe + mix(-40.0, 60.0, open);\nlet g = glow(tGlow - 50.0 * ash);\nlet ashLit = vec3<f32>(0.62, 0.55, 0.48) * dot(g, vec3<f32>(0.2126, 0.7152, 0.0722)) * 0.3 * ash;\nemission = (g * (1.0 - 0.8 * ash) + ashLit) * charMix;\nif (F.debugView == 2u) {\nlet fl = textureSampleLevel(fluxMap, mapSamp, in.uv, i32(in.log), 0.0);\nreturn vec4<f32>(0.0, clamp(fl.x * 150.0, 0.0, 1.0), clamp(fl.z * 150.0, 0.0, 1.0), 1.0);\n}\nif (F.debugView == 1u) {\nlet x = clamp((Ts - 300.0) / 1200.0, 0.0, 1.0);\nreturn vec4<f32>(clamp(vec3<f32>(x * 3.0, x * 3.0 - 1.0, x * 3.0 - 2.0), vec3<f32>(0.0), vec3<f32>(1.0)) * 0.5, 1.0);\n}\n} else {\nlet k = select(0u, LOG_NS - 1u, in.cap > 0.0);\nlet loc = logLocal(L, p);\nlet g = (vec2<f32>(loc.x, loc.y) + L.e1.w) / voxelSize(L) - 0.5;\nlet i0 = clamp(vec2<i32>(floor(g)), vec2<i32>(0), vec2<i32>(i32(LOG_NX) - 2));\nlet f = clamp(g - vec2<f32>(i0), vec2<f32>(0.0), vec2<f32>(1.0));\nlet v00 = look[voxelIndex(in.log, u32(i0.x), u32(i0.y), k)];\nlet v10 = look[voxelIndex(in.log, u32(i0.x + 1), u32(i0.y), k)];\nlet v01 = look[voxelIndex(in.log, u32(i0.x), u32(i0.y + 1), k)];\nlet v11 = look[voxelIndex(in.log, u32(i0.x + 1), u32(i0.y + 1), k)];\nlet v = mix(mix(v00, v10, f.x), mix(v01, v11, f.x), f.y);\nlet rings = 0.5 + 0.5 * sin(loc.r * 420.0 + fbm(q * 30.0) * 4.0);\nlet heart = smoothstep(0.75, 0.3, loc.r / L.e2.w);\nvar wood = mix(vec3<f32>(0.66, 0.52, 0.34), vec3<f32>(0.5, 0.36, 0.22), heart) * (0.8 + 0.25 * rings);\nwood = mix(wood, wood * vec3<f32>(0.45, 0.33, 0.24), smoothstep(430.0, 620.0, v.x));\nlet charMix = smoothstep(0.2, 0.7, v.y);\nif (F.debugView == 8u) {\nlet w00 = prod[voxelIndex(in.log, u32(i0.x), u32(i0.y), k)].w;\nlet w10 = prod[voxelIndex(in.log, u32(i0.x + 1), u32(i0.y), k)].w;\nlet w01 = prod[voxelIndex(in.log, u32(i0.x), u32(i0.y + 1), k)].w;\nlet w11 = prod[voxelIndex(in.log, u32(i0.x + 1), u32(i0.y + 1), k)].w;\nreturn vec4<f32>(moistureColour(mix(mix(w00, w10, f.x), mix(w01, w11, f.x), f.y), charMix, abs(dot(N, normalize(F.camPos - p)))), 1.0);\n}\nlet cells = voronoi(q * 60.0);\nalbedo = mix(wood, charColour(cells.z), charMix);\nalbedo = mix(albedo, vec3<f32>(0.5, 0.49, 0.47), clamp(v.w * 0.5, 0.0, 0.8) * charMix);\nemission = glow(v.x + F.glowBoost - 20.0) * charMix;\n}\nif (F.debugView == 7u) {\nreturn vec4<f32>(albedo * 0.5 + emission, 1.0);\n}\nreturn vec4<f32>(shade(p, N, albedo, 0.03, 10.0, emission), 1.0);\n}", me = "struct FsIn {\n@builtin(position) pos: vec4<f32>,\n@location(0) uv: vec2<f32>,\n};\n@vertex\nfn vsFull(@builtin(vertex_index) vi: u32) -> FsIn {\nlet p = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u));\nvar o: FsIn;\no.pos = vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);\no.uv = vec2<f32>(p.x, 1.0 - p.y);\nreturn o;\n}\n@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var samp: sampler;\noverride KARIS: bool = false;\nfn tap(uv: vec2<f32>, ts: vec2<f32>, x: f32, y: f32) -> vec3<f32> {\nreturn textureSampleLevel(src, samp, uv + ts * vec2<f32>(x, y), 0.0).rgb;\n}\nfn karisWeight(c: vec3<f32>) -> f32 {\nreturn 1.0 / (1.0 + dot(c, vec3<f32>(0.2126, 0.7152, 0.0722)));\n}\n@fragment\nfn fsDown(in: FsIn) -> @location(0) vec4<f32> {\nlet ts = 1.0 / vec2<f32>(textureDimensions(src));\nlet uv = in.uv;\nlet a = tap(uv, ts, -2.0, -2.0);\nlet b = tap(uv, ts, 0.0, -2.0);\nlet c = tap(uv, ts, 2.0, -2.0);\nlet d = tap(uv, ts, -2.0, 0.0);\nlet e = tap(uv, ts, 0.0, 0.0);\nlet f = tap(uv, ts, 2.0, 0.0);\nlet g = tap(uv, ts, -2.0, 2.0);\nlet h = tap(uv, ts, 0.0, 2.0);\nlet i = tap(uv, ts, 2.0, 2.0);\nlet j = tap(uv, ts, -1.0, -1.0);\nlet k = tap(uv, ts, 1.0, -1.0);\nlet l = tap(uv, ts, -1.0, 1.0);\nlet m = tap(uv, ts, 1.0, 1.0);\nvar col: vec3<f32>;\nif (KARIS) {\nlet g0 = (a + b + d + e) * 0.25;\nlet g1 = (b + c + e + f) * 0.25;\nlet g2 = (d + e + g + h) * 0.25;\nlet g3 = (e + f + h + i) * 0.25;\nlet g4 = (j + k + l + m) * 0.25;\nlet w0 = karisWeight(g0) * 0.125;\nlet w1 = karisWeight(g1) * 0.125;\nlet w2 = karisWeight(g2) * 0.125;\nlet w3 = karisWeight(g3) * 0.125;\nlet w4 = karisWeight(g4) * 0.5;\ncol = (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4);\n} else {\ncol = e * 0.125 + (a + c + g + i) * 0.03125 + (b + d + f + h) * 0.0625 + (j + k + l + m) * 0.125;\n}\nreturn vec4<f32>(col, 1.0);\n}\n@fragment\nfn fsUp(in: FsIn) -> @location(0) vec4<f32> {\nlet ts = 1.0 / vec2<f32>(textureDimensions(src));\nlet uv = in.uv;\nvar s = tap(uv, ts, 0.0, 0.0) * 4.0;\ns += (tap(uv, ts, -1.0, 0.0) + tap(uv, ts, 1.0, 0.0) + tap(uv, ts, 0.0, -1.0) + tap(uv, ts, 0.0, 1.0)) * 2.0;\ns += tap(uv, ts, -1.0, -1.0) + tap(uv, ts, 1.0, -1.0) + tap(uv, ts, -1.0, 1.0) + tap(uv, ts, 1.0, 1.0);\nreturn vec4<f32>(s / 16.0, 1.0);\n}", he = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var hdr: texture_2d<f32>;\n@group(0) @binding(2) var bloomTex: texture_2d<f32>;\n@group(0) @binding(3) var samp: sampler;\n@group(0) @binding(4) var<storage, read> adapt: array<f32>;\nstruct FsIn {\n@builtin(position) pos: vec4<f32>,\n@location(0) uv: vec2<f32>,\n};\n@vertex\nfn vs(@builtin(vertex_index) vi: u32) -> FsIn {\nlet p = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u));\nvar o: FsIn;\no.pos = vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);\no.uv = vec2<f32>(p.x, 1.0 - p.y);\nreturn o;\n}\nfn aces(c: vec3<f32>) -> vec3<f32> {\nlet a = vec3<f32>(\ndot(c, vec3<f32>(0.59719, 0.35458, 0.04823)),\ndot(c, vec3<f32>(0.076, 0.90834, 0.01566)),\ndot(c, vec3<f32>(0.0284, 0.13383, 0.83777)));\nlet b = (a * (a + 0.0245786) - 0.000090537) / (a * (0.983729 * a + 0.432951) + 0.238081);\nreturn clamp(vec3<f32>(\ndot(b, vec3<f32>(1.60475, -0.53108, -0.07367)),\ndot(b, vec3<f32>(-0.10208, 1.10813, -0.00605)),\ndot(b, vec3<f32>(-0.00327, -0.07276, 1.07602))), vec3<f32>(0.0), vec3<f32>(1.0));\n}\nfn toSrgb(c: vec3<f32>) -> vec3<f32> {\nlet lo = c * 12.92;\nlet hi = 1.055 * pow(c, vec3<f32>(1.0 / 2.4)) - 0.055;\nreturn select(hi, lo, c <= vec3<f32>(0.0031308));\n}\n@fragment\nfn fs(in: FsIn) -> @location(0) vec4<f32> {\nlet pix = vec2<i32>(in.pos.xy);\nvar c = textureLoad(hdr, pix, 0).rgb;\nc += textureSampleLevel(bloomTex, samp, in.uv, 0.0).rgb * F.bloom;\nc *= F.exposure * max(adapt[0], F.adaptMin);\nlet q = in.uv - 0.5;\nc *= 1.0 - 0.6 * dot(q, q);\nlet grey = dot(c, vec3<f32>(0.2126, 0.7152, 0.0722));\nc = max(mix(vec3<f32>(grey), c, F.grade.x), vec3<f32>(0.0));\nvar o = toSrgb(aces(c));\nlet n = fract(52.9829189 * fract(dot(in.pos.xy + F.frameIdx * 5.588238, vec2<f32>(0.06711056, 0.00583715))));\no += (n - 0.5) / 255.0;\nreturn vec4<f32>(o, 1.0);\n}", ge = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var sceneTex: texture_2d<f32>;\n@group(0) @binding(2) var volTex: texture_2d<f32>;\n@group(0) @binding(3) var heatTex: texture_2d<f32>;\n@group(0) @binding(4) var histTex: texture_2d<f32>;\n@group(0) @binding(5) var samp: sampler;\nstruct FsIn {\n@builtin(position) pos: vec4<f32>,\n@location(0) uv: vec2<f32>,\n};\n@vertex\nfn vs(@builtin(vertex_index) vi: u32) -> FsIn {\nlet p = vec2<f32>(f32((vi << 1u) & 2u), f32(vi & 2u));\nvar o: FsIn;\no.pos = vec4<f32>(p * 2.0 - 1.0, 0.0, 1.0);\no.uv = vec2<f32>(p.x, 1.0 - p.y);\nreturn o;\n}\nfn hash2(p: vec2<f32>) -> f32 {\nreturn fract(sin(dot(p, vec2<f32>(127.1, 311.7))) * 43758.5453);\n}\nfn noise2(p: vec2<f32>) -> f32 {\nlet i = floor(p);\nlet f = fract(p);\nlet u = f * f * (3.0 - 2.0 * f);\nreturn mix(mix(hash2(i), hash2(i + vec2<f32>(1.0, 0.0)), u.x), mix(hash2(i + vec2<f32>(0.0, 1.0)), hash2(i + vec2<f32>(1.0, 1.0)), u.x), u.y);\n}\nstruct CombineOut {\n@location(0) color: vec4<f32>,\n@location(1) history: vec4<f32>,\n};\n@fragment\nfn fs(in: FsIn) -> CombineOut {\nlet pix = vec2<i32>(in.pos.xy);\nlet v = mix(textureLoad(histTex, pix, 0), textureLoad(volTex, pix, 0), F.volBlend);\nlet heat = textureSampleLevel(heatTex, samp, in.uv, 0.0).x;\nlet aspect = F.resolution.x / F.resolution.y;\nlet q = vec2<f32>(in.uv.x * aspect, in.uv.y) * 26.0 + vec2<f32>(0.0, F.time * 2.4);\nlet wobble = vec2<f32>(noise2(q), noise2(q * 1.3 + vec2<f32>(17.3, 5.1))) - 0.5;\nlet offset = wobble * min(heat, 0.5) * F.haze / F.resolution;\nlet scene = textureSampleLevel(sceneTex, samp, in.uv + offset, 0.0).rgb;\nvar out: CombineOut;\nout.color = vec4<f32>(scene * v.a + v.rgb, 1.0);\nout.history = v;\nreturn out;\n}", _e = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var src: texture_2d<f32>;\n@group(0) @binding(2) var<storage, read_write> adapt: array<f32>;\nconst KEY: f32 = 0.006;\nvar<workgroup> acc: array<f32, 256>;\n@compute @workgroup_size(256)\nfn main(@builtin(local_invocation_index) li: u32) {\nlet dims = textureDimensions(src);\nlet n = dims.x * dims.y;\nvar s = 0.0;\nfor (var i = li; i < n; i += 256u) {\nlet c = textureLoad(src, vec2<u32>(i % dims.x, i / dims.x), 0).rgb;\ns += log(max(dot(c, vec3<f32>(0.2126, 0.7152, 0.0722)), 1e-6));\n}\nacc[li] = s;\nworkgroupBarrier();\nfor (var stride = 128u; stride > 0u; stride = stride >> 1u) {\nif (li < stride) {\nacc[li] += acc[li + stride];\n}\nworkgroupBarrier();\n}\nif (li == 0u) {\nlet average = exp(acc[0] / f32(n));\nlet wanted = clamp(sqrt(KEY / max(average, 1e-6)), F.adaptMin, F.adaptMax);\nlet prev = adapt[0];\nlet k = 1.0 - exp(-F.frameDt / 2.5);\nadapt[0] = select(mix(prev, wanted, k), wanted, prev <= 0.0);\nadapt[1] = average;\n}\n}", ve = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var<uniform> O: Overlay;\n@group(0) @binding(2) var<storage, read> solid: array<u32>;\n@group(0) @binding(3) var vel: texture_3d<f32>;\nstruct Overlay {\norigin: vec3<f32>,\nh: f32,\ndims: vec3<u32>,\naxis: u32,\nslice: u32,\nevery: u32,\nscale: f32,\npad: f32,\n};\nconst SOLID_LOG: u32 = 16u;\nstruct LineOut {\n@builtin(position) clip: vec4<f32>,\n@location(0) colour: vec4<f32>,\n};\nfn sliceSize() -> vec2<u32> {\nreturn select(vec2<u32>(O.dims.z, O.dims.y), vec2<u32>(O.dims.x, O.dims.y), O.axis == 0u);\n}\nfn sliceCell(a: u32, b: u32) -> vec3<u32> {\nreturn select(vec3<u32>(O.slice, b, a), vec3<u32>(a, b, O.slice), O.axis == 0u);\n}\nfn slicePoint(a: f32, b: f32) -> vec3<f32> {\nlet mid = f32(O.slice) + 0.5;\nlet c = select(vec3<f32>(mid, b, a), vec3<f32>(a, b, mid), O.axis == 0u);\nreturn O.origin + c * O.h;\n}\nfn offScreen() -> LineOut {\nvar o: LineOut;\no.clip = vec4<f32>(0.0, 0.0, 2.0, 1.0);\no.colour = vec4<f32>(0.0);\nreturn o;\n}\nfn placed(p: vec3<f32>, colour: vec4<f32>) -> LineOut {\nvar o: LineOut;\no.clip = F.viewProj * vec4<f32>(p, 1.0);\no.colour = colour;\nreturn o;\n}\n@vertex\nfn vsBox(@builtin(vertex_index) vi: u32) -> LineOut {\nvar ends = array<vec3<f32>, 24>(\nvec3<f32>(0.0, 0.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 1.0, 0.0),\nvec3<f32>(0.0, 0.0, 1.0), vec3<f32>(1.0, 0.0, 1.0), vec3<f32>(0.0, 1.0, 1.0), vec3<f32>(1.0, 1.0, 1.0),\nvec3<f32>(0.0, 0.0, 0.0), vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(1.0, 1.0, 0.0),\nvec3<f32>(0.0, 0.0, 1.0), vec3<f32>(0.0, 1.0, 1.0), vec3<f32>(1.0, 0.0, 1.0), vec3<f32>(1.0, 1.0, 1.0),\nvec3<f32>(0.0, 0.0, 0.0), vec3<f32>(0.0, 0.0, 1.0), vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(1.0, 0.0, 1.0),\nvec3<f32>(0.0, 1.0, 0.0), vec3<f32>(0.0, 1.0, 1.0), vec3<f32>(1.0, 1.0, 0.0), vec3<f32>(1.0, 1.0, 1.0));\nreturn placed(O.origin + ends[vi] * vec3<f32>(O.dims) * O.h, vec4<f32>(0.75, 0.85, 1.0, 0.55));\n}\n@vertex\nfn vsGrid(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LineOut {\nlet n = sliceSize();\nlet rows = n.y / O.every + 1u;\nvar a = vec2<f32>(0.0, f32(n.x));\nvar b = vec2<f32>(f32(min(ii * O.every, n.y)));\nif (ii >= rows) {\na = vec2<f32>(f32(min((ii - rows) * O.every, n.x)));\nb = vec2<f32>(0.0, f32(n.y));\n}\nlet k = f32(vi);\nreturn placed(slicePoint(mix(a.x, a.y, k), mix(b.x, b.y, k)), vec4<f32>(0.75, 0.85, 1.0, 0.22));\n}\n@vertex\nfn vsSolid(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LineOut {\nlet n = sliceSize();\nlet a = ii % n.x;\nlet b = ii / n.x;\nif (b >= n.y) { return offScreen(); }\nlet c = sliceCell(a, b);\nlet s = solid[c.x + O.dims.x * (c.y + O.dims.y * c.z)];\nif (s == 0u) { return offScreen(); }\nvar corners = array<vec2<f32>, 6>(vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 0.0), vec2<f32>(1.0, 1.0), vec2<f32>(0.0, 0.0), vec2<f32>(1.0, 1.0), vec2<f32>(0.0, 1.0));\nlet k = corners[vi];\nlet colour = select(vec4<f32>(0.62, 0.64, 0.68, 0.3), vec4<f32>(1.0, 0.56, 0.2, 0.42), s >= SOLID_LOG);\nreturn placed(slicePoint(f32(a) + k.x, f32(b) + k.y), colour);\n}\nfn speedColour(x: f32) -> vec3<f32> {\nlet c = clamp(x, 0.0, 1.0);\nreturn clamp(vec3<f32>(1.8 * c - 0.35, 1.3 - abs(2.2 * c - 1.1), 1.2 - 2.0 * c), vec3<f32>(0.0), vec3<f32>(1.0));\n}\nfn stroke(a: vec3<f32>, b: vec3<f32>, k: u32, width: f32) -> vec4<f32> {\nlet ca = F.viewProj * vec4<f32>(a, 1.0);\nlet cb = F.viewProj * vec4<f32>(b, 1.0);\nlet px = F.resolution * 0.5;\nvar d = cb.xy / cb.w * px - ca.xy / ca.w * px;\nlet l = length(d);\nd = select(vec2<f32>(1.0, 0.0), d / l, l > 1e-4);\nlet side = vec2<f32>(-d.y, d.x) * width / F.resolution;\nvar ends = array<f32, 6>(0.0, 1.0, 1.0, 0.0, 1.0, 0.0);\nvar sides = array<f32, 6>(-1.0, -1.0, 1.0, -1.0, 1.0, 1.0);\nlet c = select(ca, cb, ends[k] > 0.5);\nreturn vec4<f32>(c.xy + side * sides[k] * c.w, c.z, c.w);\n}\n@vertex\nfn vsFlow(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> LineOut {\nlet n = sliceSize();\nlet cols = n.x / O.every;\nlet a = (ii % cols) * O.every + O.every / 2u;\nlet b = (ii / cols) * O.every + O.every / 2u;\nif (a >= n.x || b >= n.y) { return offScreen(); }\nlet c = sliceCell(a, b);\nif (solid[c.x + O.dims.x * (c.y + O.dims.y * c.z)] != 0u) { return offScreen(); }\nlet ci = vec3<i32>(c);\nlet v0 = textureLoad(vel, ci, 0).xyz;\nlet u = 0.5 * (v0.x + textureLoad(vel, ci + vec3<i32>(1, 0, 0), 0).x);\nlet v = 0.5 * (v0.y + textureLoad(vel, ci + vec3<i32>(0, 1, 0), 0).y);\nlet w = 0.5 * (v0.z + textureLoad(vel, ci + vec3<i32>(0, 0, 1), 0).z);\nlet flow = select(vec3<f32>(0.0, v, w), vec3<f32>(u, v, 0.0), O.axis == 0u);\nlet speed = length(flow);\nif (speed < 0.02) { return offScreen(); }\nlet len = min(sqrt(speed) * O.scale, f32(O.every) * O.h * 1.3);\nlet dir = flow / speed;\nlet mid = slicePoint(f32(a) + 0.5, f32(b) + 0.5);\nlet tail = mid - dir * len * 0.5;\nlet tip = mid + dir * len * 0.5;\nlet across = cross(select(vec3<f32>(1.0, 0.0, 0.0), vec3<f32>(0.0, 0.0, 1.0), O.axis == 0u), dir);\nlet barb = tip - dir * len * 0.34;\nlet seg = vi / 6u;\nvar start = tail;\nvar end = tip;\nif (seg == 1u) { start = tip; end = barb + across * len * 0.18; }\nif (seg == 2u) { start = tip; end = barb - across * len * 0.18; }\nvar o: LineOut;\no.clip = stroke(start, end, vi % 6u, 1.7);\no.colour = vec4<f32>(speedColour(speed / 3.0), 0.95);\nreturn o;\n}\n@fragment\nfn fsOverlay(in: LineOut) -> @location(0) vec4<f32> {\nreturn in.colour;\n}", ye = "const MAX_LOGS: u32 = 24u;\nconst LOG_NX: u32 = 24u;\nconst LOG_NS: u32 = 48u;\nconst MAP_NT: u32 = 32u;\nconst LOG_VOXELS: u32 = 27648u;\nconst TAU: f32 = 6.2831853;\nstruct LogGPU {\na: vec4<f32>,\naxis: vec4<f32>,\ne1: vec4<f32>,\ne2: vec4<f32>,\nwood: vec4<f32>,\nlook: vec4<f32>,\nvel: vec4<f32>,\nspin: vec4<f32>,\n};\nstruct LogLocal {\ns: f32,\nx: f32,\ny: f32,\nr: f32,\ntheta: f32,\n};\nfn logLocal(L: LogGPU, p: vec3<f32>) -> LogLocal {\nlet rel = p - L.a.xyz;\nlet x = dot(rel, L.e1.xyz);\nlet y = dot(rel, L.e2.xyz);\nreturn LogLocal(dot(rel, L.axis.xyz), x, y, length(vec2<f32>(x, y)), atan2(y, x));\n}\nfn logWorld(L: LogGPU, s: f32, x: f32, y: f32) -> vec3<f32> {\nreturn L.a.xyz + L.axis.xyz * s + L.e1.xyz * x + L.e2.xyz * y;\n}\nfn logVelocity(L: LogGPU, p: vec3<f32>) -> vec3<f32> {\nreturn L.vel.xyz + cross(L.spin.xyz, p - (L.a.xyz + L.axis.xyz * (0.5 * L.axis.w)));\n}\nfn logMapUV(L: LogGPU, s: f32, theta: f32) -> vec2<f32> {\nreturn vec2<f32>(clamp(s / L.axis.w, 0.0, 1.0), fract(theta / TAU));\n}\nfn voxelIndex(log: u32, i: u32, j: u32, k: u32) -> u32 {\nreturn log * LOG_VOXELS + i + LOG_NX * (j + LOG_NX * k);\n}\nfn voxelSize(L: LogGPU) -> f32 {\nreturn 2.0 * L.e1.w / f32(LOG_NX);\n}\nconst CHAR_SHRINK: f32 = 0.8;\nfn voxelFill(st: vec4<f32>, L: LogGPU) -> f32 {\nreturn st.z / L.wood.x + st.w / (L.wood.y * L.wood.x) * CHAR_SHRINK;\n}\nfn voxelChar(st: vec4<f32>, L: LogGPU) -> f32 {\nlet w = st.z / L.wood.x;\nlet c = st.w / (L.wood.y * L.wood.x) * CHAR_SHRINK;\nreturn c / max(w + c, 1e-4);\n}", be = "struct Spark {\npos: vec3<f32>,\nlife: f32,\nvel: vec3<f32>,\ntemp: f32,\n};", xe = "struct SparkParams {\ndt: f32,\nrate: f32,\ncount: u32,\nframe: u32,\nburst: vec4<f32>,\nburstVel: vec4<f32>,\nburstRange: vec4<u32>,\nsimOrigin: vec3<f32>,\nsimH: f32,\nsimDims: vec3<f32>,\npad0: f32,\nboxMin: vec4<f32>,\nboxMax: vec4<f32>,\n};\n@group(0) @binding(0) var<uniform> S: SparkParams;\n@group(0) @binding(1) var<storage, read_write> sparks: array<Spark>;\n@group(0) @binding(2) var<storage, read> logs: array<LogGPU>;\n@group(0) @binding(3) var geoMap: texture_2d_array<f32>;\n@group(0) @binding(4) var mapSamp: sampler;\n@group(0) @binding(5) var gasVel: texture_3d<f32>;\n@group(0) @binding(6) var linSamp: sampler;\nfn pcg(v: u32) -> u32 {\nlet s = v * 747796405u + 2891336453u;\nlet w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;\nreturn (w >> 22u) ^ w;\n}\nfn rand(i: u32, k: u32) -> f32 {\nreturn f32(pcg(i * 9781u + k * 6271u + S.frame * 26699u)) * (1.0 / 4294967296.0);\n}\nfn randDir(i: u32, k: u32) -> vec3<f32> {\nlet z = rand(i, k) * 2.0 - 1.0;\nlet a = rand(i, k + 1u) * TAU;\nlet r = sqrt(1.0 - z * z);\nreturn vec3<f32>(r * cos(a), z, r * sin(a));\n}\nfn airVelocity(p: vec3<f32>) -> vec3<f32> {\nlet x = (p - S.simOrigin) / S.simH;\nif (any(x < vec3<f32>(0.0)) || any(x > S.simDims)) { return vec3<f32>(0.0, 0.6, 0.0); }\nlet inv = 1.0 / (S.simDims + 1.0);\nreturn vec3<f32>(\ntextureSampleLevel(gasVel, linSamp, (x + vec3<f32>(0.5, 0.0, 0.0)) * inv, 0.0).x,\ntextureSampleLevel(gasVel, linSamp, (x + vec3<f32>(0.0, 0.5, 0.0)) * inv, 0.0).y,\ntextureSampleLevel(gasVel, linSamp, (x + vec3<f32>(0.0, 0.0, 0.5)) * inv, 0.0).z);\n}\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nlet i = gid.x;\nif (i >= S.count) { return; }\nvar sp = sparks[i];\nlet inBurst = (i + S.count - S.burstRange.x) % S.count < S.burstRange.y;\nif (inBurst) {\nlet d = randDir(i, 1u);\nsp.pos = S.burst.xyz + d * S.burst.w * rand(i, 3u);\nsp.vel = S.burstVel.xyz + vec3<f32>(d.x, abs(d.y), d.z) * S.burstVel.w * (0.3 + rand(i, 4u));\nsp.temp = 1050.0 + 300.0 * rand(i, 5u);\nsp.life = 0.6 + 2.0 * rand(i, 6u);\n} else if (sp.life <= 0.0 && rand(i, 7u) < S.rate * S.dt / f32(S.count) * f32(MAX_LOGS) / 12.0) {\nlet k = min(u32(rand(i, 8u) * f32(MAX_LOGS)), MAX_LOGS - 1u);\nlet L = logs[k];\nif (L.a.w > 0.5) {\nlet uv = vec2<f32>(rand(i, 9u), rand(i, 10u));\nlet geo = textureSampleLevel(geoMap, mapSamp, uv, i32(k), 0.0);\nif (geo.y > 850.0 && geo.z > 0.5 && geo.x > 0.0) {\nlet theta = uv.y * TAU;\nlet dir = L.e1.xyz * cos(theta) + L.e2.xyz * sin(theta);\nsp.pos = L.a.xyz + L.axis.xyz * (uv.x * L.axis.w) + dir * (geo.x + 0.002);\nsp.vel = dir * (0.3 + 0.9 * rand(i, 11u)) + vec3<f32>(0.0, 0.4, 0.0);\nsp.temp = geo.y + 150.0 + 150.0 * rand(i, 12u);\nsp.life = 0.8 + 2.2 * rand(i, 13u);\n}\n}\n}\nif (sp.life > 0.0) {\nlet dt = S.dt;\nsp.vel += (airVelocity(sp.pos) - sp.vel) * (1.0 - exp(-dt / 0.15)) + vec3<f32>(0.0, -2.5 * S.boxMin.w / 9.81, 0.0) * dt;\nsp.pos += sp.vel * dt;\nsp.temp -= (sp.temp - 450.0) * 0.8 * dt;\nsp.life -= dt;\nlet outOfBox = any(sp.pos < S.boxMin.xyz) || any(sp.pos > S.boxMax.xyz);\nif (outOfBox || sp.temp < 760.0) { sp.life = 0.0; }\n}\nsparks[i] = sp;\n}", Se = "@group(0) @binding(0) var<uniform> F: Frame;\n@group(0) @binding(1) var<storage, read> sparks: array<Spark>;\n@group(0) @binding(2) var<storage, read> bb: array<vec4<f32>>;\nstruct VOut {\n@builtin(position) clip: vec4<f32>,\n@location(0) colour: vec3<f32>,\n@location(1) across: f32,\n};\nconst STREAK_TIME: f32 = 0.035;\nconst WIDTH_PX: f32 = 1.8;\n@vertex\nfn vs(@builtin(vertex_index) vi: u32, @builtin(instance_index) ii: u32) -> VOut {\nvar o: VOut;\nlet sp = sparks[ii];\nif (sp.life <= 0.0) {\no.clip = vec4<f32>(0.0, 0.0, 2.0, 1.0);\nreturn o;\n}\nlet c0 = F.viewProj * vec4<f32>(sp.pos - sp.vel * STREAK_TIME, 1.0);\nlet c1 = F.viewProj * vec4<f32>(sp.pos, 1.0);\nlet px = F.resolution * 0.5;\nlet d = (c1.xy / c1.w - c0.xy / c0.w) * px;\nlet len = length(d);\nlet along = select(vec2<f32>(1.0, 0.0), d / len, len > 1e-3);\nlet side = vec2<f32>(-along.y, along.x);\nvar ends = array<f32, 6>(0.0, 1.0, 1.0, 0.0, 1.0, 0.0);\nvar sides = array<f32, 6>(-1.0, -1.0, 1.0, -1.0, 1.0, 1.0);\nlet e = ends[vi];\nlet sgn = sides[vi];\nvar c = mix(c0, c1, e);\nlet grow = (along * (e * 2.0 - 1.0) + side * sgn) * WIDTH_PX * 0.5 / px;\nc = vec4<f32>(c.xy + grow * c.w, c.z, c.w);\no.clip = c;\nlet spread = WIDTH_PX / max(len + WIDTH_PX, WIDTH_PX);\no.colour = glow(sp.temp + F.glowBoost) * 6.0 * spread * clamp(sp.life * 3.0, 0.0, 1.0);\no.across = sgn;\nreturn o;\n}\n@fragment\nfn fs(in: VOut) -> @location(0) vec4<f32> {\nlet falloff = 1.0 - in.across * in.across;\nreturn vec4<f32>(in.colour * falloff, 1.0);\n}", Ce = 2048, we = 128, Te = class {
	device;
	logs;
	frameBuf;
	bbBuf;
	buffer;
	paramsBuf;
	params = /* @__PURE__ */ new ArrayBuffer(we);
	updatePipeline;
	drawPipeline;
	updateGroup = null;
	drawGroup = null;
	burstStart = 0;
	pending = null;
	frame = 0;
	sim = null;
	constructor(e, t, n, r, i, a) {
		this.device = e, this.logs = t, this.frameBuf = n, this.bbBuf = r, this.buffer = e.createBuffer({
			label: "sparks",
			size: Ce * 32,
			usage: GPUBufferUsage.STORAGE
		}), this.paramsBuf = e.createBuffer({
			label: "spark params",
			size: we,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), this.updatePipeline = e.createComputePipeline({
			label: "sparks update",
			layout: "auto",
			compute: {
				module: e.createShaderModule({
					label: "sparks update",
					code: ye + be + xe
				}),
				entryPoint: "main"
			}
		});
		let o = e.createShaderModule({
			label: "sparks draw",
			code: N + te + be + Se
		});
		this.drawPipeline = e.createRenderPipeline({
			label: "sparks draw",
			layout: "auto",
			vertex: {
				module: o,
				entryPoint: "vs"
			},
			fragment: {
				module: o,
				entryPoint: "fs",
				targets: [{
					format: i,
					blend: {
						color: {
							srcFactor: "one",
							dstFactor: "one",
							operation: "add"
						},
						alpha: {
							srcFactor: "zero",
							dstFactor: "one",
							operation: "add"
						}
					}
				}]
			},
			primitive: { topology: "triangle-list" },
			depthStencil: {
				format: a,
				depthWriteEnabled: !1,
				depthCompare: "less"
			}
		}), this.drawGroup = e.createBindGroup({
			label: "sparks draw",
			layout: this.drawPipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: { buffer: this.buffer }
				},
				{
					binding: 2,
					resource: { buffer: this.bbBuf }
				}
			]
		});
	}
	setSim(e) {
		this.sim = e, this.updateGroup = this.device.createBindGroup({
			label: "sparks update",
			layout: this.updatePipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.paramsBuf }
				},
				{
					binding: 1,
					resource: { buffer: this.buffer }
				},
				{
					binding: 2,
					resource: { buffer: this.logs.logBuffer }
				},
				{
					binding: 3,
					resource: this.logs.geo.createView({ dimension: "2d-array" })
				},
				{
					binding: 4,
					resource: this.logs.mapSampler
				},
				{
					binding: 5,
					resource: e.velocity.createView()
				},
				{
					binding: 6,
					resource: this.device.createSampler({
						magFilter: "linear",
						minFilter: "linear"
					})
				}
			]
		});
	}
	burst(e, t, n = [
		0,
		1.2,
		0
	], r = 1.2, i = .04) {
		this.pending = {
			pos: e,
			radius: i,
			vel: n,
			spread: r,
			count: Math.min(t, 256)
		};
	}
	update(e, t, n, r = 9.81) {
		let i = this.sim;
		if (!i || !this.updateGroup) return;
		let a = new Float32Array(this.params), o = new Uint32Array(this.params);
		a[0] = t, a[1] = n, o[2] = Ce, o[3] = this.frame++;
		let s = this.pending;
		a.set(s ? [...s.pos, s.radius] : [
			0,
			0,
			0,
			0
		], 4), a.set(s ? [...s.vel, s.spread] : [
			0,
			0,
			0,
			0
		], 8), o[12] = this.burstStart, o[13] = s ? s.count : 0, s && (this.burstStart = (this.burstStart + s.count) % Ce), this.pending = null, a.set(i.origin, 16), a[19] = i.h, a.set(i.dims, 20);
		let c = this.logs.room.enclosure === "open";
		a.set(c ? [
			-2.5,
			0,
			-2.5,
			r
		] : [
			-.45,
			0,
			-.42,
			r
		], 24), a.set(c ? [
			2.5,
			3.5,
			2.5,
			0
		] : [
			.45,
			.95,
			.35,
			0
		], 28), this.device.queue.writeBuffer(this.paramsBuf, 0, this.params), e.setPipeline(this.updatePipeline), e.setBindGroup(0, this.updateGroup), e.dispatchWorkgroups(Math.ceil(Ce / 64));
	}
	draw(e) {
		this.drawGroup && (e.setPipeline(this.drawPipeline), e.setBindGroup(0, this.drawGroup), e.draw(6, Ce));
	}
}, Ee = "@group(0) @binding(0) var<uniform> F: Frame;\nstruct PuffOut {\n@builtin(position) clip: vec4<f32>,\n@location(0) corner: vec2<f32>,\n@location(1) colour: vec4<f32>,\n@location(2) @interpolate(flat) seed: f32,\n};\n@vertex\nfn vs(@builtin(vertex_index) vi: u32, @location(0) puff: vec4<f32>, @location(1) look: vec4<f32>) -> PuffOut {\nvar corners = array<vec2<f32>, 6>(vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, -1.0), vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, -1.0), vec2<f32>(1.0, 1.0), vec2<f32>(-1.0, 1.0));\nlet corner = corners[vi % 6u];\nlet toCam = normalize(F.camPos - puff.xyz);\nlet right = normalize(cross(vec3<f32>(0.0, 1.0, 0.0), toCam));\nlet up = cross(toCam, right);\nvar o: PuffOut;\no.clip = F.viewProj * vec4<f32>(puff.xyz + (right * corner.x + up * corner.y) * puff.w, 1.0);\no.corner = corner;\no.colour = look;\no.seed = fract(puff.x * 13.1 + puff.z * 7.7) * 50.0;\nreturn o;\n}\nfn puffNoise(p: vec2<f32>) -> f32 {\nlet i = floor(p);\nlet f = fract(p);\nlet u = f * f * (3.0 - 2.0 * f);\nlet h = vec4<f32>(fract(sin(dot(i, vec2<f32>(127.1, 311.7))) * 43758.5), fract(sin(dot(i + vec2<f32>(1.0, 0.0), vec2<f32>(127.1, 311.7))) * 43758.5),\nfract(sin(dot(i + vec2<f32>(0.0, 1.0), vec2<f32>(127.1, 311.7))) * 43758.5), fract(sin(dot(i + vec2<f32>(1.0, 1.0), vec2<f32>(127.1, 311.7))) * 43758.5));\nreturn mix(mix(h.x, h.y, u.x), mix(h.z, h.w, u.x), u.y);\n}\n@fragment\nfn fs(in: PuffOut) -> @location(0) vec4<f32> {\nlet r = length(in.corner);\nif (r > 1.0) { discard; }\nlet q = in.corner * 2.5 + vec2<f32>(in.seed, F.time * 0.3);\nlet wisp = 0.45 + 0.55 * (0.6 * puffNoise(q) + 0.4 * puffNoise(q * 2.3 + 5.0));\nlet a = in.colour.a * smoothstep(1.0, 0.25, r) * wisp;\nreturn vec4<f32>(in.colour.rgb * a, a);\n}", De = 192, Oe = class {
	device;
	pipeline;
	group;
	buffer;
	data = /* @__PURE__ */ new Float32Array(1536);
	puffs = [];
	owed = 0;
	count = 0;
	time = 0;
	lift = 1;
	constructor(e, t, n, r) {
		this.device = e, this.buffer = e.createBuffer({
			label: "steam",
			size: this.data.byteLength,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		});
		let i = e.createShaderModule({
			label: "steam",
			code: N + Ee
		});
		this.pipeline = e.createRenderPipeline({
			label: "steam",
			layout: "auto",
			vertex: {
				module: i,
				entryPoint: "vs",
				buffers: [{
					arrayStride: 32,
					stepMode: "instance",
					attributes: [{
						shaderLocation: 0,
						offset: 0,
						format: "float32x4"
					}, {
						shaderLocation: 1,
						offset: 16,
						format: "float32x4"
					}]
				}]
			},
			fragment: {
				module: i,
				entryPoint: "fs",
				targets: [{
					format: n,
					blend: {
						color: {
							srcFactor: "one",
							dstFactor: "one-minus-src-alpha",
							operation: "add"
						},
						alpha: {
							srcFactor: "zero",
							dstFactor: "one",
							operation: "add"
						}
					}
				}]
			},
			primitive: { topology: "triangle-list" },
			depthStencil: {
				format: r,
				depthWriteEnabled: !1,
				depthCompare: "less"
			}
		}), this.group = e.createBindGroup({
			label: "steam",
			layout: this.pipeline.getBindGroupLayout(0),
			entries: [{
				binding: 0,
				resource: { buffer: t }
			}]
		});
	}
	update(e, r, i, a, o) {
		if (this.time += e, r && i > 0) for (this.owed += i * e; this.owed >= 1 && this.puffs.length < De;) {
			--this.owed;
			let e = [
				(Math.random() - .5) * .12,
				(Math.random() - .5) * .12,
				(Math.random() - .5) * .12
			];
			this.puffs.push({
				pos: [...r.pos],
				vel: t(n(t(r.dir, e), .3 + .5 * Math.min(i / 25, 1)), [
					0,
					.08,
					0
				]),
				age: 0,
				life: .7 + Math.random() * 1.3,
				size: .008 + Math.random() * .006
			});
		}
		else this.owed = 0;
		let s = Math.exp(-e * 2.2);
		for (let r of this.puffs) {
			r.age += e;
			let i = [
				Math.sin(this.time * 2.1 + r.life * 9) * .05,
				0,
				Math.cos(this.time * 1.7 + r.life * 7) * .05
			];
			r.vel = t(n(r.vel, s), n(t(t(a, i), [
				0,
				.35 * this.lift * (1 - r.age / r.life),
				0
			]), 1 - s)), r.pos = t(r.pos, n(r.vel, e)), r.size += e * .045;
		}
		this.puffs = this.puffs.filter((e) => e.age < e.life), this.count = this.puffs.length, this.puffs.forEach((e, t) => {
			let n = e.age / e.life, r = .16 * Math.min(1, e.age / .1) * (1 - n) * (1 - n), i = o(e.pos);
			this.data.set([
				e.pos[0],
				e.pos[1],
				e.pos[2],
				e.size,
				i[0],
				i[1],
				i[2],
				r
			], t * 8);
		}), this.count && this.device.queue.writeBuffer(this.buffer, 0, this.data, 0, this.count * 8);
	}
	clear() {
		this.puffs = [], this.count = 0;
	}
	draw(e) {
		this.count && (e.setPipeline(this.pipeline), e.setBindGroup(0, this.group), e.setVertexBuffer(0, this.buffer), e.draw(6, this.count));
	}
};
function ke(e, t, n, r) {
	let i = (e - t) / (e < t ? n : r);
	return Math.exp(-.5 * i * i);
}
function Ae(e) {
	return 1.056 * ke(e, 599.8, 37.9, 31) + .362 * ke(e, 442, 16, 26.7) - .065 * ke(e, 501.1, 20.4, 26.2);
}
function je(e) {
	return .821 * ke(e, 568.8, 46.9, 40.5) + .286 * ke(e, 530.9, 16.3, 31.1);
}
function Me(e) {
	return 1.217 * ke(e, 437, 11.8, 36) + .681 * ke(e, 459, 26, 13.8);
}
function Ne(e, t) {
	let n = e * 1e-9;
	return 1191042972e-25 / (n ** 5 * (Math.exp(.01438776877 / (n * t)) - 1));
}
function Pe(e) {
	let t = 0, n = 0, r = 0;
	for (let i = 380; i <= 780; i += 2) {
		let a = Ne(i, e);
		t += a * Ae(i), n += a * je(i), r += a * Me(i);
	}
	return [
		t,
		n,
		r
	];
}
function Fe() {
	let e = /* @__PURE__ */ new Float32Array(2048), t = Pe(1500)[1];
	for (let n = 0; n < 512; n++) {
		let [r, i, a] = Pe(400 + 2e3 * n / 511).map((e) => e / t), o = 3.2406 * r - 1.5372 * i - .4986 * a, s = -.9689 * r + 1.8758 * i + .0415 * a, c = .0557 * r - .204 * i + 1.057 * a;
		e.set([
			Math.max(o, 0),
			Math.max(s, 0),
			Math.max(c, 0),
			i
		], n * 4);
	}
	return e;
}
//#endregion
//#region src/rooms.ts
var P = (e, t, n, r, i, a, o) => ({
	key: e,
	label: t,
	kind: "orbit",
	target: n,
	distance: r,
	yaw: i,
	pitch: a,
	fov: o
}), Ie = (e, t, n, r, i, a) => ({
	key: e,
	label: t,
	kind: "look",
	target: n,
	distance: 0,
	yaw: r,
	pitch: i,
	fov: a
}), Le = {
	lat: 46.6,
	lon: -121.71
}, Re = {
	min: [
		-.36,
		0,
		-.42
	],
	size: [
		.72,
		.81,
		.36
	]
}, ze = {
	minX: -.26,
	maxX: .26,
	minZ: -.36,
	maxZ: -.08,
	round: !1
}, Be = {
	inner: .31,
	outer: .47,
	height: .11
}, Ve = {
	yaw: .75,
	pitch: [-.05, .5],
	zoom: [.8, 3.2]
}, He = {
	brick: {
		key: "brick",
		label: "Brick hearth",
		alt: "A wood fire burning in a brick fireplace, in a sitting room at night",
		views: [
			P("front", "In front", [
				0,
				.3,
				-.18
			], 1.75, 0, .14),
			P("close", "Close up", [
				0,
				.2,
				-.2
			], .95, 0, .12),
			P("low", "Hearth level", [
				0,
				.24,
				-.2
			], 1.3, .1, 0),
			P("chair", "From the armchair", [
				.05,
				.42,
				-.12
			], 2.75, -.62, .2),
			P("room", "The room", [
				0,
				.75,
				0
			], 3.6, .28, .08, 46)
		],
		frameWidth: .5,
		orbit: Ve,
		bounce: 1.15,
		enclosure: "firebox",
		opening: {
			halfWidth: .42,
			spring: .66,
			apex: .66
		},
		support: "grate",
		domain: Re,
		bed: ze,
		ring: null,
		woods: [
			"oak",
			"birch",
			"pine",
			"damp",
			"kindling"
		],
		startWoods: [
			"oak",
			"oak",
			"birch"
		],
		candles: [
			[
				.575,
				.124,
				.15
			],
			[
				.655,
				.092,
				.225
			],
			[
				.555,
				.068,
				.28
			]
		],
		lamps: [{
			pos: [
				-.64,
				.735,
				.085
			],
			kind: "shade",
			temp: 2700,
			power: 22e-5
		}, {
			pos: [
				.64,
				.735,
				.085
			],
			kind: "shade",
			temp: 2700,
			power: 22e-5
		}],
		sky: null,
		kettle: {
			at: [
				.305,
				.045,
				-.12
			],
			yaw: .5,
			trivet: !0
		},
		wild: null
	},
	hacienda: {
		key: "hacienda",
		label: "Hacienda",
		alt: "A wood fire burning in the adobe fireplace of a Spanish hacienda, framed in Talavera tiles",
		views: [
			P("front", "In front", [
				0,
				.36,
				-.08
			], 2.25, 0, .14),
			P("close", "Close up", [
				0,
				.2,
				-.2
			], 1, 0, .12),
			P("low", "Hearth level", [
				0,
				.26,
				-.2
			], 1.4, -.1, 0),
			P("chair", "From the chair", [
				0,
				.4,
				-.05
			], 2.8, .62, .17),
			P("room", "The room", [
				0,
				.85,
				.2
			], 4, -.3, .05, 48)
		],
		frameWidth: .62,
		orbit: Ve,
		bounce: 2.6,
		enclosure: "firebox",
		opening: {
			halfWidth: .42,
			spring: .46,
			apex: .72
		},
		support: "andirons",
		domain: Re,
		bed: ze,
		ring: null,
		woods: [
			"encina",
			"olivo",
			"mesquite",
			"pinon",
			"damp",
			"kindling"
		],
		startWoods: [
			"encina",
			"encina",
			"olivo"
		],
		candles: [
			[
				-.47,
				.121,
				.36
			],
			[
				.52,
				.091,
				.4
			],
			[
				-1.94,
				1.03,
				-.39
			]
		],
		lamps: [{
			pos: [
				-.665,
				.5,
				.1
			],
			kind: "lantern",
			temp: 2300,
			power: 18e-5
		}, {
			pos: [
				.665,
				.5,
				.1
			],
			kind: "lantern",
			temp: 2300,
			power: 18e-5
		}],
		sky: null,
		kettle: {
			at: [
				-.305,
				.045,
				-.12
			],
			yaw: -.5,
			trivet: !0
		},
		wild: null
	},
	campfire: {
		key: "campfire",
		label: "Campfire",
		alt: "A campfire in a ring of stones, in a mountain meadow with Mount Rainier on the horizon",
		views: [
			P("fire", "By the fire", [
				0,
				.25,
				0
			], 2.2, 0, .19),
			P("close", "Close up", [
				0,
				.2,
				0
			], 1.1, .3, .3),
			P("bench", "On the log", [
				0,
				.2,
				0
			], 1.45, Math.PI, .55),
			P("meadow", "The meadow", [
				0,
				.8,
				0
			], 6.5, .45, .14, 55),
			Ie("stars", "Stargazing", [
				.3,
				.6,
				1.2
			], Math.PI, 1, 70)
		],
		frameWidth: .8,
		orbit: {
			yaw: Infinity,
			pitch: [.02, 1.1],
			zoom: [.8, 6]
		},
		bounce: .8,
		enclosure: "open",
		opening: {
			halfWidth: 0,
			spring: 0,
			apex: 0
		},
		support: "ground",
		domain: {
			min: [
				-.32,
				0,
				-.32
			],
			size: [
				.64,
				.86,
				.64
			]
		},
		bed: {
			minX: -.26,
			maxX: .26,
			minZ: -.26,
			maxZ: .26,
			round: !0
		},
		ring: Be,
		woods: [
			"birch",
			"oak",
			"pine",
			"damp",
			"kindling"
		],
		startWoods: [
			"birch",
			"oak",
			"birch",
			"oak",
			"pine"
		],
		candles: [[
			.1,
			.383,
			-1.152
		], [
			.32,
			.383,
			-1.162
		]],
		lamps: [{
			pos: [
				-.86,
				.515,
				-.32
			],
			kind: "lantern",
			temp: 2100,
			power: 3e-4
		}],
		sky: {
			place: Le,
			altitude: 1100,
			radius: 170
		},
		kettle: {
			at: [
				.16,
				.006,
				.172
			],
			yaw: -.25
		},
		wild: "woods"
	},
	desert: {
		key: "desert",
		label: "Desert camp",
		alt: "A fire of desert wood burning in the sand at a Bedouin camp, a goat-hair tent behind it",
		views: [
			P("fire", "By the fire", [
				0,
				.2,
				0
			], 2.1, .25, .2),
			P("close", "Close up", [
				0,
				.12,
				0
			], 1, .45, .32),
			P("rug", "On the rug", [
				0,
				.15,
				0
			], 1.25, 1.35, .42),
			P("tent", "From the tent", [
				0,
				.35,
				0
			], 4, Math.PI, .08, 55),
			P("dunes", "The dunes", [
				0,
				.9,
				0
			], 8, .5, .1, 50),
			Ie("stars", "Stargazing", [
				.7,
				.45,
				.8
			], Math.PI, .95, 80)
		],
		frameWidth: .7,
		orbit: {
			yaw: Infinity,
			pitch: [.02, 1.1],
			zoom: [.8, 10]
		},
		bounce: .9,
		enclosure: "open",
		opening: {
			halfWidth: 0,
			spring: 0,
			apex: 0
		},
		support: "ground",
		domain: {
			min: [
				-.38,
				0,
				-.38
			],
			size: [
				.76,
				.8,
				.76
			]
		},
		bed: {
			minX: -.22,
			maxX: .22,
			minZ: -.22,
			maxZ: .22,
			round: !0
		},
		ring: null,
		pit: .5,
		woods: [
			"acacia",
			"tamarisk",
			"ghada",
			"kindling"
		],
		startWoods: [
			"acacia",
			"tamarisk",
			"ghada",
			"acacia",
			"tamarisk",
			"acacia"
		],
		candles: [],
		lamps: [{
			pos: [
				-.733,
				1.23,
				-2.25
			],
			kind: "lantern",
			temp: 2e3,
			power: 25e-5
		}],
		sky: {
			place: {
				lat: 31.1,
				lon: -4
			},
			altitude: 750,
			radius: 120
		},
		kettle: {
			at: [
				.19,
				.008,
				.05
			],
			yaw: -.25
		},
		wild: "desert"
	}
};
function Ue(e) {
	let t = e.bed;
	return [
		(t.minX + t.maxX) / 2,
		0,
		(t.minZ + t.maxZ) / 2
	];
}
var We = {
	x: [-.15, .15],
	barY: .068,
	barRadius: .009,
	back: -.4,
	front: -.1,
	postZ: -.088,
	postTop: .29,
	postRadius: .013
}, Ge = {
	count: 8,
	first: -.21,
	spacing: .06,
	y: .032,
	radius: .007
};
function Ke(e) {
	let t = [], n = 7, r = () => ((n = n * 16807 % 2147483647) - 1) / 2147483646, i = (e.inner + e.outer) / 2;
	for (let n = 0; n < 12; n++) {
		let a = (n + .3 * (r() - .5)) / 12 * Math.PI * 2, o = (e.outer - e.inner) * (.5 + .12 * r()), s = i + (r() - .5) * .02, c = e.height * (.8 + .35 * r());
		t.push({
			centre: [
				Math.cos(a) * s,
				c * .35,
				Math.sin(a) * s
			],
			radius: o,
			height: c,
			turn: r() * Math.PI
		});
	}
	return t;
}
//#endregion
//#region src/render/cat.ts
var qe = 0, Je = 1, Ye = 2, Xe = 3, Ze = 4, Qe = 5, $e = 6, et = 7, tt = (e, t) => [
	e * 10 + t[0],
	t[1],
	t[2]
], nt = (t, n, [i, a, o]) => {
	let s = e(t, n);
	return [
		r(s, i),
		r(s, a),
		r(s, o)
	];
};
function rt(e, t) {
	for (let n = 0; n + 1 < t.length; n++) {
		let r = t[n].length;
		for (let i = 0; i < r; i++) {
			let a = (i + 1) % r;
			for (let [r, o] of [
				[n, i],
				[n + 1, i],
				[n + 1, a],
				[n, i],
				[n + 1, a],
				[n, a]
			]) {
				let n = t[r][o];
				e.extra = n.e, e.vertex(n.p, n.n, [0, 0], W.fur);
			}
		}
	}
}
function it(e, r, i, a, o, c = 10, l = 16) {
	let [u, d, f] = i, p = [];
	for (let e = 0; e <= c; e++) {
		let i = e / c * Math.PI - Math.PI / 2, m = [];
		for (let e = 0; e < l; e++) {
			let c = e / l * Math.PI * 2, p = [
				Math.cos(i) * Math.cos(c),
				Math.sin(i),
				Math.cos(i) * Math.sin(c)
			], h = t(r, t(t(n(u, p[0] * a[0]), n(d, p[1] * a[1])), n(f, p[2] * a[2]))), g = s(t(t(n(u, p[0] / a[0]), n(d, p[1] / a[1])), n(f, p[2] / a[2])));
			m.push({
				p: h,
				n: g,
				e: o(h)
			});
		}
		p.push(m);
	}
	rt(e, p);
}
var at = [
	[
		1,
		0,
		0
	],
	[
		0,
		1,
		0
	],
	[
		0,
		0,
		1
	]
];
function ot(o, c, l, u, d = 12) {
	let f = [], p = i(s(e(c[1], c[0])), [
		0,
		1,
		0
	]);
	p = a(p) < .001 ? [
		1,
		0,
		0
	] : s(p);
	let m = 0;
	for (let o = 0; o < c.length; o++) {
		o > 0 && (m += a(e(c[o], c[o - 1])));
		let h = s(e(c[Math.min(o + 1, c.length - 1)], c[Math.max(o - 1, 0)]));
		p = s(e(p, n(h, r(p, h))));
		let g = i(h, p), _ = [];
		for (let e = 0; e < d; e++) {
			let r = e / d * Math.PI * 2, i = t(n(p, Math.cos(r)), n(g, Math.sin(r))), a = t(c[o], n(i, l[o]));
			_.push({
				p: a,
				n: i,
				e: u(a, m)
			});
		}
		f.push(_);
	}
	rt(o, f);
	let h = c.length - 1;
	it(o, c[0], at, [
		l[0],
		l[0],
		l[0]
	], (e) => u(e, 0), 6, d), it(o, c[h], at, [
		l[h],
		l[h],
		l[h]
	], (e) => u(e, m), 6, d);
}
var st = .32, ct = Math.sin(st), lt = Math.cos(st), ut = [
	lt,
	ct,
	0
], dt = [
	-ct,
	lt,
	0
], ft = [
	[
		-.175,
		.07,
		.088,
		.052
	],
	[
		-.13,
		.075,
		.094,
		.055
	],
	[
		-.07,
		.071,
		.08,
		.056
	],
	[
		-.02,
		.072,
		.072,
		.055
	],
	[
		.03,
		.072,
		.073,
		.053
	],
	[
		.08,
		.066,
		.068,
		.048
	],
	[
		.115,
		.057,
		.061,
		.042
	],
	[
		.145,
		.047,
		.05,
		.034
	],
	[
		.175,
		.038,
		.04,
		.028
	],
	[
		.205,
		.032,
		.032,
		.023
	]
], pt = .065;
function mt(e, t) {
	let n = ft, r = n.length;
	if (e <= n[0][0]) return n[0][t];
	if (e >= n[r - 1][0]) return n[r - 1][t];
	let i = 1;
	for (; n[i][0] < e;) i++;
	let [a, o, s, c] = [
		n[Math.max(i - 2, 0)][t],
		n[i - 1][t],
		n[i][t],
		n[Math.min(i + 1, r - 1)][t]
	], l = (e - n[i - 1][0]) / (n[i][0] - n[i - 1][0]);
	return .5 * (2 * o + (s - a) * l + (2 * a - 5 * o + 4 * s - c) * l * l + (3 * o - a - 3 * s + c) * l * l * l);
}
function ht(e) {
	let t = Math.max(e, ft[0][0]);
	return [
		0,
		Math.hypot(mt(t, 1) * ct, mt(t, 3) * lt) - .003,
		e
	];
}
function gt(e, r) {
	let i = Math.max(e, ft[0][0]), a = e < ft[0][0] ? Math.sqrt(Math.max(0, 1 - ((ft[0][0] - e) / pt) ** 2)) : 1, o = mt(i, Math.sin(r) > 0 ? 2 : 3);
	return t(ht(e), t(n(ut, Math.cos(r) * mt(i, 1) * a), n(dt, Math.sin(r) * o * a)));
}
function _t(t) {
	let o = [];
	for (let e = 0; e < 8; e++) o.push(ft[0][0] - pt * Math.cos(e / 8 * (Math.PI / 2)));
	let c = ft[ft.length - 1][0];
	for (let e = 0; e <= 30; e++) o.push(ft[0][0] + (c - ft[0][0]) * e / 30);
	let l = 1e-4;
	rt(t, o.map((t) => Array.from({ length: 28 }, (o, c) => {
		let u = c / 28 * Math.PI * 2, d = gt(t, u), f = i(e(gt(t, u + l), gt(t, u - l)), e(gt(t + l, u), gt(t - l, u)));
		return a(f) < 1e-12 && (f = [
			0,
			0,
			-1
		]), f = s(f), r(f, e(d, ht(t))) < 0 && (f = n(f, -1)), {
			p: d,
			n: f,
			e: tt(qe, d)
		};
	})));
	let u = s([
		.03,
		-.05,
		.1
	]), d = [
		1,
		.2,
		-.05
	];
	d = s(e(d, n(u, r(d, u)))), it(t, [
		.058,
		.07,
		-.14
	], [
		d,
		i(u, d),
		u
	], [
		.04,
		.06,
		.074
	], (e) => tt(qe, e), 12, 18);
}
function vt(e, r, a, o, c = 1) {
	let l = s([
		a[0],
		0,
		a[2]
	]), u = [
		0,
		1,
		0
	], d = i(u, l), f = [
		d,
		u,
		l
	], p = (e) => tt(o, nt(e, r, f));
	it(e, r, f, [
		.0175 * c,
		.012 * c,
		.022 * c
	], p, 8, 14);
	for (let i of [
		-1.5,
		-.5,
		.5,
		1.5
	]) it(e, t(r, t(t(n(d, i * .0072 * c), n(l, .0165 * c)), [
		0,
		.0012,
		0
	])), f, [
		.0062 * c,
		.0068 * c,
		.0066 * c
	], p, 6, 10);
}
function yt(e) {
	let n = (e) => tt(Ye, e), r = [
		.076,
		.017,
		.192
	];
	ot(e, [
		[
			.042,
			.066,
			.105
		],
		[
			.056,
			.042,
			.096
		],
		[
			.066,
			.021,
			.085
		],
		[
			.071,
			.018,
			.14
		],
		r
	], [
		.025,
		.023,
		.02,
		.017,
		.0145
	], n), vt(e, t(r, [
		.002,
		-.003,
		.021
	]), [
		.096,
		0,
		1
	], $e), ot(e, [
		[
			-.022,
			.03,
			.085
		],
		[
			-.026,
			.019,
			.13
		],
		[
			-.03,
			.016,
			.172
		]
	], [
		.019,
		.016,
		.0145
	], n), vt(e, [
		-.032,
		.013,
		.193
	], [
		-.08,
		0,
		1
	], $e, .95), ot(e, [
		[
			.064,
			.024,
			-.212
		],
		[
			.074,
			.019,
			-.175
		],
		[
			.084,
			.016,
			-.138
		]
	], [
		.017,
		.015,
		.0135
	], n), vt(e, [
		.088,
		.013,
		-.117
	], [
		.26,
		0,
		.97
	], et, 1.05);
}
function bt(e) {
	ot(e, [
		[
			-.02,
			.058,
			-.205
		],
		[
			-.04,
			.036,
			-.238
		],
		[
			-.075,
			.02,
			-.247
		],
		[
			-.09,
			.017,
			-.214
		],
		[
			-.097,
			.016,
			-.15
		],
		[
			-.095,
			.016,
			-.08
		],
		[
			-.089,
			.016,
			-.01
		],
		[
			-.08,
			.015,
			.055
		],
		[
			-.064,
			.0135,
			.105
		]
	], [
		.02,
		.019,
		.018,
		.017,
		.0165,
		.016,
		.015,
		.0135,
		.0115
	], (e, t) => tt(Xe, [
		t,
		0,
		0
	]), 12);
}
var xt = 1.05, St = .22, Ct = .55, wt = 1.12;
function Tt() {
	let r = [
		Math.cos(xt),
		0,
		-Math.sin(xt)
	], i = [
		Math.sin(xt),
		0,
		Math.cos(xt)
	], a = [
		0,
		1,
		0
	], o = e(n(i, Math.cos(St)), n(a, Math.sin(St))), s = t(n(a, Math.cos(St)), n(i, Math.sin(St)));
	return [
		t(n(r, Math.cos(Ct)), n(s, Math.sin(Ct))),
		e(n(s, Math.cos(Ct)), n(r, Math.sin(Ct))),
		o
	];
}
var Et = [[
	0,
	0,
	0
], [
	.045,
	.038,
	.043
]], Dt = [
	[[
		.02,
		-.011,
		.01
	], [
		.026,
		.025,
		.03
	]],
	[[
		-.02,
		-.011,
		.01
	], [
		.026,
		.025,
		.03
	]],
	[[
		0,
		.005,
		.034
	], [
		.0095,
		.011,
		.02
	]],
	[[
		0,
		-.012,
		.037
	], [
		.021,
		.016,
		.019
	]],
	[[
		.0095,
		-.0125,
		.0435
	], [
		.0115,
		.0105,
		.011
	]],
	[[
		-.0095,
		-.0125,
		.0435
	], [
		.0115,
		.0105,
		.011
	]],
	[[
		0,
		-.025,
		.031
	], [
		.0115,
		.009,
		.013
	]]
], Ot = [[
	0,
	-.0015,
	.0525
], [
	.0062,
	.0042,
	.0035
]];
function kt(e) {
	let r = Tt(), [i, a, o] = r, s = [Et, ...Dt], c = wt, l = 0;
	for (let [e, t] of s) {
		let n = c * Math.hypot(t[0] * i[1], t[1] * a[1], t[2] * o[1]);
		l = Math.max(l, n - c * (e[0] * i[1] + e[1] * a[1] + e[2] * o[1]));
	}
	let u = [
		.022,
		l - .002,
		.238
	], d = (e) => t(u, n(t(t(n(i, e[0]), n(a, e[1])), n(o, e[2])), c)), f = (e) => (t) => tt(e, n(nt(t, u, r), 1 / c));
	for (let [t, i] of s) it(e, d(t), r, n(i, c), f(Je), t === Et[0] ? 14 : 8, t === Et[0] ? 22 : 14);
	it(e, d(Ot[0]), r, n(Ot[1], c), f(Qe), 6, 10);
	for (let t of [-1, 1]) At(e, d([
		t * .025,
		.029,
		-.005
	]), d([
		t * .035,
		.064,
		-.013
	]), o);
}
function At(a, o, c, l) {
	let u = s(e(c, o)), d = s(e(l, n(u, r(l, u)))), f = i(u, d), p = .019 * wt, m = (r, i) => {
		let a = Math.sin(r) > 0 ? -.0025 : .009;
		return t(t(o, n(e(c, o), i)), n(t(n(f, Math.cos(r) * p), n(d, Math.sin(r) * a)), 1 - i));
	}, h = [], g = .001;
	for (let a = 0; a <= 7; a++) {
		let o = a / 7 * .999, c = [];
		for (let a = 0; a < 18; a++) {
			let l = a / 18 * Math.PI * 2, u = m(l, o), p = s(i(e(m(l + g, o), m(l - g, o)), e(m(l, o + g), m(l, Math.max(o - g, 0))))), h = t(n(f, Math.cos(l)), n(d, Math.sign(Math.sin(l)) * Math.max(Math.abs(Math.sin(l)), .3)));
			r(p, h) < 0 && (p = n(p, -1)), c.push({
				p: u,
				n: p,
				e: tt(Ze, [
					Math.cos(l),
					o,
					Math.sin(l) > 0 ? 1 : -1
				])
			});
		}
		h.push(c);
	}
	rt(a, h);
}
function jt(e, t, n) {
	let r = e.extra;
	e.at(t, n, () => {
		_t(e), yt(e), bt(e), kt(e);
	}), e.extra = r;
}
//#endregion
//#region src/render/props.ts
function Mt(e) {
	let t = Math.max(1, Math.floor(e) % 2147483646);
	return () => ((t = t * 16807 % 2147483647) - 1) / 2147483646;
}
function Nt(r) {
	let o = Mt(r.seed * 7919 + 13), c = s(e(r.b, r.a)), l = i(c, [
		0,
		1,
		0
	]);
	a(l) < .1 && (l = i(c, [
		1,
		0,
		0
	])), l = s(l);
	let u = i(c, l), d = t(n(l, Math.cos(r.turn)), n(u, Math.sin(r.turn))), f = i(c, d), p = r.radius, m = r.split === "round" ? [0, Math.PI * 2] : r.split === "half" ? [0, Math.PI] : [0, Math.PI / 2], h = r.split === "round" ? 20 : r.split === "half" ? 12 : 7, g = (e) => 1 + .07 * (G(Math.cos(e) * 2.5 + r.seed, Math.sin(e) * 2.5) - .5) + .03 * Math.sin(e * 7 + r.seed), _ = (e) => ({
		x: p * g(e) * Math.cos(e),
		y: p * g(e) * Math.sin(e),
		bark: !0,
		th: e
	}), v = [], y = (e, t) => {
		let n = -(t.y - e.y), r = t.x - e.x, i = Math.hypot(n, r) || 1;
		for (let a of [1 / 3, 2 / 3]) {
			let s = (o() - .5) * .08 * p, c = e.x + (t.x - e.x) * a + n / i * s, l = e.y + (t.y - e.y) * a + r / i * s;
			v.push({
				x: c,
				y: l,
				bark: !1,
				th: Math.atan2(l, c)
			});
		}
	}, b = {
		x: 0,
		y: 0,
		bark: !1,
		th: 0
	};
	r.split !== "round" && (v.push(b), y(b, _(m[0])));
	for (let e = 0; e < (r.split === "round" ? h : h + 1); e++) v.push(_(m[0] + (m[1] - m[0]) * e / h));
	r.split !== "round" && y(_(m[1]), b);
	let x = 0, S = 0;
	if (r.split !== "round") for (let e of v) x += e.x / v.length, S += e.y / v.length;
	return {
		pts: v,
		cx: x,
		cy: S,
		d: c,
		e1: d,
		e2: f,
		R: p,
		rnd: o
	};
}
function Pt(r, o) {
	let { pts: c, cx: l, cy: u, d, e1: f, e2: p, R: m, rnd: h } = Nt(o), g = c.length, _ = a(e(o.b, o.a)), v = k[o.wood] ?? k.oak, y = [
		m,
		v.heart,
		o.seed % 97
	], b = [(h() - .5) * .2 * m, (h() - .5) * .2 * m], x = [[(h() - .5) * .12, (h() - .5) * .12], [(h() - .5) * .12, (h() - .5) * .12]], S = (e, t) => {
		let n = e === 0 ? x[0][0] * t.x + x[0][1] * t.y : e === 6 ? x[1][0] * t.x + x[1][1] * t.y : 0;
		return e / 6 * _ + n;
	}, C = (e, r) => {
		let i = Math.sin(Math.PI * e / 6);
		return t(t(t(o.a, n(d, S(e, r))), n(f, r.x - l + b[0] * i)), n(p, r.y - u + b[1] * i));
	}, w = (e) => s(t(n(f, Math.cos(e.th)), n(p, Math.sin(e.th)))), T = [0];
	for (let e = 1; e <= g; e++) T.push(T[e - 1] + Math.hypot(c[e % g].x - c[e - 1].x, c[e % g].y - c[e - 1].y));
	for (let e = 0; e < g; e++) {
		let a = c[e], o = c[(e + 1) % g], l = a.bark && o.bark, u, m;
		l ? (u = w(a), m = w(o)) : u = m = s(i(t(n(f, o.x - a.x), n(p, o.y - a.y)), d));
		let h = l ? T[e] : Math.hypot(a.x, a.y), _ = l ? T[e + 1] : Math.hypot(o.x, o.y);
		r.with(l ? v.bark : y, () => {
			for (let e = 0; e < 6; e++) {
				let t = [
					C(e, a),
					C(e + 1, a),
					C(e + 1, o),
					C(e, o)
				], n = [
					u,
					u,
					m,
					m
				], i = [
					[S(e, a), h],
					[S(e + 1, a), h],
					[S(e + 1, o), _],
					[S(e, o), _]
				];
				for (let e of [
					0,
					1,
					2,
					0,
					2,
					3
				]) r.vertex(t[e], n[e], i[e], l ? W.bark : W.splitWood);
			}
		});
	}
	r.with(y, () => {
		for (let e of [0, 6]) {
			let t = n(d, e === 0 ? -1 : 1), i = C(e, {
				x: 0,
				y: 0
			});
			for (let n = 0; n < g; n++) {
				let a = c[n], o = c[(n + 1) % g], s = Math.hypot(a.x, a.y), l = Math.hypot(o.x, o.y);
				if (s < 1e-6 || l < 1e-6) continue;
				let u = Math.atan2(a.y, a.x), d = Math.atan2(o.y, o.x);
				d < u - Math.PI && (d += Math.PI * 2), d > u + Math.PI && (d -= Math.PI * 2), r.vertex(i, t, [0, (u + d) / 2], W.endGrain), r.vertex(C(e, a), t, [s, u], W.endGrain), r.vertex(C(e, o), t, [l, d], W.endGrain);
			}
		}
	});
}
function Ft(e, t, n, r, i, a, o, s, c) {
	let l = Mt(c), u = .003, d = Math.ceil((n - t) / u) + 1, f = new Float32Array(d).fill(r), p = (e) => Math.min(d - 1, Math.max(0, Math.round((e - t) / u))), m = 0;
	for (let r = 0; r < o; r++) {
		let o = r * .035, d = t + o + l() * .01;
		for (;;) {
			let t = l(), r = t < .42 ? "quarter" : t < .84 ? "half" : "round", h = r === "round" ? .028 + .008 * l() : r === "half" ? .04 + .01 * l() : .05 + .012 * l(), g = (r === "half" ? Math.PI : r === "quarter" ? l() < .5 ? Math.PI : 1.5 * Math.PI : l() * 6) + (l() - .5) * .12, _ = i + (l() - .5) * .03, v = a + (l() - .5) * .03, y = {
				a: [
					0,
					0,
					_
				],
				b: [
					0,
					0,
					v
				],
				radius: h,
				split: r,
				turn: g,
				wood: s[Math.floor(l() * s.length)],
				seed: c * 31 + m
			}, { pts: b, cx: x, cy: S, e1: C, e2: w } = Nt(y), T = b.map((e) => [C[0] * (e.x - x) + w[0] * (e.y - S), C[1] * (e.x - x) + w[1] * (e.y - S)]), E = Math.min(...T.map((e) => e[0])), D = Math.max(...T.map((e) => e[0]));
			if (d + D - E > n - o) break;
			let O = d - E, k = -Infinity, A = [];
			for (let e = E; e <= D; e += u) {
				let [t, n] = It(T, e);
				A.push([t, n]), k = Math.max(k, f[p(O + e)] - t);
			}
			A.forEach(([, e], t) => {
				let n = p(O + E + t * u);
				f[n] = Math.max(f[n], k + e);
			}), Pt(e, {
				...y,
				a: [
					O,
					k,
					_
				],
				b: [
					O,
					k,
					v
				]
			}), m++, d += D - E + .002 + l() * .006;
		}
	}
}
function It(e, t) {
	let n = Infinity, r = -Infinity;
	for (let i = 0; i < e.length; i++) {
		let [a, o] = e[i], [s, c] = e[(i + 1) % e.length];
		if ((a - t) * (s - t) > 0 || a === s) continue;
		let l = o + (c - o) * (t - a) / (s - a);
		n = Math.min(n, l), r = Math.max(r, l);
	}
	return Number.isFinite(n) ? [n, r] : [0, 0];
}
function Lt(e, r, a, o, c, l, u = 0) {
	let d = 4 + Math.floor(r() * 3), f = c / d, p = a, m = s(o), h = l, g = u === 0 ? 8 : 6;
	for (let a = 0; a < d; a++) {
		let o = [
			(r() - .5) * .7,
			(r() - .5) * .35 - .08,
			(r() - .5) * .7
		];
		m = s(t(m, o));
		let l = t(p, n(m, f * (.8 + .4 * r()))), d = Math.max(h * (.8 + .1 * r()), .0025);
		if (F(e, p, l, h, d, g, W.driftwood, u * .37 + a * f), u < 2 && a > 0 && r() < .4) {
			let a = s(i(m, [
				r() - .5,
				1,
				r() - .5
			])), o = s(t(m, n(a, .8 + .8 * r())));
			Lt(e, r, p, o, c * (.25 + .3 * r()), h * (.45 + .2 * r()), u + 1);
		}
		p = l, h = d;
	}
	F(e, p, t(p, n(m, h * 1.5)), h, h * .3, g, W.driftwood, c);
}
function F(r, o, c, l, u, d, f, p = 0) {
	let m = e(c, o), h = a(m);
	if (h < 1e-5) return;
	let g = n(m, 1 / h), _ = i(g, [
		0,
		1,
		0
	]);
	a(_) < .1 && (_ = i(g, [
		1,
		0,
		0
	])), _ = s(_);
	let v = i(g, _), y = (l - u) / h;
	for (let e = 0; e < d; e++) {
		let i = e / d * Math.PI * 2, a = (e + 1) / d * Math.PI * 2, m = (e) => t(n(_, Math.cos(e)), n(v, Math.sin(e))), b = (e) => s(t(m(e), n(g, y))), x = [
			t(o, n(m(i), l)),
			t(c, n(m(i), u)),
			t(c, n(m(a), u)),
			t(o, n(m(a), l))
		], S = [
			b(i),
			b(i),
			b(a),
			b(a)
		], C = [
			[p, i * l],
			[p + h, i * u],
			[p + h, a * u],
			[p, a * l]
		];
		for (let e of [
			0,
			1,
			2,
			0,
			2,
			3
		]) r.vertex(x[e], S[e], C[e], f);
	}
}
//#endregion
//#region src/render/furniture.ts
function Rt(e, r, a, o, s, c, l = 32) {
	let u = i(a, o);
	for (let i = 0; i < l; i++) {
		let d = i / l * Math.PI * 2, f = (i + 1) / l * Math.PI * 2, p = (e) => [t(r, t(n(o, Math.cos(e) * s), n(u, Math.sin(e) * s))), [Math.cos(e), Math.sin(e)]], [m, h] = p(d), [g, _] = p(f);
		e.vertex(r, a, [0, 0], c), e.vertex(m, a, h, c), e.vertex(g, a, _, c);
	}
}
function zt(e, r, i, a, o, s, c, l, u, d = 10) {
	let f = null;
	for (let p = 0; p <= d; p++) {
		let m = s + (c - s) * p / d, h = t(r, t(n(i, Math.cos(m) * o), n(a, Math.sin(m) * o)));
		f && F(e, f, h, l, l, 6, u), f = h;
	}
}
function Bt(e, t) {
	e.with([
		.3,
		.17,
		.08
	], () => {
		for (let t of [-.35, .35]) for (let n of [-.35, .35]) e.cylinder([
			t,
			0,
			n
		], [
			t,
			.1,
			n
		], .022, W.finish, {
			segments: 10,
			capMat: W.finish
		});
	}), e.with(t, () => {
		e.box([
			-.42,
			.1,
			-.38
		], [
			.42,
			.4,
			.42
		], W.fabric), e.box([
			-.29,
			.4,
			-.26
		], [
			.29,
			.53,
			.44
		], W.fabric);
		for (let t of [-1, 1]) {
			let [n, r] = t < 0 ? [-.42, -.29] : [.29, .42];
			e.box([
				n,
				.4,
				-.38
			], [
				r,
				.6,
				.42
			], W.fabric), e.cylinder([
				t * .36,
				.61,
				-.36
			], [
				t * .36,
				.61,
				.44
			], .066, W.fabric, {
				segments: 16,
				capMat: W.fabric,
				seam: [
					0,
					-1,
					0
				]
			});
			let i = t * .33, a = t * .44, o = [
				[
					i,
					.64,
					-.46
				],
				[
					a,
					.64,
					-.46
				],
				[
					a + t * .03,
					.64,
					-.16
				],
				[
					i + t * .03,
					.64,
					-.16
				],
				[
					i,
					1.08,
					-.5
				],
				[
					a,
					1.08,
					-.5
				],
				[
					a + t * .05,
					1.02,
					-.2
				],
				[
					i + t * .05,
					1.02,
					-.2
				]
			];
			e.hexa(t < 0 ? [
				o[1],
				o[0],
				o[3],
				o[2],
				o[5],
				o[4],
				o[7],
				o[6]
			] : o, W.fabric);
		}
		e.hexa([
			[
				-.42,
				.4,
				-.44
			],
			[
				.42,
				.4,
				-.44
			],
			[
				.42,
				.4,
				-.28
			],
			[
				-.42,
				.4,
				-.28
			],
			[
				-.42,
				1.12,
				-.56
			],
			[
				.42,
				1.12,
				-.56
			],
			[
				.42,
				1.12,
				-.4
			],
			[
				-.42,
				1.12,
				-.4
			]
		], W.fabric), e.hexa([
			[
				-.3,
				.53,
				-.28
			],
			[
				.3,
				.53,
				-.28
			],
			[
				.3,
				.53,
				-.14
			],
			[
				-.3,
				.53,
				-.14
			],
			[
				-.3,
				1.02,
				-.4
			],
			[
				.3,
				1.02,
				-.4
			],
			[
				.3,
				1.02,
				-.28
			],
			[
				-.3,
				1.02,
				-.28
			]
		], W.fabric);
	});
}
function Vt(e) {
	e.with([
		.28,
		.14,
		.07
	], () => {
		e.cylinder([
			0,
			.56,
			0
		], [
			0,
			.59,
			0
		], .23, W.finish, {
			segments: 40,
			capMat: W.finish
		}), e.lathe([
			0,
			.06,
			0
		], [
			[.05, 0],
			[.035, .05],
			[.028, .2],
			[.04, .26],
			[.026, .33],
			[.03, .48],
			[.05, .5]
		], W.finish, 16);
		for (let t = 0; t < 3; t++) {
			let n = t / 3 * Math.PI * 2;
			F(e, [
				0,
				.1,
				0
			], [
				Math.cos(n) * .2,
				.01,
				Math.sin(n) * .2
			], .022, .014, 8, W.finish);
		}
	}), e.at([
		.08,
		.59,
		.06
	], .6, () => {
		e.with([
			.52,
			.18,
			.12
		], () => {
			e.lathe([
				0,
				0,
				0
			], [
				[0, 0],
				[.04, 0],
				[.042, .008],
				[.042, .095],
				[.037, .095],
				[.037, .012],
				[0, .012]
			], W.ceramic, 28), zt(e, [
				.045,
				.05,
				0
			], [
				0,
				1,
				0
			], [
				1,
				0,
				0
			], .026, -Math.PI / 2, Math.PI / 2, .006, W.ceramic, 8);
		}), e.with([
			.12,
			.06,
			.03
		], () => Rt(e, [
			0,
			.078,
			0
		], [
			0,
			1,
			0
		], [
			1,
			0,
			0
		], .037, W.ceramic, 20));
	}), e.at([
		-.09,
		.59,
		-.05
	], -.4, () => Ht(e, [
		.2,
		.15,
		.03
	], 7, !0));
}
function Ht(e, t, n, r = !1) {
	let [i, a, o] = t, s = .0025;
	if (!r) {
		e.with([
			n,
			0,
			a
		], () => {
			e.box([
				-o / 2,
				0,
				-i
			], [
				-o / 2 + s,
				a,
				0
			], W.book), e.box([
				o / 2 - s,
				0,
				-i
			], [
				o / 2,
				a,
				0
			], W.book), e.box([
				-o / 2,
				0,
				-.0025
			], [
				o / 2,
				a,
				.002
			], W.book);
		}), e.box([
			-o / 2 + s,
			.004,
			-i + .004
		], [
			o / 2 - s,
			a - .004,
			-.0025
		], W.pages);
		return;
	}
	e.with([
		n,
		0,
		0
	], () => {
		e.box([
			-i / 2,
			0,
			-a / 2
		], [
			i / 2,
			s,
			a / 2
		], W.book), e.box([
			-i / 2,
			o - s,
			-a / 2
		], [
			i / 2,
			o,
			a / 2
		], W.book), e.box([
			-i / 2 - .002,
			0,
			-a / 2
		], [
			-i / 2 + s,
			o,
			a / 2
		], W.book);
	}), e.box([
		-i / 2 + s,
		s,
		-a / 2 + .004
	], [
		i / 2 - .004,
		o - s,
		a / 2 - .004
	], W.pages);
}
function Ut(e, t, n, r, i) {
	let a = Mt(i), o = [
		.3,
		.16,
		.08
	], s = .82;
	e.with(o, () => {
		e.box([
			-t / 2,
			0,
			0
		], [
			t / 2,
			.08,
			r + .02
		], W.finish), e.box([
			-t / 2,
			.08,
			.02
		], [
			t / 2,
			.7899999999999999,
			r
		], W.finish), e.box([
			-t / 2 - .01,
			.7899999999999999,
			0
		], [
			t / 2 + .01,
			s,
			r + .04
		], W.finish);
		for (let n of [-t / 4, t / 4]) e.box([
			n - t / 4 + .05,
			.14,
			r
		], [
			n + t / 4 - .05,
			.73,
			r + .012
		], W.finish);
		for (let i of [-1, 1]) e.box([
			i * t / 2 - .02,
			s,
			0
		], [
			i * t / 2 + .02,
			n,
			r - .04
		], W.finish);
		e.box([
			-t / 2,
			n - .04,
			0
		], [
			t / 2,
			n,
			r - .02
		], W.finish);
	});
	let c = [
		s,
		1.16,
		1.5,
		1.8399999999999999
	];
	c.forEach((i, s) => {
		s > 0 && e.with(o, () => e.box([
			-t / 2 + .02,
			i - .022,
			0
		], [
			t / 2 - .02,
			i,
			r - .04
		], W.finish));
		let l = (c[s + 1] ?? n - .04) - .03, u = -t / 2 + .03 + a() * .05;
		for (; u < t / 2 - .08;) {
			let t = a();
			if (t < .06) e.with([
				.2 + .4 * a(),
				.25 + .2 * a(),
				.3 + .3 * a()
			], () => e.lathe([
				u + .05,
				i,
				r * .55
			], [
				[0, 0],
				[.035, 0],
				[.045, .04],
				[.04, .09],
				[.028, .11],
				[.03, .125],
				[0, .125]
			], W.ceramic, 20)), u += .12;
			else if (t < .14) {
				let t = i, n = 2 + Math.floor(a() * 3);
				for (let i = 0; i < n; i++) {
					let n = .025 + a() * .02;
					e.at([
						u + .1,
						t,
						r * .5
					], (a() - .5) * .2, () => Ht(e, [
						.16 + a() * .04,
						.23 + a() * .04,
						n
					], a(), !0)), t += n;
				}
				u += .25;
			} else {
				let t = .018 + a() * .028, n = Math.min(.19 + a() * .09, l - i);
				e.at([
					u + t / 2,
					i,
					r - .045 - a() * .02
				], 0, () => Ht(e, [
					.15 + a() * .05,
					n,
					t
				], a())), u += t + .001;
			}
		}
	});
}
function Wt(r) {
	let i = {
		segments: 10,
		capMat: W.iron
	};
	r.lathe([
		0,
		0,
		0
	], [
		[0, .02],
		[.1, .02],
		[.105, .012],
		[.1, 0],
		[0, 0]
	], W.iron, 24), r.lathe([
		0,
		.02,
		0
	], [
		[.03, 0],
		[.018, .03],
		[.012, .05]
	], W.iron, 12), r.cylinder([
		0,
		.05,
		0
	], [
		0,
		.74,
		0
	], .009, W.iron, i), r.lathe([
		0,
		.74,
		0
	], [
		[.016, 0],
		[.022, .012],
		[.02, .03],
		[.008, .042],
		[0, .044]
	], W.brass, 16), zt(r, [
		0,
		.66,
		0
	], [
		1,
		0,
		0
	], [
		0,
		0,
		1
	], .055, 0, Math.PI * 2, .004, W.iron, 16), [
		"poker",
		"shovel",
		"brush",
		"tongs"
	].forEach((i, a) => {
		let o = a / 4 * Math.PI * 2 + .4, c = Math.cos(o) * .055, l = Math.sin(o) * .055, u = [
			c * 1.9,
			.07,
			l * 1.9
		], d = [
			c,
			.66,
			l
		];
		if (r.lathe([
			d[0],
			d[1] - .012,
			d[2]
		], [
			[.008, 0],
			[.016, .02],
			[.012, .045],
			[.004, .06]
		], W.brass, 12), i === "tongs") {
			for (let e of [-1, 1]) F(r, d, t(u, [
				-l * e * .25,
				0,
				c * e * .25
			]), .004, .004, 6, W.iron);
			return;
		}
		F(r, d, u, .005, .005, 6, W.iron);
		let f = s(e(u, d));
		if (i === "poker") F(r, u, t(u, n(f, .05)), .005, .003, 6, W.iron), F(r, t(u, n(f, .02)), t(t(u, n(f, .03)), [
			c * .6,
			0,
			l * .6
		]), .004, .003, 6, W.iron);
		else if (i === "shovel") {
			let e = s([
				-l,
				0,
				c
			]), i = s([
				c,
				0,
				l
			]), a = t(u, n(f, .05)), o = (r, i) => t(t(a, n(e, r * .055)), n(f, i * .06));
			r.hexa([
				o(-1, -1),
				o(1, -1),
				t(o(1, -1), n(i, .004)),
				t(o(-1, -1), n(i, .004)),
				o(-1, 1),
				o(1, 1),
				t(o(1, 1), n(i, .004)),
				t(o(-1, 1), n(i, .004))
			], W.iron);
		} else r.with([
			.06,
			.05,
			.04
		], () => F(r, u, t(u, n(f, .1)), .03, .036, 12, W.fabric));
	});
}
function Gt(e, t, n) {
	e.lathe([
		0,
		0,
		0
	], [
		[0, 0],
		[.2, 0],
		[.21, .02],
		[.23, .18],
		[.245, .3],
		[.255, .315],
		[.25, .33],
		[.235, .32],
		[.225, .3],
		[.21, .18],
		[.195, .03],
		[0, .03]
	], W.wicker, 40, [.62, 1]);
	for (let t of [-1, 1]) zt(e, [
		0,
		.33,
		t * .25
	], [
		0,
		1,
		0
	], [
		1,
		0,
		0
	], .07, 0, Math.PI, .008, W.wicker, 10);
	Ft(e, -.12, .12, .12, -.185, .185, 3, t, n);
}
function Kt(e) {
	let t = [
		[-.19, .012],
		[.19, .012],
		[.19, .06],
		[.16, .07],
		[.12, .1],
		[.08, .14],
		[.04, .16],
		[0, .165],
		[-.04, .16],
		[-.08, .14],
		[-.12, .1],
		[-.16, .07],
		[-.19, .06]
	];
	e.with([
		.3,
		.1,
		.05
	], () => {
		e.extrude(t, -.05, .05, W.finish), e.box([
			-.205,
			0,
			-.06
		], [
			.205,
			.014,
			.06
		], W.finish);
	});
	for (let t of [-.17, .17]) e.lathe([
		t,
		-.012,
		0
	], [
		[.012, 0],
		[.016, .006],
		[.012, .012]
	], W.brass, 10);
	e.cylinder([
		0,
		.095,
		.05
	], [
		0,
		.095,
		.058
	], .058, W.brass, { segments: 32 }), Rt(e, [
		0,
		.095,
		.0585
	], [
		0,
		0,
		1
	], [
		1,
		0,
		0
	], .05, W.clockFace, 40);
}
function qt(e, t) {
	let n = t / .25;
	e.lathe([
		0,
		0,
		0
	], [
		[0, 0],
		[.05, 0],
		[.052, .006],
		[.04, .014],
		[.014, .03],
		[.012, .09 * n],
		[.02, .1 * n],
		[.011, .12 * n],
		[.01, .2 * n],
		[.02, .23 * n],
		[.024, .25 * n],
		[.014, .25 * n]
	], W.brass, 24), e.cylinder([
		0,
		.24 * n,
		0
	], [
		0,
		.24 * n + .2,
		0
	], .011, W.wax, {
		segments: 14,
		capMat: W.wax
	}), e.cylinder([
		0,
		.24 * n + .2,
		0
	], [
		0,
		.24 * n + .208,
		0
	], .0012, W.soot, { segments: 5 });
}
function Jt(e, t, n, r) {
	let i = .065, a = .045, o = (e, t, n, r) => [
		e - Math.sign(e) * n,
		t - Math.sign(t) * n,
		r
	], s = [
		[-t / 2, -n / 2],
		[t / 2, -n / 2],
		[t / 2, n / 2],
		[-t / 2, n / 2]
	];
	for (let t = 0; t < 4; t++) {
		let [n, r] = s[t], [c, l] = s[(t + 1) % 4], u = [
			o(n, r, 0, 0),
			o(c, l, 0, 0),
			o(c, l, i, 0),
			o(n, r, i, 0)
		], d = [
			o(n, r, .01, a * .6),
			o(c, l, .01, a * .6),
			o(c, l, .053000000000000005, a),
			o(n, r, .053000000000000005, a)
		];
		e.hexa([
			u[0],
			u[1],
			d[1],
			d[0],
			u[3],
			u[2],
			d[2],
			d[3]
		], W.gilt);
		let f = (e) => [
			o(n, r, .047, e),
			o(c, l, .047, e),
			o(c, l, .063, e),
			o(n, r, .063, e)
		], [p, m] = [f(.033), f(.052)];
		e.hexa([
			p[0],
			p[1],
			m[1],
			m[0],
			p[3],
			p[2],
			m[2],
			m[3]
		], W.gilt);
	}
	e.with([
		r,
		0,
		0
	], () => e.quad([
		-t / 2 + i - .006,
		-n / 2 + i - .006,
		.02
	], [
		t / 2 - i + .006,
		-n / 2 + i - .006,
		.02
	], [
		t / 2 - i + .006,
		n / 2 - i + .006,
		.02
	], [
		-t / 2 + i - .006,
		n / 2 - i + .006,
		.02
	], [
		0,
		0,
		1
	], W.painting, (e) => [(e[0] + t / 2 - i) / (t - 2 * i), (e[1] + n / 2 - i) / (n - 2 * i)]));
}
function Yt(e, t, n, r, i, a, o, s = .05) {
	let c = i - r;
	e.with([
		o,
		n - t,
		c
	], () => e.quad([
		t,
		a,
		r - s
	], [
		n,
		a,
		r - s
	], [
		n,
		a,
		i + s
	], [
		t,
		a,
		i + s
	], [
		0,
		1,
		0
	], W.rug, (e) => [(e[0] - t) / (n - t), (e[2] - r) / c]));
}
function Xt(r, a, o, c, l, u, d, f = {}) {
	let { plump: p = 1, tassels: m = !1, n: h = 10 } = f, g = Math.cos(l), _ = Math.sin(l), v = (e) => [
		e[0],
		e[1] * g - e[2] * _,
		e[1] * _ + e[2] * g
	], y = 2.5 + 5 * (1 - p), b = (e, t, n) => {
		let r = a / 2 * e * (1 - .08 * p * (1 - t * t)), i = o / 2 * t * (1 - .08 * p * (1 - e * e)), s = Math.max(0, 1 - Math.abs(e) ** y) ** .5 * Math.max(0, 1 - Math.abs(t) ** y) ** .5;
		return v([
			r,
			c / 2 * n * s,
			i
		]);
	}, x = .001;
	r.with([
		u,
		a,
		o
	], () => {
		for (let t of [1, -1]) for (let a = 0; a < h; a++) for (let o = 0; o < h; o++) for (let [c, l] of [
			[a, o],
			[a + 1, o],
			[a + 1, o + 1],
			[a, o],
			[a + 1, o + 1],
			[a, o + 1]
		]) {
			let a = -1 + 2 * c / h, o = -1 + 2 * l / h, u = e(b(Math.min(a + x, 1), o, t), b(Math.max(a - x, -1), o, t)), d = e(b(a, Math.min(o + x, 1), t), b(a, Math.max(o - x, -1), t));
			r.vertex(b(a, o, t), n(s(i(d, u)), t), [(a + 1) / 2, (o + 1) / 2], W.rug);
		}
	}), r.with(d, () => {
		let e = [], n = Math.max(4, h / 2);
		for (let t = 0; t < n; t++) e.push(b(-1 + 2 * t / n, -1, 1));
		for (let t = 0; t < n; t++) e.push(b(1, -1 + 2 * t / n, 1));
		for (let t = 0; t < n; t++) e.push(b(1 - 2 * t / n, 1, 1));
		for (let t = 0; t < n; t++) e.push(b(-1, 1 - 2 * t / n, 1));
		if (e.forEach((t, n) => F(r, t, e[(n + 1) % e.length], .006, .006, 5, W.fabric)), m) for (let [e, n] of [
			[-1, -1],
			[1, -1],
			[1, 1],
			[-1, 1]
		]) {
			let i = b(e, n, 1);
			F(r, i, t(i, [
				e * .04 * g,
				-.012 - .04 * _,
				n * .04 * g
			]), .008, .004, 6, W.fabric);
		}
	});
}
function Zt(t, r, a, o, c = 16, l = 18) {
	let u = (e, t) => {
		let n = Math.max(0, 1 - Math.abs(e) ** 7) ** .2;
		return [
			e * r / 2,
			Math.cos(t) * a * n,
			Math.sin(t) * a * n
		];
	}, d = .001;
	t.with([
		o,
		r,
		2 * Math.PI * a
	], () => {
		for (let r = 0; r < c; r++) for (let a = 0; a < l; a++) for (let [o, f] of [
			[r, a],
			[r + 1, a],
			[r + 1, a + 1],
			[r, a],
			[r + 1, a + 1],
			[r, a + 1]
		]) {
			let r = -1 + 2 * o / c, a = f / l * Math.PI * 2, p = u(r, a), m = [
				Math.sign(r),
				0,
				0
			];
			Math.abs(r) < 1 && (m = s(i(e(u(Math.min(r + d, 1), a), u(Math.max(r - d, -1), a)), e(u(r, a + d), u(r, a - d)))), m[1] * p[1] + m[2] * p[2] < 0 && (m = n(m, -1))), t.vertex(p, m, [(r + 1) / 2, f / l], W.rug);
		}
	});
}
function Qt(r, i) {
	let a = Mt(i);
	r.with([
		.85,
		.83,
		.78
	], () => r.lathe([
		0,
		0,
		0
	], [
		[0, 0],
		[.12, 0],
		[.15, .02],
		[.17, .2],
		[.18, .3],
		[.165, .3],
		[.155, .27],
		[0, .27]
	], W.ceramic, 32)), r.with([
		.08,
		.05,
		.03
	], () => Rt(r, [
		0,
		.27,
		0
	], [
		0,
		1,
		0
	], [
		1,
		0,
		0
	], .156, W.ceramic, 24));
	let o = [];
	for (let e = 0; e <= 6; e++) o.push([
		.02 * Math.sin(e * .9),
		.27 + e * .19,
		.015 * Math.cos(e * 1.3)
	]);
	r.with([
		.3,
		.22,
		.14
	], () => {
		for (let e = 1; e < o.length; e++) F(r, o[e - 1], o[e], .02 - e * .0015, .02 - (e + 1) * .0015, 8, W.finish);
	});
	for (let i = 0; i < 26; i++) {
		let c = i / 26, l = .62 + c * .72, u = Math.min(Math.floor((l - .27) / .19), 5), d = (l - .27) / .19 - u, f = t(o[u], n(e(o[u + 1], o[u]), d)), p = i * 2.4 + a() * .3;
		$t(r, f, s(t([
			Math.cos(p),
			0,
			Math.sin(p)
		], [
			0,
			.5 + .5 * a() + .3 * c,
			0
		])), .2 + .1 * a() * (1 - c * .5), .12 + .04 * a(), [
			.07 + .03 * a(),
			.2 + .06 * a(),
			.06
		]);
	}
}
function $t(r, a, o, c, l, u) {
	let d = i(o, [
		0,
		1,
		0
	]);
	d = Math.hypot(...d) < .001 ? [
		1,
		0,
		0
	] : s(d);
	let f = s(i(d, o)), p = [];
	for (let e = 0; e <= 8; e++) {
		let r = e / 8, i = l * Math.sin(Math.PI * Math.min(r * 1.05, 1)) ** .7 * (1 - .22 * Math.exp(-(((r - .45) / .12) ** 2))) * (.4 + .6 * r) * 1.2, s = -.35 * c * r * r, u = t(t(a, n(o, c * r)), n(f, s)), m = n(f, -.12 * i);
		p.push([
			t(t(u, n(d, -i)), m),
			u,
			t(t(u, n(d, i)), m)
		]);
	}
	r.with(u, () => {
		for (let t = 0; t < 8; t++) for (let n = 0; n < 2; n++) {
			let a = [
				p[t][n],
				p[t + 1][n],
				p[t + 1][n + 1],
				p[t][n + 1]
			], o = i(e(a[2], a[0]), e(a[3], a[1])), c = Math.hypot(...o) > 1e-12 ? s(o) : f, l = [
				[n - 1, t / 8],
				[n - 1, (t + 1) / 8],
				[n, (t + 1) / 8],
				[n, t / 8]
			];
			for (let e of [
				0,
				1,
				2,
				0,
				2,
				3
			]) r.vertex(a[e], c, l[e], W.leaf);
		}
	});
}
function en(r, a, o, c, l, u) {
	let d = i(o, [
		0,
		1,
		0
	]);
	d = Math.hypot(...d) < .001 ? [
		1,
		0,
		0
	] : s(d);
	let f = s(i(d, o)), p = [];
	for (let e = 0; e <= 8; e++) {
		let r = e / 8, i = l * (1 - r) ** .75 * (.75 + .25 * Math.sin(Math.PI * Math.min(r * 2, 1))), s = t(t(a, n(o, c * r)), n(f, -.45 * c * r * r)), u = n(f, -.5 * i);
		p.push([
			t(t(s, n(d, -i)), u),
			t(s, n(f, .15 * i)),
			t(t(s, n(d, i)), u)
		]);
	}
	r.with(u, () => {
		for (let t = 0; t < 8; t++) for (let n = 0; n < 2; n++) {
			let a = [
				p[t][n],
				p[t + 1][n],
				p[t + 1][n + 1],
				p[t][n + 1]
			], o = i(e(a[2], a[0]), e(a[3], a[1])), c = Math.hypot(...o) > 1e-12 ? s(o) : f, l = [
				[n - 1, t / 8],
				[n - 1, (t + 1) / 8],
				[n, (t + 1) / 8],
				[n, t / 8]
			];
			for (let e of [
				0,
				1,
				2,
				0,
				2,
				3
			]) r.vertex(a[e], c, l[e], W.leaf);
		}
	});
}
function tn(e, t) {
	let n = Mt(t);
	e.lathe([
		0,
		0,
		0
	], [
		[0, 0],
		[.13, 0],
		[.16, .03],
		[.2, .24],
		[.215, .27],
		[.2, .28],
		[.19, .26],
		[0, .26]
	], W.pottery, 32), e.with([
		.07,
		.05,
		.03
	], () => Rt(e, [
		0,
		.255,
		0
	], [
		0,
		1,
		0
	], [
		1,
		0,
		0
	], .19, W.ceramic, 24));
	for (let t = 0; t < 20; t++) {
		let r = t / 20, i = t * 2.4 + n() * .2, a = 1.6 - 1.2 * r, o = s([
			Math.cos(i),
			a,
			Math.sin(i)
		]);
		en(e, [
			Math.cos(i) * .03,
			.26,
			Math.sin(i) * .03
		], o, .28 + .25 * r + .05 * n(), .04 + .015 * r, [
			.2,
			.3,
			.26
		]);
	}
}
function nn(e) {
	e.with([
		.12,
		.2,
		.45
	], () => e.lathe([
		0,
		0,
		0
	], [
		[0, 0],
		[.034, 0],
		[.034, .012],
		[.03, .02],
		[.024, .07],
		[.02, .1],
		[.024, .115],
		[.018, .125],
		[0, .128]
	], W.ceramic, 18)), e.with([
		.62,
		.45,
		.32
	], () => e.ellipsoid([
		0,
		.142,
		0
	], [
		.013,
		.016,
		.013
	], W.ceramic, 8, 12)), e.with([
		.55,
		.42,
		.12
	], () => e.lathe([
		0,
		.15,
		-.004
	], [
		[.022, 0],
		[.024, .004],
		[0, .006]
	], W.ceramic, 16));
}
function rn(e, t) {
	Rt(e, [
		0,
		0,
		.012
	], [
		0,
		0,
		1
	], [
		1,
		0,
		0
	], t, W.plate, 40), e.with([
		.05,
		.11,
		.45
	], () => zt(e, [
		0,
		0,
		.01
	], [
		1,
		0,
		0
	], [
		0,
		1,
		0
	], t, 0, Math.PI * 2, .008, W.ceramic, 32));
}
function an(e, r, i, a) {
	let o = Mt(a);
	e.with([
		.5,
		.42,
		.3
	], () => F(e, r, t(r, [
		0,
		-i - .04,
		0
	]), .003, .003, 5, W.fabric));
	let c = Math.round(i * 120);
	for (let a = 0; a < c; a++) {
		let l = a / c, u = a * 2.4 + o() * .4, d = [
			Math.cos(u),
			0,
			Math.sin(u)
		], f = t(t(r, [
			0,
			-.04 - l * i,
			0
		]), n(d, .018 * (1 - .4 * l))), p = s(t(n(d, .35 + .25 * o()), [
			0,
			-1,
			0
		])), m = .09 + .05 * o(), h = t(f, n(p, m * .35));
		F(e, f, h, .011, .016 + .004 * o(), 6, W.chile), F(e, h, t(f, n(t(p, n(d, .15)), m)), .016 + .004 * o(), .002, 6, W.chile);
	}
}
function on(e) {
	e.lathe([
		0,
		0,
		0
	], [
		[0, 0],
		[.27, 0],
		[.25, .1],
		[.24, .2],
		[.26, .32],
		[.28, .36],
		[0, .36]
	], W.wicker, 36), e.with([
		.66,
		.44,
		.28
	], () => {
		e.cylinder([
			0,
			.36,
			0
		], [
			0,
			.42,
			0
		], .29, W.fabric, {
			segments: 36,
			capMat: W.fabric
		});
		let [t, n] = [-Math.PI / 2 - 1.95, -Math.PI / 2 + 1.95], r = (e) => .62 + .38 * Math.cos((e + Math.PI / 2) * .8);
		for (let i = 0; i < 24; i++) {
			let a = t + (n - t) * i / 24, o = t + (n - t) * (i + 1) / 24;
			for (let [t, n] of [[.3, -1], [.33, 1]]) {
				let s = (e, n) => [
					Math.cos(e) * t,
					n,
					Math.sin(e) * t
				], c = (e) => [
					Math.cos(e) * n,
					0,
					Math.sin(e) * n
				], l = [
					s(a, .42),
					s(o, .42),
					s(o, r(o)),
					s(a, r(a))
				], u = [
					c(a),
					c(o),
					c(o),
					c(a)
				];
				for (let t of [
					0,
					1,
					2,
					0,
					2,
					3
				]) e.vertex(l[t], u[t], [i / 24, l[t][1]], W.fabric);
			}
			let s = (e, t) => [
				Math.cos(e) * t,
				r(e),
				Math.sin(e) * t
			];
			e.quad(s(a, .3), s(o, .3), s(o, .33), s(a, .33), [
				0,
				1,
				0
			], W.fabric, (e) => [e[0], e[2]]);
		}
	});
}
function sn(e, r) {
	let i = Mt(r);
	e.lathe([
		0,
		0,
		0
	], [
		[0, 0],
		[.16, 0],
		[.18, .03],
		[.2, .22],
		[.21, .24],
		[.19, .245],
		[.185, .23],
		[0, .23]
	], W.wicker, 32), e.with([
		.33,
		.26,
		.2
	], () => {
		for (let r = 0; r < 14; r++) {
			let r = i() * Math.PI * 2, a = i() * .12, o = [
				Math.cos(r) * a,
				.03,
				Math.sin(r) * a
			], c = t(o, n(s([
				Math.cos(r) * (.15 + .3 * i()),
				1,
				Math.sin(r) * (.15 + .3 * i())
			]), .32 + .14 * i()));
			e.cylinder(o, c, .008 + .006 * i(), W.bark, {
				segments: 6,
				capMat: W.endGrain
			});
		}
	});
}
//#endregion
//#region src/render/brickroom.ts
var I = -.05, L = 2.45, cn = 1, R = -.4, ln = 3, un = [
	.6,
	.53,
	.43
], dn = [
	.8,
	.77,
	.7
], fn = (e) => [e[0], e[1]], pn = (e) => [e[2], e[1]], mn = (e) => [e[0], e[2]], hn = {
	at: [
		-1.45,
		I,
		1.97
	],
	yaw: 2.54
};
function gn(e, t, n) {
	if (_n(e, t), vn(e), yn(e, t), bn(e, t), n !== "low") {
		e.at([
			0,
			1.03,
			.08
		], 0, () => Kt(e));
		for (let t of [-.6, .6]) e.at([
			t,
			1.03,
			.1
		], 0, () => qt(e, .24));
		e.at([
			.36,
			1.03,
			.1
		], .25, () => {
			let t = 0;
			for (let [n, r, i, a] of [
				[
					.17,
					.24,
					.035,
					.12
				],
				[
					.15,
					.22,
					.028,
					.57
				],
				[
					.13,
					.19,
					.022,
					.83
				]
			]) e.at([
				0,
				t,
				0
			], (a - .5) * .3, () => Ht(e, [
				n,
				r,
				i
			], a, !0)), t += i;
		}), e.with([
			.28,
			.38,
			.34
		], () => e.lathe([
			-.35,
			1.03,
			.1
		], [
			[0, 0],
			[.04, 0],
			[.055, .05],
			[.05, .11],
			[.028, .16],
			[.026, .19],
			[.034, .2],
			[0, .2]
		], W.ceramic, 24)), e.at([
			0,
			1.2,
			.002
		], 0, () => Jt(e, .86, .62, 3)), e.seeThrough(() => e.at([
			.95,
			I,
			.28
		], -.3, () => Wt(e))), e.seeThrough(() => e.at([
			-1.28,
			I,
			.3
		], .1, () => Gt(e, ["oak", "birch"], 5)));
		for (let t of [-1, 1]) e.at([
			t * 4 / 2,
			I,
			R
		], 0, () => Ut(e, 1.9, 2.3, .34, t < 0 ? 17 : 29));
		Yt(e, -1, 1, .58, 2.35, -.046, 2), e.seeThrough(() => e.at(hn.at, hn.yaw, () => Bt(e, [
			.12,
			.2,
			.14
		]))), n === "high" && (e.seeThrough(() => e.at([
			-.72,
			I,
			2.42
		], .5, () => Vt(e))), e.seeThrough(() => e.with([
			.55,
			.36,
			.1
		], () => e.ellipsoid([
			-1.3,
			.57,
			1.78
		], [
			.15,
			.12,
			.07
		], W.fabric, 8, 14))), e.seeThrough(() => jt(e, [
			.38,
			I,
			.84
		], -2.55)), e.seeThrough(() => e.at([
			2.45,
			I,
			.55
		], 0, () => Qt(e, 9))));
	}
}
function _n(e, t) {
	let n = t.opening.halfWidth, r = t.opening.apex;
	e.quad([
		-1,
		I,
		0
	], [
		-n,
		I,
		0
	], [
		-n,
		L,
		0
	], [
		-1,
		L,
		0
	], [
		0,
		0,
		1
	], W.brick, fn), e.quad([
		n,
		I,
		0
	], [
		cn,
		I,
		0
	], [
		cn,
		L,
		0
	], [
		n,
		L,
		0
	], [
		0,
		0,
		1
	], W.brick, fn), e.quad([
		-n,
		r,
		0
	], [
		n,
		r,
		0
	], [
		n,
		L,
		0
	], [
		-n,
		L,
		0
	], [
		0,
		0,
		1
	], W.brick, fn), e.quad([
		-n,
		r,
		-.1
	], [
		n,
		r,
		-.1
	], [
		n,
		r,
		0
	], [
		-n,
		r,
		0
	], [
		0,
		-1,
		0
	], W.brick, (e) => [e[0], e[2]]);
	for (let t of [-1, 1]) {
		let n = t * cn;
		e.quad([
			n,
			I,
			0
		], [
			n,
			I,
			R
		], [
			n,
			L,
			R
		], [
			n,
			L,
			0
		], [
			t,
			0,
			0
		], W.brick, pn);
	}
	e.box([
		-.78,
		I,
		0
	], [
		.78,
		0,
		.46
	], W.hearth), e.quad([
		-3,
		I,
		R
	], [
		ln,
		I,
		R
	], [
		ln,
		I,
		5
	], [
		-3,
		I,
		5
	], [
		0,
		1,
		0
	], W.floor, mn), e.with(dn, () => e.quad([
		-3,
		L,
		5
	], [
		ln,
		L,
		5
	], [
		ln,
		L,
		R
	], [
		-3,
		L,
		R
	], [
		0,
		-1,
		0
	], W.paint, mn)), e.with(un, () => {
		for (let t of [-1, 1]) {
			let [n, r] = t < 0 ? [-3, -1] : [cn, ln];
			e.quad([
				n,
				I,
				R
			], [
				r,
				I,
				R
			], [
				r,
				L,
				R
			], [
				n,
				L,
				R
			], [
				0,
				0,
				1
			], W.paint, fn);
			let i = t * ln;
			e.quad([
				i,
				I,
				5
			], [
				i,
				I,
				R
			], [
				i,
				L,
				R
			], [
				i,
				L,
				5
			], [
				-t,
				0,
				0
			], W.paint, pn);
		}
	}), e.with(dn, () => {
		for (let t of [-1, 1]) e.box([
			t < 0 ? -3 : cn,
			I,
			R
		], [
			t < 0 ? -1 : ln,
			.11,
			-.38
		], W.finish), e.box([
			t * ln - .02,
			I,
			R
		], [
			t * ln + .02,
			.11,
			5
		], W.finish), e.box([
			t < 0 ? -3 : cn,
			2.35,
			R
		], [
			t < 0 ? -1 : ln,
			L,
			-.33
		], W.finish), e.box([
			t * ln - .07,
			2.35,
			R
		], [
			t * ln + .07,
			L,
			5
		], W.finish);
		e.box([
			-1.02,
			2.35,
			0
		], [
			1.02,
			L,
			.07
		], W.finish);
	});
}
function vn(e) {
	e.box([
		-.84,
		.985,
		-.01
	], [
		.84,
		1.03,
		.22
	], W.mantel), e.box([
		-.8,
		.95,
		-.01
	], [
		.8,
		.985,
		.17
	], W.mantel), e.box([
		-.78,
		.93,
		-.01
	], [
		.78,
		.95,
		.12
	], W.mantel);
	for (let t of [-.72, .72]) e.box([
		t - .05,
		.84,
		-.01
	], [
		t + .05,
		.95,
		.1
	], W.mantel);
}
function yn(e, t) {
	for (let n of t.lamps) {
		let [t, r, i] = n.pos;
		e.box([
			t - .028,
			r - .075,
			0
		], [
			t + .028,
			r + .035,
			.012
		], W.brass), e.cylinder([
			t,
			r - .06,
			.006
		], [
			t,
			r - .06,
			i
		], .006, W.brass, { segments: 10 }), e.cylinder([
			t,
			r - .066,
			i
		], [
			t,
			r - .018,
			i
		], .012, W.brass, {
			segments: 12,
			capMat: W.brass
		}), e.cylinder([
			t,
			r - .018,
			i
		], [
			t,
			r + .028,
			i
		], .009, W.glass, {
			segments: 12,
			capMat: W.glass
		}), e.lathe([
			t,
			r - .052,
			i
		], [
			[.068, 0],
			[.066, .02],
			[.06, .06],
			[.052, .098]
		], W.shade, 40);
	}
}
function bn(e, t) {
	t.candles.forEach(([t, n, r], i) => {
		let a = [
			.029,
			.026,
			.025
		][i] ?? .026, o = n - .004;
		e.cylinder([
			t,
			0,
			r
		], [
			t,
			o,
			r
		], a, W.wax, {
			segments: 24,
			capMat: W.wax
		}), e.cylinder([
			t,
			o - .001,
			r
		], [
			t,
			o + .006,
			r
		], .0012, W.soot, { segments: 6 }), e.flame([
			t,
			n,
			r
		], i);
	});
}
//#endregion
//#region src/render/trees.ts
var xn = [
	.28,
	.22,
	.18
];
function Sn(e, r, i, a, o, s) {
	let c = [
		(r() - .5) * .03,
		1,
		(r() - .5) * .03
	], l = (e) => t(t(i, n(c, a * e)), [
		Math.sin(e * 5 + i[0]) * .04 * e,
		0,
		Math.cos(e * 4 + i[2]) * .04 * e
	]);
	e.with(xn, () => F(e, t(i, [
		0,
		-.4,
		0
	]), l(.92), o * .045 + .05, .025, 7, W.bark));
	let u = r() < .4, d = Math.max(8, Math.round(a / .6 * s)), f = .08 + .1 * r(), p = a * (1 - f) / d;
	for (let t = 0; t < d; t++) {
		let n = f + (1 - f) * ((t + .5) / d);
		if (n < .85 && r() < .1) continue;
		let i = u ? (1 - n) ** .85 : (1 - n) ** .65 * (1 - .35 * n ** 3), a = o / 2 * i * (.75 + .5 * r());
		a < .05 || Cn(e, r, l(n), a, Math.max(u ? .55 : .35, 1.2 * p / a));
	}
	let m = t(l(1), n(u ? [
		.25,
		.45,
		.1
	] : [
		.02,
		.7,
		.01
	], a / 15));
	F(e, l(.9), m, .03, .004, 5, W.needles);
}
function Cn(r, a, o, c, l) {
	let u = 7 + Math.floor(a() * 4), d = a() * Math.PI * 2, f = [], p = [];
	for (let e = 0; e < u; e++) {
		let n = d + (e + (a() - .5) * .5) / u * Math.PI * 2, r = c * (.6 + .55 * a());
		f.push(t(o, [
			Math.cos(n) * r,
			-r * (l + .25 * a()),
			Math.sin(n) * r
		]));
		let i = n + Math.PI / u, s = r * (.35 + .2 * a());
		p.push(t(o, [
			Math.cos(i) * s,
			-s * l * .8,
			Math.sin(i) * s
		]));
	}
	let m = t(o, [
		0,
		c * .12,
		0
	]);
	for (let t = 0; t < u; t++) for (let [a, o] of [[p[(t + u - 1) % u], f[t]], [f[t], p[t]]]) {
		let t = s(i(e(a, m), e(o, m)));
		t[1] < 0 && (t = n(t, -1));
		for (let e of [
			m,
			a,
			o
		]) r.vertex(e, t, [e[0], e[2]], W.needles);
	}
}
function wn(r, i, a, o) {
	let s = t(a, [
		(i() - .5) * .4,
		o,
		(i() - .5) * .4
	]);
	F(r, t(a, [
		0,
		-.4,
		0
	]), s, .2, .03, 7, W.driftwood);
	for (let c = o * .3; c < o * .9; c += .8 + i() * 1.4) {
		let l = i() * Math.PI * 2, u = t(a, n(e(s, a), c / o));
		F(r, u, t(u, [
			Math.cos(l) * (.3 + .6 * i()),
			-.1 - .3 * i(),
			Math.sin(l) * (.3 + .6 * i())
		]), .03, .008, 5, W.driftwood);
	}
}
//#endregion
//#region src/render/campfire.ts
var Tn = 170, En = {
	bearing: -.14,
	distance: 145,
	height: 17,
	radius: 40
};
function Dn(e, t, n) {
	An(e), Mn(e), Nn(e), t.ring && Pn(e, t.ring), Fn(e, t), e.seeThrough(() => In(e)), e.seeThrough(() => Ln(e)), Rn(e, n);
}
function On(e, t, n) {
	let r = Math.min(Math.max((n - e) / (t - e), 0), 1);
	return r * r * (3 - 2 * r);
}
function kn(e, t) {
	let n = Math.atan2(e, -t);
	return Math.abs(Math.atan2(Math.sin(n - En.bearing), Math.cos(n - En.bearing)));
}
function An(e) {
	let t = [];
	for (let e = 0; e <= 14; e++) {
		let n = -.12 + e / 14 * (Math.PI / 2 + .12);
		t.push([Tn * Math.cos(n), Tn * Math.sin(n)]);
	}
	t[t.length - 1][0] = 0, e.lathe([
		0,
		0,
		0
	], t, W.sky, 64);
}
function jn(e, t) {
	let n = Math.hypot(e, t), r = On(.75, .3, kn(e, t)), i = .45 * (G(e * .22 + 5, t * .22) - .5) + .2 * (G(e * .7 + 3, t * .7 + 7) - .5), a = On(30, 90, n) * (3 + 7 * G(e * .018 + 3, t * .018 + 1)) * (1 - r), o = r * (-5 * On(16, 60, n) + 6.5 * On(70, 105, n) * (.7 + .6 * G(e * .05, t * .05 + 9)));
	return On(2.6, 7, n) * i + a + o;
}
function Mn(e) {
	let t = [
		0,
		.3,
		.6,
		.9,
		1.25,
		1.65,
		2.1,
		2.6,
		3.2,
		4,
		5,
		6.2,
		7.6,
		9.2,
		11,
		13.5,
		16.5,
		20,
		24,
		30,
		38,
		48,
		60,
		75,
		92,
		112,
		135,
		160
	], n = .01, r = (t, r) => {
		let i = t * Math.cos(r), a = t * Math.sin(r), o = jn(i, a), c = s([
			jn(i - n, a) - jn(i + n, a),
			2 * n,
			jn(i, a - n) - jn(i, a + n)
		]);
		e.vertex([
			i,
			o,
			a
		], c, [i, a], W.ground);
	};
	for (let e = 0; e + 1 < t.length; e++) for (let n = 0; n < 128; n++) {
		let i = n / 128 * Math.PI * 2, a = (n + 1) / 128 * Math.PI * 2, [o, s] = [t[e], t[e + 1]];
		r(o, i), r(s, i), r(s, a), r(o, i), r(s, a), r(o, a);
	}
}
function Nn(e) {
	let { bearing: t, distance: n, height: r, radius: i } = En, a = Math.sin(t) * n, o = -Math.cos(t) * n, c = (e, t) => {
		let n = Math.hypot(e, t) / i, r = Math.atan2(t, e), [a, o] = [Math.cos(r), Math.sin(r)], s = r + .5 * (G(a * 2.2 + n * 2.5 + 3, o * 2.2 + n * 1.7) - .5), c = 0;
		for (let [e, t, r] of [
			[
				4.5,
				1,
				7
			],
			[
				10,
				.5,
				19
			],
			[
				21,
				.25,
				31
			]
		]) {
			let i = G(Math.cos(s) * e + r + n * 1.5, Math.sin(s) * e - r + n * .8);
			c += t * (1 - Math.abs(2 * i - 1));
		}
		return c / 1.75 * (.78 + .32 * G(a * 3 + n * 4 + 9, o * 3 - n * 3));
	}, l = (e, t) => {
		let n = Math.hypot(e, t) / i, a = c(e, t), o = n * (1 + .1 * (a - .5) * Math.min(n * 1.5, 1)) * (e < 0 ? .92 : 1), s = .12, l = r * Math.exp(-(Math.sqrt(o * o + s * s) - s) / .7);
		l -= .045 * r * (1 - a) * On(.06, .25, n) * On(1.25, .55, n);
		let u = Math.hypot(e - .47 * i, (t - .045 * i) * 1.4) / (.3 * i);
		l = Math.max(l, .735 * r * (1 - u));
		let d = (.45 * (G(e * .3 + 11, t * .3) - .5) + .2 * (G(e * .9 + 3, t * .9 + 5) - .5)) * Math.min(n * 2, 1);
		return l + d - 2 - 3 * On(1.05, 1.35, n);
	}, u = .05, d = [];
	for (let e = 0; e <= 48; e++) {
		let t = 1.35 * (e / 48) ** 1.3, n = [];
		for (let e = 0; e <= 256; e++) {
			let d = e / 256 * Math.PI * 2, f = Math.cos(d) * t * i, p = Math.sin(d) * t * i, m = l(f, p), h = s([
				l(f - u, p) - l(f + u, p),
				2 * u,
				l(f, p - u) - l(f, p + u)
			]);
			n.push({
				p: [
					a + f,
					m,
					o + p
				],
				n: h,
				uv: [(m + 2) / r, c(f, p)]
			});
		}
		d.push(n);
	}
	for (let t = 0; t < 48; t++) for (let n = 0; n < 256; n++) for (let [r, i] of [
		[t, n],
		[t + 1, n],
		[t + 1, n + 1],
		[t, n],
		[t + 1, n + 1],
		[t, n + 1]
	]) {
		let t = d[r][i];
		e.vertex(t.p, t.n, t.uv, W.mountain);
	}
}
function Pn(e, t) {
	let n = Mt(23);
	Ke(t).forEach((t, r) => {
		let i = t.radius, a = t.height + .03, o = Math.atan2(t.centre[2], t.centre[0]), c = [
			Math.cos(o),
			0,
			Math.sin(o)
		], l = [
			-Math.sin(o),
			0,
			Math.cos(o)
		], u = 1.1 + .25 * n(), d = .85 + .1 * n(), f = .75 + .25 * n(), p = (e, n) => {
			let o = e / 10 * Math.PI - Math.PI / 2, p = n / 18 * Math.PI * 2, m = 1 + .3 * (G(Math.cos(p) * 1.4 + r * 7.3, Math.sin(p) * 1.4 + o * 1.2) - .5) + .12 * (G(Math.cos(p) * 3.1 + r * 3.1, Math.sin(p) * 3.1 + o * 2.7) - .5), h = Math.cos(o) * m, g = h * Math.cos(p) * i * u, _ = h * Math.sin(p) * i * d, v = (Math.sign(Math.sin(o)) * Math.abs(Math.sin(o)) ** f * .5 + .5) * a - .03, y = [
				t.centre[0] + l[0] * g + c[0] * _,
				v,
				t.centre[2] + l[2] * g + c[2] * _
			], b = Math.cos(o) * Math.cos(p) / (i * u), x = Math.cos(o) * Math.sin(p) / (i * d);
			return {
				p: y,
				nrm: s([
					l[0] * b + c[0] * x,
					Math.sin(o) / (a / 2),
					l[2] * b + c[2] * x
				])
			};
		};
		for (let t = 0; t < 10; t++) for (let n = 0; n < 18; n++) {
			let r = [
				p(t, n),
				p(t + 1, n),
				p(t + 1, n + 1),
				p(t, n + 1)
			];
			for (let t of [
				0,
				1,
				2,
				0,
				2,
				3
			]) e.vertex(r[t].p, r[t].nrm, [r[t].p[0], r[t].p[2]], W.stone);
		}
	});
}
function Fn(e, t) {
	let n = {
		segments: 28,
		capMat: W.endGrain,
		seam: [
			0,
			-1,
			0
		]
	};
	e.seeThrough(() => {
		e.cylinder([
			-.95,
			.18,
			-1.15
		], [
			.8,
			.18,
			-1.17
		], .18, W.bark, n), t.candles.forEach(([t, n, r], i) => {
			let a = n - .023;
			e.cylinder([
				t,
				a,
				r
			], [
				t,
				a + .034,
				r
			], .033, W.jar, {
				segments: 20,
				capMat: W.jar
			}), e.cylinder([
				t,
				a + .004,
				r
			], [
				t,
				n - .006,
				r
			], .02, W.wax, {
				segments: 16,
				capMat: W.wax
			}), e.cylinder([
				t,
				n - .007,
				r
			], [
				t,
				n + .004,
				r
			], .0011, W.soot, { segments: 6 }), e.flame([
				t,
				n,
				r
			], i);
		});
	}), e.seeThrough(() => e.cylinder([
		-1.42,
		.16,
		-.55
	], [
		-1.38,
		.16,
		.75
	], .16, W.bark, n));
}
function In(e) {
	let [t, n] = [-.86, -.32], r = .42;
	e.cylinder([
		t,
		-.03,
		n
	], [
		t,
		r,
		n
	], .17, W.bark, {
		segments: 28,
		capMat: W.endGrain,
		seam: [
			1,
			0,
			0
		]
	});
	let i = [
		t,
		r,
		n
	];
	e.lathe(i, [
		[0, 0],
		[.055, 0],
		[.058, .01],
		[.056, .035],
		[.036, .045],
		[.03, .05]
	], W.tin, 28), e.lathe(i, [
		[.03, .05],
		[.041, .068],
		[.046, .095],
		[.041, .122],
		[.029, .14]
	], W.glass, 28), e.lathe(i, [
		[.031, .138],
		[.05, .145],
		[.046, .152],
		[.03, .166],
		[.012, .18],
		[0, .182]
	], W.tin, 28);
	for (let r = 0; r < 4; r++) {
		let i = r / 4 * Math.PI * 2 + .4;
		e.cylinder([
			t + .052 * Math.cos(i),
			.46499999999999997,
			n + .052 * Math.sin(i)
		], [
			t + .052 * Math.cos(i),
			.565,
			n + .052 * Math.sin(i)
		], .0018, W.tin, { segments: 5 });
	}
	let a = null;
	for (let r = 0; r <= 10; r++) {
		let i = r / 10 * Math.PI, o = [
			t + .058 * Math.cos(i),
			.57 + .085 * Math.sin(i),
			n
		];
		a && e.cylinder(a, o, .0018, W.iron, { segments: 5 }), a = o;
	}
}
function Ln(e) {
	Ft(e, .88, 1.26, 0, -.75, -.3, 4, [
		"birch",
		"oak",
		"pine"
	], 19);
}
function Rn(e, t) {
	let n = Mt(5), r = {
		low: .45,
		medium: .7,
		high: 1
	}[t], i = (e, t, r) => {
		for (;;) {
			let i = n() * Math.PI * 2, a = e + n() * (t - e), o = Math.sin(i) * a, s = -Math.cos(i) * a;
			if (kn(o, s) > r) return [o, s];
		}
	}, a = (e, t, n) => .3 * Math.hypot(e, n) - t, o = {
		low: 10,
		medium: 15,
		high: 20
	}[t];
	for (let t = 0; t < o; t++) {
		let [t, o] = i(34, 52, .62), s = 3 + Math.floor(n() * 6);
		for (let i = 0; i < s; i++) {
			let s = t + (n() - .5) * 9, c = o + (n() - .5) * 9;
			if (kn(s, c) < .55) continue;
			let l = jn(s, c), u = Math.min((8 + n() * 9) * (i === 0 ? 1.15 : 1), a(s, l, c));
			u < 4 || (n() < .07 ? wn(e, n, [
				s,
				l,
				c
			], u * .8) : Sn(e, n, [
				s,
				l,
				c
			], u, u * (.2 + .08 * n()), r));
		}
	}
	let s = {
		low: 45,
		medium: 90,
		high: 130
	}[t];
	for (let t = 0; t < s; t++) {
		let [t, o] = i(60, 120, .7), s = jn(t, o) - .5, c = Math.min(14 + n() * 10, a(t, s, o));
		c >= 5 && Sn(e, n, [
			t,
			s,
			o
		], c, c * .24, r * .5);
	}
	let c = {
		low: 40,
		medium: 70,
		high: 100
	}[t];
	for (let t = 0; t < c; t++) {
		let t = En.bearing + (n() - .5) * 1.5, r = 102 + n() * 14, i = Math.sin(t) * r, a = -Math.cos(t) * r, o = 1.2 + n() * 1.4;
		Sn(e, n, [
			i,
			jn(i, a) - .1,
			a
		], o, o * .26, .2);
	}
}
//#endregion
//#region src/render/desert.ts
var zn = {
	z: -3.45,
	halfWidth: 3,
	front: 1.25,
	back: -1.3
}, Bn = [
	-2.2,
	-.733,
	.733,
	2.2
], Vn = 1.143;
function Hn(e, t, n) {
	if (Un(e, t.sky?.radius ?? 120), Kn(e, n), e.at([
		0,
		0,
		zn.z
	], 0, () => Xn(e, n)), Yt(e, .6, 1.75, -.55, .95, .006, 3, .04), n === "low") return;
	let r = [
		.04,
		.03,
		.03
	];
	e.seeThrough(() => e.at([
		1.62,
		.105,
		.12
	], 1.57, () => Zt(e, .8, .1, 4))), e.seeThrough(() => e.at([
		1.3,
		.066,
		.78
	], .35, () => Xt(e, .5, .5, .12, 0, 3, r, { tassels: !0 }))), e.seeThrough(() => e.at([
		1.12,
		.066,
		-.25
	], -.2, () => Xt(e, .46, .46, .12, 0, 4, [
		.42,
		.05,
		.04
	], { tassels: !0 }))), e.seeThrough(() => e.at([
		.98,
		.006,
		.42
	], .3, () => Qn(e))), e.seeThrough(() => $n(e, n));
}
function Un(e, t) {
	let n = [];
	for (let e = 0; e <= 14; e++) {
		let r = -.12 + e / 14 * (Math.PI / 2 + .12);
		n.push([t * Math.cos(r), t * Math.sin(r)]);
	}
	n[n.length - 1][0] = 0, e.lathe([
		0,
		0,
		0
	], n, W.sky, 64);
}
function Wn(e, t) {
	let n = Math.hypot(e, t), r = .035 * (G(e * .7 + 2, t * .7) - .5) + .02 * (G(e * 2.1, t * 2.1 + 5) - .5), i = 18 * (G(e * .018 + 3, t * .018) - .5), a = (1 - Math.abs(2 * G((e + i) * .03 + 11, (t + i * .5) * .011 + 7) - 1)) ** 1.8 * (5 + 16 * G(e * .009 + 1, t * .009 + 4));
	return r + Gn(6, 28, n) * a + Gn(55, 115, n) * 8;
}
function Gn(e, t, n) {
	let r = Math.min(Math.max((n - e) / (t - e), 0), 1);
	return r * r * (3 - 2 * r);
}
function Kn(e, t) {
	let n = [
		0,
		.3,
		.6,
		1,
		1.5,
		2.1,
		2.8,
		3.6,
		4.5,
		5.5,
		6.7,
		8,
		9.5,
		11.2,
		13,
		15,
		17.5,
		20,
		23,
		26.5,
		30,
		34,
		39,
		45,
		52,
		60,
		69,
		79,
		90,
		102,
		116
	], r = t === "low" ? 96 : 160, i = .02, a = (t, n) => {
		let r = t * Math.cos(n), a = t * Math.sin(n), o = Wn(r, a), c = s([
			Wn(r - i, a) - Wn(r + i, a),
			2 * i,
			Wn(r, a - i) - Wn(r, a + i)
		]);
		e.vertex([
			r,
			o,
			a
		], c, [r, a], W.sand);
	};
	for (let e = 0; e + 1 < n.length; e++) for (let t = 0; t < r; t++) {
		let i = t / r * Math.PI * 2, o = (t + 1) / r * Math.PI * 2, [s, c] = [n[e], n[e + 1]];
		a(s, i), a(c, i), a(c, o), a(s, i), a(c, o), a(s, o);
	}
}
var qn = 2.05, Jn = 1.6, Yn = 1.25;
function z(e, t) {
	let { front: n, back: r } = zn, i = t > 0 ? t / n : t / r, a = qn + ((t > 0 ? Jn : Yn) - qn) * i - .05 * Math.sin(Math.PI * i), o = Bn[1] - Bn[0], s = Math.min(Math.max((e - Bn[0]) / o, 0), Bn.length - 1), c = s - Math.floor(s), l = (.05 + .06 * (1 - i)) * 4 * c * (1 - c), u = 0;
	for (let r of Bn) u = Math.max(u, .06 * Math.exp(-((e - r) ** 2 + t ** 2) / .05), .03 * Math.exp(-((e - r) ** 2 + (t - n) ** 2) / .03));
	let d = Math.max(0, Math.abs(e) - Bn[Bn.length - 1]);
	return a - l + u - .45 * d * d;
}
function Xn(t, n) {
	let { halfWidth: r, front: a, back: o } = zn, c = n === "low" ? 48 : 72, l = n === "low" ? 16 : 24, u = (e, t) => [
		e,
		z(e, t),
		t
	], d = .01, f = (e, t) => s([
		z(e - d, t) - z(e + d, t),
		2 * d,
		z(e, t - d) - z(e, t + d)
	]);
	t.seeThrough(() => {
		for (let e = 0; e < l; e++) for (let n = 0; n < c; n++) {
			let i = -r + 2 * r * n / c, s = -r + 2 * r * (n + 1) / c, d = o + (a - o) * e / l, p = o + (a - o) * (e + 1) / l;
			for (let [e, n] of [
				[i, d],
				[s, d],
				[s, p],
				[i, d],
				[s, p],
				[i, p]
			]) t.vertex(u(e, n), f(e, n), [e, n - o], W.tent);
		}
		t.with([
			3,
			.2,
			2 * r
		], () => {
			for (let e = 0; e < c; e++) {
				let n = -r + 2 * r * e / c, i = -r + 2 * r * (e + 1) / c, o = z(n, a), s = z(i, a), l = [
					[[
						n,
						o - .2,
						a + .004
					], [1, (n + r) / (2 * r)]],
					[[
						i,
						s - .2,
						a + .004
					], [1, (i + r) / (2 * r)]],
					[[
						i,
						s,
						a + .004
					], [0, (i + r) / (2 * r)]],
					[[
						n,
						o,
						a + .004
					], [0, (n + r) / (2 * r)]]
				];
				for (let e of [
					0,
					1,
					2,
					0,
					2,
					3
				]) t.vertex(l[e][0], [
					0,
					0,
					1
				], l[e][1], W.rug);
			}
		});
	});
	let p = (e, t) => (.025 + .05 * (1 - t)) * (Math.sin(e * 9.3) + .45 * Math.sin(e * 23.1 + 1.7)), m = (n, r, a) => {
		for (let o = 0; o + 1 < n.length; o++) for (let c = 0; c < 6; c++) {
			let l = [
				[o, c],
				[o + 1, c],
				[o + 1, c + 1],
				[o, c],
				[o + 1, c + 1],
				[o, c + 1]
			].map(([e, t]) => {
				let i = n[e], o = t / 6;
				return {
					p: r(i, a(i) * o, o),
					uv: [i, a(i) * o]
				};
			});
			for (let n = 0; n < 6; n += 3) {
				let r = s(i(e(l[n + 1].p, l[n].p), e(l[n + 2].p, l[n].p)));
				for (let { p: e, uv: i } of l.slice(n, n + 3)) t.vertex(e, r, i, W.tent);
			}
		}
	}, h = Array.from({ length: c + 1 }, (e, t) => -r + 2 * r * t / c);
	t.seeThrough(() => m(h, (e, t, n) => [
		e,
		t,
		o - .06 - .05 * (1 - n) + p(e, n)
	], (e) => z(e, o)));
	for (let e of [-1, 1]) {
		let n = Array.from({ length: 13 }, (e, t) => o + (.4 - o) * t / 12);
		t.seeThrough(() => m(n, (t, n, i) => [
			e * (r + .06 + .05 * (1 - i) + p(t + e, i)),
			n,
			t
		], (t) => z(e * r, t)));
	}
	let g = [
		.3,
		.2,
		.12
	];
	t.seeThrough(() => t.with(g, () => {
		for (let e of Bn) F(t, [
			e,
			0,
			0
		], [
			e,
			z(e, 0) + .01,
			0
		], .035, .028, 8, W.finish), F(t, [
			e,
			0,
			a - .02
		], [
			e,
			z(e, a - .02) + .01,
			a - .02
		], .03, .025, 8, W.finish);
	}));
	let _ = -.733, v = z(_, a - .05) - .03;
	if (t.seeThrough(() => {
		t.cylinder([
			_,
			v,
			a - .05
		], [
			_,
			1.358,
			a - .05
		], .002, W.iron, { segments: 4 }), Zn(t, [
			_,
			Vn,
			a - .05
		]);
	}), Yt(t, -2.8, 2.8, o + .1, a - .15, .006, 3, 0), n === "low") return;
	t.seeThrough(() => t.with([
		.55,
		.47,
		.35
	], () => {
		for (let e of Bn) {
			let n = Math.abs(e) > 1 ? [[
				a,
				a + .9,
				1.3
			], [
				o,
				o - 1.3,
				1.08
			]] : [[
				o,
				o - 1.3,
				1.08
			]];
			for (let [r, i, a] of n) {
				let n = u(e, r), o = [
					e * a,
					.05,
					i
				];
				F(t, n, o, .006, .006, 5, W.fabric), t.with(g, () => F(t, [
					o[0],
					-.1,
					o[2]
				], [
					o[0],
					.09,
					o[2]
				], .018, .012, 6, W.finish));
			}
		}
	}));
	let y = [
		.42,
		.05,
		.04
	], b = [
		.04,
		.03,
		.03
	], x = n === "high" ? 10 : 7;
	for (let [e, n] of [[-2.75, -.85], [-.75, 1.35]]) {
		let r = (e + n) / 2, i = n - e;
		t.seeThrough(() => {
			t.at([
				r,
				.06,
				o + .42
			], 0, () => Xt(t, i, .62, .11, 0, 4, b, {
				plump: .15,
				n: x
			}));
			let a = Math.round(i / .62);
			for (let n = 0; n < a; n++) {
				let r = e + i * (n + .5) / a;
				t.at([
					r,
					.36,
					o + .2
				], .04 * Math.sin(n * 2.3), () => Xt(t, .5, .46, .15, 1.2, n % 2 ? 3 : 4, n % 2 ? b : y, {
					n: x,
					tassels: !0
				}));
			}
			for (let [r, i] of [[e + .1, 1], [n - .1, -1]]) t.at([
				r,
				.2,
				o + .52
			], i * 1.57, () => Zt(t, .55, .1, 4));
		});
	}
	n === "high" && t.seeThrough(() => t.with([
		3,
		1.6,
		1.9
	], () => {
		let e = 1.47;
		t.quad([
			e,
			.01,
			o + .05
		], [
			e,
			.01,
			.25
		], [
			e,
			z(e, .25) - .02,
			.25
		], [
			e,
			z(e, o + .05) - .02,
			o + .05
		], [
			-1,
			0,
			0
		], W.rug, (e) => [(e[2] - o) / 1.6, e[1] / 1.9]);
	}));
}
function Zn(e, n) {
	e.lathe(n, [
		[0, 0],
		[.05, 0],
		[.053, .01],
		[.05, .032],
		[.032, .042],
		[.028, .046]
	], W.tin, 24), e.lathe(n, [
		[.028, .046],
		[.038, .062],
		[.042, .088],
		[.038, .112],
		[.027, .128]
	], W.glass, 24), e.lathe(n, [
		[.029, .126],
		[.046, .133],
		[.042, .14],
		[.027, .152],
		[.01, .165],
		[0, .167]
	], W.tin, 24), zt(e, t(n, [
		0,
		.16,
		0
	]), [
		1,
		0,
		0
	], [
		0,
		1,
		0
	], .052, 0, Math.PI, .002, W.iron, 10);
}
function Qn(e) {
	e.lathe([
		0,
		0,
		0
	], [
		[0, 0],
		[.19, 0],
		[.2, .008],
		[.205, .016],
		[.198, .017],
		[.19, .008],
		[0, .008]
	], W.brass, 40);
	for (let [t, n] of [
		[-.08, .07],
		[.02, .1],
		[.1, .03]
	]) e.lathe([
		t,
		.008,
		n
	], [
		[0, 0],
		[.022, 0],
		[.025, .02],
		[.021, .045],
		[.026, .075],
		[.024, .076],
		[.019, .046],
		[.02, .012],
		[0, .012]
	], W.teaGlass, 16);
	let n = [
		-.06,
		.008,
		-.07
	];
	e.with([
		.6,
		.6,
		.58
	], () => {
		e.lathe(n, [
			[0, 0],
			[.035, 0],
			[.04, .008],
			[.058, .04],
			[.055, .075],
			[.035, .1],
			[.03, .11],
			[.036, .113],
			[.03, .14],
			[.012, .165],
			[.004, .18],
			[0, .182]
		], W.ceramic, 28);
		let r = t(n, [
			.045,
			.03,
			0
		]);
		for (let i = 1; i <= 6; i++) {
			let a = i / 6, o = t(n, [
				.045 + .075 * a,
				.03 + .1 * a * a,
				0
			]);
			F(e, r, o, .011 - .006 * a + .001, .011 - .006 * a, 8, W.ceramic), r = o;
		}
		zt(e, t(n, [
			-.052,
			.06,
			0
		]), [
			0,
			1,
			0
		], [
			-1,
			0,
			0
		], .035, -1.2, 1.2, .005, W.ceramic, 8);
	});
}
function $n(e, r) {
	let i = Mt(77), a = r === "high" ? 18 : 12;
	for (let r = 0; r < a; r++) {
		let r = i() * Math.PI * 2, a = [
			-1.25 + (i() - .5) * .4,
			.02 + i() * .12,
			.25 + (i() - .5) * .4
		], o = s([
			Math.cos(r),
			(i() - .3) * .25,
			Math.sin(r)
		]);
		Lt(e, i, t(a, n(o, -.3)), o, .55 + i() * .45, .012 + i() * .012);
	}
}
function er(e, t, n) {
	e.at(t, n, () => {
		e.lathe([
			0,
			0,
			0
		], [
			[0, 0],
			[.055, 0],
			[.062, .008],
			[.07, .04],
			[.066, .075],
			[.048, .1],
			[.036, .112],
			[.036, .118]
		], W.kettle, 28), e.lathe([
			0,
			.116,
			0
		], [
			[.04, 0],
			[.036, .012],
			[.024, .024],
			[.008, .03],
			[.009, .036],
			[.004, .042],
			[0, .043]
		], W.kettle, 24);
		let t = [
			0,
			.03,
			.06
		];
		for (let n = 1; n <= 7; n++) {
			let r = n / 7, i = [
				0,
				.03 + .1 * r + .02 * r * r,
				.06 + .07 * r
			];
			F(e, t, i, .013 - .006 * r + .001, .013 - .006 * r, 8, W.kettle), t = i;
		}
		zt(e, [
			0,
			.12,
			0
		], [
			1,
			0,
			0
		], [
			0,
			1,
			0
		], .062, .25, Math.PI - .25, .0035, W.iron, 12);
	});
}
//#endregion
//#region src/render/hacienda.ts
var B = -.21, tr = .105, nr = .8, V = -.3, rr = .9, ir = 1.02, H = .42, U = 2.6, ar = .46, or = {
	halfWidth: 1.05,
	depth: .5
}, sr = 40, cr = 3.2, lr = {
	x: -2,
	halfWidth: .2,
	sill: .95,
	spring: 1.35,
	depth: .18
}, ur = {
	at: [
		1.575,
		B,
		2.156
	],
	yaw: -2.534
}, dr = (e) => [e[0], e[1]], fr = (e) => [e[2], e[1]];
function pr(e, t, n) {
	if (mr(e), hr(e), gr(e, t), _r(e), vr(e), e.seeThrough(() => yr(e)), e.seeThrough(() => br(e)), xr(e, t), Sr(e, t), Cr(e), n !== "low") {
		e.at([
			lr.x - .09,
			lr.sill,
			V - lr.depth * .55
		], 0, () => nn(e));
		for (let [t, n, r] of [
			[
				1.35,
				1.55,
				.15
			],
			[
				1.8,
				1.42,
				.11
			],
			[
				2.25,
				1.55,
				.15
			]
		]) e.at([
			t,
			n,
			V
		], 0, () => rn(e, r));
		an(e, [
			2.7,
			2.43,
			.85
		], .85, 3), an(e, [
			2.95,
			2.43,
			.85
		], .7, 8), e.seeThrough(() => e.at([
			-1.28,
			B,
			.32
		], 0, () => sn(e, 4))), e.seeThrough(() => e.at(ur.at, ur.yaw, () => on(e))), n === "high" && (e.seeThrough(() => e.at([
			-2.6,
			B,
			.4
		], 0, () => tn(e, 12))), e.seeThrough(() => e.at([
			2.75,
			B,
			.35
		], 0, () => tn(e, 31))));
	}
}
function mr(e) {
	e.quad([
		-3.2,
		B,
		V
	], [
		cr,
		B,
		V
	], [
		cr,
		B,
		6
	], [
		-3.2,
		B,
		6
	], [
		0,
		1,
		0
	], W.floor, (e) => [e[0], e[2]]);
	let t = lr;
	for (let [n, r] of [[-3.2, -.8], [nr, cr]]) {
		if (e.quad([
			n,
			B,
			V
		], [
			r,
			B,
			V
		], [
			r,
			H,
			V
		], [
			n,
			H,
			V
		], [
			0,
			0,
			1
		], W.dado, dr), n > t.x || r < t.x) {
			e.quad([
				n,
				H,
				V
			], [
				r,
				H,
				V
			], [
				r,
				U,
				V
			], [
				n,
				U,
				V
			], [
				0,
				0,
				1
			], W.plaster, dr);
			continue;
		}
		let [i, a, o] = [
			t.x - t.halfWidth,
			t.x + t.halfWidth,
			t.spring + t.halfWidth
		];
		e.quad([
			n,
			H,
			V
		], [
			i,
			H,
			V
		], [
			i,
			U,
			V
		], [
			n,
			U,
			V
		], [
			0,
			0,
			1
		], W.plaster, dr), e.quad([
			a,
			H,
			V
		], [
			r,
			H,
			V
		], [
			r,
			U,
			V
		], [
			a,
			U,
			V
		], [
			0,
			0,
			1
		], W.plaster, dr), e.quad([
			i,
			H,
			V
		], [
			a,
			H,
			V
		], [
			a,
			t.sill,
			V
		], [
			i,
			t.sill,
			V
		], [
			0,
			0,
			1
		], W.plaster, dr), e.quad([
			i,
			o,
			V
		], [
			a,
			o,
			V
		], [
			a,
			U,
			V
		], [
			i,
			U,
			V
		], [
			0,
			0,
			1
		], W.plaster, dr);
		let s = (e) => {
			let n = Math.PI * (1 - e / 16);
			return [
				t.x + t.halfWidth * Math.cos(n),
				t.spring + t.halfWidth * Math.sin(n),
				V
			];
		};
		for (let t = 0; t < 16; t++) {
			let n = t < 8 ? [
				i,
				o,
				V
			] : [
				a,
				o,
				V
			];
			for (let r of [
				n,
				s(t + 1),
				s(t)
			]) e.vertex(r, [
				0,
				0,
				1
			], [r[0], r[1]], W.plaster);
		}
	}
	for (let t of [-1, 1]) {
		let n = t * cr;
		e.quad([
			n,
			B,
			6
		], [
			n,
			B,
			V
		], [
			n,
			H,
			V
		], [
			n,
			H,
			6
		], [
			-t,
			0,
			0
		], W.dado, fr), e.quad([
			n,
			H,
			6
		], [
			n,
			H,
			V
		], [
			n,
			U,
			V
		], [
			n,
			U,
			6
		], [
			-t,
			0,
			0
		], W.plaster, fr);
	}
	e.quad([
		-3.2,
		U,
		V
	], [
		cr,
		U,
		V
	], [
		cr,
		U,
		6
	], [
		-3.2,
		U,
		6
	], [
		0,
		-1,
		0
	], W.plaster, (e) => [e[0], e[2]]);
	for (let t of [
		.15,
		.85,
		1.55,
		2.25,
		2.95
	]) e.box([
		-3.2,
		2.43,
		t - .08
	], [
		cr,
		U,
		t + .08
	], W.beam);
}
function hr(e) {
	let t = lr, [n, r, i] = [
		t.x - t.halfWidth,
		t.x + t.halfWidth,
		V - t.depth
	];
	e.quad([
		n,
		t.sill,
		V
	], [
		r,
		t.sill,
		V
	], [
		r,
		t.sill,
		i
	], [
		n,
		t.sill,
		i
	], [
		0,
		1,
		0
	], W.plaster, (e) => [e[0], e[2]]), e.quad([
		n,
		t.sill,
		i
	], [
		r,
		t.sill,
		i
	], [
		r,
		t.spring,
		i
	], [
		n,
		t.spring,
		i
	], [
		0,
		0,
		1
	], W.plaster, dr), e.quad([
		n,
		t.sill,
		V
	], [
		n,
		t.sill,
		i
	], [
		n,
		t.spring,
		i
	], [
		n,
		t.spring,
		V
	], [
		1,
		0,
		0
	], W.plaster, fr), e.quad([
		r,
		t.sill,
		i
	], [
		r,
		t.sill,
		V
	], [
		r,
		t.spring,
		V
	], [
		r,
		t.spring,
		i
	], [
		-1,
		0,
		0
	], W.plaster, fr);
	for (let n = 0; n < 16; n++) {
		let r = Math.PI * (1 - n / 16), a = Math.PI * (1 - (n + 1) / 16), o = (e, n) => [
			t.x + t.halfWidth * Math.cos(e),
			t.spring + t.halfWidth * Math.sin(e),
			n
		], s = (e) => [
			-Math.cos(e),
			-Math.sin(e),
			0
		], c = [
			o(r, V),
			o(a, V),
			o(a, i),
			o(r, i)
		], l = [
			s(r),
			s(a),
			s(a),
			s(r)
		];
		for (let t of [
			0,
			1,
			2,
			0,
			2,
			3
		]) e.vertex(c[t], l[t], [c[t][0], c[t][2]], W.plaster);
		for (let n of [
			[
				t.x,
				t.spring,
				i
			],
			o(r, i),
			o(a, i)
		]) e.vertex(n, [
			0,
			0,
			1
		], [n[0], n[1]], W.plaster);
	}
}
function gr(r, o) {
	let c = o.opening, l = c.halfWidth, u = c.apex - c.spring;
	for (let e of [-1, 1]) {
		let t = e * nr, n = [
			e,
			0,
			0
		];
		r.quad([
			t,
			B,
			0
		], [
			t,
			B,
			V
		], [
			t,
			H,
			V
		], [
			t,
			H,
			0
		], n, W.dado, fr), r.quad([
			t,
			H,
			0
		], [
			t,
			H,
			V
		], [
			t,
			ir,
			V
		], [
			t,
			ir,
			0
		], n, W.plaster, fr);
	}
	let d = [[
		-l,
		0,
		0
	]], f = [[
		-l - tr,
		0,
		0
	]], p = [0], m = c.spring, h = null;
	for (let r = 0; r <= sr; r++) {
		let i = Math.PI * (1 - r / sr), o = [
			l * Math.cos(i),
			c.spring + u * Math.sin(i),
			0
		], s = [
			(l + tr) * Math.cos(i),
			c.spring + (u + tr) * Math.sin(i),
			0
		], g = n(t(o, s), .5);
		h && (m += a(e(g, h))), h = g, d.push(o), f.push(s), p.push(m);
	}
	d.push([
		l,
		0,
		0
	]), f.push([
		l + tr,
		0,
		0
	]), p.push(m + c.spring);
	for (let e = 0; e + 1 < d.length; e++) {
		let t = [
			[p[e], 0],
			[p[e], tr],
			[p[e + 1], tr],
			[p[e + 1], 0]
		], n = [
			d[e],
			f[e],
			f[e + 1],
			d[e + 1]
		];
		for (let e of [
			0,
			1,
			2,
			0,
			2,
			3
		]) r.vertex(n[e], [
			0,
			0,
			1
		], t[e], W.talavera);
	}
	let g = l + tr;
	r.quad([
		-.8,
		0,
		0
	], [
		-g,
		0,
		0
	], [
		-g,
		rr,
		0
	], [
		-.8,
		rr,
		0
	], [
		0,
		0,
		1
	], W.plaster, dr), r.quad([
		g,
		0,
		0
	], [
		nr,
		0,
		0
	], [
		nr,
		rr,
		0
	], [
		g,
		rr,
		0
	], [
		0,
		0,
		1
	], W.plaster, dr);
	for (let e = 1; e + 2 < f.length; e++) {
		let [t, n] = [f[e], f[e + 1]];
		r.quad(t, n, [
			n[0],
			rr,
			0
		], [
			t[0],
			rr,
			0
		], [
			0,
			0,
			1
		], W.plaster, dr);
	}
	let _ = .1, v = 0;
	for (let t = 1; t + 2 < d.length; t++) {
		let [n, i] = [d[t], d[t + 1]], o = a(e(i, n)), c = Math.PI * (1 - (t - .5) / sr), f = s([
			-Math.cos(c) / l,
			-Math.sin(c) / Math.max(u, .001),
			0
		]), p = [
			n,
			i,
			[
				i[0],
				i[1],
				-.1
			],
			[
				n[0],
				n[1],
				-.1
			]
		], m = [
			[v, 0],
			[v + o, 0],
			[v + o, _],
			[v, _]
		];
		for (let e of [
			0,
			1,
			2,
			0,
			2,
			3
		]) r.vertex(p[e], f, m[e], W.talavera);
		v += o;
	}
	let y = [
		[
			-.8,
			ir,
			0
		],
		[
			nr,
			ir,
			0
		],
		[
			ar,
			U,
			-.1
		],
		[
			-.46,
			U,
			-.1
		]
	];
	r.quad(y[0], y[1], y[2], y[3], s(i(e(y[1], y[0]), e(y[3], y[0]))), W.plaster, dr);
	for (let t of [-1, 1]) {
		let a = [
			t * nr,
			ir,
			0
		], o = [
			t * ar,
			U,
			-.1
		], c = s(i(e(o, a), [
			0,
			0,
			-1
		]));
		c[0] * t < 0 && (c = n(c, -1)), r.quad(a, o, [
			o[0],
			U,
			V
		], [
			a[0],
			ir,
			V
		], c, W.plaster, fr);
	}
}
function _r(e) {
	let { halfWidth: t, depth: n } = or;
	e.quad([
		-t,
		0,
		0
	], [
		t,
		0,
		0
	], [
		t,
		0,
		n
	], [
		-t,
		0,
		n
	], [
		0,
		1,
		0
	], W.terracotta, (e) => [e[0] * 1.5, e[2] * 1.5]), e.quad([
		-t,
		B,
		n
	], [
		t,
		B,
		n
	], [
		t,
		0,
		n
	], [
		-t,
		0,
		n
	], [
		0,
		0,
		1
	], W.talavera, (e) => [e[0] + t, e[1] - B]);
	for (let r of [-1, 1]) {
		let i = r * t;
		e.quad([
			i,
			B,
			0
		], [
			i,
			B,
			n
		], [
			i,
			0,
			n
		], [
			i,
			0,
			0
		], [
			r,
			0,
			0
		], W.talavera, (e) => [e[2], e[1] - B]);
	}
	e.cylinder([
		-t - .012,
		-.006,
		n + .004
	], [
		t + .012,
		-.006,
		n + .004
	], .012, W.terracotta, {
		segments: 12,
		capMat: W.terracotta
	});
}
function vr(e) {
	e.box([
		-.96,
		rr,
		-.02
	], [
		.96,
		ir,
		.16
	], W.beam);
	for (let t of [-1, 1]) {
		let [n, r] = t < 0 ? [-.86, -.66] : [.66, .86];
		e.box([
			n,
			.8,
			-.01
		], [
			r,
			rr,
			.13
		], W.beam), e.box([
			n + .03,
			.73,
			-.01
		], [
			r - .03,
			.8,
			.09
		], W.beam);
	}
}
function yr(e) {
	Ft(e, .57, .88, 0, .05, .43, 4, ["encina", "olivo"], 11);
}
function br(e) {
	let t = [
		[0, 0],
		[.06, .002],
		[.1, .02],
		[.135, .07],
		[.148, .13],
		[.14, .19],
		[.115, .245],
		[.08, .285],
		[.062, .305],
		[.06, .33],
		[.068, .345],
		[.074, .352],
		[.07, .356],
		[.058, .35]
	];
	for (let [n, r, i] of [[
		-.8,
		.25,
		1
	], [
		-.6,
		.37,
		.55
	]]) e.lathe([
		n,
		0,
		r
	], t.map(([e, t]) => [e * i, t * i]), W.pottery, 40), e.lathe([
		n,
		.33 * i,
		r
	], [[0, 0], [.059 * i, 0]], W.soot, 24);
}
function xr(e, t) {
	t.candles.forEach(([t, n, r], i) => {
		let a = n - .004, o = n > lr.sill ? lr.sill : 0;
		e.lathe([
			t,
			o,
			r
		], [
			[0, 0],
			[.042, 0],
			[.05, .004],
			[.053, .016],
			[.048, .017],
			[.042, .009],
			[0, .009]
		], W.pottery, 28), e.cylinder([
			t,
			o + .009,
			r
		], [
			t,
			a,
			r
		], .021, W.wax, {
			segments: 20,
			capMat: W.wax
		}), e.cylinder([
			t,
			a - .001,
			r
		], [
			t,
			a + .006,
			r
		], .0012, W.soot, { segments: 6 }), e.flame([
			t,
			n,
			r
		], i);
	});
}
function Sr(e, t) {
	let n = {
		segments: 8,
		capMat: W.iron
	};
	for (let r of t.lamps) {
		let [t, i, a] = r.pos, o = .034, s = i - .058, c = i + .052;
		e.cylinder([
			t,
			c + .075,
			.004
		], [
			t,
			c + .075,
			a + .012
		], .0045, W.iron, n), e.cylinder([
			t,
			c - .02,
			.004
		], [
			t,
			c + .07,
			a - .03
		], .0035, W.iron, n), e.box([
			t - .018,
			c - .035,
			0
		], [
			t + .018,
			c + .095,
			.005
		], W.iron), e.cylinder([
			t,
			c + .075,
			a
		], [
			t,
			c + .04,
			a
		], .0025, W.iron, { segments: 6 });
		for (let [n, r] of [
			[-1, -1],
			[1, -1],
			[1, 1],
			[-1, 1]
		]) e.cylinder([
			t + n * o,
			s,
			a + r * o
		], [
			t + n * o,
			c,
			a + r * o
		], .003, W.iron, { segments: 6 });
		let l = .032, u = (t, n, r) => e.quad(t, n, [
			n[0],
			c,
			n[2]
		], [
			t[0],
			c,
			t[2]
		], r, W.glass, (e) => [e[0] + e[2], e[1]]);
		u([
			t - l,
			s,
			a + l
		], [
			t + l,
			s,
			a + l
		], [
			0,
			0,
			1
		]), u([
			t + l,
			s,
			a - l
		], [
			t - l,
			s,
			a - l
		], [
			0,
			0,
			-1
		]), u([
			t + l,
			s,
			a + l
		], [
			t + l,
			s,
			a - l
		], [
			1,
			0,
			0
		]), u([
			t - l,
			s,
			a - l
		], [
			t - l,
			s,
			a + l
		], [
			-1,
			0,
			0
		]), e.box([
			t - o - .004,
			s - .012,
			a - o - .004
		], [
			t + o + .004,
			s,
			a + o + .004
		], W.iron), e.lathe([
			t,
			c,
			a
		], [
			[o * 1.5, 0],
			[o * 1.2, .012],
			[.006, .045],
			[0, .05]
		], W.iron, 4), e.lathe([
			t,
			s - .012,
			a
		], [[.008, 0], [.003, -.02]], W.iron, 8), e.cylinder([
			t,
			s,
			a
		], [
			t,
			i - .012,
			a
		], .009, W.wax, {
			segments: 10,
			capMat: W.wax
		});
	}
}
function Cr(e) {
	Yt(e, -.9, .9, .62, 2.62, -.206, 1);
}
//#endregion
//#region src/render/geometry.ts
var W = {
	firebrick: 0,
	brick: 1,
	hearth: 2,
	iron: 3,
	embers: 5,
	floor: 6,
	mantel: 7,
	soot: 8,
	brass: 9,
	plaster: 10,
	dado: 11,
	adobe: 12,
	talavera: 13,
	terracotta: 14,
	beam: 15,
	pottery: 16,
	bark: 17,
	endGrain: 18,
	wax: 19,
	flame: 20,
	rug: 21,
	sky: 22,
	ground: 23,
	stone: 24,
	shade: 26,
	glass: 27,
	firelighter: 28,
	match: 29,
	matchHead: 30,
	jar: 31,
	tin: 32,
	glow: 33,
	critter: 34,
	splitWood: 35,
	driftwood: 36,
	wicker: 37,
	fabric: 38,
	book: 39,
	painting: 40,
	gilt: 41,
	clockFace: 42,
	paint: 43,
	finish: 44,
	fur: 45,
	leaf: 46,
	ceramic: 47,
	pages: 48,
	plate: 49,
	chile: 50,
	needles: 51,
	sand: 52,
	tent: 53,
	kettle: 54,
	teaGlass: 55,
	mountain: 56,
	hair: 57
}, wr = .08, Tr = /* @__PURE__ */ new Set([
	W.embers,
	W.wax,
	W.flame,
	W.shade,
	W.glass,
	W.jar,
	W.clockFace,
	W.fur
]);
function Er(e) {
	let t = e.length / 36, n = new Float32Array(e.length), r = 0, i = 0;
	for (let a of [!1, !0]) {
		for (let i = 0; i < t; i++) Tr.has(Math.round(e[i * 36 + 8]) % 128) === a && (n.set(e.subarray(i * 36, (i + 1) * 36), r), r += 36);
		a || (i = r / 12);
	}
	return {
		vertices: n,
		still: i
	};
}
var Dr = class t {
	cells = /* @__PURE__ */ new Map();
	count = 0;
	static key(e, t, n) {
		let r = Math.floor(e / wr) + 1024, i = Math.floor(t / wr) + 1024, a = Math.floor(n / wr) + 1024;
		return (r * 2048 + i) * 2048 + a;
	}
	between(n, r, i, a) {
		let o = e(r, n), s = Math.hypot(o[0], o[1], o[2]), c = wr * .5;
		for (let e = 0; e * c < s - i; e++) {
			let r = e * c / s, i = this.cells.get(t.key(n[0] + o[0] * r, n[1] + o[1] * r, n[2] + o[2] * r));
			i && a.add(i);
		}
	}
	add(n, r) {
		for (let i = 0; i + 8 < r.length; i += 9) {
			let a = [
				r[i],
				r[i + 1],
				r[i + 2]
			], o = e([
				r[i + 3],
				r[i + 4],
				r[i + 5]
			], a), s = e([
				r[i + 6],
				r[i + 7],
				r[i + 8]
			], a), c = Math.max(Math.hypot(...o), Math.hypot(...s), Math.hypot(o[0] - s[0], o[1] - s[1], o[2] - s[2])), l = Math.max(1, Math.ceil(c / (wr * .5)));
			for (let e = 0; e <= l; e++) for (let r = 0; e + r <= l; r++) {
				let i = e / l, c = r / l;
				this.cells.set(t.key(a[0] + o[0] * i + s[0] * c, a[1] + o[1] * i + s[1] * c, a[2] + o[2] * i + s[2] * c), n);
			}
		}
	}
}, Or = class {
	v = [];
	extra = [
		0,
		0,
		0
	];
	place = null;
	clearings = new Dr();
	clear = 0;
	corners = [];
	vertex(e, t, n, r) {
		let i = this.extra, a = this.place;
		a && (e = [
			a.o[0] + a.c * e[0] + a.s * e[2],
			a.o[1] + e[1],
			a.o[2] - a.s * e[0] + a.c * e[2]
		], t = [
			a.c * t[0] + a.s * t[2],
			t[1],
			-a.s * t[0] + a.c * t[2]
		]), this.v.push(e[0], e[1], e[2], t[0], t[1], t[2], n[0], n[1], r + 128 * this.clear, i[0], i[1], i[2]), this.clear && this.corners.push(e[0], e[1], e[2]);
	}
	seeThrough(e) {
		if (this.clear || this.clearings.count >= 31) {
			e();
			return;
		}
		this.clear = ++this.clearings.count, this.corners = [], e(), this.clearings.add(this.clear, this.corners), this.clear = 0, this.corners = [];
	}
	with(e, t) {
		let n = this.extra;
		this.extra = e, t(), this.extra = n;
	}
	at(e, t, n) {
		let r = this.place, i = r ? [
			r.o[0] + r.c * e[0] + r.s * e[2],
			r.o[1] + e[1],
			r.o[2] - r.s * e[0] + r.c * e[2]
		] : e, a = (r ? Math.atan2(r.s, r.c) : 0) + t;
		this.place = {
			o: i,
			c: Math.cos(a),
			s: Math.sin(a)
		}, n(), this.place = r;
	}
	hexa(t, n) {
		for (let [r, a, o, c] of [
			[
				0,
				1,
				2,
				3
			],
			[
				4,
				7,
				6,
				5
			],
			[
				3,
				2,
				6,
				7
			],
			[
				1,
				0,
				4,
				5
			],
			[
				2,
				1,
				5,
				6
			],
			[
				0,
				3,
				7,
				4
			]
		]) {
			let l = s(i(e(t[o], t[r]), e(t[c], t[a]))), u = s(e(t[a], t[r])), d = i(l, u);
			this.quad(t[r], t[a], t[o], t[c], l, n, (e) => [e[0] * u[0] + e[1] * u[1] + e[2] * u[2], e[0] * d[0] + e[1] * d[1] + e[2] * d[2]]);
		}
	}
	ellipsoid(e, n, r, i = 10, a = 18) {
		let o = (r, o) => {
			let c = r / i * Math.PI - Math.PI / 2, l = o / a * Math.PI * 2, u = [
				Math.cos(c) * Math.cos(l),
				Math.sin(c),
				Math.cos(c) * Math.sin(l)
			];
			return [t(e, [
				u[0] * n[0],
				u[1] * n[1],
				u[2] * n[2]
			]), s([
				u[0] / n[0],
				u[1] / n[1],
				u[2] / n[2]
			])];
		};
		for (let e = 0; e < i; e++) for (let t = 0; t < a; t++) {
			let n = [
				[e, t],
				[e + 1, t],
				[e + 1, t + 1],
				[e, t],
				[e + 1, t + 1],
				[e, t + 1]
			];
			for (let [e, t] of n) {
				let [n, s] = o(e, t);
				this.vertex(n, s, [t / a, e / i], r);
			}
		}
	}
	extrude(e, t, n, r, i = r) {
		let a = 0, o = 0;
		for (let [t, n] of e) a += t / e.length, o += n / e.length;
		let c = e.length;
		for (let i = 0; i < c; i++) {
			let [s, l] = e[i], [u, d] = e[(i + 1) % c];
			this.vertex([
				a,
				o,
				n
			], [
				0,
				0,
				1
			], [a, o], r), this.vertex([
				s,
				l,
				n
			], [
				0,
				0,
				1
			], [s, l], r), this.vertex([
				u,
				d,
				n
			], [
				0,
				0,
				1
			], [u, d], r), this.vertex([
				a,
				o,
				t
			], [
				0,
				0,
				-1
			], [a, o], r), this.vertex([
				u,
				d,
				t
			], [
				0,
				0,
				-1
			], [u, d], r), this.vertex([
				s,
				l,
				t
			], [
				0,
				0,
				-1
			], [s, l], r);
		}
		let l = 0;
		for (let r = 0; r < c; r++) {
			let [a, o] = e[r], [u, d] = e[(r + 1) % c], f = Math.hypot(u - a, d - o), p = s([
				d - o,
				-(u - a),
				0
			]);
			this.quad([
				a,
				o,
				n
			], [
				a,
				o,
				t
			], [
				u,
				d,
				t
			], [
				u,
				d,
				n
			], p, i, (e) => [l + Math.hypot(e[0] - a, e[1] - o), e[2]]), l += f;
		}
	}
	quad(e, t, n, r, i, a, o) {
		for (let s of [
			e,
			t,
			n,
			e,
			n,
			r
		]) this.vertex(s, i, o(s), a);
	}
	box(e, t, n) {
		let [r, i, a] = e, [o, s, c] = t, l = (e) => [e[0], e[1]], u = (e) => [e[0], e[2]], d = (e) => [e[2], e[1]];
		this.quad([
			r,
			i,
			c
		], [
			o,
			i,
			c
		], [
			o,
			s,
			c
		], [
			r,
			s,
			c
		], [
			0,
			0,
			1
		], n, l), this.quad([
			o,
			i,
			a
		], [
			r,
			i,
			a
		], [
			r,
			s,
			a
		], [
			o,
			s,
			a
		], [
			0,
			0,
			-1
		], n, l), this.quad([
			r,
			s,
			c
		], [
			o,
			s,
			c
		], [
			o,
			s,
			a
		], [
			r,
			s,
			a
		], [
			0,
			1,
			0
		], n, u), this.quad([
			r,
			i,
			a
		], [
			o,
			i,
			a
		], [
			o,
			i,
			c
		], [
			r,
			i,
			c
		], [
			0,
			-1,
			0
		], n, u), this.quad([
			o,
			i,
			c
		], [
			o,
			i,
			a
		], [
			o,
			s,
			a
		], [
			o,
			s,
			c
		], [
			1,
			0,
			0
		], n, d), this.quad([
			r,
			i,
			a
		], [
			r,
			i,
			c
		], [
			r,
			s,
			c
		], [
			r,
			s,
			a
		], [
			-1,
			0,
			0
		], n, d);
	}
	boxUV(e, t, n, r) {
		let i = this.v.length;
		this.box(e, t, n);
		for (let e = i; e < this.v.length; e += 12) this.v[e + 6] = r[0], this.v[e + 7] = r[1];
	}
	cylinder(r, a, o, c, l = {}) {
		let { segments: u = 24, rings: d = 1, seam: f = [
			0,
			0,
			-1
		], capMat: p } = l, m = e(a, r), h = Math.hypot(...m), g = n(m, 1 / h), _ = e(f, n(g, f[0] * g[0] + f[1] * g[1] + f[2] * g[2]));
		Math.hypot(..._) < 1e-4 && (_ = Math.abs(g[1]) < .9 ? i(g, [
			0,
			1,
			0
		]) : i(g, [
			1,
			0,
			0
		])), _ = s(_);
		let v = i(g, _), y = l.uv ?? ((e, t) => [e * h, t * o]), b = (e, i) => {
			let a = t(n(_, Math.cos(i)), n(v, Math.sin(i)));
			return t(t(r, n(g, e * h)), n(a, o));
		}, x = (e) => t(n(_, Math.cos(e)), n(v, Math.sin(e)));
		for (let e = 0; e < d; e++) {
			let t = e / d, n = (e + 1) / d;
			for (let e = 0; e < u; e++) {
				let r = e / u * Math.PI * 2, i = (e + 1) / u * Math.PI * 2, a = [
					[t, r],
					[n, r],
					[n, i],
					[t, r],
					[n, i],
					[t, i]
				];
				for (let [e, t] of a) this.vertex(b(e, t), x(t), y(e, t), c);
			}
		}
		if (p !== void 0) {
			let e = p === W.endGrain, i = this.extra;
			e && (this.extra = [
				o,
				i[1] || .55,
				i[2]
			]);
			for (let [i, a] of [[0, n(g, -1)], [1, g]]) {
				let s = t(r, n(g, i * h));
				for (let t = 0; t < u; t++) {
					let n = t / u * Math.PI * 2, r = (t + 1) / u * Math.PI * 2, c = b(i, n), d = b(i, r), f = l.uv ? y(i, 0) : void 0;
					this.vertex(s, a, f ?? (e ? [0, (n + r) / 2] : [0, o]), p), this.vertex(c, a, f ?? (e ? [o, n] : [o, o]), p), this.vertex(d, a, f ?? (e ? [o, r] : [o, o]), p);
				}
			}
			this.extra = i;
		}
	}
	lathe(e, t, n, r = 32, i = [1, 1]) {
		let a = t.map((e, n) => {
			let [r, i] = t[Math.max(n - 1, 0)], [a, o] = t[Math.min(n + 1, t.length - 1)], c = s([
				o - i,
				-(a - r),
				0
			]);
			return [c[0], c[1]];
		}), [o, c] = i, l = (n, r) => [
			e[0] + t[n][0] * Math.cos(r) * o,
			e[1] + t[n][1],
			e[2] + t[n][0] * Math.sin(r) * c
		], u = (e, t) => s([
			a[e][0] * Math.cos(t) / o,
			a[e][1],
			a[e][0] * Math.sin(t) / c
		]);
		for (let e = 0; e + 1 < t.length; e++) for (let i = 0; i < r; i++) {
			let a = i / r * Math.PI * 2, o = (i + 1) / r * Math.PI * 2, s = [
				[e, a],
				[e + 1, a],
				[e + 1, o],
				[e, a],
				[e + 1, o],
				[e, o]
			];
			for (let [e, r] of s) this.vertex(l(e, r), u(e, r), [r / (Math.PI * 2), t[e][1]], n);
		}
	}
	flame(e, t = 0) {
		for (let n = 0; n < 8; n++) {
			let r = n / 8, i = (n + 1) / 8;
			for (let [n, a] of [[-1, 0], [0, 1]]) {
				let o = [
					[n, r],
					[a, r],
					[a, i],
					[n, r],
					[a, i],
					[n, i]
				];
				for (let n of o) this.vertex(e, [
					t,
					0,
					1
				], n, W.flame);
			}
		}
	}
	glowDot(e, t, n, r) {
		for (let i of [
			[-1, -1],
			[1, -1],
			[1, 1],
			[-1, -1],
			[1, 1],
			[-1, 1]
		]) this.vertex(e, [
			n,
			t,
			r
		], i, W.glow);
	}
	wings(e, r, a, o, c) {
		let l = i(r, [
			0,
			1,
			0
		]);
		l = Math.hypot(...l) < .001 ? [
			1,
			0,
			0
		] : s(l);
		let u = i(l, r), d = t(e, n(r, a * .14)), f = t(e, n(r, -a * .12)), p = o * .9;
		for (let o of [-1, 1]) {
			let m = t(n(l, o * Math.cos(p)), n(u, Math.sin(p))), h = t(e, n(m, a / 2)), g = t(t(e, n(m, a * .3)), n(r, -a * .2)), _ = s(i(m, r)), v = [+!!c, 0];
			for (let e of [
				d,
				h,
				f,
				f,
				h,
				g
			]) this.vertex(e, _, v, W.critter);
		}
	}
	heightField(e, t, n, r, i, a, o, c) {
		let l = .002, u = (e, t) => {
			let n = o(e, t), r = s([
				o(e - l, t) - o(e + l, t),
				2 * l,
				o(e, t - l) - o(e, t + l)
			]);
			this.vertex([
				e,
				n,
				t
			], r, [e, t], c);
		};
		for (let o = 0; o < a; o++) for (let s = 0; s < i; s++) {
			let c = e + (t - e) * s / i, l = e + (t - e) * (s + 1) / i, d = n + (r - n) * o / a, f = n + (r - n) * (o + 1) / a;
			u(c, d), u(l, d), u(l, f), u(c, d), u(l, f), u(c, f);
		}
	}
	build() {
		return new Float32Array(this.v);
	}
};
function kr(e, t) {
	let n = Math.sin(e * 127.1 + t * 311.7) * 43758.5453;
	return n - Math.floor(n);
}
function G(e, t) {
	let n = Math.floor(e), r = Math.floor(t), i = e - n, a = t - r, o = i * i * (3 - 2 * i), s = a * a * (3 - 2 * a), c = kr(n, r), l = kr(n + 1, r), u = kr(n, r + 1), d = kr(n + 1, r + 1);
	return c + (l - c) * o + (u - c) * s + (c - l - u + d) * o * s;
}
function Ar(e, t) {
	let n = .028, r = Math.floor(e / n), i = Math.floor(t / n), a = 0;
	for (let o = -1; o <= 1; o++) for (let s = -1; s <= 1; s++) {
		let c = (r + s + kr(r + s, i + o)) * n, l = (i + o + kr(i + o + 17.3, r + s + 31.1)) * n, u = n * (.5 + .4 * kr(r + s + 5.7, i + o + 9.1)), d = Math.hypot(e - c, t - l) / u;
		d < 1 && (a = Math.max(a, u * .75 * Math.sqrt(1 - d * d)));
	}
	return a;
}
function jr(e, t, n = !1) {
	let r = new Or();
	if (e.key === "desert") Hn(r, e, t);
	else if (e.key === "campfire") Dn(r, e, t);
	else {
		let n = e.key === "hacienda";
		n ? Nr(r) : Pr(r, W.firebrick), n ? pr(r, e, t) : gn(r, e, t), e.support === "andirons" ? Lr(r) : Ir(r);
	}
	return Rr(r, e.bed), n && e.kettle && (e.kettle.trivet && Mr(r, e.kettle.at), er(r, e.kettle.at, e.kettle.yaw)), {
		vertices: r.build(),
		clearings: r.clearings
	};
}
function Mr(e, t) {
	let [n, r, i] = t;
	zt(e, [
		n,
		r - .004,
		i
	], [
		1,
		0,
		0
	], [
		0,
		0,
		1
	], .066, 0, Math.PI * 2, .004, W.iron, 24);
	for (let t = 0; t < 3; t++) {
		let a = t / 3 * Math.PI * 2 + .4;
		F(e, [
			n + Math.cos(a) * .066,
			r - .004,
			i + Math.sin(a) * .066
		], [
			n + Math.cos(a) * .08,
			0,
			i + Math.sin(a) * .08
		], .0045, .004, 6, W.iron);
	}
}
function Nr(r) {
	let { frontHalfWidth: i, backHalfWidth: o, depth: c, height: l } = w, u = .1, d = .05, f = [
		-o,
		0,
		-c
	], p = s([
		o - i,
		0,
		c
	]), m = Math.acos(p[0]), h = u / Math.tan(m / 2), g = t(f, n(s(t(p, [
		1,
		0,
		0
	])), u / Math.sin(m / 2))), _ = t(f, n(p, h)), v = Math.atan2(_[2] - g[2], _[0] - g[0]), y = [], b = (r, i, a) => {
		for (let o = 0; o < a; o++) y.push(t(r, n(e(i, r), o / a)));
	};
	b([
		-i,
		0,
		0
	], _, 6);
	for (let e = 0; e < 8; e++) {
		let t = v + (Math.PI - m) * e / 8;
		y.push([
			g[0] + u * Math.cos(t),
			0,
			g[2] + u * Math.sin(t)
		]);
	}
	b([
		f[0] + h,
		0,
		-c
	], [
		0,
		0,
		-c
	], 3);
	let x = [...y, ...y.map(([e, , t]) => [
		-e,
		0,
		t
	]).reverse()];
	x.splice(y.length, 0, [
		0,
		0,
		-c
	]);
	let S = x.length, C = x.map((t, n) => {
		let r = e(x[Math.min(n + 1, S - 1)], x[Math.max(n - 1, 0)]);
		return s([
			-r[2],
			0,
			r[0]
		]);
	}), T = [0];
	for (let t = 1; t < S; t++) T.push(T[t - 1] + a(e(x[t], x[t - 1])));
	let E = [];
	for (let e = 0; e <= 4; e++) {
		let t = e / 4 * (Math.PI / 2);
		E.push({
			up: d - d * Math.cos(t),
			inset: d - d * Math.sin(t),
			nUp: Math.cos(t),
			nIn: Math.sin(t)
		});
	}
	for (let e of [
		.15,
		.3,
		.45,
		.6,
		.72,
		l
	]) E.push({
		up: e,
		inset: 0,
		nUp: 0,
		nIn: 1
	});
	let D = (e, r) => {
		let i = E[r], a = t(x[e], n(C[e], i.inset));
		return [
			[
				a[0],
				i.up,
				Math.min(a[2], 0)
			],
			s(t(n(C[e], i.nIn), [
				0,
				i.nUp,
				0
			])),
			[T[e], i.up]
		];
	};
	for (let e = 0; e + 1 < E.length; e++) for (let t = 0; t + 1 < S; t++) for (let [n, i] of [
		[t, e],
		[t + 1, e],
		[t + 1, e + 1],
		[t, e],
		[t + 1, e + 1],
		[t, e + 1]
	]) {
		let [e, t, a] = D(n, i);
		r.vertex(e, t, a, W.adobe);
	}
	let O = [
		0,
		0,
		-c / 2
	], k = x.map((e, t) => D(t, 0)[0]);
	k.push([
		k[S - 1][0],
		0,
		0
	], [
		k[0][0],
		0,
		0
	]);
	for (let e = 0; e < k.length; e++) for (let t of [
		O,
		k[(e + 1) % k.length],
		k[e]
	]) r.vertex(t, [
		0,
		1,
		0
	], [t[0], t[2]], W.adobe);
	r.quad([
		-i,
		l,
		0
	], [
		-o,
		l,
		-c
	], [
		o,
		l,
		-c
	], [
		i,
		l,
		0
	], [
		0,
		-1,
		0
	], W.soot, (e) => [e[0], e[2]]);
}
function Pr(e, t) {
	let { frontHalfWidth: n, backHalfWidth: r, depth: i, height: a } = w;
	e.quad([
		-n,
		0,
		0
	], [
		n,
		0,
		0
	], [
		r,
		0,
		-i
	], [
		-r,
		0,
		-i
	], [
		0,
		1,
		0
	], t, (e) => [e[0], e[2]]), e.quad([
		-r,
		0,
		-i
	], [
		r,
		0,
		-i
	], [
		r,
		a,
		-i
	], [
		-r,
		a,
		-i
	], [
		0,
		0,
		1
	], t, (e) => [e[0], e[1]]);
	let o = Math.hypot(n - r, i), c = s([
		i,
		0,
		n - r
	]);
	e.quad([
		-n,
		0,
		0
	], [
		-r,
		0,
		-i
	], [
		-r,
		a,
		-i
	], [
		-n,
		a,
		0
	], c, t, (e) => [Math.hypot(e[0] + n, e[2]) - o, e[1]]), e.quad([
		r,
		0,
		-i
	], [
		n,
		0,
		0
	], [
		n,
		a,
		0
	], [
		r,
		a,
		-i
	], [
		-c[0],
		0,
		c[2]
	], t, (e) => [Math.hypot(e[0] - n, e[2]), e[1]]), e.quad([
		-n,
		a,
		0
	], [
		-r,
		a,
		-i
	], [
		r,
		a,
		-i
	], [
		n,
		a,
		0
	], [
		0,
		-1,
		0
	], W.soot, (e) => [e[0], e[2]]);
}
var Fr = {
	segments: 10,
	capMat: W.iron
};
function Ir(e) {
	let t = Ge;
	for (let n = 0; n < t.count; n++) {
		let r = t.first + n * t.spacing;
		e.cylinder([
			r,
			t.y,
			-.33
		], [
			r,
			t.y,
			-.09
		], t.radius, W.iron, Fr);
	}
	for (let [t, n] of M()) {
		let r = [
			t[0],
			t[1] - .002,
			t[2] + Math.sign(t[2] - n[2]) * .006
		];
		e.cylinder(r, t, .007, W.iron, { segments: 10 }), e.cylinder(t, n, .007, W.iron, Fr);
	}
	for (let t of [-.31, -.11]) {
		e.cylinder([
			-.24,
			.022,
			t
		], [
			.24,
			.022,
			t
		], .008, W.iron, Fr);
		for (let n of [-.22, .22]) e.cylinder([
			n,
			0,
			t
		], [
			n,
			.03,
			t
		], .008, W.iron, { segments: 10 });
	}
}
function Lr(e) {
	let t = We, n = (e, t = 10) => Array.from({ length: t + 1 }, (n, r) => {
		let i = r / t * Math.PI;
		return [e * Math.sin(i), e - e * Math.cos(i)];
	});
	for (let r of t.x) {
		e.cylinder([
			r,
			t.barY,
			t.back
		], [
			r,
			t.barY,
			t.postZ
		], t.barRadius, W.iron, Fr), e.cylinder([
			r,
			0,
			t.back + .012
		], [
			r,
			t.barY,
			t.back + .012
		], .007, W.iron, Fr), e.cylinder([
			r,
			.03,
			t.postZ
		], [
			r,
			t.postTop,
			t.postZ
		], t.postRadius, W.iron, Fr);
		for (let n of [-1, 1]) e.cylinder([
			r + n * .06,
			.004,
			t.postZ + .02
		], [
			r,
			.045,
			t.postZ
		], .009, W.iron, Fr);
		for (let n of [.11, .2]) e.lathe([
			r,
			n,
			t.postZ
		], [
			[.013, 0],
			[.019, .004],
			[.019, .01],
			[.013, .014]
		], W.iron, 14);
		e.lathe([
			r,
			t.postTop - .004,
			t.postZ
		], n(.024), W.brass, 18);
	}
}
function Rr(e, t) {
	let n = t.round ? 0 : .03, r = (t.minX + t.maxX) / 2, i = (t.minZ + t.maxZ) / 2, a = Math.min(t.maxX - t.minX, t.maxZ - t.minZ) / 2;
	e.heightField(t.minX - n, t.maxX + n, t.minZ - n, t.maxZ + n, 150, t.round ? 150 : 90, (e, o) => {
		let s;
		if (t.round) s = Math.min(1, Math.max(0, (a - Math.hypot(e - r, o - i)) / .08));
		else {
			let r = Math.min(e - (t.minX - n), t.maxX + n - e), i = Math.min(o - (t.minZ - n), t.maxZ + n - o);
			s = Math.min(1, Math.max(0, Math.min(r, i) / .06));
		}
		let c = A * .35 * (.6 + .8 * G(e * 30, o * 30));
		return .0015 + s * (c + Ar(e, o) * (.4 + .6 * s));
	}, W.embers);
}
function zr() {
	let e = [], t = (t, n, r, i) => e.push(...t, ...n, ...r, ...t, ...r, ...i);
	for (let e = 0; e < 64; e++) for (let n = 0; n < 48; n++) {
		let r = e / 64, i = (e + 1) / 64, a = n / 48, o = (n + 1) / 48;
		t([
			r,
			a,
			0,
			1
		], [
			i,
			a,
			0,
			1
		], [
			i,
			o,
			0,
			1
		], [
			r,
			o,
			0,
			1
		]);
	}
	for (let e of [1, 2]) for (let n = 0; n < 6; n++) {
		let r = n / 6, i = (n + 1) / 6;
		for (let n = 0; n < 48; n++) {
			let a = n / 48, o = (n + 1) / 48;
			t([
				0,
				a,
				e,
				r
			], [
				0,
				a,
				e,
				i
			], [
				0,
				o,
				e,
				i
			], [
				0,
				o,
				e,
				r
			]);
		}
	}
	return new Float32Array(e);
}
//#endregion
//#region src/sim/shaders/log_physics.wgsl?raw
var Br = "struct LogStep {\ndt: f32,\nroomTemp: f32,\nwallTemp: f32,\nskyTemp: f32,\nbedTop: f32,\nflameGain: f32,\nradBlocks: u32,\nenclosure: u32,\nbedRect: vec4<f32>,\nfirebox: vec4<f32>,\nopening: vec4<f32>,\nsimOrigin: vec3<f32>,\nsimH: f32,\nsimDims: vec3<f32>,\ncooling: f32,\n};\nconst SIGMA: f32 = 5.670e-8;\nconst LATENT: f32 = 2.26e6;\nconst WATER_CP: f32 = 4186.0;\nconst PYRO_A: f32 = 2.0e8;\nconst PYRO_E_R: f32 = 15035.0;\nconst PYRO_HEAT: f32 = 2.0e5;\nconst CHAR_A: f32 = 3.0e3;\nconst CHAR_E_R: f32 = 10000.0;\nconst CHAR_DIFF: f32 = 0.002;\nconst CHAR_HEAT: f32 = 1.2e7;\nconst CO_PER_CHAR: f32 = 1.17;\nconst ASH_FRACTION: f32 = 0.03;\nconst GRAIN: f32 = 2.0;\nconst WOODGAS_HEAT: f32 = 1.5e7;\nconst FLAME_FEEDBACK: f32 = 0.33;\nconst FLAME_FEEDBACK_MAX: f32 = 40000.0;\nconst FLAME_TEMP: f32 = 1350.0;\nconst SMALL_FLAME: f32 = 0.6;\nconst FLAME_FLUX_MAX: f32 = 120000.0;\nconst ASH_SLOWS: f32 = 0.55;\nconst ASH_COOLS: f32 = 0.18;\nfn heatCapacity(st: vec4<f32>) -> f32 {\nlet cw = clamp(1100.0 + 3.0 * (st.x - 273.0), 1100.0, 2500.0);\nlet cc = clamp(700.0 + 0.9 * (st.x - 273.0), 700.0, 1800.0);\nreturn st.z * cw + st.w * cc + st.y * WATER_CP + 30.0;\n}\nfn conductivity(st: vec4<f32>, L: LogGPU) -> f32 {\nlet wf = st.z / L.wood.x;\nlet cf = st.w / (L.wood.y * L.wood.x) * CHAR_SHRINK;\nlet kw = 0.14 + 0.0005 * st.y;\nlet kc = 0.08 + 5.0e-11 * st.x * st.x * st.x;\nreturn (wf * kw + cf * kc) / max(wf + cf, 1e-4);\n}", Vr = "@group(0) @binding(0) var<uniform> LP: LogStep;\n@group(0) @binding(1) var<storage, read> logs: array<LogGPU>;\n@group(0) @binding(2) var<storage, read> state: array<vec4<f32>>;\n@group(0) @binding(3) var<storage, read> prod: array<vec4<f32>>;\n@group(0) @binding(4) var gas: texture_3d<f32>;\n@group(0) @binding(5) var gasVel: texture_3d<f32>;\n@group(0) @binding(6) var linSamp: sampler;\n@group(0) @binding(7) var<storage, read> rad: array<vec4<f32>>;\n@group(0) @binding(8) var geoOut: texture_storage_2d_array<rgba16float, write>;\n@group(0) @binding(9) var fluxOut: texture_storage_2d_array<rgba16float, write>;\n@group(0) @binding(10) var<storage, read_write> surf: array<vec4<f32>>;\n@group(0) @binding(11) var bedMap: texture_2d<f32>;\nfn voxelAt(log: u32, k: u32, i: vec2<i32>) -> vec4<f32> {\nif (any(i < vec2<i32>(0)) || any(i >= vec2<i32>(i32(LOG_NX)))) { return vec4<f32>(0.0); }\nreturn state[voxelIndex(log, u32(i.x), u32(i.y), k)];\n}\nfn prodAt(log: u32, k: u32, i: vec2<i32>) -> vec4<f32> {\nif (any(i < vec2<i32>(0)) || any(i >= vec2<i32>(i32(LOG_NX)))) { return vec4<f32>(0.0); }\nreturn prod[voxelIndex(log, u32(i.x), u32(i.y), k)];\n}\nfn footprint(p: vec2<f32>, L: LogGPU) -> vec4<f32> {\nlet g = (p + L.e1.w) / voxelSize(L) - 0.5;\nreturn vec4<f32>(floor(g), g - floor(g));\n}\nfn sliceFill(log: u32, k: u32, p: vec2<f32>, L: LogGPU) -> f32 {\nlet fp = footprint(p, L);\nlet i0 = vec2<i32>(fp.xy);\nlet f00 = voxelFill(voxelAt(log, k, i0), L);\nlet f10 = voxelFill(voxelAt(log, k, i0 + vec2<i32>(1, 0)), L);\nlet f01 = voxelFill(voxelAt(log, k, i0 + vec2<i32>(0, 1)), L);\nlet f11 = voxelFill(voxelAt(log, k, i0 + vec2<i32>(1, 1)), L);\nreturn mix(mix(f00, f10, fp.z), mix(f01, f11, fp.z), fp.w);\n}\nfn sliceState(log: u32, k: u32, p: vec2<f32>, L: LogGPU) -> vec4<f32> {\nlet fp = footprint(p, L);\nlet i0 = vec2<i32>(fp.xy);\nvar acc = vec4<f32>(0.0);\nvar wsum = 0.0;\nfor (var j = 0; j < 2; j++) {\nfor (var i = 0; i < 2; i++) {\nlet st = voxelAt(log, k, i0 + vec2<i32>(i, j));\nlet w = mix(1.0 - fp.z, fp.z, f32(i)) * mix(1.0 - fp.w, fp.w, f32(j)) * clamp(voxelFill(st, L) - 0.02, 0.0, 1.0);\nacc += st * w;\nwsum += w;\n}\n}\nreturn acc / max(wsum, 1e-6);\n}\nfn sliceProd(log: u32, k: u32, p: vec2<f32>, L: LogGPU) -> vec4<f32> {\nlet fp = footprint(p, L);\nlet i0 = vec2<i32>(fp.xy);\nlet p00 = prodAt(log, k, i0);\nlet p10 = prodAt(log, k, i0 + vec2<i32>(1, 0));\nlet p01 = prodAt(log, k, i0 + vec2<i32>(0, 1));\nlet p11 = prodAt(log, k, i0 + vec2<i32>(1, 1));\nreturn mix(mix(p00, p10, fp.z), mix(p01, p11, fp.z), fp.w);\n}\nfn nearestVoxel(p: vec2<f32>, L: LogGPU) -> vec2<i32> {\nreturn clamp(vec2<i32>(floor((p + L.e1.w) / voxelSize(L))), vec2<i32>(0), vec2<i32>(i32(LOG_NX) - 1));\n}\nfn logSurfaceTemp(m: u32, M: LogGPU, p: vec3<f32>) -> f32 {\nlet loc = logLocal(M, p);\nlet k = u32(clamp(loc.s / M.axis.w * f32(LOG_NS), 0.0, f32(LOG_NS) - 1.0));\nlet dir = vec2<f32>(cos(loc.theta), sin(loc.theta));\nlet st = voxelAt(m, k, nearestVoxel(dir * max(loc.r - voxelSize(M), 0.0), M));\nreturn select(LP.wallTemp, st.x, voxelFill(st, M) > 0.05);\n}\nfn capsuleHit(ro: vec3<f32>, rd: vec3<f32>, pa: vec3<f32>, pb: vec3<f32>, r: f32) -> f32 {\nlet ba = pb - pa;\nlet oa = ro - pa;\nlet baba = dot(ba, ba);\nlet bard = dot(ba, rd);\nlet baoa = dot(ba, oa);\nlet rdoa = dot(rd, oa);\nlet oaoa = dot(oa, oa);\nlet a = baba - bard * bard;\nvar b = baba * rdoa - baoa * bard;\nvar c = baba * oaoa - baoa * baoa - r * r * baba;\nvar h = b * b - a * c;\nif (h >= 0.0) {\nlet t = (-b - sqrt(h)) / a;\nlet y = baoa + t * bard;\nif (y > 0.0 && y < baba) { return t; }\nlet oc = select(ro - pb, oa, y <= 0.0);\nb = dot(rd, oc);\nc = dot(oc, oc) - r * r;\nh = b * b - c;\nif (h > 0.0) { return -b - sqrt(h); }\n}\nreturn -1.0;\n}\nfn bedTempAt(p: vec3<f32>) -> f32 {\nlet uv = vec2<f32>((p.x - LP.bedRect.x) / (LP.bedRect.y - LP.bedRect.x), (p.z - LP.bedRect.z) / (LP.bedRect.w - LP.bedRect.z));\nlet bed = textureSampleLevel(bedMap, linSamp, uv, 0.0);\nreturn bed.x * (1.0 - ASH_COOLS * bed.w);\n}\nfn seenTemp(o: vec3<f32>, d: vec3<f32>, own: u32) -> f32 {\nvar best = 1e6;\nvar temp = LP.wallTemp;\nlet fw = LP.firebox.x;\nlet bw = LP.firebox.y;\nlet depth = LP.firebox.z;\nlet height = LP.firebox.w;\nif (d.y < -1e-4) {\nlet tb = (LP.bedTop - o.y) / d.y;\nlet hb = o + d * tb;\nif (tb > 0.0 && hb.x > LP.bedRect.x && hb.x < LP.bedRect.y && hb.z > LP.bedRect.z && hb.z < LP.bedRect.w) {\nbest = tb;\ntemp = bedTempAt(hb);\n} else {\nlet tf = -o.y / d.y;\nif (tf > 0.0) { best = tf; }\n}\n}\nif (LP.enclosure == 1u) {\nif (d.y >= -1e-4) { temp = mix(LP.roomTemp, LP.skyTemp, smoothstep(0.0, 0.6, d.y)); }\nfor (var m = 0u; m < MAX_LOGS; m++) {\nlet M = logs[m];\nif (m == own || M.a.w < 0.5) { continue; }\nlet th = capsuleHit(o, d, M.a.xyz, M.a.xyz + M.axis.xyz * M.axis.w, max(M.wood.w, 0.004));\nif (th > 0.0 && th < best) {\nbest = th;\ntemp = logSurfaceTemp(m, M, o + d * th);\n}\n}\nreturn temp;\n}\nif (d.y > 1e-4) {\nlet tc = (height - o.y) / d.y;\nif (tc > 0.0 && tc < best) { best = tc; temp = LP.wallTemp; }\n}\nif (d.z < -1e-4) {\nlet tw = (-depth - o.z) / d.z;\nif (tw > 0.0 && tw < best) { best = tw; temp = LP.wallTemp; }\n}\nlet nl = normalize(vec3<f32>(depth, 0.0, fw - bw));\nlet nr = vec3<f32>(-nl.x, 0.0, nl.z);\nlet dl = dot(d, nl);\nif (dl < -1e-4) {\nlet tl = dot(vec3<f32>(-fw, 0.0, 0.0) - o, nl) / dl;\nif (tl > 0.0 && tl < best) { best = tl; temp = LP.wallTemp; }\n}\nlet dr = dot(d, nr);\nif (dr < -1e-4) {\nlet tr = dot(vec3<f32>(fw, 0.0, 0.0) - o, nr) / dr;\nif (tr > 0.0 && tr < best) { best = tr; temp = LP.wallTemp; }\n}\nif (d.z > 1e-4) {\nlet tz = -o.z / d.z;\nif (tz > 0.0 && tz < best) {\nlet hp = o + d * tz;\nbest = tz;\nlet u = hp.x / LP.opening.x;\nlet top = select(0.0, LP.opening.z + (LP.opening.y - LP.opening.z) * sqrt(max(1.0 - u * u, 0.0)), abs(u) < 1.0);\ntemp = select(LP.wallTemp, LP.roomTemp, hp.y < top);\n}\n}\nfor (var m = 0u; m < MAX_LOGS; m++) {\nlet M = logs[m];\nif (m == own || M.a.w < 0.5) { continue; }\nlet th = capsuleHit(o, d, M.a.xyz, M.a.xyz + M.axis.xyz * M.axis.w, max(M.wood.w, 0.004));\nif (th > 0.0 && th < best) {\nbest = th;\ntemp = logSurfaceTemp(m, M, o + d * th);\n}\n}\nreturn temp;\n}\nfn gasSample(p: vec3<f32>) -> vec4<f32> {\nreturn textureSampleLevel(gas, linSamp, (p - LP.simOrigin) / (LP.simDims * LP.simH), 0.0);\n}\nfn gasSpeed(p: vec3<f32>) -> f32 {\nlet x = (p - LP.simOrigin) / LP.simH;\nlet inv = 1.0 / (LP.simDims + 1.0);\nlet v = vec3<f32>(\ntextureSampleLevel(gasVel, linSamp, (x + vec3<f32>(0.5, 0.0, 0.0)) * inv, 0.0).x,\ntextureSampleLevel(gasVel, linSamp, (x + vec3<f32>(0.0, 0.5, 0.0)) * inv, 0.0).y,\ntextureSampleLevel(gasVel, linSamp, (x + vec3<f32>(0.0, 0.0, 0.5)) * inv, 0.0).z);\nreturn length(v);\n}\nfn hash2(p: vec2<f32>) -> f32 {\nreturn fract(sin(dot(p, vec2<f32>(127.1, 311.7))) * 43758.5453);\n}\nfn noise2(p: vec2<f32>) -> f32 {\nlet i = floor(p);\nlet f = fract(p);\nlet u = f * f * (3.0 - 2.0 * f);\nreturn mix(mix(hash2(i), hash2(i + vec2<f32>(1.0, 0.0)), u.x), mix(hash2(i + vec2<f32>(0.0, 1.0)), hash2(i + vec2<f32>(1.0, 1.0)), u.x), u.y);\n}\n@compute @workgroup_size(8, 8, 1)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nlet k = gid.x;\nlet t = gid.y;\nlet log = gid.z;\nif (k >= LOG_NS || t >= MAP_NT || log >= MAX_LOGS) { return; }\nlet L = logs[log];\nlet col = (log * LOG_NS + k) * MAP_NT + t;\nlet texel = vec2<i32>(i32(k), i32(t));\nif (L.a.w < 0.5) {\ntextureStore(geoOut, texel, i32(log), vec4<f32>(0.0));\ntextureStore(fluxOut, texel, i32(log), vec4<f32>(0.0));\nsurf[col] = vec4<f32>(0.0);\nreturn;\n}\nlet dx = voxelSize(L);\nlet ds = L.axis.w / f32(LOG_NS);\nlet s = (f32(k) + 0.5) * ds;\nlet theta = (f32(t) + 0.5) * TAU / f32(MAP_NT);\nlet dir = vec2<f32>(cos(theta), sin(theta));\nvar radius = 0.0;\nvar prevR = L.e1.w;\nvar prevF = sliceFill(log, k, dir * prevR, L);\nvar r = prevR - dx * 0.34;\nloop {\nif (r <= 0.0) { break; }\nlet f = sliceFill(log, k, dir * r, L);\nif (f >= 0.5) {\nradius = mix(prevR, r, clamp((0.5 - prevF) / max(f - prevF, 1e-4), 0.0, 1.0));\nbreak;\n}\nprevR = r;\nprevF = f;\nr -= dx * 0.34;\n}\nlet st = sliceState(log, k, dir * max(radius - 0.6 * dx, 0.0), L);\nlet Ts = max(st.x, 250.0);\nlet charFrac = voxelChar(st, L);\nlet p = logWorld(L, s, dir.x * radius, dir.y * radius);\nlet n = normalize(L.e1.xyz * dir.x + L.e2.xyz * dir.y);\nlet probe = p + n * (0.7 * LP.simH + 0.002);\nlet g = gasSample(probe);\nlet speed = gasSpeed(probe);\nlet ox = clamp(g.z, 0.0, 1.0);\nlet helper = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(n.y) > 0.9);\nlet ta = normalize(cross(n, helper));\nlet tb = cross(n, ta);\nvar surround = 0.0;\nfor (var i = 0u; i < 12u; i++) {\nlet rr = sqrt((f32(i) + 0.5) / 12.0);\nlet phi = f32(i) * 2.39996;\nlet d = normalize(ta * (rr * cos(phi)) + tb * (rr * sin(phi)) + n * sqrt(1.0 - rr * rr));\nlet seen = seenTemp(p + n * 0.003, d, log);\nsurround += SIGMA * seen * seen * seen * seen;\n}\nsurround /= 12.0;\nlet block = LP.simDims * LP.simH / vec3<f32>(4.0, 3.0, 2.0);\nlet spread = 0.5 * min(block.x, min(block.y, block.z));\nvar flames = 0.0;\nfor (var b = 0u; b < LP.radBlocks; b++) {\nlet blk = rad[b];\nlet l = blk.xyz - p;\nlet d2 = dot(l, l) + spread * spread;\nflames += blk.w * max(dot(n, l) * inverseSqrt(d2), 0.0) / (12.566 * d2);\n}\nlet roomK = LP.roomTemp * 0.001;\nvar flameNear = 0.0;\nfor (var j = 0u; j < 4u; j++) {\nlet q = gasSample(p + n * (0.005 + 0.01 * f32(j)));\nlet tk = q.x * 0.001;\nflames += 0.5 * 0.01 * LP.cooling * (1.0 + 6.0 * max(q.w, 0.0)) * max(tk * tk * tk * tk - roomK * roomK * roomK * roomK, 0.0) * 1200.0;\nflameNear = max(flameNear, q.x);\n}\nflames = min(flames * LP.flameGain, FLAME_FLUX_MAX);\nlet ash = clamp(prodAt(log, k, nearestVoxel(dir * max(radius - 0.5 * dx, 0.0), L)).z / 2.5, 0.0, 1.0);\nvar charBurn = 0.0;\nif (st.w > 2.0 && ox > 0.005 && Ts > 500.0) {\nlet kin = CHAR_A * exp(-CHAR_E_R / Ts);\nlet dif = CHAR_DIFF * ox * (1.0 + 1.5 * speed) * (1.0 - ASH_SLOWS * ash);\ncharBurn = min(kin * dif / (kin + dif), st.w * dx / max(LP.dt, 1e-3));\n}\nvar gasOut = vec2<f32>(0.0);\nfor (var j = 0u; j < 12u; j++) {\nlet rj = (f32(j) + 0.5) / 12.0 * radius;\ngasOut += sliceProd(log, k, dir * rj, L).xy * rj;\n}\ngasOut *= radius / 12.0 / max(radius, dx);\nlet crack = 0.35 + 1.3 * noise2(vec2<f32>((s + L.vel.w) * 28.0, theta * L.e2.w * 28.0) + L.look.w * 17.0);\nlet moisture = st.y / max(L.wood.z, 1e-3);\nlet air = clamp(gasSample(p + n * 0.015).z, 0.0, 1.0);\nlet alight = smoothstep(600.0, 850.0, max(g.x, Ts - 50.0)) * smoothstep(0.02, 0.12, air);\nlet thick = mix(SMALL_FLAME, 1.0, smoothstep(800.0, 1100.0, flameNear));\nlet flameHeat = min(FLAME_FEEDBACK * gasOut.x * crack * WOODGAS_HEAT, FLAME_FEEDBACK_MAX) * alight * thick;\nlet feedback = flameHeat * clamp((FLAME_TEMP - Ts) / 800.0, 0.0, 1.0);\nlet hc = (8.0 + 12.0 * pow(speed, 0.6)) * sqrt(0.05 / max(L.wood.w, 0.006));\nlet eps = mix(0.85, 0.95, charFrac);\nlet qNet = hc * (g.x - Ts) + eps * (surround + flames) - eps * SIGMA * Ts * Ts * Ts * Ts + charBurn * CHAR_HEAT + feedback;\nlet slope = hc + 4.0 * eps * SIGMA * Ts * Ts * Ts + select(0.0, flameHeat / 800.0, Ts > FLAME_TEMP - 800.0 && Ts < FLAME_TEMP);\nsurf[col] = vec4<f32>(qNet, slope, charBurn, Ts);\ntextureStore(geoOut, texel, i32(log), vec4<f32>(radius, Ts, charFrac, ash));\ntextureStore(fluxOut, texel, i32(log), vec4<f32>(gasOut.x * crack, gasOut.y, charBurn * CO_PER_CHAR, moisture));\n}", Hr = "@group(0) @binding(0) var<uniform> LP: LogStep;\n@group(0) @binding(1) var<storage, read> logs: array<LogGPU>;\n@group(0) @binding(2) var<storage, read> stateIn: array<vec4<f32>>;\n@group(0) @binding(3) var<storage, read_write> stateOut: array<vec4<f32>>;\n@group(0) @binding(4) var<storage, read_write> prod: array<vec4<f32>>;\n@group(0) @binding(5) var<storage, read> surf: array<vec4<f32>>;\n@group(0) @binding(6) var<storage, read_write> look: array<vec4<f32>>;\n@compute @workgroup_size(8, 8, 1)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (gid.x >= LOG_NX || gid.y >= LOG_NX || gid.z >= LOG_NS * MAX_LOGS) { return; }\nlet log = gid.z / LOG_NS;\nlet k = gid.z % LOG_NS;\nlet L = logs[log];\nlet idx = voxelIndex(log, gid.x, gid.y, k);\nlet st = stateIn[idx];\nif (L.a.w < 0.5) {\nstateOut[idx] = st;\nreturn;\n}\nvar ash = prod[idx].z;\nlet fill = voxelFill(st, L);\nif (fill < 0.02) {\nstateOut[idx] = st;\nprod[idx] = vec4<f32>(0.0, 0.0, ash, 0.0);\nlook[idx] = vec4<f32>(st.x, 1.0, fill, ash);\nreturn;\n}\nlet dx = voxelSize(L);\nlet ds = L.axis.w / f32(LOG_NS);\nlet dt = LP.dt;\nvar T = st.x;\nvar M = st.y;\nvar W = st.z;\nvar C = st.w;\nlet cap = heatCapacity(st);\nlet k0 = conductivity(st, L);\nlet x = (f32(gid.x) + 0.5) * dx - L.e1.w;\nlet y = (f32(gid.y) + 0.5) * dx - L.e1.w;\nlet t = min(u32(fract(atan2(y, x) / TAU) * f32(MAP_NT)), MAP_NT - 1u);\nlet col = surf[(log * LOG_NS + k) * MAP_NT + t];\nvar sumG = 0.0;\nvar sumGT = 0.0;\nvar exposure = 0.0;\nlet base = vec3<i32>(vec3<u32>(gid.x, gid.y, k));\nfor (var n = 0u; n < 6u; n++) {\nlet ax = n / 2u;\nvar o = vec3<i32>(0);\no[ax] = select(-1, 1, (n & 1u) == 1u);\nlet q = base + o;\nlet h = select(dx, ds, ax == 2u);\nvar nst = vec4<f32>(0.0);\nvar nf = 0.0;\nif (all(q >= vec3<i32>(0)) && q.x < i32(LOG_NX) && q.y < i32(LOG_NX) && q.z < i32(LOG_NS)) {\nnst = stateIn[voxelIndex(log, u32(q.x), u32(q.y), u32(q.z))];\nnf = voxelFill(nst, L);\n}\nif (nf < 0.5) {\nexposure += 1.0 / h;\n} else {\nlet kn = conductivity(nst, L);\nlet gk = 2.0 * k0 * kn / (k0 + kn) * select(1.0, GRAIN, ax == 2u) / (h * h);\nsumG += gk;\nsumGT += gk * nst.x;\n}\n}\nlet a = cap / dt;\nT = (a * T + sumGT + exposure * (col.x + col.y * col.w)) / (a + sumG + exposure * col.y);\nif (exposure > 0.0 && fill < 0.3 && T > col.w + 50.0) {\nlet s = col.w;\nlet glow = 0.95 * SIGMA * (T * T * T + T * T * s + T * s * s - 3.0 * s * s * s);\nlet slope = col.y + glow;\nT = (a * st.x + sumGT + exposure * (col.x + slope * col.w)) / (a + sumG + exposure * slope);\n}\nT = clamp(T, 250.0, 2200.0);\nvar steam = 0.0;\nif (M > 0.0 && T > 373.15) {\nlet c = heatCapacity(vec4<f32>(T, M, W, C));\nlet evap = min(M, (T - 373.15) * c / LATENT);\nM -= evap;\nT -= evap * LATENT / c;\nsteam = evap / dt;\n}\nvar volatiles = 0.0;\nif (W > 0.0 && T > 450.0) {\nlet rate = PYRO_A * exp(-PYRO_E_R / T);\nlet dW = W * (1.0 - exp(-rate * dt));\nW -= dW;\nC += L.wood.y * dW;\nT -= PYRO_HEAT * dW / heatCapacity(vec4<f32>(T, M, W, C));\nvolatiles = (1.0 - L.wood.y) * dW / dt;\n}\nif (exposure > 0.0 && col.z > 0.0 && C > 0.0) {\nlet burnt = min(C, col.z * exposure * dt);\nC -= burnt;\nash += ASH_FRACTION * burnt;\n}\nlet next = vec4<f32>(T, M, W, C);\nstateOut[idx] = next;\nprod[idx] = vec4<f32>(volatiles, steam, ash, M / L.wood.x);\nlook[idx] = vec4<f32>(T, voxelChar(next, L), voxelFill(next, L), ash);\n}", Ur = "struct SplitParams {\ndstSlot: u32,\nbegin: f32,\nend: f32,\npad: f32,\n};\n@group(0) @binding(0) var<uniform> SP: SplitParams;\n@group(0) @binding(1) var<storage, read> srcState: array<vec4<f32>>;\n@group(0) @binding(2) var<storage, read> srcProd: array<vec4<f32>>;\n@group(0) @binding(3) var<storage, read_write> state: array<vec4<f32>>;\n@group(0) @binding(4) var<storage, read_write> prod: array<vec4<f32>>;\n@compute @workgroup_size(8, 8, 1)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (gid.x >= LOG_NX || gid.y >= LOG_NX || gid.z >= LOG_NS) { return; }\nlet s = SP.begin + (f32(gid.z) + 0.5) * (SP.end - SP.begin) / f32(LOG_NS) - 0.5;\nlet lo = clamp(floor(s), SP.begin, SP.end - 1.0);\nlet hi = min(lo + 1.0, SP.end - 1.0);\nlet f = clamp(s - lo, 0.0, 1.0);\nlet i0 = gid.x + LOG_NX * (gid.y + LOG_NX * u32(lo));\nlet i1 = gid.x + LOG_NX * (gid.y + LOG_NX * u32(hi));\nlet dst = voxelIndex(SP.dstSlot, gid.x, gid.y, gid.z);\nstate[dst] = mix(srcState[i0], srcState[i1], f);\nprod[dst] = mix(srcProd[i0], srcProd[i1], f);\n}", Wr = "@group(0) @binding(0) var<storage, read> prod: array<vec4<f32>>;\n@group(0) @binding(1) var<storage, read> look: array<vec4<f32>>;\n@group(0) @binding(2) var<storage, read_write> totals: array<vec4<f32>>;\nvar<workgroup> water: array<f32, 256>;\nvar<workgroup> wood: array<f32, 256>;\n@compute @workgroup_size(256)\nfn main(@builtin(workgroup_id) wg: vec3<u32>, @builtin(local_invocation_index) li: u32) {\nlet base = wg.x * LOG_VOXELS;\nvar w = 0.0;\nvar d = 0.0;\nfor (var i = li; i < LOG_VOXELS; i += 256u) {\nlet lk = look[base + i];\nd += lk.z * (1.0 - lk.y);\nw += prod[base + i].w;\n}\nwater[li] = w;\nwood[li] = d;\nfor (var s = 128u; s > 0u; s >>= 1u) {\nworkgroupBarrier();\nif (li < s) {\nwater[li] += water[li + s];\nwood[li] += wood[li + s];\n}\n}\nif (li == 0u) {\ntotals[wg.x] = vec4<f32>(water[0], wood[0], 0.0, 0.0);\n}\n}", Gr = "@group(0) @binding(0) var<uniform> factors: array<vec4<f32>, MAX_LOGS / 4u>;\n@group(0) @binding(1) var<storage, read_write> state: array<vec4<f32>>;\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nlet i = gid.x;\nif (i >= MAX_LOGS * LOG_VOXELS) { return; }\nlet slot = i / LOG_VOXELS;\nstate[i].y *= factors[slot / 4u][slot % 4u];\n}";
//#endregion
//#region src/half.ts
function Kr(e) {
	let t = e & 32768 ? -1 : 1, n = e >> 10 & 31, r = e & 1023;
	return n === 0 ? t * 2 ** -14 * (r / 1024) : n === 31 ? r ? NaN : t * Infinity : t * 2 ** (n - 15) * (1 + r / 1024);
}
var qr = /* @__PURE__ */ new Float32Array(1), Jr = new Uint32Array(qr.buffer);
function Yr(e) {
	qr[0] = e;
	let t = Jr[0], n = t >>> 16 & 32768, r = (t >>> 23 & 255) - 127 + 15, i = t & 8388607;
	return r >= 31 ? n | 31744 : r <= 0 ? r < -10 ? n : (i = (i | 8388608) >> 1 - r, n | i + 4096 >> 13) : n | r << 10 | i + 4096 >> 13;
}
//#endregion
//#region src/layouts.ts
var Xr = "kindling";
function Zr(e, t) {
	return e.enclosure === "open" ? e.ring ? $r(e, t) : ni(e, t) : Qr(e, t);
}
function Qr(e, t) {
	let n = e.support === "andirons" ? .02 : 0, r = (e, t) => [
		e,
		0,
		t - n
	], [i, a, o] = e.startWoods, s = (e, t, n, r, i) => ({
		wood: e,
		a: t,
		b: n,
		radius: r,
		preburn: i,
		stacked: !0
	});
	if (t === "lit") return {
		logs: [
			s(i, r(-.23, -.272), r(.21, -.268), .055, .5),
			s(a, r(-.21, -.148), r(.23, -.142), .05, .5),
			s(o, r(-.17, -.226), r(.19, -.188), .045, .35)
		],
		supports: [],
		lighters: [],
		coals: 6,
		coalTemp: 1050,
		coalAsh: .45,
		walls: 500
	};
	let c = -.2125, l = s(i, r(-.22, -.285), r(.21, -.285), .052, 0), u = s(a, r(-.21, -.14), r(.22, -.14), .052, 0), d = s(o, r(-.18, c), r(.19, c), .045, 0), f = (e, t, n, i) => s(Xr, r(e, t), r(e + .004, n), i, 0);
	if (e.support === "grate") return {
		logs: [
			l,
			u,
			f(-.176, -.315, -.105, .012),
			f(-.146, -.31, -.11, .012),
			f(-.116, -.312, -.108, .012),
			f(.112, -.31, -.11, .012),
			f(.142, -.312, -.108, .012),
			f(.172, -.315, -.105, .012),
			d
		],
		supports: [],
		lighters: [[
			-.146,
			.039,
			c - n
		], [
			.142,
			.039,
			c - n
		]],
		coals: 0,
		coalTemp: 300,
		coalAsh: 0,
		walls: 300
	};
	let p = (e, t, n, i) => s(Xr, r(e, n), r(t, n + .004), i, 0);
	return {
		logs: [
			f(-.125, -.325, -.14, .013),
			f(-.058, -.32, -.145, .012),
			p(-.16, -.025, -.2, .012),
			f(.054, -.32, -.145, .012),
			f(.121, -.325, -.14, .013),
			p(.022, .158, -.2, .012),
			l,
			u,
			f(-.11, -.31, -.11, .013),
			f(.108, -.312, -.108, .013),
			d
		],
		supports: [],
		lighters: [[
			-.092,
			0,
			-.2 - n
		], [
			.088,
			0,
			-.2 - n
		]],
		coals: 0,
		coalTemp: 300,
		coalAsh: 0,
		walls: 300
	};
}
function $r(e, t) {
	let n = t === "lit", r = e.startWoods, i = [], a = n ? [
		.038,
		.034,
		.04,
		.036,
		.035
	] : [
		.028,
		.025,
		.03,
		.027,
		.026,
		.029
	], o = n ? .2 : .15, s = a.map((e, t) => (t + .15) / a.length * Math.PI * 2);
	a.forEach((e, t) => {
		i.push({
			...ei(s[t], o, .036, .37, e),
			wood: r[t % r.length],
			preburn: n ? .5 - .04 * t : 0
		});
	});
	let c = [{
		hull: ti(s, .036, .27, .375),
		members: a.map((e, t) => t)
	}];
	if (n) return {
		logs: i,
		supports: c,
		lighters: [],
		coals: 5,
		coalTemp: 1030,
		coalAsh: .45,
		walls: 360
	};
	let l = (e, t, n) => ({
		wood: Xr,
		a: e,
		b: t,
		radius: n,
		preburn: 0,
		stacked: !0
	});
	return i.push(l([
		-.042,
		0,
		-.072
	], [
		-.038,
		0,
		.072
	], .013), l([
		.04,
		0,
		-.07
	], [
		.043,
		0,
		.072
	], .012), l([
		-.072,
		0,
		-.036
	], [
		.072,
		0,
		-.039
	], .012), l([
		-.07,
		0,
		.04
	], [
		.072,
		0,
		.037
	], .013), l([
		.002,
		0,
		-.068
	], [
		-.002,
		0,
		.07
	], .012)), {
		logs: i,
		supports: c,
		lighters: [[
			-.012,
			0,
			.018
		], [
			.012,
			0,
			-.018
		]],
		coals: 0,
		coalTemp: 300,
		coalAsh: 0,
		walls: 300
	};
}
function ei(e, t, n, r, i) {
	let a = [
		Math.cos(e),
		0,
		Math.sin(e)
	], o = n + i, s = 1.2;
	for (let e = 0; e < 4; e++) s = Math.atan2(r - i, t - o), o = n + i / Math.sin(s) + .0015;
	let c = i * Math.cos(s) + .002;
	return {
		a: [
			a[0] * t,
			c,
			a[2] * t
		],
		b: [
			a[0] * o,
			r,
			a[2] * o
		],
		radius: i,
		stacked: !1
	};
}
function ti(e, t, n, r) {
	let i = e.length, a = t / Math.cos(Math.PI / i), o = [];
	for (let t = 0; t < i; t++) {
		let s = e[t] + Math.PI / i;
		for (let e of [n, r]) o.push([
			a * Math.cos(s),
			e,
			a * Math.sin(s)
		]);
	}
	return o;
}
function ni(e, t) {
	let n = e.startWoods;
	if (t === "cold") {
		let r = $r(e, t);
		return {
			...r,
			logs: r.logs.map((e, t) => e.wood === Xr ? e : {
				...e,
				wood: n[t % n.length],
				radius: e.radius * .8
			})
		};
	}
	let r = e.kettle ? Math.atan2(e.kettle.at[2], e.kettle.at[0]) : null, i = [];
	for (let e = 0; e < 8; e++) {
		let t = r === null ? e / 8 * Math.PI * 2 : r + .55 + e / 7 * (Math.PI * 2 - 1.1);
		t += e * 7 % 5 * .03;
		let a = [
			Math.cos(t),
			0,
			Math.sin(t)
		], o = .019 + e * 5 % 4 * .002, s = .34 + e * 11 % 5 * .012, c = e % 2 == 1, l = c ? .032 : .045;
		i.push({
			wood: n[e % n.length],
			a: [
				a[0] * l,
				c ? 2 * o + .035 : o + .01,
				a[2] * l
			],
			b: [
				a[0] * (l + s),
				o + .003,
				a[2] * (l + s)
			],
			radius: o,
			preburn: .5 - e % 3 * .04,
			stacked: !1
		});
	}
	return {
		logs: i,
		supports: [],
		lighters: [],
		coals: 5.5,
		coalTemp: 1060,
		coalAsh: .4,
		walls: 330
	};
}
var ri = 5.67e-8, ii = .9, ai = 6.9, oi = 3e-4, si = 730, ci = .06, li = .3, ui = .07, di = 240, fi = 40, pi = 150, mi = .55;
function hi(e, t, n) {
	let r = Math.min(Math.max((t - 400) / 2e3, 0), 1) * 511, i = Math.floor(r), a = Math.min(i + 1, 511), o = r - i;
	for (let t = 0; t < 3; t++) n[t] = e[i * 4 + t] * (1 - o) + e[a * 4 + t] * o;
}
function gi(e, t, n) {
	let r = Math.min(Math.max((n - e) / (t - e), 0), 1);
	return r * r * (3 - 2 * r);
}
var _i = class {
	rect;
	mass = /* @__PURE__ */ new Float32Array(1024);
	temp = /* @__PURE__ */ new Float32Array(1024);
	flare = /* @__PURE__ */ new Float32Array(1024);
	deposit = /* @__PURE__ */ new Float32Array(1024);
	heat = /* @__PURE__ */ new Float32Array(1024);
	ash = /* @__PURE__ */ new Float32Array(1024);
	burning = 0;
	blowing = /* @__PURE__ */ new Float32Array(1024);
	scratch = /* @__PURE__ */ new Float32Array(1024);
	halves = /* @__PURE__ */ new Uint16Array(4096);
	bb;
	cellArea = 1;
	dx = 1;
	dz = 1;
	constructor(e, t) {
		this.rect = e, this.bb = t, this.setRect(e);
	}
	setRect(e) {
		this.rect = e, this.dx = (e.maxX - e.minX) / 32, this.dz = (e.maxZ - e.minZ) / 32, this.cellArea = this.dx * this.dz;
	}
	fill(e, t, n, r, i = 0) {
		let a = this.rect, o = (a.minX + a.maxX) / 2, s = (a.minZ + a.maxZ) / 2, c = Math.min(a.maxX - a.minX, a.maxZ - a.minZ) * .42;
		for (let l = 0; l < 32; l++) for (let u = 0; u < 32; u++) {
			let [d, f] = this.centre(u, l), p = r ? gi(c, c - .09, Math.hypot(d - o, f - s)) : gi(-.01, .05, Math.min(d - a.minX, a.maxX - d, f - a.minZ, a.maxZ - f)), m = l * 32 + u;
			this.mass[m] = e * p * this.cellArea, this.temp[m] = n + (t - n) * Math.min(p * 1.5, 1), this.ash[m] = i * p;
		}
		this.flare.fill(0), this.deposit.fill(0), this.heat.fill(0), this.blowing.fill(0);
	}
	centre(e, t) {
		return [this.rect.minX + (e + .5) * this.dx, this.rect.minZ + (t + .5) * this.dz];
	}
	cellAt(e, t) {
		let n = Math.floor((e - this.rect.minX) / this.dx), r = Math.floor((t - this.rect.minZ) / this.dz);
		return n < 0 || r < 0 || n >= 32 || r >= 32 ? -1 : r * 32 + n;
	}
	splat(e, t, n, r, i) {
		let a = Math.ceil(i / this.dx), o = Math.ceil(i / this.dz), s = Math.floor((t - this.rect.minX) / this.dx), c = Math.floor((n - this.rect.minZ) / this.dz), l = 0;
		for (let u = 0; u < 2; u++) {
			for (let d = c - o; d <= c + o; d++) for (let o = s - a; o <= s + a; o++) {
				if (o < 0 || d < 0 || o >= 32 || d >= 32) continue;
				let [a, s] = this.centre(o, d), c = ((a - t) ** 2 + (s - n) ** 2) / (i * i);
				if (c > 1) continue;
				let f = 1 - c;
				u === 0 ? l += f : e[d * 32 + o] += r * f / l;
			}
			if (l <= 0) {
				let i = this.cellAt(t, n);
				i >= 0 && (e[i] += r);
				return;
			}
		}
	}
	collapse(e, t, n) {
		for (let r = 0; r < 8; r++) {
			let i = (r + .5) / 8;
			this.splat(this.mass, e[0] + (t[0] - e[0]) * i, e[2] + (t[2] - e[2]) * i, n / 8, .05);
		}
	}
	blowAt(e, t, n) {
		for (let r = 0; r < 32; r++) for (let i = 0; i < 32; i++) {
			let [a, o] = this.centre(i, r), s = n * Math.exp(-((a - e) ** 2 + (o - t) ** 2) / (ui * ui)), c = r * 32 + i;
			s > this.blowing[c] && (this.blowing[c] = s);
		}
	}
	stirAt(e, t, n) {
		let r = this.cellAt(e, t);
		if (r < 0) return;
		let i = r % 32, a = Math.floor(r / 32), o = this.mass[r] * .3 * Math.min(n, 1);
		for (let e = -2; e <= 2; e++) for (let t = -2; t <= 2; t++) i + t >= 0 && i + t < 32 && a + e >= 0 && a + e < 32 && (this.ash[(a + e) * 32 + i + t] *= 1 - Math.min(n * 2, .9));
		let s = 0;
		for (let [e, t] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
			[2, 0],
			[-2, 0],
			[0, 2],
			[0, -2]
		]) i + e >= 0 && i + e < 32 && a + t >= 0 && a + t < 32 && s++;
		if (s) {
			this.mass[r] -= o;
			for (let [e, t] of [
				[1, 0],
				[-1, 0],
				[0, 1],
				[0, -1],
				[2, 0],
				[-2, 0],
				[0, 2],
				[0, -2]
			]) i + e >= 0 && i + e < 32 && a + t >= 0 && a + t < 32 && (this.mass[(a + t) * 32 + i + e] += o / s);
		}
	}
	update(e, t, n) {
		let r = 300 ** 4, i = Math.max(n ** 4 - r, 0) * .5;
		this.burning = 0;
		for (let n = 0; n < 1024; n++) {
			let a = this.mass[n], o = a / this.cellArea, s = gi(.02, 1.5, o), c = this.temp[n], l = this.blowing[n], u = gi(650, 950, c + this.flare[n]), d = this.ash[n], f = a * oi * u * (1 + 2 * l) * (1 - mi * d);
			this.burning += f;
			let p = this.deposit[n] * e;
			this.mass[n] = Math.max(0, a + p - f * e);
			let m = d + (1 - d) * u * (1 - Math.exp(-e / pi));
			m *= a / Math.max(a + p, 1e-9), m *= Math.exp(-t * 3 * l), this.ash[n] = o > .02 ? m : 0;
			let h = 300 + si * gi(.3, 4, o), g = r + this.heat[n] / (ii * ri) + i, _ = Math.max(h ** 4 + g - r, r) ** .25, v = 25 + 275 * (1 - s);
			this.temp[n] = c + (_ - c) * (1 - Math.exp(-e / v));
			let y = 230 * l * gi(500, 800, c) * s * (1 - .5 * d), b = this.flare[n];
			this.flare[n] = b + (y - b) * (1 - Math.exp(-t / (y > b ? .4 : 2))), this.blowing[n] = l * Math.exp(-t / .2);
		}
		this.diffuse(this.temp, e / fi, !0), this.diffuse(this.mass, e / di, !1);
	}
	diffuse(e, t, n) {
		let r = Math.min(t, .2);
		if (r <= 0) return;
		let i = this.scratch, a = (e) => this.mass[e] / this.cellArea;
		for (let t = 0; t < 32; t++) for (let o = 0; o < 32; o++) {
			let s = t * 32 + o, c = 0;
			for (let [r, i] of [
				[1, 0],
				[-1, 0],
				[0, 1],
				[0, -1]
			]) {
				let l = o + r, u = t + i;
				if (l < 0 || u < 0 || l >= 32 || u >= 32) continue;
				let d = u * 32 + l, f = n ? gi(.02, 1.5, a(s)) * gi(.02, 1.5, a(d)) : gi(.5 * ai, 1.5 * ai, Math.max(a(s), a(d)));
				c += f * (e[d] - e[s]);
			}
			i[s] = e[s] + r * c;
		}
		e.set(i);
	}
	get totalMass() {
		let e = 0;
		for (let t of this.mass) e += t;
		return e;
	}
	get glow() {
		let e = 0;
		for (let t = 0; t < this.mass.length; t++) e += gi(.02, 1.5, this.mass[t] / this.cellArea) * Math.min(Math.max((this.temp[t] + this.flare[t] - 700) / 400, 0), 1) * (1 - .6 * this.ash[t]);
		return Math.min(e * this.cellArea / .12, 1);
	}
	get glowTemp() {
		let e = 0, t = 0;
		for (let n = 0; n < this.mass.length; n++) {
			let r = gi(.02, 1.5, this.mass[n] / this.cellArea);
			e += r * (this.temp[n] + this.flare[n]), t += r;
		}
		return t > 1 ? e / t : null;
	}
	mapData() {
		let e = this.halves;
		for (let t = 0; t < this.mass.length; t++) {
			let n = this.mass[t] / this.cellArea, r = this.temp[t] + this.flare[t], i = ci * gi(750, 1050, r) * Math.min(n / 4, 1) * (1 + this.blowing[t]) * (1 - mi * this.ash[t]);
			e[t * 4] = Yr(r), e[t * 4 + 1] = Yr(i), e[t * 4 + 2] = Yr(Math.min(n / ai, 1.6)), e[t * 4 + 3] = Yr(this.ash[t]);
		}
		return e;
	}
	lights(e, t) {
		let n = /* @__PURE__ */ new Float32Array(24), r = [
			0,
			0,
			0
		];
		for (let i = 0; i < 3; i++) {
			let a = 0, o = 0, s = 0, c = 0, l = 0, u = 0;
			for (let n = 0; n < 32; n++) for (let d = Math.floor(i * 32 / 3); d < Math.floor((i + 1) * 32 / 3); d++) {
				let i = n * 32 + d, f = gi(.02, 1.5, this.mass[i] / this.cellArea), p = this.temp[i] + this.flare[i];
				if (f <= 0 || p < 650) continue;
				hi(this.bb, p + e, r);
				let m = this.cellArea * f * li * t * (1 - .7 * this.ash[i]), h = (.2126 * r[0] + .7152 * r[1] + .0722 * r[2]) * m;
				a += r[0] * m, o += r[1] * m, s += r[2] * m;
				let [g, _] = this.centre(d, n);
				c += g * h, l += _ * h, u += h;
			}
			let [d, f] = u > 0 ? [c / u, l / u] : this.centre(Math.floor((i + .5) * 32 / 3), 16);
			n.set([
				d,
				A + .005,
				f,
				1,
				a,
				o,
				s,
				0
			], i * 8);
		}
		return n;
	}
}, { nx: vi, ns: K, nt: q, maxLogs: J } = O, Y = vi * vi * K, yi = 32, bi = 112, xi = .5, Si = .5, Ci = .55, wi = .06, Ti = 6, Ei = 16, Di = .002, Oi = .3, ki = .5, Ai = .06, ji = Math.ceil(K * 8 / 256) * 256, Mi = 5.67e-8, Ni = .002, Pi = 255, Fi = .5, Ii = .8, Li = 44 / 12, Ri = 1.17, zi = .85, Bi = 43e6, Vi = {
	size: .028,
	height: .02,
	burn: 600,
	power: 1200,
	radius: .017,
	temp: 1150
}, Hi = {
	power: 70,
	radius: .007,
	temp: 1300
}, Ui = class {
	device;
	physics;
	room;
	logBuffer;
	geo;
	flux;
	look;
	prod;
	mapSampler;
	bed;
	bedMap;
	mode = "lit";
	wallTemp = 560;
	flames = null;
	flameGain = 1;
	co2 = 0;
	co2Rate = 0;
	onKnock;
	onBreak;
	onCrumble;
	onLight;
	logs = Array(J).fill(null);
	state;
	surf;
	moistureStage;
	wetnessFactors;
	wetnessStages;
	moistureTotals;
	measuring = !1;
	moisture = /* @__PURE__ */ new Map();
	stepBuffer;
	stepData = /* @__PURE__ */ new ArrayBuffer(bi);
	logData = new Float32Array(J * yi);
	voxelStages;
	surfaceStages = [];
	scratch;
	splitParams;
	splitPipeline;
	splitGroups;
	gas = null;
	lighters = [];
	supports = [];
	laidAt = 0;
	match = null;
	activity = 0;
	parity = 0;
	substeps = 1;
	every = 1;
	ticks = 0;
	covered = J;
	steps = 0;
	nextId = 0;
	time = 0;
	readbackTimer = 0;
	reading = !1;
	constructor(e, t, n) {
		this.device = e, this.physics = t, this.room = n, t.setRoom(n);
		let r = (t, n) => e.createBuffer({
			label: t,
			size: n,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC
		});
		this.logBuffer = r("logs", J * yi * 4), this.state = [r("log state A", J * Y * 16), r("log state B", J * Y * 16)], this.prod = r("log production", J * Y * 16), this.look = r("log look", J * Y * 16), this.surf = r("log surface flux", J * K * q * 16), this.stepBuffer = e.createBuffer({
			label: "log step",
			size: bi,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		});
		let i = (t) => e.createTexture({
			label: t,
			size: [
				K,
				q,
				J
			],
			format: "rgba16float",
			usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC
		});
		this.geo = i("log surface"), this.flux = i("log gas flux"), this.mapSampler = e.createSampler({
			magFilter: "linear",
			minFilter: "linear",
			addressModeU: "clamp-to-edge",
			addressModeV: "repeat"
		}), this.bed = new _i(n.bed, Fe()), this.bedMap = e.createTexture({
			label: "coal bed",
			size: [32, 32],
			format: "rgba16float",
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
		});
		let a = ye + Br + Hr, o = [
			Math.ceil(vi / 8),
			Math.ceil(vi / 8),
			K * J
		];
		this.voxelStages = [0, 1].map((t) => $i(e, `log voxels ${t}`, a, [
			{ buffer: this.stepBuffer },
			{ buffer: this.logBuffer },
			{ buffer: this.state[t] },
			{ buffer: this.state[1 - t] },
			{ buffer: this.prod },
			{ buffer: this.surf },
			{ buffer: this.look }
		], o)), this.moistureTotals = e.createBuffer({
			label: "log moisture",
			size: J * 16,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC
		}), this.moistureStage = $i(e, "log moisture", ye + Wr, [
			{ buffer: this.prod },
			{ buffer: this.look },
			{ buffer: this.moistureTotals }
		], [
			J,
			1,
			1
		]), this.wetnessFactors = e.createBuffer({
			label: "log wetness",
			size: J * 4,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), this.wetnessStages = [0, 1].map((t) => $i(e, `log wetness ${t}`, ye + Gr, [{ buffer: this.wetnessFactors }, { buffer: this.state[t] }], [
			Math.ceil(J * Y / 64),
			1,
			1
		])), this.scratch = [r("split scratch state", Y * 16), r("split scratch production", Y * 16)], this.splitParams = [0, 1].map((t) => e.createBuffer({
			label: `split piece ${t}`,
			size: 16,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}));
		let s = e.createShaderModule({
			label: "log split",
			code: ye + Ur
		});
		this.splitPipeline = e.createComputePipeline({
			label: "log split",
			layout: "auto",
			compute: {
				module: s,
				entryPoint: "main"
			}
		}), this.splitGroups = [0, 1].map((t) => this.splitParams.map((n) => e.createBindGroup({
			label: "log split",
			layout: this.splitPipeline.getBindGroupLayout(0),
			entries: [
				n,
				this.scratch[0],
				this.scratch[1],
				this.state[t],
				this.prod
			].map((e, t) => ({
				binding: t,
				resource: { buffer: e }
			}))
		})));
	}
	attach(e, t) {
		this.gas = e, this.every = t.logEvery ?? 1;
		let n = ye + Br + Vr, r = [
			Math.ceil(K / 8),
			Math.ceil(q / 8),
			J
		];
		this.surfaceStages = [0, 1].map((t) => $i(this.device, `log surfaces ${t}`, n, [
			{ buffer: this.stepBuffer },
			{ buffer: this.logBuffer },
			{ buffer: this.state[t] },
			{ buffer: this.prod },
			e.scalars,
			e.velocity,
			e.sampler,
			{ buffer: e.radiation },
			this.geo.createView({ dimension: "2d-array" }),
			this.flux.createView({ dimension: "2d-array" }),
			{ buffer: this.surf },
			this.bedMap.createView()
		], r));
	}
	setRoom(e) {
		this.physics.clear(), this.logs.fill(null), this.supports = [], this.room = e, this.physics.setRoom(e), this.reset();
	}
	reset() {
		this.physics.clear(), this.logs.fill(null), this.match = null, this.flames = null, this.co2 = 0, this.co2Rate = 0;
		let r = Zr(this.room, this.mode);
		this.wallTemp = r.walls, this.activity = 0, this.bed.setRect(this.room.bed), this.bed.fill(r.coals, r.coalTemp, r.walls, this.room.bed.round, r.coalAsh), this.lighters = r.lighters.map((e) => ({
			pos: e,
			lit: !1,
			left: Vi.burn,
			heat: 0
		}));
		for (let e of this.supports) this.physics.removeSupport(e.handle);
		this.supports = [];
		let i = (e, t) => this.room.support === "andirons" ? We.x.some((n) => Math.min(e[0], t[0]) < n && Math.max(e[0], t[0]) > n) ? We.barY + We.barRadius : 0 : this.room.support === "grate" ? j.top : 0, o = [], c = [];
		for (let l of r.logs) {
			let r = l.radius, u = l.a, d = l.b;
			if (l.stacked) {
				let e = i(u, d) + r;
				for (let t of o) {
					let n = Ki(u, d, t.a, t.b);
					n < t.r + r && (e = Math.max(e, t.y + Math.sqrt((t.r + r) ** 2 - n * n)));
				}
				e += .003, u = [
					u[0],
					e,
					u[2]
				], d = [
					d[0],
					e,
					d[2]
				], o.push({
					a: u,
					b: d,
					r,
					y: e
				});
			}
			let f = e(d, u), p = {
				centre: n(t(u, d), .5),
				rot: Gi(s(f)),
				vel: [
					0,
					0,
					0
				],
				spin: [
					0,
					0,
					0
				]
			};
			c.push(this.place(l.wood, r, a(f), p, l.preburn));
		}
		for (let e of r.supports) {
			let t = e.members.map((e) => c[e]).filter((e) => !!e);
			this.supports.push({
				handle: this.physics.addSupport(e.hull),
				ids: t.map((e) => e.id),
				starts: t.map((e) => e.pose.centre)
			});
		}
		this.laidAt = this.time, this.upload(), this.uploadBed();
	}
	checkSupports() {
		let t = this.time - this.laidAt < 1.5;
		this.supports = this.supports.filter((n) => {
			let r = n.ids.some((r, i) => {
				let o = this.byId(r);
				return o && t && this.physics.held !== r ? (n.starts[i] = o.pose.centre, !1) : !o || this.physics.held === r || a(o.pose.vel) > .6 || a(e(o.pose.centre, n.starts[i])) > .06 || o.meanRadius < .75 * o.radius;
			});
			return r && this.physics.removeSupport(n.handle), !r;
		});
	}
	get count() {
		return this.logs.filter(Boolean).length;
	}
	moistureOverride = null;
	get wetness() {
		return this.moistureOverride;
	}
	setMoisture(e) {
		this.moistureOverride = e;
		let t = new Float32Array(J).fill(1), n = !1;
		for (let r of this.logs) {
			if (!r || r.woodKey === "kindling") continue;
			let i = e ?? k[r.woodKey]?.moisture ?? r.wood.moisture;
			Math.abs(i - r.wood.moisture) < 1e-6 || (t[r.slot] = i / r.wood.moisture, r.wood = {
				...r.wood,
				moisture: i
			}, n = !0);
		}
		if (!n) return;
		this.device.queue.writeBuffer(this.wetnessFactors, 0, t);
		let r = this.device.createCommandEncoder({ label: "log wetness" }), i = r.beginComputePass({ label: "log wetness" });
		this.wetnessStages[this.parity].run(i), i.end(), this.device.queue.submit([r.finish()]), this.upload();
	}
	addLog(e) {
		if (!this.logs.includes(null)) return !1;
		let t = e === "kindling", n = k[e]?.size, r = (e) => e[0] + Math.random() * (e[1] - e[0]), i = n ? r(n.radius) : t ? .011 + Math.random() * .004 : .042 + Math.random() * .016, a = n ? r(n.length) : t ? .24 + Math.random() * .06 : .36 + Math.random() * .09, o = this.room.enclosure === "open" ? this.room.ring ? this.leanOn(i, a) : this.layIn(i, a) : this.lowerOnto(i, a);
		return !!o && this.place(e, i, a, o, 0) !== null;
	}
	layIn(t, n) {
		let r = Ue(this.room), i = this.live().map((t) => {
			let { axis: n } = Wi(t.pose.rot), i = e(t.pose.centre, r);
			return Math.atan2(i[2] || n[2], i[0] || n[0]);
		}), a = this.room.kettle ? [Math.atan2(this.room.kettle.at[2] - r[2], this.room.kettle.at[0] - r[0])] : [], o = (e, t) => Math.abs(Math.atan2(Math.sin(e - t), Math.cos(e - t))), c = 0, l = -1;
		for (let e = 0; e < 24; e++) {
			let t = e / 24 * Math.PI * 2 + Math.random() * .1;
			if (a.some((e) => o(t, e) < .55)) continue;
			let n = Math.min(Math.PI, ...i.map((e) => o(t, e)));
			n > l && (l = n, c = t);
		}
		let u = [
			Math.cos(c),
			0,
			Math.sin(c)
		], d = .03 + Math.random() * .03 + n / 2, f = this.physics.restHeight(r[0] + u[0] * d, r[2] + u[2] * d, c, n, t), p = s([
			u[0],
			.12,
			u[2]
		]);
		return {
			centre: [
				r[0] + u[0] * d,
				f + wi,
				r[2] + u[2] * d
			],
			rot: m(g(p, Math.random() * Math.PI * 2), Gi(p)),
			vel: [
				0,
				-.3,
				0
			],
			spin: [
				0,
				0,
				0
			]
		};
	}
	lowerOnto(e, t) {
		let n = (Math.random() - .5) * .06, r = (Math.random() - .5) * .3, i = [
			-.33,
			-.3,
			-.27,
			-.24,
			-.21,
			-.18,
			-.15,
			-.12,
			-.09
		], a = i.map((i) => this.physics.restHeight(n, i, r, t, e)), o = null, s = Infinity;
		for (let e = 1; e < i.length - 2; e++) {
			let t = a[e], c = t + 2 * Math.max(t - a[e - 1], t - a[e + 1], 0) + Math.random() * .01;
			c < s && (s = c, o = {
				x: n,
				z: i[e],
				heading: r,
				height: t
			});
		}
		if (!o || o.height > Si) return null;
		let c = [
			Math.cos(o.heading),
			0,
			Math.sin(o.heading)
		], l = g(c, Math.random() * Math.PI * 2);
		return {
			centre: [
				o.x,
				o.height + wi,
				o.z
			],
			rot: m(l, Gi(c)),
			vel: [
				0,
				-.3,
				0
			],
			spin: [
				0,
				0,
				0
			]
		};
	}
	leanOn(e, r) {
		let i = Ue(this.room), a = Math.random() * Math.PI * 2, o = r < .32, c = (a, o, c) => {
			let l = s(t(n(a, -Math.cos(c)), [
				0,
				Math.sin(c),
				0
			]));
			return {
				centre: t([
					i[0] + a[0] * o,
					e * Math.cos(c) + .004,
					i[2] + a[2] * o
				], n(l, r / 2)),
				rot: Gi(l),
				vel: [
					0,
					0,
					0
				],
				spin: [
					0,
					0,
					0
				]
			};
		}, l = (t) => !this.physics.overlaps(t.centre, t.rot, r, e * 1.1 + .005);
		for (let e of o ? [.16, .2] : [.23, .28]) for (let t = 0; t < 24; t++) {
			let n = a + t * 2.4, r = [
				Math.cos(n),
				0,
				Math.sin(n)
			], i = null;
			for (let t = 1.5; t > .9; t -= .02) {
				let n = c(r, e, t);
				if (!l(n)) break;
				i = n;
			}
			if (i) return i;
		}
		let u = Math.random() * Math.PI, [d, f] = [i[0] + (Math.random() - .5) * .1, i[2] + (Math.random() - .5) * .1], p = this.physics.restHeight(d, f, u, r, e);
		if (p > Ci) return null;
		let h = [
			Math.cos(u),
			0,
			Math.sin(u)
		];
		return {
			centre: [
				d,
				p + wi,
				f
			],
			rot: m(g(h, Math.random() * Math.PI * 2), Gi(h)),
			vel: [
				0,
				-.3,
				0
			],
			spin: [
				0,
				0,
				0
			]
		};
	}
	holdMatch(e) {
		this.match = e;
	}
	lighterViews() {
		return this.lighters.map((e) => {
			let t = 1 - e.left / Vi.burn;
			return {
				pos: e.pos,
				height: Vi.height * (1 - .7 * t),
				burning: e.lit && e.left > 0 ? Math.min(1, e.left / 30) : 0,
				spent: t
			};
		});
	}
	get lighterState() {
		return this.lighters.length ? this.lighters.some((e) => e.lit && e.left > 0) ? "burning" : this.lighters.some((e) => !e.lit) ? "unlit" : "spent" : "none";
	}
	burners() {
		let e = [];
		for (let n of this.lighters) {
			if (!n.lit || n.left <= 0) continue;
			let r = Vi.burn - n.left, i = Vi.power * Math.min(1, .35 + .65 * r / 20) * Math.min(1, n.left / 45), a = Vi.height * (1 - .7 * r / Vi.burn);
			e.push({
				pos: t(n.pos, [
					0,
					a + .004,
					0
				]),
				radius: Vi.radius,
				power: i,
				temp: Vi.temp
			});
		}
		return this.match && e.push({
			pos: this.match,
			radius: Hi.radius,
			power: Hi.power,
			temp: Hi.temp
		}), e.slice(0, 4);
	}
	prepare(e, t) {
		let n = this.gas;
		if (!n) return;
		let r = t * e.burnSpeed * this.every;
		this.substeps = Math.max(1, Math.ceil(r / xi));
		let i = new Float32Array(this.stepData), a = new Uint32Array(this.stepData), o = this.room.bed;
		i[0] = r / this.substeps, i[1] = 300, i[2] = this.wallTemp, i[3] = Pi, i[4] = A + .005, i[5] = e.flameRadiation, this.flameGain = e.flameRadiation, a[6] = n.radiationBlocks, a[7] = +(this.room.enclosure === "open"), i.set([
			o.minX,
			o.maxX,
			o.minZ,
			o.maxZ
		], 8), i.set([
			w.frontHalfWidth,
			w.backHalfWidth,
			w.depth,
			w.height
		], 12);
		let s = this.room.opening;
		i.set([
			s.halfWidth,
			s.apex,
			s.spring,
			0
		], 16), i.set(n.origin, 20), i[23] = n.h, i.set(n.dims, 24), i[27] = e.cooling, this.device.queue.writeBuffer(this.stepBuffer, 0, this.stepData);
	}
	get slotsInUse() {
		for (let e = J - 1; e >= 0; e--) if (this.logs[e]) return e + 1;
		return 0;
	}
	encode(e) {
		if (!this.surfaceStages.length || this.ticks++ % this.every) return;
		let t = this.slotsInUse, n = Math.max(t, this.covered);
		this.covered = t;
		for (let t = 0; n > 0 && t < this.substeps; t++) this.surfaceStages[this.parity].run(e, n), this.voxelStages[this.parity].run(e, K * n), this.parity = 1 - this.parity;
		this.steps++;
	}
	step(e, t = 0) {
		this.time += e, this.physics.step(e);
		for (let e of this.logs) e && (e.pose = this.physics.pose(e.id) ?? e.pose);
		for (let e of this.physics.impacts.splice(0)) {
			let t = this.byId(e.id);
			t && (this.knock(t, {
				pos: e.pos,
				speed: e.speed,
				energy: e.energy,
				against: e.against,
				charred: t.charFrac,
				glowing: t.glowArea > .002
			}), e.speed > 1.3 && this.breakWeakest(t, ki, null));
		}
		for (let e of this.physics.pokes) {
			let n = this.byId(e.id);
			!n || t < .25 || (this.time - n.lastKnock > .2 && this.knock(n, {
				pos: e.pos,
				speed: t,
				energy: .1 * t * t,
				against: "poker",
				charred: n.charFrac,
				glowing: n.glowArea > .002
			}), t > .35 && this.breakWeakest(n, .55, e.pos));
		}
		this.supports.length && this.checkSupports(), this.upload();
	}
	update(e, t) {
		let n = e * t.burnSpeed;
		this.bed.update(n, e, this.room.enclosure === "open" ? Pi : this.wallTemp), this.updateWalls(n), this.updateLighters(e, n);
		let r = this.bed.burning * Ii;
		for (let e of this.live()) {
			let t = e.wood.charYield;
			r += e.gasRate * (Fi - Ii * t) / (1 - t) + e.charRate * Ii;
		}
		for (let e of this.lighters) e.lit && e.left > 0 && (r += Vi.power / Bi * zi);
		this.co2Rate = r * Li, this.co2 += this.co2Rate * n, this.uploadBed(), this.readbackTimer += e, this.readbackTimer > .25 && !this.reading && (this.readbackTimer = 0, this.readback());
	}
	blowOnCoals(e, t) {
		this.bed.blowAt(t[0], t[2], Math.min(e, 1));
	}
	stirCoals(e, t, n) {
		this.bed.blowAt(t[0], t[2], Math.min(e * .8, 1)), this.bed.stirAt(t[0], t[2], e * n * 8);
	}
	sounds() {
		return this.live().map((e) => ({
			id: e.id,
			centre: e.pose.centre,
			wood: e.woodKey,
			gas: e.gasRate,
			steam: e.steamRate,
			glow: e.glowArea
		}));
	}
	moistureReadings() {
		return this.live().filter((e) => this.moisture.has(e.id) && e.woodKey !== "kindling").map((e) => ({
			centre: e.pose.centre,
			top: t(e.pose.centre, [
				0,
				e.radius + .02,
				0
			]),
			wood: e.woodKey,
			moisture: this.moisture.get(e.id)
		}));
	}
	async measureMoisture() {
		if (this.measuring) return;
		this.measuring = !0;
		let e = this.logs.map((e) => e ? e.id : -1), t = this.device.createBuffer({
			size: J * 16,
			usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
		}), n = this.device.createCommandEncoder({ label: "log moisture" }), r = n.beginComputePass({ label: "log moisture" });
		this.moistureStage.run(r), r.end(), n.copyBufferToBuffer(this.moistureTotals, 0, t, 0, J * 16), this.device.queue.submit([n.finish()]);
		try {
			await t.mapAsync(GPUMapMode.READ);
			let n = new Float32Array(t.getMappedRange());
			this.moisture.clear(), e.forEach((e, t) => {
				let r = n[t * 4 + 1];
				e >= 0 && this.logs[t]?.id === e && r > .5 && this.moisture.set(e, n[t * 4] / r);
			}), t.unmap();
		} catch {}
		t.destroy(), this.measuring = !1;
	}
	hotSpot(e) {
		let t = this.byId(e);
		if (!t || !t.radii || !t.temps || !t.chars) return null;
		for (let e = 0; e < 12; e++) {
			let e = Math.floor(Math.random() * K * q);
			if (t.temps[e] < 650 || t.chars[e] < .2 || t.radii[e] < .004) continue;
			let { pos: n, normal: r } = this.texelPoint(t, e);
			return {
				pos: n,
				normal: r
			};
		}
		return null;
	}
	logRadius(e) {
		let t = this.byId(e);
		return t ? Math.max(t.meanRadius, .01) : null;
	}
	logLength(e) {
		return this.byId(e)?.length ?? null;
	}
	breakLog(e, t = .5) {
		let n = this.logs[e];
		return !!n && this.split(n, Math.round(t * K));
	}
	emberStage() {
		this.physics.clear(), this.logs.fill(null);
		for (let e of this.supports) this.physics.removeSupport(e.handle);
		this.supports = [], this.lighters = [], this.bed.fill(6, 1e3, 480, this.room.bed.round, .95), this.upload(), this.uploadBed();
	}
	lightLighter(e) {
		let t = this.lighters[e];
		t && !t.lit && (t.lit = !0, this.onLight?.(t.pos));
	}
	live() {
		return this.logs.filter((e) => !!e);
	}
	byId(e) {
		return this.logs.find((t) => t?.id === e) ?? null;
	}
	newLog(e, t, n, r, i) {
		return {
			id: ++this.nextId,
			slot: e,
			placedStep: this.steps,
			woodKey: t,
			wood: k[t] ?? k.oak,
			radius: n,
			length: r,
			seed: Math.random() * 100,
			sOffset: 0,
			pose: i,
			radii: null,
			temps: null,
			chars: null,
			sliceRadius: null,
			sliceChar: null,
			hullRings: null,
			meanRadius: n,
			glowArea: 0,
			maxTemp: 300,
			charFrac: 0,
			gasRate: 0,
			charRate: 0,
			steamRate: 0,
			lastKnock: -1
		};
	}
	place(e, t, n, r, i) {
		let a = this.logs.indexOf(null);
		if (a < 0) return null;
		let o = this.newLog(a, e, t, n, r);
		this.moistureOverride !== null && e !== "kindling" && (o.wood = {
			...o.wood,
			moisture: this.moistureOverride
		}), this.logs[a] = o, this.device.queue.writeBuffer(this.state[this.parity], a * Y * 16, Qi(o, i)), this.device.queue.writeBuffer(this.prod, a * Y * 16, new Float32Array(Y * 4));
		let s = this.shape(o);
		return this.physics.addLog(o.id, r, n, s.shape), o.hullRings = s.rings, o;
	}
	remove(e) {
		this.physics.removeLog(e.id), this.logs[e.slot] = null;
	}
	breakWeakest(t, n, i) {
		if (!t.sliceRadius || !t.sliceChar) return !1;
		let a = Math.max(1, Math.ceil(Ai / t.length * K)), o = a, s = K - a;
		if (i) {
			let { axis: n } = Wi(t.pose.rot), a = Math.floor((r(e(i, t.pose.centre), n) / t.length + .5) * K);
			o = Math.max(o, a - 5), s = Math.min(s, a + 5);
		}
		let c = -1;
		for (let e = o; e < s; e++) (c < 0 || t.sliceRadius[e] < t.sliceRadius[c]) && (c = e);
		return c < 0 || t.sliceRadius[c] > n * t.radius || t.sliceChar[c] < .5 ? !1 : this.split(t, c);
	}
	split(a, o) {
		let s = this.logs.indexOf(null), c = a.length * o / K, l = a.length - c;
		if (s < 0 || o < 1 || o >= K || Math.min(c, l) < Ai * .8) return !1;
		let u = a.pose, { axis: d } = Wi(u.rot), f = e(u.centre, n(d, a.length / 2)), p = this.physics.held === a.id ? this.physics.grip() : null, m = this.device.createCommandEncoder({ label: "log split" });
		m.copyBufferToBuffer(this.state[this.parity], a.slot * Y * 16, this.scratch[0], 0, Y * 16), m.copyBufferToBuffer(this.prod, a.slot * Y * 16, this.scratch[1], 0, Y * 16), this.device.queue.writeBuffer(this.splitParams[0], 0, qi(a.slot, 0, o)), this.device.queue.writeBuffer(this.splitParams[1], 0, qi(s, o, K));
		let h = m.beginComputePass({ label: "log split" });
		h.setPipeline(this.splitPipeline);
		for (let e of this.splitGroups[this.parity]) h.setBindGroup(0, e), h.dispatchWorkgroups(Math.ceil(vi / 8), Math.ceil(vi / 8), K);
		h.end(), this.device.queue.submit([m.finish()]), this.physics.removeLog(a.id), this.logs[a.slot] = null;
		let g = [];
		for (let [r, p, m, h, _] of [[
			a.slot,
			0,
			o,
			0,
			c
		], [
			s,
			o,
			K,
			c,
			l
		]]) {
			let o = t(f, n(d, h + _ / 2)), s = this.newLog(r, a.woodKey, a.radius, _, {
				centre: o,
				rot: u.rot,
				vel: t(u.vel, i(u.spin, e(o, u.centre))),
				spin: u.spin
			});
			s.seed = a.seed, s.wood = a.wood, s.sOffset = a.sOffset + h, s.radii = a.radii && Ji(a.radii, p, m), s.temps = a.temps && Ji(a.temps, p, m), s.chars = a.chars && Ji(a.chars, p, m), s.sliceRadius = a.sliceRadius && Yi(a.sliceRadius, p, m), s.sliceChar = a.sliceChar && Yi(a.sliceChar, p, m), s.meanRadius = a.meanRadius, s.charFrac = a.charFrac;
			let c = _ / a.length;
			s.glowArea = a.glowArea * c, s.gasRate = a.gasRate * c, s.steamRate = a.steamRate * c, s.maxTemp = a.maxTemp, this.logs[r] = s;
			let l = this.shape(s);
			s.hullRings = l.rings, this.physics.addLog(s.id, s.pose, _, l.shape), g.push(s);
		}
		if (p) {
			let t = r(e(p.point, f), d) < c ? g[0] : g[1];
			this.physics.grabLog(t.id, p.point);
		}
		let _ = t(f, n(d, c));
		return this.onBreak?.(_, a.sliceRadius ? a.sliceRadius[Math.min(o, K - 1)] : a.radius * .3), !0;
	}
	knock(e, t) {
		e.lastKnock = this.time, this.onKnock?.(t);
	}
	shape(e, t = null) {
		let n = /* @__PURE__ */ new Float32Array(208), r = q / Ei;
		for (let i = 0; i < 13; i++) {
			let a = i / 12 * K, o = Math.min(Math.max(Math.floor(a - .5), 0), K - 1), s = Math.min(Math.max(Math.ceil(a - .5), 0), K - 1);
			for (let c = 0; c < Ei; c++) {
				let l = 0;
				for (let t = c * r; t < (c + 1) * r; t++) {
					let n = (t + .5) / q * Math.PI * 2;
					l = Math.max(l, e.radii ? Math.max(e.radii[t * K + o], e.radii[t * K + s]) : Zi(e, n, a / K * e.length) * .97);
				}
				n[i * Ei + c] = t ? Math.min(l, t[i * Ei + c]) : l;
			}
		}
		let i = [];
		for (let t = 0; t < Ti; t++) {
			let r = /* @__PURE__ */ new Float32Array(144), a = 0;
			for (let i = 2 * t; i <= 2 * t + 2; i++) {
				let t = (i / 12 - .5) * e.length;
				for (let e = 0; e < Ei; e++) {
					let o = (e + .5) / Ei * Math.PI * 2, s = Math.max(n[i * Ei + e] - .003, .004);
					r[a++] = t, r[a++] = s * Math.cos(o), r[a++] = s * Math.sin(o);
				}
			}
			i.push(r);
		}
		return {
			shape: {
				pieces: i,
				density: e.wood.density * (1 + e.wood.moisture) * (1 - .6 * e.charFrac)
			},
			rings: n
		};
	}
	updateWalls(e) {
		let t = Math.min(.6 * this.activity + .6 * Xi(.05, 1, this.bed.totalMass), 1), n = this.room.enclosure === "open", r = 300 + (n ? 100 : 280) * t;
		this.wallTemp += (r - this.wallTemp) * (1 - Math.exp(-e / (n ? 900 : 1200)));
	}
	updateLighters(n, r) {
		for (let i of this.lighters) {
			if (i.lit) {
				i.left = Math.max(0, i.left - r);
				continue;
			}
			let o = t(i.pos, [
				0,
				Vi.height,
				0
			]);
			i.heat = this.match && a(e(this.match, o)) < .035 ? i.heat + n : Math.max(0, i.heat - n), i.heat > 1 && this.lightLighter(this.lighters.indexOf(i));
		}
	}
	upload() {
		this.logData.fill(0);
		for (let t of this.logs) {
			if (!t) continue;
			let { centre: r, rot: i, vel: a, spin: o } = t.pose, { axis: s, e1: c, e2: l } = Wi(i), u = e(r, n(s, t.length / 2)), d = t.slot * yi, f = t.wood;
			this.logData.set([
				u[0],
				u[1],
				u[2],
				1
			], d), this.logData.set([...s, t.length], d + 4), this.logData.set([...c, t.radius * 1.12], d + 8), this.logData.set([...l, t.radius], d + 12), this.logData.set([
				f.density,
				f.charYield,
				f.density * f.moisture,
				Math.max(t.meanRadius, .004)
			], d + 16), this.logData.set([...f.bark, t.seed], d + 20), this.logData.set([...a, t.sOffset], d + 24), this.logData.set([...o, f.crooked ?? 0], d + 28);
		}
		this.device.queue.writeBuffer(this.logBuffer, 0, this.logData);
	}
	uploadBed() {
		this.device.queue.writeTexture({ texture: this.bedMap }, this.bed.mapData(), { bytesPerRow: 256 }, [32, 32]);
	}
	texelPoint(e, r, i = Wi(e.pose.rot)) {
		let a = r % K, o = Math.floor(r / K), s = (a + .5) / K * e.length, c = (o + .5) / q * Math.PI * 2, l = t(n(i.e1, Math.cos(c)), n(i.e2, Math.sin(c))), u = e.radii ? e.radii[r] : e.radius;
		return {
			pos: t(t(e.pose.centre, n(i.axis, s - e.length / 2)), n(l, u)),
			normal: l
		};
	}
	async readback() {
		this.reading = !0;
		let r = ji * q * J, i = this.device.createBuffer({
			size: 2 * r,
			usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
		}), a = this.device.createCommandEncoder({ label: "log readback" });
		a.copyTextureToBuffer({ texture: this.geo }, {
			buffer: i,
			bytesPerRow: ji,
			rowsPerImage: q
		}, [
			K,
			q,
			J
		]), a.copyTextureToBuffer({ texture: this.flux }, {
			buffer: i,
			offset: r,
			bytesPerRow: ji,
			rowsPerImage: q
		}, [
			K,
			q,
			J
		]), this.device.queue.submit([a.finish()]);
		let o = this.logs.map((e) => e && e.placedStep < this.steps ? e.id : -1);
		try {
			await i.mapAsync(GPUMapMode.READ);
		} catch {
			this.reading = !1;
			return;
		}
		let s = new Uint16Array(i.getMappedRange(0, r)), c = new Uint16Array(i.getMappedRange(r, r)), l = ji / 2, u = [], d = 0;
		for (let e = 0; e < J; e++) {
			let t = this.logs[e];
			if (!t || t.id !== o[e]) continue;
			let n = new Float32Array(K * q), r = new Float32Array(K * q), i = new Float32Array(K * q), a = new Float32Array(K), f = new Float32Array(K), p = 0, m = 0, h = 0, g = 0, _ = 0, v = 0, y = t.length / K;
			for (let o = 0; o < q; o++) for (let u = 0; u < K; u++) {
				let d = (e * q + o) * l + u * 4, b = Kr(s[d]), x = Kr(s[d + 1]), S = Kr(s[d + 2]), C = o * K + u;
				n[C] = b, r[C] = x, i[C] = S, a[u] += b / q, f[u] += S / q, b > .1 * t.radius && p++, h = Math.max(h, x);
				let w = 2 * Math.PI / q * b * y;
				S > .6 && x > 750 && (m += w), g += Math.max(Kr(c[d]), 0) * w, v += Math.max(Kr(c[d + 1]), 0) * w, _ += Math.max(Kr(c[d + 2]), 0) / Ri * w;
			}
			let b = 0, x = 0;
			for (let e = 0; e < K; e++) b += a[e], x += f[e];
			Object.assign(t, {
				radii: n,
				temps: r,
				chars: i,
				sliceRadius: a,
				sliceChar: f,
				meanRadius: b / K,
				charFrac: x / K,
				glowArea: m,
				maxTemp: h,
				gasRate: g,
				charRate: _,
				steamRate: v
			}), d += m, (t.meanRadius < .22 * t.radius || p < .3 * K * q || t.length < .08 && t.meanRadius < .45 * t.radius) && u.push(t);
		}
		i.unmap(), i.destroy(), this.activity = Math.min(d / .08, 1);
		for (let r of u) {
			let { axis: i } = Wi(r.pose.rot), a = n(i, r.length / 2), o = r.wood.charYield * r.wood.density * Math.PI * r.meanRadius ** 2 * r.length * .5;
			this.bed.collapse(e(r.pose.centre, a), t(r.pose.centre, a), o), this.remove(r), this.onCrumble?.(r.pose.centre, r.meanRadius * r.length);
		}
		this.heatTheBed(), this.catchLighters();
		for (let e of this.live()) {
			if (e.id !== o[e.slot] || this.breakWeakest(e, Oi, null)) continue;
			let t = e.hullRings, n = this.shape(e, t), r = t ? 0 : Infinity;
			if (t) for (let e = 0; e < t.length; e++) r = Math.max(r, Math.abs(t[e] - n.rings[e]));
			r > Di && (this.physics.setShape(e.id, n.shape), e.hullRings = n.rings);
		}
		this.reading = !1;
	}
	heatTheBed() {
		let e = this.bed;
		e.deposit.fill(0), e.heat.fill(0);
		let t = 300 ** 4, n = [];
		for (let r of this.live()) {
			if (!r.radii || !r.temps || !r.chars) continue;
			let i = r.length / K, a = Wi(r.pose.rot);
			for (let o = 0; o < 8; o++) for (let s = 0; s < 8; s++) {
				let c = 0, l = 0, u = 0, d = 0, f = 0, p = 0, m = 0;
				for (let e = s * q / 8; e < (s + 1) * q / 8; e++) for (let n = o * K / 8; n < (o + 1) * K / 8; n++) {
					let o = e * K + n, s = r.radii[o];
					if (s <= .002) continue;
					let h = r.temps[o], g = 2 * Math.PI / q * s * i, _ = h > 450, v = r.chars[o] > .6 && h > 750;
					if (!_ && !v) continue;
					let { pos: y, normal: b } = this.texelPoint(r, o, a);
					if (_) {
						let e = Math.max(-b[1], 0), n = .9 * Mi * (h ** 4 - t) * g * e;
						n > 0 && (c += n, l += y[0] * n, u += y[1] * n, d += y[2] * n);
					}
					v && (f += g * Ni, p += y[0] * g, m += y[2] * g);
				}
				c > 0 && n.push(l / c, u / c, d / c, c), f > 0 && e.splat(e.deposit, p / (f / Ni), m / (f / Ni), f, .03);
			}
		}
		let r = this.flames;
		for (let t = 0; t < 32; t++) for (let i = 0; i < 32; i++) {
			let [a, o] = e.centre(i, t), s = 0;
			for (let e = 0; e < n.length; e += 4) {
				let t = Math.max(n[e + 1] - A, .01), r = t * t + (n[e] - a) ** 2 + (n[e + 2] - o) ** 2;
				s += n[e + 3] * t * t / (Math.PI * r * r);
			}
			if (r) for (let e = 0; e < r.length; e += 4) {
				let t = r[e + 1] - A;
				if (t <= .005) continue;
				let n = t * t + (r[e] - a) ** 2 + (r[e + 2] - o) ** 2;
				s += r[e + 3] * t * this.flameGain / (4 * Math.PI * n * Math.sqrt(n));
			}
			e.heat[t * 32 + i] = s;
		}
	}
	catchLighters() {
		for (let n = 0; n < this.lighters.length; n++) {
			let r = this.lighters[n];
			if (r.lit) continue;
			let i = t(r.pos, [
				0,
				Vi.height,
				0
			]), o = !1;
			for (let t of this.live()) {
				if (!t.temps || o || a(e(t.pose.centre, i)) > t.length / 2 + .1) continue;
				let n = Wi(t.pose.rot);
				for (let r = 0; r < K * q && !o; r += 3) t.temps[r] > 800 && a(e(this.texelPoint(t, r, n).pos, i)) < .05 && (o = !0);
			}
			o && this.lightLighter(n);
		}
	}
	async inspect() {
		let e = async (e, t) => {
			let n = this.device.createBuffer({
				size: t,
				usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
			}), r = this.device.createCommandEncoder();
			r.copyBufferToBuffer(e, 0, n, 0, t), this.device.queue.submit([r.finish()]), await n.mapAsync(GPUMapMode.READ);
			let i = new Float32Array(n.getMappedRange().slice(0));
			return n.destroy(), i;
		}, t = await e(this.state[this.parity], J * Y * 16), n = await e(this.surf, J * K * q * 16), r = [];
		for (let e of this.live()) {
			let i = 2 * (e.radius * 1.12) / vi, o = i * i * (e.length / K), s = 0, c = 0, l = 0, u = 0, d = 0, f = 0;
			for (let n = 0; n < Y; n++) {
				let r = (e.slot * Y + n) * 4, [i, a, p, m] = [
					t[r],
					t[r + 1],
					t[r + 2],
					t[r + 3]
				];
				p + m <= 1 || (s += p * o, c += m * o, l += a * o, u = Math.max(u, i), d += i, f++);
			}
			let p = 0, m = 0, h = 0, g = 0;
			for (let t = 0; t < K; t++) for (let r = 0; r < q; r++) {
				let i = (e.slot * K + t) * q + r, a = e.radii ? e.radii[r * K + t] : e.radius, o = 2 * Math.PI / q * Math.max(a, .001) * (e.length / K);
				p += n[i * 4], m += n[i * 4 + 2] * o, h = Math.max(h, n[i * 4 + 3]), g += n[i * 4 + 3];
			}
			let _ = K * q, v = e.sliceRadius ? Math.min(...e.sliceRadius) : e.radius, y = 0;
			if (e.temps) for (let t = 0; t < K; t++) {
				let n = 0;
				for (let r = 0; r < q; r++) e.temps[r * K + t] > 600 && n++;
				n > q / 4 && y++;
			}
			r.push({
				slot: e.slot,
				id: e.id,
				wood: e.wood.label,
				length: X(e.length, 3),
				centre: e.pose.centre.map((e) => X(e, 3)),
				speed: X(a(e.pose.vel), 3),
				woodKg: X(s, 3),
				charKg: X(c, 3),
				waterKg: X(l, 3),
				meanT: X(d / Math.max(f, 1), 0),
				maxT: X(u, 0),
				surfaceMeanT: X(g / _, 0),
				surfaceMaxT: X(h, 0),
				burningShare: X(y / K, 2),
				meanHeatIn_kWm2: X(p / _ / 1e3, 2),
				woodGas_gps: X(e.gasRate * 1e3, 3),
				steam_gps: X(e.steamRate * 1e3, 3),
				charBurn_gps: X(m * 1e3, 3),
				meanRadius: X(e.meanRadius, 4),
				thinnest: X(v / e.radius, 2),
				charFrac: X(e.charFrac, 2),
				mass: X(this.physics.mass(e.id), 3)
			});
		}
		return {
			bedMass: X(this.bed.totalMass, 3),
			bedGlowTemp: this.bed.glowTemp === null ? null : X(this.bed.glowTemp, 0),
			wallTemp: X(this.wallTemp, 0),
			lighters: this.lighters.map((e) => ({
				lit: e.lit,
				left: X(e.left, 0)
			})),
			logs: r
		};
	}
	bedProfile() {
		let e = [], t = this.bed;
		for (let n = 2; n < 32; n += 6) {
			let r = [];
			for (let e = 1; e < 32; e += 4) {
				let i = n * 32 + e;
				r.push(`${X(t.mass[i] / ((t.rect.maxX - t.rect.minX) / 32 * ((t.rect.maxZ - t.rect.minZ) / 32)), 1)}/${X(t.temp[i], 0)}/${X(t.ash[i], 2)}`);
			}
			e.push(r.join(" "));
		}
		return e;
	}
};
function Wi(e) {
	return {
		axis: p(e, [
			1,
			0,
			0
		]),
		e1: p(e, [
			0,
			1,
			0
		]),
		e2: p(e, [
			0,
			0,
			1
		])
	};
}
function Gi(e) {
	let t = i(e, [
		0,
		1,
		0
	]);
	return a(t) < .001 && (t = i(e, [
		1,
		0,
		0
	])), t = s(t), _(e, t, i(e, t));
}
function Ki(e, t, n, r) {
	let i = (e) => [e[0], e[2]], [a, o, s, c] = [
		i(e),
		i(t),
		i(n),
		i(r)
	], l = (e, t, n) => (t[0] - e[0]) * (n[1] - e[1]) - (t[1] - e[1]) * (n[0] - e[0]);
	if (l(a, o, s) * l(a, o, c) < 0 && l(s, c, a) * l(s, c, o) < 0) return 0;
	let u = (e, t, n) => {
		let r = n[0] - t[0], i = n[1] - t[1], a = Math.min(Math.max(((e[0] - t[0]) * r + (e[1] - t[1]) * i) / (r * r + i * i || 1), 0), 1);
		return Math.hypot(e[0] - t[0] - r * a, e[1] - t[1] - i * a);
	};
	return Math.min(u(a, s, c), u(o, s, c), u(s, a, o), u(c, a, o));
}
function qi(e, t, n) {
	let r = /* @__PURE__ */ new ArrayBuffer(16);
	return new Uint32Array(r)[0] = e, new Float32Array(r).set([
		t,
		n,
		0
	], 1), r;
}
function Ji(e, t, n) {
	let r = new Float32Array(K * q);
	for (let i = 0; i < q; i++) r.set(Yi(e.subarray(i * K, (i + 1) * K), t, n), i * K);
	return r;
}
function Yi(e, t, n) {
	let r = new Float32Array(K);
	for (let i = 0; i < K; i++) {
		let a = t + (i + .5) * (n - t) / K - .5, o = Math.min(Math.max(Math.floor(a), t), n - 1), s = Math.min(o + 1, n - 1), c = Math.min(Math.max(a - o, 0), 1);
		r[i] = e[o] * (1 - c) + e[s] * c;
	}
	return r;
}
function Xi(e, t, n) {
	let r = Math.min(Math.max((n - e) / (t - e), 0), 1);
	return r * r * (3 - 2 * r);
}
function X(e, t) {
	let n = 10 ** t;
	return Math.round(e * n) / n;
}
function Zi(e, t, n) {
	let r = e.seed, i = .02 * Math.sin(2 * Math.PI * n / e.length * 1.3 + r) + .012 * Math.sin(17 * t + 3 * r);
	if (e.wood.crooked) {
		let a = .08 * Math.max(0, Math.sin(2 * Math.PI * n / e.length * 3.1 + r * 2.3)) ** 3 + .04 * Math.sin(3 * t + r * 1.7);
		return e.radius * (1 + .06 * Math.cos(2 * t + r) + a + i);
	}
	if (e.woodKey === "kindling") {
		let n = t + r, a = 3.5, o = (Math.abs(Math.cos(n)) ** a + Math.abs(Math.sin(n)) ** a) ** (-1 / a);
		return e.radius * .9 * (o * (1 + .06 * Math.sin(2 * n + r)) + i);
	}
	return e.radius * (1 + .05 * Math.cos(2 * t) + .025 * Math.sin(3 * t + r) + .015 * Math.sin(5 * t + 2.1 * r) + i);
}
function Qi(e, t) {
	let n = new Float32Array(Y * 4), r = e.radius * 1.12, i = 2 * r / vi, a = e.length / K, o = e.wood, s = o.density, c = o.density * o.moisture, l = (t, n) => Zi(e, t, n), u = .01 * t, d = .004 * t, f = .01 * t;
	for (let p = 0; p < K; p++) {
		let m = (p + .5) * a;
		for (let a = 0; a < vi; a++) for (let h = 0; h < vi; h++) {
			let g = 0;
			for (let e of [.25, .75]) for (let t of [.25, .75]) {
				let n = (h + t) * i - r, o = (a + e) * i - r;
				Math.hypot(n, o) < l(Math.atan2(o, n), m) && (g += .25);
			}
			if (g <= 0) continue;
			let _ = (h + .5) * i - r, v = (a + .5) * i - r, y = Math.max(0, Math.min(l(Math.atan2(v, _), m) - Math.hypot(_, v), m, e.length - m)), b = 293, x = c, S = s, C = 0;
			if (t > 0) {
				if (y < u) S = 0, C = o.charYield * s, x = 0, b = 950 - 280 * y / u;
				else if (y < u + d) {
					let e = (y - u) / d;
					S = s * e, C = o.charYield * s * (1 - e), x = 0, b = 670 - 170 * e;
				} else y < u + d + f ? (x = 0, b = 500 - 127 * (y - u - d) / f) : b = Math.max(300, 373 - (y - u - d - f) / .01 * 73);
			}
			n.set([
				b,
				x * g,
				S * g,
				C * g
			], (h + vi * (a + vi * p)) * 4);
		}
	}
	return n;
}
function $i(e, t, n, r, i) {
	let a = e.createShaderModule({
		label: t,
		code: n
	}), o = e.createComputePipeline({
		label: t,
		layout: "auto",
		compute: {
			module: a,
			entryPoint: "main"
		}
	}), s = e.createBindGroup({
		label: t,
		layout: o.getBindGroupLayout(0),
		entries: r.map((e, t) => ({
			binding: t,
			resource: e
		}))
	}), [c, l, u] = i;
	return { run(e, t = u) {
		e.setPipeline(o), e.setBindGroup(0, s), e.dispatchWorkgroups(c, l, Math.min(t, u));
	} };
}
//#endregion
//#region src/render/toolMesh.ts
var ea = {
	segments: 10,
	capMat: W.iron
}, ta = {
	segments: 14,
	capMat: W.brass
}, na = .26;
function ra(e, t, n) {
	let r = new Or();
	e && ia(r, e);
	for (let e of t) {
		let t = Vi.size / 2, [n, i, a] = e.pos;
		r.boxUV([
			n - t,
			i,
			a - t
		], [
			n + t,
			i + e.height,
			a + t
		], W.firelighter, [e.spent, e.burning]);
	}
	for (let e of n) e.kind === "glow" ? r.glowDot(e.pos, e.size, e.bright, +(e.tint === "eyes")) : e.kind === "wings" ? r.wings(e.pos, e.heading, e.span, e.flap, e.pale) : sa(r, e);
	return r.build();
}
function ia(e, r) {
	if (r.kind === "poker") {
		let { tip: a, dir: o } = r, c = (e) => t(a, n(o, e)), l = s(i(aa(o), o));
		e.cylinder(a, c(.62), .0055, W.iron, ea), e.cylinder(c(.03), t(c(.055), n(l, .038)), .0045, W.iron, ea), e.cylinder(c(.62), c(.64), .009, W.brass, ta), e.cylinder(c(.64), c(.78), .012, W.mantel, ta);
	} else if (r.kind === "match") {
		let { tip: i, dir: a, burnt: o } = r, s = (e) => t(i, n(a, e));
		e.cylinder(s(-.003), s(.009), .0033, W.matchHead, {
			segments: 10,
			capMat: W.matchHead,
			uv: () => [0, +(o > 0)]
		}), e.cylinder(s(.006), s(na), .0021, W.match, {
			segments: 8,
			capMat: W.match,
			uv: (e) => [.006 + e * .254, o]
		}), r.lit && e.flame(t(i, [
			0,
			.003,
			0
		]), 3);
	} else {
		let { grip: o, axis: c, radius: l, dir: u } = r, d = i(c, u);
		a(d) < .2 && (d = i(c, aa(c))), d = s(d);
		let f = t(o, n(u, l + .15));
		for (let r of [-1, 1]) {
			let i = (e) => n(d, r * e), a = t(o, i(l + .006)), s = t(t(o, n(u, l + .045)), i(l + .03)), p = t(f, i(.009)), m = t(t(f, n(u, .3)), i(.03));
			e.cylinder(t(a, n(c, -.022)), t(a, n(c, .022)), .0065, W.iron, ea), e.cylinder(a, s, .005, W.iron, ea), e.cylinder(s, p, .005, W.iron, ea), e.cylinder(p, m, .005, W.iron, ea), e.cylinder(m, t(m, n(u, .06)), .009, W.brass, ta);
		}
		e.cylinder(t(f, n(d, -.016)), t(f, n(d, .016)), .007, W.brass, ta);
	}
}
function aa(e) {
	let t = i(e, [
		0,
		1,
		0
	]);
	return a(t) > .1 ? s(t) : s(i(e, [
		1,
		0,
		0
	]));
}
function oa(e, r, i, a, o, c, l, u = 7, d = 12) {
	let f = (e, l) => {
		let f = e / u * Math.PI - Math.PI / 2, p = l / d * Math.PI * 2, [m, h, g] = [
			Math.cos(f) * Math.cos(p),
			Math.sin(f),
			Math.cos(f) * Math.sin(p)
		];
		return [t(r, t(t(n(i, m * c[0]), n(a, h * c[1])), n(o, g * c[2]))), s(t(t(n(i, m / c[0]), n(a, h / c[1])), n(o, g / c[2])))];
	};
	for (let t = 0; t < u; t++) for (let n = 0; n < d; n++) for (let [r, i] of [
		[t, n],
		[t + 1, n],
		[t + 1, n + 1],
		[t, n],
		[t + 1, n + 1],
		[t, n + 1]
	]) {
		let [t, n] = f(r, i);
		e.vertex(t, n, [0, 0], l);
	}
}
function sa(r, a) {
	let o = a.heading, c = [
		-o[2],
		0,
		o[0]
	], l = [
		0,
		1,
		0
	], u = .035 * Math.abs(Math.sin(a.stride)), d = (e, r, i) => t(a.pos, t(t(n(c, e), n(l, r + u)), n(o, i))), f = s(t(l, n(o, .2))), p = s(e(o, n(l, .2))), m = W.hair;
	oa(r, d(0, 1.07, 0), c, l, o, [
		.27,
		.2,
		.2
	], m), oa(r, d(0, 1.45, .05), c, f, p, [
		.34,
		.36,
		.25
	], m), oa(r, d(0, 1.76, .1), c, f, p, [
		.43,
		.22,
		.25
	], m);
	let h = s(t(n(o, 1 - a.look), n(a.toward, a.look))), g = [
		-h[2],
		0,
		h[0]
	], _ = d(0, 2.07, .12);
	oa(r, _, g, l, h, [
		.14,
		.16,
		.15
	], m), oa(r, t(_, t(n(l, .11), n(h, -.04))), g, l, h, [
		.06,
		.08,
		.11
	], m);
	for (let e of [-1, 1]) {
		let i = a.stride + (e > 0 ? Math.PI : 0), s = .42 * Math.sin(i), u = .15 + .5 * Math.max(0, Math.cos(i)) ** 1.5, f = d(e * .16, 1.02, 0), p = t(f, t(n(l, -.5 * Math.cos(s)), n(o, .5 * Math.sin(s)))), h = t(p, t(n(l, -.48 * Math.cos(s - u)), n(o, .48 * Math.sin(s - u))));
		F(r, f, p, .15, .11, 9, m), F(r, p, h, .11, .075, 9, m), oa(r, p, c, l, o, [
			.11,
			.11,
			.11
		], m, 5, 8), oa(r, t(h, t(n(o, .08), n(l, -.035))), c, l, o, [
			.085,
			.05,
			.17
		], m, 5, 8);
	}
	for (let u of [-1, 1]) {
		let f = -.45 * Math.sin(a.stride + (u > 0 ? Math.PI : 0)) * (1 - a.look), p = d(u * .4, 1.8, .08), h = t(p, t(n(l, -.5 * Math.cos(f)), n(o, .5 * Math.sin(f)))), g = f + .35, _ = t(h, t(n(l, -.48 * Math.cos(g)), n(o, .48 * Math.sin(g))));
		F(r, p, h, .11, .09, 9, m), F(r, h, _, .09, .07, 9, m), oa(r, h, c, l, o, [
			.09,
			.09,
			.09
		], m, 5, 8);
		let v = s(e(_, h));
		oa(r, t(_, n(v, .08)), c, v, s(i(c, v)), [
			.05,
			.11,
			.06
		], m, 5, 8);
	}
}
//#endregion
//#region src/sky/constellations.ts
var ca = [
	[5191, 5054],
	[5054, 4905],
	[4905, 4660],
	[4660, 4301],
	[4301, 4295],
	[4295, 4554],
	[4554, 4660],
	[4554, 4518],
	[4518, 4377],
	[4377, 4375],
	[4518, 4335],
	[4335, 4069],
	[4069, 4033],
	[4301, 3757],
	[3757, 3323],
	[3323, 3888],
	[3888, 4295],
	[3888, 3775],
	[3775, 3569],
	[3775, 3594],
	[424, 6789],
	[6789, 6322],
	[6322, 5903],
	[5903, 5563],
	[5563, 5735],
	[5735, 6116],
	[6116, 5903],
	[542, 403],
	[403, 264],
	[264, 168],
	[168, 21],
	[8162, 8238],
	[8238, 8974],
	[8974, 8694],
	[8694, 8465],
	[8465, 8162],
	[8238, 8694],
	[7924, 7796],
	[7796, 7615],
	[7615, 7417],
	[7328, 7420],
	[7420, 7528],
	[7528, 7796],
	[7796, 7949],
	[7949, 8115],
	[7001, 7056],
	[7056, 7106],
	[7106, 7178],
	[7178, 7139],
	[7139, 7056],
	[7602, 7557],
	[7557, 7525],
	[7557, 7377],
	[7377, 7236],
	[7377, 7235],
	[7235, 7176],
	[7377, 7570],
	[7570, 7710],
	[6324, 6212],
	[6212, 6220],
	[6220, 6418],
	[6418, 6324],
	[6212, 6148],
	[6148, 6095],
	[6324, 6410],
	[6410, 6406],
	[6410, 6526],
	[6526, 6623],
	[6623, 6703],
	[6703, 6779],
	[6418, 6485],
	[6485, 6695],
	[6695, 6588],
	[6220, 6168],
	[6168, 6092],
	[6092, 6023],
	[5340, 5506],
	[5506, 5681],
	[5681, 5602],
	[5602, 5435],
	[5435, 5429],
	[5429, 5340],
	[5340, 5235],
	[5340, 5478],
	[5778, 5747],
	[5747, 5793],
	[5793, 5849],
	[5849, 5889],
	[5889, 5947],
	[3873, 3905],
	[3905, 4031],
	[4031, 4057],
	[4057, 3975],
	[3975, 3982],
	[3982, 4359],
	[4359, 4534],
	[4534, 4357],
	[4357, 4057],
	[4932, 4910],
	[4910, 4825],
	[4825, 4689],
	[4689, 4540],
	[4825, 4963],
	[4963, 5056],
	[5056, 5338],
	[5338, 5487],
	[4910, 5107],
	[5107, 5264],
	[5264, 5511],
	[5928, 5944],
	[5944, 5953],
	[5953, 5984],
	[5953, 6084],
	[6084, 6134],
	[6134, 6165],
	[6165, 6241],
	[6241, 6247],
	[6247, 6271],
	[6271, 6380],
	[6380, 6553],
	[6553, 6615],
	[6615, 6580],
	[6580, 6527],
	[6527, 6508],
	[6746, 6859],
	[6859, 6913],
	[6913, 7039],
	[7039, 7121],
	[7121, 7234],
	[7234, 7194],
	[7194, 6879],
	[6879, 6746],
	[6859, 6879],
	[6859, 7039],
	[7039, 7194],
	[7754, 7776],
	[7776, 7936],
	[7936, 7980],
	[7980, 8080],
	[8080, 8204],
	[8204, 8322],
	[8322, 8278],
	[8278, 8167],
	[8167, 8075],
	[8075, 7754],
	[7950, 8232],
	[8232, 8414],
	[8414, 8518],
	[8518, 8559],
	[8559, 8597],
	[8559, 8539],
	[8232, 8418],
	[8414, 8499],
	[8499, 8698],
	[8698, 8679],
	[8679, 8709],
	[8698, 8834],
	[8834, 8841],
	[8841, 8892],
	[8892, 8812],
	[8781, 8775],
	[8775, 15],
	[15, 39],
	[39, 8781],
	[8781, 8634],
	[8634, 8450],
	[8450, 8308],
	[8775, 8650],
	[8650, 8454],
	[8775, 8684],
	[8684, 8667],
	[8667, 8430],
	[8430, 8315],
	[15, 165],
	[165, 337],
	[337, 603],
	[337, 269],
	[269, 226],
	[834, 915],
	[915, 1017],
	[1017, 1122],
	[1122, 1135],
	[1135, 1220],
	[1220, 1228],
	[1228, 1203],
	[1203, 1131],
	[1017, 941],
	[941, 936],
	[936, 921],
	[1708, 2088],
	[2088, 2095],
	[2095, 1791],
	[1791, 1577],
	[1577, 1708],
	[1708, 1605],
	[1605, 1612],
	[1612, 1641],
	[1791, 1497],
	[1497, 1409],
	[1409, 1373],
	[1373, 1346],
	[1346, 1412],
	[1412, 1457],
	[1457, 1910],
	[1346, 1239],
	[1239, 1030],
	[2891, 2697],
	[2697, 2473],
	[2473, 2286],
	[2286, 2216],
	[2697, 2540],
	[2473, 2343],
	[2697, 2821],
	[2821, 2905],
	[2905, 2990],
	[2905, 2777],
	[2777, 2650],
	[2650, 2421],
	[2777, 2763],
	[2763, 2484],
	[2061, 1948],
	[1948, 1903],
	[1903, 1852],
	[1852, 1790],
	[1948, 2004],
	[1852, 1713],
	[2061, 1879],
	[1879, 1790],
	[1790, 1543],
	[1543, 1544],
	[1544, 1570],
	[1543, 1552],
	[1552, 1567],
	[1567, 1601],
	[2061, 2124],
	[2124, 2199],
	[2199, 2159],
	[2159, 2047],
	[2294, 2491],
	[2491, 2653],
	[2653, 2693],
	[2693, 2827],
	[2693, 2618],
	[2491, 2596],
	[2596, 2657],
	[2657, 2574],
	[2943, 2845],
	[3249, 3461],
	[3461, 3449],
	[3449, 3475],
	[3461, 3572],
	[6536, 6705],
	[6705, 6688],
	[6688, 6555],
	[6555, 6536],
	[6688, 7310],
	[7310, 6927],
	[6927, 6396],
	[6396, 6132],
	[6132, 5986],
	[5986, 5744],
	[5744, 5291],
	[5291, 4787],
	[4787, 4434],
	[7310, 7582],
	[6556, 6299],
	[6299, 6149],
	[6149, 6056],
	[6056, 6075],
	[6075, 6175],
	[6175, 6378],
	[6378, 6698],
	[6698, 6629],
	[6629, 6603],
	[6603, 6556],
	[6378, 6453],
	[8852, 8916],
	[8916, 8969],
	[8969, 8984],
	[8984, 8911],
	[8911, 8852],
	[8969, 9072],
	[9072, 224],
	[224, 294],
	[294, 434],
	[434, 489],
	[489, 596],
	[596, 510],
	[510, 437],
	[437, 360],
	[360, 383],
	[383, 352],
	[352, 360],
	[838, 617],
	[617, 553],
	[553, 546],
	[544, 622],
	[622, 664],
	[664, 544],
	[1702, 1865],
	[1865, 1829],
	[1829, 1654],
	[1654, 1702],
	[1865, 1998],
	[1998, 2085],
	[2085, 2035],
	[2035, 1983],
	[1983, 1829],
	[1702, 1756],
	[1702, 1705],
	[4623, 4630],
	[4630, 4662],
	[4662, 4757],
	[4757, 4786],
	[4786, 4630],
	[5603, 5531],
	[5531, 5685],
	[5685, 5787],
	[5787, 5531],
	[5787, 5794],
	[5794, 5812],
	[5867, 5933],
	[5933, 5879],
	[5879, 5867],
	[5867, 5788],
	[5788, 5854],
	[5854, 5892],
	[5892, 5881],
	[6561, 6869],
	[6869, 7141],
	[7882, 7906],
	[7906, 7948],
	[7948, 7928],
	[7928, 7882],
	[7882, 7852],
	[7635, 7536],
	[7536, 7479],
	[7536, 7488],
	[911, 804],
	[804, 779],
	[779, 681],
	[681, 539],
	[539, 509],
	[509, 188],
	[188, 74],
	[74, 334],
	[334, 402],
	[402, 539],
	[911, 896],
	[896, 813],
	[813, 718],
	[718, 804],
	[3410, 3418],
	[3418, 3454],
	[3454, 3492],
	[3492, 3482],
	[3482, 3410],
	[3482, 3547],
	[3547, 3665],
	[3665, 3845],
	[3845, 3748],
	[3748, 3903],
	[3903, 3994],
	[3994, 4094],
	[4094, 4232],
	[4232, 4450],
	[4450, 4552],
	[4552, 5020],
	[5020, 5287],
	[8728, 8720],
	[8720, 8695],
	[8695, 8576],
	[8576, 8431],
	[8431, 8628],
	[8628, 8728],
	[4915, 4785]
], la = [
	{
		name: "Ursa Major",
		hr: 4295
	},
	{
		name: "Ursa Minor",
		hr: 5903
	},
	{
		name: "Cassiopeia",
		hr: 264
	},
	{
		name: "Cepheus",
		hr: 8694
	},
	{
		name: "Cygnus",
		hr: 7796
	},
	{
		name: "Lyra",
		hr: 7139
	},
	{
		name: "Aquila",
		hr: 7377
	},
	{
		name: "Hercules",
		hr: 6324
	},
	{
		name: "Bootes",
		hr: 5506
	},
	{
		name: "Corona Borealis",
		hr: 5849
	},
	{
		name: "Leo",
		hr: 4057
	},
	{
		name: "Virgo",
		hr: 5107
	},
	{
		name: "Scorpius",
		hr: 6241
	},
	{
		name: "Sagittarius",
		hr: 7039
	},
	{
		name: "Capricornus",
		hr: 8075
	},
	{
		name: "Aquarius",
		hr: 8499
	},
	{
		name: "Pegasus",
		hr: 8781
	},
	{
		name: "Andromeda",
		hr: 269
	},
	{
		name: "Perseus",
		hr: 1135
	},
	{
		name: "Auriga",
		hr: 1641
	},
	{
		name: "Taurus",
		hr: 1409
	},
	{
		name: "Gemini",
		hr: 2650
	},
	{
		name: "Orion",
		hr: 1903
	},
	{
		name: "Canis Major",
		hr: 2653
	},
	{
		name: "Canis Minor",
		hr: 2943
	},
	{
		name: "Cancer",
		hr: 3461
	},
	{
		name: "Draco",
		hr: 6396
	},
	{
		name: "Ophiuchus",
		hr: 6175
	},
	{
		name: "Pisces",
		hr: 224
	},
	{
		name: "Aries",
		hr: 617
	},
	{
		name: "Triangulum",
		hr: 622
	},
	{
		name: "Lepus",
		hr: 1865
	},
	{
		name: "Corvus",
		hr: 4630
	},
	{
		name: "Libra",
		hr: 5531
	},
	{
		name: "Serpens",
		hr: 5892
	},
	{
		name: "Delphinus",
		hr: 7882
	},
	{
		name: "Sagitta",
		hr: 7536
	},
	{
		name: "Cetus",
		hr: 681
	},
	{
		name: "Hydra",
		hr: 3994
	},
	{
		name: "Piscis Austrinus",
		hr: 8576
	},
	{
		name: "Canes Venatici",
		hr: 4915
	}
], Z = Math.PI / 180, ua = Z / 3600, da = 2 * Math.PI, fa = 149597870.7, pa = 6378.14, ma = .0057755183, ha = 69.184 / 86400, ga = 84381.448 * ua, _a = (e) => e - da * Math.floor(e / da), va = (e, t) => e[0] * t[0] + e[1] * t[1] + e[2] * t[2], ya = (e, t) => [
	e[0] - t[0],
	e[1] - t[1],
	e[2] - t[2]
], ba = (e, t) => [
	e[0] * t,
	e[1] * t,
	e[2] * t
], xa = (e) => Math.hypot(e[0], e[1], e[2]), Sa = (e, t) => Math.acos(Math.min(1, Math.max(-1, va(e, t) / (xa(e) * xa(t))))), Ca = (e) => [
	e[0],
	e[3],
	e[6],
	e[1],
	e[4],
	e[7],
	e[2],
	e[5],
	e[8]
], wa = (e) => (e + ha - 2451545) / 36525;
function Ta(e, t) {
	let n = [];
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n.push(e[3 * r] * t[i] + e[3 * r + 1] * t[3 + i] + e[3 * r + 2] * t[6 + i]);
	return n;
}
function Ea(e, t) {
	return [
		e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
		e[3] * t[0] + e[4] * t[1] + e[5] * t[2],
		e[6] * t[0] + e[7] * t[1] + e[8] * t[2]
	];
}
function Da(e, t) {
	let n = Math.cos(t);
	return [
		n * Math.cos(e),
		n * Math.sin(e),
		Math.sin(t)
	];
}
function Oa(e) {
	let t = xa(e);
	return {
		ra: _a(Math.atan2(e[1], e[0])),
		dec: Math.asin(e[2] / t),
		dist: t
	};
}
function ka(e) {
	return (84381.448 - (46.815 + (59e-5 - .001813 * e) * e) * e) * ua;
}
function Aa(e, t) {
	let n = Math.cos(t), r = Math.sin(t);
	return [
		e[0],
		n * e[1] - r * e[2],
		r * e[1] + n * e[2]
	];
}
function ja(e) {
	return e.getTime() / 864e5 + 2440587.5;
}
function Ma(e) {
	let t = e - 2451545, n = t / 36525;
	return _a((280.46061837 + 360.98564736629 * t + (387933e-9 - n / 3871e4) * n * n) * Z);
}
function Na(e, t) {
	return _a(Ma(e) + t * Z);
}
function Pa(e) {
	let t = wa(e), n = (2306.2181 + (.30188 + .017998 * t) * t) * t * ua, r = (2306.2181 + (1.09468 + .018203 * t) * t) * t * ua, i = (2004.3109 - (.42665 + .041833 * t) * t) * t * ua, [a, o, s, c, l, u] = [
		Math.cos(n),
		Math.sin(n),
		Math.cos(r),
		Math.sin(r),
		Math.cos(i),
		Math.sin(i)
	];
	return [
		a * l * s - o * c,
		-o * l * s - a * c,
		-u * s,
		a * l * c + o * s,
		-o * l * c + a * s,
		-u * c,
		a * u,
		-o * u,
		l
	];
}
function Fa(e) {
	let t = wa(e), n = (357.52911 + (35999.05029 - 1537e-7 * t) * t) * Z, r = .016708634 - (42037e-9 + 1.267e-7 * t) * t, i = (1.914602 - (.004817 + 14e-6 * t) * t) * Math.sin(n) + (.019993 - 101e-6 * t) * Math.sin(2 * n) + 289e-6 * Math.sin(3 * n), a = 1.000001018 * (1 - r * r) / (1 + r * Math.cos(n + i * Z)), o = _a((280.46646 + (36000.76983 + 3032e-7 * t) * t + i) * Z - 20.4898 * ua / a), { ra: s, dec: c } = Oa(Aa(Da(o, 0), ka(t)));
	return {
		ra: s,
		dec: c,
		lon: o,
		distAU: a
	};
}
var Ia = [
	[
		0,
		0,
		1,
		0,
		6288774,
		-20905355
	],
	[
		2,
		0,
		-1,
		0,
		1274027,
		-3699111
	],
	[
		2,
		0,
		0,
		0,
		658314,
		-2955968
	],
	[
		0,
		0,
		2,
		0,
		213618,
		-569925
	],
	[
		0,
		1,
		0,
		0,
		-185116,
		48888
	],
	[
		0,
		0,
		0,
		2,
		-114332,
		-3149
	],
	[
		2,
		0,
		-2,
		0,
		58793,
		246158
	],
	[
		2,
		-1,
		-1,
		0,
		57066,
		-152138
	],
	[
		2,
		0,
		1,
		0,
		53322,
		-170733
	],
	[
		2,
		-1,
		0,
		0,
		45758,
		-204586
	],
	[
		0,
		1,
		-1,
		0,
		-40923,
		-129620
	],
	[
		1,
		0,
		0,
		0,
		-34720,
		108743
	],
	[
		0,
		1,
		1,
		0,
		-30383,
		104755
	],
	[
		2,
		0,
		0,
		-2,
		15327,
		10321
	],
	[
		0,
		0,
		1,
		2,
		-12528,
		0
	],
	[
		0,
		0,
		1,
		-2,
		10980,
		79661
	],
	[
		4,
		0,
		-1,
		0,
		10675,
		-34782
	],
	[
		0,
		0,
		3,
		0,
		10034,
		-23210
	],
	[
		4,
		0,
		-2,
		0,
		8548,
		-21636
	],
	[
		2,
		1,
		-1,
		0,
		-7888,
		24208
	],
	[
		2,
		1,
		0,
		0,
		-6766,
		30824
	],
	[
		1,
		0,
		-1,
		0,
		-5163,
		-8379
	],
	[
		1,
		1,
		0,
		0,
		4987,
		-16675
	],
	[
		2,
		-1,
		1,
		0,
		4036,
		-12831
	],
	[
		2,
		0,
		2,
		0,
		3994,
		-10445
	],
	[
		4,
		0,
		0,
		0,
		3861,
		-11650
	],
	[
		2,
		0,
		-3,
		0,
		3665,
		14403
	],
	[
		0,
		1,
		-2,
		0,
		-2689,
		-7003
	],
	[
		2,
		0,
		-1,
		2,
		-2602,
		0
	],
	[
		2,
		-1,
		-2,
		0,
		2390,
		10056
	],
	[
		1,
		0,
		1,
		0,
		-2348,
		6322
	],
	[
		2,
		-2,
		0,
		0,
		2236,
		-9884
	],
	[
		0,
		1,
		2,
		0,
		-2120,
		5751
	],
	[
		0,
		2,
		0,
		0,
		-2069,
		0
	],
	[
		2,
		-2,
		-1,
		0,
		2048,
		-4950
	],
	[
		2,
		0,
		1,
		-2,
		-1773,
		4130
	],
	[
		2,
		0,
		0,
		2,
		-1595,
		0
	],
	[
		4,
		-1,
		-1,
		0,
		1215,
		-3958
	],
	[
		0,
		0,
		2,
		2,
		-1110,
		0
	]
], La = [
	[
		0,
		0,
		0,
		1,
		5128122
	],
	[
		0,
		0,
		1,
		1,
		280602
	],
	[
		0,
		0,
		1,
		-1,
		277693
	],
	[
		2,
		0,
		0,
		-1,
		173237
	],
	[
		2,
		0,
		-1,
		1,
		55413
	],
	[
		2,
		0,
		-1,
		-1,
		46271
	],
	[
		2,
		0,
		0,
		1,
		32573
	],
	[
		0,
		0,
		2,
		1,
		17198
	],
	[
		2,
		0,
		1,
		-1,
		9266
	],
	[
		0,
		0,
		2,
		-1,
		8822
	],
	[
		2,
		-1,
		0,
		-1,
		8216
	],
	[
		2,
		0,
		-2,
		-1,
		4324
	],
	[
		2,
		0,
		1,
		1,
		4200
	],
	[
		2,
		1,
		0,
		-1,
		-3359
	],
	[
		2,
		-1,
		-1,
		1,
		2463
	],
	[
		2,
		-1,
		0,
		1,
		2211
	],
	[
		2,
		-1,
		-1,
		-1,
		2065
	],
	[
		0,
		1,
		-1,
		-1,
		-1870
	],
	[
		4,
		0,
		-1,
		-1,
		1828
	],
	[
		0,
		1,
		0,
		1,
		-1794
	],
	[
		0,
		0,
		0,
		3,
		-1749
	],
	[
		0,
		1,
		-1,
		1,
		-1565
	],
	[
		1,
		0,
		0,
		1,
		-1491
	],
	[
		0,
		1,
		1,
		1,
		-1475
	],
	[
		0,
		1,
		1,
		-1,
		-1410
	],
	[
		0,
		1,
		0,
		-1,
		-1344
	],
	[
		1,
		0,
		0,
		-1,
		-1335
	],
	[
		0,
		0,
		3,
		1,
		1107
	],
	[
		4,
		0,
		0,
		-1,
		1021
	]
];
function Ra(e) {
	let t = wa(e), n = 218.3164477 + (481267.88123421 + (-.0015786 + (1 / 538841 - t / 65194e3) * t) * t) * t, r = 297.8501921 + (445267.1114034 + (-.0018819 + (1 / 545868 - t / 113065e3) * t) * t) * t, i = 357.5291092 + (35999.0502909 + (-1536e-7 + t / 2449e4) * t) * t, a = 134.9633964 + (477198.8675055 + (.0087414 + (1 / 69699 - t / 14712e3) * t) * t) * t, o = 93.272095 + (483202.0175233 + (-.0036539 + (-1 / 3526e3 + t / 86331e4) * t) * t) * t, s = 1 - (.002516 + 74e-7 * t) * t, c = 3958 * Math.sin((119.75 + 131.849 * t) * Z) + 1962 * Math.sin((n - o) * Z), l = -2235 * Math.sin(n * Z), u = 0;
	for (let [e, t, n, l, d, f] of Ia) {
		let p = (e * r + t * i + n * a + l * o) * Z, m = s ** Math.abs(t);
		c += d * m * Math.sin(p), u += f * m * Math.cos(p);
	}
	for (let [e, t, n, c, u] of La) l += u * s ** Math.abs(t) * Math.sin((e * r + t * i + n * a + c * o) * Z);
	let { ra: d, dec: f } = Oa(Aa(Da((n + c / 1e6) * Z, l / 1e6 * Z), ka(t)));
	return {
		ra: d,
		dec: f,
		distKm: 385000.56 + u / 1e3
	};
}
function za(e, t, n, r, i) {
	let a = Math.atan(.99664719 * Math.tan(r)), o = pa * Math.cos(a), s = [
		o * Math.cos(i),
		o * Math.sin(i),
		pa * .99664719 * Math.sin(a)
	], c = Oa(ya(ba(Da(e, t), n), s));
	return {
		ra: c.ra,
		dec: c.dec,
		distKm: c.dist
	};
}
var Ba = [
	1.00000261,
	.01671123,
	-1531e-8,
	100.46457166,
	102.93768193,
	0,
	562e-8,
	-4392e-8,
	-.01294668,
	35999.37244981,
	.32327364,
	0
], Va = [
	{
		name: "Mercury",
		elements: [
			.38709927,
			.20563593,
			7.00497902,
			252.2503235,
			77.45779628,
			48.33076593,
			37e-8,
			1906e-8,
			-.00594749,
			149472.67411175,
			.16047689,
			-.12534081
		],
		mag: (e) => -.613 + e * (.06328 + e * (-.0016336 + e * (33644e-9 + e * (-3.4265e-7 + e * (1.6893e-9 - 30334e-16 * e)))))
	},
	{
		name: "Venus",
		elements: [
			.72333566,
			.00677672,
			3.39467605,
			181.9790995,
			131.60246718,
			76.67984255,
			39e-7,
			-4107e-8,
			-7889e-7,
			58517.81538729,
			.00268329,
			-.27769418
		],
		mag: (e) => e < 163.7 ? -4.384 + e * (-.001044 + e * (3687e-7 + e * (-2814e-9 + 8.938e-9 * e))) : 236.05828 + e * (-2.81914 + .00839034 * e)
	},
	{
		name: "Mars",
		elements: [
			1.52371034,
			.0933941,
			1.84969142,
			-4.55343205,
			-23.94362959,
			49.55953891,
			1847e-8,
			7882e-8,
			-.00813131,
			19140.30268499,
			.44441088,
			-.29257343
		],
		mag: (e) => -1.601 + e * (.02267 - 1302e-7 * e)
	},
	{
		name: "Jupiter",
		elements: [
			5.202887,
			.04838624,
			1.30439695,
			34.39644051,
			14.72847983,
			100.47390909,
			-11607e-8,
			-13253e-8,
			-.00183714,
			3034.74612775,
			.21252668,
			.20469106
		],
		mag: (e) => -9.395 + e * (-37e-5 + 616e-6 * e)
	},
	{
		name: "Saturn",
		elements: [
			9.53667594,
			.05386179,
			2.48599187,
			49.95424423,
			92.59887831,
			113.66242448,
			-.0012506,
			-50991e-8,
			.00193609,
			1222.49362201,
			-.41897216,
			-.28867794
		],
		mag: (e, t) => -8.914 - 1.825 * t + .026 * e - .378 * t * Math.exp(-2.25 * e)
	}
], Ha = Da(40.589 * Z, 83.537 * Z);
function Ua(e, t) {
	let [n, r, i, a, o, s] = e.slice(0, 6).map((n, r) => n + e[r + 6] * t), c = _a((a - o) * Z + Math.PI) - Math.PI, l = c + r * Math.sin(c);
	for (let e = 0; e < 5; e++) l -= (l - r * Math.sin(l) - c) / (1 - r * Math.cos(l));
	let u = n * (Math.cos(l) - r), d = n * Math.sqrt(1 - r * r) * Math.sin(l), f = (o - s) * Z, [p, m, h, g, _, v] = [
		Math.cos(f),
		Math.sin(f),
		Math.cos(s * Z),
		Math.sin(s * Z),
		Math.cos(i * Z),
		Math.sin(i * Z)
	];
	return Aa([
		(p * h - m * g * _) * u - (m * h + p * g * _) * d,
		(p * g + m * h * _) * u + (p * h * _ - m * g) * d,
		m * v * u + p * v * d
	], ga);
}
function Wa(e) {
	let t = wa(e), n = Pa(e);
	return Va.map(({ name: e, elements: r, mag: i }) => {
		let a = xa(ya(Ua(r, t), Ua(Ba, t))) * ma, o = t - a / 36525, s = Ua(r, o), c = ya(s, Ua(Ba, o)), l = Sa(s, c) / Z, u = Math.abs(va(Ha, c)) / xa(c), { ra: d, dec: f, dist: p } = Oa(Ea(n, c));
		return {
			name: e,
			ra: d,
			dec: f,
			distAU: p,
			mag: 5 * Math.log10(xa(s) * p) + i(l, u)
		};
	});
}
function Ga(e, t, n, r) {
	let i = r - e, a = Math.sin(n) * Math.sin(t) + Math.cos(n) * Math.cos(t) * Math.cos(i), o = Math.atan2(-Math.cos(t) * Math.sin(i), Math.cos(n) * Math.sin(t) - Math.sin(n) * Math.cos(t) * Math.cos(i));
	return {
		alt: Math.asin(Math.min(1, Math.max(-1, a))),
		az: _a(o)
	};
}
function Ka(e, t) {
	return [
		Math.cos(e) * Math.sin(t),
		Math.sin(e),
		-Math.cos(e) * Math.cos(t)
	];
}
function qa(e, t) {
	let [n, r, i, a] = [
		Math.cos(e),
		Math.sin(e),
		Math.cos(t),
		Math.sin(t)
	];
	return [
		-a,
		i,
		0,
		n * i,
		n * a,
		r,
		r * i,
		r * a,
		-n
	];
}
var Ja = [
	-.0548755604,
	-.8734370902,
	-.4838350155,
	.4941094279,
	-.44482963,
	.7469822445,
	-.867666149,
	-.1980763734,
	.4559837762
];
function Ya(e) {
	let t = Math.max(e / Z, -1), n = Math.min(1, Math.max(0, (e / Z + 5) / 4));
	return Math.max(0, 1.02 / Math.tan((t + 10.3 / (t + 5.11)) * Z)) * n * (Z / 60);
}
function Xa(e, t) {
	let n = ja(e), r = t.lat * Z, i = Na(n, t.lon), a = qa(r, i), o = Ta(a, Pa(n)), s = (e, t) => {
		let n = Ga(e, t, r, i), a = n.alt + Ya(n.alt);
		return {
			dir: Ka(a, n.az),
			alt: a
		};
	}, c = Fa(n), l = Ra(n), u = za(l.ra, l.dec, l.distKm, r, i), d = ya(ba(Da(c.ra, c.dec), c.distAU * fa), ba(Da(l.ra, l.dec), l.distKm)), f = ba(d, 1 / xa(d)), p = (1 - va(f, Da(u.ra, u.dec))) / 2;
	return {
		jd: n,
		lst: i,
		j2000ToWorld: o,
		galacticToWorld: Ta(o, Ca(Ja)),
		sun: s(c.ra, c.dec),
		moon: {
			...s(u.ra, u.dec),
			illuminated: p,
			sunDir: Ea(a, f),
			distKm: u.distKm
		},
		planets: Wa(n).map((e) => ({
			name: e.name,
			...s(e.ra, e.dec),
			mag: e.mag
		}))
	};
}
//#endregion
//#region src/sky/night.ts
var Za = 6e4, Qa = Math.PI / 180, $a = class {
	start = Date.now();
	key = "";
	moment = 0;
	moonless = !1;
	now(e, t) {
		let n = `${e.lat},${e.lon},${t}`;
		return n !== this.key && (this.key = n, this.start = Date.now(), this.moment = eo(e, t, this.start)), to(Xa(new Date(this.moment + Date.now() - this.start), e), this.moonless);
	}
};
function eo(e, t, n) {
	let r = (t) => Xa(new Date(t), e).sun.alt / Qa, i = r(n);
	if (t === "night" && i < -15 || t === "day" && i > 12) return n;
	let a = 864e5, o = Math.floor((n + e.lon / 360 * a) / a) * a + a / 2 - e.lon / 360 * a;
	if (t === "day") return o + 150 * Za;
	if (t === "night") return o + 630 * Za;
	let s = o;
	for (; s < o + 720 * Za && r(s) > -5;) s += 5 * Za;
	return s;
}
function to(e, t) {
	let n = !t && e.moon.alt > -.01, r = n ? no(-.01, .2, e.moon.alt) : 0, i = e.moon.illuminated ** 2.3 * r, a = e.sun.alt, o = no(-.12, .1, a), s = no(-.32, -.05, a) * (1 - o), c = (e) => [
		e[0],
		e[3],
		e[6],
		e[1],
		e[4],
		e[7],
		e[2],
		e[5],
		e[8]
	], l = [
		.012 * i,
		.0135 * i,
		.018 * i
	], u = [
		.35 * o,
		.33 * o,
		.29 * o
	], d = o > .02, f = [
		.0012 + .003 * i + .014 * s + .07 * o,
		.0016 + .0038 * i + .018 * s + .08 * o,
		.0032 + .0065 * i + .036 * s + .1 * o
	], p = 6.3 - 1.8 * i - 5 * s - 12 * o;
	return {
		sky: e,
		starsToWorld: e.j2000ToWorld,
		worldToGalaxy: c(e.galacticToWorld),
		moon: {
			dir: e.moon.dir,
			lit: e.moon.illuminated,
			sunDir: e.moon.sunDir,
			radius: 1737.4 / e.moon.distKm,
			up: n
		},
		sunDir: e.sun.dir,
		sunAlt: a,
		light: {
			dir: d ? e.sun.dir : e.moon.dir,
			colour: d ? u : l,
			ambient: f
		},
		faintest: p,
		milkyWay: Math.max(0, 1 - .85 * i - 2 * s - 3 * o),
		skyGlow: i
	};
}
function no(e, t, n) {
	let r = Math.min(Math.max((n - e) / (t - e), 0), 1);
	return r * r * (3 - 2 * r);
}
//#endregion
//#region src/sky/stars.ts
function ro(e) {
	let t = Math.min(Math.max(e, -.4), 2);
	return 4600 * (1 / (.92 * t + 1.7) + 1 / (.92 * t + .62));
}
var io = .5;
function ao(e, t = 1) {
	let n = Math.min(Math.max(ro(e), 1667), 25e3), r = 1e3 / n, i = n <= 4e3 ? ((-.2661239 * r - .2343589) * r + .8776956) * r + .17991 : ((-3.0258469 * r + 2.1070379) * r + .2226347) * r + .24039, a = n <= 2222 ? ((-1.1063814 * i - 1.3481102) * i + 2.18555832) * i - .20219683 : n <= 4e3 ? ((-.9549476 * i - 1.37418593) * i + 2.09137015) * i - .16748867 : ((3.081758 * i - 5.8733867) * i + 3.75112997) * i - .37001483, o = i / a, s = (1 - i - a) / a;
	return [
		3.2404542 * o - 1.5371385 - .4985314 * s,
		-.969266 * o + 1.8760108 + .041556 * s,
		.0556434 * o - .2040259 + 1.0572252 * s
	].map((e) => Math.max(0, 1 + t * (e - 1)));
}
//#endregion
//#region src/render/Renderer.ts
var Q = "rgba16float", oo = "rg16float", so = "depth32float", co = "rgba16float", lo = "rgba32float", uo = [
	[
		64,
		68,
		2e-4
	],
	[
		124,
		140,
		2e-4
	],
	[
		144,
		184,
		.001
	],
	[
		185,
		186,
		2e-4
	],
	[
		188,
		220,
		2e-4
	]
], fo = 896, po = 24, mo = 6, ho = 3, go = 32768, _o = 64, vo = .3, yo = 12e-5, bo = 15e-5, xo = 32, So = 40, Co = s([
	.6,
	.45,
	.66
]), wo = {
	night: {
		sky: [
			.005,
			.006,
			.01
		],
		stars: 0,
		sun: Co,
		sunColour: [
			0,
			0,
			0
		]
	},
	dusk: {
		sky: [
			.012,
			.016,
			.032
		],
		stars: 0,
		sun: Co,
		sunColour: [
			.012,
			.015,
			.028
		]
	},
	day: {
		sky: [
			.045,
			.045,
			.048
		],
		stars: 0,
		sun: Co,
		sunColour: [
			.07,
			.066,
			.058
		]
	}
}, To = [
	"night",
	"dusk",
	"day"
], Eo = {
	Mercury: [
		.95,
		.9,
		.85
	],
	Venus: [
		1,
		.97,
		.9
	],
	Mars: [
		1,
		.62,
		.42
	],
	Jupiter: [
		1,
		.95,
		.86
	],
	Saturn: [
		1,
		.9,
		.72
	]
}, Do = 5, Oo = class {
	device;
	context;
	format;
	logs;
	detail;
	frameBuf;
	frameData = /* @__PURE__ */ new ArrayBuffer(fo);
	bbBuf;
	lightsBuf;
	vertexBuf;
	vertexCount;
	stillCount;
	clearings;
	fades = /* @__PURE__ */ new Float32Array(32);
	logTemplateBuf;
	logVertexCount;
	propBuf;
	propVertexCount = 0;
	linear;
	flameNoise;
	repeat;
	carryPipeline;
	carryBuf;
	carryData = /* @__PURE__ */ new Float32Array(8);
	carried = [];
	carryGroups = [];
	carrySide = 0;
	carryTime = 0;
	carryRenewals = [NaN, NaN];
	bbTable;
	match = null;
	lighting = {
		lamps: 0,
		candles: !0,
		time: "night"
	};
	sky = new $a();
	constellations = !1;
	night = null;
	skyAge = Infinity;
	starPipeline;
	linePipeline;
	starGroup;
	starBuf = null;
	starCount = 0;
	lineBuf = null;
	lineCount = 0;
	labelStars = [];
	lightsPipeline;
	lightFieldPipeline;
	scenePipeline;
	keepPipeline;
	relightPipeline;
	relightGroup = null;
	kept = null;
	keptFresh = !1;
	keptView = /* @__PURE__ */ new Float32Array(16);
	keptFrame = new Float32Array(fo / 4);
	logPipeline;
	volumePipeline;
	downKarisPipeline;
	downPipeline;
	upPipeline;
	combinePipeline;
	compositePipeline;
	fxaaPipeline;
	texSampLayout;
	logGroup;
	sparks;
	steam;
	kettle = !1;
	smoothEdges = !0;
	overlay = {
		grid: !1,
		flow: !1,
		slice: 0
	};
	overlayBuf;
	overlayLayout;
	overlayPipelines;
	overlayGroup = null;
	adaptPipeline;
	adaptBuf;
	adaptGroup = null;
	historyValid = !1;
	historyIndex = 0;
	lastViewProj = /* @__PURE__ */ new Float32Array(16);
	sim = null;
	lightField = null;
	lightsGroup = null;
	lightFieldGroup = null;
	sceneGroup = null;
	volumeGroups = [];
	compositeGroup = null;
	targets = null;
	frameIndex = 0;
	constructor(e, t, n, r, i) {
		this.device = e, this.context = t, this.format = n, this.logs = r, this.detail = i, this.frameBuf = e.createBuffer({
			label: "frame",
			size: fo,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		});
		let a = Fe();
		this.bbTable = a, this.bbBuf = e.createBuffer({
			label: "blackbody",
			size: a.byteLength,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
		}), e.queue.writeBuffer(this.bbBuf, 0, a), this.lightsBuf = e.createBuffer({
			label: "fire lights",
			size: 768,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
		});
		let o = jr(r.room, i), { vertices: s, still: c } = Er(o.vertices);
		this.clearings = o.clearings, this.vertexCount = s.length / 12, this.stillCount = c, this.vertexBuf = e.createBuffer({
			label: "scene vertices",
			size: s.byteLength,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		}), e.queue.writeBuffer(this.vertexBuf, 0, s);
		let l = zr();
		this.logVertexCount = l.length / 4, this.logTemplateBuf = e.createBuffer({
			label: "log template",
			size: l.byteLength,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		}), e.queue.writeBuffer(this.logTemplateBuf, 0, l), this.propBuf = e.createBuffer({
			label: "props",
			size: go * 12 * 4,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		}), this.linear = e.createSampler({
			magFilter: "linear",
			minFilter: "linear",
			addressModeU: "clamp-to-edge",
			addressModeV: "clamp-to-edge",
			addressModeW: "clamp-to-edge"
		});
		let u = (t, ...n) => e.createShaderModule({
			label: t,
			code: n.join("\n")
		});
		this.flameNoise = e.createTexture({
			label: "flame noise",
			size: [
				_o,
				_o,
				_o
			],
			dimension: "3d",
			format: "rgba16float",
			usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING
		}), this.repeat = e.createSampler({
			magFilter: "linear",
			minFilter: "linear",
			addressModeU: "repeat",
			addressModeV: "repeat",
			addressModeW: "repeat"
		});
		let d = e.createComputePipeline({
			label: "flame noise",
			layout: "auto",
			compute: {
				module: u("flame noise", oe),
				entryPoint: "main"
			}
		}), f = e.createCommandEncoder({ label: "flame noise" }), p = f.beginComputePass({ label: "flame noise" });
		p.setPipeline(d), p.setBindGroup(0, e.createBindGroup({
			layout: d.getBindGroupLayout(0),
			entries: [{
				binding: 0,
				resource: this.flameNoise.createView()
			}]
		})), p.dispatchWorkgroups(_o / 4, _o / 4, _o / 4), p.end(), e.queue.submit([f.finish()]), this.carryPipeline = e.createComputePipeline({
			label: "flame detail carry",
			layout: "auto",
			compute: {
				module: u("flame detail carry", se),
				entryPoint: "main"
			}
		}), this.carryBuf = e.createBuffer({
			label: "flame detail carry",
			size: 32,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), this.lightsPipeline = e.createComputePipeline({
			label: "fire lights",
			layout: "auto",
			compute: {
				module: u("fire lights", N, te, re),
				entryPoint: "main"
			}
		}), this.lightFieldPipeline = e.createComputePipeline({
			label: "light field",
			layout: "auto",
			compute: {
				module: u("light field", N, te, ne, ie),
				entryPoint: "main"
			}
		});
		let m = {
			format: so,
			depthWriteEnabled: !0,
			depthCompare: "less"
		}, h = u("scene", N, te, ne, ue, de), g = GPUShaderStage.VERTEX, _ = GPUShaderStage.FRAGMENT, v = e.createPipelineLayout({ bindGroupLayouts: [e.createBindGroupLayout({
			label: "scene",
			entries: [
				{
					binding: 0,
					visibility: g | _,
					buffer: { type: "uniform" }
				},
				{
					binding: 1,
					visibility: g | _,
					sampler: { type: "filtering" }
				},
				{
					binding: 2,
					visibility: _,
					texture: {
						sampleType: "float",
						viewDimension: "3d"
					}
				},
				{
					binding: 3,
					visibility: _,
					buffer: { type: "read-only-storage" }
				},
				{
					binding: 4,
					visibility: _,
					buffer: { type: "read-only-storage" }
				},
				{
					binding: 5,
					visibility: g | _,
					texture: { sampleType: "float" }
				}
			]
		})] }), y = {
			module: h,
			entryPoint: "vs",
			buffers: [{
				arrayStride: 48,
				attributes: [
					{
						shaderLocation: 0,
						offset: 0,
						format: "float32x3"
					},
					{
						shaderLocation: 1,
						offset: 12,
						format: "float32x3"
					},
					{
						shaderLocation: 2,
						offset: 24,
						format: "float32x2"
					},
					{
						shaderLocation: 3,
						offset: 32,
						format: "float32"
					},
					{
						shaderLocation: 4,
						offset: 36,
						format: "float32x3"
					}
				]
			}]
		};
		this.scenePipeline = e.createRenderPipeline({
			label: "scene",
			layout: v,
			vertex: y,
			fragment: {
				module: h,
				entryPoint: "fs",
				targets: [{ format: Q }]
			},
			primitive: {
				topology: "triangle-list",
				cullMode: "none"
			},
			depthStencil: m
		}), this.keepPipeline = e.createRenderPipeline({
			label: "scene kept",
			layout: v,
			vertex: y,
			fragment: {
				module: h,
				entryPoint: "fsKeep",
				targets: [
					{ format: co },
					{ format: lo },
					{ format: co }
				]
			},
			primitive: {
				topology: "triangle-list",
				cullMode: "none"
			},
			depthStencil: m
		});
		let b = u("relight", N, te, ne, ce);
		this.relightPipeline = e.createRenderPipeline({
			label: "relight",
			layout: "auto",
			vertex: {
				module: b,
				entryPoint: "vs"
			},
			fragment: {
				module: b,
				entryPoint: "fs",
				targets: [{ format: Q }]
			},
			primitive: { topology: "triangle-list" },
			depthStencil: {
				format: so,
				depthWriteEnabled: !0,
				depthCompare: "always"
			}
		});
		let x = u("logs", N, te, ye, ne, pe);
		this.logPipeline = e.createRenderPipeline({
			label: "logs",
			layout: "auto",
			vertex: {
				module: x,
				entryPoint: "vs",
				buffers: [{
					arrayStride: 16,
					attributes: [{
						shaderLocation: 0,
						offset: 0,
						format: "float32x4"
					}]
				}]
			},
			fragment: {
				module: x,
				entryPoint: "fs",
				targets: [{ format: Q }]
			},
			primitive: {
				topology: "triangle-list",
				cullMode: "none"
			},
			depthStencil: m
		}), this.logGroup = e.createBindGroup({
			label: "logs",
			layout: this.logPipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: { buffer: this.bbBuf }
				},
				{
					binding: 2,
					resource: { buffer: this.lightsBuf }
				},
				{
					binding: 3,
					resource: { buffer: r.logBuffer }
				},
				{
					binding: 4,
					resource: r.geo.createView({ dimension: "2d-array" })
				},
				{
					binding: 5,
					resource: r.flux.createView({ dimension: "2d-array" })
				},
				{
					binding: 6,
					resource: r.mapSampler
				},
				{
					binding: 7,
					resource: { buffer: r.look }
				},
				{
					binding: 8,
					resource: { buffer: r.prod }
				}
			]
		});
		let S = u("stars", N, fe), C = {
			color: {
				srcFactor: "one",
				dstFactor: "one",
				operation: "add"
			},
			alpha: {
				srcFactor: "zero",
				dstFactor: "one",
				operation: "add"
			}
		}, w = {
			format: so,
			depthWriteEnabled: !1,
			depthCompare: "less"
		}, T = e.createBindGroupLayout({
			label: "stars",
			entries: [{
				binding: 0,
				visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
				buffer: { type: "uniform" }
			}]
		}), E = e.createPipelineLayout({ bindGroupLayouts: [T] });
		this.starPipeline = e.createRenderPipeline({
			label: "stars",
			layout: E,
			vertex: {
				module: S,
				entryPoint: "vsStar",
				buffers: [{
					arrayStride: 32,
					stepMode: "instance",
					attributes: [{
						shaderLocation: 0,
						offset: 0,
						format: "float32x4"
					}, {
						shaderLocation: 1,
						offset: 16,
						format: "float32x4"
					}]
				}]
			},
			fragment: {
				module: S,
				entryPoint: "fsStar",
				targets: [{
					format: Q,
					blend: C
				}]
			},
			primitive: { topology: "triangle-list" },
			depthStencil: w
		}), this.linePipeline = e.createRenderPipeline({
			label: "constellations",
			layout: E,
			vertex: {
				module: S,
				entryPoint: "vsLine",
				buffers: [{
					arrayStride: 16,
					attributes: [{
						shaderLocation: 0,
						offset: 0,
						format: "float32x4"
					}]
				}]
			},
			fragment: {
				module: S,
				entryPoint: "fsLine",
				targets: [{
					format: Q,
					blend: C
				}]
			},
			primitive: { topology: "line-list" },
			depthStencil: w
		}), this.starGroup = e.createBindGroup({
			label: "stars",
			layout: T,
			entries: [{
				binding: 0,
				resource: { buffer: this.frameBuf }
			}]
		});
		let D = u("volume", N, te, ae);
		this.volumePipeline = e.createRenderPipeline({
			label: "fire volume",
			layout: "auto",
			vertex: {
				module: D,
				entryPoint: "vs"
			},
			fragment: {
				module: D,
				entryPoint: "fs",
				targets: [{ format: Q }, { format: oo }]
			},
			primitive: { topology: "triangle-list" }
		});
		let O = u("combine", N, ge);
		this.combinePipeline = e.createRenderPipeline({
			label: "combine",
			layout: "auto",
			vertex: {
				module: O,
				entryPoint: "vs"
			},
			fragment: {
				module: O,
				entryPoint: "fs",
				targets: [{ format: Q }, { format: Q }]
			},
			primitive: { topology: "triangle-list" }
		}), this.sparks = new Te(e, r, this.frameBuf, this.bbBuf, Q, so), this.steam = new Oe(e, this.frameBuf, Q, so), this.adaptBuf = e.createBuffer({
			label: "eye adaptation",
			size: 16,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC
		}), this.adaptPipeline = e.createComputePipeline({
			label: "eye adaptation",
			layout: "auto",
			compute: {
				module: u("eye adaptation", N, _e),
				entryPoint: "main"
			}
		}), this.texSampLayout = e.createBindGroupLayout({
			label: "texture + sampler",
			entries: [{
				binding: 0,
				visibility: GPUShaderStage.FRAGMENT,
				texture: { sampleType: "float" }
			}, {
				binding: 1,
				visibility: GPUShaderStage.FRAGMENT,
				sampler: { type: "filtering" }
			}]
		});
		let k = e.createPipelineLayout({ bindGroupLayouts: [this.texSampLayout] }), A = u("post", me), j = (t, n, r, i) => e.createRenderPipeline({
			label: t,
			layout: k,
			vertex: {
				module: A,
				entryPoint: "vsFull"
			},
			fragment: {
				module: A,
				entryPoint: n,
				constants: i,
				targets: [{
					format: Q,
					blend: r ? {
						color: {
							srcFactor: "one",
							dstFactor: "one",
							operation: "add"
						},
						alpha: {
							srcFactor: "one",
							dstFactor: "one",
							operation: "add"
						}
					} : void 0
				}]
			},
			primitive: { topology: "triangle-list" }
		});
		this.downKarisPipeline = j("bloom down (karis)", "fsDown", !1, { KARIS: 1 }), this.downPipeline = j("bloom down", "fsDown", !1, { KARIS: 0 }), this.upPipeline = j("bloom up", "fsUp", !0), this.overlayBuf = e.createBuffer({
			label: "overlay",
			size: 48,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), this.overlayLayout = e.createBindGroupLayout({
			label: "overlay",
			entries: [
				{
					binding: 0,
					visibility: GPUShaderStage.VERTEX,
					buffer: { type: "uniform" }
				},
				{
					binding: 1,
					visibility: GPUShaderStage.VERTEX,
					buffer: { type: "uniform" }
				},
				{
					binding: 2,
					visibility: GPUShaderStage.VERTEX,
					buffer: { type: "read-only-storage" }
				},
				{
					binding: 3,
					visibility: GPUShaderStage.VERTEX,
					texture: {
						sampleType: "float",
						viewDimension: "3d"
					}
				}
			]
		});
		let M = u("overlay", N, ve), ee = e.createPipelineLayout({ bindGroupLayouts: [this.overlayLayout] }), be = {
			color: {
				srcFactor: "src-alpha",
				dstFactor: "one-minus-src-alpha",
				operation: "add"
			},
			alpha: {
				srcFactor: "zero",
				dstFactor: "one",
				operation: "add"
			}
		}, xe = (t, n) => e.createRenderPipeline({
			label: `overlay ${t}`,
			layout: ee,
			vertex: {
				module: M,
				entryPoint: t
			},
			fragment: {
				module: M,
				entryPoint: "fsOverlay",
				targets: [{
					format: this.format,
					blend: be
				}]
			},
			primitive: { topology: n }
		});
		this.overlayPipelines = {
			box: xe("vsBox", "line-list"),
			grid: xe("vsGrid", "line-list"),
			solid: xe("vsSolid", "triangle-list"),
			flow: xe("vsFlow", "triangle-list")
		};
		let Se = u("composite", N, he);
		this.compositePipeline = e.createRenderPipeline({
			label: "composite",
			layout: "auto",
			vertex: {
				module: Se,
				entryPoint: "vs"
			},
			fragment: {
				module: Se,
				entryPoint: "fs",
				targets: [{ format: this.format }]
			},
			primitive: { topology: "triangle-list" }
		});
		let Ce = u("fxaa", le);
		this.fxaaPipeline = e.createRenderPipeline({
			label: "fxaa",
			layout: k,
			vertex: {
				module: Ce,
				entryPoint: "vs"
			},
			fragment: {
				module: Ce,
				entryPoint: "fs",
				targets: [{ format: this.format }]
			},
			primitive: { topology: "triangle-list" }
		});
	}
	setStars(e) {
		let t = e.count + Do, n = new Float32Array(t * 8), r = /* @__PURE__ */ new Map();
		for (let t = 0; t < e.count; t++) {
			let [i, a] = [e.ra[t], e.dec[t]], o = ao(e.bv[t], io * Math.min(1, Math.max(0, (4.5 - e.vmag[t]) / 3)));
			n.set([
				Math.cos(a) * Math.cos(i),
				Math.cos(a) * Math.sin(i),
				Math.sin(a),
				e.vmag[t],
				o[0],
				o[1],
				o[2],
				0
			], t * 8), r.set(e.hr[t], t);
		}
		this.starBuf = this.device.createBuffer({
			label: "stars",
			size: n.byteLength,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		}), this.device.queue.writeBuffer(this.starBuf, 0, n), this.starCount = t;
		let i = [];
		for (let [e, t] of ca) {
			let a = r.get(e), o = r.get(t);
			a !== void 0 && o !== void 0 && i.push(...n.subarray(a * 8, a * 8 + 3), 0, ...n.subarray(o * 8, o * 8 + 3), 0);
		}
		let a = new Float32Array(i);
		this.lineBuf = this.device.createBuffer({
			label: "constellations",
			size: a.byteLength,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		}), this.device.queue.writeBuffer(this.lineBuf, 0, a), this.lineCount = a.length / 4, this.labelStars = la.flatMap(({ name: e, hr: t }) => {
			let i = r.get(t);
			return i === void 0 ? [] : [{
				name: e,
				v: [
					n[i * 8],
					n[i * 8 + 1],
					n[i * 8 + 2]
				]
			}];
		}), this.skyAge = Infinity;
	}
	skyLabels() {
		let e = this.night;
		if (!e) return [];
		let t = e.starsToWorld, n = (e) => [
			t[0] * e[0] + t[1] * e[1] + t[2] * e[2],
			t[3] * e[0] + t[4] * e[1] + t[5] * e[2],
			t[6] * e[0] + t[7] * e[1] + t[8] * e[2]
		];
		return [...this.labelStars.map(({ name: e, v: t }) => ({
			name: e,
			dir: n(t)
		})), ...e.sky.planets.filter((e) => e.mag < 3).map((e) => ({
			name: e.name,
			dir: e.dir
		}))];
	}
	async readAdaptation() {
		let e = this.device.createBuffer({
			size: 16,
			usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
		}), t = this.device.createCommandEncoder();
		t.copyBufferToBuffer(this.adaptBuf, 0, e, 0, 16), this.device.queue.submit([t.finish()]), await e.mapAsync(GPUMapMode.READ);
		let n = new Float32Array(e.getMappedRange().slice(0));
		return e.destroy(), [n[0], n[1]];
	}
	setSim(e) {
		this.sim = e;
		let t = e.scalars.createView();
		this.device.queue.writeBuffer(this.lightsBuf, 0, /* @__PURE__ */ new Float32Array(192)), this.lightsGroup = this.device.createBindGroup({
			label: "fire lights",
			layout: this.lightsPipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: t
				},
				{
					binding: 2,
					resource: { buffer: this.bbBuf }
				},
				{
					binding: 3,
					resource: { buffer: this.lightsBuf }
				}
			]
		}), this.sceneGroup = this.device.createBindGroup({
			label: "scene",
			layout: this.scenePipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: this.linear
				},
				{
					binding: 2,
					resource: t
				},
				{
					binding: 3,
					resource: { buffer: this.bbBuf }
				},
				{
					binding: 4,
					resource: { buffer: this.lightsBuf }
				},
				{
					binding: 5,
					resource: this.logs.bedMap.createView()
				}
			]
		}), this.lightField?.destroy();
		let [n, r, i] = e.dims;
		this.lightField = this.device.createTexture({
			label: "light field",
			size: [
				Math.ceil(n / ho),
				Math.ceil(r / ho),
				Math.ceil(i / ho)
			],
			dimension: "3d",
			format: "rgba16float",
			usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING
		}), this.lightFieldGroup = this.device.createBindGroup({
			label: "light field",
			layout: this.lightFieldPipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 2,
					resource: { buffer: this.lightsBuf }
				},
				{
					binding: 3,
					resource: this.lightField.createView()
				}
			]
		}), this.sparks.setSim(e);
		for (let e of this.carried) e.destroy();
		let a = e.quality.flameDetail ? e.dims : [
			1,
			1,
			1
		];
		this.carried = [
			0,
			1,
			2,
			3
		].map((e) => this.device.createTexture({
			label: `flame detail carried ${e}`,
			size: a,
			dimension: "3d",
			format: "rgba16float",
			usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING
		})), this.carryGroups = [0, 1].map((t) => this.device.createBindGroup({
			label: "flame detail carry",
			layout: this.carryPipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.carryBuf }
				},
				{
					binding: 1,
					resource: e.velocity.createView()
				},
				{
					binding: 2,
					resource: this.linear
				},
				{
					binding: 3,
					resource: this.carried[2 * t].createView()
				},
				{
					binding: 4,
					resource: this.carried[2 * t + 1].createView()
				},
				{
					binding: 5,
					resource: this.carried[2 * (1 - t)].createView()
				},
				{
					binding: 6,
					resource: this.carried[2 * (1 - t) + 1].createView()
				}
			]
		})), this.carryRenewals = [NaN, NaN], this.overlayGroup = this.device.createBindGroup({
			label: "overlay",
			layout: this.overlayLayout,
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: { buffer: this.overlayBuf }
				},
				{
					binding: 2,
					resource: { buffer: e.solidCells }
				},
				{
					binding: 3,
					resource: e.velocity.createView()
				}
			]
		}), this.rebuildVolumeGroup();
	}
	resize(e, t) {
		if (this.targets) {
			let e = this.targets;
			for (let t of [
				e.scene,
				e.depth,
				e.volume,
				e.heat,
				e.hdr,
				e.finished,
				...e.history,
				...e.bloom
			]) t.destroy();
		}
		if (this.kept) for (let e of Object.values(this.kept)) e.destroy();
		let n = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING, r = (r, i) => this.device.createTexture({
			label: r,
			size: [e, t],
			format: i,
			usage: n
		}), i = r("scene", Q), a = r("depth", so), o = {
			albedo: r("kept albedo", co),
			normal: r("kept normal", lo),
			emission: r("kept emission", co),
			depth: r("kept depth", so)
		};
		this.kept = o, this.keptFresh = !1, this.relightGroup = this.device.createBindGroup({
			label: "relight",
			layout: this.relightPipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: { buffer: this.bbBuf }
				},
				{
					binding: 2,
					resource: { buffer: this.lightsBuf }
				},
				{
					binding: 3,
					resource: o.albedo.createView()
				},
				{
					binding: 4,
					resource: o.normal.createView()
				},
				{
					binding: 5,
					resource: o.emission.createView()
				},
				{
					binding: 6,
					resource: o.depth.createView()
				}
			]
		});
		let s = r("fire", Q), c = r("heat", oo), l = [r("fire history A", Q), r("fire history B", Q)], u = r("hdr", Q);
		this.historyValid = !1;
		let d = [];
		for (let r = 0; r < mo; r++) {
			let i = Math.max(1, e >> r + 1), a = Math.max(1, t >> r + 1);
			d.push(this.device.createTexture({
				label: `bloom ${r}`,
				size: [i, a],
				format: Q,
				usage: n
			}));
		}
		let f = (e) => this.device.createBindGroup({
			layout: this.texSampLayout,
			entries: [{
				binding: 0,
				resource: e.createView()
			}, {
				binding: 1,
				resource: this.linear
			}]
		}), p = d.map((e, t) => f(t === 0 ? u : d[t - 1])), m = d.map((e) => f(e)), h = l.map((e) => this.device.createBindGroup({
			label: "combine",
			layout: this.combinePipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: i.createView()
				},
				{
					binding: 2,
					resource: s.createView()
				},
				{
					binding: 3,
					resource: c.createView()
				},
				{
					binding: 4,
					resource: e.createView()
				},
				{
					binding: 5,
					resource: this.linear
				}
			]
		})), g = r("finished", this.format);
		this.targets = {
			scene: i,
			depth: a,
			volume: s,
			heat: c,
			history: l,
			hdr: u,
			bloom: d,
			downGroups: p,
			upGroups: m,
			combineGroups: h,
			finished: g,
			fxaaGroup: f(g)
		}, this.compositeGroup = this.device.createBindGroup({
			label: "composite",
			layout: this.compositePipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: u.createView()
				},
				{
					binding: 2,
					resource: d[0].createView()
				},
				{
					binding: 3,
					resource: this.linear
				},
				{
					binding: 4,
					resource: { buffer: this.adaptBuf }
				}
			]
		}), this.adaptGroup = this.device.createBindGroup({
			label: "eye adaptation",
			layout: this.adaptPipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: d[5].createView()
				},
				{
					binding: 2,
					resource: { buffer: this.adaptBuf }
				}
			]
		}), this.rebuildVolumeGroup();
	}
	rebuildVolumeGroup() {
		let e = this.sim, t = this.targets, n = this.lightField;
		e && t && n && (this.volumeGroups = [0, 1].map((r) => this.device.createBindGroup({
			label: "fire volume",
			layout: this.volumePipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: this.frameBuf }
				},
				{
					binding: 1,
					resource: this.linear
				},
				{
					binding: 2,
					resource: e.scalars.createView()
				},
				{
					binding: 3,
					resource: t.depth.createView()
				},
				{
					binding: 4,
					resource: { buffer: this.bbBuf }
				},
				{
					binding: 5,
					resource: e.velocity.createView()
				},
				{
					binding: 6,
					resource: e.smoke.createView()
				},
				{
					binding: 7,
					resource: n.createView()
				},
				{
					binding: 8,
					resource: this.flameNoise.createView()
				},
				{
					binding: 9,
					resource: this.repeat
				},
				{
					binding: 10,
					resource: this.carried[2 * r].createView()
				},
				{
					binding: 11,
					resource: this.carried[2 * r + 1].createView()
				}
			]
		})));
	}
	setRoom(e = this.detail) {
		this.detail = e, this.steam.clear();
		let t = jr(this.logs.room, e, this.kettle), { vertices: n, still: r } = Er(t.vertices);
		this.clearings = t.clearings, this.fades.fill(0), this.vertexBuf.destroy(), this.vertexCount = n.length / 12, this.stillCount = r, this.vertexBuf = this.device.createBuffer({
			label: "scene vertices",
			size: n.byteLength,
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		}), this.device.queue.writeBuffer(this.vertexBuf, 0, n), this.historyValid = !1, this.keptFresh = !1;
	}
	setProps(e, t, n = []) {
		if (this.match = e?.kind === "match" ? {
			pos: e.tip,
			lit: e.lit
		} : null, !e && !t.length && !n.length) {
			this.propVertexCount = 0;
			return;
		}
		let r = ra(e, t, n);
		this.propVertexCount = Math.min(r.length / 12, go), this.device.queue.writeBuffer(this.propBuf, 0, r, 0, this.propVertexCount * 12);
	}
	render(e, t, n, r = 1 / 60) {
		let i = this.sim, a = this.targets, o = this.lightField;
		if (!i || !a || !o || !this.lightsGroup || !this.lightFieldGroup || !this.sceneGroup || !this.relightGroup || !this.volumeGroups.length || !this.compositeGroup) return;
		this.frameIndex++;
		let s = e.viewProj.some((e, t) => Math.abs(e - this.lastViewProj[t]) > 1e-5);
		this.lastViewProj.set(e.viewProj);
		let c = this.historyValid && !s ? 1 - .5 * t.smoothing : 1;
		this.writeFrame(e, t, n, i, a.hdr.width, a.hdr.height, c, r);
		let l = this.device.createCommandEncoder({ label: "render" }), u = l.beginComputePass({ label: "fire lights and sparks" });
		u.setPipeline(this.lightsPipeline), u.setBindGroup(0, this.lightsGroup), u.dispatchWorkgroups(po), u.setPipeline(this.lightFieldPipeline), u.setBindGroup(0, this.lightFieldGroup), u.dispatchWorkgroups(Math.ceil(o.width / 4), Math.ceil(o.height / 4), Math.ceil(o.depthOrArrayLayers / 4)), this.sparks.update(u, r, t.sparks, t.gravity), i.quality.flameDetail && this.carryDetail(u, i, n), u.end(), this.keptStale(e) && this.keep(l, e);
		let d = l.beginRenderPass({
			label: "relight",
			colorAttachments: [{
				view: a.scene.createView(),
				clearValue: [
					0,
					0,
					0,
					1
				],
				loadOp: "clear",
				storeOp: "store"
			}],
			depthStencilAttachment: {
				view: a.depth.createView(),
				depthClearValue: 1,
				depthLoadOp: "clear",
				depthStoreOp: "store"
			}
		});
		d.setPipeline(this.relightPipeline), d.setBindGroup(0, this.relightGroup), d.draw(3), d.end();
		let f = l.beginRenderPass({
			label: "scene",
			colorAttachments: [{
				view: a.scene.createView(),
				loadOp: "load",
				storeOp: "store"
			}],
			depthStencilAttachment: {
				view: a.depth.createView(),
				depthLoadOp: "load",
				depthStoreOp: "store"
			}
		});
		f.setPipeline(this.scenePipeline), f.setBindGroup(0, this.sceneGroup), f.setVertexBuffer(0, this.vertexBuf), f.draw(this.vertexCount - this.stillCount, 1, this.stillCount), this.propVertexCount > 0 && (f.setVertexBuffer(0, this.propBuf), f.draw(this.propVertexCount)), this.night && this.starBuf && (f.setPipeline(this.starPipeline), f.setBindGroup(0, this.starGroup), f.setVertexBuffer(0, this.starBuf), f.draw(6, this.starCount), this.constellations && this.lineBuf && (f.setPipeline(this.linePipeline), f.setVertexBuffer(0, this.lineBuf), f.draw(this.lineCount))), f.setPipeline(this.logPipeline), f.setBindGroup(0, this.logGroup), f.setVertexBuffer(0, this.logTemplateBuf), f.draw(this.logVertexCount, this.logs.slotsInUse), f.end();
		let p = l.beginRenderPass({
			label: "fire volume",
			colorAttachments: [{
				view: a.volume.createView(),
				clearValue: [
					0,
					0,
					0,
					1
				],
				loadOp: "clear",
				storeOp: "store"
			}, {
				view: a.heat.createView(),
				clearValue: [
					0,
					0,
					0,
					0
				],
				loadOp: "clear",
				storeOp: "store"
			}]
		});
		p.setPipeline(this.volumePipeline), p.setBindGroup(0, this.volumeGroups[this.carrySide]), p.draw(3), p.end();
		let m = this.historyIndex, h = 1 - m, g = l.beginRenderPass({
			label: "combine",
			colorAttachments: [{
				view: a.hdr.createView(),
				clearValue: [
					0,
					0,
					0,
					1
				],
				loadOp: "clear",
				storeOp: "store"
			}, {
				view: a.history[h].createView(),
				clearValue: [
					0,
					0,
					0,
					1
				],
				loadOp: "clear",
				storeOp: "store"
			}]
		});
		g.setPipeline(this.combinePipeline), g.setBindGroup(0, a.combineGroups[m]), g.draw(3), g.end(), this.historyIndex = h, this.historyValid = !0;
		let _ = l.beginRenderPass({
			label: "sparks",
			colorAttachments: [{
				view: a.hdr.createView(),
				loadOp: "load",
				storeOp: "store"
			}],
			depthStencilAttachment: {
				view: a.depth.createView(),
				depthReadOnly: !0
			}
		});
		this.sparks.draw(_), this.steam.draw(_), _.end();
		for (let e = 0; e < mo; e++) {
			let t = l.beginRenderPass({
				label: `bloom down ${e}`,
				colorAttachments: [{
					view: a.bloom[e].createView(),
					clearValue: [
						0,
						0,
						0,
						1
					],
					loadOp: "clear",
					storeOp: "store"
				}]
			});
			t.setPipeline(e === 0 ? this.downKarisPipeline : this.downPipeline), t.setBindGroup(0, a.downGroups[e]), t.draw(3), t.end();
		}
		if (this.adaptGroup) {
			let e = l.beginComputePass({ label: "eye adaptation" });
			e.setPipeline(this.adaptPipeline), e.setBindGroup(0, this.adaptGroup), e.dispatchWorkgroups(1), e.end();
		}
		for (let e = 5; e > 0; e--) {
			let t = l.beginRenderPass({
				label: `bloom up ${e}`,
				colorAttachments: [{
					view: a.bloom[e - 1].createView(),
					loadOp: "load",
					storeOp: "store"
				}]
			});
			t.setPipeline(this.upPipeline), t.setBindGroup(0, a.upGroups[e]), t.draw(3), t.end();
		}
		let v = this.context.getCurrentTexture().createView(), y = l.beginRenderPass({
			label: "composite",
			colorAttachments: [{
				view: this.smoothEdges ? a.finished.createView() : v,
				clearValue: [
					0,
					0,
					0,
					1
				],
				loadOp: "clear",
				storeOp: "store"
			}]
		});
		if (y.setPipeline(this.compositePipeline), y.setBindGroup(0, this.compositeGroup), y.draw(3), y.end(), this.smoothEdges) {
			let e = l.beginRenderPass({
				label: "fxaa",
				colorAttachments: [{
					view: v,
					clearValue: [
						0,
						0,
						0,
						1
					],
					loadOp: "clear",
					storeOp: "store"
				}]
			});
			e.setPipeline(this.fxaaPipeline), e.setBindGroup(0, a.fxaaGroup), e.draw(3), e.end();
		}
		let b = this.overlay;
		if ((b.grid || b.flow) && this.overlayGroup) {
			let t = this.writeOverlay(e, i), n = l.beginRenderPass({
				label: "science overlays",
				colorAttachments: [{
					view: this.context.getCurrentTexture().createView(),
					loadOp: "load",
					storeOp: "store"
				}]
			}), r = this.overlayPipelines;
			n.setBindGroup(0, this.overlayGroup), n.setPipeline(r.box), n.draw(24), b.grid && (n.setPipeline(r.solid), n.draw(6, t.across * t.up), n.setPipeline(r.grid), n.draw(2, Math.floor(t.up / t.every) + Math.floor(t.across / t.every) + 2)), b.flow && (n.setPipeline(r.flow), n.draw(18, Math.floor(t.across / t.every) * Math.floor(t.up / t.every))), n.end();
		}
		this.device.queue.submit([l.finish()]);
	}
	keptStale(e) {
		if (!this.keptFresh || e.viewProj.some((e, t) => e !== this.keptView[t])) return !0;
		let t = new Float32Array(this.frameData), n = this.keptFrame;
		return uo.some(([e, r, i]) => {
			for (let a = e; a < r; a++) if (Math.abs(t[a] - n[a]) > i) return !0;
			return !1;
		});
	}
	keep(e, t) {
		let n = this.kept;
		if (!n || !this.sceneGroup) return;
		let r = e.beginRenderPass({
			label: "scene kept",
			colorAttachments: [
				n.albedo,
				n.normal,
				n.emission
			].map((e) => ({
				view: e.createView(),
				clearValue: [
					0,
					0,
					0,
					0
				],
				loadOp: "clear",
				storeOp: "store"
			})),
			depthStencilAttachment: {
				view: n.depth.createView(),
				depthClearValue: 1,
				depthLoadOp: "clear",
				depthStoreOp: "store"
			}
		});
		r.setPipeline(this.keepPipeline), r.setBindGroup(0, this.sceneGroup), r.setVertexBuffer(0, this.vertexBuf), r.draw(this.stillCount), r.end(), this.keptView.set(t.viewProj), this.keptFrame.set(new Float32Array(this.frameData)), this.keptFresh = !0;
	}
	carryDetail(e, t, n) {
		let r = Math.min(Math.max(n - this.carryTime, 0), .1);
		this.carryTime = n;
		let i = [0, .5].map((e, t) => {
			let r = Math.floor(n / vo + e), i = r !== this.carryRenewals[t];
			return this.carryRenewals[t] = r, +!!i;
		}), [a, o, s] = t.dims;
		this.carryData.set([
			a,
			o,
			s,
			t.h,
			r,
			i[0],
			i[1],
			0
		]), this.device.queue.writeBuffer(this.carryBuf, 0, this.carryData), e.setPipeline(this.carryPipeline), e.setBindGroup(0, this.carryGroups[this.carrySide]), e.dispatchWorkgroups(Math.ceil(a / 4), Math.ceil(o / 4), Math.ceil(s / 4)), this.carrySide = 1 - this.carrySide;
	}
	writeOverlay(t, n) {
		let [r, i, a] = n.dims, o = Ue(this.logs.room), s = e(t.target, t.eye), c = this.logs.room.enclosure !== "open" || Math.abs(s[2]) >= Math.abs(s[0]) ? 0 : 1, l = c === 0 ? a : r, u = c === 0 ? (o[2] - n.origin[2]) / n.h : (o[0] - n.origin[0]) / n.h, d = u + this.overlay.slice * (this.overlay.slice < 0 ? u : l - u), f = Math.min(l - 1, Math.max(0, Math.floor(d))), p = c === 0 ? r : a, m = Math.max(2, Math.round(p / 24)), h = /* @__PURE__ */ new ArrayBuffer(48), g = new Float32Array(h), _ = new Uint32Array(h);
		return g.set(n.origin, 0), g[3] = n.h, _.set(n.dims, 4), _[7] = c, _[8] = f, _[9] = m, g[10] = m * n.h * .9, this.device.queue.writeBuffer(this.overlayBuf, 0, h), {
			across: p,
			up: i,
			every: m
		};
	}
	writeFrame(e, t, n, r, i, a, o, s) {
		let c = new Float32Array(this.frameData), l = new Uint32Array(this.frameData);
		c.set(e.viewProj, 0), c.set(e.invViewProj, 16), c.set(e.eye, 32), c[35] = n, c.set(r.origin, 36), c[39] = r.h, c.set(r.dims, 40), l[43] = po, c[44] = i, c[45] = a, c[46] = t.exposure, c[47] = t.emission * (r.quality.flameLight ?? 1), c[48] = t.absorption, c[49] = t.blueGlow, c[50] = t.ignitionTemp, l[51] = t.debugView, c[52] = this.logs.room.enclosure === "open" ? 4.5 : 3, c[53] = t.glowBoost, c[54] = t.bloom, c[55] = t.lightGain, c[56] = r.quality.steadyFire ? .75 : .5, c[57] = 300, c[58] = this.frameIndex % 1024, c[59] = this.lighting.time === "day" ? .3 : .6, c[60] = t.smoke, c[61] = o, c[62] = t.haze, c[63] = s;
		let u = this.logs.room, d = this.lighting;
		c.set([
			u.opening.halfWidth,
			u.opening.spring,
			u.opening.apex,
			u.bounce
		], 64);
		let f = (e, t = 1) => {
			let r = n * 1.3 * t + e * 17.1;
			return .9 + .06 * Math.sin(r * 7.3) + .04 * Math.sin(r * 13.7 + 1.3) + .05 * Math.sin(r * 2.1) * Math.sin(r * 23.3);
		};
		for (let e = 0; e < 3; e++) {
			let t = d.candles ? u.candles[e] : void 0;
			c.set(t ? [
				t[0],
				t[1],
				t[2],
				yo * f(e)
			] : [
				0,
				0,
				0,
				0
			], 68 + e * 4);
		}
		let p = this.match;
		c.set(p?.lit ? [
			p.pos[0],
			p.pos[1],
			p.pos[2],
			bo * f(3, 1.6)
		] : [
			0,
			0,
			0,
			0
		], 80);
		let m = [
			0,
			0,
			0
		];
		for (let e = 0; e < 2; e++) {
			let t = u.lamps[e], n = t ? d.lamps : 0;
			if (!t || n <= 0) {
				c.fill(0, 84 + e * 8, 92 + e * 8);
				continue;
			}
			this.blackbody(t.temp * (.8 + .2 * Math.sqrt(n)), m);
			let r = t.power * n * (t.kind === "lantern" ? .985 + .015 * f(5 + e, .6) : 1);
			c.set([
				t.pos[0],
				t.pos[1],
				t.pos[2],
				+(t.kind === "lantern")
			], 84 + e * 8), c.set([
				m[0] * r,
				m[1] * r,
				m[2] * r,
				t.kind === "lantern" ? So : xo
			], 88 + e * 8);
		}
		c.set(this.logs.bed.lights(t.glowBoost, t.lightGain), 100), this.night = u.sky ? this.nightSky(u.sky.place, d.time, s) : null;
		let h = this.night;
		if (h) c.set([...h.light.ambient, 1], 124), c.set([...h.light.dir, To.indexOf(d.time)], 128), c.set([...h.light.colour, 0], 132);
		else {
			let e = wo[d.time];
			c.set([...e.sky, e.stars], 124), c.set([...e.sun, To.indexOf(d.time)], 128), c.set([...e.sunColour, 0], 132);
		}
		let g = u.bed;
		c.set([
			g.minX,
			g.maxX,
			g.minZ,
			g.maxZ
		], 136);
		let _ = /* @__PURE__ */ new Date();
		c[140] = _.getHours() * 3600 + _.getMinutes() * 60 + _.getSeconds() + _.getMilliseconds() / 1e3, this.writeSky(c), c.set([
			t.saturation,
			u.sky ? t.starlight : 0,
			+!!r.quality.smooth,
			r.quality.flameDetail ?? 0
		], 184), this.writeFades(c, e, s), c[220] = +!!r.quality.steadyFire, this.device.queue.writeBuffer(this.frameBuf, 0, this.frameData);
	}
	writeFades(t, n, r) {
		let a = /* @__PURE__ */ new Set();
		if (n.mode === "orbit" || n.destination) {
			let t = Ue(this.logs.room), r = n.eye, o = i(e([
				t[0],
				.25,
				t[2]
			], r), [
				0,
				1,
				0
			]), c = Math.hypot(...o) > 1e-6 ? s(o) : [
				1,
				0,
				0
			];
			for (let [e, n] of [
				[0, .25],
				[-.28, .2],
				[.28, .2],
				[0, .05],
				[0, .5]
			]) this.clearings.between(r, [
				t[0] + c[0] * e,
				n,
				t[2] + c[2] * e
			], .3, a);
		}
		for (let e = 1; e <= 31; e++) {
			let t = +!!a.has(e), n = Math.min(1, (t > this.fades[e] ? 6 : 2.5) * r);
			this.fades[e] += Math.sign(t - this.fades[e]) * Math.min(Math.abs(t - this.fades[e]), n);
		}
		t.set(this.fades, 188);
	}
	nightSky(e, t, n) {
		if (this.skyAge += n, this.night && this.skyAge < .5) return this.night;
		this.skyAge = 0;
		let r = this.sky.now(e, t);
		if (this.starBuf) {
			let e = /* @__PURE__ */ new Float32Array(40);
			r.sky.planets.slice(0, Do).forEach((t, n) => e.set([
				...t.dir,
				t.mag,
				...Eo[t.name] ?? [
					1,
					1,
					1
				],
				1
			], n * 8)), this.device.queue.writeBuffer(this.starBuf, (this.starCount - Do) * 32, e);
		}
		return r;
	}
	writeSky(e) {
		let t = (t, n) => {
			for (let r = 0; r < 3; r++) e.set([
				t[3 * r],
				t[3 * r + 1],
				t[3 * r + 2],
				0
			], n + 4 * r);
		}, n = this.night;
		if (!n) {
			t([
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				1
			], 144), t([
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				1
			], 156), e.set([
				0,
				1,
				0,
				-1,
				0,
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				-10,
				0,
				0,
				24
			], 168);
			return;
		}
		t(n.starsToWorld, 144), t(n.worldToGalaxy, 156), e.set([...n.moon.dir, n.moon.up ? n.moon.lit : -1], 168), e.set([...n.moon.sunDir, n.moon.radius], 172), e.set([...n.sunDir, n.sunAlt], 176), e.set([
			n.faintest,
			n.milkyWay,
			n.skyGlow,
			this.logs.room.sky?.radius ?? 24
		], 180);
	}
	blackbody(e, t) {
		let n = Math.min(Math.max((e - 400) / 2e3, 0), 1) * 511, r = Math.floor(n), i = Math.min(r + 1, 511), a = n - r;
		for (let e = 0; e < 3; e++) t[e] = this.bbTable[r * 4 + e] * (1 - a) + this.bbTable[i * 4 + e] * a;
	}
}, ko = "struct Burner {\npos: vec4<f32>,\nsrc: vec4<f32>,\n};\nstruct SimParams {\ndims: vec3<u32>,\nframe: u32,\norigin: vec3<f32>,\nh: f32,\ndt: f32,\ntime: f32,\ntAmb: f32,\nbuoyancy: f32,\nvorticity: f32,\ndamping: f32,\nburnRate: f32,\ntIgnite: f32,\nheatRelease: f32,\nstoich: f32,\nsootYield: f32,\nsootBurn: f32,\ncooling: f32,\narchApex: f32,\nflueSpeed: f32,\nturbulence: f32,\nsmokeYield: f32,\nsmokeDecay: f32,\nemberTemp: f32,\nemberFuel: f32,\nblowPos: vec4<f32>,\nblowVel: vec4<f32>,\nember: vec4<f32>,\nwalls: vec4<f32>,\nthroat: vec4<f32>,\nemberHeight: f32,\narchSpring: f32,\nexpansion: f32,\narchHalfWidth: f32,\nenclosure: u32,\nringHeight: f32,\ngravity: f32,\npad1: f32,\nring: vec4<f32>,\nburners: array<Burner, 4>,\n};\nconst SOLID_NONE: u32 = 0u;\nconst SOLID_WALL: u32 = 1u;\nconst SOLID_LOG: u32 = 16u;\nconst BND_WALL: u32 = 0u;\nconst BND_OPEN: u32 = 1u;\nconst BND_FLUE: u32 = 2u;\nconst FACE_FREE: u32 = 0u;\nconst FACE_BLOCKED: u32 = 1u;\nconst FACE_FLUE: u32 = 2u;\nfn cellIndex(c: vec3<i32>) -> u32 {\nreturn u32(c.x) + P.dims.x * (u32(c.y) + P.dims.y * u32(c.z));\n}\nfn inGrid(c: vec3<i32>) -> bool {\nreturn all(c >= vec3<i32>(0)) && all(c < vec3<i32>(P.dims));\n}\nfn axisI(a: u32) -> vec3<i32> {\nreturn vec3<i32>(select(0, 1, a == 0u), select(0, 1, a == 1u), select(0, 1, a == 2u));\n}\nfn axisF(a: u32) -> vec3<f32> {\nreturn vec3<f32>(axisI(a));\n}\nfn openingTop(x: f32) -> f32 {\nlet u = (x - P.walls.x) / P.archHalfWidth;\nif (abs(u) >= 1.0) { return 0.0; }\nreturn P.archSpring + (P.archApex - P.archSpring) * sqrt(1.0 - u * u);\n}\nfn boundaryKind(c: vec3<i32>) -> u32 {\nif (P.enclosure == 1u) {\nreturn select(BND_OPEN, BND_WALL, c.y < 0);\n}\nlet d = vec3<i32>(P.dims);\nlet x = vec3<f32>(c) + 0.5;\nif (c.y >= d.y) {\nif (x.x > P.throat.x && x.x < P.throat.y && x.z > P.throat.z && x.z < P.throat.w) { return BND_FLUE; }\nreturn BND_WALL;\n}\nif (c.z >= d.z && c.y >= 0 && x.y < openingTop(x.x) && c.x >= 0 && c.x < d.x) { return BND_OPEN; }\nreturn BND_WALL;\n}\nfn fromRoom(x: vec3<f32>) -> bool {\nif (P.enclosure == 1u) {\nreturn x.y > 0.0 && (any(x < vec3<f32>(0.0)) || any(x > vec3<f32>(P.dims)));\n}\nreturn x.z > f32(P.dims.z) && x.y > 0.0 && x.y < openingTop(x.x);\n}\nfn faceValid(t: vec3<i32>, a: u32) -> bool {\nvar m = vec3<i32>(P.dims) - 1;\nm[a] = i32(P.dims[a]);\nreturn all(t <= m);\n}\nfn clampFace(t: vec3<i32>, a: u32) -> vec3<i32> {\nvar m = vec3<i32>(P.dims) - 1;\nm[a] = i32(P.dims[a]);\nreturn min(t, m);\n}\nfn facePos(t: vec3<i32>, a: u32) -> vec3<f32> {\nreturn vec3<f32>(t) + 0.5 - 0.5 * axisF(a);\n}\nfn ambient() -> vec4<f32> {\nreturn vec4<f32>(P.tAmb, 0.0, 1.0, 0.0);\n}\nfn cellWorld(p: vec3<f32>) -> vec3<f32> {\nreturn P.origin + p * P.h;\n}\nfn pcg3d(v0: vec3<u32>) -> vec3<u32> {\nvar v = v0 * 1664525u + 1013904223u;\nv.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\nv ^= v >> vec3<u32>(16u);\nv.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;\nreturn v;\n}\nfn hash31(p: vec3<i32>) -> f32 {\nreturn f32(pcg3d(bitcast<vec3<u32>>(p)).x) * (1.0 / 4294967296.0);\n}\nfn valueNoise(p: vec3<f32>) -> f32 {\nlet i = vec3<i32>(floor(p));\nlet f = fract(p);\nlet u = f * f * (3.0 - 2.0 * f);\nlet n000 = hash31(i);\nlet n100 = hash31(i + vec3<i32>(1, 0, 0));\nlet n010 = hash31(i + vec3<i32>(0, 1, 0));\nlet n110 = hash31(i + vec3<i32>(1, 1, 0));\nlet n001 = hash31(i + vec3<i32>(0, 0, 1));\nlet n101 = hash31(i + vec3<i32>(1, 0, 1));\nlet n011 = hash31(i + vec3<i32>(0, 1, 1));\nlet n111 = hash31(i + vec3<i32>(1, 1, 1));\nreturn mix(\nmix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),\nmix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),\nu.z);\n}", Ao = "fn isSolid(c: vec3<i32>) -> bool {\nreturn solid[cellIndex(c)] != SOLID_NONE;\n}\nfn faceKind(t: vec3<i32>, a: u32) -> u32 {\nlet ca = t - axisI(a);\nlet aIn = inGrid(ca);\nlet bIn = inGrid(t);\nif (aIn && bIn) {\nreturn select(FACE_FREE, FACE_BLOCKED, isSolid(ca) || isSolid(t));\n}\nlet inside = select(ca, t, bIn);\nif (!inGrid(inside) || isSolid(inside)) { return FACE_BLOCKED; }\nlet k = boundaryKind(select(t, ca, bIn));\nif (k == BND_OPEN) { return FACE_FREE; }\nif (k == BND_FLUE) { return FACE_FLUE; }\nreturn FACE_BLOCKED;\n}", jo = "fn solidFaceVelocity(t: vec3<i32>, a: u32) -> f32 {\nlet ca = t - axisI(a);\nvar id = SOLID_NONE;\nif (inGrid(ca)) { id = max(id, solid[cellIndex(ca)]); }\nif (inGrid(t)) { id = max(id, solid[cellIndex(t)]); }\nif (id < SOLID_LOG) { return 0.0; }\nlet v = logVelocity(logs[id - SOLID_LOG], cellWorld(facePos(t, a)));\nreturn clamp(v[a], -4.0, 4.0);\n}", Mo = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var velOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(2) var scalOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(3) var auxOut: texture_storage_3d<rgba16float, write>;\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid > P.dims)) { return; }\nlet t = vec3<i32>(gid);\ntextureStore(velOut, t, vec4<f32>(0.0));\nif (all(gid < P.dims)) {\ntextureStore(scalOut, t, ambient());\ntextureStore(auxOut, t, vec4<f32>(0.0));\n}\n}", No = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var<storage, read> logs: array<LogGPU>;\n@group(0) @binding(2) var geoMap: texture_2d_array<f32>;\n@group(0) @binding(3) var mapSamp: sampler;\n@group(0) @binding(4) var<storage, read_write> solid: array<u32>;\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid >= P.dims)) { return; }\nlet p = vec3<f32>(gid) + 0.5;\nvar s = SOLID_NONE;\nif (P.enclosure == 0u) {\nlet t = clamp(p.z / P.walls.w, 0.0, 1.0);\nlet halfWidth = mix(P.walls.y, P.walls.z, t);\nif (abs(p.x - P.walls.x) > halfWidth) { s = SOLID_WALL; }\n} else {\nlet d = length(p.xz - P.ring.xy);\nlet u = (d - 0.5 * (P.ring.z + P.ring.w)) / (0.5 * (P.ring.w - P.ring.z));\nif (abs(u) < 1.0 && p.y < P.ringHeight * sqrt(1.0 - u * u)) { s = SOLID_WALL; }\n}\nlet wp = cellWorld(p);\nfor (var k = 0u; k < MAX_LOGS; k++) {\nlet L = logs[k];\nif (L.a.w < 0.5) { continue; }\nlet loc = logLocal(L, wp);\nif (loc.s < 0.0 || loc.s > L.axis.w || loc.r > L.e1.w) { continue; }\nlet radius = textureSampleLevel(geoMap, mapSamp, logMapUV(L, loc.s, loc.theta), i32(k), 0.0).x;\nif (loc.r < radius) { s = SOLID_LOG + k; }\n}\nsolid[cellIndex(vec3<i32>(gid))] = s;\n}", Po = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var linSamp: sampler;\n@group(0) @binding(2) var velIn: texture_3d<f32>;\n@group(0) @binding(3) var scalIn: texture_3d<f32>;\n@group(0) @binding(4) var auxIn: texture_3d<f32>;\nfn velTexSize() -> vec3<f32> {\nreturn vec3<f32>(P.dims + vec3<u32>(1u));\n}\nfn sampleComp(tex: texture_3d<f32>, x: vec3<f32>, a: u32) -> f32 {\nreturn textureSampleLevel(tex, linSamp, (x + 0.5 * axisF(a)) / velTexSize(), 0.0)[a];\n}\nfn sampleVel(x: vec3<f32>) -> vec3<f32> {\nreturn vec3<f32>(sampleComp(velIn, x, 0u), sampleComp(velIn, x, 1u), sampleComp(velIn, x, 2u));\n}\noverride TRACE_CELLS: f32 = 0.0;\nfn trace(x0: vec3<f32>, s: f32) -> vec3<f32> {\nvar v = sampleVel(x0);\nvar n = 1.0;\nif (TRACE_CELLS > 0.0) {\nn = clamp(ceil(length(v) * abs(s) / TRACE_CELLS), 1.0, 8.0);\n}\nlet ds = s / n;\nvar x = x0;\nfor (var i = 0.0; i < n; i += 1.0) {\nif (i > 0.0) { v = sampleVel(x); }\nx -= ds * sampleVel(x - 0.5 * ds * v);\n}\nreturn x;\n}\nfn sampleScal(tex: texture_3d<f32>, x: vec3<f32>) -> vec4<f32> {\nreturn textureSampleLevel(tex, linSamp, x / vec3<f32>(P.dims), 0.0);\n}", Fo = "@group(0) @binding(5) var velOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(6) var scalOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(7) var auxOut: texture_storage_3d<rgba16float, write>;\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid > P.dims)) { return; }\nlet t = vec3<i32>(gid);\nlet s = P.dt / P.h;\nvar vel = vec4<f32>(0.0);\nfor (var a = 0u; a < 3u; a++) {\nvel[a] = sampleComp(velIn, trace(facePos(clampFace(t, a), a), s), a);\n}\ntextureStore(velOut, t, vel);\nif (all(gid < P.dims)) {\nlet xb = trace(vec3<f32>(gid) + 0.5, s);\nlet room = fromRoom(xb);\ntextureStore(scalOut, t, select(sampleScal(scalIn, xb), ambient(), room));\ntextureStore(auxOut, t, select(sampleScal(auxIn, xb), vec4<f32>(0.0), room));\n}\n}", Io = "@group(0) @binding(5) var velHat: texture_3d<f32>;\n@group(0) @binding(6) var scalHat: texture_3d<f32>;\n@group(0) @binding(7) var auxHat: texture_3d<f32>;\n@group(0) @binding(8) var velOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(9) var scalOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(10) var auxOut: texture_storage_3d<rgba16float, write>;\nfn correctFace(t: vec3<i32>, a: u32, s: f32) -> f32 {\nlet f = clampFace(t, a);\nlet x0 = facePos(f, a);\nlet xb = trace(x0, s);\nlet hat = textureLoad(velHat, f, 0)[a];\nif (fromRoom(xb)) { return hat; }\nlet xf = trace(x0, -s);\nlet v = hat + 0.5 * (textureLoad(velIn, f, 0)[a] - sampleComp(velHat, xf, a));\nlet maxT = vec3<i32>(P.dims);\nlet b0 = clamp(vec3<i32>(floor(xb + 0.5 * axisF(a) - 0.5)), vec3<i32>(0), maxT);\nlet b1 = min(b0 + 1, maxT);\nvar lo = 1e30;\nvar hi = -1e30;\nfor (var k = 0u; k < 8u; k++) {\nlet q = vec3<i32>(\nselect(b0.x, b1.x, (k & 1u) != 0u),\nselect(b0.y, b1.y, (k & 2u) != 0u),\nselect(b0.z, b1.z, (k & 4u) != 0u));\nlet c = textureLoad(velIn, q, 0)[a];\nlo = min(lo, c);\nhi = max(hi, c);\n}\nreturn clamp(v, lo, hi);\n}\nfn correctCell(t: vec3<i32>, xb: vec3<f32>, xf: vec3<f32>, cur: texture_3d<f32>, hat: texture_3d<f32>) -> vec4<f32> {\nlet sc = textureLoad(hat, t, 0) + 0.5 * (textureLoad(cur, t, 0) - sampleScal(hat, xf));\nlet maxC = vec3<i32>(P.dims) - 1;\nlet b0 = clamp(vec3<i32>(floor(xb - 0.5)), vec3<i32>(0), maxC);\nlet b1 = min(b0 + 1, maxC);\nvar lo = vec4<f32>(1e30);\nvar hi = vec4<f32>(-1e30);\nfor (var k = 0u; k < 8u; k++) {\nlet q = vec3<i32>(\nselect(b0.x, b1.x, (k & 1u) != 0u),\nselect(b0.y, b1.y, (k & 2u) != 0u),\nselect(b0.z, b1.z, (k & 4u) != 0u));\nlet c = textureLoad(cur, q, 0);\nlo = min(lo, c);\nhi = max(hi, c);\n}\nreturn clamp(sc, lo, hi);\n}\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid > P.dims)) { return; }\nlet t = vec3<i32>(gid);\nlet s = P.dt / P.h;\nvar vel = vec4<f32>(0.0);\nfor (var a = 0u; a < 3u; a++) {\nvel[a] = correctFace(t, a, s);\n}\ntextureStore(velOut, t, vel);\nif (!all(gid < P.dims)) { return; }\nlet x0 = vec3<f32>(gid) + 0.5;\nlet xb = trace(x0, s);\nlet xf = trace(x0, -s);\nif (fromRoom(xb) || fromRoom(xf)) {\ntextureStore(scalOut, t, textureLoad(scalHat, t, 0));\ntextureStore(auxOut, t, textureLoad(auxHat, t, 0));\nreturn;\n}\ntextureStore(scalOut, t, correctCell(t, xb, xf, scalIn, scalHat));\ntextureStore(auxOut, t, correctCell(t, xb, xf, auxIn, auxHat));\n}", Lo = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var vel: texture_3d<f32>;\n@group(0) @binding(2) var<storage, read_write> curlOut: array<vec4<f32>>;\nfn V(c0: vec3<i32>) -> vec3<f32> {\nlet c = clamp(c0, vec3<i32>(0), vec3<i32>(P.dims) - 1);\nlet lo = textureLoad(vel, c, 0);\nreturn 0.5 * vec3<f32>(\nlo.x + textureLoad(vel, c + vec3<i32>(1, 0, 0), 0).x,\nlo.y + textureLoad(vel, c + vec3<i32>(0, 1, 0), 0).y,\nlo.z + textureLoad(vel, c + vec3<i32>(0, 0, 1), 0).z);\n}\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid >= P.dims)) { return; }\nlet c = vec3<i32>(gid);\nlet L = V(c - vec3<i32>(1, 0, 0));\nlet R = V(c + vec3<i32>(1, 0, 0));\nlet D = V(c - vec3<i32>(0, 1, 0));\nlet U = V(c + vec3<i32>(0, 1, 0));\nlet B = V(c - vec3<i32>(0, 0, 1));\nlet Fr = V(c + vec3<i32>(0, 0, 1));\nlet w = vec3<f32>(\n(U.z - D.z) - (Fr.y - B.y),\n(Fr.x - B.x) - (R.z - L.z),\n(R.y - L.y) - (U.x - D.x)) * (0.5 / P.h);\ncurlOut[cellIndex(c)] = vec4<f32>(w, length(w));\n}", Ro = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var<storage, read> curl: array<vec4<f32>>;\n@group(0) @binding(2) var<storage, read> solid: array<u32>;\n@group(0) @binding(3) var<storage, read_write> forceOut: array<vec4<f32>>;\nfn W(c: vec3<i32>) -> f32 {\nreturn curl[cellIndex(clamp(c, vec3<i32>(0), vec3<i32>(P.dims) - 1))].w;\n}\nfn blocked(c: vec3<i32>) -> bool {\nif (!inGrid(c)) { return boundaryKind(c) != BND_OPEN; }\nreturn solid[cellIndex(c)] != SOLID_NONE;\n}\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid >= P.dims)) { return; }\nlet c = vec3<i32>(gid);\nlet i = cellIndex(c);\nvar f = vec3<f32>(0.0);\nvar nearSurface = solid[i] != SOLID_NONE;\nfor (var a = 0u; a < 3u; a++) {\nnearSurface = nearSurface || blocked(c + axisI(a)) || blocked(c - axisI(a));\n}\nif (!nearSurface) {\nlet grad = vec3<f32>(\nW(c + vec3<i32>(1, 0, 0)) - W(c - vec3<i32>(1, 0, 0)),\nW(c + vec3<i32>(0, 1, 0)) - W(c - vec3<i32>(0, 1, 0)),\nW(c + vec3<i32>(0, 0, 1)) - W(c - vec3<i32>(0, 0, 1)));\nlet len = length(grad);\nif (len > 1e-5) {\nf = P.vorticity * P.h * cross(grad / len, curl[i].xyz);\n}\n}\nforceOut[i] = vec4<f32>(f, 0.0);\n}", zo = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var scalIn: texture_3d<f32>;\n@group(0) @binding(2) var auxIn: texture_3d<f32>;\n@group(0) @binding(3) var<storage, read> solid: array<u32>;\n@group(0) @binding(4) var scalOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(5) var auxOut: texture_storage_3d<rgba16float, write>;\noverride MIXING: f32 = 2.5e-4;\noverride MIX_PASSES: f32 = 1.0;\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid >= P.dims)) { return; }\nlet c = vec3<i32>(gid);\nlet s = textureLoad(scalIn, c, 0);\nlet a = textureLoad(auxIn, c, 0);\nif (solid[cellIndex(c)] != SOLID_NONE) {\ntextureStore(scalOut, c, s);\ntextureStore(auxOut, c, a);\nreturn;\n}\nlet k = min(MIXING * P.dt / (P.h * P.h) / MIX_PASSES, 0.16);\nvar ds = vec4<f32>(0.0);\nvar da = vec4<f32>(0.0);\nfor (var ax = 0u; ax < 3u; ax++) {\nfor (var sgn = -1; sgn <= 1; sgn += 2) {\nlet n = c + axisI(ax) * sgn;\nif (inGrid(n) && solid[cellIndex(n)] == SOLID_NONE) {\nds += textureLoad(scalIn, n, 0) - s;\nda += textureLoad(auxIn, n, 0) - a;\n}\n}\n}\ntextureStore(scalOut, c, vec4<f32>(s.x, s.yz + k * ds.yz, s.w));\ntextureStore(auxOut, c, vec4<f32>(a.xy + k * da.xy, a.zw));\n}", Bo = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var velIn: texture_3d<f32>;\n@group(0) @binding(2) var scalIn: texture_3d<f32>;\n@group(0) @binding(3) var auxIn: texture_3d<f32>;\n@group(0) @binding(4) var<storage, read> confine: array<vec4<f32>>;\n@group(0) @binding(5) var<storage, read> solid: array<u32>;\n@group(0) @binding(6) var<storage, read> logs: array<LogGPU>;\n@group(0) @binding(7) var velOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(8) var scalOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(9) var auxOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(10) var<storage, read_write> expand: array<f32>;\n@group(0) @binding(11) var geoMap: texture_2d_array<f32>;\n@group(0) @binding(12) var fluxMap: texture_2d_array<f32>;\n@group(0) @binding(13) var mapSamp: sampler;\n@group(0) @binding(14) var bedMap: texture_2d<f32>;\n@group(0) @binding(15) var clampSamp: sampler;\noverride SURFACE_LAYER: f32 = 0.011;\noverride SOOT_SCALE: f32 = 1.0;\noverride COOL_SCALE: f32 = 1.0;\nconst BED_LAYER: f32 = 0.008;\nconst RHO_WOODGAS: f32 = 0.5;\nconst RHO_CO: f32 = 0.35;\nconst RHO_STEAM: f32 = 0.45;\nconst STEAM_SMOKE: f32 = 0.3;\nconst SOOT_SMOKE: f32 = 0.15;\nconst SMOKE_BURN: f32 = 0.25;\nconst TAR: f32 = 0.6;\nconst CO_IGNITE: f32 = 900.0;\nconst CO_STOICH: f32 = 2.4;\nconst CO_HEAT: f32 = 1.2;\nfn noiseComp(p: vec3<f32>, a: u32) -> f32 {\nvar o = vec3<f32>(0.0);\nif (a == 1u) { o = vec3<f32>(31.7, 11.3, 5.9); }\nif (a == 2u) { o = vec3<f32>(-7.1, 23.9, 47.3); }\nreturn valueNoise(p + o) * 2.0 - 1.0;\n}\nfn faceForce(t: vec3<i32>, a: u32, v0: f32) -> f32 {\nlet ca = t - axisI(a);\nvar T = 0.0;\nvar conf = 0.0;\nvar n = 0.0;\nif (inGrid(ca)) {\nT += textureLoad(scalIn, ca, 0).x;\nconf += confine[cellIndex(ca)][a];\nn += 1.0;\n}\nif (inGrid(t)) {\nT += textureLoad(scalIn, t, 0).x;\nconf += confine[cellIndex(t)][a];\nn += 1.0;\n}\nT /= n;\nconf /= n;\nlet dt = P.dt;\nlet p = facePos(t, a);\nvar v = v0;\nif (a == 1u) {\nv += P.buoyancy * P.gravity * (T - P.tAmb) / T * dt;\n}\nv += conf * dt;\nlet hot = smoothstep(450.0, 1100.0, T);\nlet q = p * P.h * 22.0 + vec3<f32>(0.0, -P.time * 1.5, P.time * 0.3);\nv += P.turbulence * hot * noiseComp(q, a) * dt;\nif (P.blowVel.w > 0.0) {\nlet d = p - P.blowPos.xyz;\nlet w = exp(-dot(d, d) / (P.blowPos.w * P.blowPos.w)) * P.blowVel.w;\nv = mix(v, P.blowVel[a], clamp(w * 0.35, 0.0, 1.0));\n}\nv = v / (1.0 + P.damping * dt);\nreturn clamp(v, -8.0, 8.0);\n}\nfn solidAverage(tex: texture_3d<f32>, c: vec3<i32>, fallback: vec4<f32>) -> vec4<f32> {\nvar acc = vec4<f32>(0.0);\nvar count = 0.0;\nfor (var a = 0u; a < 3u; a++) {\nfor (var sgn = -1; sgn <= 1; sgn += 2) {\nlet n = c + axisI(a) * sgn;\nif (inGrid(n) && solid[cellIndex(n)] == SOLID_NONE) {\nacc += textureLoad(tex, n, 0);\ncount += 1.0;\n}\n}\n}\nreturn select(fallback, acc / max(count, 1.0), count > 0.0);\n}\nfn updateCell(c: vec3<i32>) {\nlet i = cellIndex(c);\nif (solid[i] != SOLID_NONE) {\ntextureStore(scalOut, c, solidAverage(scalIn, c, ambient()));\ntextureStore(auxOut, c, solidAverage(auxIn, c, vec4<f32>(0.0)));\nexpand[i] = 0.0;\nreturn;\n}\nlet p = vec3<f32>(c) + 0.5;\nlet wp = cellWorld(p);\nlet dt = P.dt;\nlet s = textureLoad(scalIn, c, 0);\nvar T = s.x;\nlet T0 = T;\nvar fuel = max(s.y, 0.0);\nvar ox = clamp(s.z, 0.0, 1.0);\nvar soot = max(s.w, 0.0);\nlet a = textureLoad(auxIn, c, 0);\nvar smoke = max(a.x, 0.0);\nvar co = max(a.y, 0.0);\nfor (var k = 0u; k < MAX_LOGS; k++) {\nlet L = logs[k];\nif (L.a.w < 0.5) { continue; }\nlet loc = logLocal(L, wp);\nif (loc.s < 0.0 || loc.s > L.axis.w || loc.r > L.e1.w + SURFACE_LAYER) { continue; }\nlet uv = logMapUV(L, loc.s, loc.theta);\nlet geo = textureSampleLevel(geoMap, mapSamp, uv, i32(k), 0.0);\nlet d = loc.r - geo.x;\nif (d < 0.0 || d > SURFACE_LAYER || geo.x <= 0.0) { continue; }\nlet w = 2.0 * (1.0 - d / SURFACE_LAYER) / SURFACE_LAYER;\nlet flux = textureSampleLevel(fluxMap, mapSamp, uv, i32(k), 0.0);\nlet fuelIn = max(flux.x, 0.0) / RHO_WOODGAS * w;\nlet coIn = max(flux.z, 0.0) / RHO_CO * w;\nlet steamIn = max(flux.y, 0.0) / RHO_STEAM * w;\nlet total = fuelIn + coIn + steamIn;\nlet added = min(total * dt, 0.5);\nlet share = added / max(total, 1e-9);\nfuel = min(fuel + fuelIn * share, 1.0);\nsmoke += fuelIn * share * TAR * smoothstep(760.0, 560.0, geo.y);\nco = min(co + coIn * share, 1.0);\nox *= 1.0 - added;\nlet o2Density = 0.23 * 1.2 * P.tAmb / max(T, P.tAmb);\nox = max(ox - max(flux.z, 0.0) * 0.57 / o2Density * w * dt, 0.0);\nsmoke += steamIn * share * STEAM_SMOKE;\nT = mix(T, geo.y, added);\nlet rhoCp = 1200.0 * P.tAmb / max(T, P.tAmb);\nT += (geo.y - T) * (1.0 - exp(-15.0 * w / rhoCp * dt));\n}\nlet bedLayer = BED_LAYER / P.h;\nif (p.x > P.ember.x && p.x < P.ember.y && p.z > P.ember.z && p.z < P.ember.w && p.y < P.emberHeight + bedLayer) {\nlet uv = vec2<f32>((p.x - P.ember.x) / (P.ember.y - P.ember.x), (p.z - P.ember.z) / (P.ember.w - P.ember.z));\nlet bed = textureSampleLevel(bedMap, clampSamp, uv, 0.0);\nlet w = 1.0 - clamp((p.y - P.emberHeight) / bedLayer, 0.0, 1.0);\nlet glow = 0.75 + 0.5 * valueNoise(wp * 25.0 + vec3<f32>(0.0, P.time * 0.2, 0.0));\nlet cover = smoothstep(0.003, 0.22, bed.z);\nlet hot = bed.x * (1.0 - 0.15 * bed.w) * glow;\nT = mix(T, max(T, hot), clamp(w * 2.5 * dt * cover, 0.0, 1.0));\nlet added = min(bed.y * w * glow * dt, 1.0);\nco = min(co + added, 1.0);\nox *= 1.0 - added;\n}\nfor (var b = 0u; b < 4u; b++) {\nlet B = P.burners[b];\nif (B.src.x <= 0.0) { continue; }\nlet q = (p - B.pos.xyz) / B.pos.w;\nlet d2 = dot(q, q);\nif (d2 >= 1.0) { continue; }\nlet w = 1.0 - d2;\nlet burnt = min(B.src.z * w * dt, ox / P.stoich);\nlet dT = min(burnt * P.heatRelease, max(1550.0 - T, 0.0));\nT += dT;\nox -= dT / P.heatRelease * P.stoich;\nsoot += dT / P.heatRelease * P.sootYield;\nlet added = min(B.src.x * w * dt, 0.5);\nfuel = min(fuel + added, 1.0);\nox *= 1.0 - added;\nT = max(T, mix(T, B.src.y, w));\n}\nlet ignite = smoothstep(P.tIgnite - 60.0, P.tIgnite + 60.0, T);\nvar burn = P.burnRate * fuel * ox * ignite * dt;\nburn = min(burn, min(fuel, ox / P.stoich));\nfuel -= burn;\nox -= burn * P.stoich;\nT += burn * P.heatRelease;\nsoot += burn * P.sootYield * SOOT_SCALE;\nlet igniteCO = smoothstep(CO_IGNITE - 80.0, CO_IGNITE + 80.0, T);\nvar burnCO = P.burnRate * co * ox * igniteCO * dt;\nburnCO = min(burnCO, min(co, ox / CO_STOICH));\nco -= burnCO;\nox -= burnCO * CO_STOICH;\nT += burnCO * P.heatRelease * CO_HEAT;\nlet hotAir = ox * smoothstep(800.0, 1300.0, T);\nlet sootOx = min(soot, P.sootBurn * soot * hotAir * dt);\nsoot -= sootOx;\nT += sootOx * 200.0;\nsmoke -= min(smoke, SMOKE_BURN * P.sootBurn * smoke * hotAir * dt);\nsmoke += SOOT_SMOKE * sootOx;\nlet condense = fuel * P.smokeYield * smoothstep(650.0, 450.0, T) * dt;\nfuel -= condense;\nsmoke += condense;\nlet tk = T * 0.001;\nlet ta = P.tAmb * 0.001;\nT -= P.cooling * COOL_SCALE * (1.0 + 6.0 * soot) * (tk * tk * tk * tk - ta * ta * ta * ta) * dt;\nT = clamp(T, P.tAmb, 2300.0);\nsoot = soot / (1.0 + 0.1 * dt);\nsmoke = smoke / (1.0 + P.smokeDecay * dt);\nlet dilation = P.expansion * (T - T0) / (0.5 * (T + T0) * dt);\nexpand[i] = dilation * P.h;\ntextureStore(scalOut, c, vec4<f32>(T, fuel, ox, soot));\ntextureStore(auxOut, c, vec4<f32>(smoke, co, 0.0, 0.0));\n}\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid > P.dims)) { return; }\nlet t = vec3<i32>(gid);\nlet vin = textureLoad(velIn, t, 0);\nvar vel = vec4<f32>(0.0);\nfor (var a = 0u; a < 3u; a++) {\nif (!faceValid(t, a)) { continue; }\nlet kind = faceKind(t, a);\nif (kind == FACE_FLUE) {\nvel[a] = P.flueSpeed;\n} else if (kind == FACE_FREE) {\nvel[a] = faceForce(t, a, vin[a]);\n} else {\nvel[a] = solidFaceVelocity(t, a);\n}\n}\ntextureStore(velOut, t, vel);\nif (all(gid < P.dims)) {\nupdateCell(t);\n}\n}", Vo = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var vel: texture_3d<f32>;\n@group(0) @binding(2) var<storage, read> solid: array<u32>;\n@group(0) @binding(3) var<storage, read> expand: array<f32>;\n@group(0) @binding(4) var<storage, read_write> divOut: array<f32>;\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid >= P.dims)) { return; }\nlet c = vec3<i32>(gid);\nlet i = cellIndex(c);\nif (solid[i] != SOLID_NONE) {\ndivOut[i] = 0.0;\nreturn;\n}\nlet lo = textureLoad(vel, c, 0);\nlet d = textureLoad(vel, c + vec3<i32>(1, 0, 0), 0).x - lo.x\n+ textureLoad(vel, c + vec3<i32>(0, 1, 0), 0).y - lo.y\n+ textureLoad(vel, c + vec3<i32>(0, 0, 1), 0).z - lo.z;\ndivOut[i] = d - expand[i];\n}", Ho = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var<storage, read> div: array<f32>;\n@group(0) @binding(2) var<storage, read> solid: array<u32>;\n@group(0) @binding(3) var<storage, read_write> pressure: array<f32>;\noverride PARITY: u32 = 0u;\noverride OMEGA: f32 = 1.85;\nconst LEAK: f32 = 0.02;\nvar<private> sum: f32;\nvar<private> count: f32;\nfn visit(n: vec3<i32>) {\nif (!inGrid(n)) {\nif (boundaryKind(n) == BND_OPEN) {\ncount += 1.0;\n}\nreturn;\n}\nlet j = cellIndex(n);\nif (solid[j] == SOLID_NONE) {\nsum += pressure[j];\ncount += 1.0;\n}\n}\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nlet y = gid.y;\nlet z = gid.z;\nlet x = gid.x * 2u + ((y + z + PARITY) & 1u);\nif (x >= P.dims.x || y >= P.dims.y || z >= P.dims.z) { return; }\nlet c = vec3<i32>(i32(x), i32(y), i32(z));\nlet i = cellIndex(c);\nif (solid[i] != SOLID_NONE) { return; }\nsum = 0.0;\ncount = 0.0;\nvisit(c - vec3<i32>(1, 0, 0));\nvisit(c + vec3<i32>(1, 0, 0));\nvisit(c - vec3<i32>(0, 1, 0));\nvisit(c + vec3<i32>(0, 1, 0));\nvisit(c - vec3<i32>(0, 0, 1));\nvisit(c + vec3<i32>(0, 0, 1));\npressure[i] = mix(pressure[i], (sum - div[i]) / (count + LEAK), OMEGA);\n}", Uo = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var velIn: texture_3d<f32>;\n@group(0) @binding(2) var<storage, read> solid: array<u32>;\n@group(0) @binding(3) var<storage, read> pressure: array<f32>;\n@group(0) @binding(4) var velOut: texture_storage_3d<rgba16float, write>;\n@group(0) @binding(5) var<storage, read> logs: array<LogGPU>;\nfn pressureAt(c: vec3<i32>) -> f32 {\nif (inGrid(c)) { return pressure[cellIndex(c)]; }\nreturn 0.0;\n}\nfn projectFace(f: vec3<i32>, a: u32) -> f32 {\nlet kind = faceKind(f, a);\nif (kind == FACE_BLOCKED) { return solidFaceVelocity(f, a); }\nif (kind == FACE_FLUE) { return P.flueSpeed; }\nreturn textureLoad(velIn, f, 0)[a] - (pressureAt(f) - pressureAt(f - axisI(a)));\n}\n@compute @workgroup_size(8, 4, 4)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\nif (any(gid > P.dims)) { return; }\nlet t = vec3<i32>(gid);\nvar vel = vec4<f32>(0.0);\nfor (var a = 0u; a < 3u; a++) {\nvel[a] = projectFace(clampFace(t, a), a);\n}\ntextureStore(velOut, t, vel);\n}", Wo = "@group(0) @binding(0) var<uniform> P: SimParams;\n@group(0) @binding(1) var scal: texture_3d<f32>;\n@group(0) @binding(2) var<storage, read_write> radOut: array<vec4<f32>>;\nconst BLOCKS = vec3<u32>(4u, 3u, 2u);\nconst WG: u32 = 256u;\nvar<workgroup> acc: array<vec4<f32>, 256>;\n@compute @workgroup_size(256)\nfn main(@builtin(workgroup_id) wid: vec3<u32>, @builtin(local_invocation_index) li: u32) {\nlet b = wid.x;\nlet size = (P.dims + BLOCKS - 1u) / BLOCKS;\nlet start = vec3<u32>(b % BLOCKS.x, (b / BLOCKS.x) % BLOCKS.y, b / (BLOCKS.x * BLOCKS.y)) * size;\nlet ext = min(start + size, P.dims) - start;\nlet n = ext.x * ext.y * ext.z;\nlet ta = P.tAmb * 0.001;\nlet ta4 = ta * ta * ta * ta;\nvar sum = vec4<f32>(0.0);\nfor (var k = li; k < n; k += WG) {\nlet cell = start + vec3<u32>(k % ext.x, (k / ext.x) % ext.y, k / (ext.x * ext.y));\nlet s = textureLoad(scal, cell, 0);\nlet tk = s.x * 0.001;\nlet w = P.cooling * (1.0 + 6.0 * max(s.w, 0.0)) * max(tk * tk * tk * tk - ta4, 0.0);\nsum += vec4<f32>((vec3<f32>(cell) + 0.5) * w, w);\n}\nacc[li] = sum;\nworkgroupBarrier();\nfor (var stride = WG / 2u; stride > 0u; stride = stride >> 1u) {\nif (li < stride) {\nacc[li] += acc[li + stride];\n}\nworkgroupBarrier();\n}\nif (li == 0u) {\nlet total = acc[0];\nvar centre = vec3<f32>(start) + vec3<f32>(ext) * 0.5;\nif (total.w > 1e-6) { centre = total.xyz / total.w; }\nradOut[b] = vec4<f32>(P.origin + centre * P.h, total.w * 1200.0 * P.h * P.h * P.h);\n}\n}", Go = 368, Ko = [
	8,
	4,
	4
], qo = 24, Jo = 25e-5, Yo = .15;
function Xo(e, t) {
	let [n, r, i] = e.domain.size, a = Math.cbrt(n * r * i / t.cells), o = Math.round(n / a), s = n / o;
	return {
		dims: [
			o,
			Math.round(r / s),
			Math.round(i / s)
		],
		h: s
	};
}
var Zo = class {
	device;
	quality;
	logs;
	dims;
	h;
	origin;
	room;
	time = 0;
	vel;
	scal;
	aux;
	buffers = [];
	paramsBuf;
	pressure;
	solid;
	radiation;
	expand;
	paramData = /* @__PURE__ */ new ArrayBuffer(Go);
	frame = 0;
	flameStaging = null;
	flameBusy = !1;
	flamePower = 0;
	clearStage;
	stages;
	pressureStages;
	finalStages;
	constructor(e, t, n) {
		this.device = e, this.quality = t, this.logs = n, this.room = n.room;
		let r = Xo(this.room, t);
		this.dims = r.dims, this.h = r.h, this.origin = this.room.domain.min;
		let [i, a, o] = this.dims, s = i * a * o, c = (t, n) => e.createTexture({
			label: t,
			size: n,
			dimension: "3d",
			format: "rgba16float",
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC
		});
		this.vel = [
			0,
			1,
			2
		].map((e) => c(`velocity ${e}`, [
			i + 1,
			a + 1,
			o + 1
		])), this.scal = [
			0,
			1,
			2
		].map((e) => c(`scalars ${e}`, [
			i,
			a,
			o
		])), this.aux = [
			0,
			1,
			2
		].map((e) => c(`smoke ${e}`, [
			i,
			a,
			o
		]));
		let l = (t, n, r = GPUBufferUsage.STORAGE) => {
			let i = e.createBuffer({
				label: t,
				size: n,
				usage: r
			});
			return this.buffers.push(i), i;
		};
		this.paramsBuf = l("sim params", Go, GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST);
		let u = l("curl", s * 16), d = l("confinement", s * 16), f = l("expansion", s * 4, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC);
		this.expand = f;
		let p = l("divergence", s * 4);
		this.solid = l("solid", s * 4, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC), this.pressure = l("pressure", s * 4, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC), this.radiation = l("radiation blocks", 384, GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC);
		let m = e.createSampler({
			magFilter: "linear",
			minFilter: "linear",
			addressModeU: "clamp-to-edge",
			addressModeV: "clamp-to-edge",
			addressModeW: "clamp-to-edge"
		}), [h, g, _] = this.vel.map((e) => e.createView()), [v, y, b] = this.scal.map((e) => e.createView()), [x, S, C] = this.aux.map((e) => e.createView()), w = { buffer: this.paramsBuf }, T = { buffer: this.solid }, D = { buffer: n.logBuffer }, O = n.geo.createView({ dimension: "2d-array" }), k = n.flux.createView({ dimension: "2d-array" }), A = this.groups(i, a, o), j = this.groups(i + 1, a + 1, o + 1), M = (t, n, r, i, a) => Qo(e, t, ko + ye + n, r, i, a);
		this.clearStage = M("clear", Mo, [
			w,
			h,
			v,
			x
		], j);
		let ee = t.mixRef ? (this.h / t.mixRef) ** (4 / 3) : 1, N = 2 * Math.ceil((Math.ceil(Jo * ee * E / (this.h * this.h) / Yo) - 1) / 2) + 1, te = {
			MIXING: Jo * ee,
			MIX_PASSES: N
		}, ne = M("mix", zo, [
			w,
			y,
			S,
			T,
			b,
			C
		], A, te), re = { TRACE_CELLS: t.traceCells ?? 0 }, ie = N > 1 ? M("mix back", zo, [
			w,
			b,
			C,
			T,
			y,
			S
		], A, te) : ne;
		this.stages = [
			M("solid", No, [
				w,
				D,
				O,
				n.mapSampler,
				T
			], A),
			M("advect A", Po + Fo, [
				w,
				m,
				h,
				v,
				x,
				_,
				b,
				C
			], j, re),
			M("advect B", Po + Io, [
				w,
				m,
				h,
				v,
				x,
				_,
				b,
				C,
				g,
				y,
				S
			], j, re),
			...Array.from({ length: N }, (e, t) => t % 2 ? ie : ne),
			M("curl", Lo, [
				w,
				g,
				{ buffer: u }
			], A),
			M("confine", Ro, [
				w,
				{ buffer: u },
				T,
				{ buffer: d }
			], A),
			M("forces", Ao + jo + Bo, [
				w,
				g,
				b,
				C,
				{ buffer: d },
				T,
				D,
				_,
				v,
				x,
				{ buffer: f },
				O,
				k,
				n.mapSampler,
				n.bedMap.createView(),
				m
			], j, {
				SURFACE_LAYER: Math.max(.011, (t.fuelLayer ?? 0) * this.h),
				SOOT_SCALE: t.sootScale ?? 1,
				COOL_SCALE: t.coolRef ? Math.sqrt(this.h / t.coolRef) : 1
			}),
			M("divergence", Vo, [
				w,
				_,
				T,
				{ buffer: f },
				{ buffer: p }
			], A)
		];
		let ae = this.groups(Math.ceil(i / 2), a, o), oe = [
			w,
			{ buffer: p },
			T,
			{ buffer: this.pressure }
		];
		this.pressureStages = [M("pressure red", Ho, oe, ae, { PARITY: 0 }), M("pressure black", Ho, oe, ae, { PARITY: 1 })], this.finalStages = [M("project", Ao + jo + Uo, [
			w,
			_,
			T,
			{ buffer: this.pressure },
			h,
			D
		], j), M("radiation", Wo, [
			w,
			v,
			{ buffer: this.radiation }
		], [
			qo,
			1,
			1
		])], n.attach({
			scalars: v,
			velocity: h,
			sampler: m,
			radiation: this.radiation,
			radiationBlocks: qo,
			origin: this.origin,
			h: this.h,
			dims: this.dims
		}, t);
	}
	get scalars() {
		return this.scal[0];
	}
	get smoke() {
		return this.aux[0];
	}
	get velocity() {
		return this.vel[0];
	}
	get solidCells() {
		return this.solid;
	}
	reset(e) {
		this.time = 0, this.writeParams(0, e, null), this.device.queue.writeBuffer(this.pressure, 0, new Float32Array(this.dims[0] * this.dims[1] * this.dims[2])), this.device.queue.writeBuffer(this.radiation, 0, /* @__PURE__ */ new Float32Array(96));
		let t = this.device.createCommandEncoder({ label: "sim reset" }), n = t.beginComputePass();
		this.clearStage.run(n), n.end(), this.device.queue.submit([t.finish()]);
	}
	step(e, t, n) {
		this.time += e, this.frame++, this.writeParams(e, t, n);
		let r = this.device.createCommandEncoder({ label: "sim step" }), i = r.beginComputePass({ label: "fire solver" });
		this.logs.encode(i);
		for (let e of this.stages) e.run(i);
		for (let e = 0; e < this.quality.pressureIterations; e++) this.pressureStages[0].run(i), this.pressureStages[1].run(i);
		for (let e of this.finalStages) e.run(i);
		i.end(), this.device.queue.submit([r.finish()]);
	}
	sampleFlamePower() {
		if (this.flameBusy) return;
		this.flameBusy = !0;
		let e = this.flameStaging ??= this.device.createBuffer({
			label: "flame power",
			size: 384,
			usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
		}), t = this.device.createCommandEncoder({ label: "flame power" });
		t.copyBufferToBuffer(this.radiation, 0, e, 0, 384), this.device.queue.submit([t.finish()]), e.mapAsync(GPUMapMode.READ).then(() => {
			let t = new Float32Array(e.getMappedRange()).slice();
			e.unmap();
			let n = 0;
			for (let e = 0; e < qo; e++) n += t[e * 4 + 3];
			this.flamePower = n, this.logs.room === this.room && (this.logs.flames = t), this.flameBusy = !1;
		}, () => this.flameBusy = !1);
	}
	async readFields() {
		let [e, t, n] = this.dims, r = async (e) => {
			let [t, n, r] = [
				e.width,
				e.height,
				e.depthOrArrayLayers
			], i = Math.ceil(t * 8 / 256) * 256, a = this.device.createBuffer({
				size: i * n * r,
				usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
			}), o = this.device.createCommandEncoder();
			o.copyTextureToBuffer({ texture: e }, {
				buffer: a,
				bytesPerRow: i,
				rowsPerImage: n
			}, [
				t,
				n,
				r
			]), this.device.queue.submit([o.finish()]), await a.mapAsync(GPUMapMode.READ);
			let s = new Uint16Array(a.getMappedRange()), c = new Float32Array(t * n * r * 4), l = i / 2;
			for (let e = 0; e < r; e++) for (let r = 0; r < n; r++) {
				let i = (e * n + r) * l, a = (e * n + r) * t * 4;
				for (let e = 0; e < t * 4; e++) c[a + e] = Kr(s[i + e]);
			}
			return a.unmap(), a.destroy(), c;
		}, i = async (e, t) => {
			let n = this.device.createBuffer({
				size: t,
				usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
			}), r = this.device.createCommandEncoder();
			r.copyBufferToBuffer(e, 0, n, 0, t), this.device.queue.submit([r.finish()]), await n.mapAsync(GPUMapMode.READ);
			let i = n.getMappedRange().slice(0);
			return n.destroy(), i;
		}, a = new Uint32Array(await i(this.solid, e * t * n * 4)), o = new Float32Array(await i(this.radiation, 384));
		return {
			expand: new Float32Array(await i(this.expand, e * t * n * 4)),
			pressure: new Float32Array(await i(this.pressure, e * t * n * 4)),
			vel: await r(this.vel[0]),
			scal: await r(this.scal[0]),
			smoke: await r(this.aux[0]),
			solid: a,
			radiation: o
		};
	}
	destroy() {
		for (let e of [
			...this.vel,
			...this.scal,
			...this.aux
		]) e.destroy();
		for (let e of this.buffers) e.destroy();
		this.flameStaging?.destroy();
	}
	groups(e, t, n) {
		return [
			Math.ceil(e / Ko[0]),
			Math.ceil(t / Ko[1]),
			Math.ceil(n / Ko[2])
		];
	}
	toCells(e) {
		return [
			(e[0] - this.origin[0]) / this.h,
			(e[1] - this.origin[1]) / this.h,
			(e[2] - this.origin[2]) / this.h
		];
	}
	writeParams(e, t, n) {
		let r = new Float32Array(this.paramData), i = new Uint32Array(this.paramData), a = this.h, o = this.origin;
		i.set(this.dims, 0), i[3] = this.frame, r.set(o, 4), r[7] = a, r[8] = e, r[9] = this.time, r[10] = 300, r[11] = t.buoyancy, r[12] = t.vorticity * (this.quality.swirl ?? 1), r[13] = t.damping, r[14] = t.burnRate, r[15] = t.ignitionTemp, r[16] = t.heatRelease, r[17] = t.stoich, r[18] = t.sootYield, r[19] = t.sootBurn, r[20] = t.cooling;
		let s = this.room, c = s.opening, l = s.enclosure === "open";
		r[21] = c.apex / a, r[22] = l ? 0 : t.draft * Math.sqrt(Math.max(t.gravity, 0) / 9.81), r[23] = t.turbulence, r[24] = t.smokeYield, r[25] = t.smokeDecay, r[26] = 0, r[27] = 0, n && n.strength > 0 ? (r.set([...this.toCells(n.pos), n.radius / a], 28), r.set([...n.vel, n.strength], 32)) : r.fill(0, 28, 36);
		let u = s.bed;
		r.set([
			(u.minX - o[0]) / a,
			(u.maxX - o[0]) / a,
			(u.minZ - o[2]) / a,
			(u.maxZ - o[2]) / a
		], 36);
		let d = this.dims[2];
		l ? r.fill(0, 40, 48) : (r.set([
			-o[0] / a,
			w.backHalfWidth / a,
			w.frontHalfWidth / a,
			-o[2] / a
		], 40), r.set([
			(-T.halfWidth - o[0]) / a,
			(T.halfWidth - o[0]) / a,
			d - T.depth / a,
			d
		], 44)), r[48] = A / a, r[49] = c.spring / a, r[50] = t.expansion, r[51] = c.halfWidth / a, i[52] = +!!l;
		let f = s.ring;
		r[53] = f ? f.height / a : 0, r[54] = t.gravity, r[55] = 0, r.set(f ? [
			-o[0] / a,
			-o[2] / a,
			f.inner / a,
			f.outer / a
		] : [
			0,
			0,
			0,
			0
		], 56);
		let p = this.logs.burners();
		for (let e = 0; e < 4; e++) {
			let n = p[e], i = 60 + e * 8;
			if (!n) {
				r.fill(0, i, i + 8);
				continue;
			}
			let o = Math.max(n.radius, 1.3 * a), s = 8 * Math.PI * o ** 3 / 15, c = n.power / (t.heatRelease * 1200) / s;
			r.set([
				...this.toCells(n.pos),
				o / a,
				.65 * c,
				n.temp,
				.35 * c,
				0
			], i);
		}
		this.device.queue.writeBuffer(this.paramsBuf, 0, this.paramData);
	}
};
function Qo(e, t, n, r, i, a) {
	let o = e.createShaderModule({
		label: t,
		code: n
	}), s = e.createComputePipeline({
		label: t,
		layout: "auto",
		compute: {
			module: o,
			entryPoint: "main",
			constants: a
		}
	}), c = e.createBindGroup({
		label: t,
		layout: s.getBindGroupLayout(0),
		entries: r.map((e, t) => ({
			binding: t,
			resource: e
		}))
	}), [l, u, d] = i;
	return { run(e) {
		e.setPipeline(s), e.setBindGroup(0, c), e.dispatchWorkgroups(l, u, d);
	} };
}
//#endregion
//#region src/sim/LogPhysics.ts
var $o = 1, es = 2, ts = 4, ns = 8, rs = (e, t) => (e & 65535) << 16 | t & 65535, is = 9.81, as = .003, os = .45, ss = 4, cs = .08, ls = .1, us = .9, ds = 3, fs = 50, ps = .35, ms = .05, hs = .12, gs = 2.5, _s = 10, vs = 1.5, ys = .007, bs = .24, xs = (e) => ({
	x: e[0],
	y: e[1],
	z: e[2]
}), Ss = (e) => [
	e.x,
	e.y,
	e.z
], Cs = (e) => ({
	x: e[0],
	y: e[1],
	z: e[2],
	w: e[3]
}), ws = class t {
	R;
	world;
	logs = /* @__PURE__ */ new Map();
	owner = /* @__PURE__ */ new Map();
	staticKind = /* @__PURE__ */ new Map();
	poker;
	pokerMove = null;
	fireplace = null;
	grab = null;
	time = 0;
	gravity = is;
	impacts = [];
	pokes = [];
	static async load() {
		let e = await import("./rapier-6VW5g26b.js");
		return await e.init(), new t(e);
	}
	constructor(e) {
		this.R = e, this.world = new e.World({
			x: 0,
			y: -9.81,
			z: 0
		}), this.world.lengthUnit = .2, this.world.numSolverIterations = 8;
		let t = this.world.createRigidBody(e.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -2, 0)), n = this.world.createCollider(e.ColliderDesc.capsule(bs / 2, ys).setFriction(.3).setCollisionGroups(rs(ts, es)), t);
		n.setEnabled(!1), this.poker = {
			body: t,
			collider: n,
			active: !1
		};
	}
	setRoom(t) {
		let r = this.R;
		this.fireplace && this.world.removeRigidBody(this.fireplace), this.staticKind.clear();
		let o = this.world.createRigidBody(r.RigidBodyDesc.fixed());
		this.fireplace = o;
		let c = (e, t, n = $o) => {
			e.setFriction(t === "iron" ? .45 : t === "ground" ? .9 : .7).setRestitution(.1).setCollisionGroups(rs(n, es)), this.staticKind.set(this.world.createCollider(e, o).handle, t);
		}, l = (e, t, n, i = $o) => c(r.ColliderDesc.cuboid((t[0] - e[0]) / 2, (t[1] - e[1]) / 2, (t[2] - e[2]) / 2).setTranslation((e[0] + t[0]) / 2, (e[1] + t[1]) / 2, (e[2] + t[2]) / 2), n, i), u = (t, i, o) => {
			let l = e(i, t), u = v([
				0,
				1,
				0
			], s(l)), d = n($(t, i), .5);
			c(r.ColliderDesc.capsule(a(l) / 2, o).setTranslation(d[0], d[1], d[2]).setRotation(Cs(u)), "iron");
		}, { frontHalfWidth: d, backHalfWidth: f, depth: p, height: m } = w, h = t.bed;
		if (t.enclosure === "open") {
			if (l([
				-4,
				-.3,
				-4
			], [
				4,
				0,
				4
			], "ground"), l([
				h.minX * .4,
				0,
				h.minZ * .4
			], [
				h.maxX * .4,
				A * .4,
				h.maxZ * .4
			], "coals"), t.ring) for (let e of Ke(t.ring)) {
				let t = [];
				for (let n = 0; n <= 4; n++) {
					let r = n / 4 * Math.PI - Math.PI / 2;
					for (let i = 0; i < 8; i++) {
						let a = i / 8 * Math.PI * 2 + n % 2 * .4;
						t.push(Math.cos(r) * Math.cos(a) * e.radius, (Math.sin(r) * .5 + .5) * e.height - e.height * .35, Math.cos(r) * Math.sin(a) * e.radius);
					}
				}
				let n = r.ColliderDesc.convexHull(new Float32Array(t));
				n && c(n.setTranslation(e.centre[0], e.centre[1], e.centre[2]).setRotation(Cs(g([
					0,
					1,
					0
				], e.turn))), "stone");
			}
			{
				let e = t.ring ? t.ring.outer + .05 : t.pit ?? .5;
				for (let t = 0; t < 16; t++) {
					let n = t / 16 * Math.PI * 2, i = g([
						0,
						1,
						0
					], -n);
					c(r.ColliderDesc.cuboid(.05, .4, e * Math.tan(Math.PI / 16) + .02).setTranslation(Math.cos(n) * (e + .05), .4, Math.sin(n) * (e + .05)).setRotation(Cs(i)), "wall", ns);
				}
			}
			for (let e of this.logs.values()) e.body.wakeUp();
			return;
		}
		if (l([
			-.9,
			-.3,
			-.7
		], [
			.9,
			0,
			.6
		], "hearth"), l([
			h.minX,
			0,
			h.minZ
		], [
			h.maxX,
			A * .7,
			h.maxZ
		], "coals"), t.support === "grate") {
			l([
				j.minX,
				0,
				j.minZ
			], [
				j.maxX,
				j.top,
				j.maxZ
			], "iron");
			for (let [e, t] of M()) u(e, t, .007);
		} else {
			let e = We;
			for (let t of e.x) u([
				t,
				e.barY,
				e.back
			], [
				t,
				e.barY,
				e.front
			], e.barRadius), u([
				t,
				0,
				e.postZ
			], [
				t,
				e.postTop,
				e.postZ
			], e.postRadius);
		}
		l([
			-.9,
			-.3,
			-p - .3
		], [
			.9,
			m + .3,
			-p
		], "wall"), l([
			-.9,
			m,
			-p - .3
		], [
			.9,
			m + .3,
			.1
		], "wall");
		for (let t of [-1, 1]) {
			let o = [
				t * d,
				0,
				0
			], l = [
				t * f,
				0,
				-p
			], u = s(e(l, o)), h = s([
				t * p,
				0,
				f - d
			]), g = _(u, [
				0,
				1,
				0
			], i(u, [
				0,
				1,
				0
			])), v = $(n($(o, l), .5), $(n(h, .15), [
				0,
				m / 2,
				0
			])), y = a(e(l, o));
			c(r.ColliderDesc.cuboid(y / 2 + .3, m / 2 + .3, .15).setTranslation(v[0], v[1], v[2]).setRotation(Cs(g)), "wall");
		}
		l([
			-.9,
			0,
			0
		], [
			.9,
			t.opening.apex,
			.3
		], "wall", ns);
		for (let e of this.logs.values()) e.body.wakeUp();
	}
	addSupport(e, t = "wall") {
		let n = this.fireplace, r = this.R.ColliderDesc.convexHull(new Float32Array(e.flat()));
		if (!n || !r) return -1;
		r.setFriction(.8).setRestitution(0).setCollisionGroups(rs($o, es));
		let i = this.world.createCollider(r, n);
		return this.staticKind.set(i.handle, t), i.handle;
	}
	removeSupport(e) {
		let t = this.world.getCollider(e);
		if (t) {
			this.staticKind.delete(e), this.world.removeCollider(t, !0);
			for (let e of this.logs.values()) e.body.wakeUp();
		}
	}
	addLog(e, t, n, r) {
		let i = this.R, a = this.world.createRigidBody(i.RigidBodyDesc.dynamic().setTranslation(...t.centre).setRotation(Cs(t.rot)).setLinvel(...t.vel).setAngvel(xs(t.spin)).setLinearDamping(.1).setAngularDamping(1.5).setCcdEnabled(!0)), o = r.pieces.map((t) => {
			let n = (i.ColliderDesc.roundConvexHull(t, as) ?? i.ColliderDesc.ball(.01)).setDensity(r.density).setFriction(.8).setRestitution(0).setCollisionGroups(rs(es, 15)), o = this.world.createCollider(n, a);
			return this.owner.set(o.handle, e), o;
		});
		this.logs.set(e, {
			id: e,
			body: a,
			colliders: o,
			length: n,
			radius: Ts(r),
			prevVel: [...t.vel],
			age: 0,
			lastImpact: -1
		});
	}
	setShape(e, t) {
		let n = this.logs.get(e);
		n && (t.pieces.forEach((e, r) => {
			let i = n.colliders[r];
			i && (i.setShape(new this.R.RoundConvexPolyhedron(e, null, as)), i.setDensity(t.density));
		}), n.radius = Ts(t), this.wakeAround(n));
	}
	removeLog(e) {
		let t = this.logs.get(e);
		if (t) {
			this.wakeAround(t);
			for (let e of t.colliders) this.owner.delete(e.handle);
			this.world.removeRigidBody(t.body), this.logs.delete(e), this.grab?.id === e && (this.grab = null);
		}
	}
	wakeAround(e) {
		e.body.wakeUp();
		for (let t of e.colliders) this.world.contactPairsWith(t, (e) => {
			let t = this.owner.get(e.handle);
			t !== void 0 && this.logs.get(t)?.body.wakeUp();
		});
	}
	has(e) {
		return this.logs.has(e);
	}
	pose(e) {
		let t = this.logs.get(e);
		if (!t) return null;
		let n = t.body, r = n.translation(), i = n.rotation();
		return {
			centre: Ss(r),
			rot: [
				i.x,
				i.y,
				i.z,
				i.w
			],
			vel: Ss(n.velocityAtPoint(r)),
			spin: Ss(n.angvel())
		};
	}
	mass(e) {
		return this.logs.get(e)?.body.mass() ?? 0;
	}
	push(e, t, n) {
		this.logs.get(e)?.body.applyImpulseAtPoint(xs(t), xs(n), !0);
	}
	setGravity(e) {
		if (e !== this.gravity) {
			this.gravity = e, this.world.gravity = {
				x: 0,
				y: -e,
				z: 0
			};
			for (let e of this.logs.values()) e.body.wakeUp();
		}
	}
	step(t) {
		this.time += t;
		let r = t / ss;
		this.world.timestep = r;
		let i = this.pokerMove;
		for (let t = 0; t < ss; t++) {
			if (this.steerHeldLog(r), i && this.poker.active) {
				let r = (t + 1) / ss;
				this.poker.body.setNextKinematicTranslation(xs($(i.from.centre, n(e(i.to.centre, i.from.centre), r)))), this.poker.body.setNextKinematicRotation(Cs(h(i.from.rot, i.to.rot, r)));
			}
			this.world.step();
		}
		this.pokerMove = null, this.settle(t), this.findImpacts(t), this.findPokes();
	}
	settle(e) {
		let t = Math.exp(-12 * e);
		for (let e of this.logs.values()) {
			let n = e.body;
			if (n.isSleeping() || this.grab?.id === e.id) continue;
			let r = n.linvel(), i = n.angvel();
			Math.hypot(r.x, r.y, r.z) + Math.hypot(i.x, i.y, i.z) * e.radius > cs || (n.setLinvel({
				x: r.x * t,
				y: r.y * t,
				z: r.z * t
			}, !1), n.setAngvel({
				x: i.x * t,
				y: i.y * t,
				z: i.z * t
			}, !1));
		}
	}
	findImpacts(t) {
		for (let r of this.logs.values()) {
			let i = Ss(r.body.linvel()), o = e(i, $(r.prevVel, [
				0,
				-this.gravity * r.body.gravityScale() * t,
				0
			]));
			if (r.prevVel = i, r.age++ < 2 || this.grab?.id === r.id) continue;
			let s = a(o);
			if (s < os || this.time - r.lastImpact < .12) continue;
			r.lastImpact = this.time;
			let c = {
				impulse: -1,
				pos: Ss(r.body.worldCom()),
				against: "log"
			};
			for (let e of r.colliders) this.world.contactPairsWith(e, (t) => {
				this.world.contactPair(e, t, (e) => {
					let r = 0;
					for (let t = 0; t < e.numContacts(); t++) r += e.contactImpulse(t);
					let i = e.numSolverContacts();
					if (i === 0 || r <= c.impulse) return;
					let a = [
						0,
						0,
						0
					];
					for (let t = 0; t < i; t++) a = $(a, Ss(e.solverContactPoint(t)));
					c.impulse = r, c.pos = n(a, 1 / i), c.against = t.handle === this.poker.collider.handle ? "poker" : this.owner.has(t.handle) ? "log" : this.staticKind.get(t.handle) ?? "wall";
				});
			});
			c.against !== "poker" && this.impacts.push({
				id: r.id,
				pos: c.pos,
				speed: s,
				energy: .5 * r.body.mass() * s * s,
				against: c.against
			});
		}
	}
	findPokes() {
		this.pokes.length = 0, this.poker.active && this.world.contactPairsWith(this.poker.collider, (e) => {
			let t = this.owner.get(e.handle);
			t !== void 0 && this.world.contactPair(this.poker.collider, e, (e) => {
				e.numSolverContacts() > 0 && !this.pokes.some((e) => e.id === t) && this.pokes.push({
					id: t,
					pos: Ss(e.solverContactPoint(0))
				});
			});
		});
	}
	pick(e, t, r = 6) {
		let i = this.world.castRay(new this.R.Ray(xs(e), xs(t)), r, !0, void 0, rs(65535, es));
		if (!i) return null;
		let a = this.owner.get(i.collider.handle);
		return a === void 0 ? null : {
			id: a,
			point: $(e, n(t, i.timeOfImpact))
		};
	}
	castScene(e, t, r, i = 6) {
		let a = r === void 0 ? void 0 : this.logs.get(r)?.body, o = this.world.castRayAndGetNormal(new this.R.Ray(xs(e), xs(t)), i, !0, void 0, rs(65535, 3), void 0, a);
		if (!o) return null;
		let s = this.owner.get(o.collider.handle) ?? null;
		return {
			point: $(e, n(t, o.timeOfImpact)),
			normal: Ss(o.normal),
			id: s,
			against: s === null ? this.staticKind.get(o.collider.handle) ?? "wall" : "log"
		};
	}
	restHeight(e, t, n, r, i, a, o) {
		let s = new this.R.Capsule(Math.max(r / 2 - i, .01), i), c = v([
			0,
			1,
			0
		], [
			Math.cos(n),
			0,
			Math.sin(n)
		]), l = .7, u = a === void 0 ? void 0 : this.logs.get(a)?.body, d = this.world.castShape({
			x: e,
			y: l,
			z: t
		}, Cs(c), {
			x: 0,
			y: -1,
			z: 0
		}, s, 0, l, !0, void 0, rs(65535, 3), void 0, u, (e) => this.staticKind.get(e.handle) !== "wall" && !o?.has(this.owner.get(e.handle) ?? -1));
		return d ? l - d.time_of_impact : i;
	}
	ridersOf(t) {
		let r = /* @__PURE__ */ new Set(), i = (t) => {
			let r = this.pose(t.id), i = n(p(r.rot, [
				1,
				0,
				0
			]), t.length / 2);
			return [e(r.centre, i), $(r.centre, i)];
		}, o = [t];
		for (; o.length;) {
			let n = this.logs.get(o.pop());
			if (!n) continue;
			let [s, c] = i(n);
			for (let l of this.logs.values()) {
				if (l.id === t || r.has(l.id)) continue;
				let [u, d] = i(l), [f, p] = Es(s, c, u, d);
				a(e(p, f)) < n.radius + l.radius + .01 && p[1] - f[1] > .3 * Math.min(n.radius, l.radius) && (r.add(l.id), o.push(l.id));
			}
		}
		return r;
	}
	overlaps(e, t, n, r) {
		let i = new this.R.Capsule(Math.max(n / 2 - r, .01), r), a = v([
			0,
			1,
			0
		], p(t, [
			1,
			0,
			0
		]));
		return this.world.intersectionWithShape(xs(e), Cs(a), i, void 0, rs(65535, 3), void 0, void 0, (e) => {
			let t = this.staticKind.get(e.handle);
			return t !== "ground" && t !== "coals" && t !== "hearth";
		}) !== null;
	}
	get held() {
		return this.grab?.id ?? null;
	}
	grabLog(t, i) {
		let a = this.logs.get(t);
		if (!a) return !1;
		let o = this.pose(t), s = p(o.rot, [
			1,
			0,
			0
		]), c = Math.max(a.length / 2 - .03, 0), l = Math.min(Math.max(r(e(i, o.centre), s), -c), c), u = $(o.centre, n(s, l));
		return this.grab = {
			id: t,
			s: l,
			target: u,
			heading: Math.atan2(s[2], s[0]),
			pitch: Math.asin(Math.max(-1, Math.min(1, s[1]))),
			from: u,
			carried: 0,
			age: 0,
			speed: 0,
			spin: 0
		}, !0;
	}
	moveGrab(e) {
		this.grab && (this.grab.target = e);
	}
	turnGrab(e) {
		this.grab && (this.grab.heading += e);
	}
	grip() {
		let e = this.grab, t = e && this.pose(e.id);
		if (!e || !t) return null;
		let r = p(t.rot, [
			1,
			0,
			0
		]);
		return {
			id: e.id,
			point: $(t.centre, n(r, e.s)),
			axis: r,
			s: e.s
		};
	}
	releaseGrab() {
		let e = this.grab;
		this.grab = null;
		let t = e && this.logs.get(e.id);
		if (!t) return;
		let r = t.body;
		r.setGravityScale(1, !0);
		let i = Ss(r.linvel()), o = a(i);
		o > vs && r.setLinvel(xs(n(i, vs / o)), !0);
		let s = Ss(r.angvel());
		a(s) > 4 && r.setAngvel(xs(n(s, 4 / a(s))), !0), t.prevVel = Ss(r.linvel());
	}
	steerHeldLog(t) {
		let o = this.grab, s = o && this.logs.get(o.id);
		if (!o || !s) return;
		let c = s.body, l = this.pose(o.id), u = p(l.rot, [
			1,
			0,
			0
		]), d = $(l.centre, n(u, o.s));
		o.age += t;
		let f = Math.min(1, o.age / ps);
		c.setGravityScale(1 - f, !0), o.carried = Math.max(o.carried, Math.hypot(d[0] - o.from[0], d[2] - o.from[2]));
		let m = o.pitch * Math.exp(-o.carried / ms), h = [
			Math.cos(o.heading) * Math.cos(m),
			Math.sin(m),
			Math.sin(o.heading) * Math.cos(m)
		];
		r(h, u) < 0 && (h = n(h, -1));
		let g = r(l.spin, u), _ = e(n(i(u, h), 1 / hs), n(u, g * .5)), v = a(_), y = Math.min(gs, o.spin + _s * t);
		v > y && (_ = n(_, y / v)), o.spin = Math.min(v, y), _ = n(_, .3 + .7 * f), c.setAngvel(xs(_), !0);
		let b = n(e(o.target, d), 1 / ls), x = a(b), S = Math.min(us, o.speed + ds * t);
		x > S && (b = n(b, S / x)), o.speed = Math.min(x, S);
		let C = Ss(c.worldCom()), w = n(e(e(b, i(_, e(d, C))), Ss(c.linvel())), c.mass()), T = fs * t * f;
		a(w) > T && (w = n(w, T / a(w))), c.applyImpulse(xs(w), !0);
	}
	showPoker(e, t) {
		let { centre: n, rot: r } = Ds(e, t);
		this.poker.body.setTranslation(xs(n), !0), this.poker.body.setRotation(Cs(r), !0), this.poker.collider.setEnabled(!0), this.poker.active = !0;
	}
	movePoker(e, t) {
		let n = this.poker.body.translation(), r = this.poker.body.rotation();
		this.pokerMove = {
			from: {
				centre: Ss(n),
				rot: [
					r.x,
					r.y,
					r.z,
					r.w
				]
			},
			to: Ds(e, t)
		};
	}
	hidePoker() {
		this.poker.collider.setEnabled(!1), this.poker.body.setTranslation({
			x: 0,
			y: -2,
			z: 0
		}, !1), this.poker.active = !1, this.pokerMove = null;
	}
	clear() {
		for (let e of [...this.logs.keys()]) this.removeLog(e);
		this.grab = null, this.hidePoker(), this.impacts.length = 0;
	}
};
function Ts(e) {
	let t = 0;
	for (let n of e.pieces) for (let e = 0; e < n.length; e += 3) t = Math.max(t, Math.hypot(n[e + 1], n[e + 2]));
	return t + as;
}
function Es(t, i, a, o) {
	let s = (e) => Math.min(Math.max(e, 0), 1), c = e(i, t), l = e(o, a), u = e(t, a), d = r(c, c), f = r(l, l), p = r(l, u), m = 0, h = 0;
	if (d > 1e-12 && f > 1e-12) {
		let e = r(c, l), t = r(c, u), n = d * f - e * e;
		m = n > 1e-12 ? s((e * p - t * f) / n) : 0, h = (e * m + p) / f, h < 0 ? (h = 0, m = s(-t / d)) : h > 1 && (h = 1, m = s((e - t) / d));
	} else f > 1e-12 ? h = s(p / f) : d > 1e-12 && (m = s(-r(c, u) / d));
	return [$(t, n(c, m)), $(a, n(l, h))];
}
function Ds(e, t) {
	return {
		centre: $(e, n(t, .127)),
		rot: v([
			0,
			1,
			0
		], t)
	};
}
function $(e, n) {
	return t(e, n);
}
//#endregion
//#region integration.ts
var Os = class e {
	constructor(e, t, n, r, i, a, o) {
		this.accumulator = 0, this.time = 0, this.width = 1, this.height = 1, this.renderer = e, this.camera = t, this.logs = n, this.sim = r, this.params = i, this.resize(a, o), n.prepare(i, E), r.step(E, i, null), n.step(E), this.renderer.setProps(null, n.lighterViews()), this.renderer.render(t, i, 0, E);
	}
	static async create(t, n, r, i, a = {}) {
		let o = await ws.load(), s = He[a.room ?? "brick"], c = new Ui(t, o, s);
		c.mode = a.mode ?? "lit", c.reset();
		let l = new Zo(t, D[a.quality ?? "low"], c), u = { ...ee };
		l.reset(u);
		let d = new Oo(t, { getCurrentTexture: () => n }, n.format, c, a.detail ?? "low");
		d.lighting = {
			lamps: 0,
			candles: !0,
			time: "night"
		}, d.smoothEdges = !0, d.setSim(l);
		let f = new x();
		return f.frame(s), new e(d, f, c, l, u, r, i);
	}
	resize(e, t) {
		e = Math.max(1, Math.floor(e)), t = Math.max(1, Math.floor(t)), this.renderer.resize(e, t), this.width = e, this.height = t, this.camera.update(e / t, 0);
	}
	update(e) {
		let t = Math.min(Math.max(e, 0), .1);
		this.time += t, this.logs.physics.setGravity(this.params.gravity), this.logs.update(t, this.params), this.logs.prepare(this.params, E), this.accumulator += t;
		let n = 0;
		for (; this.accumulator >= .016666666666666666 && n < 3;) this.logs.step(E), this.sim.step(E, this.params, null), this.accumulator -= E, n++;
		this.camera.update(this.width / this.height, t), this.renderer.setProps(null, this.logs.lighterViews()), this.renderer.render(this.camera, this.params, this.time, t);
	}
};
//#endregion
export { Os as FireplaceConnection };
