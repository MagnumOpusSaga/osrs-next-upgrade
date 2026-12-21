import { SKILL_LIST, UPGRADES, QUESTS, FIRST_KILLS, ACHIEVEMENTS } from "./data.js";
import { OSRSCharacterViewer } from "./osrs3d.js";

const WIKI_BASE = "https://oldschool.runescape.wiki/images/";
const STORAGE_KEY = "osrs_next_upgrade_state_v3";

const state = {
  rsn: "",
  accountMode: "main",
  cashM: 18,
  styleFilter: "all",
  achFilter: "all",
  previewNext: false,
  preset3d: "owned",
  skills: {
    attack: 75, strength: 80, defence: 72, ranged: 78, prayer: 70, magic: 76, hitpoints: 78,
    slayer: 68, construction: 65, agility: 66, smithing: 65, mining: 64, herblore: 60,
    thieving: 62, crafting: 64, fletching: 65, hunter: 60, farming: 62, woodcutting: 66,
    firemaking: 65, cooking: 70, fishing: 64, runecrafting: 52
  },
  bossKcs: {},
  owned: new Set(["d_scim", "neitiznot", "bgloves", "ddef", "torso", "dboots"]),
  gePrices: {},
  geMapping: [],
  geVolumes: {},
  topUpgrade: null
};

let viewer = null;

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
      owned: Array.from(state.owned)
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

function deriveLoadoutFromOwned(includeUpgrade = null) {
  if (state.preset3d === "mid") {
    return { head: "slayhelm", cape: "firecape", body: "torso", legs: "default", weapon: "fang", offhand: "ddef", boots: "dboots" };
  }
  if (state.preset3d === "bowfa") {
    return { head: "crystal", cape: "assembler", body: "crystal", legs: "crystal", weapon: "bowfa", offhand: "none", boots: "dboots" };
  }
  if (state.preset3d === "endgame") {
    return { head: "slayhelm", cape: "inferno", body: "bandos", legs: "bandos", weapon: "tbow", offhand: "none", boots: "primordial" };
  }

  const active = new Set(state.owned);
  if (includeUpgrade) active.add(includeUpgrade.id);

  const loadout = {
    head: "default",
    cape: "default",
    body: "default",
    legs: "default",
    weapon: "d_scim",
    offhand: "none",
    boots: "default"
  };

  if (active.has("neitiznot")) loadout.head = "neitiznot";
  if (active.has("slayhelm")) loadout.head = "slayhelm";
  if (active.has("bowfa")) loadout.head = "crystal";

  if (active.has("assembler")) loadout.cape = "assembler";
  if (active.has("firecape")) loadout.cape = "firecape";
  if (active.has("inferno")) loadout.cape = "inferno";

  if (active.has("torso")) loadout.body = "torso";
  if (active.has("bandos")) { loadout.body = "bandos"; loadout.legs = "bandos"; }
  if (active.has("bowfa")) { loadout.body = "crystal"; loadout.legs = "crystal"; }

  if (active.has("dboots")) loadout.boots = "dboots";
  if (active.has("ddef")) loadout.offhand = "ddef";

  if (active.has("whip")) loadout.weapon = "whip";
  if (active.has("blowpipe")) loadout.weapon = "blowpipe";
  if (active.has("fang")) loadout.weapon = "fang";
  if (active.has("bowfa")) loadout.weapon = "bowfa";
  if (active.has("shadow")) { loadout.weapon = "shadow"; loadout.body = "ancestral"; loadout.legs = "ancestral"; }
  if (active.has("tbow")) loadout.weapon = "tbow";

  return loadout;
}

function sync3DCharacter() {
  if (!viewer) return;
  const previewItem = state.previewNext ? state.topUpgrade : null;
  const loadout = deriveLoadoutFromOwned(previewItem);
  viewer.applyLoadout(loadout);

  const tag = document.getElementById("char3dLoadoutTag");
  if (tag) {
    if (state.previewNext && state.topUpgrade) {
      tag.textContent = "Previewing: " + state.topUpgrade.name;
      tag.style.color = "var(--green)";
    } else if (state.preset3d !== "owned") {
      tag.textContent = "Preset Loadout: " + state.preset3d.toUpperCase();
      tag.style.color = "var(--orange)";
    } else {
      tag.textContent = (state.rsn ? state.rsn + "'s Gear" : "Your Owned Gear") + " (" + state.owned.size + "/24)";
      tag.style.color = "var(--yellow)";
    }
  }
}

function renderTopBadges() {
  const sum = getAccountSummary();
  document.getElementById("badgeCombat").textContent = "Combat " + sum.combat;
  document.getElementById("badgeTotal").textContent = "Total " + sum.total.toLocaleString();
  document.getElementById("badgeBossKc").textContent = "Boss KC " + sum.totalBossKc.toLocaleString();
  document.getElementById("badgeMode").textContent = state.accountMode === "ironman" ? "Ironman" : "Main";

  // Sync quick stat inputs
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

  // Progress bar
  const ownedCount = ranked.filter((u) => u.owned).length;
  const remGp = ranked.filter((u) => !u.owned).reduce((a, u) => a + u.cost, 0);
  const pct = Math.round((ownedCount / UPGRADES.length) * 100);
  document.getElementById("progressFill").style.width = pct + "%";
  document.getElementById("progressLabel").textContent = `${ownedCount} / ${UPGRADES.length} Milestones Unlocked (${pct}%)`;
  document.getElementById("remainingGpLabel").textContent = "Remaining Budget: " + fmtGp(remGp);

  // Hero #1 Next Upgrade Card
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
            <span class="pill pill-blue">ROI ${nextBest.roi}/100</span>
            ${reqText}
            ${budgetTag}
          </div>
        </div>
      </div>
      <p class="hero-why">${nextBest.why}</p>
      <div class="hero-actions">
        <button class="btn-osrs" id="heroMarkOwnedBtn">Mark Owned</button>
        <button class="btn-secondary" id="heroPreview3dBtn">${state.previewNext ? "Exit 3D Preview" : "Preview on 3D Character"}</button>
      </div>
    `;
    document.getElementById("heroMarkOwnedBtn").onclick = () => {
      state.owned.add(nextBest.id);
      state.previewNext = false;
      saveLocal();
      renderAll();
    };
    document.getElementById("heroPreview3dBtn").onclick = () => {
      state.preset3d = "owned";
      state.previewNext = !state.previewNext;
      renderAll();
    };
  } else {
    hero.innerHTML = `<div class="hero-kicker">ALL 24 MILESTONES UNLOCKED</div><h2 class="hero-title">Maxed Endgame Progression!</h2><p class="hero-why">You have checked off every core upgrade on this roadmap.</p>`;
  }

  // Upgrade List
  const listEl = document.getElementById("upgradeList");
  const filtered = ranked.filter((u) => state.styleFilter === "all" || u.style === state.styleFilter);
  listEl.innerHTML = filtered.map((u) => {
    const reqBadge = u.missing.length === 0
      ? `<span class="mini-tag tag-ok">Stats OK</span>`
      : `<span class="mini-tag tag-miss">${u.missing.map((m) => `${m.cur}/${m.req} ${m.skill.slice(0, 4)}`).join(", ")}</span>`;
    return `
      <div class="upg-row ${u.owned ? "upg-owned" : ""}">
        <div class="item-slot-sm"><img src="${WIKI_BASE}${u.icon}" alt="${u.name}" onerror="this.style.opacity=0.25" /></div>
        <div class="upg-info">
          <div class="upg-name">${u.name} <span class="tier-chip">${u.tier}</span></div>
          <div class="upg-meta">${fmtGp(u.cost)} &bull; ROI ${u.roi} ${reqBadge}</div>
          <div class="upg-desc">${u.why}</div>
        </div>
        <button class="btn-check ${u.owned ? "checked" : ""}" data-id="${u.id}">
          ${u.owned ? "Owned" : "Mark Owned"}
        </button>
      </div>
    `;
  }).join("");

  listEl.querySelectorAll(".btn-check").forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.id;
      if (state.owned.has(id)) state.owned.delete(id);
      else state.owned.add(id);
      state.preset3d = "owned";
      saveLocal();
      renderAll();
    };
  });
}

function renderRoadmap() {
  // 1. First-Kill Timeline
  const fkEl = document.getElementById("firstKillGrid");
  fkEl.innerHTML = FIRST_KILLS.map((fk) => {
    const kc = state.bossKcs[fk.kcKey] || 0;
    const missing = meetsReqs(fk.reqs);
    let statusClass = "status-locked";
    let statusText = `Train: ${missing.slice(0, 3).map((m) => `${m.cur}/${m.req} ${m.skill}`).join(", ")}`;
    if (kc > 0) {
      statusClass = "status-done";
      statusText = `ACHIEVED: ${kc.toLocaleString()} KC`;
    } else if (missing.length === 0) {
      statusClass = "status-ready";
      statusText = "READY FOR FIRST KILL NOW!";
    }
    return `
      <div class="road-card ${statusClass}">
        <div class="road-head">
          <div class="item-slot-sm"><img src="${WIKI_BASE}${fk.icon}" alt="${fk.boss}" onerror="this.style.opacity=0.25" /></div>
          <div style="flex:1;">
            <div class="road-stage">${fk.stage} &bull; ${fk.gph}</div>
            <div class="road-title">${fk.boss}</div>
          </div>
          <span class="road-badge ${statusClass}">${statusText}</span>
        </div>
        <p class="road-tip">${fk.gearTip}</p>
      </div>
    `;
  }).join("");

  // 2. Quest Readiness Tracker
  const qEl = document.getElementById("questGrid");
  qEl.innerHTML = QUESTS.map((q) => {
    const entries = Object.entries(q.reqs);
    const met = entries.filter(([k, v]) => (Number(state.skills[k]) || 1) >= v).length;
    const pct = Math.round((met / entries.length) * 100);
    const ready = met === entries.length;
    const pills = entries.map(([k, v]) => {
      const cur = Number(state.skills[k]) || 1;
      const ok = cur >= v;
      return `<span class="skill-pill ${ok ? "sp-ok" : "sp-miss"}">${k.slice(0, 4).toUpperCase()} ${cur}/${v}</span>`;
    }).join("");

    return `
      <div class="road-card ${ready ? "status-done" : ""}">
        <div class="road-head">
          <div class="item-slot-sm"><img src="${WIKI_BASE}${q.icon}" alt="${q.name}" onerror="this.style.opacity=0.25" /></div>
          <div style="flex:1;">
            <div class="road-stage">${q.stage} Quest &bull; Unlocks: ${q.unlock}</div>
            <div class="road-title">${q.name}</div>
          </div>
          <span class="road-badge ${ready ? "status-done" : "status-locked"}">${ready ? "STATS READY" : pct + "% Ready"}</span>
        </div>
        <div class="skill-pill-row">${pills}</div>
        <p class="road-tip">${q.tip}</p>
      </div>
    `;
  }).join("");
}

function renderAchievements() {
  const sum = getAccountSummary();
  const evaluated = ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: a.check(sum),
    pct: a.prog(sum)
  }));
  const unlockedCount = evaluated.filter((a) => a.unlocked).length;
  const totalPct = Math.round((unlockedCount / evaluated.length) * 100);

  document.getElementById("achScoreText").textContent = `${unlockedCount} / ${evaluated.length} Achievements Unlocked (${totalPct}%)`;
  document.getElementById("achProgressFill").style.width = totalPct + "%";

  const filtered = evaluated.filter((a) => state.achFilter === "all" || a.cat === state.achFilter);
  document.getElementById("achGrid").innerHTML = filtered.map((a) => `
    <div class="ach-card ${a.unlocked ? "ach-unlocked" : ""}">
      <div class="ach-top">
        <div class="item-slot-sm"><img src="${WIKI_BASE}${a.icon}" alt="${a.title}" onerror="this.style.opacity=0.25" /></div>
        <div style="flex:1;">
          <div class="ach-cat">${a.cat}</div>
          <div class="ach-title">${a.title}</div>
        </div>
        <span class="ach-state">${a.unlocked ? "UNLOCKED" : a.pct + "%"}</span>
      </div>
      <div class="ach-desc">${a.desc}</div>
      <div class="mini-bar"><div class="mini-bar-fill" style="width:${a.unlocked ? 100 : a.pct}%"></div></div>
    </div>
  `).join("");
}

function renderGePulseAndFlips() {
  const bond = state.gePrices[13190];
  if (bond) {
    document.getElementById("bondPriceEl").textContent = fmtGp(bond.high || bond.low);
  }

  const search = (document.getElementById("flipSearch")?.value || "").trim().toLowerCase();
  const maxBudget = Number(document.getElementById("flipBudget")?.value || 0);
  const sortBy = document.getElementById("flipSort")?.value || "score";

  const rows = [];
  for (const item of state.geMapping) {
    const p = state.gePrices[item.id];
    const v = state.geVolumes[item.id];
    if (!p || !p.high || !p.low || p.high <= p.low) continue;
    const vol = (v?.highPriceVolume || 0) + (v?.lowPriceVolume || 0);
    if (vol < 20) continue;

    // Official OSRS 2% GE tax (capped at 5M GP, 0 below 50 GP)
    const tax = p.high < 50 ? 0 : Math.min(5000000, Math.floor(p.high * 0.02));
    const margin = p.high - p.low - tax;
    if (margin <= 0) continue;

    const roi = (margin / p.low) * 100;
    const limit = item.limit || 0;
    const maxProfit = limit > 0 ? margin * Math.min(limit, vol) : 0;

    if (search && !item.name.toLowerCase().includes(search)) continue;
    if (maxBudget > 0 && p.low > maxBudget) continue;

    rows.push({
      id: item.id,
      name: item.name,
      icon: item.icon ? item.icon.replace(/ /g, "_") : "",
      low: p.low,
      high: p.high,
      tax,
      margin,
      roi,
      vol,
      maxProfit,
      score: Math.log10(vol + 1) * Math.sqrt(margin) * Math.min(roi, 15)
    });
  }

  rows.sort((a, b) => {
    if (sortBy === "margin") return b.margin - a.margin;
    if (sortBy === "roi") return b.roi - a.roi;
    if (sortBy === "vol") return b.vol - a.vol;
    return b.score - a.score;
  });

  // Top 4 Market Pulse Cards
  const pulseEl = document.getElementById("gePulseCards");
  if (pulseEl) {
    pulseEl.innerHTML = rows.slice(0, 4).map((r) => `
      <div class="pulse-mini-card">
        <div class="pulse-mini-name">${r.name}</div>
        <div class="pulse-mini-profit">+${fmtGp(r.margin)} (${r.roi.toFixed(1)}% ROI)</div>
        <div class="pulse-mini-sub">Buy ${fmtGp(r.low)} &rarr; Sell ${fmtGp(r.high)} &bull; 1h Vol: ${r.vol}</div>
      </div>
    `).join("");
  }

  const tbody = document.getElementById("flipTableBody");
  if (!tbody) return;
  tbody.innerHTML = rows.slice(0, 40).map((r) => `
    <tr>
      <td><strong>${r.name}</strong></td>
      <td>${fmtGp(r.low)}</td>
      <td>${fmtGp(r.high)}</td>
      <td style="color:var(--green);font-weight:bold;">+${fmtGp(r.margin)}</td>
      <td>${r.roi.toFixed(1)}%</td>
      <td>${r.vol.toLocaleString()}</td>
      <td style="color:var(--yellow);">${r.maxProfit > 0 ? fmtGp(r.maxProfit) : "-"}</td>
    </tr>
  `).join("") || `<tr><td colspan="7" style="text-align:center;color:var(--muted);">No flips match your filters right now.</td></tr>`;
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
    renderAll();
  } catch (err) {
    console.error("GE fetch error:", err);
  }
}

async function fetchHiscores(rsn) {
  const clean = rsn.trim();
  if (!clean) return;
  const statusEl = document.getElementById("hiscoreStatus");
  statusEl.textContent = `Syncing live OSRS Hiscores for "${clean}"...`;
  statusEl.style.color = "var(--orange)";

  try {
    // POST forces Wise Old Man to fetch a fresh snapshot directly from Jagex Hiscores
    let res = await fetch(`https://api.wiseoldman.net/v2/players/${encodeURIComponent(clean)}`, { method: "POST" });
    if (!res.ok) {
      res = await fetch(`https://api.wiseoldman.net/v2/players/${encodeURIComponent(clean)}`);
    }
    if (!res.ok) throw new Error("Player not found on OSRS Hiscores");

    const data = await res.json();
    const snap = data.latestSnapshot?.data;
    if (!snap?.skills) throw new Error("No skill snapshot returned");

    state.rsn = data.displayName || clean;
    state.accountMode = (data.type && data.type !== "regular") ? "ironman" : "main";

    for (const k of SKILL_LIST) {
      if (snap.skills[k]?.level) {
        state.skills[k] = snap.skills[k].level;
      }
    }
    state.bossKcs = {};
    if (snap.bosses) {
      for (const [bKey, bVal] of Object.entries(snap.bosses)) {
        if (bVal?.kills > 0) state.bossKcs[bKey] = bVal.kills;
      }
    }

    // Update URL cleanly for sharing
    const url = new URL(window.location.href);
    url.searchParams.set("rsn", state.rsn);
    window.history.replaceState({}, "", url.toString());

    document.getElementById("rsnInput").value = state.rsn;
    statusEl.textContent = `Synced live Hiscores & Boss KCs for ${state.rsn} (${data.type || "regular"}).`;
    statusEl.style.color = "var(--green)";
    saveLocal();
    renderAll();
  } catch (err) {
    statusEl.textContent = `Could not fetch "${clean}": ${err.message}`;
    statusEl.style.color = "var(--red)";
  }
}

function renderAll() {
  renderTopBadges();
  renderUpgrades();
  renderRoadmap();
  renderAchievements();
  renderGePulseAndFlips();
  sync3DCharacter();
}

function initUI() {
  loadLocal();

  // Initialize Three.js 3D OSRS Character
  const canvas = document.getElementById("osrs3dCanvas");
  if (canvas) {
    viewer = new OSRSCharacterViewer(canvas);
  }

  // Tab switching
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
      if (btn.dataset.tab === "tab-character" && viewer) viewer._resize();
    };
  });

  // 3D Camera & Preset controls
  document.getElementById("camHeroBtn").onclick = () => viewer?.setCameraPreset("hero");
  document.getElementById("camFrontBtn").onclick = () => viewer?.setCameraPreset("front");
  document.getElementById("camCapeBtn").onclick = () => viewer?.setCameraPreset("cape");
  document.getElementById("camSpinBtn").onclick = (e) => {
    const on = viewer?.toggleAutoRotate();
    e.target.textContent = on ? "Spin: ON" : "Spin: OFF";
  };

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.preset3d = btn.dataset.preset;
      state.previewNext = false;
      sync3DCharacter();
    };
  });

  // Hiscores & Share buttons
  document.getElementById("fetchBtn").onclick = () => fetchHiscores(document.getElementById("rsnInput").value);
  document.getElementById("rsnInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") fetchHiscores(e.target.value);
  });
  document.getElementById("shareBtn").onclick = async () => {
    const url = new URL(window.location.href);
    if (state.rsn) url.searchParams.set("rsn", state.rsn);
    try {
      await navigator.clipboard.writeText(url.toString());
      document.getElementById("hiscoreStatus").textContent = "Shareable roadmap link copied to clipboard!";
      document.getElementById("hiscoreStatus").style.color = "var(--yellow)";
    } catch (_) {}
  };

  // Manual stat & budget inputs
  for (const k of ["attack", "strength", "defence", "ranged", "prayer", "magic", "slayer", "construction"]) {
    const inp = document.getElementById("stat_" + k);
    if (inp) {
      inp.addEventListener("input", () => {
        state.skills[k] = Math.max(1, Math.min(99, Number(inp.value) || 1));
        saveLocal();
        renderAll();
      });
    }
  }
  document.getElementById("cashInput").addEventListener("input", (e) => {
    state.cashM = Math.max(0, Number(e.target.value) || 0);
    saveLocal();
    renderUpgrades();
  });
  document.getElementById("modeSelect").addEventListener("change", (e) => {
    state.accountMode = e.target.value;
    saveLocal();
    renderAll();
  });

  // Upgrade & Achievement filters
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
      renderAchievements();
    };
  });

  // GE Flip filters
  ["flipSearch", "flipBudget", "flipSort"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", renderGePulseAndFlips);
  });

  // Check ?rsn= query parameter on load
  const params = new URLSearchParams(window.location.search);
  const urlRsn = params.get("rsn");
  if (urlRsn) {
    document.getElementById("rsnInput").value = urlRsn;
    fetchHiscores(urlRsn);
  } else if (state.rsn) {
    document.getElementById("rsnInput").value = state.rsn;
  }

  renderAll();
  fetchGeData();
}

window.addEventListener("DOMContentLoaded", initUI);
