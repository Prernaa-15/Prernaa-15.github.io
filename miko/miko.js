// Interactions for the Miko page: Volt reactions, a 2-link arm demo with a
// model-mismatch + system-ID story, a small-results calculator and a debug checklist.
(() => {
  localStorage.setItem("miko", "1");   // main-site pages then show the Volt button back here
  // ---------- sound toggle ----------
  const sound = document.getElementById("sound");
  const setSound = (on) => { Volt.muted = !on; sound.setAttribute("aria-pressed", on); sound.textContent = on ? "🔊 Sound on" : "🔇 Sound off"; };
  setSound(localStorage.getItem("volt-mute") !== "1");
  sound.addEventListener("click", () => { const on = Volt.muted; setSound(on); localStorage.setItem("volt-mute", on ? "0" : "1"); if (on) Volt.chirp("blip"); });

  // ---------- hero Volt ----------
  const hero = Volt.mount(document.getElementById("hero-bot"), { expr: "happy" });
  const say = document.getElementById("say");
  const LINES = [
    ["happy", "hello", "Hi! I'm Volt. Prerna built me from scratch. ⚡"],
    ["wink", "happy", "Psst: the projects below have real code you can run."],
    ["curious", "curious", "Did you know 9/10 vs 7/10 isn't a real win yet? Try the calculator!"],
    ["love", "love", "Prerna would love to work on Miko. 💛"],
    ["surprised", "blip", "Whoa, I'm ticklish!"],
  ];
  let li = 0;
  function talk(el, bot, [e, tune, text]) {
    bot.set(e).hop(); bot.chirp(tune); el.textContent = text;
    el.classList.add("pop"); setTimeout(() => el.classList.remove("pop"), 250);
  }
  document.getElementById("hero-bot").addEventListener("click", () => { talk(say, hero, LINES[li % LINES.length]); li++; });

  const why = Volt.mount(document.getElementById("why-bot"), { expr: "love" });
  document.getElementById("why-bot").addEventListener("click", () => { why.set("love").hop(); why.chirp("love"); why.speak("Hire Prerna!"); });

  // Volt reacts when sections come into view (no sound without a gesture).
  const seen = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || seen.has(e.target.id)) return;
    seen.add(e.target.id);
    const m = { map: ["curious", "Every card links to proof. 🔍"], projects: ["happy", "These two were built this month!"], play: ["wink", "Go on, break the arm. I dare you."], debug: ["curious", "Cheapest check first. Always."] }[e.target.id];
    if (m) { hero.set(m[0]); say.textContent = m[1]; }
  }), { threshold: 0.3 });
  ["map", "projects", "play", "debug"].forEach((id) => io.observe(document.getElementById(id)));

  // ---------- arm demo ----------
  const cv = document.getElementById("arm"), g = cv.getContext("2d");
  const armBot = Volt.mount(document.getElementById("arm-bot"), { expr: "curious", wave: false });
  const armSay = document.getElementById("arm-say");
  const L1 = 0.32, L2 = 0.26;          // link lengths (m)
  const M1 = 1.0, M2 = 0.7, G = 9.81;  // nominal masses (kg)
  let q = [0.6, 0.9], dq = [0, 0], target = [0.32, 0.22];
  let model = { m2: 1, gain: 1 }, identified = false;
  const mass = document.getElementById("mass"), gain = document.getElementById("gain");
  const real = () => ({ m2: +mass.value, gain: +gain.value });

  function ik([x, y]) {
    const r = Math.min(Math.hypot(x, y), L1 + L2 - 1e-3);
    const c2 = (r * r - L1 * L1 - L2 * L2) / (2 * L1 * L2);
    const q2 = -Math.acos(Math.max(-1, Math.min(1, c2)));          // elbow up
    const a = Math.atan2(y, x), s = Math.atan2(L2 * Math.sin(q2), L1 + L2 * Math.cos(q2));
    return [a - s, q2];
  }
  const fk = ([a, b]) => [L1 * Math.cos(a) + L2 * Math.cos(a + b), L1 * Math.sin(a) + L2 * Math.sin(a + b)];
  function grav([a, b], m2scale) {     // gravity torque on each joint
    const m2 = M2 * m2scale;
    const t2 = m2 * G * (L2 / 2) * Math.cos(a + b);
    const t1 = (M1 * L1 / 2 + m2 * L1) * G * Math.cos(a) + t2;
    return [t1, t2];
  }
  const KP = [14, 7], KD = [2.2, 0.9];   // soft, small-servo-like gains so model errors show
  function step(dt) {
    const qd = ik(target), r = real();
    const gModel = grav(q, model.m2);
    const cmd = [0, 1].map((i) => (KP[i] * (qd[i] - q[i]) - KD[i] * dq[i] + gModel[i]) / model.gain);
    const gReal = grav(q, r.m2);
    const I = [0.18, 0.05];             // crude decoupled inertias
    for (const i of [0, 1]) {
      const tau = cmd[i] * r.gain - gReal[i] - 0.4 * dq[i];
      dq[i] += (tau / I[i]) * dt; q[i] += dq[i] * dt;
    }
  }
  function resize() { const r = cv.getBoundingClientRect(); cv.width = r.width * devicePixelRatio; cv.height = r.height * devicePixelRatio; }
  addEventListener("resize", resize); resize();
  const S = () => Math.min(cv.width, cv.height * 1.4) / 1.35;          // px per metre
  const base = () => [cv.width * 0.3, cv.height * 0.82];
  const toPx = ([x, y]) => [base()[0] + x * S(), base()[1] - y * S()];
  cv.addEventListener("pointerdown", (e) => {
    const r = cv.getBoundingClientRect();
    const px = (e.clientX - r.left) * devicePixelRatio, py = (e.clientY - r.top) * devicePixelRatio;
    let x = (px - base()[0]) / S(), y = (base()[1] - py) / S();
    const d = Math.hypot(x, y), R = (L1 + L2) * 0.97;
    if (d > R) { x *= R / d; y *= R / d; }
    target = [x, Math.max(-0.05, y)];
    armBot.chirp("blip"); armBot.set("curious");
    armSay.textContent = "On my way…"; settle = 0;
  });
  let settle = 0, last = performance.now();
  const errEl = document.getElementById("err"), modelEl = document.getElementById("model");
  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    for (let k = 0; k < 20; k++) step(dt / 20);
    const w = cv.width, h = cv.height, dpr = devicePixelRatio;
    g.clearRect(0, 0, w, h);
    g.strokeStyle = "rgba(20,33,61,.06)"; g.lineWidth = 1;
    for (let x = 0; x < w; x += 28 * dpr) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 28 * dpr) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    const [bx, by] = base();
    g.fillStyle = "#14213d"; g.beginPath(); g.roundRect(bx - 34 * dpr, by, 68 * dpr, 16 * dpr, 6 * dpr); g.fill();
    // ghost: where the model thinks the arm is going (ideal)
    const ideal = ik(target), e1 = toPx([L1 * Math.cos(ideal[0]), L1 * Math.sin(ideal[0])]), e2 = toPx(fk(ideal));
    g.setLineDash([6 * dpr, 6 * dpr]); g.strokeStyle = "rgba(124,92,255,.45)"; g.lineWidth = 10 * dpr; g.lineCap = "round";
    g.beginPath(); g.moveTo(bx, by); g.lineTo(...e1); g.lineTo(...e2); g.stroke(); g.setLineDash([]);
    // real arm
    const j1 = toPx([L1 * Math.cos(q[0]), L1 * Math.sin(q[0])]), tip = toPx(fk(q));
    g.strokeStyle = "#ffc21a"; g.lineWidth = 22 * dpr; g.beginPath(); g.moveTo(bx, by); g.lineTo(...j1); g.stroke();
    g.strokeStyle = "#ff9f43"; g.lineWidth = 17 * dpr; g.beginPath(); g.moveTo(...j1); g.lineTo(...tip); g.stroke();
    for (const [p, r] of [[[bx, by], 12], [j1, 10], [tip, 8]]) { g.fillStyle = "#fff"; g.beginPath(); g.arc(...p, r * dpr, 0, 7); g.fill(); g.strokeStyle = "#14213d"; g.lineWidth = 3 * dpr; g.stroke(); }
    // target
    const tp = toPx(target); g.strokeStyle = "#ff6b6b"; g.lineWidth = 3 * dpr;
    g.beginPath(); g.arc(...tp, 13 * dpr, 0, 7); g.stroke(); g.beginPath(); g.arc(...tp, 4 * dpr, 0, 7); g.fillStyle = "#ff6b6b"; g.fill();
    g.font = `800 ${12 * dpr}px Nunito, sans-serif`; g.fillStyle = "rgba(124,92,255,.8)"; g.fillText("what the model expects", 14 * dpr, 22 * dpr);
    g.fillStyle = "#ff9f43"; g.fillText("the real arm", 14 * dpr, 40 * dpr);
    // readout + Volt mood once settled
    const tipM = fk(q), err = Math.hypot(tipM[0] - target[0], tipM[1] - target[1]) * 100;
    errEl.textContent = err.toFixed(1) + " cm";
    const moving = Math.abs(dq[0]) + Math.abs(dq[1]) > 0.02;
    if (!moving && ++settle === 30) {
      if (err < 1) { armBot.set("happy").hop(); armBot.chirp("happy"); armSay.textContent = identified ? "Spot on! System ID fixed my model. 🎯" : "Spot on! 🎯 Now make me heavier →"; }
      else { armBot.set("sleepy"); armBot.chirp("sad"); armSay.textContent = `I stopped ${err.toFixed(1)} cm short. My model of myself is wrong…`; }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  const label = () => { document.getElementById("massv").textContent = (+mass.value).toFixed(2) + "×"; document.getElementById("gainv").textContent = Math.round(gain.value * 100) + "%"; };
  for (const s of [mass, gain]) s.addEventListener("input", () => { label(); if (identified) { identified = false; model = { m2: 1, gain: 1 }; modelEl.textContent = "nominal"; } settle = 0; });
  label();
  document.getElementById("sysid").addEventListener("click", () => {
    armBot.set("curious"); armBot.chirp("curious"); armSay.textContent = "Wiggling with a chirp signal… fitting mass & motor gain…";
    modelEl.textContent = "fitting…";
    setTimeout(() => {
      const r = real(), noise = () => 1 + (Math.random() - 0.5) * 0.02;   // ~1% fit error, as in MiniArm-Lab
      model = { m2: r.m2 * noise(), gain: r.gain * noise() }; identified = true; settle = 0;
      modelEl.textContent = `m×${model.m2.toFixed(2)} · ${Math.round(model.gain * 100)}%`;
      armBot.set("surprised").hop(); armBot.chirp("hello"); armSay.textContent = "Model updated! Watch me close the gap…";
    }, 1100);
  });

  // ---------- small-results calculator ----------
  const inv = (p) => {      // inverse standard normal (Acklam)
    const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
      b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155211572],
      c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
      d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) return -inv(1 - p);
    const q = p - 0.5, r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  };
  function wilson(k, n) {
    const z = 1.959964, p = k / n, den = 1 + z * z / n;
    const c = (p + z * z / (2 * n)) / den, h = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / den;
    return [Math.max(0, c - h), Math.min(1, c + h)];
  }
  const lfact = (n) => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
  function fisherOneSided(a, n, b, m) {   // P(new >= a | margins), H1: new better
    const K = a + b, N = n + m, hyp = (x) => Math.exp(lfact(K) - lfact(x) - lfact(K - x) + lfact(N - K) - lfact(n - x) - lfact(N - K - n + x) - lfact(N) + lfact(n) + lfact(N - n));
    let p = 0; for (let x = a; x <= Math.min(K, n); x++) if (n - x <= N - K) p += hyp(x); return Math.min(1, p);
  }
  function trialsNeeded(p0, p1) {         // one-sided two-proportion z-test, alpha .05, power .8 (as in evalstats.py)
    if (p1 <= p0) return null;
    const za = inv(0.95), zb = inv(0.8), pb = (p0 + p1) / 2;
    return Math.ceil((za * Math.sqrt(2 * pb * (1 - pb)) + zb * Math.sqrt(p0 * (1 - p0) + p1 * (1 - p1))) ** 2 / (p1 - p0) ** 2);
  }
  const calcBot = Volt.mount(document.getElementById("calc-bot"), { expr: "curious", wave: false });
  const ids = ["a", "n", "b", "m"].map((i) => document.getElementById(i));
  let lastMood = "";
  function calc(user) {
    let [a, n, b, m] = ids.map((x) => Math.max(0, Math.round(+x.value || 0)));
    n = Math.max(1, n); m = Math.max(1, m); a = Math.min(a, n); b = Math.min(b, m);
    const rows = [["New", a, n, "#ff6b6b"], ["Old", b, m, "#7c5cff"]];
    document.getElementById("bars").innerHTML = rows.map(([lab, k, t, col]) => {
      const [lo, hi] = wilson(k, t);
      return `<div class="barrow"><span>${lab}</span><div class="track"><div class="ci" style="left:${lo * 100}%;width:${(hi - lo) * 100}%;background:${col}"></div><div class="pt" style="left:${(k / t) * 100}%;background:${col}"></div></div><span>${Math.round((k / t) * 100)}%</span></div>
      <div style="margin:-4px 0 6px 80px;font-size:13px;color:var(--muted);font-weight:700">95% Wilson interval ${Math.round(lo * 100)}–${Math.round(hi * 100)}%</div>`;
    }).join("");
    const p = fisherOneSided(a, n, b, m), need = trialsNeeded(b / m, a / n);
    let mood, text;
    if (a / n <= b / m) { mood = "sleepy"; text = "The new model isn’t ahead here. Nothing to ship."; }
    else if (p < 0.05) { mood = "happy"; text = `Real win! One-sided Fisher p = ${p.toFixed(3)}. Ship it (and keep logging).`; }
    else { mood = "curious"; text = `Not yet: Fisher p = ${p.toFixed(2)}; the intervals overlap. To detect ${Math.round((b / m) * 100)}% → ${Math.round((a / n) * 100)}% reliably you’d need about <b>${need}</b> trials per model.`; }
    document.getElementById("verdict").innerHTML = text;
    calcBot.set(mood);
    if (user && mood !== lastMood) { calcBot.hop(); calcBot.chirp(mood === "happy" ? "happy" : mood === "curious" ? "curious" : "sad"); }
    lastMood = mood;
  }
  ids.forEach((x) => x.addEventListener("input", () => calc(true)));
  calc(false);

  // ---------- checklist ----------
  document.querySelectorAll("#checks .step").forEach((s) => s.addEventListener("click", () => {
    s.classList.toggle("open"); s.classList.add("done"); Volt.chirp("blip");
    if ([...document.querySelectorAll("#checks .step")].every((x) => x.classList.contains("done"))) { hero.set("love"); Volt.chirp("happy"); }
  }));
})();
