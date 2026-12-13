// Portfolio interactions: cursor spotlight, section tracking, project filter, reveal, oscilloscope.
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // cursor spotlight
  const spot = document.querySelector(".spotlight");
  if (spot && !reduce) {
    addEventListener("pointermove", (e) => {
      spot.style.setProperty("--mx", e.clientX + "px");
      spot.style.setProperty("--my", e.clientY + "px");
    }, { passive: true });
  }

  // reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => (reduce ? el.classList.add("in") : io.observe(el)));

  // active link in the side nav (homepage) or table of contents (articles)
  const links = [...document.querySelectorAll(".toc-main a, .toc a")];
  const targets = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (targets.length) {
    const mark = () => {
      const y = innerHeight * 0.3;
      let cur = targets[0];
      for (const t of targets) if (t.getBoundingClientRect().top <= y) cur = t;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + cur.id));
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
  }

  // project filter by domain (featured cards + archive rows)
  const buttons = document.querySelectorAll(".filters button");
  buttons.forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.filter;
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll("#project-list .card, table.archive tbody tr").forEach((el) => {
      const show = f === "all" || el.dataset.domains.split(" ").includes(f);
      el.classList.toggle("hide", !show);
      if (show) el.classList.add("in");
    });
  }));

  // oscilloscope: CH1 is a damped step response that retriggers, CH2 a PWM square wave
  const cv = document.getElementById("scope");
  if (cv) {
    const ctx = cv.getContext("2d");
    let W, H;
    const size = () => {
      const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1;
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    size(); addEventListener("resize", size);
    let mouse = 0.5;
    addEventListener("pointermove", (e) => (mouse = e.clientX / innerWidth), { passive: true });

    const grid = () => {
      ctx.strokeStyle = "rgba(120,150,180,.12)"; ctx.lineWidth = 1;
      for (let i = 1; i < 10; i++) { const x = (W * i) / 10; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let j = 1; j < 4; j++) { const y = (H * j) / 4; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    };
    const frame = (t) => {
      ctx.clearRect(0, 0, W, H); grid();
      const period = 220, duty = 0.25 + 0.5 * mouse;           // the mouse sets the PWM duty cycle
      // CH2: PWM
      ctx.strokeStyle = "rgba(86,200,216,.75)"; ctx.lineWidth = 1.3; ctx.beginPath();
      for (let x = 0; x <= W; x++) {
        const ph = (((x + t * 0.05) % period) + period) % period / period;
        const y = H * (ph < duty ? 0.72 : 0.9);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
      // CH1: underdamped second-order response to each PWM edge (zeta ~ 0.25)
      ctx.strokeStyle = "#f2b544"; ctx.lineWidth = 1.6; ctx.shadowColor = "rgba(242,181,68,.6)"; ctx.shadowBlur = 6; ctx.beginPath();
      for (let x = 0; x <= W; x++) {
        const pos = x + t * 0.05, ph = ((pos % period) + period) % period, on = ph < duty * period;
        const tau = (on ? ph : ph - duty * period) / 26;
        const target = on ? 1 : 0, from = 1 - target;
        const resp = target + (from - target) * Math.exp(-0.25 * 2.2 * tau) * Math.cos(2.2 * tau);
        const noise = (Math.sin(pos * 1.7) + Math.sin(pos * 3.1)) * 0.012;
        const y = H * (0.58 - 0.42 * (resp + noise));
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke(); ctx.shadowBlur = 0;
      if (!reduce) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
})();
