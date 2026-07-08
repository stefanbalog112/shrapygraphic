/* ============================================================
   particles.js — mouse-reactive glowing particles + lines
   Lightweight 2D canvas layer (sits above the 3D layer).
   ============================================================ */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  const canvas = document.getElementById("particleCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });

  let W, H, DPR;
  const mouse = { x: -9999, y: -9999 };
  let particles = [];

  // Scale particle count to viewport for performance
  function particleCount() {
    const area = window.innerWidth * window.innerHeight;
    return Math.min(90, Math.max(28, Math.round(area / 26000)));
  }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = window.innerWidth * DPR;
    H = canvas.height = window.innerHeight * DPR;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
  }

  function init() {
    resize();
    particles = [];
    const n = particleCount();
    for (let i = 0; i < n; i++) {
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.25 * DPR,
        vy: (Math.random() - 0.5) * 0.25 * DPR,
        r: (Math.random() * 1.6 + 0.6) * DPR,
      });
    }
  }

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX * DPR;
    mouse.y = e.clientY * DPR;
  }, { passive: true });
  window.addEventListener("mouseout", () => { mouse.x = -9999; mouse.y = -9999; });

  const LINK_DIST = 130;
  const MOUSE_DIST = 200;

  function frame() {
    ctx.clearRect(0, 0, W, H);
    const linkD = LINK_DIST * DPR;
    const mouseD = MOUSE_DIST * DPR;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Drift
      p.x += p.vx; p.y += p.vy;

      // Mouse repulsion / attraction (gentle pull toward cursor)
      const mdx = mouse.x - p.x;
      const mdy = mouse.y - p.y;
      const md = Math.hypot(mdx, mdy);
      if (md < mouseD) {
        const force = (1 - md / mouseD) * 0.6;
        p.x += (mdx / (md || 1)) * force;
        p.y += (mdy / (md || 1)) * force;
      }

      // Wrap edges
      if (p.x < 0) p.x = W; else if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; else if (p.y > H) p.y = 0;

      // Draw particle (glow near cursor)
      const near = md < mouseD;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = near ? "rgba(254,127,45,0.9)" : "rgba(234,236,240,0.45)";
      ctx.fill();

      // Link lines to neighbours
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const d = Math.hypot(dx, dy);
        if (d < linkD) {
          const a = (1 - d / linkD) * 0.18;
          ctx.strokeStyle = `rgba(35,61,77,${a + 0.05})`;
          ctx.lineWidth = DPR * 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      // Link to cursor
      if (near) {
        const a = (1 - md / mouseD) * 0.4;
        ctx.strokeStyle = `rgba(254,127,45,${a})`;
        ctx.lineWidth = DPR * 0.7;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
    requestAnimationFrame(frame);
  }

  let resizeTO;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTO);
    resizeTO = setTimeout(init, 200);
  });

  init();
  frame();
})();
