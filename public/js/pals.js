// The two cartoon pals from the videos: they peek from the corner, bicker and roast the synced account.
// Scripted lines only (no AI backend, nothing is sent anywhere).
const N = "noob", F = "friend";
let account = null, queue = [], timer = null, el, bubble, img, lastWho = F;

const lv = (k) => Number(account?.skills?.[k]) || 1;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function roasts(a) {
  const s = a.skills, keys = Object.keys(s);
  const low = keys.reduce((x, y) => (s[x] <= s[y] ? x : y));
  const high = keys.reduce((x, y) => (s[x] >= s[y] ? x : y));
  const q = a.wikiSync, kc = Object.values(a.bossKcs || {}).reduce((t, v) => t + (v > 0 ? v : 0), 0);
  const out = [
    [[F, `${cap(low)}, ${s[low]}.`], [N, "I'm saving it for later."]],
    [[F, `${cap(high)}, ${s[high]}.`], [N, "Thank you."], [F, "It wasn't a compliment."]],
  ];
  if (s.agility < 50) out.push([[F, `Agility, ${s.agility}.`], [N, "I walk. With dignity."]]);
  if (s.defence < s.attack - 15) out.push([[F, `Attack ${s.attack}. Defence ${s.defence}.`], [N, "Nobody has hit me yet."], [F, "Yet."]]);
  if (s.runecrafting < 50) out.push([[F, `Runecraft, ${s.runecrafting}.`], [N, "We don't talk about that."]]);
  if (s.firemaking > s.cooking) out.push([[F, "You burn better than you cook."], [N, "Those are the same skill."]]);
  if (s.cooking >= 90) out.push([[F, `Cooking ${s.cooking}.`], [N, "Dinner?"], [F, "Sharks. Again."]]);
  if (s.woodcutting >= 90) out.push([[F, "How many logs is that?"], [N, "Yes."]]);
  if (kc === 0) out.push([[F, "Boss kills: 0."], [N, "They haven't killed me either."]]);
  else if (kc > 500) out.push([[F, `${kc} boss kills.`], [N, "What did they do to you?"]]);
  if (q) out.push(q.questsDone < q.questsTotal / 2
    ? [[F, `${q.questsDone} quests done.`], [N, "The rest asked too much."], [F, "They asked for 1 egg."]]
    : [[F, `${q.questsDone} quests.`], [N, "I skipped all the talking."]]);
  return out;
}

const IDLE = [
  [[N, "Buying GF 10k."], [F, "Still?"]],
  [[N, "92 is halfway."], [F, "You're 14."], [N, "Level or age?"], [F, "Yes."]],
  [[N, "Can you double my money?"], [F, "No."]],
  [[F, "Type your name up there."], [N, "He wants to judge you."]],
  [[N, "I found 1 cabbage."], [F, "Put it back."]],
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

function say([who, text]) {
  lastWho = who;
  el.classList.add("up");
  el.classList.toggle("noob", who === N);
  bubble.textContent = text;
  let flap = 0;
  clearInterval(el.flap);
  el.flap = setInterval(() => {
    img.src = `/img/pals/${lastWho}_${flap++ % 2 ? "idle" : "talk"}.png`;
    if (flap > Math.min(14, text.length / 3)) { clearInterval(el.flap); img.src = `/img/pals/${lastWho}_idle.png`; }
  }, 110);
}

function play(script) {
  clearTimeout(timer);
  queue = [...script];
  const next = () => {
    if (!queue.length) { timer = setTimeout(() => el.classList.remove("up"), 3500); return; }
    const line = queue.shift();
    say(line);
    timer = setTimeout(next, 1100 + line[1].length * 45);
  };
  next();
}

function init() {
  if (document.getElementById("pals")) return;
  const style = document.createElement("style");
  style.textContent = `
    #pals{position:fixed;left:10px;bottom:-112px;z-index:40;width:118px;transition:bottom .35s;user-select:none}
    #pals.up{bottom:0}
    #pals img{width:92px;display:block;cursor:pointer}
    #pals .say{position:absolute;left:40px;bottom:100%;width:max-content;max-width:min(240px,70vw);background:#f4ecd8;color:#14100a;
      border:3px solid #14100a;border-radius:14px 14px 14px 2px;padding:7px 11px;font:700 .86rem/1.3 system-ui;opacity:0}
    #pals.up .say{opacity:1}
    #pals .roast{position:absolute;left:96px;bottom:8px;background:#14100a;color:#ffd633;border:2px solid #ffd633;border-radius:8px;
      padding:4px 8px;font:700 .72rem system-ui;cursor:pointer;white-space:nowrap;opacity:0;pointer-events:none}
    #pals.up .roast{opacity:1;pointer-events:auto}
    @media (max-width:640px){#pals{bottom:-92px}#pals img{width:70px}#pals .roast{left:74px}}`;
  document.head.appendChild(style);
  el = document.createElement("div");
  el.id = "pals";
  el.innerHTML = `<div class="say" aria-live="polite"></div><img src="/img/pals/noob_idle.png" alt="Cartoon adventurer"><button class="roast" type="button">Roast me</button>`;
  document.body.appendChild(el);
  bubble = el.querySelector(".say");
  img = el.querySelector("img");
  let bag = [];
  const roast = () => {
    if (!account) return play([[F, "Roast who?"], [N, "Type your name up there."]]);
    if (!bag.length) bag = roasts(account).sort(() => Math.random() - 0.5);
    play(bag.pop());
  };
  el.querySelector(".roast").addEventListener("click", roast);
  img.addEventListener("click", () => play(pick(IDLE)));
  window.addEventListener("account-synced", (e) => { account = e.detail; bag = []; roast(); });
  setTimeout(() => play(pick(IDLE)), 4000);
  setInterval(() => { if (!el.classList.contains("up") && !document.hidden) play(pick(account ? roasts(account) : IDLE)); }, 45000);
}

if (typeof document !== "undefined") init();
