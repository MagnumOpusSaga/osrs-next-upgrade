import { SKILL_LIST, UPGRADES, QUESTS, FIRST_KILLS, ACHIEVEMENTS } from "./data.js";
import { BOSSES, GEAR_STATS, sumEquipmentBonuses, calculateBossDps } from "./dps.js";
import { analyzeAccountDna } from "./dna.js";
import {
  ALL_23_SKILLS,
  getSkillLevel,
  getSkillDetail,
  getPersonalizedAfkFeed,
  getPersonalizedMoneyFeed,
  getPersonalizedQuestFeed
} from "./training-guide.js";

function bufToBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

function base64ToBuf(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

const WIKI_BASE = "https://oldschool.runescape.wiki/images/";
const STORAGE_KEY = "osrs_next_upgrade_state_v4";
const MODEL_STORAGE_KEY = "osrs_custom_3d_model_v2";

const SLOT_CYCLE = {
  head: ["neitiznot", "obby_h", "slayhelm", "crystal_h"],
  cape: ["default_c", "fm_cape", "firecape", "assembler", "inferno"],
  neck: ["fury", "occult", "anguish"],
  weapon: ["d_scim", "whip", "fang", "blowpipe", "bowfa", "tbow", "shadow"],
  body: ["default_b", "obby_b", "torso", "bandos", "crystal_b", "ancestral_b"],
  offhand: ["ddef", "none"],
  legs: ["default_l", "tassets", "crystal_l", "ancestral_l"],
  hands: ["bgloves", "ferocious"],
  boots: ["dboots"],
  ring: ["berserker", "lightbearer"],
  ammo: ["blessing"]
};

const state = {
  rsn: "",
  accountMode: "main",
  cashM: 18,
  styleFilter: "all",
  achFilter: "all",
  roadFilter: "all",
  geChip: "all",
  geSortCol: "score",
  geSortDir: "desc",
  selectedFlip: null,
  selectedBoss: "vorkath",
  charView: "paperdoll", // "paperdoll" | "3d"
  previewNext: false,
  presetGear: "owned",
  customSlots: {},
  skills: {
    attack: 75, strength: 80, defence: 72, ranged: 78, prayer: 70, magic: 76, hitpoints: 78,
    slayer: 68, construction: 65, agility: 66, smithing: 65, mining: 64, herblore: 60,
    thieving: 62, crafting: 64, fletching: 65, hunter: 60, farming: 62, woodcutting: 66,
    firemaking: 65, cooking: 70, fishing: 64, runecrafting: 52
  },
  bossKcs: {},
  skillXp: {},
  totalXp: 0,
  ehp: 0,
  ehb: 0,
  wikiSync: null, // { questsDone, questsTotal, questsMap, combatAchievements, clogCount }
  owned: new Set(["d_scim", "neitiznot", "bgloves", "ddef", "torso", "dboots"]),
  gePrices: {},
  geMapping: [],
  geVolumes: {},
  topUpgrade: null
};

let viewer = null;

async function ensure3DViewer() {
  if (viewer) return viewer;
  const mod = await import("./osrs3d.js");
  viewer = new mod.OSRSCharacterViewer(document.getElementById("osrs3dCanvas"));
  return viewer;
}

function fmtGp(n) {
  if (n === 0) return "Free (Untradeable)";
  if (!n || isNaN(n)) return "-";
  const abs = Math.abs(n);
  if (abs >= 1e9) return (n / 1e9).toFixed(2) + "B GP";
  if (abs >= 1e6) return (n / 1e6).toFixed(1) + "M GP";
  if (abs >= 1e3) return Math.round(n / 1e3) + "K GP";
  return Math.round(n) + " GP";
}

function calcCombat(s) {
  const base = 0.25 * (s.defence + s.hitpoints + Math.floor(s.prayer / 2));
  const melee = 0.325 * (s.attack + s.strength);
  const range = 0.325 * Math.floor(s.ranged * 1.5);
  const mage = 0.325 * Math.floor(s.magic * 1.5);
  return Math.floor(base + Math.max(melee, range, mage));
}

function getAccountSummary() {
  const vals = SKILL_LIST.map((k) => Number(state.skills[k]) || 1);
  const total = vals.reduce((a, b) => a + b, 0);
  const minSkill = Math.min(...vals);
  const maxSkill = Math.max(...vals);
  const count99 = vals.filter((v) => v >= 99).length;
  const base70Count = vals.filter((v) => v >= 70).length;
  const combat = calcCombat(state.skills);
  const raidKcs =
    (state.bossKcs.chambers_of_xeric || 0) +
    (state.bossKcs.chambers_of_xeric_challenge_mode || 0) +
    (state.bossKcs.theatre_of_blood || 0) +
    (state.bossKcs.tombs_of_amascut || 0) +
    (state.bossKcs.tombs_of_amascut_expert || 0);
  const totalBossKc = Object.values(state.bossKcs).reduce((a, b) => a + (b > 0 ? b : 0), 0);
  return { total, minSkill, maxSkill, count99, base70Count, combat, raidKcs, totalBossKc, skills: state.skills, bossKcs: state.bossKcs, owned: state.owned };
}

function saveLocal() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      rsn: state.rsn,
      accountMode: state.accountMode,
      cashM: state.cashM,
      skills: state.skills,
      bossKcs: state.bossKcs,
      owned: Array.from(state.owned),
      customSlots: state.customSlots
    }));
  } catch (_) {}
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.rsn) state.rsn = d.rsn;
    if (d.accountMode) state.accountMode = d.accountMode;
    if (typeof d.cashM === "number") state.cashM = d.cashM;
    if (d.skills) state.skills = { ...state.skills, ...d.skills };
    if (d.bossKcs) state.bossKcs = d.bossKcs;
    if (Array.isArray(d.owned)) state.owned = new Set(d.owned);
    if (d.customSlots) state.customSlots = d.customSlots;
  } catch (_) {}
}

function getUpgradeCost(u) {
  if (u.itemId && state.gePrices[u.itemId]?.high) {
    return state.gePrices[u.itemId].high;
  }
  return u.staticCost;
}

function meetsReqs(reqs) {
  const missing = [];
  for (const [k, reqLv] of Object.entries(reqs || {})) {
    const cur = Number(state.skills[k]) || 1;
    if (cur < reqLv) missing.push({ skill: k, cur, req: reqLv });
  }
  return missing;
}

function buildEquipment(includeUpgradeId = null) {
  if (state.presetGear === "mid" && !includeUpgradeId) {
    return {
      head: GEAR_STATS.slayhelm, cape: GEAR_STATS.firecape, neck: GEAR_STATS.fury, ammo: GEAR_STATS.blessing,
      weapon: GEAR_STATS.fang, body: GEAR_STATS.torso, offhand: GEAR_STATS.ddef,
      legs: GEAR_STATS.default_l, hands: GEAR_STATS.bgloves, boots: GEAR_STATS.dboots, ring: GEAR_STATS.berserker
    };
  }
  if (state.presetGear === "bowfa" && !includeUpgradeId) {
    return {
      head: GEAR_STATS.crystal_h, cape: GEAR_STATS.assembler, neck: GEAR_STATS.anguish, ammo: GEAR_STATS.blessing,
      weapon: GEAR_STATS.bowfa, body: GEAR_STATS.crystal_b, offhand: GEAR_STATS.none,
      legs: GEAR_STATS.crystal_l, hands: GEAR_STATS.bgloves, boots: GEAR_STATS.dboots, ring: GEAR_STATS.lightbearer
    };
  }
  if (state.presetGear === "endgame" && !includeUpgradeId) {
    return {
      head: GEAR_STATS.slayhelm, cape: GEAR_STATS.inferno, neck: GEAR_STATS.anguish, ammo: GEAR_STATS.blessing,
      weapon: GEAR_STATS.tbow, body: GEAR_STATS.bandos, offhand: GEAR_STATS.none,
      legs: GEAR_STATS.tassets, hands: GEAR_STATS.ferocious, boots: GEAR_STATS.dboots, ring: GEAR_STATS.lightbearer
    };
  }

  const active = new Set(state.owned);
  if (includeUpgradeId) active.add(includeUpgradeId);

  const has99Fm = (Number(state.skills.firemaking) || 1) >= 99;
  const eq = {
    head: active.has("slayhelm") ? GEAR_STATS.slayhelm : GEAR_STATS.neitiznot,
    cape: active.has("inferno") ? GEAR_STATS.inferno : active.has("firecape") ? GEAR_STATS.firecape : active.has("assembler") ? GEAR_STATS.assembler : has99Fm ? GEAR_STATS.fm_cape : GEAR_STATS.default_c,
    neck: active.has("anguish") ? GEAR_STATS.anguish : active.has("occult") ? GEAR_STATS.occult : GEAR_STATS.fury,
    ammo: GEAR_STATS.blessing,
    weapon: GEAR_STATS.d_scim,
    body: active.has("bandos") ? GEAR_STATS.bandos : active.has("torso") ? GEAR_STATS.torso : GEAR_STATS.default_b,
    offhand: active.has("ddef") ? GEAR_STATS.ddef : GEAR_STATS.none,
    legs: active.has("bandos") ? GEAR_STATS.tassets : GEAR_STATS.default_l,
    hands: active.has("ferocious") ? GEAR_STATS.ferocious : GEAR_STATS.bgloves,
    boots: GEAR_STATS.dboots,
    ring: active.has("lightbearer") ? GEAR_STATS.lightbearer : GEAR_STATS.berserker
  };

  if (active.has("whip")) eq.weapon = GEAR_STATS.whip;
  if (active.has("blowpipe")) eq.weapon = GEAR_STATS.blowpipe;
  if (active.has("fang")) eq.weapon = GEAR_STATS.fang;
  if (active.has("bowfa")) {
    eq.weapon = GEAR_STATS.bowfa;
    eq.head = GEAR_STATS.crystal_h;
    eq.body = GEAR_STATS.crystal_b;
    eq.legs = GEAR_STATS.crystal_l;
  }
  if (active.has("shadow")) {
    eq.weapon = GEAR_STATS.shadow;
    eq.body = GEAR_STATS.ancestral_b;
    eq.legs = GEAR_STATS.ancestral_l;
    eq.neck = GEAR_STATS.occult;
  }
  if (active.has("tbow")) eq.weapon = GEAR_STATS.tbow;
  for (const [slotKey, gearKey] of Object.entries(state.customSlots || {})) {
    if (gearKey === "__empty__") {
      eq[slotKey] = { slot: slotKey, name: "Empty", icon: "" };
    } else if (GEAR_STATS[gearKey]) {
      eq[slotKey] = GEAR_STATS[gearKey];
    }
  }
  if (eq.weapon && eq.weapon.twoHand) eq.offhand = GEAR_STATS.none;

  return eq;
}

let allGearLoaded = false;
let allGearPromise = null;

function loadAllGearCatalog() {
  if (allGearLoaded) return Promise.resolve();
  if (allGearPromise) return allGearPromise;
  allGearPromise = fetch("/data/all-gear.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((catalog) => {
      if (!catalog) return;
      const existingBySlotName = new Set(
        Object.values(GEAR_STATS).map((it) => `${it.slot}|${(it.name || "").toLowerCase()}`)
      );
      for (const [k, item] of Object.entries(catalog)) {
        const sig = `${item.slot}|${(item.name || "").toLowerCase()}`;
        if (!existingBySlotName.has(sig)) {
          GEAR_STATS[k] = item;
          existingBySlotName.add(sig);
        }
      }
      allGearLoaded = true;
      // Re-render in case saved customSlots referenced full-catalog item IDs
      renderPaperdollAnd3D();
      renderBossDps();
    })
    .catch(() => {});
  return allGearPromise;
}

function itemCombatScore(it) {
  return (it.str || 0) * 3 + (it.rngStr || 0) * 3 + (it.magDmg || 0) * 14 + (it.atk || 0) + (it.rngAtk || 0) + (it.magAtk || 0) + (it.pray || 0) * 2;
}

function wikiIconUrl(icon) {
  if (!icon) return "";
  return `${WIKI_BASE}${encodeURIComponent(icon).replace(/%2F/g, "/")}`;
}

function openSlotPicker(slotKey, label, currentItem) {
  const box = document.getElementById("slotPicker");
  const title = document.getElementById("pickerTitle");
  const search = document.getElementById("pickerSearch");
  const list = document.getElementById("pickerList");
  if (!box || !list) return;

  box.style.display = "block";
  search.value = "";
  search.placeholder = `Search all ${label.toLowerCase()} items...`;

  const getCandidates = () =>
    Object.entries(GEAR_STATS)
      .filter(([k, item]) => item.slot === slotKey && k !== "none")
      .sort((a, b) => itemCombatScore(b[1]) - itemCombatScore(a[1]) || a[1].name.localeCompare(b[1].name));

  const drawList = () => {
    const candidates = getCandidates();
    title.textContent = `Choose ${label} (${candidates.length.toLocaleString()} items)`;
    const q = search.value.trim().toLowerCase();
    let filtered = candidates;
    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      filtered = candidates
        .filter(([, item]) => {
          const nm = item.name.toLowerCase();
          return tokens.every((t) => nm.includes(t));
        })
        .sort((a, b) => {
          const an = a[1].name.toLowerCase();
          const bn = b[1].name.toLowerCase();
          const aStart = an.startsWith(q) ? 1 : 0;
          const bStart = bn.startsWith(q) ? 1 : 0;
          if (aStart !== bStart) return bStart - aStart;
          return itemCombatScore(b[1]) - itemCombatScore(a[1]) || an.localeCompare(bn);
        });
    }

    const MAX_SHOW = 60;
    const slice = filtered.slice(0, MAX_SHOW);
    const emptyRow = !q ? `
      <button class="picker-item ${!currentItem || !currentItem.icon ? "active" : ""}" data-gkey="__empty__">
        <div class="tbl-item-icon">-</div>
        <div>
          <strong style="font-size:0.82rem;">Empty / Unequip</strong>
          <small>Clear ${label.toLowerCase()} slot</small>
        </div>
      </button>
    ` : "";

    const rows = slice.map(([k, item]) => {
      const stats = [];
      if (item.str) stats.push(`+${item.str} Str`);
      if (item.atk) stats.push(`+${item.atk} Atk`);
      if (item.rngAtk) stats.push(`+${item.rngAtk} Rng`);
      if (item.rngStr) stats.push(`+${item.rngStr} RngStr`);
      if (item.magAtk) stats.push(`+${item.magAtk} Mag`);
      if (item.magDmg) stats.push(`+${item.magDmg}% MagDmg`);
      if (item.pray) stats.push(`+${item.pray} Pray`);
      const isCur = currentItem === item;
      return `
        <button class="picker-item ${isCur ? "active" : ""}" data-gkey="${k}">
          <div class="tbl-item-icon">${item.icon ? `<img loading="lazy" src="${wikiIconUrl(item.icon)}" alt="${item.name}" onerror="this.style.opacity=0.2" />` : "-"}</div>
          <div>
            <strong style="font-size:0.82rem;">${item.name}</strong>
            <small>${stats.join(" &bull; ") || "Cosmetic / Utility"}</small>
          </div>
        </button>
      `;
    }).join("");

    const moreNote = filtered.length > MAX_SHOW
      ? `<div style="font-size:0.74rem;color:var(--muted);padding:6px;text-align:center;">Showing top ${MAX_SHOW} of ${filtered.length.toLocaleString()} matches. Type to narrow down.</div>`
      : "";

    list.innerHTML = (emptyRow + rows + moreNote) || `<div style="font-size:0.78rem;color:var(--muted);padding:6px;">No items match "${q}".</div>`;

    list.querySelectorAll(".picker-item").forEach((btn) => {
      btn.onclick = () => {
        state.presetGear = "owned";
        state.customSlots[slotKey] = btn.dataset.gkey;
        box.style.display = "none";
        saveLocal();
        renderPaperdollAnd3D();
        renderBossDps();
      };
    });
  };

  search.oninput = drawList;
  document.getElementById("pickerCloseBtn").onclick = () => { box.style.display = "none"; };
  drawList();
  if (!allGearLoaded) {
    loadAllGearCatalog().then(() => {
      if (box.style.display !== "none") drawList();
    });
  }
  search.focus();
}

function renderPaperdollAnd3D() {
  const previewId = state.previewNext && state.topUpgrade ? state.topUpgrade.id : null;
  const eq = buildEquipment(previewId);
  const bonuses = sumEquipmentBonuses(eq);

  // Render authentic 11-slot OSRS Worn Equipment grid
  const slotMap = [
    ["head", "Head"], ["cape", "Cape"], ["neck", "Neck"], ["ammo", "Ammo"],
    ["weapon", "Weapon"], ["body", "Body"], ["offhand", "Shield"],
    ["legs", "Legs"], ["hands", "Hands"], ["boots", "Feet"], ["ring", "Ring"]
  ];
  const previewSlot = previewId && state.topUpgrade ? state.topUpgrade.slot : null;
  for (const [key, label] of slotMap) {
    const el = document.getElementById("slot_" + key);
    if (!el) continue;
    const item = eq[key];
    el.classList.toggle("slot-preview", Boolean(previewSlot && previewSlot === key));
    el.style.cursor = "pointer";
    if (item && item.icon) {
      el.innerHTML = `<img src="${wikiIconUrl(item.icon)}" alt="${item.name}" title="${item.name} (Click to swap)" onerror="this.style.opacity=0.2" />`;
      el.title = `${label}: ${item.name} (Click to change)`;
    } else {
      el.innerHTML = `<span class="slot-empty">${label}</span>`;
      el.title = `${label}: Empty (Click to equip)`;
    }
    el.onclick = () => openSlotPicker(key, label, eq[key]);
  }

  // Render equipment stats summary
  document.getElementById("eqStatsLine").innerHTML = `
    <span>Atk <strong>+${bonuses.atk}</strong></span>
    <span>Str <strong>+${bonuses.str}</strong></span>
    <span>Rng <strong>+${bonuses.rngAtk}</strong></span>
    <span>Mag <strong>+${bonuses.magAtk}</strong></span>
    <span>Pray <strong>+${bonuses.pray}</strong></span>
  `;

  const lbl = document.getElementById("charLoadoutTag");
  if (lbl) {
    if (previewId && state.topUpgrade) {
      lbl.textContent = "Previewing: " + state.topUpgrade.name;
      lbl.style.color = "var(--green)";
    } else if (state.presetGear !== "owned") {
      lbl.textContent = "Preset: " + state.presetGear.toUpperCase();
      lbl.style.color = "var(--orange)";
    } else {
      lbl.textContent = (state.rsn ? state.rsn + "'s Gear" : "Your Worn Gear") + " (" + state.owned.size + "/24)";
      lbl.style.color = "var(--yellow)";
    }
  }

  // Sync 3D viewer: attach the upgrade preview directly onto the user's real 3D character!
  if (viewer) {
    viewer.setUpgradePreview(previewId && state.topUpgrade ? state.topUpgrade : null);
  }
}

function renderBossDps() {
  const boss = BOSSES.find((b) => b.id === state.selectedBoss) || BOSSES[0];
  const curEq = buildEquipment(null);
  const curDps = calculateBossDps(state.skills, state.owned, curEq, boss);

  const nextUpg = state.topUpgrade && !state.owned.has(state.topUpgrade.id) ? state.topUpgrade : null;
  let deltaHtml = `<span class="dps-pill">All milestones unlocked</span>`;

  if (nextUpg) {
    const nextOwned = new Set(state.owned);
    nextOwned.add(nextUpg.id);
    const nextEq = buildEquipment(nextUpg.id);
    const nextDps = calculateBossDps(state.skills, nextOwned, nextEq, boss);
    const pctGain = curDps.dps > 0 ? ((nextDps.dps - curDps.dps) / curDps.dps) * 100 : 0;
    const gainText = pctGain > 0.5
      ? `+${pctGain.toFixed(1)}% DPS (${curDps.dps} -> ${nextDps.dps})`
      : `Utility / Tank Upgrade (DPS: ${curDps.dps})`;
    deltaHtml = `<span class="dps-pill ${pctGain > 0.5 ? "dps-up" : ""}">With ${nextUpg.name.split(" (")[0]}: <strong>${gainText}</strong></span>`;
  }

  document.getElementById("dpsNumbers").innerHTML = `
    <div class="dps-stat"><small>Current DPS</small><strong>${curDps.dps}</strong></div>
    <div class="dps-stat"><small>Max Hit</small><strong>${curDps.maxHit}</strong></div>
    <div class="dps-stat"><small>Accuracy</small><strong>${curDps.accPct}%</strong></div>
    <div class="dps-stat"><small>Avg Kill</small><strong>${curDps.ttkSec}s</strong></div>
  `;
  document.getElementById("dpsDeltaRow").innerHTML = deltaHtml;
  state.lastBossDps = { boss, curDps, nextUpg };
}

function simulateHitSplats() {
  const info = state.lastBossDps;
  if (!info) return;
  const { boss, curDps, nextUpg } = info;
  const row = document.getElementById("splatRow");
  row.style.display = "flex";
  row.innerHTML = "";

  const acc = (curDps.accPct || 60) / 100;
  const maxH = Math.max(1, curDps.maxHit || 25);
  for (let i = 0; i < 6; i++) {
    const hit = Math.random() > acc ? 0 : Math.floor(1 + Math.random() * maxH);
    const sp = document.createElement("span");
    sp.className = "hitsplat " + (hit === 0 ? "splat-blue" : "splat-red");
    sp.textContent = hit;
    row.appendChild(sp);
  }
  const gphMap = { vorkath: 3.8, bandos: 3.2, toa: 5.5, zulrah: 3.1, olm: 6.2 };
  const gph = gphMap[boss.id] || 3.0;
  let grindNote = `Est. ${gph.toFixed(1)}M GP/h at ${boss.name}`;
  if (nextUpg && !state.owned.has(nextUpg.id)) {
    const rem = Math.max(0, getUpgradeCost(nextUpg) - (Number(state.cashM) || 0) * 1e6);
    if (rem > 0) {
      const hrs = rem / (gph * 1e6);
      grindNote = `~${hrs.toFixed(1)}h at ${boss.name} (${gph}M/h) to afford ${nextUpg.name.split(" (")[0]}!`;
    } else {
      grindNote = `You can afford ${nextUpg.name.split(" (")[0]} right now!`;
    }
  }
  const note = document.createElement("span");
  note.style.cssText = "font-size:0.78rem;color:var(--yellow);font-weight:700;margin-left:6px;";
  note.textContent = grindNote;
  row.appendChild(note);
}

function getAccountTier(sum) {
  if ((sum.bossKcs.tzkal_zuk || 0) >= 1 || sum.owned.has("inferno") || sum.total >= 2200) return "ZUK TIER";
  if (sum.total >= 2000 || sum.raidKcs >= 50 || sum.owned.size >= 18) return "TORVA TIER";
  if (sum.total >= 1700 || sum.totalBossKc >= 300 || sum.owned.size >= 12) return "DRAGON TIER";
  if (sum.total >= 1300 || sum.combat >= 95) return "RUNE TIER";
  if (sum.total >= 900) return "ADAMANT TIER";
  return "BRONZE TIER";
}

function renderTopBadges() {
  const sum = getAccountSummary();
  document.getElementById("badgeTier").textContent = getAccountTier(sum);
  document.getElementById("badgeCombat").textContent = "CB " + sum.combat;
  document.getElementById("badgeTotal").textContent = "Total " + sum.total.toLocaleString();
  if (state.wikiSync) {
    document.getElementById("badgeWikiSync").style.display = "inline-block";
    document.getElementById("badgeWikiSync").textContent = `WikiSync: ${state.wikiSync.questsDone} Quests | ${state.wikiSync.combatAchievements} CAs`;
  }

  for (const k of ["attack", "strength", "defence", "ranged", "prayer", "magic", "slayer", "construction"]) {
    const inp = document.getElementById("stat_" + k);
    if (inp && document.activeElement !== inp) inp.value = state.skills[k];
  }
  const cashInp = document.getElementById("cashInput");
  if (cashInp && document.activeElement !== cashInp) cashInp.value = state.cashM;
  const modeSel = document.getElementById("modeSelect");
  if (modeSel) modeSel.value = state.accountMode;
}

function renderUpgrades() {
  const budgetGp = (Number(state.cashM) || 0) * 1e6;
  const ranked = UPGRADES.map((u) => {
    const cost = getUpgradeCost(u);
    const missing = meetsReqs(u.req);
    const hasKc = u.kcBoss && (state.bossKcs[u.kcBoss] || 0) > 0;
    const owned = state.owned.has(u.id) || hasKc;
    if (hasKc) state.owned.add(u.id);

    const affordable = state.accountMode === "ironman" || cost === 0 || cost <= budgetGp;
    let score = u.roi * 1.1 + u.impact * 0.6;
    if (missing.length === 0) score += 35;
    else score -= missing.length * 18;
    if (affordable) score += 28;
    else score -= 22;
    if (owned) score -= 500;

    return { ...u, cost, missing, owned, affordable, score };
  }).sort((a, b) => b.score - a.score);

  const nextBest = ranked.find((u) => !u.owned) || ranked[0];
  state.topUpgrade = nextBest;

  const ownedCount = ranked.filter((u) => u.owned).length;
  const remGp = ranked.filter((u) => !u.owned).reduce((a, u) => a + u.cost, 0);
  const pct = Math.round((ownedCount / UPGRADES.length) * 100);
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("progressLabel").textContent = `${ownedCount} / ${UPGRADES.length} Milestones (${pct}%)`;
  document.getElementById("remainingGpLabel").textContent = "Remaining: " + fmtGp(remGp);

  const hero = document.getElementById("heroUpgradeCard");
  if (nextBest && !nextBest.owned) {
    const reqText = nextBest.missing.length === 0
      ? `<span class="pill pill-green">Stats Ready</span>`
      : `<span class="pill pill-red">Needs: ${nextBest.missing.map((m) => `${m.req} ${m.skill}`).join(", ")}</span>`;
    const budgetTag = nextBest.affordable
      ? `<span class="pill pill-green">In Budget</span>`
      : `<span class="pill pill-orange">Save ${fmtGp(nextBest.cost - budgetGp)}</span>`;

    hero.innerHTML = `
      <div class="hero-top">
        <div class="item-slot-lg"><img src="${WIKI_BASE}${nextBest.icon}" alt="${nextBest.name}" onerror="this.style.opacity=0.25" /></div>
        <div style="flex:1;">
          <div class="hero-kicker">#1 RECOMMENDED NEXT UPGRADE</div>
          <h2 class="hero-title">${nextBest.name}</h2>
          <div class="pill-row">
            <span class="pill pill-gold">${fmtGp(nextBest.cost)}</span>
            ${reqText}
            ${budgetTag}
          </div>
        </div>
      </div>
      <p class="hero-why">${nextBest.why}</p>
      <div class="hero-actions">
        <button class="btn-osrs" id="heroMarkOwnedBtn">Mark Owned</button>
        <button class="btn-secondary" id="heroPreviewBtn">${state.previewNext ? "Exit Preview" : "Preview Equipped"}</button>
      </div>
    `;
    document.getElementById("heroMarkOwnedBtn").onclick = () => {
      state.owned.add(nextBest.id);
      state.previewNext = false;
      saveLocal();
      document.getElementById("tryZezimaBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "Woox";
    fetchAccount("Woox");
  });
  document.getElementById("tryBoatyBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "B0aty";
    fetchAccount("B0aty");
  });

  renderAll();
    };
    document.getElementById("heroPreviewBtn").onclick = () => {
      state.presetGear = "owned";
      state.previewNext = !state.previewNext;
      document.getElementById("tryZezimaBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "Woox";
    fetchAccount("Woox");
  });
  document.getElementById("tryBoatyBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "B0aty";
    fetchAccount("B0aty");
  });

  renderAll();
    };
  } else {
    hero.innerHTML = `<div class="hero-kicker">ALL 24 MILESTONES COMPLETE</div><h2 class="hero-title">Endgame Progression Complete!</h2>`;
  }

  const listEl = document.getElementById("upgradeList");
  const filtered = ranked.filter((u) => state.styleFilter === "all" || u.style === state.styleFilter);
  listEl.innerHTML = filtered.map((u) => {
    const reqBadge = u.missing.length === 0
      ? `<span class="mini-tag tag-ok">Ready</span>`
      : `<span class="mini-tag tag-miss">${u.missing.map((m) => `${m.cur}/${m.req} ${m.skill.slice(0, 4)}`).join(", ")}</span>`;
    return `
      <div class="upg-row ${u.owned ? "upg-owned" : ""}">
        <div class="item-slot-sm"><img src="${WIKI_BASE}${u.icon}" alt="${u.name}" onerror="this.style.opacity=0.25" /></div>
        <div class="upg-info">
          <div class="upg-name">${u.name} <span class="tier-chip">${u.tier}</span></div>
          <div class="upg-meta">${fmtGp(u.cost)} ${reqBadge}</div>
          <div class="upg-desc">${u.why}</div>
        </div>
        <button class="btn-check ${u.owned ? "checked" : ""}" data-id="${u.id}">${u.owned ? "Owned" : "Mark Owned"}</button>
      </div>
    `;
  }).join("");

  listEl.querySelectorAll(".btn-check").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.id;
      if (state.owned.has(id)) state.owned.delete(id);
      else state.owned.add(id);
      state.presetGear = "owned";
      saveLocal();
      document.getElementById("tryZezimaBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "Woox";
    fetchAccount("Woox");
  });
  document.getElementById("tryBoatyBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "B0aty";
    fetchAccount("B0aty");
  });

  renderAll();
    };
  });
}

function renderRoadmapAndAchievements() {
  const rf = state.roadFilter || "all";

  // Evaluate First-Kills cleanly (short badge + neat skill pills underneath so text NEVER overflows!)
  const fkEval = FIRST_KILLS.map((fk) => {
    const kc = state.bossKcs[fk.kcKey] || 0;
    const missing = meetsReqs(fk.reqs);
    const status = kc > 0 ? "done" : missing.length === 0 ? "ready" : "locked";
    const badgeTxt = kc > 0 ? `DONE: ${kc.toLocaleString()} KC` : missing.length === 0 ? "READY NOW!" : `${missing.length} STATS NEEDED`;
    return { ...fk, kc, missing, status, badgeTxt };
  });

  // Evaluate Quests cleanly
  const qMap = state.wikiSync?.questsMap || {};
  const qEval = QUESTS.map((q) => {
    const completedViaWikiSync = qMap[q.name] === 2;
    const entries = Object.entries(q.reqs);
    const met = entries.filter(([k, v]) => (Number(state.skills[k]) || 1) >= v).length;
    const pct = Math.round((met / entries.length) * 100);
    const status = completedViaWikiSync ? "done" : met === entries.length ? "ready" : "locked";
    const badgeTxt = completedViaWikiSync ? "COMPLETED" : met === entries.length ? "STATS READY" : `${pct}% Ready`;
    return { ...q, entries, pct, status, badgeTxt, completedViaWikiSync };
  });

  // Evaluate Achievements
  const sum = getAccountSummary();
  const aEval = ACHIEVEMENTS.map((a) => ({ ...a, unlocked: a.check(sum), pct: a.prog(sum) }));

  // Smart "Your Next 3 Immediate Account Goals" summary row
  const nextBoss = fkEval.find((x) => x.status === "ready") || fkEval.find((x) => x.status === "locked") || fkEval[fkEval.length - 1];
  const nextQuest = qEval.filter((x) => x.status !== "done").sort((a, b) => b.pct - a.pct)[0];
  const nextAch = aEval.filter((x) => !x.unlocked).sort((a, b) => b.pct - a.pct)[0];

  document.getElementById("nextGoalsRow").innerHTML = `
    <div class="goal-box">
      <small>Next Boss Milestone</small>
      <strong>${nextBoss ? nextBoss.boss : "All Bosses Cleared"}</strong>
      <span>${nextBoss ? (nextBoss.status === "ready" ? "Your stats are ready right now (" + nextBoss.gph + ")" : nextBoss.missing.length + " skills away from " + nextBoss.gph) : "Endgame PvM complete"}</span>
    </div>
    <div class="goal-box">
      <small>Closest Grandmaster Quest</small>
      <strong>${nextQuest ? nextQuest.name : "All Major Quests Done"}</strong>
      <span>${nextQuest ? nextQuest.pct + "% skill requirements met (" + nextQuest.unlock + ")" : "Quest Cape tier"}</span>
    </div>
    <div class="goal-box">
      <small>Closest Achievement</small>
      <strong>${nextAch ? nextAch.title : "All 18 Unlocked"}</strong>
      <span>${nextAch ? nextAch.pct + "% progress: " + nextAch.desc : "100% Trophy Wall"}</span>
    </div>
  `;

  // 1. First-Kill Timeline
  const fkFiltered = fkEval.filter((x) => rf === "all" || x.status === rf);
  document.getElementById("firstKillGrid").innerHTML = fkFiltered.map((fk) => {
    const cls = fk.status === "done" ? "status-done" : fk.status === "ready" ? "status-ready" : "status-locked";
    const reqPills = Object.entries(fk.reqs).map(([k, v]) => {
      const cur = Number(state.skills[k]) || 1;
      const ok = fk.kc > 0 || cur >= v;
      return `<span class="skill-pill ${ok ? "sp-ok" : "sp-miss"}">${k.slice(0, 4).toUpperCase()} ${cur}/${v}</span>`;
    }).join("");
    return `
      <div class="road-card ${cls}">
        <div class="road-head">
          <div class="item-slot-sm"><img src="${WIKI_BASE}${fk.icon}" alt="${fk.boss}" onerror="this.style.opacity=0.25" /></div>
          <div class="road-head-body">
            <div class="road-stage">${fk.stage} &bull; ${fk.gph}</div>
            <div class="road-title">${fk.boss}</div>
          </div>
          <span class="road-badge ${cls}">${fk.badgeTxt}</span>
        </div>
        <div class="skill-pill-row">${reqPills}</div>
        <p class="road-tip">${fk.gearTip}</p>
      </div>
    `;
  }).join("") || `<div style="color:var(--muted);font-size:0.84rem;">No bosses match this filter.</div>`;

  // 2. Quest Readiness
  const qFiltered = qEval.filter((x) => rf === "all" || x.status === rf);
  document.getElementById("questGrid").innerHTML = qFiltered.map((q) => {
    const cls = q.status === "done" ? "status-done" : q.status === "ready" ? "status-ready" : "status-locked";
    const pills = q.entries.map(([k, v]) => {
      const cur = Number(state.skills[k]) || 1;
      const ok = q.completedViaWikiSync || cur >= v;
      return `<span class="skill-pill ${ok ? "sp-ok" : "sp-miss"}">${k.slice(0, 4).toUpperCase()} ${cur}/${v}</span>`;
    }).join("");
    return `
      <div class="road-card ${cls}">
        <div class="road-head">
          <div class="item-slot-sm"><img src="${WIKI_BASE}${q.icon}" alt="${q.name}" onerror="this.style.opacity=0.25" /></div>
          <div class="road-head-body">
            <div class="road-stage">${q.stage} &bull; ${q.unlock}</div>
            <div class="road-title">${q.name}</div>
          </div>
          <span class="road-badge ${cls}">${q.badgeTxt}</span>
        </div>
        <div class="skill-pill-row">${pills}</div>
        <p class="road-tip">${q.tip}</p>
      </div>
    `;
  }).join("") || `<div style="color:var(--muted);font-size:0.84rem;">No quests match this filter.</div>`;

  // 3. Achievements
  const unlockedCount = aEval.filter((a) => a.unlocked).length;
  const totalPct = Math.round((unlockedCount / aEval.length) * 100);
  document.getElementById("achScoreText").textContent = `${unlockedCount} / ${aEval.length} Unlocked (${totalPct}%)`;
  document.getElementById("achProgressFill").style.width = totalPct + "%";

  const filtered = aEval.filter((a) => state.achFilter === "all" || a.cat === state.achFilter);
  document.getElementById("achGrid").innerHTML = filtered.map((a) => `
    <div class="ach-card ${a.unlocked ? "ach-unlocked" : ""}">
      <div class="ach-top">
        <div class="item-slot-sm"><img src="${WIKI_BASE}${a.icon}" alt="${a.title}" onerror="this.style.opacity=0.25" /></div>
        <div style="flex:1;min-width:0;">
          <div class="ach-cat">${a.cat}</div>
          <div class="ach-title">${a.title}</div>
        </div>
        <span class="ach-state">${a.unlocked ? "DONE" : a.pct + "%"}</span>
      </div>
      <div class="ach-desc">${a.desc}</div>
      <div class="mini-bar"><div class="mini-bar-fill" style="width:${a.unlocked ? 100 : a.pct}%"></div></div>
    </div>
  `).join("");
}

function renderFlipCalcBar() {
  const bar = document.getElementById("flipCalcBar");
  const r = state.selectedFlip;
  if (!bar || !r) return;
  bar.style.display = "flex";
  const defQty = r.limit > 0 ? Math.min(r.limit, 10) : 5;
  bar.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;">
      <div class="item-slot-sm"><img src="${WIKI_BASE}${r.icon}" alt="${r.name}" onerror="this.style.opacity=0.2" /></div>
      <div>
        <strong style="color:var(--yellow);">${r.name}</strong>
        <div style="font-size:0.76rem;color:var(--muted);">Buy ${fmtGp(r.low)} &rarr; Sell ${fmtGp(r.high)} (2% Tax: ${fmtGp(r.tax)})</div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
      <label style="font-size:0.78rem;color:var(--muted);">Qty:</label>
      <input id="calcQtyInput" class="osrs-input" type="number" min="1" max="${r.limit || 10000}" value="${defQty}" style="width:76px;padding:5px 8px;" />
      <span id="calcOutText" style="color:var(--green);font-weight:800;"></span>
      <button id="closeCalcBtn" class="btn-secondary" style="padding:4px 8px;font-size:0.75rem;">Close</button>
    </div>
  `;
  const updateCalc = () => {
    const q = Math.max(1, Number(document.getElementById("calcQtyInput").value) || 1);
    document.getElementById("calcOutText").textContent = `Cost: ${fmtGp(r.low * q)} | Net Profit: +${fmtGp(r.margin * q)}`;
  };
  document.getElementById("calcQtyInput").oninput = updateCalc;
  document.getElementById("closeCalcBtn").onclick = () => { state.selectedFlip = null; bar.style.display = "none"; };
  updateCalc();
}

function renderGePulseAndFlips() {
  const bond = state.gePrices[13190];
  if (bond) document.getElementById("bondPriceEl").textContent = fmtGp(bond.high || bond.low);

  const search = (document.getElementById("flipSearch")?.value || "").trim().toLowerCase();
  const maxBudget = Number(document.getElementById("flipBudget")?.value || 0);

  const rows = [];
  for (const item of state.geMapping) {
    if (item.id === 13190) continue; // Bond has 10% conversion fee
    const p = state.gePrices[item.id];
    const v = state.geVolumes[item.id];
    if (!p || !p.high || !p.low || p.high <= p.low) continue;
    const vol = (v?.highPriceVolume || 0) + (v?.lowPriceVolume || 0);
    if (vol < 20) continue;

    const tax = p.high < 50 ? 0 : Math.min(5000000, Math.floor(p.high * 0.02));
    const margin = p.high - p.low - tax;
    if (margin <= 0) continue;

    const roi = (margin / p.low) * 100;
    if (roi > 25) continue;
    const limit = item.limit || 0;
    const maxProfit = limit > 0 ? margin * Math.min(limit, vol) : 0;

    if (search && !item.name.toLowerCase().includes(search)) continue;
    if (maxBudget > 0 && p.low > maxBudget) continue;
    if (state.geChip === "highvol" && vol < 100) continue;
    if (state.geChip === "budget" && p.low > 5000000) continue;
    if (state.geChip === "highmargin" && margin < 100000) continue;
    if (state.geChip === "whale" && margin < 500000) continue;

    rows.push({
      id: item.id, name: item.name, icon: item.icon ? item.icon.replace(/ /g, "_") : "",
      low: p.low, high: p.high, tax, margin, roi, vol, limit, maxProfit,
      score: Math.log10(vol + 1) * Math.sqrt(margin) * Math.min(roi, 15)
    });
  }

  const col = state.geSortCol;
  const dir = state.geSortDir === "asc" ? 1 : -1;
  rows.sort((a, b) => {
    if (col === "name") return a.name.localeCompare(b.name) * dir;
    return ((a[col] || 0) - (b[col] || 0)) * dir;
  });

  // Update clickable column header sort indicators
  document.querySelectorAll("#flipTable th[data-sort]").forEach((th) => {
    const k = th.dataset.sort;
    const base = th.dataset.label || th.textContent.replace(/ [▲▼]$/, "");
    th.dataset.label = base;
    if (k === col) {
      th.classList.add("sort-active");
      th.textContent = base + (dir === -1 ? " ▼" : " ▲");
    } else {
      th.classList.remove("sort-active");
      th.textContent = base;
    }
  });

  const pulseEl = document.getElementById("gePulseCards");
  if (pulseEl) {
    const top4 = rows.slice(0, 4);
    pulseEl.innerHTML = top4.map((r, idx) => `
      <div class="pulse-mini-card" data-idx="${idx}">
        <div class="pulse-top">
          <div class="item-slot-sm"><img src="${WIKI_BASE}${r.icon}" alt="${r.name}" onerror="this.style.opacity=0.2" /></div>
          <div style="min-width:0;flex:1;">
            <div class="pulse-mini-name">${r.name}</div>
            <div class="pulse-mini-profit">+${fmtGp(r.margin)} <span style="color:var(--yellow);font-size:0.78rem;">(${r.roi.toFixed(1)}%)</span></div>
          </div>
        </div>
        <div class="pulse-mini-sub">Buy ${fmtGp(r.low)} &rarr; Sell ${fmtGp(r.high)}</div>
        <div class="pulse-mini-sub">1h Vol: <strong style="color:var(--blue);">${r.vol.toLocaleString()}</strong> &bull; Limit: ${r.limit || "-"}</div>
      </div>
    `).join("");
    pulseEl.querySelectorAll(".pulse-mini-card").forEach((card) => {
      card.onclick = () => {
        state.selectedFlip = top4[Number(card.dataset.idx)];
        renderFlipCalcBar();
      };
    });
  }

  const shown = rows.slice(0, 50);
  const tbody = document.getElementById("flipTableBody");
  tbody.innerHTML = shown.map((r, idx) => `
    <tr data-row="${idx}" style="cursor:pointer;">
      <td>
        <div class="tbl-item-cell">
          <div class="tbl-item-icon"><img src="${WIKI_BASE}${r.icon}" alt="${r.name}" onerror="this.style.opacity=0.2" /></div>
          <strong>${r.name}</strong>
        </div>
      </td>
      <td>${fmtGp(r.low)}</td>
      <td>${fmtGp(r.high)}</td>
      <td style="color:var(--green);font-weight:bold;">+${fmtGp(r.margin)}</td>
      <td style="color:var(--yellow);">${r.roi.toFixed(1)}%</td>
      <td style="color:var(--blue);">${r.vol.toLocaleString()}</td>
      <td style="color:var(--orange);">${r.maxProfit > 0 ? fmtGp(r.maxProfit) : "-"}</td>
    </tr>
  `).join("") || `<tr><td colspan="7" style="text-align:center;color:var(--muted);">No flips match your filters.</td></tr>`;

  tbody.querySelectorAll("tr[data-row]").forEach((tr) => {
    tr.onclick = () => {
      state.selectedFlip = shown[Number(tr.dataset.row)];
      renderFlipCalcBar();
    };
  });
}

async function fetchGeData() {
  try {
    const [latestRes, mapRes, hourRes] = await Promise.all([
      fetch("https://prices.runescape.wiki/api/v1/osrs/latest"),
      fetch("https://prices.runescape.wiki/api/v1/osrs/mapping"),
      fetch("https://prices.runescape.wiki/api/v1/osrs/1h")
    ]);
    state.gePrices = (await latestRes.json()).data || {};
    state.geMapping = await mapRes.json();
    state.geVolumes = (await hourRes.json()).data || {};
    document.getElementById("tryZezimaBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "Woox";
    fetchAccount("Woox");
  });
  document.getElementById("tryBoatyBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "B0aty";
    fetchAccount("B0aty");
  });

  renderAll();
  } catch (err) {
    console.error("GE fetch error:", err);
  }
}

async function fetchAccount(rsn) {
  const clean = rsn.trim();
  if (!clean) return;
  const statusEl = document.getElementById("hiscoreStatus");
  statusEl.textContent = `Syncing live OSRS Hiscores & RuneLite WikiSync for "${clean}"...`;
  statusEl.style.color = "var(--orange)";

  try {
    // Parallel fetch: Wise Old Man (live Jagex Hiscores + Boss KCs) + RuneLite WikiSync (Quests, Diaries, CAs!)
    const womPromise = fetch(`https://api.wiseoldman.net/v2/players/${encodeURIComponent(clean)}`, { method: "POST" })
      .then((r) => r.ok ? r : fetch(`https://api.wiseoldman.net/v2/players/${encodeURIComponent(clean)}`));
    const wikiPromise = fetch(`https://sync.runescape.wiki/runelite/player/${encodeURIComponent(clean)}/STANDARD`).catch(() => null);

    const [womRes, wikiRes] = await Promise.all([womPromise, wikiPromise]);
    if (!womRes.ok) throw new Error("Player not found on OSRS Hiscores");

    const data = await womRes.json();
    const snap = data.latestSnapshot?.data;
    if (!snap?.skills) throw new Error("No skill snapshot returned");

    state.rsn = data.displayName || clean;
    state.accountMode = (data.type && data.type !== "regular") ? "ironman" : "main";
    state.skillXp = {};
    for (const k of SKILL_LIST) {
      if (snap.skills[k]?.level) state.skills[k] = snap.skills[k].level;
      if (snap.skills[k]?.experience > 0) state.skillXp[k] = snap.skills[k].experience;
    }
    state.totalXp = snap.skills.overall?.experience || 0;
    state.ehp = Number(data.ehp) || 0;
    state.ehb = Number(data.ehb) || 0;
    state.bossKcs = {};
    if (snap.bosses) {
      for (const [bKey, bVal] of Object.entries(snap.bosses)) {
        if (bVal?.kills > 0) state.bossKcs[bKey] = bVal.kills;
      }
    }

    // Parse RuneLite WikiSync if available
    state.wikiSync = null;
    if (wikiRes && wikiRes.ok) {
      const wd = await wikiRes.json();
      const qMap = wd.quests || {};
      const qDone = Object.values(qMap).filter((v) => v === 2).length;
      state.wikiSync = {
        questsDone: qDone,
        questsTotal: Object.keys(qMap).length,
        questsMap: qMap,
        combatAchievements: (wd.combat_achievements || []).length,
        clogCount: wd.collectionLogItemCount || 0
      };
      // Auto-mark quest-locked upgrades when WikiSync confirms quest completion!
      if (qMap["Recipe for Disaster"] === 2) state.owned.add("bgloves");
      if (qMap["Monkey Madness I"] === 2) state.owned.add("d_scim");
      if (qMap["The Fremennik Isles"] === 2) state.owned.add("neitiznot");
    }

    const url = new URL(window.location.href);
    url.searchParams.set("rsn", state.rsn);
    window.history.replaceState({}, "", url.toString());

    document.getElementById("rsnInput").value = state.rsn;
    const wikiNote = state.wikiSync
      ? ` + WikiSync (${state.wikiSync.questsDone} Quests, ${state.wikiSync.combatAchievements} CAs)`
      : " (Tip: install RuneLite WikiSync for automatic Quest & Diary sync!)";
    statusEl.textContent = `Synced ${state.rsn}${wikiNote}`;
    statusEl.style.color = "var(--green)";
    saveLocal();
    window.dispatchEvent(new CustomEvent("account-synced", { detail: { rsn: state.rsn, skills: { ...state.skills }, bossKcs: state.bossKcs, wikiSync: state.wikiSync } }));
    document.getElementById("tryZezimaBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "Woox";
    fetchAccount("Woox");
  });
  document.getElementById("tryBoatyBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "B0aty";
    fetchAccount("B0aty");
  });

  renderAll();
  } catch (err) {
    statusEl.textContent = `Could not sync "${clean}": ${err.message}`;
    statusEl.style.color = "var(--red)";
  }
}

function renderAccountDna() {
  const hero = document.getElementById("dnaHeroBox");
  const grid = document.getElementById("dnaStatsGrid");
  const realBox = document.getElementById("dnaRealityBox");
  const legBox = document.getElementById("dnaLegendsBox");
  if (!hero || !grid || !realBox || !legBox) return;

  const sum = getAccountSummary();
  const dna = analyzeAccountDna(state, sum);

  hero.innerHTML = `
    <div style="flex:1;min-width:240px;">
      <div class="hero-kicker">ACCOUNT ARCHETYPE &bull; ${dna.displayName.toUpperCase()}</div>
      <div class="hero-title" style="color:${dna.badgeColor};">${dna.archetype}</div>
      <p class="hero-why" style="font-size:0.96rem;margin-bottom:8px;">&ldquo;${dna.roast}&rdquo;</p>
      <div class="pill-row">
        <span class="pill pill-gold">Total XP: ${dna.totalXpFmt}</span>
        <span class="pill pill-green">Est. ~${dna.estHours.toLocaleString()} hrs (${dna.estDays} days)</span>
        <span class="pill pill-orange">${dna.uniqueBosses} Unique Bosses Slain</span>
      </div>
    </div>
  `;

  grid.innerHTML = `
    <div class="goal-box">
      <small>Crown Jewel Skill</small>
      <strong>${dna.crown.name} (${dna.crown.lv})</strong>
      <span>${dna.crownSharePct.toFixed(1)}% of your entire account XP lives in this one skill.</span>
    </div>
    <div class="goal-box" style="border-color:var(--orange);">
      <small style="color:var(--orange);">Most Neglected Skill</small>
      <strong style="color:var(--orange);">${dna.shame.name} (${dna.shame.lv})</strong>
      <span>${dna.shameNote}</span>
    </div>
    <div class="goal-box">
      <small>Real-Life Time Scale</small>
      <strong>${dna.lotrWatches.toLocaleString()}x LOTR Trilogies</strong>
      <span>Or enough time to fly around the Earth ${dna.flightsAroundEarth.toLocaleString()} times.</span>
    </div>
    <div class="goal-box">
      <small>Boss Empire</small>
      <strong>${dna.topBoss ? `${dna.topBoss.name} (${dna.topBoss.kc.toLocaleString()} KC)` : "No Boss KCs Yet"}</strong>
      <span>${sum.totalBossKc.toLocaleString()} total boss kills across ${dna.uniqueBosses} bosses.</span>
    </div>
  `;

  realBox.innerHTML = `
    <div class="progress-wrap">
      <div class="progress-head">
        <span>Total Level Progress (${sum.total.toLocaleString()} / 2,277)</span>
        <span style="color:var(--yellow);">${dna.levelPct.toFixed(1)}%</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, dna.levelPct).toFixed(1)}%;"></div></div>
    </div>
    <div class="progress-wrap" style="margin-bottom:6px;">
      <div class="progress-head">
        <span>REAL XP Progress to Max Cape (299.8M XP)</span>
        <span style="color:var(--red);">${dna.xpPctToMax.toFixed(1)}%</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, dna.xpPctToMax).toFixed(1)}%;background:linear-gradient(90deg,#ff5247,#ff981f);"></div></div>
    </div>
    <p style="margin:6px 0 0;font-size:0.82rem;color:var(--muted);">
      Because OSRS XP doubles every 7 levels, level 92 is only halfway to 99. Level-wise you look <strong>${dna.levelPct.toFixed(0)}%</strong> maxed, while XP-wise you are <strong>${dna.xpPctToMax.toFixed(1)}%</strong> of the way there.
    </p>
  `;

  legBox.innerHTML = `
    <div class="progress-wrap">
      <div class="progress-head">
        <span>vs Zezima's Historic 1 Billion XP Milestone</span>
        <span style="color:var(--yellow);">${dna.zezimaPct.toFixed(2)}% of a Zezima</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(1, dna.zezimaPct).toFixed(2)}%;"></div></div>
    </div>
    <div class="progress-wrap" style="margin-bottom:0;">
      <div class="progress-head">
        <span>vs Lynx Titan's 4.6 Billion XP (200M All Skills)</span>
        <span style="color:var(--blue);">${dna.lynxPct.toFixed(2)}% of a Lynx Titan</span>
      </div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(1, dna.lynxPct).toFixed(2)}%;background:linear-gradient(90deg,#5bc0ff,#00e676);"></div></div>
    </div>
  `;

  const copyBtn = document.getElementById("copyDnaBtn");
  if (copyBtn) {
    copyBtn.onclick = () => {
      navigator.clipboard?.writeText(dna.discordText);
      copyBtn.textContent = "Copied DNA!";
      setTimeout(() => { copyBtn.textContent = "Copy DNA for Discord"; }, 1800);
    };
  }
}

const MANUAL_QUESTS_KEY = "osrs_manual_quests_v1";
let manualQuests = new Set();
let activeTrainingMode = "afk";
let selectedGuideSkill = "strength";

function loadManualQuests() {
  try {
    const raw = localStorage.getItem(MANUAL_QUESTS_KEY);
    if (raw) manualQuests = new Set(JSON.parse(raw));
  } catch (_) {}
}

function toggleManualQuest(qName) {
  if (!qName) return;
  if (manualQuests.has(qName)) manualQuests.delete(qName);
  else manualQuests.add(qName);
  try { localStorage.setItem(MANUAL_QUESTS_KEY, JSON.stringify([...manualQuests])); } catch (_) {}
  renderTrainingGuide();
}

function renderTrainingGuide() {
  const hero = document.getElementById("trainingHeroBanner");
  const dyn = document.getElementById("trainingDynamicArea");
  const skGrid = document.getElementById("skillPickerGrid");
  const skBox = document.getElementById("skillDetailBox");
  if (!hero || !dyn || !skGrid || !skBox) return;

  const afkFeed = getPersonalizedAfkFeed(state, manualQuests);
  const gpFeed = getPersonalizedMoneyFeed(state, manualQuests);
  const qFeed = getPersonalizedQuestFeed(state, manualQuests);

  const topAfk = afkFeed.find((x) => x.fullyUnlocked) || afkFeed[0];
  const topGp = gpFeed.find((x) => x.fullyUnlocked) || gpFeed[0];
  const topQuest = qFeed.find((x) => !x.done);
  const nameTag = state.rsn ? state.rsn.toUpperCase() : "YOUR ACCOUNT";

  hero.innerHTML = `
    <div style="flex:1;min-width:240px;">
      <div class="hero-kicker">PERSONALIZED ACTION PLAN &bull; ${nameTag}</div>
      <div class="hero-title" style="font-size:1.18rem;">
        Best AFK: <span style="color:var(--green);">${topAfk ? topAfk.title : "Gemstone Crab"}</span>
      </div>
      <p class="hero-why" style="font-size:0.9rem;margin-bottom:8px;">
        Top Money Maker: <strong style="color:var(--yellow);">${topGp ? `${topGp.title} (${topGp.gpHr})` : "Herb Runs"}</strong>.
        ${topQuest ? `Highest-impact next quest: <strong style="color:var(--orange);">${topQuest.name}</strong> (${topQuest.time}).` : "All major account unlock quests completed!"}
      </p>
      <div class="pill-row">
        <span class="pill pill-green">${state.wikiSync ? `WikiSync Active (${state.wikiSync.questsDone} Quests)` : "Click 'Mark Done' on any quest below"}</span>
        <span class="pill pill-gold">23-Skill Live Guide</span>
      </div>
    </div>
  `;

  if (activeTrainingMode === "afk") {
    dyn.innerHTML = `<div class="two-col">${afkFeed.map((m) => `
      <div class="goal-box" style="border-color:${m.fullyUnlocked ? "#2c7a4b" : "var(--orange)"};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
          <small style="color:${m.fullyUnlocked ? "var(--green)" : "var(--orange)"};">
            ${m.fullyUnlocked ? "UNLOCKED &bull; READY NOW" : (!m.questDone ? `LOCKED &bull; NEEDS ${m.quest.toUpperCase()}` : "LEVELS NEEDED")}
          </small>
          <span class="pill pill-gold" style="font-size:0.7rem;padding:2px 7px;">${m.afkTimer}</span>
        </div>
        <strong style="font-size:0.98rem;">${m.title}</strong>
        <div style="font-size:0.8rem;color:var(--yellow);margin:4px 0;">${m.xpHr} &bull; ${m.gpHr} &bull; ${m.location}</div>
        <span style="display:block;margin-bottom:8px;">${m.why}</span>
        ${!m.questDone && m.quest ? `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(255,152,0,0.1);border:1px solid rgba(255,152,0,0.35);border-radius:4px;padding:6px 8px;">
            <span style="font-size:0.76rem;color:var(--orange);">Do <strong>${m.quest}</strong> to unlock this spot!</span>
            <button class="btn-secondary mark-quest-btn" data-quest="${m.quest}" style="padding:3px 8px;font-size:0.72rem;white-space:nowrap;">Mark Done</button>
          </div>
        ` : (m.quest && manualQuests.has(m.quest) ? `
          <button class="btn-secondary mark-quest-btn" data-quest="${m.quest}" style="padding:2px 7px;font-size:0.7rem;">Undo ${m.quest}</button>
        ` : "")}
      </div>
    `).join("")}</div>`;
  } else if (activeTrainingMode === "gp") {
    dyn.innerHTML = `<div class="two-col">${gpFeed.map((m) => `
      <div class="goal-box" style="border-color:${m.fullyUnlocked ? "#2c7a4b" : "var(--bevel-l)"};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
          <small style="color:${m.fullyUnlocked ? "var(--green)" : "var(--orange)"};">
            ${m.type.toUpperCase()} &bull; ${m.fullyUnlocked ? "READY NOW" : (!m.questDone ? `NEEDS ${m.quest}` : `NEEDS ${m.missingSkills.map((s) => `${s.need} ${s.skill}`).join(", ")}`)}
          </small>
          <span class="pill pill-green" style="font-size:0.72rem;padding:2px 7px;">${m.gpHr}</span>
        </div>
        <strong style="font-size:0.98rem;">${m.title}</strong>
        <div style="font-size:0.78rem;color:var(--muted);margin:3px 0;">Effort: ${m.effort}</div>
        <span style="display:block;margin-bottom:6px;">${m.why}</span>
        ${!m.questDone && m.quest ? `<button class="btn-secondary mark-quest-btn" data-quest="${m.quest}" style="padding:3px 8px;font-size:0.72rem;">Mark ${m.quest} Done</button>` : ""}
      </div>
    `).join("")}</div>`;
  } else if (activeTrainingMode === "quests") {
    dyn.innerHTML = `<div class="two-col">${qFeed.map((q) => `
      <div class="goal-box" style="border-color:${q.done ? "#2c7a4b" : q.readyNow ? "var(--yellow)" : "var(--bevel-l)"};opacity:${q.done ? "0.72" : "1"};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
          <small style="color:${q.done ? "var(--green)" : q.readyNow ? "var(--yellow)" : "var(--orange)"};">
            ${q.done ? "COMPLETED" : q.readyNow ? "ELIGIBLE RIGHT NOW" : `MISSING ${q.missingSkills.slice(0, 3).map((s) => `${s.need} ${s.skill}`).join(", ")}`}
          </small>
          <span class="pill pill-gold" style="font-size:0.7rem;padding:2px 7px;">${q.time}</span>
        </div>
        <strong style="font-size:0.98rem;">${q.name}</strong>
        <div style="font-size:0.78rem;color:var(--green);margin:4px 0;">Unlocks: ${q.unlocks.join(", ")}</div>
        <span style="display:block;margin-bottom:8px;">${q.why}</span>
        <button class="btn-secondary mark-quest-btn" data-quest="${q.name}" style="padding:3px 8px;font-size:0.72rem;">
          ${q.done ? "Completed (Click to Undo)" : "Mark Quest Completed"}
        </button>
      </div>
    `).join("")}</div>`;
  } else {
    dyn.innerHTML = `<div style="font-size:0.86rem;color:var(--muted);padding:4px 2px;">Select any of the 23 skills below to see your personalized Active XP, AFK and Profit training methods.</div>`;
  }

  // Interactive 23-Skill Grid
  skGrid.innerHTML = ALL_23_SKILLS.map((sk) => {
    const lv = getSkillLevel(state, sk);
    const active = sk === selectedGuideSkill;
    const label = sk.charAt(0).toUpperCase() + sk.slice(1);
    return `
      <button class="skill-pick-btn" data-skill="${sk}" style="
        background:${active ? "linear-gradient(180deg,#5b4a36,#3b3023)" : "var(--inset)"};
        border:2px solid ${active ? "var(--yellow)" : "var(--bevel-d)"};
        border-radius:5px;padding:7px 8px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;
        color:${active ? "var(--yellow)" : "var(--text)"};font-weight:700;font-size:0.8rem;
      ">
        <span>${label}</span>
        <span style="color:${lv >= 99 ? "var(--green)" : "var(--orange)"};">${lv}</span>
      </button>
    `;
  }).join("");

  const detail = getSkillDetail(state, selectedGuideSkill, manualQuests);
  const renderMethodCard = (tag, tagColor, m) => {
    if (!m) return "";
    return `
      <div class="goal-box" style="border-color:${m.unlocked ? "var(--bevel-l)" : "var(--orange)"};">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
          <small style="color:${tagColor};">${tag}</small>
          ${m.afk ? `<span class="pill pill-gold" style="font-size:0.7rem;padding:2px 6px;">${m.afk}</span>` : ""}
        </div>
        <strong style="font-size:0.96rem;">${m.title}</strong>
        <div style="font-size:0.8rem;color:var(--yellow);margin:4px 0;">${m.xp} &bull; ${m.gp}</div>
        <span style="display:block;margin-bottom:6px;">${m.note}</span>
        ${m.quest && !m.unlocked ? `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;background:rgba(255,152,0,0.1);border:1px solid rgba(255,152,0,0.35);border-radius:4px;padding:5px 7px;">
            <span style="font-size:0.74rem;color:var(--orange);">Unlock with quest: <strong>${m.quest}</strong></span>
            <button class="btn-secondary mark-quest-btn" data-quest="${m.quest}" style="padding:2px 7px;font-size:0.7rem;">Mark Done</button>
          </div>
        ` : (m.quest ? `<div style="font-size:0.74rem;color:var(--green);">Unlocked via ${m.quest}</div>` : "")}
      </div>
    `;
  };

  skBox.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;padding:8px 10px;background:var(--inset);border:1px solid var(--bevel-l);border-radius:5px;">
      <div>
        <strong style="font-size:1.05rem;color:var(--yellow);">${detail.name} (Level ${detail.level} / 99)</strong>
        <div style="font-size:0.8rem;color:var(--muted);">Next major unlock: <strong style="color:var(--green);">Level ${detail.nextMilestone.level} (${detail.nextMilestone.label})</strong>${detail.nextMilestone.levelsLeft > 0 ? ` (${detail.nextMilestone.levelsLeft} levels to go)` : " (Reached!)"}</div>
      </div>
    </div>
    <div class="next-goals-grid">
      ${renderMethodCard("BEST AFK FOR YOUR LEVEL", "var(--green)", detail.afk)}
      ${renderMethodCard("BEST ACTIVE XP/HR", "var(--orange)", detail.active)}
      ${renderMethodCard("BEST PROFIT / GP", "var(--yellow)", detail.profit)}
    </div>
  `;

  document.querySelectorAll(".skill-pick-btn").forEach((btn) => {
    btn.onclick = () => {
      selectedGuideSkill = btn.dataset.skill;
      renderTrainingGuide();
    };
  });
  document.querySelectorAll(".mark-quest-btn").forEach((btn) => {
    btn.onclick = () => toggleManualQuest(btn.dataset.quest);
  });
}

function renderAll() {
  renderTopBadges();
  renderUpgrades();
  renderBossDps();
  renderPaperdollAnd3D();
  renderTrainingGuide();
  renderAccountDna();
  renderRoadmapAndAchievements();
  renderGePulseAndFlips();
}

function runBossLootSim() {
  const key = document.getElementById("lootBossSelect")?.value || "toa";
  const tables = {
    toa: {
      label: "25x Tombs of Amascut (300 Invo)", rolls: 25, basePerKill: 240000, uniqueRate: 0.043,
      uniques: [
        ["Tumeken's Shadow", 1150000000, 1], ["Masori Mask", 24000000, 2], ["Masori Body", 108000000, 2],
        ["Masori Chaps", 76000000, 2], ["Elidinis' Ward", 4500000, 3], ["Osmumten's Fang", 13000000, 7], ["Lightbearer", 3000000, 7]
      ]
    },
    vorkath: {
      label: "100x Vorkath Kills", rolls: 100, basePerKill: 135000, uniqueRate: 0.002,
      uniques: [["Skeletal Visage", 28000000, 1], ["Draconic Visage", 4200000, 1], ["Dragonbone Necklace", 180000, 5]]
    },
    cg: {
      label: "50x Corrupted Gauntlet", rolls: 50, basePerKill: 155000, uniqueRate: 0.0225,
      uniques: [["Enhanced Crystal Weapon Seed", 135000000, 1], ["Crystal Armour Seed", 6200000, 8]]
    },
    cox: {
      label: "25x Chambers of Xeric", rolls: 25, basePerKill: 210000, uniqueRate: 0.036,
      uniques: [
        ["Twisted Bow", 1550000000, 2], ["Elder Maul", 135000000, 2], ["Kodai Insignia", 110000000, 2],
        ["Ancestral Robe Top", 145000000, 3], ["Ancestral Robe Bottom", 110000000, 3],
        ["Dragon Claws", 65000000, 3], ["Dexterous Prayer Scroll", 14000000, 20], ["Arcane Prayer Scroll", 2200000, 20]
      ]
    },
    zulrah: {
      label: "100x Zulrah Kills", rolls: 100, basePerKill: 112000, uniqueRate: 0.0078,
      uniques: [["Tanzanite Fang", 4200000, 1], ["Magic Fang", 4400000, 1], ["Serpentine Visage", 4100000, 1], ["Uncut Onyx", 2400000, 1]]
    }
  };
  const cfg = tables[key] || tables.toa;
  let normalGp = 0;
  let uniqueGp = 0;
  const drops = [];
  const totalWeight = cfg.uniques.reduce((a, u) => a + u[2], 0);

  for (let i = 0; i < cfg.rolls; i++) {
    normalGp += cfg.basePerKill * (0.7 + Math.random() * 0.6);
    if (Math.random() < cfg.uniqueRate) {
      let r = Math.random() * totalWeight;
      for (const [name, val, w] of cfg.uniques) {
        r -= w;
        if (r <= 0) {
          uniqueGp += val;
          drops.push({ name, val });
          break;
        }
      }
    }
  }

  const totalGp = normalGp + uniqueGp;
  const dropHtml = drops.length
    ? drops.map((d) => `<span class="pill pill-gold" style="margin-right:5px;">PURPLE: ${d.name} (${fmtGp(d.val)})</span>`).join("")
    : `<span style="color:var(--muted);">No unique drops this run (dry streak!). Click Roll Loot to try again.</span>`;

  document.getElementById("lootResultBox").innerHTML = `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
      <strong style="color:var(--white);">${cfg.label}</strong>
      <strong style="color:var(--green);font-size:1.05rem;">Total Loot: ${fmtGp(totalGp)}</strong>
    </div>
    <div style="margin-bottom:6px;">${dropHtml}</div>
    <div style="font-size:0.78rem;color:var(--muted);">Normal Loot: ${fmtGp(normalGp)} &bull; Unique Value: ${fmtGp(uniqueGp)}</div>
  `;
}

function downloadPlayerCardPng() {
  const sum = getAccountSummary();
  const tier = getAccountTier(sum);
  const nextName = state.topUpgrade ? state.topUpgrade.name : "Endgame Complete";
  const nextCost = state.topUpgrade ? fmtGp(getUpgradeCost(state.topUpgrade)) : "-";

  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 630;
  const ctx = c.getContext("2d");

  // OSRS stone-brick background
  ctx.fillStyle = "#181410";
  ctx.fillRect(0, 0, 1200, 630);
  ctx.fillStyle = "#383025";
  ctx.fillRect(28, 28, 1144, 574);
  ctx.strokeStyle = "#695b49";
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, 1140, 570);

  // Crimson ribbon header
  ctx.fillStyle = "#8f1a16";
  ctx.fillRect(54, 52, 1092, 82);
  ctx.strokeStyle = "#100d0a";
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 52, 1092, 82);

  ctx.font = "bold 40px Georgia, serif";
  ctx.fillStyle = "#000";
  ctx.fillText("NEXT OSRS UPGRADE", 82, 108);
  ctx.fillStyle = "#ffff00";
  ctx.fillText("NEXT OSRS UPGRADE", 80, 106);

  // Tier pill
  ctx.fillStyle = "#1c1712";
  ctx.fillRect(880, 66, 240, 54);
  ctx.strokeStyle = "#ff981f";
  ctx.lineWidth = 2;
  ctx.strokeRect(880, 66, 240, 54);
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillStyle = "#00e676";
  ctx.textAlign = "center";
  ctx.fillText(tier, 1000, 101);
  ctx.textAlign = "left";

  // Player Name & Core Stats
  const displayName = state.rsn || "OSRS Adventurer";
  ctx.font = "bold 54px Georgia, serif";
  ctx.fillStyle = "#000";
  ctx.fillText(displayName, 82, 212);
  ctx.fillStyle = "#f5eedc";
  ctx.fillText(displayName, 80, 210);

  const stats = [
    ["COMBAT", String(sum.combat)],
    ["TOTAL LEVEL", sum.total.toLocaleString()],
    ["BOSS KC", sum.totalBossKc.toLocaleString()],
    ["MILESTONES", `${state.owned.size} / ${UPGRADES.length}`]
  ];
  stats.forEach(([lbl, val], idx) => {
    const bx = 80 + idx * 265;
    ctx.fillStyle = "#1c1712";
    ctx.fillRect(bx, 246, 245, 118);
    ctx.strokeStyle = "#695b49";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, 246, 245, 118);
    ctx.font = "bold 17px system-ui, sans-serif";
    ctx.fillStyle = "#ff981f";
    ctx.fillText(lbl, bx + 20, 282);
    ctx.font = "bold 40px system-ui, sans-serif";
    ctx.fillStyle = "#ffff00";
    ctx.fillText(val, bx + 20, 338);
  });

  // Next Upgrade Hero Box
  ctx.fillStyle = "#28221a";
  ctx.fillRect(80, 396, 1040, 124);
  ctx.strokeStyle = "#ff981f";
  ctx.lineWidth = 3;
  ctx.strokeRect(80, 396, 1040, 124);
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillStyle = "#ff981f";
  ctx.fillText("#1 RECOMMENDED NEXT UPGRADE", 108, 434);
  ctx.font = "bold 36px Georgia, serif";
  ctx.fillStyle = "#00e676";
  ctx.fillText(`${nextName} (${nextCost})`, 108, 486);

  // Footer
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.fillStyle = "#b6a890";
  ctx.fillText("nextosrsupgrade.com  |  discord.gg/yk6vk6Aadp  |  Not affiliated with Jagex Ltd.", 80, 568);

  const a = document.createElement("a");
  a.download = `osrs-card-${displayName.replace(/\s+/g, "_")}.png`;
  a.href = c.toDataURL("image/png");
  a.click();
}

function initUI() {
  loadLocal();
  loadManualQuests();

  document.querySelectorAll(".train-mode-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".train-mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTrainingMode = btn.dataset.tmode;
      renderTrainingGuide();
    };
  });

  // Tab switching
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
      if (btn.dataset.tab === "tab-gear" && viewer) viewer._resize();
    };
  });

  // Character view toggle: Authentic 11-Slot Paperdoll vs 3D Model Viewer
  document.querySelectorAll(".view-toggle-btn").forEach((btn) => {
    btn.onclick = async () => {
      document.querySelectorAll(".view-toggle-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.charView = btn.dataset.view;
      document.getElementById("paperdollBox").style.display = state.charView === "paperdoll" ? "block" : "none";
      document.getElementById("viewer3dBox").style.display = state.charView === "3d" ? "block" : "none";
      if (state.charView === "3d") {
        try {
          const v = await ensure3DViewer();
          v._resize();
          renderPaperdollAnd3D();
        } catch (err) {
          document.getElementById("modelStatusText").textContent = "3D loader error: " + err.message;
        }
      }
    };
  });

  // Custom RuneLite .OBJ / .PLY / .GLTF 3D model upload + Drag & Drop
  const fileInp = document.getElementById("modelFileInput");
  const dropZone = document.getElementById("drop3dZone");
  async function handleModelFile(f) {
    if (!f) return;
    try {
      const v = await ensure3DViewer();
      const ext = f.name.split(".").pop().toLowerCase();
      if (ext === "ply" && f.size < 1_500_000) {
        const buf = await f.arrayBuffer();
        await v.loadCustomModelData(buf, f.name, true);
        try {
          localStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify({ name: f.name, bin: true, b64: bufToBase64(buf) }));
        } catch (_) {}
      } else if (ext === "obj" && f.size < 1_500_000) {
        const text = await f.text();
        await v.loadCustomModelData(text, f.name, false);
        try {
          localStorage.setItem(MODEL_STORAGE_KEY, JSON.stringify({ name: f.name, bin: false, text }));
        } catch (_) {}
      } else {
        await v.loadCustomModelFile(f);
      }
      document.getElementById("modelStatusText").textContent = "Saved & loaded 3D model: " + f.name;
      document.getElementById("resetModelBtn").style.display = "inline-block";
      // Auto-detect RSN from RuneLite filename like "Player BranuRS 2026-12-21_11-51-49.ply"
      const mRsn = f.name.match(/^Player\s+(.+?)\s+\d{4}-\d{2}-\d{2}/i);
      if (mRsn && mRsn[1] && mRsn[1].toLowerCase() !== (state.rsn || "").toLowerCase()) {
        document.getElementById("rsnInput").value = mRsn[1];
        fetchAccount(mRsn[1]);
      }
    } catch (err) {
      document.getElementById("modelStatusText").textContent = err.message;
    }
  }
  document.getElementById("loadModelBtn").onclick = () => fileInp.click();
  fileInp.addEventListener("change", (e) => handleModelFile(e.target.files?.[0]));
  if (dropZone) {
    dropZone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropZone.style.borderColor = "var(--yellow)";
    });
    dropZone.addEventListener("dragleave", () => {
      dropZone.style.borderColor = "var(--bevel-d)";
    });
    dropZone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropZone.style.borderColor = "var(--bevel-d)";
      handleModelFile(e.dataTransfer?.files?.[0]);
    });
  }
  document.getElementById("resetModelBtn").onclick = () => {
    viewer?.clearCustomModel();
    try { localStorage.removeItem(MODEL_STORAGE_KEY); } catch (_) {}
    document.getElementById("modelStatusText").textContent = "Drag to spin 360° or drop your .OBJ / .PLY file from RuneLite Model Exporter!";
    document.getElementById("resetModelBtn").style.display = "none";
    renderPaperdollAnd3D();
  };

  // Auto-restore saved 3D model from localStorage if user previously dropped one!
  try {
    const savedModel = localStorage.getItem(MODEL_STORAGE_KEY);
    if (savedModel) {
      const parsed = JSON.parse(savedModel);
      if (parsed?.name && (parsed.b64 || parsed.text)) {
        document.querySelectorAll(".view-toggle-btn").forEach((b) => b.classList.toggle("active", b.dataset.view === "3d"));
        state.charView = "3d";
        document.getElementById("paperdollBox").style.display = "none";
        document.getElementById("viewer3dBox").style.display = "block";
        ensure3DViewer().then(async (v) => {
          const payload = parsed.bin ? base64ToBuf(parsed.b64) : parsed.text;
          await v.loadCustomModelData(payload, parsed.name, Boolean(parsed.bin));
          v._resize();
          document.getElementById("modelStatusText").textContent = "Restored saved 3D model: " + parsed.name;
          document.getElementById("resetModelBtn").style.display = "inline-block";
        }).catch(() => {});
      }
    }
  } catch (_) {}

  // Gear presets
  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.presetGear = btn.dataset.preset;
      state.previewNext = false;
      renderPaperdollAnd3D();
      renderBossDps();
    };
  });

  // Boss DPS selector
  const bossSel = document.getElementById("bossSelect");
  bossSel.innerHTML = BOSSES.map((b) => `<option value="${b.id}">${b.name}</option>`).join("");
  bossSel.addEventListener("change", (e) => {
    state.selectedBoss = e.target.value;
    renderBossDps();
  });
  document.getElementById("simKillBtn").onclick = simulateHitSplats;
  document.getElementById("simLootBtn").onclick = runBossLootSim;
  document.getElementById("downloadCardBtn").onclick = downloadPlayerCardPng;

  // Stats drawer toggle (keeps UI super clean!)
  document.getElementById("toggleStatsBtn").onclick = (e) => {
    const box = document.getElementById("statsDrawer");
    const open = box.style.display === "none";
    box.style.display = open ? "block" : "none";
    e.target.textContent = open ? "Hide Manual Stats" : "Edit Stats & Cash";
  };

  // Sync & Share
  document.getElementById("fetchBtn").onclick = () => fetchAccount(document.getElementById("rsnInput").value);
  document.getElementById("rsnInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") fetchAccount(e.target.value);
  });
  document.getElementById("shareBtn").onclick = async () => {
    const url = new URL(window.location.href);
    if (state.rsn) url.searchParams.set("rsn", state.rsn);
    try {
      await navigator.clipboard.writeText(url.toString());
      document.getElementById("hiscoreStatus").textContent = "Shareable link copied to clipboard!";
      document.getElementById("hiscoreStatus").style.color = "var(--yellow)";
    } catch (_) {}
  };

  for (const k of ["attack", "strength", "defence", "ranged", "prayer", "magic", "slayer", "construction"]) {
    const inp = document.getElementById("stat_" + k);
    if (inp) inp.addEventListener("input", () => {
      state.skills[k] = Math.max(1, Math.min(99, Number(inp.value) || 1));
      saveLocal();
      document.getElementById("tryZezimaBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "Woox";
    fetchAccount("Woox");
  });
  document.getElementById("tryBoatyBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "B0aty";
    fetchAccount("B0aty");
  });

  renderAll();
    });
  }
  document.getElementById("cashInput").addEventListener("input", (e) => {
    state.cashM = Math.max(0, Number(e.target.value) || 0);
    saveLocal();
    renderUpgrades();
  });
  document.getElementById("modeSelect").addEventListener("change", (e) => {
    state.accountMode = e.target.value;
    saveLocal();
    document.getElementById("tryZezimaBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "Woox";
    fetchAccount("Woox");
  });
  document.getElementById("tryBoatyBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "B0aty";
    fetchAccount("B0aty");
  });

  renderAll();
  });

  document.querySelectorAll(".style-pill").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".style-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.styleFilter = btn.dataset.style;
      renderUpgrades();
    };
  });
  document.querySelectorAll(".ach-pill").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".ach-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.achFilter = btn.dataset.ach;
      renderRoadmapAndAchievements();
    };
  });
  document.querySelectorAll(".road-filter").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".road-filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.roadFilter = btn.dataset.rf;
      renderRoadmapAndAchievements();
    };
  });
  ["flipSearch", "flipBudget"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", renderGePulseAndFlips);
  });
  document.getElementById("flipSort")?.addEventListener("change", (e) => {
    state.geSortCol = e.target.value;
    state.geSortDir = "desc";
    renderGePulseAndFlips();
  });
  document.querySelectorAll(".ge-chip").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".ge-chip").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.geChip = btn.dataset.chip;
      renderGePulseAndFlips();
    };
  });
  document.querySelectorAll("#flipTable th[data-sort]").forEach((th) => {
    th.onclick = () => {
      const k = th.dataset.sort;
      if (state.geSortCol === k) {
        state.geSortDir = state.geSortDir === "desc" ? "asc" : "desc";
      } else {
        state.geSortCol = k;
        state.geSortDir = k === "name" ? "asc" : "desc";
      }
      renderGePulseAndFlips();
    };
  });
  document.getElementById("refreshGeBtn")?.addEventListener("click", () => {
    document.getElementById("refreshGeBtn").textContent = "Refreshing...";
    fetchGeData().finally(() => {
      document.getElementById("refreshGeBtn").textContent = "Refresh Live";
    });
  });

  const params = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
  const urlOwned = hashParams.get("owned") || params.get("owned");
  if (urlOwned) {
    urlOwned.split(",").map((x) => x.trim()).filter(Boolean).forEach((id) => state.owned.add(id));
    saveLocal();
  }
  const urlCash = hashParams.get("cash") || params.get("cash");
  if (urlCash && !isNaN(Number(urlCash))) {
    state.cashM = Math.max(0, Number(urlCash));
    saveLocal();
  }
  // Immediately strip private owned/cash params from the address bar so nothing lingers in history
  if (urlOwned || urlCash) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete("owned");
    cleanUrl.searchParams.delete("cash");
    cleanUrl.hash = "";
    window.history.replaceState({}, "", cleanUrl.toString());
  }
  const urlRsn = params.get("rsn");
  if (urlRsn) {
    document.getElementById("rsnInput").value = urlRsn;
    fetchAccount(urlRsn);
  } else if (state.rsn) {
    document.getElementById("rsnInput").value = state.rsn;
  }

  document.getElementById("tryZezimaBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "Woox";
    fetchAccount("Woox");
  });
  document.getElementById("tryBoatyBtn")?.addEventListener("click", () => {
    document.getElementById("rsnInput").value = "B0aty";
    fetchAccount("B0aty");
  });

  renderAll();
  loadAllGearCatalog();
  fetchGeData();
}

window.addEventListener("DOMContentLoaded", initUI);
