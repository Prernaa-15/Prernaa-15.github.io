// Volt: an original little robot mascot (SVG + CSS + Web Audio). No external assets.
//   const v = Volt.mount(element, { size: 160 });
//   v.set("happy" | "curious" | "wink" | "love" | "surprised" | "sleepy" | "neutral");
//   v.chirp("hello" | "happy" | "curious" | "sad" | "blip");   // needs a prior user gesture (browser rule)
//   v.speak("Hello!");                                           // browser speech synthesis, if enabled
(function () {
  const EYES = {
    neutral: (x) => `<rect x="${x - 7}" y="71" width="14" height="22" rx="7" class="v-eye"/>`,
    happy: (x) => `<path d="M${x - 9} 86 Q${x} 72 ${x + 9} 86" class="v-eye-line"/>`,
    curious: (x, i) => i ? `<rect x="${x - 8}" y="68" width="16" height="26" rx="8" class="v-eye"/>` : `<rect x="${x - 7}" y="76" width="14" height="15" rx="7" class="v-eye"/>`,
    wink: (x, i) => i ? `<path d="M${x - 9} 83 L${x + 9} 83" class="v-eye-line"/>` : `<rect x="${x - 7}" y="71" width="14" height="22" rx="7" class="v-eye"/>`,
    love: (x) => `<path d="M${x} 92 l-9 -9 a5.2 5.2 0 0 1 9 -6 a5.2 5.2 0 0 1 9 6 z" class="v-heart"/>`,
    surprised: (x) => `<circle cx="${x}" cy="82" r="10" class="v-eye"/><circle cx="${x + 3}" cy="78" r="3" fill="#fff"/>`,
    sleepy: (x) => `<path d="M${x - 9} 84 Q${x} 90 ${x + 9} 84" class="v-eye-line"/>`,
  };
  const MOUTH = {
    neutral: '<path d="M92 104 Q100 109 108 104" class="v-mouth"/>',
    happy: '<path d="M88 101 Q100 114 112 101" class="v-mouth"/>',
    curious: '<circle cx="104" cy="106" r="3.5" class="v-mouth-fill"/>',
    wink: '<path d="M90 103 Q102 112 110 102" class="v-mouth"/>',
    love: '<path d="M88 101 Q100 114 112 101" class="v-mouth"/>',
    surprised: '<ellipse cx="100" cy="107" rx="5" ry="6" class="v-mouth-fill"/>',
    sleepy: '<path d="M94 106 L106 106" class="v-mouth"/>',
  };

  const CSS = `
  .volt{display:inline-block;line-height:0}
  .volt svg{width:100%;height:auto;overflow:visible}
  .volt .v-all{transform-origin:100px 200px;animation:v-bob 2.8s ease-in-out infinite}
  .volt .v-eyes{transform-origin:100px 82px;animation:v-blink 4.6s infinite}
  .volt.no-blink .v-eyes{animation:none}
  .volt .v-arm-r{transform-origin:150px 150px;animation:v-wave 1.6s ease-in-out infinite}
  .volt.still .v-arm-r{animation:none}
  .volt .v-led{animation:v-led 1.8s ease-in-out infinite}
  .volt .v-eye{fill:#5ce1e6;filter:drop-shadow(0 0 4px rgba(92,225,230,.8))}
  .volt .v-eye-line{fill:none;stroke:#5ce1e6;stroke-width:5;stroke-linecap:round;filter:drop-shadow(0 0 3px rgba(92,225,230,.8))}
  .volt .v-heart{fill:#ff6b8b;filter:drop-shadow(0 0 4px rgba(255,107,139,.8))}
  .volt .v-mouth{fill:none;stroke:#5ce1e6;stroke-width:3.5;stroke-linecap:round}
  .volt .v-mouth-fill{fill:#5ce1e6}
  .volt.hop .v-all{animation:v-hop .55s cubic-bezier(.3,1.6,.5,1)}
  @keyframes v-bob{50%{transform:translateY(-6px)}}
  @keyframes v-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
  @keyframes v-wave{0%,100%{transform:rotate(0)}50%{transform:rotate(-28deg)}}
  @keyframes v-led{50%{opacity:.35}}
  @keyframes v-hop{0%{transform:translateY(0) scale(1,1)}30%{transform:translateY(0) scale(1.06,.92)}60%{transform:translateY(-22px) scale(.96,1.05)}100%{transform:translateY(0)}}
  @media (prefers-reduced-motion:reduce){.volt *{animation:none!important}}`;

  function svg(expr) {
    return `<svg viewBox="0 0 200 230" role="img" aria-label="Volt, a small robot, looking ${expr}">
      <ellipse cx="100" cy="219" rx="52" ry="7" fill="rgba(20,33,61,.12)"/>
      <g class="v-all">
        <line x1="100" y1="34" x2="100" y2="14" stroke="#14213d" stroke-width="4" stroke-linecap="round"/>
        <circle cx="100" cy="11" r="7" fill="#ff6b6b" class="v-led"/>
        <g class="v-arm-l"><rect x="36" y="140" width="22" height="40" rx="11" fill="#ffc21a" transform="rotate(18 47 150)"/></g>
        <g class="v-arm-r"><rect x="142" y="140" width="22" height="40" rx="11" fill="#ffc21a" transform="rotate(-18 153 150)"/></g>
        <rect x="56" y="128" width="88" height="80" rx="34" fill="#ffd23f"/>
        <path d="M104 146 l-14 22 h11 l-5 20 l16 -25 h-11 z" fill="#fff"/>
        <rect x="26" y="30" width="148" height="110" rx="44" fill="#fff" stroke="#e3e9f2" stroke-width="3"/>
        <rect x="40" y="44" width="120" height="82" rx="32" fill="#14213d"/>
        <circle cx="62" cy="104" r="7" fill="#ff8fab" opacity=".45"/><circle cx="138" cy="104" r="7" fill="#ff8fab" opacity=".45"/>
        <g class="v-eyes">${EYES[expr](80, 0)}${EYES[expr](120, 1)}</g>
        ${MOUTH[expr]}
      </g></svg>`;
  }

  let ctx;
  function audio() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const TUNES = {          // [frequency Hz, start s, length s]
    hello: [[660, 0, .09], [880, .1, .09], [1175, .2, .16]],
    happy: [[784, 0, .07], [988, .08, .07], [1319, .16, .07], [1568, .24, .14]],
    curious: [[520, 0, .22, 900]],
    sad: [[700, 0, .3, 380]],
    blip: [[1200, 0, .05]],
    love: [[880, 0, .1], [1175, .12, .1], [880, .26, .1], [1175, .38, .18]],
  };
  function chirp(kind = "blip") {
    const a = audio(); if (!a || Volt.muted) return;
    const t0 = a.currentTime + .02;
    for (const [f, s, d, f2] of TUNES[kind] || TUNES.blip) {
      const o = a.createOscillator(), g = a.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(f, t0 + s);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + s + d);
      g.gain.setValueAtTime(0, t0 + s); g.gain.linearRampToValueAtTime(.16, t0 + s + .015);
      g.gain.exponentialRampToValueAtTime(.001, t0 + s + d);
      o.connect(g).connect(a.destination); o.start(t0 + s); o.stop(t0 + s + d + .02);
    }
  }
  function speak(text) {
    if (Volt.muted || !Volt.voice || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = 1.7; u.rate = 1.08; u.volume = .9;
    const en = speechSynthesis.getVoices().find((v) => /en[-_](IN|GB|US)/i.test(v.lang));
    if (en) u.voice = en;
    speechSynthesis.speak(u);
  }

  const Volt = {
    muted: false, voice: true,
    mount(el, { expr = "happy", wave = true } = {}) {
      if (!document.getElementById("volt-css")) {
        const st = document.createElement("style"); st.id = "volt-css"; st.textContent = CSS; document.head.appendChild(st);
      }
      el.classList.add("volt"); if (!wave) el.classList.add("still");
      el.innerHTML = svg(expr);
      return {
        el,
        set(e) { el.innerHTML = svg(EYES[e] ? e : "neutral"); return this; },
        hop() { el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); return this; },
        chirp, speak,
      };
    },
    chirp, speak,
  };
  window.Volt = Volt;
})();
