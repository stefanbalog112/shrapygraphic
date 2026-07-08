/* ============================================================
   cursor.js — custom cursor with smooth follow + states
   Exposes window.SharpyCursor for other modules.
   ============================================================ */
(() => {
  "use strict";

  // Skip on touch / coarse pointers
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!fine) return;

  const cursor = document.getElementById("cursor");
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  const label = document.getElementById("cursorLabel");
  if (!cursor) return;

  // Target (real mouse) and rendered (lerped) positions
  const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const dotPos = { ...target };
  const ringPos = { ...target };

  let visible = false;

  window.addEventListener("mousemove", (e) => {
    target.x = e.clientX;
    target.y = e.clientY;
    if (!visible) { visible = true; cursor.classList.remove("is-hidden"); }
  }, { passive: true });

  document.addEventListener("mouseleave", () => cursor.classList.add("is-hidden"));
  window.addEventListener("mousedown", () => cursor.classList.add("is-down"));
  window.addEventListener("mouseup", () => cursor.classList.remove("is-down"));

  // Smooth render loop (dot fast, ring slower for trailing feel)
  const lerp = (a, b, n) => a + (b - a) * n;
  function render() {
    dotPos.x = lerp(dotPos.x, target.x, 0.9);
    dotPos.y = lerp(dotPos.y, target.y, 0.9);
    ringPos.x = lerp(ringPos.x, target.x, 0.18);
    ringPos.y = lerp(ringPos.y, target.y, 0.18);

    dot.style.transform = `translate(${dotPos.x}px, ${dotPos.y}px) translate(-50%, -50%)`;
    ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px) translate(-50%, -50%)`;
    requestAnimationFrame(render);
  }
  render();

  // Interactive states via [data-cursor]
  function bind() {
    document.querySelectorAll("[data-cursor]").forEach((el) => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = "1";
      const type = el.getAttribute("data-cursor");
      el.addEventListener("mouseenter", () => {
        if (type === "view") { cursor.classList.add("is-view"); label.textContent = "Pozri"; }
        else cursor.classList.add("is-hover");
      });
      el.addEventListener("mouseleave", () => {
        cursor.classList.remove("is-hover", "is-view");
        label.textContent = "";
      });
    });
  }
  bind();

  // Public API so dynamically added elements can rebind
  window.SharpyCursor = { rebind: bind, el: cursor };
})();
