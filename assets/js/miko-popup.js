// Miko-team extras on the main site. Active only for visitors who arrived through the Miko link
// (?hi=miko) or who have visited the Miko page; everyone else sees a normal portfolio.
//  - Home page: after they start scrolling, wait DELAY ms, then Volt pops up and offers the Miko page.
//  - Every page: a Volt button stays in the bottom corner and leads to the Miko page.
//  - Article pages opened from the Miko page: "All projects" leads back to the Miko page.
(function () {
  const params = new URLSearchParams(location.search);
  const DELAY = params.has("fast") ? 1500 : 10000;            // ?hi=miko&fast=1 for testing
  if (params.get("hi") === "miko" || params.get("from") === "miko") localStorage.setItem("miko", "1");
  if (!localStorage.getItem("miko") || !window.Volt) return;

  const ROOT = /\/(projects|notes)\//.test(location.pathname) ? "../" : "";
  const MIKO = ROOT + "miko/";
  const isHome = !ROOT;

  // Back link → Miko page when the visitor came from it.
  const fromMiko = params.get("from") === "miko" || /\/miko\//.test(document.referrer);
  const back = document.querySelector("a.back");
  if (back && fromMiko) { back.innerHTML = "<span>←</span> Back to the Miko page"; back.href = MIKO; }

  const CSS = `
  .mp{position:fixed;right:24px;bottom:24px;z-index:100;width:min(430px,calc(100vw - 28px));background:#fff;border-radius:28px;
      box-shadow:0 30px 70px -20px rgba(20,33,61,.5),0 0 0 1px rgba(20,33,61,.06);padding:22px 22px 20px;font-family:"Nunito","IBM Plex Sans",system-ui,sans-serif;
      color:#14213d;transform:translateY(34px) scale(.88);opacity:0;transition:transform .55s cubic-bezier(.3,1.5,.5,1),opacity .3s}
  .mp.show{transform:none;opacity:1}
  .mp .row{display:flex;gap:14px;align-items:flex-end}
  .mp .bot{width:124px;flex:none;margin:-76px 0 0 -8px;cursor:pointer}
  .mp .bubble{background:#f1f6ff;border-radius:20px 20px 20px 6px;padding:14px 16px;font-weight:800;font-size:17px;line-height:1.35;min-height:54px}
  .mp .bubble small{display:block;font-weight:600;color:#5b6b85;font-size:13.5px;margin-top:5px}
  .mp .btns{display:flex;gap:10px;margin-top:16px}
  .mp button{flex:1;border:0;border-radius:16px;padding:13px 14px;font:800 15.5px "Nunito",system-ui,sans-serif;cursor:pointer;transition:transform .15s}
  .mp button:hover{transform:translateY(-2px)} .mp button:active{transform:scale(.97)}
  .mp .yes{flex:1.4;background:linear-gradient(135deg,#ff6b6b,#ff9f43);color:#fff;box-shadow:0 10px 22px -8px rgba(255,107,107,.85);animation:mp-glow 1.8s ease-in-out infinite}
  @keyframes mp-glow{50%{box-shadow:0 10px 30px -4px rgba(255,107,107,.95)}}
  .mp .no{background:#eef2f8;color:#14213d}
  .mp .x{position:absolute;top:10px;right:12px;flex:none;width:30px;height:30px;padding:0;border-radius:50%;background:transparent;color:#8a97ab;font-size:20px}
  .mp-dock{position:fixed;right:18px;bottom:18px;z-index:99;display:flex;align-items:center;gap:8px;text-decoration:none;
      transform:scale(0);transform-origin:bottom right;transition:transform .45s cubic-bezier(.3,1.6,.5,1)}
  .mp-dock.show{transform:scale(1)}
  .mp-dock .lbl{background:#fff;color:#14213d;font:800 13.5px "Nunito",system-ui,sans-serif;padding:8px 12px;border-radius:14px 14px 4px 14px;
      box-shadow:0 8px 20px -10px rgba(20,33,61,.45);white-space:nowrap}
  .mp-dock .b{width:70px;filter:drop-shadow(0 10px 16px rgba(20,33,61,.25))}
  .mp-dock:hover .lbl{background:#ffd23f}
  @media (max-width:520px){.mp{right:14px;bottom:14px}.mp .bot{width:100px}.mp-dock .b{width:58px}}
  @media print{.mp,.mp-dock{display:none}}`;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  let gestured = false;
  addEventListener("pointerdown", () => (gestured = true), { once: true, capture: true });
  addEventListener("keydown", () => (gestured = true), { once: true, capture: true });
  const el = (html) => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; };

  // Always-present Volt button.
  const dock = el(`<a class="mp-dock" href="${MIKO}" aria-label="Open the page made for the Miko team"><span class="lbl">Miko team? Your page →</span><span class="b"></span></a>`);
  document.body.appendChild(dock);
  Volt.mount(dock.querySelector(".b"), { expr: "happy", wave: false });
  requestAnimationFrame(() => dock.classList.add("show"));

  // Popup: home page only, once per tab session.
  if (!isHome || sessionStorage.getItem("miko-popped")) return;
  let timer = null;
  const start = () => { if (!timer) timer = setTimeout(open, DELAY); };
  for (const ev of ["scroll", "wheel", "touchmove"]) addEventListener(ev, start, { passive: true, once: true });

  function open() {
    sessionStorage.setItem("miko-popped", "1");
    dock.classList.remove("show");
    const card = el(`<div class="mp" role="dialog" aria-live="polite" aria-label="A message from Volt">
      <button class="x" aria-label="Close">×</button>
      <div class="row"><div class="bot" title="Boop!"></div><div class="bubble"></div></div>
      <div class="btns"><button class="yes">Yes, I'm from Miko! 🚀</button><button class="no">Just browsing</button></div>
    </div>`);
    document.body.appendChild(card);
    const bot = Volt.mount(card.querySelector(".bot"), { expr: "curious" });
    const say = (html) => (card.querySelector(".bubble").innerHTML = html);
    requestAnimationFrame(() => card.classList.add("show"));
    say("Psst… 👀");
    if (gestured) bot.chirp("curious");
    setTimeout(() => { bot.set("happy").hop(); say("Hi! I'm Volt. Are you from the <b>Miko</b> hiring team?<small>Prerna built a whole page just for you.</small>"); if (gestured) bot.chirp("hello"); }, 1300);

    card.querySelector(".bot").addEventListener("click", () => { bot.set(["wink", "love", "surprised", "happy"][Math.floor(Math.random() * 4)]).hop(); bot.chirp("happy"); });
    card.querySelector(".yes").addEventListener("click", () => {
      const w = window.open(MIKO, "_blank");                     // inside the click, so popup blockers allow it
      bot.set("love").hop(); bot.chirp("love"); bot.speak("Yay! Follow me!");
      say(w ? "Yay! 💛 It's open in a new tab.<small>See you there!</small>" : "Taking you there…");
      if (!w) setTimeout(() => (location.href = MIKO), 700);
      setTimeout(close, 2600);
    });
    card.querySelector(".no").addEventListener("click", () => { bot.set("wink"); bot.chirp("blip"); say("Okay! I'll wait in the corner. 👋"); setTimeout(close, 1500); });
    card.querySelector(".x").addEventListener("click", close);
    function close() { card.classList.remove("show"); setTimeout(() => card.remove(), 400); dock.classList.add("show"); }
  }
})();
