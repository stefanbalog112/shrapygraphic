/* ============================================================
   animations.js — GSAP ScrollTrigger reveals, text splitting,
   parallax, tilt, timeline progress.
   Runs after libs (deferred order). Falls back to IntersectionObserver
   for [data-reveal*] if GSAP is missing.
   ============================================================ */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined";

  /* ----------------------------------------------------------
     Text utilities — lightweight SplitText alternative
     ---------------------------------------------------------- */
  // Wrap each WORD in .word > span (for word-reveal headings)
  function splitWords(el) {
    if (el.dataset.split === "done") return;
    const text = el.textContent;
    el.dataset.split = "done";
    el.innerHTML = "";
    text.split(/(\s+)/).forEach((chunk) => {
      if (chunk.trim() === "") { el.appendChild(document.createTextNode(chunk)); return; }
      const w = document.createElement("span");
      w.className = "word";
      const inner = document.createElement("span");
      inner.textContent = chunk;
      w.appendChild(inner);
      el.appendChild(w);
    });
  }
  // Preserve inner markup (.accent) by splitting per text node child
  function splitWordsDeep(host) {
    if (host.dataset.split === "done") return;
    host.dataset.split = "done";
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3 && child.textContent.trim()) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((chunk) => {
            if (chunk.trim() === "") { frag.appendChild(document.createTextNode(chunk)); return; }
            const w = document.createElement("span");
            w.className = "word";
            const inner = document.createElement("span");
            inner.textContent = chunk;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          child.classList?.add("word-host");
          walk(child);
        }
      });
    };
    walk(host);
  }

  /* ----------------------------------------------------------
     Hero — letter-by-letter line reveal (called by main.js after loader)
     ---------------------------------------------------------- */
  function revealHero() {
    const spans = document.querySelectorAll(".hero__title [data-split]");
    if (!hasGSAP || reduce) {
      spans.forEach((s) => (s.style.transform = "translateY(0)"));
      heroSecondary();
      return;
    }
    // set initial
    gsap.set(spans, { yPercent: 110 });
    gsap.to(spans, {
      yPercent: 0,
      duration: 1.1,
      ease: "power4.out",
      stagger: 0.08,
      onComplete: heroSecondary,
    });
    // eyebrow + meta
    gsap.fromTo(".hero__eyebrow", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, delay: 0.2, ease: "power3.out" });
  }
  function heroSecondary() {
    if (!hasGSAP || reduce) {
      document.querySelectorAll(".hero__meta, .hero__scroll, .hero__marquee").forEach((e) => (e.style.opacity = 1));
      return;
    }
    gsap.fromTo(".hero__meta", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "power3.out" });
    gsap.fromTo([".hero__scroll", ".hero__marquee"], { opacity: 0 }, { opacity: 1, duration: 1, delay: 0.3 });
  }
  window.SharpyHero = { reveal: revealHero };

  /* ----------------------------------------------------------
     Fallback (no GSAP): IntersectionObserver reveals
     ---------------------------------------------------------- */
  function fallbackReveals() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { threshold: 0.18 });
    document.querySelectorAll("[data-reveal], [data-reveal-words], [data-reveal-stagger], .reveal-line").forEach((el) => {
      if (el.matches("[data-reveal-words]")) splitWordsDeep(el);
      io.observe(el);
    });
  }

  /* ----------------------------------------------------------
     GSAP ScrollTrigger reveals
     ---------------------------------------------------------- */
  function gsapReveals() {
    // Simple fade/slide
    gsap.utils.toArray("[data-reveal]").forEach((el) => {
      ScrollTrigger.create({
        trigger: el, start: "top 86%", once: true,
        onEnter: () => el.classList.add("is-in"),
      });
    });

    // Reveal-line (eyebrows, etc.) — but not hero ones (handled separately)
    gsap.utils.toArray(".reveal-line").forEach((el) => {
      if (el.closest(".hero")) return;
      ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => el.classList.add("is-in") });
    });

    // Word-by-word headings
    gsap.utils.toArray("[data-reveal-words]").forEach((host) => {
      splitWordsDeep(host);
      const inners = host.querySelectorAll(".word > span");
      gsap.set(inners, { yPercent: 110 });
      ScrollTrigger.create({
        trigger: host, start: "top 84%", once: true,
        onEnter: () => gsap.to(inners, { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.04 }),
      });
    });

    // Staggered groups — collect by parent
    const staggerParents = new Set();
    gsap.utils.toArray("[data-reveal-stagger]").forEach((el) => staggerParents.add(el.parentElement));
    staggerParents.forEach((parent) => {
      const items = parent.querySelectorAll("[data-reveal-stagger]");
      ScrollTrigger.create({
        trigger: parent, start: "top 80%", once: true,
        onEnter: () => gsap.to(items, {
          opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out", stagger: 0.08,
          onStart: () => items.forEach((i) => i.classList.add("is-in")),
        }),
      });
    });
  }

  /* ----------------------------------------------------------
     Parallax — [data-parallax="0.x"]
     ---------------------------------------------------------- */
  function parallax() {
    if (!hasGSAP || reduce) return;
    gsap.utils.toArray("[data-parallax]").forEach((el) => {
      const depth = parseFloat(el.getAttribute("data-parallax")) || 0.1;
      gsap.fromTo(el, { yPercent: -depth * 50 }, {
        yPercent: depth * 50, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    // Section subtle parallax on titles
    gsap.utils.toArray("section[data-section] .section__title").forEach((t) => {
      gsap.fromTo(t, { y: 30 }, {
        y: -30, ease: "none",
        scrollTrigger: { trigger: t, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
  }

  /* ----------------------------------------------------------
     Process timeline progress line
     ---------------------------------------------------------- */
  function timeline() {
    const bar = document.getElementById("timelineProgress");
    if (!bar || !hasGSAP || reduce) { if (bar) bar.style.width = "100%"; return; }
    gsap.fromTo(bar, { width: "0%" }, {
      width: "100%", ease: "none",
      scrollTrigger: { trigger: ".timeline", start: "top 70%", end: "bottom 70%", scrub: true },
    });
  }

  /* ----------------------------------------------------------
     Card tilt — [data-tilt] (pointer-based, no lib)
     ---------------------------------------------------------- */
  function tilt() {
    if (reduce) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const strength = 8;
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${px * strength}deg) rotateX(${-py * strength}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ----------------------------------------------------------
     Init
     ---------------------------------------------------------- */
  function init() {
    if (hasGSAP) {
      gsapReveals();
      parallax();
      timeline();
    } else {
      fallbackReveals();
    }
    tilt();
  }

  // Expose so main.js can run after the loader hands off
  window.SharpyAnim = { init };
})();
