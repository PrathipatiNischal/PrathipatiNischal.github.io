// A spur-gear pair drawn live with three.js, in the site's drawing style: hairline edges,
// a translucent fill, dashed pitch circles and centre lines. Loaded only when it scrolls into view.
import { useEffect, useRef, useState } from "react";

type Props = { className?: string };

const Z1 = 18; // pinion teeth (illustrative)
const Z2 = 36; // gear teeth (illustrative)
const M = 0.16; // module in scene units

export function GearScene({ className }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "ready" | "nogl">("idle");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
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
      el.appendChild(renderer.domElement);
      renderer.domElement.style.display = "block";
      renderer.domElement.setAttribute("aria-hidden", "true");

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0, 11);

      const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#000";
      const mats = {
        fill: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
        edge: new THREE.LineBasicMaterial(),
        edge2: new THREE.LineBasicMaterial(),
        pitch: new THREE.LineDashedMaterial({ dashSize: 0.16, gapSize: 0.08 }),
        centre: new THREE.LineDashedMaterial({ dashSize: 0.5, gapSize: 0.1 }),
      };
      const paint = () => {
        mats.fill.color.set(css("--sheet"));
        mats.edge.color.set(css("--ink"));
        mats.edge2.color.set(css("--datum"));
        mats.pitch.color.set(css("--redline"));
        mats.centre.color.set(css("--datum"));
      };
      paint();

      // Gear outline: a simple straight-flank tooth (addendum m, dedendum 1.25 m), a bore and lightening holes.
      const gearShape = (z: number, holes: number) => {
        const rp = (M * z) / 2;
        const ra = rp + M;
        const rf = rp - 1.25 * M;
        const shape = new THREE.Shape();
        const step = (Math.PI * 2) / z;
        for (let i = 0; i < z; i++) {
          const a = i * step;
          const pts: [number, number][] = [
            [rf, a - step * 0.5],
            [rf, a - step * 0.27],
            [ra, a - step * 0.14],
            [ra, a + step * 0.14],
            [rf, a + step * 0.27],
          ];
          pts.forEach(([r, t], k) => {
            const x = r * Math.cos(t);
            const y = r * Math.sin(t);
            if (i === 0 && k === 0) shape.moveTo(x, y);
            else shape.lineTo(x, y);
          });
        }
        shape.closePath();
        const bore = new THREE.Path();
        bore.absarc(0, 0, rp * 0.18, 0, Math.PI * 2, true);
        shape.holes.push(bore);
        for (let h = 0; h < holes; h++) {
          const t = (h / holes) * Math.PI * 2;
          const hole = new THREE.Path();
          hole.absarc(Math.cos(t) * rp * 0.52, Math.sin(t) * rp * 0.52, rp * 0.16, 0, Math.PI * 2, true);
          shape.holes.push(hole);
        }
        return { shape, rp };
      };

      const circle = (r: number, mat: import("three").LineDashedMaterial) => {
        const pts = Array.from({ length: 129 }, (_, i) => {
          const t = (i / 128) * Math.PI * 2;
          return new THREE.Vector3(Math.cos(t) * r, Math.sin(t) * r, 0.36);
        });
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
        line.computeLineDistances();
        return line;
      };

      const makeGear = (z: number, holes: number, edgeMat: import("three").LineBasicMaterial) => {
        const { shape, rp } = gearShape(z, holes);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: false, curveSegments: 24 });
        geo.translate(0, 0, -0.35);
        const g = new THREE.Group();
        g.add(new THREE.Mesh(geo, mats.fill));
        g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), edgeMat));
        g.add(circle(rp, mats.pitch));
        return { g, rp };
      };

      const pinion = makeGear(Z1, 0, mats.edge2);
      const gear = makeGear(Z2, 5, mats.edge);
      const a = pinion.rp + gear.rp; // centre distance
      const rig = new THREE.Group();
      pinion.g.position.x = -a / 2 - (gear.rp - pinion.rp) / 2;
      gear.g.position.x = pinion.g.position.x + a;
      rig.add(pinion.g, gear.g);

      const centre = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(pinion.g.position.x - pinion.rp - 0.6, 0, 0.4),
          new THREE.Vector3(gear.g.position.x + gear.rp + 0.6, 0, 0.4),
        ]),
        mats.centre,
      );
      centre.computeLineDistances();
      rig.add(centre);
      // Half a tooth of phase so the teeth mesh rather than clash.
      gear.g.rotation.z = Math.PI / Z2;

      const tilt = new THREE.Group();
      tilt.add(rig);
      tilt.rotation.set(-0.55, 0.35, 0.05);
      scene.add(tilt);

      const size = () => {
        const w = el.clientWidth;
        const h = el.clientHeight;
        renderer.setSize(w, h, false);
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        camera.aspect = w / Math.max(1, h);
        // Fit the pair's width in view.
        const span = (pinion.rp + gear.rp) * 2 + 1.2;
        const dist = span / 2 / Math.tan((camera.fov * Math.PI) / 360) / Math.max(0.6, camera.aspect);
        camera.position.z = Math.max(6, dist * 1.08);
        camera.updateProjectionMatrix();
      };
      size();

      // Drag to turn the pair; it eases back to the drawing angle.
      let drag: { x: number; y: number; rx: number; ry: number } | null = null;
      const onDown = (e: PointerEvent) => {
        drag = { x: e.clientX, y: e.clientY, rx: tilt.rotation.x, ry: tilt.rotation.y };
        renderer.domElement.setPointerCapture(e.pointerId);
      };
      const onMove = (e: PointerEvent) => {
        if (!drag) return;
        tilt.rotation.y = drag.ry + (e.clientX - drag.x) * 0.008;
        tilt.rotation.x = Math.max(-1.3, Math.min(0.4, drag.rx + (e.clientY - drag.y) * 0.008));
        if (reduced) renderer.render(scene, camera);
      };
      const onUp = () => (drag = null);
      renderer.domElement.addEventListener("pointerdown", onDown);
      renderer.domElement.addEventListener("pointermove", onMove);
      renderer.domElement.addEventListener("pointerup", onUp);
      renderer.domElement.addEventListener("pointercancel", onUp);
      renderer.domElement.style.touchAction = "pan-y";
      renderer.domElement.style.cursor = "grab";

      let raf = 0;
      let visible = true;
      let last = performance.now();
      let angle = 0;
      const tick = (t: number) => {
        const dt = Math.min(0.05, (t - last) / 1000);
        last = t;
        angle += dt * 0.5;
        pinion.g.rotation.z = angle;
        gear.g.rotation.z = Math.PI / Z2 - angle * (Z1 / Z2);
        if (!drag) {
          tilt.rotation.x += (-0.55 - tilt.rotation.x) * 0.02;
          tilt.rotation.y += (0.35 + Math.sin(t / 4000) * 0.12 - tilt.rotation.y) * 0.02;
        }
        renderer.render(scene, camera);
        if (visible) raf = requestAnimationFrame(tick);
      };
      const run = () => {
        cancelAnimationFrame(raf);
        if (reduced) {
          renderer.render(scene, camera);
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
        renderer.render(scene, camera);
      });
      ro.observe(el);
      const mo = new MutationObserver(() => {
        paint();
        renderer.render(scene, camera);
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      dispose = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        mo.disconnect();
        scene.traverse((o) => {
          const m = o as import("three").Mesh;
          m.geometry?.dispose?.();
        });
        Object.values(mats).forEach((m) => m.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    };

    // Wait until the widget is near the viewport before loading three.js.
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
    <div ref={host} className={className} role="img" aria-label="A spur-gear pair turning, drawn in three dimensions">
      {state === "nogl" && <p className="t-label grid h-full place-items-center p-6 text-center">This 3D drawing needs WebGL, which this browser has turned off.</p>}
    </div>
  );
}
