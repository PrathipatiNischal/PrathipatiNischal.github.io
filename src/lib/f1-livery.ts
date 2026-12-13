// A stylised navy-and-white livery for the F1 concept model, computed per pixel from the car's own
// coordinates (metres; x towards the nose, y up, z across), so stripes and colour breaks stay
// crisp at any zoom and cost nothing to download. The model ships as four meshes named body,
// carbon (floor, wings, suspension), mirror and tyres.
import type * as THREE_NS from "three";

type Three = typeof THREE_NS;

const GLSL = /* glsl */ `
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
vec3 livery(vec3 p, float kind){
  float x=p.x, y=p.y, z=abs(p.z);
  vec3 NAVY=lin(vec3(0.114,0.169,0.310)), WHITE=lin(vec3(0.933,0.941,0.953)), CARBON=lin(vec3(0.15,0.16,0.18)), RED=lin(vec3(0.70,0.15,0.23)), TYRE=lin(vec3(0.09,0.10,0.11));
  if (kind > 2.5) {
    vec2 c = x > 0.0 ? vec2(1.095, 0.31) : vec2(-1.63, 0.28);
    return length(vec2(x, y) - c) < 0.18 ? NAVY : TYRE;
  }
  if (kind > 1.5) return WHITE;
  if (kind > 0.5) return CARBON;
  bool navy = (x<0.45&&x>-1.55&&z>0.2&&y<0.56) || (x<-1.3&&y<0.45) || (x>-0.15&&x<0.32&&y>0.74) || (x>0.05&&x<0.75&&y>0.66&&z<0.32&&z>0.02);
  vec3 col = navy ? NAVY : WHITE;
  float s = y - 0.18 + 0.10*(x + 0.3);
  float f = fract(s*30.0), fw = fwidth(s*30.0) + 1e-4;
  float st = smoothstep(0.38+fw, 0.38-fw, f) * smoothstep(0.0, fw, f);
  if (navy && z>0.2 && x<0.25 && x>-1.35 && y<0.52 && s>0.13 && s<0.23) col = mix(col, WHITE, st);
  if (!navy && x<-0.15 && x>-1.1 && y>0.6 && z<0.022) col = RED;
  if ((x>1.45&&y<0.33)||(x>1.45&&z>0.42)||y<0.17) col = CARBON;
  return col;
}`;

const KINDS = ["body", "carbon", "mirror", "tyres"] as const;

function kindOf(o: THREE_NS.Object3D) {
  for (let p: THREE_NS.Object3D | null = o; p; p = p.parent) {
    const hit = KINDS.findIndex((k) => (p!.name || "").startsWith(k));
    if (hit >= 0) return hit;
  }
  return 0;
}

// Paint every mesh of the loaded model. Call before the model is added to the scene.
export function applyF1Livery(THREE: Three, root: THREE_NS.Object3D) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const mesh = o as THREE_NS.Mesh;
    if (!mesh.isMesh) return;
    const kind = kindOf(mesh);
    const rel = mesh.matrixWorld.clone(); // mesh space to car space (includes the dequantisation transform)
    const old = mesh.material as THREE_NS.Material;
    // Clear-coated paint, satin carbon and matte rubber.
    const mat = new THREE.MeshPhysicalMaterial({
      side: THREE.DoubleSide,
      roughness: kind === 3 ? 0.88 : kind === 1 ? 0.42 : 0.3,
      metalness: kind === 1 ? 0.15 : 0.05,
      clearcoat: kind === 3 ? 0 : kind === 1 ? 0.6 : 1,
      clearcoatRoughness: kind === 1 ? 0.2 : 0.06,
    });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uRel = { value: rel };
      sh.uniforms.uKind = { value: kind };
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nuniform mat4 uRel;\nvarying vec3 vCar;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCar = (uRel * vec4(position, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", `#include <common>\nuniform float uKind;\nvarying vec3 vCar;\n${GLSL}`)
        .replace("vec4 diffuseColor = vec4( diffuse, opacity );", "vec4 diffuseColor = vec4( livery(vCar, uKind), opacity );");
    };
    mesh.material = mat;
    old.dispose();
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
}
