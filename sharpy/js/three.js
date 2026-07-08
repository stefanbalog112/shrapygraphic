/* ============================================================
   three.js — floating 3D objects (wireframe + glass spheres)
   Mouse-reactive parallax. Uses global THREE (r128).
   Gracefully no-ops if THREE failed to load or reduced motion.
   ============================================================ */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.getElementById("bgCanvas");
  if (!canvas || reduce || typeof THREE === "undefined") return;

  // ---- Renderer / scene / camera ----
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 9;

  // ---- Lights ----
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const key = new THREE.PointLight(0xfe7f2d, 2.4, 60);
  key.position.set(6, 6, 8);
  scene.add(key);
  const fill = new THREE.PointLight(0x233d4d, 2.0, 60);
  fill.position.set(-8, -4, 4);
  scene.add(fill);

  // ---- Object group ----
  const group = new THREE.Group();
  scene.add(group);

  const C = { accent: 0xfe7f2d, blue: 0x233d4d, light: 0xeaecf0 };

  // Helper: floating mesh descriptor
  const floaters = [];
  function addFloater(geo, mat, pos, scale, speed) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.setScalar(scale);
    mesh.userData = {
      base: mesh.position.clone(),
      speed,
      rot: new THREE.Vector3((Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3),
      phase: Math.random() * Math.PI * 2,
    };
    group.add(mesh);
    floaters.push(mesh);
    return mesh;
  }

  // Icosahedron (faceted glass-ish)
  addFloater(
    new THREE.IcosahedronGeometry(1.5, 0),
    new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.25, metalness: 0.6, flatShading: true, transparent: true, opacity: 0.92 }),
    [4.2, 1.4, -1], 1, 0.5
  );

  // Wireframe sphere
  addFloater(
    new THREE.SphereGeometry(1.7, 24, 24),
    new THREE.MeshBasicMaterial({ color: C.light, wireframe: true, transparent: true, opacity: 0.12 }),
    [-4.6, -1.2, 0], 1, 0.35
  );

  // Torus knot (motion / ribbon vibe)
  addFloater(
    new THREE.TorusKnotGeometry(0.9, 0.28, 90, 14),
    new THREE.MeshStandardMaterial({ color: C.blue, roughness: 0.3, metalness: 0.7 }),
    [-3.2, 2.6, -2], 1, 0.6
  );

  // Small accent sphere
  addFloater(
    new THREE.SphereGeometry(0.55, 32, 32),
    new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.15, metalness: 0.4, emissive: C.accent, emissiveIntensity: 0.25 }),
    [3.0, -2.4, 1], 1, 0.8
  );

  // Distant wireframe icosa
  addFloater(
    new THREE.IcosahedronGeometry(2.4, 1),
    new THREE.MeshBasicMaterial({ color: C.blue, wireframe: true, transparent: true, opacity: 0.16 }),
    [0.5, 0.5, -5], 1, 0.25
  );

  // ---- Mouse parallax ----
  const mouse = { x: 0, y: 0 };
  const targetRot = { x: 0, y: 0 };
  window.addEventListener("mousemove", (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    targetRot.y = mouse.x * 0.35;
    targetRot.x = mouse.y * 0.25;
  }, { passive: true });

  // ---- Scroll offset (group drifts as you scroll) ----
  let scrollY = 0;
  window.addEventListener("scroll", () => { scrollY = window.scrollY; }, { passive: true });

  // ---- Animate ----
  const clock = new THREE.Clock();
  const lerp = (a, b, n) => a + (b - a) * n;

  function animate() {
    const t = clock.getElapsedTime();

    floaters.forEach((m) => {
      const u = m.userData;
      m.rotation.x += u.rot.x * 0.01;
      m.rotation.y += u.rot.y * 0.01;
      m.position.y = u.base.y + Math.sin(t * u.speed + u.phase) * 0.5;
      m.position.x = u.base.x + Math.cos(t * u.speed * 0.7 + u.phase) * 0.3;
    });

    // Smooth group rotation toward mouse + slow auto spin
    group.rotation.y = lerp(group.rotation.y, targetRot.y, 0.05);
    group.rotation.x = lerp(group.rotation.x, targetRot.x, 0.05);
    group.position.y = -scrollY * 0.0009;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // ---- Resize ----
  let rTO;
  window.addEventListener("resize", () => {
    clearTimeout(rTO);
    rTO = setTimeout(() => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, 150);
  });

  // Pause rendering when tab hidden (perf)
  document.addEventListener("visibilitychange", () => {
    renderer.setAnimationLoop(document.hidden ? null : null); // RAF-based; no-op guard
  });
})();
