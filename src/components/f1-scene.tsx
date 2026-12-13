// The F1 concept's 3D model on a turntable, in three.js. It turns slowly on its own, pauses on
// hover, turns by drag, and a click opens the case study. Loaded only near the viewport.
import { useEffect, useRef, useState } from "react";

import { Picture } from "@/components/picture";
import { applyF1Livery } from "@/lib/f1-livery";

const BASE = import.meta.env.BASE_URL;
const MODEL = "models/f1-concept.glb";
const POSTER = "media/f1-aero/model-livery";

type Props = { className?: string; onOpen?: () => void };

export function F1Scene({ className, onOpen }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  const [state, setState] = useState<"idle" | "ready" | "nogl">("idle");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      const [THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }, { HorizontalBlurShader }, { VerticalBlurShader }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/libs/meshopt_decoder.module.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        import("three/examples/jsm/shaders/HorizontalBlurShader.js"),
        import("three/examples/jsm/shaders/VerticalBlurShader.js"),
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
      scene.environmentIntensity = 0.42;
      const sun = new THREE.DirectionalLight(0xffffff, 1.9);
      sun.position.set(1, 5, 7);
      sun.castShadow = true;
      const big = Math.min(window.innerWidth, window.innerHeight) > 700;
      sun.shadow.mapSize.set(big ? 4096 : 2048, big ? 4096 : 2048);
      sun.shadow.normalBias = 0.012;
      Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 });
      sun.shadow.radius = 5;
      sun.shadow.bias = -0.0005;
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0xdfe8ff, 0.6);
      rim.position.set(-4, 3, -5);
      scene.add(rim);
      const fill = new THREE.DirectionalLight(0xfff4e8, 0.45);
      fill.position.set(-5, 2.5, 4);
      scene.add(fill);

      const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888";

      // Floor: a soft contact shadow and a dashed datum ring, in the drawing style.
      const shadowMat = new THREE.ShadowMaterial({ opacity: 0.22, visible: false });
      const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), shadowMat);
      shadowFloor.rotation.x = -Math.PI / 2;
      shadowFloor.receiveShadow = true;
      scene.add(shadowFloor);
      const R = 2.3;
      const ringPts = Array.from({ length: 161 }, (_, k) => {
        const t = (k / 160) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(t) * R, 0.002, Math.sin(t) * R);
      });
      const contactMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.62, depthWrite: false });
      const ringMat = new THREE.LineDashedMaterial({ dashSize: 0.16, gapSize: 0.11, transparent: true, opacity: 0.65 });
      const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), ringMat);
      ring.computeLineDistances();
      scene.add(ring);

      const turntable = new THREE.Group();
      scene.add(turntable);
      const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 60);

      const paint = () => {
        ringMat.color.set(css("--datum"));
        const dark = document.documentElement.dataset.theme === "blueprint";
        contactMat.opacity = dark ? 0.9 : 0.62;
      };
      paint();

      const size = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Keep the whole ring in view: wider cards sit closer, tall narrow ones step back.
        const fitW = (R * 1.04) / Math.tan((camera.fov * Math.PI) / 360) / camera.aspect;
        const fitH = 1.6 / Math.tan((camera.fov * Math.PI) / 360);
        const d = Math.max(fitW, fitH);
        const el2 = (21 * Math.PI) / 180;
        camera.position.set(0, d * Math.sin(el2) + 0.2, d * Math.cos(el2));
        camera.lookAt(0, 0.25, 0);
        camera.updateProjectionMatrix();
      };

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      let gltf: Awaited<ReturnType<typeof loader.loadAsync>>;
      try {
        gltf = await loader.loadAsync(`${BASE}${MODEL}`);
      } catch {
        renderer.dispose();
        envTex.dispose();
        pmrem.dispose();
        if (!cancelled) setState("nogl");
        return;
      }
      if (cancelled) {
        renderer.dispose();
        return;
      }
      applyF1Livery(THREE, gltf.scene);

      // Contact shadow: render the car's depth from below once, blur it, and lay it on the floor
      // under the turntable so it turns with the car.
      const PW = 5.6, PH = 5.6, CH = 0.7;
      const rt = new THREE.WebGLRenderTarget(512, 512);
      rt.texture.generateMipmaps = false;
      const rtBlur = new THREE.WebGLRenderTarget(512, 512);
      rtBlur.texture.generateMipmaps = false;
      const planeGeo = new THREE.PlaneGeometry(PW, PH).rotateX(Math.PI / 2);
      contactMat.map = rt.texture;
      const contact = new THREE.Mesh(planeGeo, contactMat);
      contact.renderOrder = 1;
      contact.scale.y = -1;
      contact.position.y = 0.002;
      const shadowCam = new THREE.OrthographicCamera(-PW / 2, PW / 2, PH / 2, -PH / 2, 0, CH);
      shadowCam.rotation.x = Math.PI / 2;
      const depthMat = new THREE.MeshDepthMaterial();
      depthMat.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace(
          "gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );",
          "gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * 1.4 );",
        );
      };
      depthMat.depthTest = false;
      depthMat.depthWrite = false;
      const hBlur = new THREE.ShaderMaterial(HorizontalBlurShader);
      const vBlur = new THREE.ShaderMaterial(VerticalBlurShader);
      hBlur.depthTest = vBlur.depthTest = false;
      const blurPlane = new THREE.Mesh(planeGeo);
      const blur = (amount: number) => {
        blurPlane.material = hBlur;
        hBlur.uniforms.tDiffuse.value = rt.texture;
        hBlur.uniforms.h.value = amount / 256;
        renderer.setRenderTarget(rtBlur);
        renderer.render(blurPlane, shadowCam);
        blurPlane.material = vBlur;
        vBlur.uniforms.tDiffuse.value = rtBlur.texture;
        vBlur.uniforms.v.value = amount / 256;
        renderer.setRenderTarget(rt);
        renderer.render(blurPlane, shadowCam);
      };
      {
        const solo = new THREE.Scene();
        solo.add(gltf.scene);
        solo.overrideMaterial = depthMat;
        renderer.setRenderTarget(rt);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.render(solo, shadowCam);
        blur(2.2);
        blur(0.9);
        renderer.setRenderTarget(null);
        solo.remove(gltf.scene);
        depthMat.dispose();
        hBlur.dispose();
        vBlur.dispose();
        rtBlur.dispose();
      }
      turntable.add(contact);
      turntable.add(gltf.scene);
      el.appendChild(renderer.domElement);
      size();

      // Rotation: a slow turn that pauses on hover; drag to turn by hand; a click opens the case.
      let angle = 0.6;
      let drag: { x: number; a: number; moved: boolean } | null = null;
      let hover = false;
      let resumeAt = 0;
      const onDown = (e: PointerEvent) => {
        drag = { x: e.clientX, a: angle, moved: false };
        renderer.domElement.setPointerCapture(e.pointerId);
        renderer.domElement.style.cursor = "grabbing";
      };
      const onMove = (e: PointerEvent) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 4) drag.moved = true;
        angle = drag.a + dx * 0.008;
        if (reduced) draw();
      };
      const onUp = () => {
        if (!drag) return;
        const clicked = !drag.moved;
        drag = null;
        renderer.domElement.style.cursor = "grab";
        resumeAt = performance.now() + 4000;
        if (clicked) openRef.current?.();
      };
      const c2 = renderer.domElement;
      c2.addEventListener("pointerdown", onDown);
      c2.addEventListener("pointermove", onMove);
      c2.addEventListener("pointerup", onUp);
      c2.addEventListener("pointercancel", onUp);
      const onEnter = () => (hover = true);
      const onLeave = () => {
        hover = false;
        resumeAt = performance.now() + 1200;
      };
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);

      const draw = () => {
        turntable.rotation.y = angle;
        renderer.render(scene, camera);
      };

      let raf = 0;
      let visible = true;
      let last = performance.now();
      let slow = 0;
      const tick = (t: number) => {
        const dt = Math.min(0.05, (t - last) / 1000);
        last = t;
        if (!drag && !hover && t > resumeAt) angle += dt * 0.32;
        // On slow devices step the resolution down once rather than drop frames.
        slow = slow * 0.95 + (dt > 0.034 ? 0.05 : 0);
        if (slow > 0.6 && renderer.getPixelRatio() > 1.25) {
          renderer.setPixelRatio(1.25);
          size();
          slow = 0;
        }
        draw();
        if (visible) raf = requestAnimationFrame(tick);
      };
      const run = () => {
        cancelAnimationFrame(raf);
        if (reduced) {
          draw();
          return;
        }
        last = performance.now();
        raf = requestAnimationFrame(tick);
      };
      run();
      setState("ready");

      const io = new IntersectionObserver(([en]) => {
        visible = en.isIntersecting && !document.hidden;
        if (visible) run();
        else cancelAnimationFrame(raf);
      });
      io.observe(el);
      const ro = new ResizeObserver(() => {
        size();
        draw();
      });
      ro.observe(el);
      const mo = new MutationObserver(() => {
        paint();
        draw();
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      dispose = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        mo.disconnect();
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
        gltf.scene.traverse((o) => {
          const m = o as import("three").Mesh;
          if (!m.isMesh) return;
          m.geometry.dispose();
          (m.material as import("three").Material).dispose();
        });
        shadowFloor.geometry.dispose();
        shadowMat.dispose();
        contactMat.map?.dispose();
        contactMat.dispose();
        ring.geometry.dispose();
        ringMat.dispose();
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    const gate = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting) {
          gate.disconnect();
          start();
        }
      },
      { rootMargin: "200px" },
    );
    gate.observe(el);
    return () => {
      cancelled = true;
      gate.disconnect();
      dispose?.();
    };
  }, []);

  return (
    <>
      <div ref={host} className={className} role="img" aria-label="3D model of the 2022-regulation F1 concept in a navy and white livery, turning on a turntable">
        {state === "nogl" && (
          <Picture src={POSTER} alt="Render of the 2022-regulation F1 concept from its 3D model" sizes="30rem" className="absolute inset-0 h-full w-full object-cover" />
        )}
      </div>
      <p className="mt-3 text-[0.88rem] leading-snug text-graphite">My 2022-regulation concept, from its 3D model. Drag to turn it.</p>
    </>
  );
}
