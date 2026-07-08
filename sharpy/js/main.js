/* ============================================================
   main.js — app orchestration & interactive components.
   Runs last (deferred). Boots the loader, then inits animations.
   ============================================================ */
(() => {
  "use strict";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  document.documentElement.classList.add("app-loading");

  /* ----------------------------------------------------------
     1) LOADING SCREEN — simulated progress, then cinematic reveal
     ---------------------------------------------------------- */
  function bootLoader() {
    const loader = $("#loader");
    const fill = $("#loaderFill");
    const count = $("#loaderCount");
    if (!loader) { onReady(); return; }

    let p = 0;
    const tick = () => {
      // Ease toward 100 with diminishing random steps
      p += Math.max(1, (100 - p) * 0.06 + Math.random() * 4);
      if (p >= 100) p = 100;
      fill.style.width = p + "%";
      count.textContent = Math.floor(p);
      if (p < 100) {
        setTimeout(tick, 90 + Math.random() * 80);
      } else {
        setTimeout(finishLoader, 350);
      }
    };
    tick();
  }

  function finishLoader() {
    const loader = $("#loader");
    document.documentElement.classList.remove("app-loading");
    document.documentElement.classList.add("app-ready");

    const useGSAP = typeof gsap !== "undefined";
    if (useGSAP) {
      gsap.to(loader, {
        yPercent: -100, duration: 1.0, ease: "power4.inOut",
        onComplete: () => { loader.style.display = "none"; loader.classList.add("is-done"); },
      });
    } else {
      loader.style.transition = "transform .9s cubic-bezier(.16,1,.3,1)";
      loader.style.transform = "translateY(-100%)";
      setTimeout(() => (loader.style.display = "none"), 950);
    }
    onReady();
  }

  function onReady() {
    // Kick off hero + scroll-driven animations
    window.SharpyHero?.reveal();
    window.SharpyAnim?.init();
    window.SharpyCursor?.rebind();
  }

  /* ----------------------------------------------------------
     2) NAV — mobile burger menu
     ---------------------------------------------------------- */
  function initMenu() {
    const burger = $("#burger");
    const menu = $("#menu");
    if (!burger || !menu) return;
    burger.addEventListener("click", () => {
      const open = burger.classList.toggle("is-open");
      menu.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$(".menu__links a").forEach((a) => a.addEventListener("click", () => {
      burger.classList.remove("is-open");
      menu.classList.remove("is-open");
      document.body.style.overflow = "";
    }));
  }

  /* ----------------------------------------------------------
     3) FAQ accordion (height-based, animated)
     ---------------------------------------------------------- */
  function initAccordion() {
    $$("#accordion .acc").forEach((item) => {
      const head = $(".acc__head", item);
      const body = $(".acc__body", item);
      head.addEventListener("click", () => {
        const open = item.classList.contains("is-open");
        // close siblings
        $$("#accordion .acc").forEach((s) => {
          s.classList.remove("is-open");
          $(".acc__head", s).setAttribute("aria-expanded", "false");
          $(".acc__body", s).style.height = "0px";
        });
        if (!open) {
          item.classList.add("is-open");
          head.setAttribute("aria-expanded", "true");
          body.style.height = body.scrollHeight + "px";
        }
      });
    });
  }

  /* ----------------------------------------------------------
     4) TESTIMONIALS carousel (auto + dots)
     ---------------------------------------------------------- */
  function initReviews() {
    const track = $("#reviewsTrack");
    const dotsWrap = $("#reviewsDots");
    if (!track) return;
    const slides = $$(".review", track);
    let i = 0, timer;

    // build dots
    slides.forEach((_, idx) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", `Go to testimonial ${idx + 1}`);
      b.setAttribute("data-cursor", "hover");
      b.addEventListener("click", () => { go(idx); restart(); });
      dotsWrap.appendChild(b);
    });
    const dots = $$("button", dotsWrap);

    function go(n) {
      i = (n + slides.length) % slides.length;
      track.style.transform = `translateX(-${i * 100}%)`;
      dots.forEach((d, k) => d.classList.toggle("is-active", k === i));
    }
    function next() { go(i + 1); }
    function restart() { clearInterval(timer); timer = setInterval(next, 5000); }

    go(0); restart();
    window.SharpyCursor?.rebind();
  }

  /* ----------------------------------------------------------
     5) LIGHTBOX (portfolio)
     ---------------------------------------------------------- */
  function initLightbox() {
    const lb = $("#lightbox");
    const stage = $("#lightboxStage");
    const cap = $("#lightboxCaption");
    const close = $("#lightboxClose");
    if (!lb) return;

    $$(".gallery__item").forEach((item) => {
      item.addEventListener("click", () => {
        const media = $(".gallery__media", item);
        const title = $("figcaption span", item)?.textContent || "";
        const tag = $("figcaption i", item)?.textContent || "";
        // clone the gradient placeholder into the stage
        stage.className = "lightbox__stage " + [...media.classList].filter((c) => c.startsWith("g-grad")).join(" ");
        cap.textContent = `${title} — ${tag}`;
        lb.classList.add("is-open");
        lb.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
    });

    const closeLb = () => {
      lb.classList.remove("is-open");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };
    close.addEventListener("click", closeLb);
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLb(); });
  }

  /* ----------------------------------------------------------
     6) CONTACT form (front-end validation + faux submit)
     ---------------------------------------------------------- */
  function initForm() {
    const form = $("#contactForm");
    const note = $("#formNote");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get("name") || "").toString().trim();
      const email = (data.get("email") || "").toString().trim();
      const service = (data.get("service") || "").toString().trim();
      const msg = (data.get("message") || "").toString().trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailOk || !service || !msg) {
        note.style.color = "#FE7F2D";
        note.textContent = "Vyplňte prosím všetky polia a platný email.";
        return;
      }
      // No backend yet — simulate success (ready for Next.js API route later)
      note.style.color = "#FE7F2D";
      note.textContent = `Ďakujem, ${name}! Vaša správa je pripravená — na odoslanie stačí pripojiť backend.`;
      form.reset();
    });
  }

  /* ----------------------------------------------------------
     7) Footer year
     ---------------------------------------------------------- */
  function initYear() { const y = $("#year"); if (y) y.textContent = new Date().getFullYear(); }

  /* ----------------------------------------------------------
     BOOT
     ---------------------------------------------------------- */
  function start() {
    initMenu();
    initAccordion();
    initReviews();
    initLightbox();
    initForm();
    initYear();
    bootLoader();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
