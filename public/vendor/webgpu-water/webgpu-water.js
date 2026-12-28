const y = `struct VertexOutput {\r
  @builtin(position) position : vec4f,\r
  @location(0) uv : vec2f,\r
}\r
\r
@vertex\r
fn vs_main(@builtin(vertex_index) vertexIndex : u32) -> VertexOutput {\r
  var pos = array<vec2f, 6>(\r
    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0),\r
    vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0)\r
  );\r
  var output : VertexOutput;\r
  output.position = vec4f(pos[vertexIndex], 0.0, 1.0);\r
  output.uv = vec2f((pos[vertexIndex].x + 1.0) * 0.5, (1.0 - pos[vertexIndex].y) * 0.5);\r
  return output;\r
}\r
`, M = `@group(0) @binding(0) var waterTexture : texture_2d<f32>;\r
@group(0) @binding(1) var waterSampler : sampler;\r
\r
struct DropUniforms {\r
  center : vec2f,    // Drop position in [-1, 1] range\r
  radius : f32,      // Drop radius\r
  strength : f32,    // Drop intensity (positive or negative)\r
}\r
@group(0) @binding(2) var<uniform> u : DropUniforms;\r
\r
@fragment\r
fn fs_main(@location(0) uv : vec2f) -> @location(0) vec4f {\r
  var info = textureSample(waterTexture, waterSampler, uv);\r
\r
  // Calculate distance from drop center with cosine falloff\r
  let drop = max(0.0, 1.0 - length(u.center * 0.5 + 0.5 - uv) / u.radius);\r
  let dropVal = 0.5 - cos(drop * 3.14159265) * 0.5;\r
\r
  // Add drop height to water surface\r
  info.r += dropVal * u.strength;\r
\r
  return info;\r
}\r
`, _ = `@group(0) @binding(0) var waterTexture : texture_2d<f32>;\r
@group(0) @binding(1) var waterSampler : sampler;\r
\r
struct UpdateUniforms {\r
  delta : vec2f,  // Texel size (1/width, 1/height)\r
}\r
@group(0) @binding(2) var<uniform> u : UpdateUniforms;\r
\r
@fragment\r
fn fs_main(@location(0) uv : vec2f) -> @location(0) vec4f {\r
  var info = textureSample(waterTexture, waterSampler, uv);\r
\r
  // Sample neighboring heights\r
  let dx = vec2f(u.delta.x, 0.0);\r
  let dy = vec2f(0.0, u.delta.y);\r
\r
  let average = (\r
    textureSample(waterTexture, waterSampler, uv - dx).r +\r
    textureSample(waterTexture, waterSampler, uv - dy).r +\r
    textureSample(waterTexture, waterSampler, uv + dx).r +\r
    textureSample(waterTexture, waterSampler, uv + dy).r\r
  ) * 0.25;\r
\r
  // Update velocity based on difference from average\r
  info.g += (average - info.r) * 2.0;\r
  // Apply damping to prevent perpetual waves\r
  info.g *= 0.995;\r
  // Update height based on velocity\r
  info.r += info.g;\r
\r
  return info;\r
}\r
`, C = `@group(0) @binding(0) var waterTexture : texture_2d<f32>;\r
@group(0) @binding(1) var waterSampler : sampler;\r
\r
struct NormalUniforms {\r
  delta : vec2f,  // Texel size (1/width, 1/height)\r
}\r
@group(0) @binding(2) var<uniform> u : NormalUniforms;\r
\r
@fragment\r
fn fs_main(@location(0) uv : vec2f) -> @location(0) vec4f {\r
  var info = textureSample(waterTexture, waterSampler, uv);\r
\r
  // Sample neighboring heights to compute gradient\r
  let val_dx = textureSample(waterTexture, waterSampler, vec2f(uv.x + u.delta.x, uv.y)).r;\r
  let val_dy = textureSample(waterTexture, waterSampler, vec2f(uv.x, uv.y + u.delta.y)).r;\r
\r
  // Create tangent vectors from height differences\r
  let dx = vec3f(u.delta.x, val_dx - info.r, 0.0);\r
  let dy = vec3f(0.0, val_dy - info.r, u.delta.y);\r
\r
  // Normal is cross product of tangent vectors\r
  let normal = normalize(cross(dy, dx));\r
  info.b = normal.x;  // Store X component\r
  info.a = normal.z;  // Store Z component\r
\r
  return info;\r
}\r
`, I = `@group(0) @binding(0) var waterTexture : texture_2d<f32>;\r
@group(0) @binding(1) var waterSampler : sampler;\r
\r
struct SphereUniforms {\r
  oldCenter : vec3f,  // Previous sphere position\r
  radius : f32,       // Sphere radius\r
  newCenter : vec3f,  // Current sphere position\r
  padding : f32,      // Alignment padding\r
}\r
@group(0) @binding(2) var<uniform> u : SphereUniforms;\r
\r
// Calculates the volume of sphere intersecting the water at a UV position\r
fn volumeInSphere(center : vec3f, uv : vec2f, radius : f32) -> f32 {\r
  let p = vec3f(uv.x * 2.0 - 1.0, 0.0, uv.y * 2.0 - 1.0);\r
  let dist = length(p - center);\r
  let t = dist / radius;\r
\r
  // Gaussian-like falloff for smooth interaction\r
  let dy = exp(-pow(t * 1.5, 6.0));\r
  let ymin = min(0.0, center.y - dy);\r
  let ymax = min(max(0.0, center.y + dy), ymin + 2.0 * dy);\r
  return (ymax - ymin) * 0.1;\r
}\r
\r
@fragment\r
fn fs_main(@location(0) uv : vec2f) -> @location(0) vec4f {\r
  var info = textureSample(waterTexture, waterSampler, uv);\r
\r
  // Water rises where sphere was, falls where sphere is now\r
  info.r += volumeInSphere(u.oldCenter, uv, u.radius);\r
  info.r -= volumeInSphere(u.newCenter, uv, u.radius);\r
\r
  return info;\r
}\r
`;
var S = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}\r
fn intersectCube(origin: vec3f, ray: vec3f, cubeMin: vec3f, cubeMax: vec3f) -> vec2f {\r
  let tMin = (cubeMin - origin) / ray;\r
  let tMax = (cubeMax - origin) / ray;\r
  let t1 = min(tMin, tMax);\r
  let t2 = max(tMin, tMax);\r
  let tNear = max(max(t1.x, t1.y), t1.z);\r
  let tFar = min(min(t2.x, t2.y), t2.z);\r
  return vec2f(tNear, tFar);\r
}

@binding(0) @group(0) var<uniform> commonUniforms : CommonUniforms;\r
@binding(1) @group(0) var<uniform> light : LightUniforms;\r
@binding(2) @group(0) var<uniform> sphere : SphereUniforms;\r
@binding(10) @group(0) var<uniform> shadows : ShadowUniforms;

@binding(3) @group(0) var tileSampler : sampler;\r
@binding(4) @group(0) var tileTexture : texture_2d<f32>;\r
@binding(5) @group(0) var waterSampler : sampler;\r
@binding(6) @group(0) var waterTexture : texture_2d<f32>;\r
@binding(7) @group(0) var skySampler : sampler;\r
@binding(8) @group(0) var skyTexture : texture_cube<f32>;\r
@binding(9) @group(0) var causticTexture : texture_2d<f32>;

struct VertexOutput {\r
  @builtin(position) position : vec4f,\r
  @location(0) worldPos : vec3f,\r
}

@vertex\r
fn vs_main(@location(0) position : vec3f) -> VertexOutput {\r
  var output : VertexOutput;


  let uv = position.xy * 0.5 + 0.5;\r
  let info = textureSampleLevel(waterTexture, waterSampler, uv, 0.0);


  var pos = position.xzy;\r
  pos.y = info.r;

  output.worldPos = pos;\r
  output.position = commonUniforms.viewProjectionMatrix * vec4f(pos, 1.0);

  return output;\r
}`, A = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}\r
fn intersectCube(origin: vec3f, ray: vec3f, cubeMin: vec3f, cubeMax: vec3f) -> vec2f {\r
  let tMin = (cubeMin - origin) / ray;\r
  let tMax = (cubeMax - origin) / ray;\r
  let t1 = min(tMin, tMax);\r
  let t2 = max(tMin, tMax);\r
  let tNear = max(max(t1.x, t1.y), t1.z);\r
  let tFar = min(min(t2.x, t2.y), t2.z);\r
  return vec2f(tNear, tFar);\r
}

@binding(0) @group(0) var<uniform> commonUniforms : CommonUniforms;\r
@binding(1) @group(0) var<uniform> light : LightUniforms;\r
@binding(2) @group(0) var<uniform> sphere : SphereUniforms;\r
@binding(10) @group(0) var<uniform> shadows : ShadowUniforms;\r
@binding(3) @group(0) var tileSampler : sampler;\r
@binding(4) @group(0) var tileTexture : texture_2d<f32>;\r
@binding(5) @group(0) var waterSampler : sampler;\r
@binding(6) @group(0) var waterTexture : texture_2d<f32>;\r
@binding(7) @group(0) var skySampler : sampler;\r
@binding(8) @group(0) var skyTexture : texture_cube<f32>;\r
@binding(9) @group(0) var causticTexture : texture_2d<f32>;\r
@binding(11) @group(0) var<uniform> waterUniforms : WaterUniforms;

const IOR_AIR : f32 = 1.0;\r
const ABOVEwaterColor : vec3f = vec3f(0.25, 1.0, 1.25);\r
const UNDERwaterColor : vec3f = vec3f(0.4, 0.9, 1.0);

fn intersectSphere(origin: vec3f, ray: vec3f, sphereCenter: vec3f, sphereRadius: f32) -> f32 {\r
    let toSphere = origin - sphereCenter;\r
    let a = dot(ray, ray);\r
    let b = 2.0 * dot(toSphere, ray);\r
    let c = dot(toSphere, toSphere) - sphereRadius * sphereRadius;\r
    let discriminant = b*b - 4.0*a*c;\r
    if (discriminant > 0.0) {\r
      let t = (-b - sqrt(discriminant)) / (2.0 * a);\r
      if (t > 0.0) { return t; }\r
    }\r
    return 1.0e6;
}

fn getSphereColor(point: vec3f, IOR_AIR: f32, IOR_WATER: f32) -> vec3f {\r
    var color = vec3f(0.5);\r
    let sphereRadius = sphere.radius;


    color *= 1.0 - 0.9 / pow((1.0 + sphereRadius - abs(point.x)) / sphereRadius, 3.0);\r
    color *= 1.0 - 0.9 / pow((1.0 + sphereRadius - abs(point.z)) / sphereRadius, 3.0);\r
    color *= 1.0 - 0.9 / pow((point.y + 1.0 + sphereRadius) / sphereRadius, 3.0);


    let sphereNormal = (point - sphere.center) / sphereRadius;\r
    let refractedLight = refract(-light.direction, vec3f(0.0, 1.0, 0.0), IOR_AIR / IOR_WATER);\r
    var diffuse = max(0.0, dot(-refractedLight, sphereNormal)) * 0.5;

    let info = textureSampleLevel(waterTexture, waterSampler, point.xz * 0.5 + 0.5, 0.0);\r
    if (point.y < info.r) {\r
        let causticUV = 0.75 * (point.xz - point.y * refractedLight.xz / refractedLight.y) * 0.5 + 0.5;\r
        let caustic = textureSampleLevel(causticTexture, waterSampler, causticUV, 0.0);\r
        diffuse *= caustic.r * 4.0;\r
    }\r
    color += diffuse;\r
    return color;\r
}

fn getWallColor(point: vec3f, IOR_AIR: f32, IOR_WATER: f32, poolHeight: f32) -> vec3f {\r
    var wallColor : vec3f;\r
    var normal = vec3f(0.0, 1.0, 0.0);


    if (abs(point.x) > 0.999) {\r
        wallColor = textureSampleLevel(tileTexture, tileSampler, point.yz * 0.5 + vec2f(1.0, 0.5), 0.0).rgb;\r
        normal = vec3f(-point.x, 0.0, 0.0);\r
    } else if (abs(point.z) > 0.999) {\r
        wallColor = textureSampleLevel(tileTexture, tileSampler, point.yx * 0.5 + vec2f(1.0, 0.5), 0.0).rgb;\r
        normal = vec3f(0.0, 0.0, -point.z);\r
    } else {\r
        wallColor = textureSampleLevel(tileTexture, tileSampler, point.xz * 0.5 + 0.5, 0.0).rgb;\r
    }


    var scale = 0.5;\r
    scale /= length(point);\r
    scale *= mix(1.0, 1.0 - 0.9 / pow(length(point - sphere.center) / sphere.radius, 4.0), shadows.sphere);


    let refractedLight = -refract(-light.direction, vec3f(0.0, 1.0, 0.0), IOR_AIR / IOR_WATER);\r
    var diffuse = max(0.0, dot(refractedLight, normal));

    let info = textureSampleLevel(waterTexture, waterSampler, point.xz * 0.5 + 0.5, 0.0);\r
    if (point.y < info.r) {\r
        let causticUV = 0.75 * (point.xz - point.y * refractedLight.xz / refractedLight.y) * 0.5 + 0.5;\r
        let caustic = textureSampleLevel(causticTexture, waterSampler, causticUV, 0.0);\r
        scale += diffuse * caustic.r * 2.0 * caustic.g;\r
    } else {\r
        let t = intersectCube(point, refractedLight, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
        diffuse *= 1.0 / (1.0 + exp(-200.0 / (1.0 + 10.0 * (t.y - t.x)) * (point.y + refractedLight.y * t.y - 2.0 / 12.0)));\r
        scale += diffuse * 0.5;\r
    }

    return wallColor * scale;\r
}

fn getSurfaceRayColor(origin: vec3f, ray: vec3f, waterColor: vec3f) -> vec3f {\r
    var color : vec3f;\r
    let poolHeight = 1.0;\r
    let IOR_WATER = waterUniforms.ior;


    var q = 1.0e6;\r
    if (shadows.sphere > 0.5) {\r
        q = intersectSphere(origin, ray, sphere.center, sphere.radius);\r
    }

    if (q < 1.0e6) {\r
        color = getSphereColor(origin + ray * q, IOR_AIR, IOR_WATER);\r
    } else if (ray.y < 0.0) {\r

        let t = intersectCube(origin, ray, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
        color = getWallColor(origin + ray * t.y, IOR_AIR, IOR_WATER, poolHeight);\r
    } else {\r

        let t = intersectCube(origin, ray, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
        let hit = origin + ray * t.y;\r
        if (hit.y < 2.0 / 12.0) {\r
            color = getWallColor(hit, IOR_AIR, IOR_WATER, poolHeight);\r
        } else {\r

            color = textureSampleLevel(skyTexture, skySampler, ray, 0.0).rgb;\r

            let sunDir = normalize(light.direction);\r
            let spec = pow(max(0.0, dot(sunDir, ray)), 5000.0);\r
            color += vec3f(spec) * vec3f(10.0, 8.0, 6.0);\r
        }\r
    }


    if (ray.y < 0.0) {\r
        color *= waterColor;\r
    }\r
    return color;\r
}

@fragment\r
fn fs_main(@location(0) worldPos : vec3f) -> @location(0) vec4f {\r

    var uv = worldPos.xz * 0.5 + 0.5;\r
    var info = textureSampleLevel(waterTexture, waterSampler, uv, 0.0);


    for (var i = 0; i < 5; i++) {\r
        uv += info.ba * 0.005;\r
        info = textureSampleLevel(waterTexture, waterSampler, uv, 0.0);\r
    }


    let ba = vec2f(info.b, info.a);\r
    var normal = vec3f(info.b, sqrt(max(0.0, 1.0 - dot(ba, ba))), info.a);


    let incomingRay = normalize(worldPos - commonUniforms.eyePosition);


    let reflectedRay = reflect(incomingRay, normal);\r
    let refractedRay = refract(incomingRay, normal, IOR_AIR / waterUniforms.ior);\r
    let fresnel = mix(waterUniforms.fresnelMin, 1.0, pow(1.0 - dot(normal, -incomingRay), 3.0));

    let reflectedColor = getSurfaceRayColor(worldPos, reflectedRay, ABOVEwaterColor);\r
    let refractedColor = getSurfaceRayColor(worldPos, refractedRay, ABOVEwaterColor);

    let finalColor = mix(refractedColor, reflectedColor, fresnel);

    return vec4f(finalColor, 1.0);\r
}`, L = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}\r
fn intersectCube(origin: vec3f, ray: vec3f, cubeMin: vec3f, cubeMax: vec3f) -> vec2f {\r
  let tMin = (cubeMin - origin) / ray;\r
  let tMax = (cubeMax - origin) / ray;\r
  let t1 = min(tMin, tMax);\r
  let t2 = max(tMin, tMax);\r
  let tNear = max(max(t1.x, t1.y), t1.z);\r
  let tFar = min(min(t2.x, t2.y), t2.z);\r
  return vec2f(tNear, tFar);\r
}

@binding(0) @group(0) var<uniform> commonUniforms : CommonUniforms;\r
@binding(1) @group(0) var<uniform> light : LightUniforms;\r
@binding(2) @group(0) var<uniform> sphere : SphereUniforms;\r
@binding(10) @group(0) var<uniform> shadows : ShadowUniforms;\r
@binding(3) @group(0) var tileSampler : sampler;\r
@binding(4) @group(0) var tileTexture : texture_2d<f32>;\r
@binding(5) @group(0) var waterSampler : sampler;\r
@binding(6) @group(0) var waterTexture : texture_2d<f32>;\r
@binding(7) @group(0) var skySampler : sampler;\r
@binding(8) @group(0) var skyTexture : texture_cube<f32>;\r
@binding(9) @group(0) var causticTexture : texture_2d<f32>;\r
@binding(11) @group(0) var<uniform> waterUniforms : WaterUniforms;

const IOR_AIR : f32 = 1.0;\r
const ABOVEwaterColor : vec3f = vec3f(0.25, 1.0, 1.25);\r
const UNDERwaterColor : vec3f = vec3f(0.4, 0.9, 1.0);

fn intersectSphere(origin: vec3f, ray: vec3f, sphereCenter: vec3f, sphereRadius: f32) -> f32 {\r
    let toSphere = origin - sphereCenter;\r
    let a = dot(ray, ray);\r
    let b = 2.0 * dot(toSphere, ray);\r
    let c = dot(toSphere, toSphere) - sphereRadius * sphereRadius;\r
    let discriminant = b*b - 4.0*a*c;\r
    if (discriminant > 0.0) {\r
      let t = (-b - sqrt(discriminant)) / (2.0 * a);\r
      if (t > 0.0) { return t; }\r
    }\r
    return 1.0e6;
}

fn getSphereColor(point: vec3f, IOR_AIR: f32, IOR_WATER: f32) -> vec3f {\r
    var color = vec3f(0.5);\r
    let sphereRadius = sphere.radius;


    color *= 1.0 - 0.9 / pow((1.0 + sphereRadius - abs(point.x)) / sphereRadius, 3.0);\r
    color *= 1.0 - 0.9 / pow((1.0 + sphereRadius - abs(point.z)) / sphereRadius, 3.0);\r
    color *= 1.0 - 0.9 / pow((point.y + 1.0 + sphereRadius) / sphereRadius, 3.0);


    let sphereNormal = (point - sphere.center) / sphereRadius;\r
    let refractedLight = refract(-light.direction, vec3f(0.0, 1.0, 0.0), IOR_AIR / IOR_WATER);\r
    var diffuse = max(0.0, dot(-refractedLight, sphereNormal)) * 0.5;

    let info = textureSampleLevel(waterTexture, waterSampler, point.xz * 0.5 + 0.5, 0.0);\r
    if (point.y < info.r) {\r
        let causticUV = 0.75 * (point.xz - point.y * refractedLight.xz / refractedLight.y) * 0.5 + 0.5;\r
        let caustic = textureSampleLevel(causticTexture, waterSampler, causticUV, 0.0);\r
        diffuse *= caustic.r * 4.0;\r
    }\r
    color += diffuse;\r
    return color;\r
}

fn getWallColor(point: vec3f, IOR_AIR: f32, IOR_WATER: f32, poolHeight: f32) -> vec3f {\r
    var wallColor : vec3f;\r
    var normal = vec3f(0.0, 1.0, 0.0);


    if (abs(point.x) > 0.999) {\r
        wallColor = textureSampleLevel(tileTexture, tileSampler, point.yz * 0.5 + vec2f(1.0, 0.5), 0.0).rgb;\r
        normal = vec3f(-point.x, 0.0, 0.0);\r
    } else if (abs(point.z) > 0.999) {\r
        wallColor = textureSampleLevel(tileTexture, tileSampler, point.yx * 0.5 + vec2f(1.0, 0.5), 0.0).rgb;\r
        normal = vec3f(0.0, 0.0, -point.z);\r
    } else {\r
        wallColor = textureSampleLevel(tileTexture, tileSampler, point.xz * 0.5 + 0.5, 0.0).rgb;\r
    }


    var scale = 0.5;\r
    scale /= length(point);\r
    scale *= mix(1.0, 1.0 - 0.9 / pow(length(point - sphere.center) / sphere.radius, 4.0), shadows.sphere);


    let refractedLight = -refract(-light.direction, vec3f(0.0, 1.0, 0.0), IOR_AIR / IOR_WATER);\r
    var diffuse = max(0.0, dot(refractedLight, normal));

    let info = textureSampleLevel(waterTexture, waterSampler, point.xz * 0.5 + 0.5, 0.0);\r
    if (point.y < info.r) {\r
        let causticUV = 0.75 * (point.xz - point.y * refractedLight.xz / refractedLight.y) * 0.5 + 0.5;\r
        let caustic = textureSampleLevel(causticTexture, waterSampler, causticUV, 0.0);\r
        scale += diffuse * caustic.r * 2.0 * caustic.g;\r
    } else {\r
        let t = intersectCube(point, refractedLight, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
        diffuse *= 1.0 / (1.0 + exp(-200.0 / (1.0 + 10.0 * (t.y - t.x)) * (point.y + refractedLight.y * t.y - 2.0 / 12.0)));\r
        scale += diffuse * 0.5;\r
    }

    return wallColor * scale;\r
}

fn getSurfaceRayColor(origin: vec3f, ray: vec3f, waterColor: vec3f) -> vec3f {\r
    var color : vec3f;\r
    let poolHeight = 1.0;\r
    let IOR_WATER = waterUniforms.ior;


    var q = 1.0e6;\r
    if (shadows.sphere > 0.5) {\r
        q = intersectSphere(origin, ray, sphere.center, sphere.radius);\r
    }

    if (q < 1.0e6) {\r
        color = getSphereColor(origin + ray * q, IOR_AIR, IOR_WATER);\r
    } else if (ray.y < 0.0) {\r

        let t = intersectCube(origin, ray, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
        color = getWallColor(origin + ray * t.y, IOR_AIR, IOR_WATER, poolHeight);\r
    } else {\r

        let t = intersectCube(origin, ray, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
        let hit = origin + ray * t.y;\r
        if (hit.y < 2.0 / 12.0) {\r
            color = getWallColor(hit, IOR_AIR, IOR_WATER, poolHeight);\r
        } else {\r

            color = textureSampleLevel(skyTexture, skySampler, ray, 0.0).rgb;\r

            let sunDir = normalize(light.direction);\r
            let spec = pow(max(0.0, dot(sunDir, ray)), 5000.0);\r
            color += vec3f(spec) * vec3f(10.0, 8.0, 6.0);\r
        }\r
    }


    if (ray.y < 0.0) {\r
        color *= waterColor;\r
    }\r
    return color;\r
}

@fragment\r
fn fs_main(@location(0) worldPos : vec3f) -> @location(0) vec4f {\r

    var uv = worldPos.xz * 0.5 + 0.5;\r
    var info = textureSampleLevel(waterTexture, waterSampler, uv, 0.0);


    for (var i = 0; i < 5; i++) {\r
        uv += info.ba * 0.005;\r
        info = textureSampleLevel(waterTexture, waterSampler, uv, 0.0);\r
    }


    let ba = vec2f(info.b, info.a);\r
    var normal = vec3f(info.b, sqrt(max(0.0, 1.0 - dot(ba, ba))), info.a);


    let incomingRay = normalize(worldPos - commonUniforms.eyePosition);


    normal = -normal;
    let reflectedRay = reflect(incomingRay, normal);\r
    let refractedRay = refract(incomingRay, normal, waterUniforms.ior / IOR_AIR);\r
    let fresnel = mix(waterUniforms.fresnelMin, 1.0, pow(1.0 - dot(normal, -incomingRay), 3.0));

    let reflectedColor = getSurfaceRayColor(worldPos, reflectedRay, UNDERwaterColor);\r
    let refractedColor = getSurfaceRayColor(worldPos, refractedRay, vec3f(1.0)) * vec3f(0.8, 1.0, 1.1);

    let finalColor = mix(reflectedColor, refractedColor, (1.0 - fresnel) * length(refractedRay));

    return vec4f(finalColor, 1.0);\r
}`, z = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}\r
fn intersectCube(origin: vec3f, ray: vec3f, cubeMin: vec3f, cubeMax: vec3f) -> vec2f {\r
  let tMin = (cubeMin - origin) / ray;\r
  let tMax = (cubeMax - origin) / ray;\r
  let t1 = min(tMin, tMax);\r
  let t2 = max(tMin, tMax);\r
  let tNear = max(max(t1.x, t1.y), t1.z);\r
  let tFar = min(min(t2.x, t2.y), t2.z);\r
  return vec2f(tNear, tFar);\r
}

@binding(0) @group(0) var<uniform> light : LightUniforms;\r
@binding(1) @group(0) var<uniform> sphere : SphereUniforms;\r
@binding(4) @group(0) var<uniform> shadows : ShadowUniforms;

@binding(2) @group(0) var waterSampler : sampler;\r
@binding(3) @group(0) var waterTexture : texture_2d<f32>;

struct VertexOutput {\r
  @builtin(position) position : vec4f,\r
  @location(0) oldPos : vec3f,
  @location(1) newPos : vec3f,
  @location(2) ray : vec3f,
}

fn project(origin: vec3f, ray: vec3f, refractedLight: vec3f) -> vec3f {\r
    let poolHeight = 1.0;\r
    var point = origin;


    let tcube = intersectCube(origin, ray, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
    point += ray * tcube.y;


    let tplane = (-point.y - 1.0) / refractedLight.y;\r
    return point + refractedLight * tplane;\r
}

@vertex\r
fn vs_main(@location(0) position : vec3f) -> VertexOutput {\r
  var output : VertexOutput;\r
  let uv = position.xy * 0.5 + 0.5;


  let info = textureSampleLevel(waterTexture, waterSampler, uv, 0.0);


  let ba = info.ba * 0.5;\r
  let normal = vec3f(ba.x, sqrt(max(0.0, 1.0 - dot(ba, ba))), ba.y);


  let IOR_AIR = 1.0;\r
  let IOR_WATER = 1.333;\r
  let lightDir = normalize(light.direction);


  let refractedLight = refract(-lightDir, vec3f(0.0, 1.0, 0.0), IOR_AIR / IOR_WATER);\r

  let ray = refract(-lightDir, normal, IOR_AIR / IOR_WATER);


  let pos = vec3f(position.x, 0.0, position.y);


  output.oldPos = project(pos, refractedLight, refractedLight);\r
  output.newPos = project(pos + vec3f(0.0, info.r, 0.0), ray, refractedLight);\r
  output.ray = ray;


  let projectedPos = 0.75 * (output.newPos.xz - output.newPos.y * refractedLight.xz / refractedLight.y);\r
  output.position = vec4f(projectedPos.x, -projectedPos.y, 0.0, 1.0);

  return output;\r
}`, G = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}\r
fn intersectCube(origin: vec3f, ray: vec3f, cubeMin: vec3f, cubeMax: vec3f) -> vec2f {\r
  let tMin = (cubeMin - origin) / ray;\r
  let tMax = (cubeMax - origin) / ray;\r
  let t1 = min(tMin, tMax);\r
  let t2 = max(tMin, tMax);\r
  let tNear = max(max(t1.x, t1.y), t1.z);\r
  let tFar = min(min(t2.x, t2.y), t2.z);\r
  return vec2f(tNear, tFar);\r
}

@binding(0) @group(0) var<uniform> light : LightUniforms;\r
@binding(1) @group(0) var<uniform> sphere : SphereUniforms;\r
@binding(4) @group(0) var<uniform> shadows : ShadowUniforms;\r
@binding(5) @group(0) var<uniform> water : WaterUniforms;\r
@binding(2) @group(0) var waterSampler : sampler;\r
@binding(3) @group(0) var waterTexture : texture_2d<f32>;

@fragment\r
fn fs_main(@location(0) oldPos : vec3f, @location(1) newPos : vec3f, @location(2) ray : vec3f) -> @location(0) vec4f {\r


    let oldArea = length(dpdx(oldPos)) * length(dpdy(oldPos));\r
    let newArea = length(dpdx(newPos)) * length(dpdy(newPos));

    var intensity = oldArea / newArea * water.causticIntensity;


    let IOR_AIR = 1.0;\r
    let IOR_WATER = 1.333;\r
    let lightDir = normalize(light.direction);\r
    let refractedLight = refract(-lightDir, vec3f(0.0, 1.0, 0.0), IOR_AIR / IOR_WATER);


    let dir = (sphere.center - newPos) / sphere.radius;\r
    let area = cross(dir, refractedLight);\r
    var shadow = dot(area, area);\r
    let dist = dot(dir, -refractedLight);

    shadow = 1.0 + (shadow - 1.0) / (0.05 + dist * 0.025);\r
    shadow = clamp(1.0 / (1.0 + exp(-shadow)), 0.0, 1.0);\r
    shadow = mix(1.0, shadow, clamp(dist * 2.0, 0.0, 1.0));\r
    shadow = mix(1.0, shadow, shadows.sphere);


    let poolHeight = 1.0;\r
    let t = intersectCube(newPos, -refractedLight, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
    let rimShadow = 1.0 / (1.0 + exp(-200.0 / (1.0 + 10.0 * (t.y - t.x)) * (newPos.y - refractedLight.y * t.y - 2.0 / 12.0)));\r
    intensity *= mix(1.0, rimShadow, shadows.rim);


    return vec4f(intensity, shadow, 0.0, 1.0);\r
}`;
class V {
  /** WebGPU device for all GPU operations */
  device;
  /** Width of the simulation texture in pixels */
  width;
  /** Height of the simulation texture in pixels */
  height;
  // --- External Resources ---
  // These buffers and textures are passed in from main.ts
  /** Common uniform buffer (view-projection matrix, eye position) */
  commonUniformBuffer;
  /** Light direction uniform buffer */
  lightUniformBuffer;
  /** Sphere position and radius uniform buffer */
  sphereUniformBuffer;
  /** Shadow toggle flags uniform buffer */
  shadowUniformBuffer;
  /** Water rendering uniforms (density) */
  waterUniformBuffer;
  /** Pool tile texture for refracted view */
  tileTexture;
  /** Sampler for tile texture */
  tileSampler;
  /** Skybox cubemap texture for reflections */
  skyTexture;
  /** Sampler for skybox texture */
  skySampler;
  // --- Physics State ---
  // Double-buffered textures for ping-pong rendering
  /**
   * Primary simulation texture (current state).
   * RGBA channels store:
   * - R: Water height
   * - G: Water velocity
   * - B: Surface normal X component
   * - A: Surface normal Z component
   */
  textureA;
  /**
   * Secondary simulation texture (next state).
   * Swapped with textureA after each simulation step.
   */
  textureB;
  /**
   * Caustics texture storing light intensity patterns.
   * Higher resolution (1024x1024) for visual detail.
   * - R: Light intensity
   * - G: Sphere shadow factor
   */
  causticsTexture;
  /** Sampler for simulation textures (linear filtering, clamp edges) */
  sampler;
  // --- Simulation Pipelines ---
  // Each pipeline performs one step of the simulation
  /** Pipeline for adding water drops (ripples) */
  dropPipeline;
  /** Pipeline for wave propagation physics */
  updatePipeline;
  /** Pipeline for computing surface normals */
  normalPipeline;
  /** Pipeline for sphere-water interaction */
  spherePipeline;
  // --- Surface Rendering ---
  /** Vertex buffer for water surface mesh */
  positionBuffer;
  /** Index buffer for water surface mesh */
  indexBuffer;
  /** Number of indices in the surface mesh */
  vertexCount;
  /** Bind group layout for surface rendering (shared by both pipelines) */
  surfaceBindGroupLayout;
  /** Pipeline for rendering water surface from above */
  surfacePipelineAbove;
  /** Pipeline for rendering water surface from below */
  surfacePipelineUnder;
  // --- Caustics ---
  /** Pipeline for rendering caustic light patterns */
  causticsPipeline;
  /**
   * Creates a new Water simulation system.
   *
   * @param device - WebGPU device
   * @param width - Simulation texture width
   * @param height - Simulation texture height
   * @param uniformBuffer - Common uniforms (matrices, eye position)
   * @param lightUniformBuffer - Light direction buffer
   * @param sphereUniformBuffer - Sphere position/radius buffer
   * @param shadowUniformBuffer - Shadow toggle flags buffer
   * @param waterUniformBuffer - Water rendering uniforms buffer
   * @param tileTexture - Pool tile texture
   * @param tileSampler - Tile texture sampler
   * @param skyTexture - Skybox cubemap texture
   * @param skySampler - Skybox sampler
   */
  constructor(e, t, n, r, i, o, s, a, l, c, u, f) {
    this.device = e, this.width = t, this.height = n, this.commonUniformBuffer = r, this.lightUniformBuffer = i, this.sphereUniformBuffer = o, this.shadowUniformBuffer = s, this.waterUniformBuffer = a, this.tileTexture = l, this.tileSampler = c, this.skyTexture = u, this.skySampler = f, this.textureA = this.createTexture(), this.textureB = this.createTexture(), this.causticsTexture = this.device.createTexture({
      size: [1024, 1024],
      format: "rgba8unorm",
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT
    }), this.sampler = e.createSampler({
      magFilter: "linear",
      minFilter: "linear",
      addressModeU: "clamp-to-edge",
      addressModeV: "clamp-to-edge"
    }), this.createPipelines(), this.createSurfaceMesh(), this.createSurfacePipeline(), this.createCausticsPipeline();
  }
  /**
   * Creates a simulation texture with appropriate format.
   *
   * Uses float32 if available (higher precision), otherwise float16.
   * The texture stores height, velocity, and normal data in RGBA channels.
   */
  createTexture() {
    const e = this.device.features.has("float32-filterable") ? "rgba32float" : "rgba16float";
    return this.device.createTexture({
      size: [this.width, this.height],
      format: e,
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT
    });
  }
  /**
   * Creates all simulation pipelines (drop, update, normal, sphere).
   *
   * Each pipeline renders a fullscreen quad that processes every pixel
   * of the simulation texture. The output is written to textureB,
   * then textures are swapped.
   */
  createPipelines() {
    const e = this.device.features.has("float32-filterable") ? "rgba32float" : "rgba16float";
    this.dropPipeline = this.createPipeline(
      "Drop",
      y,
      M,
      32,
      e
    ), this.updatePipeline = this.createPipeline(
      "Update",
      y,
      _,
      16,
      e
    ), this.normalPipeline = this.createPipeline(
      "Normal",
      y,
      C,
      16,
      e
    ), this.spherePipeline = this.createPipeline(
      "Sphere",
      y,
      I,
      32,
      e
    );
  }
  /**
   * Helper to create a simulation pipeline.
   *
   * @param label - Debug label for the pipeline
   * @param vsCode - Vertex shader WGSL code
   * @param fsCode - Fragment shader WGSL code
   * @param uniformSize - Size of the uniform buffer in bytes
   * @param format - Texture format for output
   * @returns PipelineConfig with pipeline and uniform buffer
   */
  createPipeline(e, t, n, r, i) {
    const o = this.device.createShaderModule({
      label: e + " Module",
      code: t + n
    });
    return {
      pipeline: this.device.createRenderPipeline({
        label: e + " Pipeline",
        layout: "auto",
        vertex: {
          module: o,
          entryPoint: "vs_main"
        },
        fragment: {
          module: o,
          entryPoint: "fs_main",
          targets: [{ format: i }]
        },
        primitive: {
          topology: "triangle-list"
        }
      }),
      uniformSize: r,
      uniformBuffer: this.device.createBuffer({
        size: r,
        usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
      })
    };
  }
  /**
   * Executes a simulation pipeline pass.
   *
   * Renders textureA through the pipeline to textureB,
   * then swaps the textures for double-buffering.
   *
   * @param pipelineObj - The pipeline configuration to run
   * @param uniformsData - Uniform data to upload
   */
  runPipeline(e, t, n = null, r = !0) {
    this.device.queue.writeBuffer(e.uniformBuffer, 0, t);
    const i = this.device.createBindGroup({
      layout: e.pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: this.textureA.createView() },
        { binding: 1, resource: this.sampler },
        { binding: 2, resource: { buffer: e.uniformBuffer } }
      ]
    }), o = this.device.createCommandEncoder(), s = o.beginRenderPass({
      colorAttachments: [
        {
          view: (n ?? this.textureB).createView(),
          loadOp: "clear",
          storeOp: "store",
          clearValue: { r: 0, g: 0, b: 0, a: 0 }
        }
      ]
    });
    if (s.setPipeline(e.pipeline), s.setBindGroup(0, i), s.draw(6), s.end(), this.device.queue.submit([o.finish()]), r) {
      const a = this.textureA;
      this.textureA = this.textureB, this.textureB = a;
    }
  }
  /**
   * Adds a circular ripple to the water surface.
   *
   * @param x - X position in [-1, 1] range
   * @param y - Y position in [-1, 1] range
   * @param radius - Radius of the ripple
   * @param strength - Intensity (positive = up, negative = down)
   */
  addDrop(e, t, n, r) {
    const i = new Float32Array(4);
    i[0] = e, i[1] = t, i[2] = n, i[3] = r, this.runPipeline(this.dropPipeline, i);
  }
  /**
   * Advances the water simulation by one time step.
   *
   * Should be called multiple times per frame for smoother simulation.
   */
  stepSimulation() {
    const e = new Float32Array(2);
    e[0] = 1 / this.width, e[1] = 1 / this.height, this.runPipeline(this.updatePipeline, e);
  }
  /**
   * Recomputes surface normals from current height data.
   *
   * Should be called after simulation steps, before rendering.
   */
  updateNormals(e) {
    const t = new Float32Array(2);
    t[0] = 1 / this.width, t[1] = 1 / this.height, this.runPipeline(this.normalPipeline, t, e ?? null, e === void 0);
  }
  /**
   * Updates water displacement based on sphere movement.
   *
   * @param oldCenter - Previous sphere position [x, y, z]
   * @param newCenter - Current sphere position [x, y, z]
   * @param radius - Sphere radius
   */
  moveSphere(e, t, n) {
    const r = new Float32Array(8);
    r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = n, r[4] = t[0], r[5] = t[1], r[6] = t[2], r[7] = 0, this.runPipeline(this.spherePipeline, r);
  }
  // =========================================================================
  // Surface Rendering
  // =========================================================================
  /**
   * Creates the water surface mesh as a subdivided plane.
   *
   * The plane spans from -1 to 1 on X and Z axes.
   * Higher detail (200x200) provides smooth displacement from wave heights.
   */
  createSurfaceMesh() {
    const t = [], n = [];
    for (let r = 0; r <= 200; r++) {
      const i = r / 200;
      for (let o = 0; o <= 200; o++) {
        const s = o / 200;
        t.push(2 * s - 1, 2 * i - 1, 0);
      }
    }
    for (let r = 0; r < 200; r++)
      for (let i = 0; i < 200; i++) {
        const o = i + r * 201;
        n.push(o, o + 1, o + 200 + 1), n.push(o + 200 + 1, o + 1, o + 200 + 2);
      }
    this.vertexCount = n.length, this.positionBuffer = this.device.createBuffer({
      label: "Water Surface Vertices",
      size: t.length * 4,
      usage: GPUBufferUsage.VERTEX,
      mappedAtCreation: !0
    }), new Float32Array(this.positionBuffer.getMappedRange()).set(t), this.positionBuffer.unmap(), this.indexBuffer = this.device.createBuffer({
      label: "Water Surface Indices",
      size: n.length * 4,
      usage: GPUBufferUsage.INDEX,
      mappedAtCreation: !0
    }), new Uint32Array(this.indexBuffer.getMappedRange()).set(n), this.indexBuffer.unmap();
  }
  /**
   * Creates the water surface rendering pipelines.
   *
   * Two pipelines are created:
   * - Above: For viewing water from above (culls front faces)
   * - Under: For viewing water from below (culls back faces)
   *
   * The shader implements ray tracing for reflections and refractions,
   * with Fresnel blending between them.
   */
  createSurfacePipeline() {
    const e = (i, o) => this.device.createShaderModule({
      label: `${i} Vertex Shader`,
      code: o
    }), t = (i, o) => this.device.createShaderModule({
      label: `${i} Fragment Shader`,
      code: o
    });
    this.surfaceBindGroupLayout = this.device.createBindGroupLayout({
      label: "Water Surface BindGroupLayout",
      entries: [
        {
          binding: 0,
          visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
          buffer: { type: "uniform" }
        },
        { binding: 1, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } },
        { binding: 2, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } },
        { binding: 3, visibility: GPUShaderStage.FRAGMENT, sampler: {} },
        { binding: 4, visibility: GPUShaderStage.FRAGMENT, texture: {} },
        { binding: 5, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, sampler: {} },
        { binding: 6, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, texture: {} },
        { binding: 7, visibility: GPUShaderStage.FRAGMENT, sampler: {} },
        { binding: 8, visibility: GPUShaderStage.FRAGMENT, texture: { viewDimension: "cube" } },
        { binding: 9, visibility: GPUShaderStage.FRAGMENT, texture: {} },
        { binding: 10, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } },
        { binding: 11, visibility: GPUShaderStage.FRAGMENT, buffer: { type: "uniform" } }
      ]
    });
    const n = this.device.createPipelineLayout({
      label: "Water Surface PipelineLayout",
      bindGroupLayouts: [this.surfaceBindGroupLayout]
    }), r = (i, o, s, a) => {
      const l = e(i, o), c = t(i, s);
      return this.device.createRenderPipeline({
        label: i,
        layout: n,
        vertex: {
          module: l,
          entryPoint: "vs_main",
          buffers: [
            {
              arrayStride: 12,
              attributes: [
                {
                  shaderLocation: 0,
                  offset: 0,
                  format: "float32x3"
                }
              ]
            }
          ]
        },
        fragment: {
          module: c,
          entryPoint: "fs_main",
          targets: [{ format: navigator.gpu.getPreferredCanvasFormat() }]
        },
        primitive: {
          topology: "triangle-list",
          cullMode: a
        },
        depthStencil: {
          depthWriteEnabled: !0,
          depthCompare: "less",
          format: "depth24plus"
        }
      });
    };
    this.surfacePipelineAbove = r(
      "Water Surface Above Pipeline",
      S,
      A,
      "front"
      // Cull front faces (see back face = top of water)
    ), this.surfacePipelineUnder = r(
      "Water Surface Under Pipeline",
      S,
      L,
      "back"
      // Cull back faces (see front face = bottom of water)
    );
  }
  /**
   * Renders the water surface to the current render pass.
   *
   * Renders twice: once for above-water view, once for underwater view.
   * The appropriate pipeline is selected based on face culling.
   *
   * @param passEncoder - The active render pass encoder
   */
  renderSurface(e) {
    const t = this.device.createBindGroup({
      layout: this.surfaceBindGroupLayout,
      entries: [
        { binding: 0, resource: { buffer: this.commonUniformBuffer } },
        { binding: 1, resource: { buffer: this.lightUniformBuffer } },
        { binding: 2, resource: { buffer: this.sphereUniformBuffer } },
        { binding: 3, resource: this.tileSampler },
        { binding: 4, resource: this.tileTexture.createView() },
        { binding: 5, resource: this.sampler },
        { binding: 6, resource: this.textureA.createView() },
        { binding: 7, resource: this.skySampler },
        { binding: 8, resource: this.skyTexture.createView({ dimension: "cube" }) },
        { binding: 9, resource: this.causticsTexture.createView() },
        { binding: 10, resource: { buffer: this.shadowUniformBuffer } },
        { binding: 11, resource: { buffer: this.waterUniformBuffer } }
      ]
    });
    e.setPipeline(this.surfacePipelineAbove), e.setBindGroup(0, t), e.setVertexBuffer(0, this.positionBuffer), e.setIndexBuffer(this.indexBuffer, "uint32"), e.drawIndexed(this.vertexCount), e.setPipeline(this.surfacePipelineUnder), e.setBindGroup(0, t), e.drawIndexed(this.vertexCount);
  }
  // =========================================================================
  // Caustics Rendering
  // =========================================================================
  /**
   * Creates the caustics rendering pipeline.
   *
   * Caustics are the light patterns on the pool floor caused by
   * refraction through the water surface. The algorithm:
   * 1. For each water surface vertex, trace refracted light ray to pool floor
   * 2. Compare old position (flat water) to new position (displaced water)
   * 3. Light intensity is proportional to area ratio (convergence = brighter)
   *
   * Uses additive blending to accumulate light from multiple rays.
   */
  createCausticsPipeline() {
    const e = this.device.createShaderModule({
      label: "Caustics Vertex Shader",
      code: z
    }), t = this.device.createShaderModule({
      label: "Caustics Fragment Shader",
      code: G
    });
    this.causticsPipeline = this.device.createRenderPipeline({
      label: "Caustics Pipeline",
      layout: "auto",
      vertex: {
        module: e,
        entryPoint: "vs_main",
        buffers: [
          {
            arrayStride: 12,
            attributes: [
              {
                shaderLocation: 0,
                offset: 0,
                format: "float32x3"
              }
            ]
          }
        ]
      },
      fragment: {
        module: t,
        entryPoint: "fs_main",
        targets: [
          {
            format: "rgba8unorm",
            // Additive blending: multiple rays contribute to same pixel
            blend: {
              color: {
                operation: "add",
                srcFactor: "one",
                dstFactor: "one"
              },
              alpha: {
                operation: "add",
                srcFactor: "one",
                dstFactor: "one"
              }
            }
          }
        ]
      },
      primitive: {
        topology: "triangle-list"
      }
    });
  }
  /**
   * Updates the caustics texture.
   *
   * Should be called after water simulation and normal updates.
   * The caustics texture is then used by pool and sphere shaders.
   */
  updateCaustics(e) {
    const t = this.device.createBindGroup({
      layout: this.causticsPipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.lightUniformBuffer } },
        { binding: 1, resource: { buffer: this.sphereUniformBuffer } },
        { binding: 2, resource: this.sampler },
        { binding: 3, resource: this.textureA.createView() },
        { binding: 4, resource: { buffer: this.shadowUniformBuffer } },
        { binding: 5, resource: { buffer: this.waterUniformBuffer } }
      ]
    }), n = this.device.createCommandEncoder(), r = n.beginRenderPass({
      colorAttachments: [
        {
          view: (e ?? this.causticsTexture).createView(),
          loadOp: "clear",
          storeOp: "store",
          clearValue: { r: 0, g: 0, b: 0, a: 0 }
        }
      ]
    });
    r.setPipeline(this.causticsPipeline), r.setBindGroup(0, t), r.setVertexBuffer(0, this.positionBuffer), r.setIndexBuffer(this.indexBuffer, "uint32"), r.drawIndexed(this.vertexCount), r.end(), this.device.queue.submit([n.finish()]);
  }
  /**
   * Updates the water rendering uniform buffer.
   *
   * @param density - Water density (absorption coefficient)
   * @param causticIntensity - Intensity of caustics
   * @param ior - Index of refraction
   * @param fresnelMin - Minimum fresnel reflection
   */
  updateWaterParameters(e, t, n, r) {
    this.device.queue.writeBuffer(
      this.waterUniformBuffer,
      0,
      new Float32Array([e, t, n, r])
    );
  }
}
var O = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}\r
fn intersectCube(origin: vec3f, ray: vec3f, cubeMin: vec3f, cubeMax: vec3f) -> vec2f {\r
  let tMin = (cubeMin - origin) / ray;\r
  let tMax = (cubeMax - origin) / ray;\r
  let t1 = min(tMin, tMax);\r
  let t2 = max(tMin, tMax);\r
  let tNear = max(max(t1.x, t1.y), t1.z);\r
  let tFar = min(min(t2.x, t2.y), t2.z);\r
  return vec2f(tNear, tFar);\r
}

@binding(0) @group(0) var<uniform> uniforms : Uniforms;\r
@binding(1) @group(0) var tileSampler : sampler;\r
@binding(2) @group(0) var tileTexture : texture_2d<f32>;\r
@binding(3) @group(0) var<uniform> light : LightUniforms;\r
@binding(4) @group(0) var<uniform> sphere : SphereUniforms;\r
@binding(5) @group(0) var waterSampler : sampler;\r
@binding(6) @group(0) var waterTexture : texture_2d<f32>;\r
@binding(7) @group(0) var causticTexture : texture_2d<f32>;\r
@binding(8) @group(0) var<uniform> shadows : ShadowUniforms;

struct VertexOutput {\r
  @builtin(position) position : vec4f,\r
  @location(0) localPos : vec3f,\r
}

@vertex\r
fn vs_main(@location(0) position : vec3f) -> VertexOutput {\r
  var output : VertexOutput;



  var transformedPos = position;\r
  transformedPos.y = ((1.0 - position.y) * (7.0 / 12.0) - 1.0);

  output.position = uniforms.modelViewProjectionMatrix * vec4f(transformedPos, 1.0);\r
  output.localPos = transformedPos;\r
  return output;\r
}`, E = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}\r
fn intersectCube(origin: vec3f, ray: vec3f, cubeMin: vec3f, cubeMax: vec3f) -> vec2f {\r
  let tMin = (cubeMin - origin) / ray;\r
  let tMax = (cubeMax - origin) / ray;\r
  let t1 = min(tMin, tMax);\r
  let t2 = max(tMin, tMax);\r
  let tNear = max(max(t1.x, t1.y), t1.z);\r
  let tFar = min(min(t2.x, t2.y), t2.z);\r
  return vec2f(tNear, tFar);\r
}

@binding(0) @group(0) var<uniform> uniforms : Uniforms;\r
@binding(1) @group(0) var tileSampler : sampler;\r
@binding(2) @group(0) var tileTexture : texture_2d<f32>;\r
@binding(3) @group(0) var<uniform> light : LightUniforms;\r
@binding(4) @group(0) var<uniform> sphere : SphereUniforms;\r
@binding(5) @group(0) var waterSampler : sampler;\r
@binding(6) @group(0) var waterTexture : texture_2d<f32>;\r
@binding(7) @group(0) var causticTexture : texture_2d<f32>;\r
@binding(8) @group(0) var<uniform> shadows : ShadowUniforms;\r

@fragment\r
fn fs_main(@location(0) localPos : vec3f) -> @location(0) vec4f {\r
  var wallColor : vec3f;\r
  let point = localPos;



  if (abs(point.x) > 0.999) {\r

    wallColor = textureSampleLevel(tileTexture, tileSampler, point.yz * 0.5 + vec2f(1.0, 0.5), 0.0).rgb;\r
  } else if (abs(point.z) > 0.999) {\r

    wallColor = textureSampleLevel(tileTexture, tileSampler, point.yx * 0.5 + vec2f(1.0, 0.5), 0.0).rgb;\r
  } else {\r

    wallColor = textureSampleLevel(tileTexture, tileSampler, point.xz * 0.5 + 0.5, 0.0).rgb;\r
  }


  let IOR_AIR = 1.0;\r
  let IOR_WATER = 1.333;\r
  let poolHeight = 1.0;


  var normal = vec3f(0.0, 1.0, 0.0);\r
  if (abs(point.x) > 0.999) { normal = vec3f(-point.x, 0.0, 0.0); }\r
  else if (abs(point.z) > 0.999) { normal = vec3f(0.0, 0.0, -point.z); }


    var scale = 0.5;\r
    scale /= length(point);\r
    scale *= mix(1.0, 1.0 - 0.9 / pow(length(point - sphere.center) / sphere.radius, 4.0), shadows.sphere);




  let refractedLight = -refract(-light.direction, vec3f(0.0, 1.0, 0.0), IOR_AIR / IOR_WATER);


  let diffuse = max(0.0, dot(refractedLight, normal));


  let waterInfo = textureSampleLevel(waterTexture, waterSampler, point.xz * 0.5 + 0.5, 0.0);

  if (point.y < waterInfo.r) {\r


     let causticUV = 0.75 * (point.xz - point.y * refractedLight.xz / refractedLight.y) * 0.5 + 0.5;\r
     let caustic = textureSampleLevel(causticTexture, tileSampler, causticUV, 0.0);

     var intensity = caustic.r;
     var sphereShadow = caustic.g;


     if (shadows.rim < 0.5 && intensity < 0.001) {\r
         intensity = 0.2;\r
         sphereShadow = 1.0;\r
     }

     scale += diffuse * intensity * 2.0 * sphereShadow;\r
  } else {\r

     let t = intersectCube(point, refractedLight, vec3f(-1.0, -poolHeight, -1.0), vec3f(1.0, 2.0, 1.0));\r
     let shadowFactor = 1.0 / (1.0 + exp(-200.0 / (1.0 + 10.0 * (t.y - t.x)) * (point.y + refractedLight.y * t.y - 2.0 / 12.0)));\r
     scale += diffuse * mix(1.0, shadowFactor, shadows.rim) * 0.5;\r
  }

  var finalColor = wallColor * scale;


  if (point.y < waterInfo.r) {\r
     let underwaterColor = vec3f(0.4, 0.9, 1.0);\r
     finalColor *= underwaterColor * 1.2;\r
  }

  return vec4f(finalColor, 1.0);\r
}`;
class F {
  /** WebGPU device for creating GPU resources */
  device;
  /** Texture format matching the canvas (e.g., 'bgra8unorm') */
  format;
  /** Uniform buffer containing view-projection matrix and eye position */
  uniformBuffer;
  /** Tile texture applied to pool walls and floor */
  tileTexture;
  /** Sampler for the tile texture (repeat mode for tiling) */
  tileSampler;
  /** Uniform buffer containing light direction vector */
  lightUniformBuffer;
  /** Uniform buffer containing sphere position and radius */
  sphereUniformBuffer;
  /** Uniform buffer containing shadow toggle flags */
  shadowUniformBuffer;
  /** Vertex buffer containing pool wall positions */
  positionBuffer;
  /** Index buffer for indexed drawing */
  indexBuffer;
  /** Number of indices to draw */
  vertexCount;
  /** The render pipeline for pool rendering */
  pipeline;
  /**
   * Creates a new Pool renderer.
   *
   * @param device - WebGPU device for resource creation
   * @param format - Canvas texture format
   * @param uniformBuffer - Buffer with view-projection matrix and eye position
   * @param tileTexture - Texture for pool walls
   * @param tileSampler - Sampler for tile texture
   * @param lightUniformBuffer - Buffer with light direction
   * @param sphereUniformBuffer - Buffer with sphere position and radius
   * @param shadowUniformBuffer - Buffer with shadow toggle flags
   */
  constructor(e, t, n, r, i, o, s, a) {
    this.device = e, this.format = t, this.uniformBuffer = n, this.tileTexture = r, this.tileSampler = i, this.lightUniformBuffer = o, this.sphereUniformBuffer = s, this.shadowUniformBuffer = a, this.createGeometry(), this.createPipeline();
  }
  /**
   * Creates the pool geometry as an open-top cube.
   *
   * The pool is constructed from 5 faces of a unit cube:
   * - 4 walls (±X and ±Z faces)
   * - 1 floor (+Y face, but positioned at bottom)
   *
   * The top face (-Y in cube coordinates) is omitted to allow
   * the water surface to be visible.
   *
   * Uses the octant picking technique to generate cube vertices
   * efficiently from binary indices.
   */
  createGeometry() {
    function e(o) {
      return [(o & 1) * 2 - 1, (o & 2) - 1, (o & 4) / 2 - 1];
    }
    const t = [
      [0, 4, 2, 6, -1, 0, 0],
      // -x (left wall)
      [1, 3, 5, 7, 1, 0, 0],
      // +x (right wall)
      // [0, 1, 4, 5, 0, -1, 0], // -y (removed - this would be the open top)
      [2, 6, 3, 7, 0, 1, 0],
      // +y (floor)
      [0, 2, 1, 3, 0, 0, -1],
      // -z (front wall)
      [4, 5, 6, 7, 0, 0, 1]
      // +z (back wall)
    ], n = [], r = [];
    let i = 0;
    for (const o of t) {
      const s = i;
      for (let a = 0; a < 4; a++) {
        const l = o[a], c = e(l);
        n.push(...c), i++;
      }
      r.push(s + 0, s + 1, s + 2), r.push(s + 2, s + 1, s + 3);
    }
    this.vertexCount = r.length, this.positionBuffer = this.device.createBuffer({
      label: "Pool Vertex Buffer",
      size: n.length * 4,
      usage: GPUBufferUsage.VERTEX,
      mappedAtCreation: !0
    }), new Float32Array(this.positionBuffer.getMappedRange()).set(n), this.positionBuffer.unmap(), this.indexBuffer = this.device.createBuffer({
      label: "Pool Index Buffer",
      size: r.length * 4,
      usage: GPUBufferUsage.INDEX,
      mappedAtCreation: !0
    }), new Uint32Array(this.indexBuffer.getMappedRange()).set(r), this.indexBuffer.unmap();
  }
  /**
   * Creates the render pipeline with WGSL shaders.
   *
   * The shader implements:
   * - Vertex transformation with Y-axis scaling for pool depth
   * - Tile texture mapping based on surface orientation
   * - Refracted light direction calculation using Snell's law
   * - Caustic texture sampling for underwater surfaces
   * - Ambient occlusion from pool corners and sphere proximity
   * - Underwater color tinting
   */
  createPipeline() {
    const e = this.device.createShaderModule({
      label: "Pool Vertex Shader",
      code: O
    }), t = this.device.createShaderModule({
      label: "Pool Fragment Shader",
      code: E
    });
    this.pipeline = this.device.createRenderPipeline({
      label: "Pool Pipeline",
      layout: "auto",
      vertex: {
        module: e,
        entryPoint: "vs_main",
        buffers: [
          {
            arrayStride: 12,
            // 3 floats per vertex (x, y, z)
            attributes: [
              {
                shaderLocation: 0,
                offset: 0,
                format: "float32x3"
              }
            ]
          }
        ]
      },
      fragment: {
        module: t,
        entryPoint: "fs_main",
        targets: [{ format: this.format }]
      },
      primitive: {
        topology: "triangle-list",
        cullMode: "back"
        // Back-face culling for inside-out cube
      },
      depthStencil: {
        depthWriteEnabled: !0,
        depthCompare: "less",
        format: "depth24plus"
      }
    });
  }
  /**
   * Renders the pool walls to the current render pass.
   *
   * Creates a new bind group each frame to incorporate dynamic textures
   * (water height and caustics that change every frame).
   *
   * @param passEncoder - The active render pass encoder
   * @param waterTexture - Current water simulation texture (height/normals)
   * @param waterSampler - Sampler for water texture
   * @param causticsTexture - Pre-computed caustic pattern texture
   */
  render(e, t, n, r) {
    const i = this.device.createBindGroup({
      layout: this.pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.uniformBuffer } },
        { binding: 1, resource: this.tileSampler },
        { binding: 2, resource: this.tileTexture.createView() },
        { binding: 3, resource: { buffer: this.lightUniformBuffer } },
        { binding: 4, resource: { buffer: this.sphereUniformBuffer } },
        { binding: 5, resource: n },
        { binding: 6, resource: t.createView() },
        { binding: 7, resource: r.createView() },
        { binding: 8, resource: { buffer: this.shadowUniformBuffer } }
      ]
    });
    e.setPipeline(this.pipeline), e.setBindGroup(0, i), e.setVertexBuffer(0, this.positionBuffer), e.setIndexBuffer(this.indexBuffer, "uint32"), e.drawIndexed(this.vertexCount);
  }
}
var N = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

@binding(0) @group(0) var<uniform> commonUniforms : CommonUniforms;\r
@binding(1) @group(0) var<uniform> sphereUniforms : SphereUniforms;\r
@binding(2) @group(0) var<uniform> light : LightUniforms;\r
@binding(3) @group(0) var waterSampler : sampler;\r
@binding(4) @group(0) var waterTexture : texture_2d<f32>;\r
@binding(5) @group(0) var causticTexture : texture_2d<f32>;

struct VertexOutput {\r
  @builtin(position) position : vec4f,\r
  @location(0) localPos : vec3f,
  @location(1) worldPos : vec3f,
}

@vertex\r
fn vs_main(@location(0) position : vec3f) -> VertexOutput {\r
  var output : VertexOutput;


  let worldPos = sphereUniforms.center + position * sphereUniforms.radius;\r
  output.position = commonUniforms.viewProjectionMatrix * vec4f(worldPos, 1.0);\r
  output.localPos = position;\r
  output.worldPos = worldPos;\r
  return output;\r
}`, W = `struct CommonUniforms {\r
  viewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

struct LightUniforms {\r
   direction : vec3f,\r
}

struct SphereUniforms {\r
  center : vec3f,\r
  radius : f32,\r
}

struct ShadowUniforms {\r
    rim : f32,
    sphere : f32,
    ao : f32,
}

struct WaterUniforms {\r
    density : f32,\r
    causticIntensity : f32,\r
    ior : f32,\r
    fresnelMin : f32,\r
}

struct Uniforms {\r
  modelViewProjectionMatrix : mat4x4f,\r
  eyePosition : vec3f,\r
}

@binding(0) @group(0) var<uniform> commonUniforms : CommonUniforms;\r
@binding(1) @group(0) var<uniform> sphereUniforms : SphereUniforms;\r
@binding(2) @group(0) var<uniform> light : LightUniforms;\r
@binding(3) @group(0) var waterSampler : sampler;\r
@binding(4) @group(0) var waterTexture : texture_2d<f32>;\r
@binding(5) @group(0) var causticTexture : texture_2d<f32>;

@fragment\r
fn fs_main(@location(0) localPos : vec3f, @location(1) worldPos : vec3f) -> @location(0) vec4f {\r

  let IOR_AIR = 1.0;\r
  let IOR_WATER = 1.333;


  var color = vec3f(0.5);

  let sphereRadius = sphereUniforms.radius;\r
  let point = worldPos;



  let dist_x = (1.0 + sphereRadius - abs(point.x)) / sphereRadius;\r
  let dist_z = (1.0 + sphereRadius - abs(point.z)) / sphereRadius;\r
  let dist_y = (point.y + 1.0 + sphereRadius) / sphereRadius;


  color *= 1.0 - 0.9 / pow(max(0.1, dist_x), 3.0);\r
  color *= 1.0 - 0.9 / pow(max(0.1, dist_z), 3.0);\r
  color *= 1.0 - 0.9 / pow(max(0.1, dist_y), 3.0);


  let refractedLight = refract(-light.direction, vec3f(0.0, 1.0, 0.0), IOR_AIR / IOR_WATER);\r
  let sphereNormal = normalize(localPos);


  var diffuse = max(0.0, dot(-refractedLight, sphereNormal)) * 0.5;


  let waterInfo = textureSampleLevel(waterTexture, waterSampler, point.xz * 0.5 + 0.5, 0.0);


  if (point.y < waterInfo.r) {\r

     let causticUV = 0.75 * (point.xz - point.y * refractedLight.xz / refractedLight.y) * 0.5 + 0.5;\r
     let caustic = textureSampleLevel(causticTexture, waterSampler, causticUV, 0.0);\r
     diffuse *= caustic.r * 4.0;
  }

  color += diffuse;


  if (point.y < waterInfo.r) {\r
     let underwaterColor = vec3f(0.4, 0.9, 1.0);\r
     color *= underwaterColor * 1.2;\r
  }

  return vec4f(color, 1.0);\r
}`;
class U {
  /** WebGPU device for creating GPU resources */
  device;
  /** Texture format matching the canvas (e.g., 'bgra8unorm') */
  format;
  /** Uniform buffer containing view-projection matrix and eye position */
  commonUniformBuffer;
  /** Uniform buffer containing sphere position and radius */
  sphereUniformBuffer;
  /** Uniform buffer containing light direction vector */
  lightUniformBuffer;
  /** Vertex buffer containing sphere vertex positions (unit sphere) */
  positionBuffer;
  /** Index buffer for indexed drawing */
  indexBuffer;
  /** Number of indices to draw */
  vertexCount;
  /** The render pipeline for sphere rendering */
  pipeline;
  /**
   * Creates a new Sphere renderer.
   *
   * @param device - WebGPU device for resource creation
   * @param format - Canvas texture format
   * @param uniformBuffer - Buffer with view-projection matrix and eye position
   * @param lightUniformBuffer - Buffer with light direction
   * @param sphereUniformBuffer - Buffer for sphere position and radius
   */
  constructor(e, t, n, r, i) {
    this.device = e, this.format = t, this.commonUniformBuffer = n, this.sphereUniformBuffer = i, this.lightUniformBuffer = r, this.createGeometry(), this.createPipeline();
  }
  /**
   * Updates the sphere's position and size in the uniform buffer.
   *
   * Called each frame when the sphere moves (via physics or user interaction).
   *
   * @param center - The sphere center position [x, y, z]
   * @param radius - The sphere radius
   */
  update(e, t) {
    const n = new Float32Array([...e, t]);
    this.device.queue.writeBuffer(this.sphereUniformBuffer, 0, n);
  }
  /**
   * Creates the sphere geometry using octahedron subdivision.
   *
   * This technique produces a more uniform triangle distribution than
   * latitude/longitude sphere generation. The algorithm:
   * 1. Starts with 8 octants of a unit cube
   * 2. Subdivides each octant into triangles
   * 3. Projects vertices onto a unit sphere
   *
   * The `detail` parameter controls the subdivision level:
   * - detail=1: 8 triangles (octahedron)
   * - detail=10: 800 triangles (smooth sphere)
   */
  createGeometry() {
    class t {
      /** Array of unique vertex positions */
      unique;
      /** Map from position string to index */
      map;
      constructor() {
        this.unique = [], this.map = /* @__PURE__ */ new Map();
      }
      /**
       * Adds a vertex, returning its index.
       * If the vertex already exists, returns the existing index.
       */
      add(l) {
        const c = l.join(",");
        return this.map.has(c) || (this.map.set(c, this.unique.length), this.unique.push(l)), this.map.get(c);
      }
    }
    function n(a) {
      return [(a & 1) * 2 - 1, (a & 2) - 1, (a & 4) / 2 - 1];
    }
    function r(a) {
      return a + (a - a * a) / 2;
    }
    const i = new t(), o = [];
    for (let a = 0; a < 8; a++) {
      const l = n(a), c = l[0] * l[1] * l[2] > 0, u = [];
      for (let f = 0; f <= 10; f++)
        for (let p = 0; f + p <= 10; p++) {
          const m = f / 10, h = p / 10, x = (10 - f - p) / 10, d = [r(m), r(h), r(x)], w = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), b = [d[0] / w * l[0], d[1] / w * l[1], d[2] / w * l[2]];
          u.push(i.add(b));
        }
      for (let f = 0; f <= 10; f++)
        if (f > 0)
          for (let p = 0; f + p <= 10; p++) {
            const m = (f - 1) * 11 + (f - 1 - (f - 1) * (f - 1)) / 2 + p, h = f * 11 + (f - f * f) / 2 + p;
            c ? o.push(u[m], u[h], u[m + 1]) : o.push(u[m], u[m + 1], u[h]), f + p < 10 && (c ? o.push(u[h], u[h + 1], u[m + 1]) : o.push(u[h], u[m + 1], u[h + 1]));
          }
    }
    this.vertexCount = o.length;
    const s = [];
    for (const a of i.unique)
      s.push(...a);
    this.positionBuffer = this.device.createBuffer({
      label: "Sphere Vertex Buffer",
      size: s.length * 4,
      usage: GPUBufferUsage.VERTEX,
      mappedAtCreation: !0
    }), new Float32Array(this.positionBuffer.getMappedRange()).set(s), this.positionBuffer.unmap(), this.indexBuffer = this.device.createBuffer({
      label: "Sphere Index Buffer",
      size: o.length * 4,
      usage: GPUBufferUsage.INDEX,
      mappedAtCreation: !0
    }), new Uint32Array(this.indexBuffer.getMappedRange()).set(o), this.indexBuffer.unmap();
  }
  /**
   * Creates the render pipeline with WGSL shaders.
   *
   * The shader implements:
   * - Unit sphere scaled and translated by uniform values
   * - Distance-based darkening near pool walls/floor
   * - Refracted light and caustic sampling when underwater
   * - Underwater color tinting
   */
  createPipeline() {
    const e = this.device.createShaderModule({
      label: "Sphere Vertex Shader",
      code: N
    }), t = this.device.createShaderModule({
      label: "Sphere Fragment Shader",
      code: W
    });
    this.pipeline = this.device.createRenderPipeline({
      label: "Sphere Pipeline",
      layout: "auto",
      vertex: {
        module: e,
        entryPoint: "vs_main",
        buffers: [
          {
            arrayStride: 12,
            // 3 floats per vertex (x, y, z)
            attributes: [
              {
                shaderLocation: 0,
                offset: 0,
                format: "float32x3"
              }
            ]
          }
        ]
      },
      fragment: {
        module: t,
        entryPoint: "fs_main",
        targets: [{ format: this.format }]
      },
      primitive: {
        topology: "triangle-list",
        cullMode: "back"
        // Back-face culling (sphere is closed)
      },
      depthStencil: {
        depthWriteEnabled: !0,
        depthCompare: "less",
        format: "depth24plus"
      }
    });
  }
  /**
   * Renders the sphere to the current render pass.
   *
   * Creates a new bind group each frame to incorporate dynamic textures
   * (water height and caustics that change every frame).
   *
   * @param passEncoder - The active render pass encoder
   * @param waterTexture - Current water simulation texture (height/normals)
   * @param waterSampler - Sampler for water texture
   * @param causticsTexture - Pre-computed caustic pattern texture
   */
  render(e, t, n, r) {
    const i = this.device.createBindGroup({
      layout: this.pipeline.getBindGroupLayout(0),
      entries: [
        { binding: 0, resource: { buffer: this.commonUniformBuffer } },
        { binding: 1, resource: { buffer: this.sphereUniformBuffer } },
        { binding: 2, resource: { buffer: this.lightUniformBuffer } },
        { binding: 3, resource: n },
        { binding: 4, resource: t.createView() },
        { binding: 5, resource: r.createView() }
      ]
    });
    e.setPipeline(this.pipeline), e.setBindGroup(0, i), e.setVertexBuffer(0, this.positionBuffer), e.setIndexBuffer(this.indexBuffer, "uint32"), e.drawIndexed(this.vertexCount);
  }
}
class D {
  /** WebGPU device for creating textures */
  device;
  /**
   * Creates a new Cubemap loader.
   * @param device - The WebGPU device to use for texture creation
   */
  constructor(e) {
    this.device = e;
  }
  /**
   * Loads six images and creates a cubemap texture.
   *
   * The images are loaded in parallel for efficiency, then copied to
   * the appropriate layers of a 2D array texture with 6 layers.
   *
   * @param urls - Object containing URLs for each cubemap face
   * @returns Promise resolving to the created GPUTexture
   */
  async load(e) {
    const t = ["xpos", "xneg", "ypos", "yneg", "zpos", "zneg"], n = await Promise.all(
      t.map(
        (s) => fetch(e[s]).then((a) => a.blob()).then((a) => createImageBitmap(a))
      )
    ), { width: r, height: i } = n[0], o = this.device.createTexture({
      size: [r, i, 6],
      format: "rgba8unorm",
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
    });
    return n.forEach((s, a) => {
      this.device.queue.copyExternalImageToTexture(
        { source: s, flipY: !0 },
        // Flip Y to match WebGPU coordinate system
        { texture: o, origin: [0, 0, a] },
        // Layer index determines cube face
        { width: r, height: i }
      );
    }), o;
  }
}
function g(v, e, t) {
  return v.createBuffer({
    label: t,
    size: e,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
  });
}
async function j(v, e) {
  const t = await fetch(e), n = await createImageBitmap(await t.blob()), r = v.createTexture({
    label: e,
    size: [n.width, n.height],
    format: "rgba8unorm",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
  });
  return v.queue.copyExternalImageToTexture(
    { source: n, flipY: !0 },
    { texture: r },
    { width: n.width, height: n.height }
  ), n.close(), r;
}
class P {
  water;
  pool;
  sphere;
  sphere2;
  device;
  waveTexture;
  causticTexture;
  commonUniforms = new Float32Array(20);
  sphereCommonUniforms = new Float32Array(20);
  poolViewProjection = new Float32Array(16);
  sphereViewProjection = new Float32Array(16);
  lightUniforms = new Float32Array(4);
  sphereUniforms = new Float32Array(4);
  sphere2Uniforms = new Float32Array(4);
  sphereRenderUniforms = new Float32Array(4);
  sphere2RenderUniforms = new Float32Array(4);
  shadowUniforms = new Float32Array(4);
  waterUniforms = new Float32Array(4);
  commonBuffer;
  commonSphereBuffer;
  lightBuffer;
  sphereBuffer;
  sphere2Buffer;
  sphereRenderBuffer;
  sphere2RenderBuffer;
  shadowBuffer;
  waterBuffer;
  lastSphere = new Float32Array(4);
  hasSphere = !1;
  constructor(e, t, n, r, i, o, s, a, l, c, u, f, p, m, h, x) {
    this.device = e, this.water = t, this.pool = n, this.sphere = r, this.sphere2 = i, this.waveTexture = o, this.causticTexture = s, this.commonBuffer = a, this.commonSphereBuffer = l, this.lightBuffer = c, this.sphereBuffer = u, this.sphere2Buffer = f, this.sphereRenderBuffer = p, this.sphere2RenderBuffer = m, this.shadowBuffer = h, this.waterBuffer = x, this.lightUniforms.set([-0.35, 0.86, 0.28, 0]), this.shadowUniforms.set([0.12, 1, 1, 0]), this.waterUniforms.set([1, 1, 1.333, 0.02]), e.queue.writeBuffer(this.lightBuffer, 0, this.lightUniforms), e.queue.writeBuffer(this.shadowBuffer, 0, this.shadowUniforms), e.queue.writeBuffer(this.waterBuffer, 0, this.waterUniforms);
    for (let d = 0; d < 8; d++)
      t.addDrop(Math.random() * 1.6 - 0.8, Math.random() * 1.6 - 0.8, 0.03, d % 2 ? 0.01 : -0.01);
  }
  static async create(e, t, n, r, i = "/vendor/webgpu-water/") {
    const [o, s] = await Promise.all([
      j(e, `${i}tiles-hd.jpg`),
      new D(e).load({
        xpos: `${i}xpos.jpg`,
        xneg: `${i}xneg.jpg`,
        ypos: `${i}ypos.jpg`,
        yneg: `${i}yneg.jpg`,
        zpos: `${i}zpos.jpg`,
        zneg: `${i}zneg.jpg`
      })
    ]), a = e.createSampler({
      magFilter: "linear",
      minFilter: "linear",
      addressModeU: "repeat",
      addressModeV: "repeat"
    }), l = e.createSampler({ magFilter: "linear", minFilter: "linear" }), c = g(e, 80, "webgpu-water/common"), u = g(e, 80, "webgpu-water/common-sphere"), f = g(e, 16, "webgpu-water/light"), p = g(e, 16, "webgpu-water/sphere"), m = g(e, 16, "webgpu-water/sphere-2"), h = g(e, 16, "webgpu-water/sphere-render"), x = g(e, 16, "webgpu-water/sphere2-render"), d = g(e, 16, "webgpu-water/shadow"), w = g(e, 16, "webgpu-water/parameters"), b = new V(
      e,
      256,
      256,
      c,
      f,
      p,
      d,
      w,
      o,
      a,
      s,
      l
    ), R = new F(
      e,
      r,
      c,
      o,
      a,
      f,
      p,
      d
    ), B = new U(e, r, u, f, h), T = new U(e, r, u, f, x);
    return new P(
      e,
      b,
      R,
      B,
      T,
      t,
      n,
      c,
      u,
      f,
      p,
      m,
      h,
      x,
      d,
      w
    );
  }
  update(e, t, n, r, i, o = r, s = i * 0.8, a = r, l = i, c = o, u = s) {
    this.poolViewProjection.set(e), this.sphereViewProjection.set(t), this.commonUniforms.set(e, 0), this.commonUniforms.set(n, 16), this.sphereCommonUniforms.set(t, 0), this.sphereCommonUniforms.set(n, 16), this.sphereUniforms.set(r, 0), this.sphereUniforms[3] = i, this.device.queue.writeBuffer(this.commonBuffer, 0, this.commonUniforms), this.device.queue.writeBuffer(this.commonSphereBuffer, 0, this.sphereCommonUniforms), this.sphere2Uniforms.set(o, 0), this.sphere2Uniforms[3] = s, this.device.queue.writeBuffer(this.sphereBuffer, 0, this.sphereUniforms), this.device.queue.writeBuffer(this.sphere2Buffer, 0, this.sphere2Uniforms), this.sphereRenderUniforms.set(a, 0), this.sphereRenderUniforms[3] = l, this.sphere2RenderUniforms.set(c, 0), this.sphere2RenderUniforms[3] = u, this.device.queue.writeBuffer(this.sphereRenderBuffer, 0, this.sphereRenderUniforms), this.device.queue.writeBuffer(this.sphere2RenderBuffer, 0, this.sphere2RenderUniforms), (!this.hasSphere || this.lastSphere.some((f, p) => Math.abs(f - this.sphereUniforms[p]) > 1e-5)) && (this.hasSphere && this.water.moveSphere(this.lastSphere, this.sphereUniforms, i), this.lastSphere.set(this.sphereUniforms), this.hasSphere = !0), this.water.stepSimulation(), this.water.stepSimulation(), this.water.updateNormals(), this.water.updateNormals(this.waveTexture), this.water.updateCaustics(), this.water.updateCaustics(this.causticTexture);
  }
  setLight(e, t, n) {
    this.lightUniforms.set([e, t, n, 0]), this.device.queue.writeBuffer(this.lightBuffer, 0, this.lightUniforms);
  }
  addDrop(e, t, n = 0.01) {
    this.water.addDrop(e, t, 0.03, n);
  }
  renderScene(e) {
    this.pool.render(e, this.water.textureA, this.water.sampler, this.water.causticsTexture), this.sphere.render(e, this.water.textureA, this.water.sampler, this.water.causticsTexture), this.sphere2.render(e, this.water.textureA, this.water.sampler, this.water.causticsTexture), this.water.renderSurface(e);
  }
}
export {
  P as WebgpuWaterConnection
};
