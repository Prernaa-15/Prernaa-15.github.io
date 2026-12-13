// Miko-team popup. Active only for visitors who arrive with ?hi=miko (the link used in the Miko
// application), so everyone else sees a normal portfolio. After they start scrolling, wait
// DELAY ms, then Volt pops up and offers the page made for them (miko/).
(function () {
  const params = new URLSearchParams(location.search);
  const DELAY = params.has("fast") ? 1500 : 15000;            // ?hi=miko&fast=1 for testing
  if (params.get("hi") === "miko" || location.hash === "#miko") sessionStorage.setItem("miko", "1");
  if (!sessionStorage.getItem("miko") || !window.Volt) return;

  const CSS = `
  .mp{position:fixed;right:22px;bottom:22px;z-index:100;width:min(370px,calc(100vw - 32px));background:#fff;border-radius:24px;
      box-shadow:0 24px 60px -18px rgba(20,33,61,.45),0 0 0 1px rgba(20,33,61,.06);padding:18px 18px 16px;font-family:"Nunito","IBM Plex Sans",system-ui,sans-serif;
      color:#14213d;transform:translateY(30px) scale(.9);opacity:0;transition:transform .5s cubic-bezier(.3,1.5,.5,1),opacity .3s}
  .mp.show{transform:none;opacity:1}
  .mp .row{display:flex;gap:12px;align-items:flex-end}
  .mp .bot{width:104px;flex:none;margin:-62px 0 0 -6px;cursor:pointer}
  .mp .bubble{position:relative;background:#f1f6ff;border-radius:18px 18px 18px 6px;padding:12px 14px;font-weight:700;font-size:15.5px;line-height:1.35;min-height:48px}
  .mp .bubble small{display:block;font-weight:600;color:#5b6b85;font-size:12.5px;margin-top:4px}
  .mp .btns{display:flex;gap:8px;margin-top:14px}
  .mp button{flex:1;border:0;border-radius:14px;padding:11px 12px;font:800 14px "Nunito",system-ui,sans-serif;cursor:pointer;transition:transform .15s}
  .mp button:hover{transform:translateY(-2px)} .mp button:active{transform:scale(.97)}
  .mp .yes{background:linear-gradient(135deg,#ff6b6b,#ff9f43);color:#fff;box-shadow:0 8px 18px -8px rgba(255,107,107,.8)}
  .mp .no{background:#eef2f8;color:#14213d}
  .mp .x{position:absolute;top:10px;right:12px;flex:none;width:28px;height:28px;padding:0;border-radius:50%;background:transparent;color:#8a97ab;font-size:18px}
  .mp .snd{position:absolute;top:12px;right:44px;font:700 11px system-ui;color:#8a97ab}
  .mp-mini{position:fixed;right:18px;bottom:18px;z-index:99;width:74px;cursor:pointer;filter:drop-shadow(0 10px 16px rgba(20,33,61,.25));
      transform:scale(0);transition:transform .45s cubic-bezier(.3,1.6,.5,1);border:0;background:none;padding:0}
  .mp-mini.show{transform:scale(1)}
  @media (max-width:520px){.mp{right:16px;bottom:16px}.mp .bot{width:86px}}`;

  let shown = false, gestured = false, timer = null;
  addEventListener("pointerdown", () => (gestured = true), { once: true, capture: true });
  addEventListener("keydown", () => (gestured = true), { once: true, capture: true });

  function start() {
    if (timer || shown) return;
    timer = setTimeout(open, DELAY);
  }
  addEventListener("scroll", start, { passive: true, once: true });
  addEventListener("wheel", start, { passive: true, once: true });
  addEventListener("touchmove", start, { passive: true, once: true });

  function el(html) { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }

  function open() {
    shown = true;
    if (!document.getElementById("mp-css")) { const s = document.createElement("style"); s.id = "mp-css"; s.textContent = CSS; document.head.appendChild(s); }
    document.querySelector(".mp-mini")?.remove();
    const card = el(`<div class="mp" role="dialog" aria-live="polite" aria-label="A message from Volt">
      <button class="x" aria-label="Close">×</button>
      ${gestured ? "" : '<span class="snd">🔈 tap Volt</span>'}
      <div class="row"><div class="bot" title="Boop!"></div><div class="bubble"></div></div>
      <div class="btns"><button class="yes">Yes, I'm from Miko!</button><button class="no">Just browsing</button></div>
    </div>`);
    document.body.appendChild(card);
    const bot = Volt.mount(card.querySelector(".bot"), { expr: "curious" });
    const bubble = card.querySelector(".bubble");
    const say = (html) => (bubble.innerHTML = html);
    requestAnimationFrame(() => card.classList.add("show"));
    say("Psst… 👀");
    if (gestured) bot.chirp("curious");
    setTimeout(() => { bot.set("happy").hop(); say("Hi! I'm Volt. Are you from the <b>Miko</b> hiring team?<small>Prerna built something just for you.</small>"); if (gestured) bot.chirp("hello"); }, 1400);

    card.querySelector(".bot").addEventListener("click", () => {
      gestured = true; card.querySelector(".snd")?.remove();
      bot.set(["wink", "love", "surprised", "happy"][Math.floor(Math.random() * 4)]).hop(); bot.chirp("happy");
    });
    card.querySelector(".yes").addEventListener("click", () => {
      const w = window.open("miko/", "_blank", "noopener");   // must run inside the click (popup blockers)
      bot.set("love").hop(); bot.chirp("love"); bot.speak("Yay! Follow me!");
      say(w === null ? "Opening it here…" : "Yay! 💛 It's open in a new tab.<small>See you there!</small>");
      if (w === null) setTimeout(() => (location.href = "miko/"), 700);
      setTimeout(() => close(true), 2600);
    });
    const later = () => { bot.set("wink"); bot.chirp("blip"); say("Okay! I'll wait right here. 👋"); setTimeout(() => close(true), 1500); };
    card.querySelector(".no").addEventListener("click", later);
    card.querySelector(".x").addEventListener("click", () => close(true));

    function close(mini) {
      card.classList.remove("show"); setTimeout(() => card.remove(), 400);
      if (mini) dock();
    }
  }

  function dock() {
    const b = el('<button class="mp-mini" aria-label="Open Volt"></button>');
    document.body.appendChild(b);
    Volt.mount(b, { expr: "happy", wave: false });
    requestAnimationFrame(() => b.classList.add("show"));
    b.addEventListener("click", () => { gestured = true; shown = false; open(); });
  }
})();
