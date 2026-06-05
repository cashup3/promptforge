/* ============================================================
   PromptForge — main.js
   Three.js 3D scenes + page interactions.
   THREE is loaded globally via script tag in index.html.
============================================================ */

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------
   Scene 1: Global animated background — drifting particle field
   + a slowly rotating wireframe icosahedron ("the network").
------------------------------------------------------------ */
function initBackground() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07060e, 0.035);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 14;

  // Particle field
  const count = 1400;
  const positions = new Float32Array(count * 3);
  const palette = [new THREE.Color(0x7c5cff), new THREE.Color(0x21d4fd), new THREE.Color(0xff7ac6)];
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 60;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  // Central wireframe "neural" icosahedron
  const icoGeo = new THREE.IcosahedronGeometry(4.4, 1);
  const icoMat = new THREE.MeshBasicMaterial({ color: 0x7c5cff, wireframe: true, transparent: true, opacity: 0.18 });
  const ico = new THREE.Mesh(icoGeo, icoMat);
  scene.add(ico);

  // Pointer parallax
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  let scrollY = window.scrollY;
  window.addEventListener("scroll", () => { scrollY = window.scrollY; }, { passive: true });

  const clock = new THREE.Clock();
  function animate() {
    const t = clock.getElapsedTime();
    points.rotation.y = t * 0.02;
    points.rotation.x = Math.sin(t * 0.05) * 0.1;
    ico.rotation.y = t * 0.08;
    ico.rotation.x = t * 0.04;

    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;
    camera.position.x = pointer.x * 1.6;
    camera.position.y = -pointer.y * 1.2 - scrollY * 0.0016;
    camera.lookAt(0, -scrollY * 0.0010, 0);

    renderer.render(scene, camera);
    if (!prefersReduced) requestAnimationFrame(animate);
  }
  animate();
  if (prefersReduced) renderer.render(scene, camera);

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}

/* ------------------------------------------------------------
   Reusable: floating objects scene bound to a container element.
   Used for the hero (cluster of prompt-themed shapes).
------------------------------------------------------------ */
function initHero3D() {
  const mount = document.getElementById("hero-3d");
  if (!mount) return;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const setSize = () => renderer.setSize(mount.clientWidth, mount.clientHeight);
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, mount.clientWidth / mount.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(5, 6, 8); scene.add(key);
  const fill = new THREE.PointLight(0x21d4fd, 60, 60); fill.position.set(-6, -3, 4); scene.add(fill);
  const rim = new THREE.PointLight(0xff7ac6, 50, 60); rim.position.set(6, 4, -4); scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);

  const mkMat = (color, opts = {}) => new THREE.MeshStandardMaterial({
    color, metalness: 0.35, roughness: 0.25,
    emissive: new THREE.Color(color).multiplyScalar(0.12), ...opts,
  });

  // A cluster of shapes that evoke "prompts / language / structure"
  const shapes = [
    { geo: new THREE.IcosahedronGeometry(1.5, 0), color: 0x7c5cff, pos: [0, 0.3, 0], spin: 0.4 },
    { geo: new THREE.TorusGeometry(0.9, 0.32, 24, 80), color: 0x21d4fd, pos: [2.9, 1.2, -1], spin: 0.7 },
    { geo: new THREE.BoxGeometry(1.1, 1.1, 1.1), color: 0xff7ac6, pos: [-3, 1.4, -0.5], spin: 0.5 },
    { geo: new THREE.OctahedronGeometry(0.8, 0), color: 0x21d4fd, pos: [-2.6, -1.7, 0.5], spin: 0.9 },
    { geo: new THREE.DodecahedronGeometry(0.85, 0), color: 0x7c5cff, pos: [2.7, -1.6, 0.6], spin: 0.6 },
    { geo: new THREE.TorusKnotGeometry(0.55, 0.2, 90, 16), color: 0xff7ac6, pos: [0.2, -2.4, -1], spin: 0.8 },
  ];

  const meshes = shapes.map((s) => {
    const m = new THREE.Mesh(s.geo, mkMat(s.color));
    m.position.set(...s.pos);
    m.userData.spin = s.spin;
    m.userData.float = Math.random() * Math.PI * 2;
    group.add(m);
    // subtle wireframe overlay for a techy feel
    const wire = new THREE.Mesh(s.geo, new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.06 }));
    m.add(wire);
    return m;
  });

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  mount.parentElement.addEventListener("pointermove", (e) => {
    const r = mount.getBoundingClientRect();
    pointer.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointer.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });

  const clock = new THREE.Clock();
  function animate() {
    const t = clock.getElapsedTime();
    meshes.forEach((m) => {
      m.rotation.x += 0.004 * m.userData.spin;
      m.rotation.y += 0.006 * m.userData.spin;
      m.position.y += Math.sin(t * 0.8 + m.userData.float) * 0.0025;
    });
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    group.rotation.y = pointer.x * 0.5;
    group.rotation.x = pointer.y * 0.3;
    renderer.render(scene, camera);
    if (!prefersReduced) requestAnimationFrame(animate);
  }
  animate();
  if (prefersReduced) renderer.render(scene, camera);

  window.addEventListener("resize", () => {
    camera.aspect = mount.clientWidth / mount.clientHeight;
    camera.updateProjectionMatrix();
    setSize();
  });
}

/* ------------------------------------------------------------
   Scene 3: The "package" — a glossy 3D box that represents the
   course product, rotating in the showcase section.
------------------------------------------------------------ */
function initPackage3D() {
  const mount = document.getElementById("package-3d");
  if (!mount) return;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(mount.clientWidth, mount.clientHeight);
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100);
  camera.position.set(2.4, 1.6, 6);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(4, 6, 6); scene.add(key);
  const c1 = new THREE.PointLight(0x7c5cff, 70, 40); c1.position.set(-5, 2, 3); scene.add(c1);
  const c2 = new THREE.PointLight(0x21d4fd, 60, 40); c2.position.set(4, -3, 4); scene.add(c2);

  const box = new THREE.Group();
  scene.add(box);

  // Main body
  const bodyGeo = new THREE.BoxGeometry(2.6, 3.2, 2.6);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x140f2e, metalness: 0.5, roughness: 0.2 });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  box.add(body);

  // Glowing edges
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(bodyGeo),
    new THREE.LineBasicMaterial({ color: 0x21d4fd, transparent: true, opacity: 0.9 })
  );
  box.add(edges);

  // A bright "lid" band wrapping the box (ribbon)
  const bandGeo = new THREE.BoxGeometry(2.64, 0.5, 2.64);
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x7c5cff, metalness: 0.4, roughness: 0.3, emissive: 0x3a2a8c, emissiveIntensity: 0.6 });
  const band = new THREE.Mesh(bandGeo, bandMat);
  band.position.y = 0.4;
  box.add(band);
  const bandV = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3.24, 2.64), bandMat);
  box.add(bandV);

  // Floating "prompt" symbol on the front: a glowing >_ made of small bars
  const promptMat = new THREE.MeshStandardMaterial({ color: 0x21d4fd, emissive: 0x21d4fd, emissiveIntensity: 0.8, metalness: 0.3, roughness: 0.4 });
  const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.12), promptMat);
  bar1.position.set(-0.25, 0.12, 1.32); bar1.rotation.z = -0.6;
  const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.12), promptMat);
  bar2.position.set(-0.25, -0.12, 1.32); bar2.rotation.z = 0.6;
  const cursorBar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.12), promptMat);
  cursorBar.position.set(0.45, -0.25, 1.32);
  box.add(bar1, bar2, cursorBar);

  // Orbiting small spheres
  const orbiters = [];
  const orbitColors = [0xff7ac6, 0x21d4fd, 0x7c5cff];
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 24, 24),
      new THREE.MeshStandardMaterial({ color: orbitColors[i], emissive: orbitColors[i], emissiveIntensity: 0.7 })
    );
    s.userData.angle = (i / 3) * Math.PI * 2;
    s.userData.radius = 2.6 + i * 0.25;
    s.userData.speed = 0.5 + i * 0.18;
    s.userData.tilt = i * 0.5;
    scene.add(s);
    orbiters.push(s);
  }

  let dragging = false, lastX = 0, targetRotY = -0.4, curRotY = -0.4, autoSpin = true;
  mount.style.cursor = "grab";
  mount.addEventListener("pointerdown", (e) => { dragging = true; autoSpin = false; lastX = e.clientX; mount.style.cursor = "grabbing"; });
  window.addEventListener("pointerup", () => { dragging = false; mount.style.cursor = "grab"; });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    targetRotY += (e.clientX - lastX) * 0.01;
    lastX = e.clientX;
  });

  const clock = new THREE.Clock();
  function animate() {
    const t = clock.getElapsedTime();
    if (autoSpin) targetRotY += 0.004;
    curRotY += (targetRotY - curRotY) * 0.08;
    box.rotation.y = curRotY;
    box.position.y = Math.sin(t * 0.9) * 0.12;
    box.rotation.x = Math.sin(t * 0.5) * 0.05;

    orbiters.forEach((s) => {
      s.userData.angle += 0.01 * s.userData.speed;
      const a = s.userData.angle, r = s.userData.radius;
      s.position.set(Math.cos(a) * r, Math.sin(a) * s.userData.tilt, Math.sin(a) * r);
    });

    renderer.render(scene, camera);
    if (!prefersReduced) requestAnimationFrame(animate);
  }
  animate();
  if (prefersReduced) renderer.render(scene, camera);

  window.addEventListener("resize", () => {
    camera.aspect = mount.clientWidth / mount.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(mount.clientWidth, mount.clientHeight);
  });
}

/* ------------------------------------------------------------
   Page interactions: nav scroll state, mobile menu, reveal on
   scroll, count-up stats, pricing modal.
------------------------------------------------------------ */
function initInteractions() {
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  const burger = document.getElementById("burger");
  const navInner = document.querySelector(".nav__inner");
  const links = document.querySelector(".nav__links");
  const navActions = document.querySelector(".nav__actions");
  const closeMenu = () => {
    navInner?.classList.remove("is-open");
    burger?.setAttribute("aria-expanded", "false");
  };
  burger?.addEventListener("click", () => {
    const open = !navInner?.classList.contains("is-open");
    navInner?.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  links?.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  navActions?.querySelectorAll("a:not([data-buy])").forEach((a) => a.addEventListener("click", closeMenu));

  // Reveal on scroll
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); io.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => io.observe(el));

  // Count-up stats
  const counters = document.querySelectorAll(".stat strong[data-count]");
  const cIo = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.textContent.includes("+") ? "+" : "";
      let cur = 0;
      const step = Math.max(1, Math.floor(target / 60));
      const tick = () => {
        cur = Math.min(target, cur + step);
        el.textContent = cur.toLocaleString() + suffix;
        if (cur < target) requestAnimationFrame(tick);
      };
      tick();
      cIo.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach((el) => cIo.observe(el));

  // Pricing modal
  const modal = document.getElementById("buy-modal");
  const planLabel = document.getElementById("modal-plan");
  const purchaseEmail = "info@promptgeeier.com";
  const mailtoLinks = modal?.querySelectorAll('a[href^="mailto:"]');
  const copyBtn = document.getElementById("copy-email");

  const openModal = (planName) => {
    planLabel.textContent = planName;
    const subject = encodeURIComponent(`PromptForge Purchase — ${planName}`);
    const body = encodeURIComponent(`Hi,\n\nI'd like to purchase the ${planName}.\n\nThank you!`);
    const mailto = `mailto:${purchaseEmail}?subject=${subject}&body=${body}`;
    mailtoLinks?.forEach((link) => { link.href = mailto; });
    modal.hidden = false;
    document.body.classList.add("modal-open");
    closeMenu();
  };

  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
  };

  document.querySelectorAll("[data-buy]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn.getAttribute("data-buy"));
    });
  });

  modal?.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  copyBtn?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(purchaseEmail);
      copyBtn.textContent = "Copied!";
      setTimeout(() => { copyBtn.textContent = "Copy email address"; }, 2000);
    } catch {
      copyBtn.textContent = purchaseEmail;
    }
  });
}

/* ------------------------------------------------------------
   Boot
------------------------------------------------------------ */
function boot() {
  try { initBackground(); } catch (e) { console.warn("bg scene failed", e); }
  try { initHero3D(); } catch (e) { console.warn("hero scene failed", e); }
  try { initPackage3D(); } catch (e) { console.warn("package scene failed", e); }
  initInteractions();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
