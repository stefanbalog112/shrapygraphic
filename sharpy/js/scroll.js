/* ============================================================
   scroll.js — Lenis smooth scroll, progress bar, nav state,
   ScrollTrigger bridge, glow + parallax follow.
   Exposes window.SharpyScroll (the Lenis instance).
   ============================================================ */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  // ---- Lenis smooth scroll ----
  let lenis = null;
  if (typeof Lenis !== "undefined" && !reduce) {
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    // Drive Lenis from GSAP ticker for perfectly synced ScrollTrigger
    if (hasGSAP) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  window.SharpyScroll = lenis;

  // ---- Anchor links → Lenis scrollTo ----
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -10, duration: 1.2 });
      else target.scrollIntoView({ behavior: "smooth" });
      // close mobile menu if open
      document.getElementById("menu")?.classList.remove("is-open");
      document.getElementById("burger")?.classList.remove("is-open");
    });
  });

  // ---- Scroll progress bar + nav state (rAF throttled) ----
  const progressBar = document.getElementById("progressBar");
  const nav = document.getElementById("nav");
  const glow = document.getElementById("bgGlow");
  let ticking = false;

  function onScroll() {
    const st = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? st / docH : 0;

    if (progressBar) progressBar.style.transform = `scaleX(${pct})`;
    if (nav) nav.classList.toggle("is-scrolled", st > 40);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  // ---- Background glow follows cursor ----
  if (glow) {
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
    let tx = gx, ty = gy;
    window.addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function glowLoop() {
      gx += (tx - gx) * 0.06;
      gy += (ty - gy) * 0.06;
      glow.style.left = gx + "px";
      glow.style.top = gy + "px";
      requestAnimationFrame(glowLoop);
    })();
  }

  // ---- Service card spotlight (CSS var follows mouse inside card) ----
  document.querySelectorAll(".service").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // Refresh ScrollTrigger once images/fonts settle
  window.addEventListener("load", () => { if (hasGSAP) ScrollTrigger.refresh(); });
})();
