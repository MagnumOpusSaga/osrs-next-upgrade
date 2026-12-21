// Core OSRS progression data: 24 upgrades, 8 Grandmaster Quests, 10 First-Kill Bosses, 18 Achievements

export const SKILL_LIST = [
  "attack", "strength", "defence", "ranged", "prayer", "magic", "hitpoints",
  "slayer", "construction", "agility", "smithing", "mining", "herblore",
  "thieving", "crafting", "fletching", "hunter", "farming", "woodcutting",
  "firemaking", "cooking", "fishing", "runecrafting"
];

export const UPGRADES = [
  {
    id: "d_scim", style: "melee", slot: "weapon", visual3d: "d_scim",
    name: "Dragon Scimitar (Monkey Madness I)", itemId: 4587, icon: "Dragon_scimitar.png",
    staticCost: 60000, req: { attack: 60 }, impact: 84, roi: 97, tier: "Early",
    why: "Fastest 4-tick melee training weapon until Abyssal Whip. Huge Strength XP boost for only 60K GP."
  },
  {
    id: "neitiznot", style: "melee", slot: "head", visual3d: "neitiznot",
    name: "Helm of Neitiznot (Fremennik Isles)", itemId: 10828, icon: "Helm_of_Neitiznot.png",
    staticCost: 50000, req: { defence: 55 }, impact: 78, roi: 96, tier: "Early",
    why: "+3 Strength and +3 Prayer bonus with zero negative attack stats. BiS budget melee helm for years."
  },
  {
    id: "bgloves", style: "utility", slot: "hands", visual3d: "bgloves",
    name: "Barrows Gloves (Recipe for Disaster)", itemId: null, icon: "Barrows_gloves.png",
    staticCost: 130000, req: { defence: 41, cooking: 70 }, impact: 94, roi: 100, tier: "Early",
    why: "Best all-around gloves for Melee, Ranged and Magic until late-game Zenyte/Hydra upgrades."
  },
  {
    id: "ddef", style: "melee", slot: "offhand", visual3d: "ddef",
    name: "Dragon Defender (Warriors' Guild)", itemId: null, icon: "Dragon_defender.png",
    staticCost: 0, req: { attack: 60, defence: 60 }, impact: 93, roi: 100, tier: "Early",
    why: "Free off-hand giving +6 Strength and +24-25 Accuracy. Mandatory before any melee bossing."
  },
  {
    id: "torso", style: "melee", slot: "body", visual3d: "torso",
    name: "Fighter Torso (Barbarian Assault)", itemId: null, icon: "Fighter_torso.png",
    staticCost: 0, req: { defence: 40 }, impact: 88, roi: 98, tier: "Early",
    why: "Identical +4 Strength bonus to a 28M GP Bandos Chestplate for 0 GP. Saves millions for weapons."
  },
  {
    id: "dboots", style: "melee", slot: "boots", visual3d: "dboots",
    name: "Dragon Boots", itemId: 11840, icon: "Dragon_boots.png",
    staticCost: 220000, req: { defence: 60 }, impact: 76, roi: 94, tier: "Early",
    why: "+4 Strength bonus for ~200K GP. Do not upgrade to Primordial Boots until your weapons are sorted."
  },
  {
    id: "slayhelm", style: "utility", slot: "head", visual3d: "slayhelm",
    name: "Slayer Helmet (i) (NMZ / PvP Arena)", itemId: null, icon: "Slayer_helmet_(i).png",
    staticCost: 1200000, req: { slayer: 55 }, impact: 96, roi: 99, tier: "Early",
    why: "+16.67% Melee and +15% Ranged/Magic damage on every Slayer task. Single biggest account multiplier."
  },
  {
    id: "firecape", style: "melee", slot: "cape", visual3d: "firecape",
    name: "Fire Cape (TzTok-Jad: Fight Caves)", itemId: null, icon: "Fire_cape.png",
    staticCost: 250000, req: { ranged: 75, prayer: 43 }, kcBoss: "tztok_jad", impact: 95, roi: 99, tier: "Mid",
    why: "Iconic +4 Strength cape. Unlock as soon as you hit 75 Ranged and 43+ Prayer with a Blowpipe."
  },
  {
    id: "whip", style: "melee", slot: "weapon", visual3d: "whip",
    name: "Abyssal Whip", itemId: 4151, icon: "Abyssal_whip.png",
    staticCost: 1600000, req: { attack: 70 }, impact: 86, roi: 95, tier: "Mid",
    why: "Classic 4-tick slash DPS workhorse for Slayer and mid-game PvM at a tiny price."
  },
  {
    id: "assembler", style: "ranged", slot: "cape", visual3d: "assembler",
    name: "Ava's Assembler (Vorkath Head: DS2)", itemId: null, icon: "Ava's_assembler.png",
    staticCost: 0, req: { ranged: 70, magic: 75, smithing: 70 }, kcBoss: "vorkath", impact: 90, roi: 96, tier: "Mid",
    why: "+2 Ranged Strength and 80% ammo save. Guaranteed by 50 Vorkath KC after Dragon Slayer II."
  },
  {
    id: "occult", style: "magic", slot: "neck", visual3d: "occult",
    name: "Occult Necklace (93 Slayer / GE)", itemId: 12002, icon: "Occult_necklace.png",
    staticCost: 600000, req: { magic: 70 }, impact: 94, roi: 100, tier: "Mid",
    why: "+5% Magic damage for under 1M GP. Highest DPS-per-coin Magic upgrade in the entire game."
  },
  {
    id: "blowpipe", style: "ranged", slot: "weapon", visual3d: "blowpipe",
    name: "Toxic Blowpipe (Zulrah)", itemId: 12924, icon: "Toxic_blowpipe.png",
    staticCost: 4200000, req: { ranged: 75 }, impact: 91, roi: 94, tier: "Mid",
    why: "2-tick ranged shredder for low-defense Slayer, Fight Caves, Inferno and Raid rooms."
  },
  {
    id: "fang", style: "melee", slot: "weapon", visual3d: "fang",
    name: "Osmumten's Fang (Tombs of Amascut)", itemId: 26219, icon: "Osmumten's_fang.png",
    staticCost: 13000000, req: { attack: 82 }, impact: 98, roi: 99, tier: "Mid",
    why: "Double accuracy roll shreds high-defense bosses (Vorkath, Bandos, ToA, Nex). Buy before Bandos armor!"
  },
  {
    id: "rigour", style: "ranged", slot: "prayer", visual3d: "rigour",
    name: "Rigour (Dexterous Prayer Scroll: 74 Prayer)", itemId: 21034, icon: "Dexterous_prayer_scroll.png",
    staticCost: 14000000, req: { prayer: 74, defence: 70 }, impact: 99, roi: 100, tier: "Mid",
    why: "+20% Ranged Attack, +23% Ranged Strength and +25% Defence permanently. Best DPS upgrade in OSRS."
  },
  {
    id: "augury", style: "magic", slot: "prayer", visual3d: "augury",
    name: "Augury (Arcane Prayer Scroll: 77 Prayer)", itemId: 21079, icon: "Arcane_prayer_scroll.png",
    staticCost: 2200000, req: { prayer: 77, defence: 70 }, impact: 85, roi: 96, tier: "Mid",
    why: "Cheap permanent +4% Magic Damage and +25% Magic Attack/Defence for Raids and bossing."
  },
  {
    id: "poh83", style: "utility", slot: "utility", visual3d: "poh83",
    name: "83 Construction Maxed POH", itemId: null, icon: "Construction_icon.png",
    staticCost: 22000000, req: { construction: 83 }, impact: 97, roi: 98, tier: "Mid",
    why: "Ornate Rejuvenation Pool, Jewellery Box, Occult Altar and Fairy Ring cut boss trip downtime by 25%+ forever."
  },
  {
    id: "lightbearer", style: "utility", slot: "ring", visual3d: "lightbearer",
    name: "Lightbearer Ring (2x Special Attack Regen)", itemId: 25975, icon: "Lightbearer.png",
    staticCost: 3000000, req: { attack: 75 }, impact: 90, roi: 97, tier: "Mid",
    why: "Doubles special attack energy regeneration. Essential for ToA, BGS/DWH specs and Voidwaker setups."
  },
  {
    id: "anguish", style: "ranged", slot: "neck", visual3d: "anguish",
    name: "Necklace of Anguish (Demonic Gorillas)", itemId: 19547, icon: "Necklace_of_anguish.png",
    staticCost: 16500000, req: { hitpoints: 75 }, impact: 89, roi: 92, tier: "Late",
    why: "+5 Ranged Strength and +15 Ranged Accuracy. Core Zenyte upgrade for all Ranged bossing."
  },
  {
    id: "bandos", style: "melee", slot: "body", visual3d: "bandos",
    name: "Bandos Chestplate & Tassets", itemId: 11832, icon: "Bandos_chestplate.png",
    staticCost: 50000000, req: { defence: 65 }, impact: 84, roi: 78, tier: "Late",
    why: "Iconic tanky melee armor. Only buy AFTER Fang, Rigour, 83 POH and Zenyte jewelry."
  },
  {
    id: "bowfa", style: "ranged", slot: "weapon", visual3d: "bowfa",
    name: "Bow of Faerdhinen + Crystal Armor", itemId: 25865, icon: "Bow_of_Faerdhinen.png",
    staticCost: 145000000, req: { ranged: 80, agility: 70 }, impact: 99, roi: 97, tier: "Late",
    why: "Unlocks GWD, Muspah, Zulrah, Inferno, CoX and ToA 300+ effortlessly. The ultimate pre-mega-rare setup."
  },
  {
    id: "ferocious", style: "melee", slot: "hands", visual3d: "ferocious",
    name: "Ferocious Gloves (Alchemical Hydra)", itemId: 22981, icon: "Ferocious_gloves.png",
    staticCost: 11500000, req: { attack: 80, defence: 80 }, impact: 86, roi: 90, tier: "Late",
    why: "+14 Melee Strength and +16 Accuracy. Strictly beats Barrows Gloves for every melee setup."
  },
  {
    id: "inferno", style: "melee", slot: "cape", visual3d: "inferno",
    name: "Infernal Cape (TzKal-Zuk: The Inferno)", itemId: null, icon: "Infernal_cape.png",
    staticCost: 0, req: { ranged: 90, magic: 94, prayer: 77 }, kcBoss: "tzkal_zuk", impact: 100, roi: 100, tier: "Endgame",
    why: "Best-in-slot +8 Melee Strength cape and the ultimate PvM prestige milestone in Old School RuneScape."
  },
  {
    id: "shadow", style: "magic", slot: "weapon", visual3d: "shadow",
    name: "Tumeken's Shadow (Endgame Mega-Rare)", itemId: 27277, icon: "Tumeken's_shadow.png",
    staticCost: 1150000000, req: { magic: 85 }, impact: 100, roi: 95, tier: "Endgame",
    why: "Triples your Magic attack and damage bonus (4x inside ToA). Dominates ToA, GWD, Muspah and Whisperer."
  },
  {
    id: "tbow", style: "ranged", slot: "weapon", visual3d: "tbow",
    name: "Twisted Bow (Chambers of Xeric Mega-Rare)", itemId: 20997, icon: "Twisted_bow.png",
    staticCost: 1550000000, req: { ranged: 85 }, impact: 100, roi: 95, tier: "Endgame",
    why: "Scales off enemy Magic level for absurd accuracy and damage at CoX, Inferno, Zilyana, Hydra and Muspah."
  }
];

export const QUESTS = [
  {
    id: "rfd",
    name: "Recipe for Disaster",
    unlock: "Barrows Gloves (BiS Hybrid Gloves)",
    stage: "Early-Mid",
    icon: "Barrows_gloves.png",
    reqs: { cooking: 70, magic: 59, fishing: 53, thieving: 53, mining: 50, firemaking: 50, agility: 48, smithing: 40, ranged: 40, woodcutting: 36, herblore: 25 },
    tip: "Do this before grinding long Slayer tasks. 175 Quest Points required."
  },
  {
    id: "bcs",
    name: "Beneath Cursed Sands",
    unlock: "Tombs of Amascut (ToA Raid) + Keris Partisan",
    stage: "Mid",
    icon: "Osmumten's_fang.png",
    reqs: { agility: 62, crafting: 55, firemaking: 55 },
    tip: "Unlocks the most beginner-friendly Raid in OSRS. Entry Mode is doable around 85+ Combat."
  },
  {
    id: "mm2",
    name: "Monkey Madness II",
    unlock: "Demonic Gorillas (Zenyte) + Maniacal Monkeys Chinning/Bursting",
    stage: "Mid",
    icon: "Necklace_of_anguish.png",
    reqs: { slayer: 69, crafting: 70, hunter: 60, firemaking: 60, agility: 55, thieving: 55 },
    tip: "Unlocks the fastest Ranged and Magic XP methods in the game plus ~3M GP/h Demonic Gorillas."
  },
  {
    id: "ds2",
    name: "Dragon Slayer II",
    unlock: "Vorkath + Ava's Assembler + Rune Dragons",
    stage: "Mid-Late",
    icon: "Ava's_assembler.png",
    reqs: { magic: 75, smithing: 70, mining: 68, crafting: 62, agility: 60, thieving: 60, construction: 50, hitpoints: 50 },
    tip: "200 Quest Points required. Guarantees Ava's Assembler by 50 Vorkath KC and unlocks consistent 3.5M+ GP/h."
  },
  {
    id: "sote",
    name: "Song of the Elves",
    unlock: "Prifddinas + Corrupted Gauntlet (Bowfa) + Zalcano",
    stage: "Late",
    icon: "Bow_of_Faerdhinen.png",
    reqs: { agility: 70, construction: 70, farming: 70, herblore: 70, hunter: 70, mining: 70, smithing: 70, woodcutting: 70 },
    tip: "The iconic Base-70s milestone. Unlocks Bowfa grind (zero supply cost money maker) and Prifddinas."
  },
  {
    id: "wgs",
    name: "While Guthix Sleeps",
    unlock: "Tormented Demons (Synapse Weapons & Burning Claws)",
    stage: "Late",
    icon: "Dragon_claws.png",
    reqs: { thieving: 72, magic: 67, agility: 66, farming: 65, herblore: 65, hunter: 62 },
    tip: "Tormented Demons drop Tormented Synapses (Emberlight, Scorching Bow, Purging Staff) for huge mid-late GP."
  },
  {
    id: "dt2",
    name: "Desert Treasure II",
    unlock: "Vardorvis, Leviathan, Whisperer, Duke + BiS Rings",
    stage: "Endgame",
    icon: "Ancient_sceptre.png",
    reqs: { firemaking: 75, magic: 75, thieving: 62, herblore: 62, runecrafting: 60, construction: 60 },
    tip: "Unlocks the four Forgotten Bosses, Soulreaper Axe pieces and Ultor/Venator/Magus/Bellator Rings."
  }
];

export const FIRST_KILLS = [
  {
    id: "barrows",
    boss: "First Barrows Run",
    kcKey: "barrows_chests",
    stage: "Early",
    icon: "Ahrim's_robetop.png",
    gph: "0.8M - 1.2M GP/h",
    reqs: { magic: 50, prayer: 43, defence: 40 },
    gearTip: "Iban's Staff or Warped Sceptre + Protect from Melee/Magic/Ranged. Easy first PvM cash."
  },
  {
    id: "moons",
    boss: "First Perilous Moons / Scurrius",
    kcKey: "scurrius",
    stage: "Early",
    icon: "Dragon_scimitar.png",
    gph: "1.5M - 2.5M GP/h",
    reqs: { attack: 65, strength: 65, defence: 60, prayer: 43 },
    gearTip: "Teaches prayer switching and movement mechanics with free food inside Perilous Moons."
  },
  {
    id: "jad",
    boss: "First Fire Cape (TzTok-Jad)",
    kcKey: "tztok_jad",
    stage: "Mid",
    icon: "Fire_cape.png",
    gph: "BiS Melee Cape",
    reqs: { ranged: 75, prayer: 43, defence: 70 },
    gearTip: "Toxic Blowpipe + Blessed D'hide. Practice Jad prayer switches once on a simulator, then send it!"
  },
  {
    id: "vorkath",
    boss: "First Vorkath Kill",
    kcKey: "vorkath",
    stage: "Mid",
    icon: "Vorkath's_head.png",
    gph: "3.2M - 4.5M GP/h",
    reqs: { ranged: 80, magic: 75, prayer: 70, defence: 70 },
    gearTip: "Salve Amulet (ei) + Dragon Crossbow or Osmumten's Fang. Turn run OFF during acid phase!"
  },
  {
    id: "zulrah",
    boss: "First Zulrah Kill",
    kcKey: "zulrah",
    stage: "Mid",
    icon: "Toxic_blowpipe.png",
    gph: "2.8M - 4.0M GP/h",
    reqs: { ranged: 80, magic: 80, defence: 70, prayer: 45 },
    gearTip: "Start with Mage-only or 4-way switch + Ring of Recoil/Suffering. Essential for Western Hard Diary."
  },
  {
    id: "toa",
    boss: "First Raid: Tombs of Amascut (ToA)",
    kcKey: "tombs_of_amascut",
    stage: "Mid-Late",
    icon: "Osmumten's_fang.png",
    gph: "4.0M - 9.0M GP/h",
    reqs: { attack: 80, strength: 80, ranged: 80, magic: 80, prayer: 74 },
    gearTip: "Start with 50-150 Invocation solo or duo. Fang + Blowpipe + Trident clears 150s comfortably."
  },
  {
    id: "muspah",
    boss: "First Phantom Muspah",
    kcKey: "phantom_muspah",
    stage: "Late",
    icon: "Venator_bow.png",
    gph: "4.5M - 6.0M GP/h",
    reqs: { ranged: 85, magic: 82, prayer: 74, defence: 75 },
    gearTip: "Bowfa-only or Crossbow + Sapphire Bolts (e) for prayer shield phase. Amazing Venator Shard profit."
  },
  {
    id: "cg",
    boss: "First Corrupted Gauntlet (CG)",
    kcKey: "the_corrupted_gauntlet",
    stage: "Late",
    icon: "Bow_of_Faerdhinen.png",
    gph: "5.0M - 6.5M GP/h",
    reqs: { ranged: 85, magic: 85, defence: 80, prayer: 74 },
    gearTip: "Zero gear required! Learn T2 armor prep first. Best mechanical training ground in OSRS."
  },
  {
    id: "cox",
    boss: "First Chambers of Xeric (CoX)",
    kcKey: "chambers_of_xeric",
    stage: "Late",
    icon: "Twisted_bow.png",
    gph: "5.5M - 9.5M GP/h",
    reqs: { attack: 85, strength: 85, ranged: 85, magic: 85, herblore: 78, prayer: 77 },
    gearTip: "78 Herblore makes team raids smooth. Unlocks Twisted Bow, Ancestral and Prayer Scroll splits."
  },
  {
    id: "inferno",
    boss: "First Inferno (TzKal-Zuk)",
    kcKey: "tzkal_zuk",
    stage: "Endgame",
    icon: "Infernal_cape.png",
    gph: "BiS Prestige Cape",
    reqs: { ranged: 92, magic: 94, prayer: 77, defence: 85, hitpoints: 92 },
    gearTip: "Bowfa + Crystal or Twisted Bow + Ancient Sceptre. Master 1-tick alternating behind north pillar."
  }
];

export const ACHIEVEMENTS = [
  { id: "total_1000", title: "1,000 Total Level", cat: "Skills", icon: "Stats_icon.png", desc: "Crossed the 1,000 Total Level milestone.", check: (s) => s.total >= 1000, prog: (s) => Math.min(100, Math.round(s.total / 10)) },
  { id: "total_1500", title: "1,500 Total Worlds", cat: "Skills", icon: "Stats_icon.png", desc: "Unlocked 1,500+ skill total worlds.", check: (s) => s.total >= 1500, prog: (s) => Math.min(100, Math.round(s.total / 15)) },
  { id: "total_1750", title: "1,750 Total Veteran", cat: "Skills", icon: "Stats_icon.png", desc: "Unlocked 1,750+ total worlds.", check: (s) => s.total >= 1750, prog: (s) => Math.min(100, Math.round(s.total / 17.5)) },
  { id: "total_2000", title: "2,000 Total Elite", cat: "Skills", icon: "Max_cape.png", desc: "Entered the prestigious 2,000+ total club.", check: (s) => s.total >= 2000, prog: (s) => Math.min(100, Math.round(s.total / 20)) },
  { id: "base_70", title: "Base 70s (SotE Ready)", cat: "Skills", icon: "Quest_point_cape.png", desc: "All core tracked skills at level 70 or higher.", check: (s) => s.minSkill >= 70, prog: (s) => Math.min(100, Math.round((s.base70Count / 16) * 100)) },
  { id: "first_99", title: "First Skillcape (99)", cat: "Skills", icon: "Attack_cape.png", desc: "Reached level 99 in at least one skill.", check: (s) => s.count99 >= 1, prog: (s) => Math.min(100, Math.round((s.maxSkill / 99) * 100)) },
  { id: "five_99s", title: "Skillcape Collector (5x 99)", cat: "Skills", icon: "Max_cape.png", desc: "Reached level 99 in five or more skills.", check: (s) => s.count99 >= 5, prog: (s) => Math.min(100, Math.round((s.count99 / 5) * 100)) },
  { id: "cb_100", title: "Combat 100 (Elite Void)", cat: "Combat", icon: "Dragon_defender.png", desc: "Reached Combat Level 100 for Veteran Pest Control.", check: (s) => s.combat >= 100, prog: (s) => Math.min(100, Math.round(s.combat)) },
  { id: "cb_120", title: "Endgame Combat (120+)", cat: "Combat", icon: "Osmumten's_fang.png", desc: "Near-maxed Combat Level ready for all Raids.", check: (s) => s.combat >= 120, prog: (s) => Math.min(100, Math.round((s.combat / 120) * 100)) },
  { id: "jad_kc", title: "Fire Caper (Jad Slain)", cat: "PvM", icon: "Fire_cape.png", desc: "Defeated TzTok-Jad in the Fight Caves.", check: (s) => (s.bossKcs.tztok_jad || 0) >= 1 || s.owned.has("firecape"), prog: (s) => ((s.bossKcs.tztok_jad || 0) >= 1 || s.owned.has("firecape")) ? 100 : Math.min(95, Math.round((s.skills.ranged / 75) * 90)) },
  { id: "vorkath_50", title: "Vorkath Assembler (50 KC)", cat: "PvM", icon: "Ava's_assembler.png", desc: "50+ Vorkath KC or Ava's Assembler owned.", check: (s) => (s.bossKcs.vorkath || 0) >= 50 || s.owned.has("assembler"), prog: (s) => Math.min(100, Math.round(((s.bossKcs.vorkath || 0) / 50) * 100)) },
  { id: "zulrah_1", title: "Snake Charmer (Zulrah)", cat: "PvM", icon: "Toxic_blowpipe.png", desc: "Defeated Zulrah at least once.", check: (s) => (s.bossKcs.zulrah || 0) >= 1, prog: (s) => (s.bossKcs.zulrah || 0) >= 1 ? 100 : 0 },
  { id: "raid_1", title: "First Raid Clear", cat: "Raids", icon: "Twisted_bow.png", desc: "Completed CoX, ToB or Tombs of Amascut.", check: (s) => s.raidKcs >= 1, prog: (s) => s.raidKcs >= 1 ? 100 : 0 },
  { id: "raid_50", title: "Seasoned Raider (50+ KC)", cat: "Raids", icon: "Tumeken's_shadow.png", desc: "50+ combined Raid completions across Gielinor.", check: (s) => s.raidKcs >= 50, prog: (s) => Math.min(100, Math.round((s.raidKcs / 50) * 100)) },
  { id: "cg_1", title: "Red Prison Survivor", cat: "PvM", icon: "Bow_of_faerdhinen.png", desc: "Completed The Corrupted Gauntlet.", check: (s) => (s.bossKcs.the_corrupted_gauntlet || 0) >= 1, prog: (s) => (s.bossKcs.the_corrupted_gauntlet || 0) >= 1 ? 100 : 0 },
  { id: "boss_500", title: "Boss Hunter (500+ KC)", cat: "PvM", icon: "Slayer_helmet_(i).png", desc: "500+ total boss kills across your Hiscores.", check: (s) => s.totalBossKc >= 500, prog: (s) => Math.min(100, Math.round((s.totalBossKc / 500) * 100)) },
  { id: "zuk_kc", title: "Inferno Legend (Zuk)", cat: "Endgame", icon: "Infernal_cape.png", desc: "Conquered TzKal-Zuk and claimed the Infernal Cape.", check: (s) => (s.bossKcs.tzkal_zuk || 0) >= 1 || s.owned.has("inferno"), prog: (s) => ((s.bossKcs.tzkal_zuk || 0) >= 1 || s.owned.has("inferno")) ? 100 : 0 },
  { id: "gear_12", title: "Halfway to Endgame Gear", cat: "Gear", icon: "Old_school_bond.png", desc: "Marked 12+ progression upgrades as owned.", check: (s) => s.owned.size >= 12, prog: (s) => Math.min(100, Math.round((s.owned.size / 12) * 100)) }
];
