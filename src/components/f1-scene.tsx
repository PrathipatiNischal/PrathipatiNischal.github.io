// The F1 aerodynamics project as a 3D carousel: the concept renders and CFX contours stand on a
// turntable in three.js, step round on their own, and turn by drag. Loaded only near the viewport.
import { useEffect, useRef, useState } from "react";

import { caseBySlug } from "@/data/cases";

const BASE = import.meta.env.BASE_URL;

type Panel = { src: string; alt: string; caption: string };

function panels(): Panel[] {
  const c = caseBySlug("f1-aero");
  if (!c) return [];
  const list: Panel[] = [];
  if (c.photo?.src && !c.photo.src.startsWith("http")) list.push({ src: c.photo.src, alt: c.photo.alt ?? "", caption: c.photo.caption ?? c.photo.alt ?? "" });
  for (const g of c.gallery ?? []) if (!g.src.includes("residuals")) list.push({ src: g.src, alt: g.alt, caption: g.caption ?? g.alt });
  return list.slice(0, 6);
}

type Props = { className?: string; onOpen?: () => void };

export function F1Scene({ className, onOpen }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const openRef = useRef(onOpen);
  openRef.current = onOpen;
  const [state, setState] = useState<"idle" | "ready" | "nogl">("idle");
  const [front, setFront] = useState(0);
  const items = useRef(panels()).current;

  useEffect(() => {
    const el = host.current;
    if (!el || items.length === 0) return;
    let dispose: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      const THREE = await import("three");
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
      el.appendChild(renderer.domElement);
      Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%", cursor: "grab", touchAction: "pan-y" });
      renderer.domElement.setAttribute("aria-hidden", "true");

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#888";

      const N = items.length;
      const step = (Math.PI * 2) / N;
      const W = 2.2; // panel width in scene units
      const R = W / (2 * Math.tan(step / 2)) + 0.35; // keep neighbours apart
      const ring = new THREE.Group();
      scene.add(ring);

      const loader = new THREE.TextureLoader();
      const frameMats: import("three").LineBasicMaterial[] = [];
      const faceMats: import("three").MeshBasicMaterial[] = [];
      const geoms: import("three").BufferGeometry[] = [];
      const texes: import("three").Texture[] = [];

      items.forEach((p, i) => {
        const g = new THREE.Group();
        const a = i * step;
        g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
        g.rotation.y = a;
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide });
        const plane = new THREE.PlaneGeometry(W, W * 0.6);
        const mesh = new THREE.Mesh(plane, mat);
        const edge = new THREE.LineBasicMaterial({ transparent: true });
        const frame = new THREE.LineSegments(new THREE.EdgesGeometry(plane), edge);
        frame.position.z = 0.002;
        g.add(mesh, frame);
        ring.add(g);
        faceMats.push(mat);
        frameMats.push(edge);
        geoms.push(plane);
        loader.load(`${BASE}${p.src}-800.webp`, (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = renderer.capabilities.getMaxAnisotropy();
          mat.map = t;
          mat.needsUpdate = true;
          const img = t.image as { width: number; height: number };
          const h = (W * img.height) / img.width;
          const next = new THREE.PlaneGeometry(W, Math.min(h, W * 0.9));
          mesh.geometry.dispose();
          mesh.geometry = next;
          frame.geometry.dispose();
          frame.geometry = new THREE.EdgesGeometry(next);
          geoms.push(next, frame.geometry);
          texes.push(t);
          renderer.render(scene, camera);
        });
      });

      // A dashed floor ring, in the drawing style.
      const floorPts = Array.from({ length: 161 }, (_, k) => {
        const t = (k / 160) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(t) * R, -W * 0.5, Math.sin(t) * R);
      });
      const floorMat = new THREE.LineDashedMaterial({ dashSize: 0.14, gapSize: 0.1, transparent: true, opacity: 0.6 });
      const floor = new THREE.Line(new THREE.BufferGeometry().setFromPoints(floorPts), floorMat);
      floor.computeLineDistances();
      scene.add(floor);

      const paint = () => {
        const ink = css("--ink");
        frameMats.forEach((m) => m.color.set(ink));
        floorMat.color.set(css("--datum"));
      };
      paint();

      const size = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / Math.max(1, h);
        // Fit the front panel plus its neighbours' edges.
        const need = (W * 1.35) / 2 / Math.tan((camera.fov * Math.PI) / 360) / Math.min(1, camera.aspect);
        camera.position.set(0, 0.55, R + need);
        camera.lookAt(0, -0.05, R * 0.35);
        camera.updateProjectionMatrix();
      };
      size();

      // Rotation: ease toward a target angle; step to the next panel every few seconds.
      let angle = 0;
      let target = 0;
      let drag: { x: number; t: number; moved: boolean } | null = null;
      let idleUntil = 0;
      const onDown = (e: PointerEvent) => {
        drag = { x: e.clientX, t: target, moved: false };
        renderer.domElement.setPointerCapture(e.pointerId);
        renderer.domElement.style.cursor = "grabbing";
      };
      const onMove = (e: PointerEvent) => {
        if (!drag) return;
        const dx = e.clientX - drag.x;
        if (Math.abs(dx) > 4) drag.moved = true;
        target = drag.t - dx * 0.006;
        if (reduced) {
          angle = target;
          frame();
        }
      };
      const onUp = () => {
        if (!drag) return;
        const clicked = !drag.moved;
        drag = null;
        renderer.domElement.style.cursor = "grab";
        target = Math.round(target / step) * step;
        idleUntil = performance.now() + 6000;
        if (clicked) openRef.current?.();
        if (reduced) {
          angle = target;
          frame();
        }
      };
      const el2 = renderer.domElement;
      el2.addEventListener("pointerdown", onDown);
      el2.addEventListener("pointermove", onMove);
      el2.addEventListener("pointerup", onUp);
      el2.addEventListener("pointercancel", onUp);
      const onEnter = () => (idleUntil = Infinity);
      const onLeave = () => (idleUntil = performance.now() + 2500);
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);

      let shown = -1;
      const frame = () => {
        ring.rotation.y = -angle;
        // Fade panels by how far round the back they are.
        const v = new THREE.Vector3();
        let best = 0;
        let bestZ = -Infinity;
        ring.children.forEach((g, i) => {
          g.getWorldPosition(v);
          const k = (v.z / R + 1) / 2; // 0 at the back, 1 at the front
          faceMats[i].opacity = 0.18 + 0.82 * k ** 1.6;
          frameMats[i].opacity = 0.15 + 0.6 * k;
          if (v.z > bestZ) {
            bestZ = v.z;
            best = i;
          }
        });
        if (best !== shown) {
          shown = best;
          setFront(best);
        }
        renderer.render(scene, camera);
      };

      let raf = 0;
      let visible = true;
      let last = performance.now();
      let nextStep = last + 3800;
      const tick = (t: number) => {
        const dt = Math.min(0.05, (t - last) / 1000);
        last = t;
        if (!drag && t > idleUntil && t > nextStep) {
          target += step;
          nextStep = t + 3800;
        }
        angle += (target - angle) * Math.min(1, dt * 4.5);
        frame();
        if (visible) raf = requestAnimationFrame(tick);
      };
      const run = () => {
        cancelAnimationFrame(raf);
        if (reduced) {
          frame();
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
        frame();
      });
      ro.observe(el);
      const mo = new MutationObserver(() => {
        paint();
        frame();
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      dispose = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        mo.disconnect();
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointerleave", onLeave);
        geoms.forEach((g) => g.dispose());
        texes.forEach((t) => t.dispose());
        [...faceMats, ...frameMats, floorMat].forEach((m) => m.dispose());
        floor.geometry.dispose();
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
  }, [items]);

  const p = items[front];
  return (
    <>
      <div ref={host} className={className} role="img" aria-label="F1 aerodynamics project: concept renders and CFD contours on a turning 3D carousel">
        {state === "nogl" && <p className="t-label grid h-full place-items-center p-6 text-center">This 3D view needs WebGL, which this browser has turned off.</p>}
      </div>
      {p && (
        <p className="mt-3 min-h-[2.8em] text-[0.88rem] leading-snug text-graphite" aria-live="polite">
          {p.caption}
        </p>
      )}
    </>
  );
}
