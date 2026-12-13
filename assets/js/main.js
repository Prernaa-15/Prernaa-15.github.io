// Small, dependency-free interactions: nav state, reveal-on-scroll, table-of-contents, hero arm.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // nav border on scroll + mobile menu
  const nav = document.querySelector(".nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 8);
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  const btn = document.querySelector(".menu-btn"), menu = document.querySelector(".nav ul");
  if (btn && menu) btn.addEventListener("click", () => {
    const open = menu.classList.toggle("open"); btn.setAttribute("aria-expanded", open);
  });

  // reveal on scroll
  const io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px" }) : null;
  document.querySelectorAll(".reveal").forEach((el) => io ? io.observe(el) : el.classList.add("in"));

  // active link for in-page sections (home nav and article toc)
  const links = [...document.querySelectorAll('.nav ul a[href^="#"], .toc a[href^="#"]')];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (targets.length && "IntersectionObserver" in window) {
    const so = new IntersectionObserver((es) => {
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    targets.forEach((t) => so.observe(t));
  }

  // year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // ------------------------------------------------------------ hero: a 2-link arm solving IK live
  const cv = document.getElementById("arm");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const readout = document.getElementById("arm-q");
  const L1 = 0.30, L2 = 0.25;                       // same link lengths as MiniArm-Lab
  let W, H, S, bx, by, dpr;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = cv.getBoundingClientRect();
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    S = (Math.min(W, H) * 0.43) / (L1 + L2);           // pixels per metre
    bx = W * 0.5; by = H * 0.58;
  };
  resize(); window.addEventListener("resize", resize);

  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  let q = [0.9, -1.4], goal = { x: 0.3, y: 0.2 }, aim = { x: 0.3, y: 0.2 };
  let lastMove = -1e9, trail = [];

  const ik = (x, y) => {                              // law of cosines, elbow-down
    let r = Math.hypot(x, y);
    const rmax = L1 + L2 - 1e-3, rmin = Math.abs(L1 - L2) + 1e-3;
    if (r > rmax) { x *= rmax / r; y *= rmax / r; r = rmax; }
    if (r < rmin) { x *= rmin / Math.max(r, 1e-6); y *= rmin / Math.max(r, 1e-6); r = rmin; }
    const c2 = (r * r - L1 * L1 - L2 * L2) / (2 * L1 * L2);
    const q2 = -Math.acos(Math.max(-1, Math.min(1, c2)));
    const q1 = Math.atan2(y, x) - Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
    return [q1, q2];
  };

  cv.addEventListener("pointermove", (e) => {
    const r = cv.getBoundingClientRect();
    aim = { x: (e.clientX - r.left - bx) / S, y: (by - (e.clientY - r.top)) / S };
    lastMove = performance.now();
  });
  cv.addEventListener("pointerleave", () => (lastMove = -1e9));

  const css = getComputedStyle(document.documentElement);
  const C = { ink: css.getPropertyValue("--ink").trim(), accent: css.getPropertyValue("--accent").trim(),
    muted: css.getPropertyValue("--muted").trim(), paper: css.getPropertyValue("--card").trim(),
    slate: css.getPropertyValue("--slate").trim() };

  const P = (x, y) => [bx + x * S, by - y * S];
  const frame = (t) => {
    if (t - lastMove > 2200) {                        // idle: trace a slow figure-eight
      const s = t / 2600;
      aim = { x: 0.08 + 0.26 * Math.sin(s), y: 0.22 + 0.13 * Math.sin(2 * s) };
    }
    goal.x += (aim.x - goal.x) * 0.18; goal.y += (aim.y - goal.y) * 0.18;
    const qs = ik(goal.x, goal.y);
    const k = reduce ? 1 : 0.14;                      // first-order joint response, like a PD loop
    q[0] += wrap(qs[0] - q[0]) * k; q[1] += (qs[1] - q[1]) * k;

    const e = [L1 * Math.cos(q[0]), L1 * Math.sin(q[0])];
    const tip = [e[0] + L2 * Math.cos(q[0] + q[1]), e[1] + L2 * Math.sin(q[0] + q[1])];
    trail.push(tip); if (trail.length > 70) trail.shift();

    ctx.clearRect(0, 0, W, H);
    // workspace
    ctx.setLineDash([3, 6]); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(122,112,103,.45)";
    ctx.beginPath(); ctx.arc(bx, by, (L1 + L2) * S, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx, by, (L1 - L2) * S, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // floor line
    ctx.strokeStyle = "rgba(34,31,28,.25)"; ctx.beginPath(); ctx.moveTo(bx - 60, by + 18); ctx.lineTo(bx + 60, by + 18); ctx.stroke();
    for (let i = -60; i < 60; i += 10) { ctx.beginPath(); ctx.moveTo(bx + i, by + 18); ctx.lineTo(bx + i - 7, by + 26); ctx.stroke(); }
    // trail
    for (let i = 1; i < trail.length; i++) {
      const a = P(...trail[i - 1]), b = P(...trail[i]);
      ctx.strokeStyle = `rgba(47,93,124,${(i / trail.length) * 0.5})`; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke();
    }
    // target
    const g = P(goal.x, goal.y);
    ctx.strokeStyle = C.accent; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(g[0], g[1], 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(g[0] - 15, g[1]); ctx.lineTo(g[0] - 5, g[1]); ctx.moveTo(g[0] + 5, g[1]); ctx.lineTo(g[0] + 15, g[1]);
    ctx.moveTo(g[0], g[1] - 15); ctx.lineTo(g[0], g[1] - 5); ctx.moveTo(g[0], g[1] + 5); ctx.lineTo(g[0], g[1] + 15); ctx.stroke();
    // links
    const p0 = P(0, 0), p1 = P(...e), p2 = P(...tip);
    ctx.lineCap = "round";
    ctx.strokeStyle = C.accent; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(...p0); ctx.lineTo(...p1); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(...p1); ctx.lineTo(...p2); ctx.stroke();
    // joints
    [[p0, 12], [p1, 9], [p2, 5]].forEach(([p, r]) => {
      ctx.fillStyle = C.paper; ctx.strokeStyle = C.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    if (readout) {
      const d = (a) => ((a * 180) / Math.PI).toFixed(1).padStart(6, " ");
      readout.textContent = `q1 ${d(wrap(q[0]))}°  q2 ${d(q[1])}°`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
})();
