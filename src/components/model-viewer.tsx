// An interactive 3D view of a project model (glTF, meshopt-compressed). It starts as a still
// render with a button, and loads three.js and the model only when the visitor asks for it.
import { useEffect, useRef, useState } from "react";

import { Picture } from "@/components/picture";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL;

type Props = {
  src: string; // path under public, e.g. "models/f1-concept.glb"
  poster: string; // media path of a still render, without the -800/-1600 suffix
  alt: string;
  size: string; // download size shown on the button, e.g. "1 MB"
  caption?: string;
  view?: [number, number, number]; // starting azimuth and elevation in degrees, and distance; should match the poster
  className?: string;
};

type Api = { reset: () => void; turn: (dAz: number, dEl: number) => void; zoom: (f: number) => void };

export function ModelViewer({ src, poster, alt, size, caption, view, className }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const [state, setState] = useState<"poster" | "loading" | "ready" | "nogl" | "error">("poster");

  useEffect(() => {
    if (state !== "loading") return;
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    let dispose: (() => void) | undefined;

    (async () => {
      const [THREE, { GLTFLoader }, { MeshoptDecoder }, { OrbitControls }, { RoomEnvironment }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/libs/meshopt_decoder.module.js"),
        import("three/examples/jsm/controls/OrbitControls.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
      ]);
      if (cancelled) return;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setState("nogl");
        return;
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%", cursor: "grab", touchAction: "pan-y" });
      renderer.domElement.setAttribute("aria-hidden", "true");

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.3;

      const sun = new THREE.DirectionalLight(0xffffff, 2);
      sun.position.set(1, 5, 7);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 });
      sun.shadow.radius = 5;
      sun.shadow.bias = -0.0005;
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0xdfe8ff, 0.6);
      rim.position.set(-4, 3, -5);
      scene.add(rim);

      const floorMat = new THREE.ShadowMaterial({ opacity: 0.2 });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(floor);

      const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 60);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.enablePan = false;
      controls.minDistance = 2.2;
      controls.maxDistance = 9;
      controls.maxPolarAngle = Math.PI * 0.495; // stay above the floor
      controls.autoRotate = !reduced;
      controls.autoRotateSpeed = 0.6;

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      let gltf: Awaited<ReturnType<typeof loader.loadAsync>>;
      try {
        gltf = await loader.loadAsync(`${BASE}${src}`);
      } catch {
        renderer.dispose();
        envTex.dispose();
        pmrem.dispose();
        if (!cancelled) setState("error");
        return;
      }
      if (cancelled) {
        renderer.dispose();
        return;
      }
      gltf.scene.traverse((o) => {
        const m = o as import("three").Mesh;
        if (!m.isMesh) return;
        const mat = m.material as import("three").MeshStandardMaterial;
        const tyre = mat.name === "tyres";
        mat.side = THREE.DoubleSide;
        mat.color.set(tyre ? "#1c1f23" : "#d8dde3");
        mat.roughness = tyre ? 0.8 : 0.38;
        mat.metalness = 0.1;
        m.castShadow = true;
        m.receiveShadow = true;
      });
      scene.add(gltf.scene);

      const box = new THREE.Box3().setFromObject(gltf.scene);
      const centre = box.getCenter(new THREE.Vector3());
      const home = { target: new THREE.Vector3(centre.x, centre.y * 0.8, centre.z), az: ((view?.[0] ?? 34) * Math.PI) / 180, el: ((view?.[1] ?? 15) * Math.PI) / 180, dist: view?.[2] ?? 5.4 };
      const place = (az: number, el: number, dist: number) => {
        camera.position.set(
          home.target.x + dist * Math.cos(el) * Math.cos(az),
          home.target.y + dist * Math.sin(el),
          home.target.z + dist * Math.cos(el) * Math.sin(az),
        );
        controls.target.copy(home.target);
        controls.update();
      };
      place(home.az, home.el, home.dist);

      el.appendChild(renderer.domElement);
      const size = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(el);

      let visible = true;
      let raf = 0;
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        controls.update();
        renderer.render(scene, camera);
      };
      loop();
      const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
      io.observe(el);

      const stopSpin = () => (controls.autoRotate = false);
      controls.addEventListener("start", stopSpin);
      const grab = () => (renderer.domElement.style.cursor = "grabbing");
      const release = () => (renderer.domElement.style.cursor = "grab");
      renderer.domElement.addEventListener("pointerdown", grab);
      window.addEventListener("pointerup", release);

      api.current = {
        reset: () => {
          place(home.az, home.el, home.dist);
        },
        turn: (dAz, dEl) => {
          stopSpin();
          const off = camera.position.clone().sub(controls.target);
          const s = new THREE.Spherical().setFromVector3(off);
          s.theta += dAz;
          s.phi = Math.min(controls.maxPolarAngle, Math.max(0.05, s.phi - dEl));
          camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));
          controls.update();
        },
        zoom: (f) => {
          stopSpin();
          const off = camera.position.clone().sub(controls.target);
          const d = Math.min(controls.maxDistance, Math.max(controls.minDistance, off.length() * f));
          camera.position.copy(controls.target).add(off.setLength(d));
          controls.update();
        },
      };
      setState("ready");

      dispose = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        controls.removeEventListener("start", stopSpin);
        renderer.domElement.removeEventListener("pointerdown", grab);
        window.removeEventListener("pointerup", release);
        controls.dispose();
        gltf.scene.traverse((o) => {
          const m = o as import("three").Mesh;
          if (!m.isMesh) return;
          m.geometry.dispose();
          (m.material as import("three").Material).dispose();
        });
        floor.geometry.dispose();
        floorMat.dispose();
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        api.current = null;
      };
    })();

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [state === "loading" || state === "ready" ? "on" : "off"]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKey = (e: React.KeyboardEvent) => {
    const a = api.current;
    if (!a) return;
    const step = Math.PI / 12;
    const map: Record<string, () => void> = {
      ArrowLeft: () => a.turn(-step, 0),
      ArrowRight: () => a.turn(step, 0),
      ArrowUp: () => a.turn(0, step / 2),
      ArrowDown: () => a.turn(0, -step / 2),
      "+": () => a.zoom(0.85),
      "=": () => a.zoom(0.85),
      "-": () => a.zoom(1.18),
      Home: () => a.reset(),
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  };

  return (
    <figure className={cn("m-0", className)}>
      <div className="sheet relative overflow-hidden bg-[#e9edf1]">
        <div
          ref={host}
          role={state === "ready" ? "application" : undefined}
          tabIndex={state === "ready" ? 0 : -1}
          aria-label={state === "ready" ? `${alt}. Drag to rotate, scroll or pinch to zoom. Arrow keys rotate, plus and minus zoom, Home resets.` : undefined}
          onKeyDown={onKey}
          className="aspect-[16/10] w-full outline-none focus-visible:ring-2 focus-visible:ring-datum focus-visible:ring-inset"
        >
          {state !== "ready" && (
            <Picture src={poster} alt={alt} sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0 h-full w-full object-cover" />
          )}
        </div>
        {state === "poster" && (
          <button type="button" onClick={() => setState("loading")} className="btn btn-ink absolute bottom-4 left-4">
            Rotate the 3D model <span className="font-normal opacity-75">({size})</span>
          </button>
        )}
        {state === "loading" && <p className="t-label absolute bottom-4 left-4 rounded-full bg-sheet px-3 py-1.5 text-ink">Loading the model…</p>}
        {state === "ready" && (
          <button type="button" onClick={() => api.current?.reset()} className="t-label absolute bottom-3 right-3 rounded-full border border-rule bg-sheet/90 px-3 py-1.5 text-ink hover:bg-sheet">
            Reset view
          </button>
        )}
        {(state === "nogl" || state === "error") && (
          <p className="t-label absolute bottom-4 left-4 rounded-full bg-sheet px-3 py-1.5 text-ink">
            {state === "nogl" ? "This 3D view needs WebGL, which this browser has turned off." : "The model could not be loaded. Try again later."}
          </p>
        )}
      </div>
      {caption && <figcaption className="mt-2.5 text-[0.92rem] leading-snug text-graphite">{caption}</figcaption>}
    </figure>
  );
}
