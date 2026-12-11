import { useEffect, useRef } from "react";

// Live potential flow past a circular cylinder.
// Velocity field (uniform stream U plus a doublet), relative to the cylinder centre:
//   u = U [1 - R² (x² - y²) / r⁴],   v = -U · 2R² x y / r⁴
// Particles are advected through the field; segments faster than 1.6 U are drawn in redline.
// The cylinder can be dragged with a pointer or moved with the arrow keys.

type P = { x: number; y: number; age: number };

export function FlowField({ className }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const body = bodyRef.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let R = 60;
    const c = { x: 0, y: 0 };
    let placed = false;
    const U = 1;
    let particles: P[] = [];
    let ink = "rgba(19,35,58,0.55)";
    let red = "#c4302a";
    let raf = 0;
    let running = true;
    let visible = true;
    let frame = 0;

    const readColours = () => {
      const cs = getComputedStyle(document.documentElement);
      ink = cs.getPropertyValue("--flow-line").trim() || ink;
      red = cs.getPropertyValue("--redline").trim() || red;
    };

    // The pointer stirs the flow: a smoothed point vortex whose strength follows the pointer's speed and decays.
    const stir = { x: -1e4, y: -1e4, G: 0 };
    const RC2 = 34 * 34;
    const vel = (px: number, py: number) => {
      const x = px - c.x;
      const y = py - c.y;
      const r2 = x * x + y * y;
      if (r2 < R * R) return { u: 0, v: 0, inside: true };
      const r4 = r2 * r2;
      const k = R * R;
      let u = U * (1 - (k * (x * x - y * y)) / r4);
      let v = -U * ((2 * k * x * y) / r4);
      if (Math.abs(stir.G) > 0.5) {
        const sx = px - stir.x;
        const sy = py - stir.y;
        const q = stir.G / (2 * Math.PI * (sx * sx + sy * sy + RC2));
        u += -q * sy;
        v += q * sx;
      }
      return { u, v, inside: false };
    };

    const placeBody = () => {
      body.style.width = body.style.height = `${2 * R}px`;
      body.style.transform = `translate(${c.x - R}px, ${c.y - R}px)`;
    };

    const spawn = (anywhere = false): P => ({
      x: anywhere ? Math.random() * W : -Math.random() * 40,
      y: Math.random() * H,
      age: 0,
    });

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const oldW = W;
      const oldH = H;
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.max(34, Math.min(W, H) * 0.13);
      if (!placed) {
        c.x = W * (W > 1000 ? 0.75 : 0.56);
        c.y = H * (W > 1000 ? 0.36 : 0.5);
        placed = true;
      } else if (oldW && oldH) {
        c.x = (c.x / oldW) * W;
        c.y = (c.y / oldH) * H;
      }
      placeBody();
      const n = Math.round(Math.min(900, (W * H) / 1100));
      particles = Array.from({ length: n }, () => spawn(true));
      if (reduce) drawStatic();
    };

    const step = (p: P, h: number) => {
      // Midpoint (RK2) integration keeps particles from cutting into the cylinder.
      const a = vel(p.x, p.y);
      const mx = p.x + a.u * h * 0.5;
      const my = p.y + a.v * h * 0.5;
      const b = vel(mx, my);
      return { nx: p.x + b.u * h, ny: p.y + b.v * h, speed: Math.hypot(b.u, b.v), inside: a.inside || b.inside };
    };

    const tick = () => {
      if (!running) return;
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      if (frame++ % 30 === 0) readColours();
      stir.G *= 0.94;

      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.075)";
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
      ctx.lineWidth = 1.1;
      ctx.lineCap = "round";

      const h = Math.max(1.4, W / 520);
      const slow = new Path2D();
      const fast = new Path2D();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const { nx, ny, speed, inside } = step(p, h);
        if (inside || nx > W + 10 || ny < -20 || ny > H + 20 || p.age > 900) {
          particles[i] = spawn();
          continue;
        }
        const path = speed > 1.6 * U ? fast : slow;
        path.moveTo(p.x, p.y);
        path.lineTo(nx, ny);
        p.x = nx;
        p.y = ny;
        p.age++;
      }
      ctx.strokeStyle = ink;
      ctx.stroke(slow);
      ctx.strokeStyle = red;
      ctx.lineWidth = 1.5;
      ctx.stroke(fast);
    };

    const drawStatic = () => {
      readColours();
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      const lines = 28;
      for (let i = 0; i <= lines; i++) {
        let x = 0;
        let y = (i / lines) * H;
        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < 1600 && x < W; s++) {
          const { nx, ny, speed, inside } = step({ x, y, age: 0 }, 2);
          if (inside) break;
          ctx.strokeStyle = speed > 1.6 ? red : ink;
          ctx.lineTo(nx, ny);
          x = nx;
          y = ny;
        }
        ctx.strokeStyle = ink;
        ctx.stroke();
      }
    };

    // Dragging and keyboard control.
    let dragging = false;
    let off = { x: 0, y: 0 };
    const local = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const clamp = () => {
      c.x = Math.min(W - R * 0.4, Math.max(R * 0.4, c.x));
      c.y = Math.min(H - R * 0.4, Math.max(R * 0.4, c.y));
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      if (Math.hypot(p.x - c.x, p.y - c.y) > R * 1.15) return;
      dragging = true;
      off = { x: c.x - p.x, y: c.y - p.y };
      body.setPointerCapture?.(e.pointerId);
      wrap.dataset.dragging = "true";
      e.preventDefault();
    };
    let lastP: { x: number; y: number; t: number } | null = null;
    const onHover = (e: PointerEvent) => {
      if (dragging || reduce) return;
      const p = local(e);
      const t = performance.now();
      if (lastP && p.x >= 0 && p.y >= 0 && p.x <= W && p.y <= H) {
        const dt = Math.max(8, t - lastP.t);
        const vx = (p.x - lastP.x) / dt;
        const vy = (p.y - lastP.y) / dt;
        const speed = Math.hypot(vx, vy);
        // Spin direction follows the sweep, so moving the pointer drags the streamlines with it.
        const dir = Math.sign(vx - vy) || 1;
        stir.G = Math.max(-260, Math.min(260, stir.G * 0.6 + dir * speed * 160));
        stir.x = p.x;
        stir.y = p.y;
      }
      lastP = { ...p, t };
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const p = local(e);
      c.x = p.x + off.x;
      c.y = p.y + off.y;
      clamp();
      placeBody();
      if (reduce) drawStatic();
    };
    const onUp = () => {
      dragging = false;
      delete wrap.dataset.dragging;
    };
    const onKey = (e: KeyboardEvent) => {
      const d = e.shiftKey ? 30 : 10;
      if (e.key === "ArrowLeft") c.x -= d;
      else if (e.key === "ArrowRight") c.x += d;
      else if (e.key === "ArrowUp") c.y -= d;
      else if (e.key === "ArrowDown") c.y += d;
      else return;
      e.preventDefault();
      clamp();
      placeBody();
      if (reduce) drawStatic();
    };

    body.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointermove", onHover);
    window.addEventListener("pointerup", onUp);
    body.addEventListener("keydown", onKey);

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);
    const onVis = () => (visible = document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);

    const themeObs = new MutationObserver(() => {
      readColours();
      if (reduce) drawStatic();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    if (!reduce) raf = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      body.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointermove", onHover);
      window.removeEventListener("pointerup", onUp);
      body.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={wrapRef} className={className} style={{ overflow: "hidden", touchAction: "pan-y" }}>
      <canvas ref={canvasRef} className="absolute inset-0" aria-hidden="true" />
      <div
        ref={bodyRef}
        role="button"
        tabIndex={0}
        aria-roledescription="movable cylinder"
        aria-label="Cylinder in the flow. Drag it, or use the arrow keys, to move it and watch the flow re-route."
        className="group absolute left-0 top-0 cursor-grab touch-none rounded-full outline-offset-4 active:cursor-grabbing"
      >
        <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible" aria-hidden="true">
          <defs>
            <pattern id="cyl-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="7" height="7" fill="var(--sheet)" />
              <path d="M0 0 V7" stroke="var(--rule-strong)" strokeWidth="1.6" />
            </pattern>
          </defs>
          <circle cx="50" cy="50" r="49" fill="url(#cyl-hatch)" stroke="var(--ink)" strokeWidth="2" />
          <path d="M-14 50 H114 M50 -14 V114" stroke="var(--datum)" strokeWidth="0.9" strokeDasharray="10 3 2 3" fill="none" />
          <circle cx="50" cy="50" r="49" fill="none" stroke="var(--redline)" strokeWidth="2.5" className="opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
        </svg>
      </div>
    </div>
  );
}
