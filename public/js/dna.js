// Creative OSRS Hiscores Insights & Account DNA Engine
// Turns dry Hiscores numbers into funny, shareable OSRS insights:
// "92 Is Halfway" reality check, Archetype & Roast, Crown Jewel vs Secret Shame,
// Real-Life Time Scale, Boss Empire, and Zezima / Lynx Titan comparisons.

import { SKILL_LIST } from "./data.js";

const XP_99 = 13034431;
const MAX_CAP_XP = XP_99 * 23; // 299,791,913 XP for 99 in all 23 skills
const ZEZIMA_1B = 1_000_000_000;
const LYNX_46B = 4_600_000_000;

// Approximate OSRS XP table for fallback when only levels (not exact XP) are present
export function xpForLevel(lv) {
  let pts = 0;
  const clamped = Math.max(1, Math.min(99, Number(lv) || 1));
  for (let l = 1; l < clamped; l++) {
    pts += Math.floor(l + 300 * Math.pow(2, l / 7));
  }
  return Math.floor(pts / 4);
}

function capWord(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
}

function fmtXp(n) {
  if (!n || n <= 0) return "0 XP";
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B XP";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M XP";
  if (n >= 1e3) return Math.round(n / 1e3) + "K XP";
  return Math.round(n) + " XP";
}

function fmtBossName(k) {
  return String(k || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

export function analyzeAccountDna(state, summary) {
  const skills = state.skills || {};
  const skillXp = state.skillXp || {};

  // Compute per-skill XP (prefer real Hiscores XP, fallback to level curve)
  const perSkill = SKILL_LIST.map((k) => {
    const lv = Number(skills[k]) || 1;
    const xp = (typeof skillXp[k] === "number" && skillXp[k] > 0) ? skillXp[k] : xpForLevel(lv);
    return { key: k, name: capWord(k), lv, xp };
  });

  const computedTotalXp = perSkill.reduce((a, b) => a + b.xp, 0);
  const totalXp = (typeof state.totalXp === "number" && state.totalXp > computedTotalXp) ? state.totalXp : computedTotalXp;
  const cappedMaxXp = perSkill.reduce((a, b) => a + Math.min(XP_99, b.xp), 0);

  const levelPct = (summary.total / 2277) * 100;
  const xpPctToMax = (cappedMaxXp / MAX_CAP_XP) * 100;
  const zezimaPct = Math.min(100, (totalXp / ZEZIMA_1B) * 100);
  const lynxPct = Math.min(100, (totalXp / LYNX_46B) * 100);

  // Crown Jewel (highest XP skill) & Secret Shame (lowest level / XP skill)
  const sortedByXp = [...perSkill].sort((a, b) => b.xp - a.xp);
  const crown = sortedByXp[0];
  const crownSharePct = totalXp > 0 ? (crown.xp / totalXp) * 100 : 0;

  const sortedByLow = [...perSkill].sort((a, b) => a.lv - b.lv || a.xp - b.xp);
  const shame = sortedByLow[0];

  // Top boss & Boss Empire stats
  const bossEntries = Object.entries(state.bossKcs || {}).filter(([, kc]) => kc > 0).sort((a, b) => b[1] - a[1]);
  const topBoss = bossEntries[0] ? { name: fmtBossName(bossEntries[0][0]), kc: bossEntries[0][1] } : null;
  const uniqueBosses = bossEntries.length;

  // Estimated real-world hours (use WOM EHP+EHB * 1.6 realistic casual multiplier, or estimate from XP)
  const ehp = Number(state.ehp) || 0;
  const ehb = Number(state.ehb) || 0;
  const estHours = (ehp + ehb) > 5
    ? Math.round((ehp + ehb) * 1.65)
    : Math.max(12, Math.round(totalXp / 52000 + summary.totalBossKc * 0.08));
  const estDays = (estHours / 24).toFixed(1);
  const lotrWatches = Math.max(1, Math.round(estHours / 11.4));
  const flightsAroundEarth = Math.max(1, Math.round(estHours / 45));

  // Personalized OSRS Archetype & Roast
  const rc = Number(skills.runecrafting) || 1;
  const fm = Number(skills.firemaking) || 1;
  const slay = Number(skills.slayer) || 1;
  const agil = Number(skills.agility) || 1;
  const farm = Number(skills.farming) || 1;

  let archetype = "Gielinor Adventurer";
  let roast = "Solid mid-game momentum. Just remember: 92 is still only halfway to 99.";
  let badgeColor = "var(--yellow)";

  if (summary.total >= 2277) {
    archetype = "Certified Maxed Legend";
    roast = "You actually beat the tutorial. Now you can finally play the game (or touch grass).";
    badgeColor = "var(--green)";
  } else if (summary.raidKcs >= 100 || summary.totalBossKc >= 2500) {
    archetype = "PvM Boss Hunter";
    roast = agil < 75 || rc < 70
      ? `Allergic to ${shame.name} (${shame.lv}), lives inside raid chambers. ${summary.totalBossKc.toLocaleString()} boss kills don't lie.`
      : `A genuine endgame menace with ${summary.totalBossKc.toLocaleString()} boss kills and ${summary.raidKcs.toLocaleString()} raids.`;
    badgeColor = "var(--orange)";
  } else if (fm >= 99 && summary.total < 1850) {
    archetype = "Wintertodt Survivor";
    roast = "Why flee? You rushed 99 Firemaking at Wintertodt before even finishing your mid-game quest cape.";
    badgeColor = "var(--red)";
  } else if (slay >= 85 && rc <= 65) {
    archetype = "Slayer Chad, Runecrafting Phobic";
    roast = `You'd rather slay 10,000 gargoyles than craft one more nature rune. Tears of Guthix is carrying ${shame.name} (${shame.lv}).`;
    badgeColor = "var(--orange)";
  } else if (farm >= 90 && crown.key === "farming") {
    archetype = "Herb Run Addict";
    roast = "Your phone alarm goes off every 80 minutes for herb runs and birdhouse timers.";
    badgeColor = "var(--green)";
  } else if (summary.combat >= 110 && summary.total < 1650) {
    archetype = "NMZ Combat Warrior";
    roast = "High combat stats, suspiciously quiet skilling tab. We know what you did in Nightmare Zone.";
    badgeColor = "var(--red)";
  } else if (summary.total >= 1900) {
    archetype = "Gielinor Completionist";
    roast = `Base stats looking clean, though ${shame.name} (${shame.lv}) is still begging for attention.`;
    badgeColor = "var(--blue)";
  } else {
    archetype = "Rising Scaper";
    roast = `Strong foundation! Level-wise you're ${levelPct.toFixed(0)}% maxed, but XP-wise you're ${xpPctToMax.toFixed(1)}% of the way there.`;
    badgeColor = "var(--yellow)";
  }

  // Secret shame funny note
  const shameNote = shame.key === "runecrafting"
    ? "Tears of Guthix is doing 100% of the heavy lifting here."
    : shame.key === "agility"
      ? "Rooftop laps are clearly not your favorite hobby."
      : shame.key === "hunter"
        ? "Time to remember birdhouse runs exist."
        : `Your most neglected skill at level ${shame.lv} (${fmtXp(shame.xp)}).`;

  const displayName = state.rsn || "Your Account";
  const discordText = [
    `**${displayName} — OSRS Account DNA**`,
    `Archetype: **${archetype}**`,
    `Level Progress: ${summary.total}/2,277 (${levelPct.toFixed(1)}%) | Real XP to Max: **${xpPctToMax.toFixed(1)}%**`,
    `Total XP: ${fmtXp(totalXp)} (${zezimaPct.toFixed(2)}% of Zezima's 1B XP)`,
    `Crown Jewel: **${crown.name} ${crown.lv}** (${crownSharePct.toFixed(1)}% of all XP) | Secret Shame: **${shame.name} ${shame.lv}**`,
    topBoss ? `Top Boss: **${topBoss.name}** (${topBoss.kc.toLocaleString()} KC)` : `Boss KCs: ${summary.totalBossKc.toLocaleString()}`,
    `Roast: *"${roast}"*`,
    `Check yours free: https://nextosrsupgrade.com`
  ].join("\n");

  return {
    displayName,
    archetype,
    roast,
    badgeColor,
    totalXp,
    totalXpFmt: fmtXp(totalXp),
    levelPct,
    xpPctToMax,
    zezimaPct,
    lynxPct,
    crown,
    crownSharePct,
    shame,
    shameNote,
    topBoss,
    uniqueBosses,
    estHours,
    estDays,
    lotrWatches,
    flightsAroundEarth,
    discordText
  };
}
