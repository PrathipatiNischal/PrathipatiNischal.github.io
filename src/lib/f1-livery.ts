// A navy-and-white livery for the F1 concept model, painted in the fragment shader from the
// model's own coordinates (x along the car, nose at +x; y up; z across), so edges stay crisp
// at any mesh resolution. No logos or sponsor marks.
import type { Material, Matrix4, MeshStandardMaterial } from "three";

export const LIVERY_GLSL = /* glsl */ `
  vec3 lv_lin(vec3 c) { return pow(c, vec3(2.2)); }
  vec3 livery(vec3 p, float aa) {
    vec3 WHITE = lv_lin(vec3(0.933, 0.941, 0.953));
    vec3 NAVY = lv_lin(vec3(0.094, 0.149, 0.290));
    vec3 CARBON = lv_lin(vec3(0.086, 0.094, 0.110));
    float x = p.x, y = p.y, z = p.z, az = abs(z);
    vec3 c = WHITE;
    // Navy below a swoosh that rises towards the rear; white nose and upper body.
    float s = 1.0 - smoothstep(-1.2, 0.9, x);
    float b = 0.34 + 0.24 * s + 0.03 * sin((x + 0.3) * 3.2);
    if (x < 1.05 && x > -1.75) c = mix(NAVY, WHITE, smoothstep(b - aa, b + aa, y));
    // Three white pinstripes following the swoosh along the sidepods.
    if (x < 0.95 && x > -1.35 && az > 0.18) {
      for (int k = 0; k < 3; k++) {
        float d = abs(y - (b - 0.045 - 0.03 * float(k)));
        c = mix(c, WHITE, 1.0 - smoothstep(0.0075 - aa, 0.0075 + aa, d));
      }
    }
    // Halo and air-box surround.
    if (y > 0.70 && x > -0.35 && x < 0.95 && az < 0.32) c = NAVY;
    // Navy wheel rims.
    if (az > 0.42 && (length(vec2(x - 1.09, y - 0.28)) < 0.2 || length(vec2(x + 1.63, y - 0.29)) < 0.21)) c = NAVY;
    // Carbon: front wing and its end-plates, floor, rear wing, beam wing and diffuser.
    bool carbon = (x > 1.3 && y < 0.19) || (x > 1.3 && az > 0.58 && y < 0.33) || (y < 0.115 && x < 1.3)
      || (x < -1.5 && y > 0.42) || (x < -1.45 && y < 0.36);
    if (carbon) c = CARBON;
    return c;
  }
`;

// toModel maps the mesh's own vertex space (which may be quantized by gltfpack) into model
// coordinates: the mesh's matrix relative to the glTF root, taken once at load.
export function applyLivery(material: Material, toModel: Matrix4) {
  const m = material as MeshStandardMaterial;
  m.color.set("#ffffff");
  m.vertexColors = false;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uLvM = { value: toModel };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform mat4 uLvM;\nvarying vec3 vLvPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLvPos = (uLvM * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vLvPos;\n${LIVERY_GLSL}`)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb *= livery(vLvPos, max(fwidth(vLvPos.y), 0.0015));");
  };
  m.customProgramCacheKey = () => "f1-livery";
  m.needsUpdate = true;
}
