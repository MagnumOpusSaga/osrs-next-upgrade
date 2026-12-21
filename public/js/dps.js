// Genuine Old School RuneScape Boss DPS & Max-Hit Engine
// Implements real OSRS attack/defence rolls, prayer multipliers, Fang double-roll, Bowfa & T-Bow scaling.

export const BOSSES = [
  { id: "vorkath", name: "Vorkath", hp: 750, def: 214, magic: 150, stabDef: 26, slashDef: 108, rangedDef: 26, magicDef: 240, icon: "Vorkath's_head.png" },
  { id: "bandos", name: "General Graardor", hp: 255, def: 250, magic: 80, stabDef: 90, slashDef: 90, rangedDef: 90, magicDef: 298, icon: "General_Graardor.png" },
  { id: "toa", name: "ToA Wardens (150)", hp: 880, def: 150, magic: 150, stabDef: 40, slashDef: 60, rangedDef: 30, magicDef: 20, icon: "Osmumten's_fang.png" },
  { id: "zulrah", name: "Zulrah (Green)", hp: 500, def: 300, magic: 300, stabDef: 0, slashDef: 0, rangedDef: 50, magicDef: -45, icon: "Toxic_blowpipe.png" },
  { id: "olm", name: "Great Olm (Head)", hp: 800, def: 150, magic: 250, stabDef: 50, slashDef: 50, rangedDef: 50, magicDef: 50, icon: "Twisted_bow.png" }
];

// Real OSRS item combat stats for the 11-slot Worn Equipment screen & DPS engine
export const GEAR_STATS = {
  // Weapons
  d_scim:   { slot: "weapon", name: "Dragon Scimitar", icon: "Dragon_scimitar.png", style: "slash", speed: 4, atk: 67, str: 66, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 },
  z_axe:    { slot: "weapon", name: "Zombie Axe", icon: "Zombie_axe.png", style: "slash", speed: 5, atk: 105, str: 107, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 },
  whip:     { slot: "weapon", name: "Abyssal Whip", icon: "Abyssal_whip.png", style: "slash", speed: 4, atk: 82, str: 82, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 },
  fang:     { slot: "weapon", name: "Osmumten's Fang", icon: "Osmumten's_fang.png", style: "stab", speed: 5, atk: 105, str: 103, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0, doubleRoll: true },
  blowpipe: { slot: "weapon", name: "Toxic Blowpipe (Amethyst)", icon: "Toxic_blowpipe.png", style: "ranged", speed: 2, atk: 0, str: 0, rngAtk: 60, rngStr: 75, magAtk: 0, magDmg: 0, pray: 0, twoHand: true },
  bowfa:    { slot: "weapon", name: "Bow of Faerdhinen", icon: "Bow_of_Faerdhinen.png", style: "ranged", speed: 4, atk: 0, str: 0, rngAtk: 128, rngStr: 106, magAtk: 0, magDmg: 0, pray: 0, twoHand: true, crystalSet: true },
  tbow:     { slot: "weapon", name: "Twisted Bow (Dragon)", icon: "Twisted_bow.png", style: "ranged", speed: 5, atk: 0, str: 0, rngAtk: 70, rngStr: 80, magAtk: 0, magDmg: 0, pray: 4, twoHand: true, tbowScale: true },
  shadow:   { slot: "weapon", name: "Tumeken's Shadow", icon: "Tumeken's_shadow.png", style: "magic", speed: 5, atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 35, magDmg: 0, pray: 1, twoHand: true, shadowTriple: true },

  // Head
  neitiznot: { slot: "head", name: "Helm of Neitiznot", icon: "Helm_of_Neitiznot.png", atk: 0, str: 3, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 3 },
  obby_h:    { slot: "head", name: "Obsidian Helmet", icon: "Obsidian_helmet.png", atk: 0, str: 3, rngAtk: -5, rngStr: 0, magAtk: -5, magDmg: 0, pray: 0 },
  slayhelm:  { slot: "head", name: "Slayer Helmet (i)", icon: "Slayer_helmet_(i).png", atk: 0, str: 0, rngAtk: 3, rngStr: 0, magAtk: 3, magDmg: 0, pray: 0 },
  crystal_h: { slot: "head", name: "Crystal Helm", icon: "Crystal_helm.png", atk: 0, str: 0, rngAtk: 9, rngStr: 0, magAtk: -10, magDmg: 0, pray: 2 },
  torva_h:   { slot: "head", name: "Torva Full Helm", icon: "Torva_full_helm.png", atk: 0, str: 8, rngAtk: -5, rngStr: 0, magAtk: -5, magDmg: 0, pray: 1 },

  // Cape
  default_c: { slot: "cape", name: "Obsidian Cape", icon: "Obsidian_cape.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 },
  fm_cape:   { slot: "cape", name: "Firemaking Cape (99)", icon: "Firemaking_cape.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 4 },
  firecape:  { slot: "cape", name: "Fire Cape", icon: "Fire_cape.png", atk: 1, str: 4, rngAtk: 1, rngStr: 0, magAtk: 1, magDmg: 0, pray: 2 },
  assembler: { slot: "cape", name: "Ava's Assembler", icon: "Ava's_assembler.png", atk: 0, str: 0, rngAtk: 8, rngStr: 2, magAtk: 0, magDmg: 0, pray: 0 },
  quiver:    { slot: "cape", name: "Dizana's Quiver", icon: "Dizana's_quiver.png", atk: 0, str: 0, rngAtk: 18, rngStr: 3, magAtk: 0, magDmg: 0, pray: 1 },
  inferno:   { slot: "cape", name: "Infernal Cape", icon: "Infernal_cape.png", atk: 4, str: 8, rngAtk: 1, rngStr: 0, magAtk: 1, magDmg: 0, pray: 2 },

  // Neck
  glory:     { slot: "neck", name: "Amulet of Glory", icon: "Amulet_of_glory.png", atk: 10, str: 6, rngAtk: 10, rngStr: 0, magAtk: 10, magDmg: 0, pray: 3 },
  fury:      { slot: "neck", name: "Amulet of Fury", icon: "Amulet_of_fury.png", atk: 10, str: 8, rngAtk: 10, rngStr: 0, magAtk: 10, magDmg: 0, pray: 5 },
  torture:   { slot: "neck", name: "Amulet of Torture", icon: "Amulet_of_torture.png", atk: 15, str: 10, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 2 },
  occult:    { slot: "neck", name: "Occult Necklace", icon: "Occult_necklace.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 12, magDmg: 5, pray: 2 },
  anguish:   { slot: "neck", name: "Necklace of Anguish", icon: "Necklace_of_anguish.png", atk: 0, str: 0, rngAtk: 15, rngStr: 5, magAtk: 0, magDmg: 0, pray: 2 },

  // Body
  default_b:   { slot: "body", name: "Rune Platebody", icon: "Rune_platebody.png", atk: 0, str: 0, rngAtk: -15, rngStr: 0, magAtk: -30, magDmg: 0, pray: 0 },
  obby_b:      { slot: "body", name: "Obsidian Platebody", icon: "Obsidian_platebody.png", atk: 0, str: 3, rngAtk: -15, rngStr: 0, magAtk: -30, magDmg: 0, pray: 0 },
  torso:       { slot: "body", name: "Fighter Torso", icon: "Fighter_torso.png", atk: 0, str: 4, rngAtk: 0, rngStr: 0, magAtk: -40, magDmg: 0, pray: 0 },
  bandos:      { slot: "body", name: "Bandos Chestplate", icon: "Bandos_chestplate.png", atk: 0, str: 4, rngAtk: -10, rngStr: 0, magAtk: -15, magDmg: 0, pray: 1 },
  torva_b:     { slot: "body", name: "Torva Platebody", icon: "Torva_platebody.png", atk: 0, str: 6, rngAtk: -14, rngStr: 0, magAtk: -18, magDmg: 0, pray: 1 },
  dhide_b:     { slot: "body", name: "Blessed D'hide Body", icon: "Zamorak_d'hide_body.png", atk: 0, str: 0, rngAtk: 30, rngStr: 0, magAtk: -15, magDmg: 0, pray: 1 },
  crystal_b:   { slot: "body", name: "Crystal Body", icon: "Crystal_body.png", atk: 0, str: 0, rngAtk: 31, rngStr: 0, magAtk: -18, magDmg: 0, pray: 3 },
  ahrim_b:     { slot: "body", name: "Ahrim's Robetop", icon: "Ahrim's_robetop.png", atk: 0, str: 0, rngAtk: -10, rngStr: 0, magAtk: 30, magDmg: 1, pray: 0 },
  ancestral_b: { slot: "body", name: "Ancestral Robe Top", icon: "Ancestral_robe_top.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 35, magDmg: 3, pray: 0 },

  // Legs
  default_l:   { slot: "legs", name: "Obsidian Platelegs", icon: "Obsidian_platelegs.png", atk: 0, str: 1, rngAtk: -7, rngStr: 0, magAtk: -21, magDmg: 0, pray: 0 },
  tassets:     { slot: "legs", name: "Bandos Tassets", icon: "Bandos_tassets.png", atk: 0, str: 2, rngAtk: -7, rngStr: 0, magAtk: -21, magDmg: 0, pray: 1 },
  torva_l:     { slot: "legs", name: "Torva Platelegs", icon: "Torva_platelegs.png", atk: 0, str: 4, rngAtk: -11, rngStr: 0, magAtk: -24, magDmg: 0, pray: 1 },
  dhide_l:     { slot: "legs", name: "Blessed D'hide Chaps", icon: "Zamorak_chaps.png", atk: 0, str: 0, rngAtk: 17, rngStr: 0, magAtk: -10, magDmg: 0, pray: 1 },
  crystal_l:   { slot: "legs", name: "Crystal Legs", icon: "Crystal_legs.png", atk: 0, str: 0, rngAtk: 18, rngStr: 0, magAtk: -12, magDmg: 0, pray: 2 },
  ahrim_l:     { slot: "legs", name: "Ahrim's Robeskirt", icon: "Ahrim's_robeskirt.png", atk: 0, str: 0, rngAtk: -7, rngStr: 0, magAtk: 22, magDmg: 1, pray: 0 },
  ancestral_l: { slot: "legs", name: "Ancestral Robe Bottom", icon: "Ancestral_robe_bottom.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 26, magDmg: 3, pray: 0 },

  // Offhand
  ddef:      { slot: "offhand", name: "Dragon Defender", icon: "Dragon_defender.png", atk: 24, str: 6, rngAtk: -2, rngStr: 0, magAtk: -3, magDmg: 0, pray: 0 },
  avernic:   { slot: "offhand", name: "Avernic Defender", icon: "Avernic_defender.png", atk: 29, str: 8, rngAtk: -2, rngStr: 0, magAtk: -3, magDmg: 0, pray: 0 },
  none:      { slot: "offhand", name: "Empty (2H)", icon: "", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 },

  // Hands
  bgloves:   { slot: "hands", name: "Barrows Gloves", icon: "Barrows_gloves.png", atk: 12, str: 12, rngAtk: 12, rngStr: 0, magAtk: 6, magDmg: 0, pray: 0 },
  ferocious: { slot: "hands", name: "Ferocious Gloves", icon: "Ferocious_gloves.png", atk: 16, str: 14, rngAtk: -16, rngStr: 0, magAtk: -16, magDmg: 0, pray: 0 },
  tormented: { slot: "hands", name: "Tormented Bracelet", icon: "Tormented_bracelet.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 10, magDmg: 5, pray: 2 },

  // Boots
  dboots:     { slot: "boots", name: "Dragon Boots", icon: "Dragon_boots.png", atk: 0, str: 4, rngAtk: -1, rngStr: 0, magAtk: -3, magDmg: 0, pray: 0 },
  primordial: { slot: "boots", name: "Primordial Boots", icon: "Primordial_boots.png", atk: 2, str: 5, rngAtk: -1, rngStr: 0, magAtk: -4, magDmg: 0, pray: 0 },
  pegasian:   { slot: "boots", name: "Pegasian Boots", icon: "Pegasian_boots.png", atk: 0, str: 0, rngAtk: 12, rngStr: 0, magAtk: -12, magDmg: 0, pray: 0 },
  eternal:    { slot: "boots", name: "Eternal Boots", icon: "Eternal_boots.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 8, magDmg: 1, pray: 0 },

  // Ring
  berserker:   { slot: "ring", name: "Berserker Ring (i)", icon: "Berserker_ring_(i).png", atk: 0, str: 8, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 },
  suffering:   { slot: "ring", name: "Ring of Suffering (i)", icon: "Ring_of_suffering_(i).png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 4 },
  lightbearer: { slot: "ring", name: "Lightbearer", icon: "Lightbearer.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 },
  ultor:       { slot: "ring", name: "Ultor Ring", icon: "Ultor_ring.png", atk: 0, str: 12, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 },

  // Ammo
  blessing:  { slot: "ammo", name: "Rada's Blessing", icon: "Rada's_blessing_4.png", atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 2 }
};

export function sumEquipmentBonuses(equip) {
  const tot = { atk: 0, str: 0, rngAtk: 0, rngStr: 0, magAtk: 0, magDmg: 0, pray: 0 };
  for (const item of Object.values(equip)) {
    if (!item) continue;
    tot.atk += item.atk || 0;
    tot.str += item.str || 0;
    tot.rngAtk += item.rngAtk || 0;
    tot.rngStr += item.rngStr || 0;
    tot.magAtk += item.magAtk || 0;
    tot.magDmg += item.magDmg || 0;
    tot.pray += item.pray || 0;
  }
  return tot;
}

function hitChance(atkRoll, defRoll) {
  if (atkRoll > defRoll) {
    return 1 - (defRoll + 2) / (2 * (atkRoll + 1));
  }
  return atkRoll / (2 * (defRoll + 1));
}

export function calculateBossDps(skills, ownedSet, equip, boss) {
  const wep = equip.weapon || GEAR_STATS.d_scim;
  const b = sumEquipmentBonuses(equip);
  const style = wep.style || "slash";
  const tickSec = (wep.speed || 4) * 0.6;

  let maxHit = 1;
  let acc = 0.5;

  if (style === "ranged") {
    const rangedLv = Math.min(99, (skills.ranged || 75)) + Math.floor((skills.ranged || 75) * 0.1 + 4); // Ranging potion
    const hasRigour = ownedSet.has("rigour") && (skills.prayer || 1) >= 74;
    const pAtk = hasRigour ? 1.20 : 1.15;
    const pStr = hasRigour ? 1.23 : 1.15;
    const effAtk = Math.floor(rangedLv * pAtk) + 8;
    const effStr = Math.floor(rangedLv * pStr) + 8;

    let atkRoll = effAtk * (b.rngAtk + 64);
    let mHit = Math.floor(0.5 + (effStr * (b.rngStr + 64)) / 640);

    if (wep.crystalSet) {
      atkRoll = Math.floor(atkRoll * 1.30);
      mHit = Math.floor(mHit * 1.15);
    } else if (wep.tbowScale) {
      const m = Math.min(250, boss.magic || 100);
      const tAcc = Math.min(1.4, (140 + (10 * 3 * m / 10 - 10) / 100 - Math.pow(3 * m / 10 - 100, 2) / 100) / 100);
      const tDmg = Math.min(2.5, (250 + (10 * 3 * m / 10 - 14) / 100 - Math.pow(3 * m / 10 - 140, 2) / 100) / 100);
      atkRoll = Math.floor(atkRoll * Math.max(0.6, tAcc));
      mHit = Math.floor(mHit * Math.max(0.8, tDmg));
    }
    const defRoll = (boss.def + 9) * (boss.rangedDef + 64);
    acc = hitChance(atkRoll, defRoll);
    maxHit = Math.max(1, mHit);
  } else if (style === "magic") {
    const magLv = (skills.magic || 75) + 10; // Imbued heart / forgotten brew approx
    const hasAugury = ownedSet.has("augury") && (skills.prayer || 1) >= 77;
    const mult = wep.shadowTriple ? 3 : 1;
    const effMag = Math.floor(magLv * (hasAugury ? 1.25 : 1.15)) + 9;
    const atkRoll = effMag * (b.magAtk * mult + 64);
    const defRoll = (boss.magic + 9) * (boss.magicDef + 64);
    acc = hitChance(atkRoll, defRoll);
    const baseMax = Math.floor(magLv / 3) + 1;
    const dmgPct = Math.min(100, (b.magDmg * mult) + (hasAugury ? 4 : 0));
    maxHit = Math.max(1, Math.floor(baseMax * (1 + dmgPct / 100)));
  } else {
    // Melee (Stab / Slash)
    const atkLv = (skills.attack || 75) + Math.floor((skills.attack || 75) * 0.15 + 5); // Super combat
    const strLv = (skills.strength || 75) + Math.floor((skills.strength || 75) * 0.15 + 5);
    const hasPiety = (skills.prayer || 1) >= 70;
    const effAtk = Math.floor(atkLv * (hasPiety ? 1.20 : 1.15)) + 11;
    const effStr = Math.floor(strLv * (hasPiety ? 1.23 : 1.15)) + 11;

    const atkRoll = effAtk * (b.atk + 64);
    const bossStyleDef = style === "stab" ? boss.stabDef : boss.slashDef;
    const defRoll = (boss.def + 9) * (bossStyleDef + 64);
    const singleAcc = hitChance(atkRoll, defRoll);
    acc = wep.doubleRoll ? (1 - Math.pow(1 - singleAcc, 2)) : singleAcc;
    maxHit = Math.max(1, Math.floor(0.5 + (effStr * (b.str + 64)) / 640));
  }

  const avgHit = wep.doubleRoll ? (maxHit * 0.5) : (maxHit / 2);
  const dps = (acc * avgHit) / tickSec;
  const ttkSec = boss.hp / Math.max(0.1, dps);
  return {
    dps: Number(dps.toFixed(2)),
    maxHit,
    accPct: Math.round(acc * 100),
    ttkSec: Math.round(ttkSec),
    weaponName: wep.name
  };
}
