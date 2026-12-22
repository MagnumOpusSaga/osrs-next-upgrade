// OSRS Personalized Training, AFK, Money-Making & Quest Unlock Engine
// Driven by live OSRS Hiscores + RuneLite WikiSync (with local manual quest toggles)

const HIGH_IMPACT_QUESTS = [
  {
    name: "Children of the Sun",
    reqs: {},
    time: "10 mins",
    category: "AFK & Varlamore",
    unlocks: ["Gemstone Crab (10-min AFK Combat)", "Varlamore Region", "Perilous Moons path"],
    why: "Quick 10-minute quest with zero skill requirements. Immediately unlocks Varlamore and the Gemstone Crab in Tlati Rainforest, the chillest 10-minute AFK combat training spot in OSRS."
  },
  {
    name: "Bone Voyage",
    reqs: {},
    time: "15 mins",
    category: "Passive GP & AFK",
    unlocks: ["Fossil Island", "Birdhouse Runs (Hunter + GP)", "Ammonite Crabs", "Hardwood Trees"],
    why: "Unlocks Fossil Island: passive Hunter XP and ~50k GP per 2-minute birdhouse run, plus Ammonite Crabs and Mahogany/Teak tree patches."
  },
  {
    name: "Fairytale II - Cure a Queen",
    reqs: { thieving: 40, farming: 49, herblore: 57 },
    partialOk: true,
    time: "5 mins (start only)",
    category: "Travel QoL",
    unlocks: ["Fairy Rings across Gielinor"],
    why: "You only need to start the quest (no skill requirements needed to unlock Fairy Rings). Cuts travel time for Slayer, Farming, clues and bosses in half."
  },
  {
    name: "Perilous Moons",
    reqs: { slayer: 48, hunter: 20, fishing: 20, runecraft: 20, construction: 10 },
    prereqQuests: ["Children of the Sun"],
    time: "35 mins",
    category: "Zero-Supply Boss GP",
    unlocks: ["Moons of Peril (1.5M to 2.2M GP/hr)", "Blood/Blue/Eclipse Moon armor"],
    why: "Unlocks Moons of Peril where all food and potions are free inside the dungeon. One of the best mid-game money makers with zero supply cost."
  },
  {
    name: "Recipe for Disaster",
    reqs: { cooking: 70, agility: 48, mining: 50, fishing: 53, thieving: 53, herblore: 25, magic: 59, smithing: 40, firemaking: 50, ranged: 40, crafting: 40, fletching: 10, slayer: 10, woodcutting: 36 },
    time: "Multi-stage",
    category: "BiS Gear",
    unlocks: ["Barrows Gloves", "Culinaromancer Chest"],
    why: "The defining account milestone in OSRS. Barrows Gloves remain best-in-slot or near best-in-slot across Melee, Ranged and Magic for hundreds of hours."
  },
  {
    name: "Monkey Madness II",
    reqs: { slayer: 69, crafting: 70, hunter: 60, agility: 55, thieving: 55, firemaking: 60 },
    time: "2 hrs",
    category: "Max XP/hr & GP",
    unlocks: ["Maniacal Monkeys (Bursting & Chinning)", "Demonic Gorillas (2.5M+ GP/hr)", "Royal Seed Pod"],
    why: "Unlocks the fastest Ranged (Chinchompas) and Magic (Ice Burst/Barrage) XP in the game, plus Demonic Gorillas for Zenyte shards and a 1-click level-30 Wildy teleport."
  },
  {
    name: "Sins of the Father",
    reqs: { woodcutting: 62, fletching: 60, crafting: 56, agility: 52, attack: 50, slayer: 50, magic: 49 },
    time: "1.5 hrs",
    category: "AFK GP & Agility",
    unlocks: ["Vyrewatch Sentinels (AFK Melee GP)", "Hallowed Sepulchre", "Vyre Pickpocketing (3M+ GP/hr)"],
    why: "Unlocks Darkmeyer: ultra-AFK Vyrewatch Sentinels right next to a Prayer altar for Blood Shards, plus Hallowed Sepulchre (best Agility XP and GP)."
  },
  {
    name: "Dragon Slayer II",
    reqs: { magic: 75, smithing: 70, mining: 68, crafting: 62, agility: 60, thieving: 60, construction: 50, hitpoints: 50 },
    time: "2.5 hrs",
    category: "Boss GP & BiS Cape",
    unlocks: ["Vorkath (3M to 4M GP/hr)", "Ava's Assembler", "Rune Dragons", "Myths' Guild"],
    why: "Unlocks Vorkath (one of the most consistent solo money printers in OSRS), Ava's Assembler (+2 Ranged strength) and AFK Rune Dragons."
  },
  {
    name: "Song of the Elves",
    reqs: { agility: 70, construction: 70, farming: 70, herblore: 70, hunter: 70, mining: 70, smithing: 70, woodcutting: 70 },
    time: "3 hrs",
    category: "Endgame Hub",
    unlocks: ["Prifddinas", "Corrupted Gauntlet (4M+ GP/hr, 0 gear)", "Bowfa", "Elf Pickpocketing (3.5M GP/hr)", "Zalcano"],
    why: "Opens the best city in OSRS. Corrupted Gauntlet makes 4M+ GP/hr with zero gear required, and Bowfa unlocks almost every endgame raid and boss."
  },
  {
    name: "Beneath Cursed Sands",
    reqs: { agility: 62, crafting: 55, firemaking: 55 },
    time: "45 mins",
    category: "Raids",
    unlocks: ["Tombs of Amascut (ToA)", "Keris Partisan"],
    why: "Unlocks the most accessible solo-friendly raid in OSRS. Scalable difficulty from entry level to 4M to 9M GP/hr expert runs."
  },
  {
    name: "Secrets of the North",
    reqs: { agility: 69, thieving: 64, hunter: 56 },
    time: "1 hr",
    category: "Solo Boss GP",
    unlocks: ["Phantom Muspah (3.5M to 4.5M GP/hr)", "Ancient Sceptre"],
    why: "Unlocks Phantom Muspah, a super profitable solo boss dropping Ancient Essence and Venator Shards with steady alchables."
  },
  {
    name: "Desert Treasure II - The Fallen Empire",
    reqs: { firemaking: 75, magic: 75, thieving: 70, herblore: 62, runecraft: 60, construction: 60 },
    time: "4 hrs",
    category: "Endgame Bosses",
    unlocks: ["Vardorvis, Duke, Leviathan & Whisperer (5M to 8M GP/hr)", "BiS Rings"],
    why: "Unlocks four of the highest GP/hr solo bosses in OSRS along with the best-in-slot Ultor, Venator, Magus and Bellator rings."
  }
];

const AFK_SPOTLIGHT = [
  {
    id: "gemstone_crab",
    title: "Gemstone Crab (Tlati Rainforest)",
    skills: ["attack", "strength", "defence", "ranged", "magic"],
    minReqs: {},
    quest: "Children of the Sun",
    afkTimer: "10 min AFK",
    xpHr: "70k to 105k XP/hr",
    gpHr: "Free uncut gems",
    location: "Tlati Rainforest (Varlamore)",
    why: "Infinite HP, max hit of 1, zero defence and burrows every 10 minutes. Zero food or prayer cost, making it the #1 chill AFK spot to push 90+ Attack, Strength, Defence or Ranged."
  },
  {
    id: "vyrewatch",
    title: "Vyrewatch Sentinels",
    skills: ["attack", "strength", "defence"],
    minReqs: { attack: 70, strength: 70, prayer: 43 },
    quest: "Sins of the Father",
    afkTimer: "7 to 10 min AFK",
    xpHr: "60k to 80k XP/hr",
    gpHr: "1.1M to 1.5M GP/hr",
    location: "Darkmeyer (next to Altar & Bank)",
    why: "Auto-aggressive melee monsters right beside a Prayer altar and bank. Camp Protect from Melee and collect Blood Shards (~10M+ drop) while barely looking at the screen."
  },
  {
    id: "shooting_stars",
    title: "Shooting Stars (Solo / Star Miners)",
    skills: ["mining"],
    minReqs: { mining: 10 },
    quest: null,
    afkTimer: "7 min per tier (20+ min)",
    xpHr: "24k to 32k XP/hr",
    gpHr: "150k GP/hr (Gem bags)",
    location: "Gielinor (use Star Miners cc)",
    why: "One click every 7 minutes for pure Mining XP and Stardust (trade for Soft Clay or Gem Bags). Turns one of the most click-intensive skills into pure second-monitor chill."
  },
  {
    id: "karambwans",
    title: "Fishing Karambwans (Fish Barrel)",
    skills: ["fishing"],
    minReqs: { fishing: 65 },
    quest: "Tai Bwo Wannai Trio",
    afkTimer: "3.5 to 4 min AFK",
    xpHr: "35k to 42k XP/hr",
    gpHr: "250k to 350k GP/hr",
    location: "Fairy Ring DKP",
    why: "The fishing spot NEVER moves. With a Fish Barrel from Tempoross you get nearly 4 minutes of uninterrupted AFK fishing and quick banking via Fairy Ring."
  },
  {
    id: "redwoods",
    title: "Redwood Trees (Woodcutting Guild)",
    skills: ["woodcutting"],
    minReqs: { woodcutting: 90 },
    quest: null,
    afkTimer: "4.5 min fixed timer",
    xpHr: "65k to 72k XP/hr",
    gpHr: "120k GP/hr",
    location: "Woodcutting Guild (Kourend)",
    why: "Guaranteed 4 minutes 24 seconds per click with zero competition. The gold standard for AFK 99 Woodcutting."
  },
  {
    id: "ammonite_crabs",
    title: "Ammonite Crabs",
    skills: ["attack", "strength", "defence", "ranged"],
    minReqs: {},
    quest: "Bone Voyage",
    afkTimer: "10 min aggro reset",
    xpHr: "55k to 85k XP/hr",
    gpHr: "Fossils (120k XP lamps)",
    location: "Fossil Island North Beach",
    why: "Classic 10-minute AFK combat training that also drops Fossils for Varrock Museum XP lamps (great for early Runecraft or Herblore)."
  },
  {
    id: "zeah_bloods",
    title: "Zeah Blood Runes",
    skills: ["runecraft"],
    minReqs: { runecraft: 77, mining: 38, crafting: 38 },
    quest: null,
    afkTimer: "1.5 to 2 min AFK cycles",
    xpHr: "35k to 42k XP/hr",
    gpHr: "500k to 800k GP/hr",
    location: "Arceuus Dense Essence Mine",
    why: "Turns Runecraft from painful clicking into a relaxed, profitable AFK routine all the way to 99."
  },
  {
    id: "nmz",
    title: "Nightmare Zone (Normal Rumble)",
    skills: ["attack", "strength", "defence", "ranged"],
    minReqs: { attack: 60, strength: 60 },
    quest: null,
    afkTimer: "15 to 20 min AFK",
    xpHr: "70k to 110k XP/hr",
    gpHr: "Herb Boxes (~180k/day)",
    location: "Yanille",
    why: "With Absorption potions and 5 low-defence quest bosses, you can AFK for up to 20 minutes straight while earning NMZ points for imbues and daily Herb Boxes."
  }
];

const MONEY_MAKERS = [
  {
    id: "herb_runs",
    title: "Herb & Birdhouse Runs",
    type: "Skilling",
    minReqs: { farming: 32 },
    quest: null,
    gpHr: "2.0M to 3.5M effective GP/hr",
    effort: "5 mins every 80 mins",
    why: "Highest GP per minute of playtime for early and mid-game accounts. Plant Ranarr, Toadflax or Snapdragon with Ultracompost and Magic Secateurs."
  },
  {
    id: "blast_furnace",
    title: "Blast Furnace (Adamant / Rune Bars)",
    type: "Skilling",
    minReqs: { smithing: 70 },
    quest: null,
    gpHr: "1.0M to 1.8M GP/hr",
    effort: "Active",
    why: "Coal Bag + Ice Gloves at Blast Furnace delivers steady 1M+ GP/hr AND 90k+ Smithing XP/hr with almost no risk."
  },
  {
    id: "perilous_moons",
    title: "Moons of Peril (Varlamore)",
    type: "Bossing",
    minReqs: { attack: 70, strength: 70, defence: 70 },
    quest: "Perilous Moons",
    gpHr: "1.5M to 2.2M GP/hr",
    effort: "Medium (Zero supply cost)",
    why: "Free food and super potions inside the dungeon. Great mid-game PvM money maker with lucrative Blood Moon and Eclipse Moon drops."
  },
  {
    id: "zulrah",
    title: "Zulrah",
    type: "Bossing",
    minReqs: { ranged: 75, magic: 75 },
    quest: "Regicide",
    gpHr: "2.5M to 3.5M GP/hr",
    effort: "Medium-Active",
    why: "Consistent Zulrah's scales plus Tanzanite/Magic Fang uniques. Even smoother with Bowfa-only or Twinflame/Trident setups."
  },
  {
    id: "vyres_thieving",
    title: "Pickpocketing Vyres",
    type: "Skilling",
    minReqs: { thieving: 82 },
    quest: "Sins of the Father",
    gpHr: "2.5M to 3.5M GP/hr",
    effort: "Low-Medium (Shadow Veil)",
    why: "Rogue's outfit doubles Blood Shard drops! One of the best non-combat skilling money makers in the entire game."
  },
  {
    id: "elves_thieving",
    title: "Pickpocketing Elves (Prifddinas)",
    type: "Skilling",
    minReqs: { thieving: 85 },
    quest: "Song of the Elves",
    gpHr: "3.0M to 4.0M GP/hr",
    effort: "Medium (Shadow Veil)",
    why: "Enhanced Crystal Teleport Seeds (doubled with Rogue's Outfit) make Elves a top-tier skilling GP printer."
  },
  {
    id: "vorkath",
    title: "Vorkath",
    type: "Bossing",
    minReqs: { ranged: 80, defence: 75 },
    quest: "Dragon Slayer II",
    gpHr: "3.0M to 4.2M GP/hr",
    effort: "Chill-Medium",
    why: "Guaranteed Superior Dragon Bones + Blue Dragonhide every single kill. Zero RNG dry streaks and super easy to learn."
  },
  {
    id: "muspah",
    title: "Phantom Muspah",
    type: "Bossing",
    minReqs: { ranged: 82, magic: 80 },
    quest: "Secrets of the North",
    gpHr: "3.5M to 4.6M GP/hr",
    effort: "Medium-Active",
    why: "Steady alchables, Ranarr/Snapdragon seeds and Venator Shards. Outperforms Vorkath once you learn the prayer-shield phase."
  },
  {
    id: "corrupted_gauntlet",
    title: "Corrupted Gauntlet",
    type: "Bossing",
    minReqs: { ranged: 85, magic: 85, defence: 80 },
    quest: "Song of the Elves",
    gpHr: "4.0M to 5.5M GP/hr",
    effort: "High (0 GP gear needed)",
    why: "Requires zero gear or supplies, prints raw alchables every completion and has a chance at the 100M+ Enhanced Crystal Weapon Seed."
  },
  {
    id: "dt2_bosses",
    title: "DT2 Solo Bosses (Vardorvis / Leviathan)",
    type: "Bossing",
    minReqs: { attack: 90, strength: 90, ranged: 90, magic: 85 },
    quest: "Desert Treasure II - The Fallen Empire",
    gpHr: "5.0M to 8.0M GP/hr",
    effort: "High",
    why: "Top-tier solo endgame PvM with BiS ring vestiges and Soulreaper Axe pieces."
  },
  {
    id: "toa",
    title: "Tombs of Amascut (300+ Invocations)",
    type: "Bossing",
    minReqs: { attack: 85, strength: 85, ranged: 85, magic: 85 },
    quest: "Beneath Cursed Sands",
    gpHr: "4.5M to 9.0M GP/hr",
    effort: "High (Solo or Team)",
    why: "Scalable solo raid with Lightbearer, Osmumten's Fang, Masori and Tumeken's Shadow jackpot potential."
  }
];

// Curated 23-skill personalized training database (Active, AFK, Profit by level bracket)
const SKILL_GUIDES = {
  attack: {
    active: [
      { min: 1, title: "Quest XP (Waterfall, Fight Arena, Tree Gnome Village)", xp: "Skip 1 to 45+", gp: "Free", note: "Skip early levels instantly with classic Attack quests." },
      { min: 50, title: "Slayer Tasks (Black Mask / Slayer Helm)", xp: "60k to 95k XP/hr", gp: "+300k to 1.5M GP/hr", note: "Always train combat alongside Slayer when playing actively (+16.67% damage/accuracy)." },
      { min: 75, title: "Scurrius (Rat King) or Sulphur Naguas", xp: "110k to 145k XP/hr", gp: "Break-even / Profit", quest: "Perilous Moons", note: "Sulphur Naguas with Dual Macuahuitl + free Moonlight Potions hit 130k+ Melee XP/hr." }
    ],
    afk: [
      { min: 1, title: "Sand Crabs / Ammonite Crabs", xp: "40k to 75k XP/hr", gp: "Fossils", afk: "10 min AFK", quest: "Bone Voyage", note: "Great early 10-minute AFK spot before Varlamore." },
      { min: 50, title: "Gemstone Crab (Tlati Rainforest)", xp: "70k to 105k XP/hr", gp: "Uncut Gems", afk: "10 min AFK", quest: "Children of the Sun", note: "Infinite HP, max hit 1, zero food/prayer needed. Best stress-free AFK combat spot in OSRS." },
      { min: 75, title: "Vyrewatch Sentinels (AFK + Blood Shards)", xp: "60k to 78k XP/hr", gp: "+1.2M GP/hr", afk: "8 min AFK", quest: "Sins of the Father", note: "Slightly less XP/hr than Gemstone Crab, but prints 1M+ GP/hr next to a Prayer altar." }
    ],
    profit: [
      { min: 1, title: "Chaos Druids / Slayer", xp: "35k XP/hr", gp: "+250k GP/hr", note: "Collect Ranarr weeds while building early combat stats." },
      { min: 70, title: "Moons of Peril / Vyrewatch Sentinels", xp: "65k XP/hr", gp: "+1.2M to 2.0M GP/hr", quest: "Perilous Moons", note: "Train melee while banking millions with zero supply costs." },
      { min: 85, title: "Vardorvis / Vorkath (DHL) / ToA", xp: "60k+ XP/hr", gp: "+3.5M to 7.0M GP/hr", quest: "Dragon Slayer II", note: "Endgame melee bossing pays for your entire bank." }
    ],
    milestones: [[60, "Dragon Scimitar / Dragon Claws"], [70, "Abyssal Whip & Barrows"], [75, "Arclight / Godswords / Fang (82)"], [82, "Osmumten's Fang"]]
  },
  strength: {
    active: [
      { min: 1, title: "Waterfall Quest + Fight Arena + Monkey Madness", xp: "Skip 1 to 45+", gp: "Free", note: "Strength increases max hit, so always train Strength 5 to 10 levels ahead of Attack." },
      { min: 60, title: "Slayer with Dragon Scimitar / Zombie Axe", xp: "65k to 95k XP/hr", gp: "+300k to 1.5M GP/hr", note: "Zombie Axe (65 Atk) or Abyssal Bludgeon / Fang keep DPS high on Slayer tasks." },
      { min: 75, title: "Sulphur Naguas (Dual Macuahuitl)", xp: "120k to 155k XP/hr", gp: "Free supplies", quest: "Perilous Moons", note: "Free Moonlight Potions inside Neypotzli give infinite Super Combat + Prayer." }
    ],
    afk: [
      { min: 1, title: "Sand Crabs / Ammonite Crabs", xp: "45k to 75k XP/hr", gp: "Fossils", afk: "10 min AFK", quest: "Bone Voyage", note: "Easy 10-minute AFK resets." },
      { min: 50, title: "Gemstone Crab (Tlati Rainforest)", xp: "75k to 110k XP/hr", gp: "Uncut Gems", afk: "10 min AFK", quest: "Children of the Sun", note: "Click once every 10 minutes with zero food or prayer. Effortless path to 90 to 99 Strength." },
      { min: 75, title: "Nightmare Zone (Dharok / Obsidian)", xp: "85k to 115k XP/hr", gp: "+180k/day Herb Boxes", afk: "15 to 20 min AFK", note: "Full Obsidian + Berserker Necklace gives 15-minute AFK Strength training." }
    ],
    profit: [
      { min: 1, title: "Slayer Tasks", xp: "45k XP/hr", gp: "+300k GP/hr", note: "Build Slayer level early so profitable tasks unlock faster." },
      { min: 70, title: "Vyrewatch Sentinels / Moons of Peril", xp: "70k XP/hr", gp: "+1.2M to 2.0M GP/hr", quest: "Sins of the Father", note: "Consistent Blood Shards and Moon armor pieces." },
      { min: 85, title: "Vorkath (Lance) / Duke / Vardorvis", xp: "65k XP/hr", gp: "+3.5M to 7.0M GP/hr", quest: "Dragon Slayer II", note: "Top solo melee GP/hr in OSRS." }
    ],
    milestones: [[70, "High Max Hit Spike"], [85, "Raid-Ready Melee DPS"], [92, "Halfway to 99"], [99, "Max Melee Hit"]]
  },
  defence: {
    active: [
      { min: 1, title: "Quest XP (Dragon Slayer I, Holy Grail, Monkey Madness)", xp: "Skip 1 to 45+", gp: "Free", note: "Quests easily push you straight into Rune and Fighter Torso territory." },
      { min: 65, title: "Defensive Ice Bursting (Dust Devils / Nechryaels)", xp: "120k to 180k Def+Mag XP/hr", gp: "+400k GP/hr", note: "Defensive casting Ice Burst on Slayer tasks trains Defence AND Magic together for profit." },
      { min: 75, title: "Defensive Barraging Maniacal Monkeys", xp: "160k to 220k Def XP/hr", gp: "-700k GP/hr", quest: "Monkey Madness II", note: "Fastest Defence XP in the game while also gaining massive Magic XP." }
    ],
    afk: [
      { min: 1, title: "Ammonite Crabs", xp: "45k to 75k XP/hr", gp: "Fossils", afk: "10 min AFK", quest: "Bone Voyage", note: "Relaxed early Defence training." },
      { min: 50, title: "Gemstone Crab (Tlati Rainforest)", xp: "70k to 105k XP/hr", gp: "Uncut Gems", afk: "10 min AFK", quest: "Children of the Sun", note: "Zero defence, infinite HP, max hit 1. Ideal 10-minute AFK method all the way to 90 to 99 Defence." },
      { min: 75, title: "Guthan's / Obsidian NMZ or Vyrewatch", xp: "65k to 95k XP/hr", gp: "+1.2M GP/hr (Vyres)", afk: "10 to 20 min AFK", quest: "Sins of the Father", note: "Train Defence passively while earning Blood Shards." }
    ],
    profit: [
      { min: 1, title: "Slayer Tasks (Controlled Whip)", xp: "60k XP/hr", gp: "+500k GP/hr", note: "Train Attack, Strength and Defence evenly on profitable tasks." },
      { min: 70, title: "Defensive Bursting Nechryaels / Dust Devils", xp: "120k+ XP/hr", gp: "+500k GP/hr", note: "Alchable drops easily cover runes and profit." },
      { min: 80, title: "Rune Dragons / Vyrewatch Sentinels", xp: "65k XP/hr", gp: "+1.2M to 1.6M GP/hr", quest: "Dragon Slayer II", note: "Super chill AFK money makers." }
    ],
    milestones: [[60, "Dragon Boots / Defender"], [70, "Barrows & Piety"], [75, "Blood Moon / Serp Helm"], [80, "Torva / Masori (f)"]]
  },
  ranged: {
    active: [
      { min: 1, title: "Dwarf Cannon + Slayer / Quests", xp: "40k to 70k XP/hr", gp: "-150k GP/hr", note: "Shadow of the Storm + Horror from the Deep skip early levels fast." },
      { min: 55, title: "Chinchompas at MM1/MM2 Caves", xp: "250k to 650k XP/hr", gp: "-1.5M GP/hr", quest: "Monkey Madness II", note: "Fastest Ranged XP in OSRS. Red Chins at Maniacal Monkeys hit 500k+ XP/hr." },
      { min: 75, title: "Venator Bow Slayer / Blowpipe Tasks", xp: "110k to 180k XP/hr", gp: "+300k GP/hr", note: "Venator Bow makes multi-combat Slayer tasks effortless and fast." }
    ],
    afk: [
      { min: 1, title: "Dorgeshuun Crossbow at Ammonite Crabs", xp: "40k to 60k XP/hr", gp: "Very cheap", afk: "10 min AFK", quest: "Bone Voyage", note: "Bone bolts cost almost nothing." },
      { min: 50, title: "Gemstone Crab (Magic Shortbow / Blowpipe / Atlatl)", xp: "70k to 110k XP/hr", gp: "Uncut Gems", afk: "10 min AFK", quest: "Children of the Sun", note: "10 minutes of pure AFK Ranged XP with zero food or prayer." },
      { min: 75, title: "Venator Bow at NMZ or Kurasks", xp: "85k to 115k XP/hr", gp: "+400k GP/hr (Kurasks)", afk: "10 min AFK", note: "Bouncing arrows clear rooms automatically." }
    ],
    profit: [
      { min: 65, title: "Brutal Black Dragons (77 Slayer) / Barrows", xp: "45k XP/hr", gp: "+900k to 1.2M GP/hr", note: "Very chill safespot Ranged profit." },
      { min: 75, title: "Vorkath / Zulrah / Phantom Muspah", xp: "55k XP/hr", gp: "+3.0M to 4.5M GP/hr", quest: "Dragon Slayer II", note: "Consistent multi-million GP/hr solo bosses." },
      { min: 85, title: "Corrupted Gauntlet / Leviathan / CoX", xp: "60k XP/hr", gp: "+4.5M to 7.5M GP/hr", quest: "Song of the Elves", note: "Endgame Ranged money makers." }
    ],
    milestones: [[61, "Rune Crossbow"], [75, "Toxic Blowpipe"], [80, "Bowfa (Bow of Faerdhinen)"], [85, "Twisted Bow"]]
  },
  magic: {
    active: [
      { min: 1, title: "Quest XP (Witch's Potion, Imp Catcher) + Fire Strike", xp: "25k to 50k XP/hr", gp: "Cheap", note: "Early quests jump straight past level 20." },
      { min: 55, title: "High Alchemy while Agility / Questing", xp: "65k XP/hr (0-time)", gp: "+150k GP/hr", note: "Alch profitable rune/d'hide items while running rooftops for zero-time Magic XP." },
      { min: 70, title: "Ice Burst / Barrage (Slayer or MM2 Monkeys)", xp: "180k to 350k XP/hr", gp: "Profit on Slayer", quest: "Monkey Madness II", note: "Ice Bursting Dust Devils & Nechryaels is fast AND profitable." }
    ],
    afk: [
      { min: 1, title: "Splashing (-65 Magic Attack)", xp: "14k to 35k XP/hr", gp: "Cheap", afk: "20 min AFK", note: "Click once every 20 minutes anywhere safe." },
      { min: 50, title: "Gemstone Crab (Fire Bolt + Chaos Gauntlets)", xp: "55k to 80k XP/hr", gp: "Uncut Gems", afk: "10 min AFK", quest: "Children of the Sun", note: "Way more XP than splashing and just as AFK." },
      { min: 86, title: "Plank Make (Lunar Spellbook)", xp: "90k XP/hr", gp: "+300k to 450k GP/hr", afk: "1.5 min AFK", note: "Auto-casts a full inventory of Mahogany logs for profit + AFK Magic XP." }
    ],
    profit: [
      { min: 55, title: "High Alchemy / Charging Air Orbs", xp: "60k XP/hr", gp: "+350k to 500k GP/hr", note: "Guaranteed profit with tiny startup capital." },
      { min: 75, title: "Barrows / Zulrah / Bursting Nechryaels", xp: "80k to 160k XP/hr", gp: "+1.0M to 3.0M GP/hr", note: "Magic shines at Barrows (Wind Wave/Blast) and Zulrah." },
      { min: 85, title: "Whisperer / Corrupted Gauntlet / ToA", xp: "60k XP/hr", gp: "+4.5M to 8.0M GP/hr", quest: "Desert Treasure II - The Fallen Empire", note: "Endgame Magic PvM." }
    ],
    milestones: [[55, "High Level Alchemy"], [75, "Trident of the Seas / Swamp"], [82, "Ice Blitz & Ancient Sceptre"], [94, "Ice Barrage & Vengeance"]]
  },
  prayer: {
    active: [
      { min: 1, title: "Chaos Altar (Wilderness) - Dragon Bones", xp: "450k to 650k XP/hr", gp: "50% bone save!", note: "Bring 1 inventory at a time with Burning Amulet. Saves half your total cost even if PKed occasionally." },
      { min: 30, title: "Gilded Altar (W330 Rimmington POH)", xp: "350k to 500k XP/hr", gp: "Safe (3.5x XP)", note: "100% safe alternative using Phials to un-note bones outside W330 houses." },
      { min: 43, title: "Blessed Bone Shards (Varlamore Libation Bowl)", xp: "300k to 900k XP/hr", gp: "Very cost-effective", quest: "Children of the Sun", note: "Super chill safe Prayer XP in Varlamore using Blessed Sunfire Wine + Bone Shards." }
    ],
    afk: [
      { min: 1, title: "Gilded Altar (Auto-Offer)", xp: "250k XP/hr", gp: "Safe", afk: "1 min AFK", note: "Click once per inventory on a W330 Gilded Altar." },
      { min: 30, title: "Cam Torum Calcified Rocks (Mining + Prayer)", xp: "12k Prayer + 38k Mining/hr", gp: "Free", afk: "1.5 min AFK", quest: "Perilous Moons", note: "Mine Bone Shards AFK for free passive Prayer XP." }
    ],
    profit: [
      { min: 1, title: "Ensouled Heads / Bonecrusher on Slayer", xp: "Passive", gp: "Profit via Slayer", note: "Bring Bonecrusher or Ash Sanctifier on every Slayer task for free passive Prayer XP." }
    ],
    milestones: [[43, "All Protection Prayers"], [70, "Piety (Huge Melee DPS)"], [74, "Rigour (BiS Ranged)"], [77, "Augury (BiS Magic)"]]
  },
  slayer: {
    active: [
      { min: 1, title: "Mazchna / Chaeldar / Wilderness Slayer", xp: "20k to 35k XP/hr", gp: "+200k to 600k GP/hr", note: "Wilderness Slayer (Krystilia) gives huge Slayer points + Larran's Keys early on." },
      { min: 65, title: "Duradel / Nieve (Bursting & Cannon Tasks)", xp: "40k to 75k XP/hr", gp: "+600k to 1.5M GP/hr", note: "Extend Dust Devils & Nechryaels and burst them in Catacombs of Kourend." },
      { min: 85, title: "Duradel + Boss Slayer (Cerb / Araxxor / Hydra)", xp: "35k to 80k XP/hr", gp: "+2.0M to 4.5M GP/hr", note: "Alchemical Hydra (95) and Araxxor (92) are massive GP printers." }
    ],
    afk: [
      { min: 1, title: "Catacombs of Kourend (Auto-Aggro + Proselyte)", xp: "25k to 45k XP/hr", gp: "+400k GP/hr", afk: "6 to 8 min AFK", note: "Camp Protect from Melee with Bonecrusher + Ancient Mace spec at POH." },
      { min: 75, title: "Venator Bow Catacombs / Gargoyles (Auto-Smash)", xp: "40k to 65k XP/hr", gp: "+700k to 1.1M GP/hr", afk: "5 to 8 min AFK", note: "Gargoyles with Guthan's or Blood Fury are ultra-relaxed profit." }
    ],
    profit: [
      { min: 65, title: "Dust Devils / Kurasks / Gargoyles (75)", xp: "35k XP/hr", gp: "+700k to 1.2M GP/hr", note: "Steady alchables every single task." },
      { min: 80, title: "Nechryaels / Abyssal Demons / Vorkath (Blue Dragons)", xp: "40k XP/hr", gp: "+1.2M to 3.5M GP/hr", note: "Do Vorkath on Blue Dragon tasks for massive GP + Slayer Helmet bonus." },
      { min: 92, title: "Araxxor (92) & Alchemical Hydra (95)", xp: "35k XP/hr", gp: "+3.5M to 5.0M GP/hr", note: "Two of the richest Slayer bosses in OSRS." }
    ],
    milestones: [[65, "Dust Devils (Bursting)"], [75, "Gargoyles (Steady GP)"], [85, "Abyssal Demons"], [95, "Alchemical Hydra"]]
  },
  construction: {
    active: [
      { min: 1, title: "Daddy's Home Miniquest + Crude/Oak Larders", xp: "150k to 450k XP/hr", gp: "-7 GP/XP", note: "Fastest bursts of XP in the game using Oak Larders (33) -> Oak Dungeon Doors (74)." },
      { min: 52, title: "Mahogany Tables / Mythical Cape Racks", xp: "450k to 900k XP/hr", gp: "-12 GP/XP", note: "Mythical Cape Racks (47, DS2) save huge GP per XP." },
      { min: 50, title: "Mahogany Homes (Budget Contract Training)", xp: "140k to 220k XP/hr", gp: "60% cheaper!", note: "Slower than tables but saves tens of millions of GP and unlocks Plank Sack." }
    ],
    afk: [
      { min: 50, title: "Mahogany Homes (Relaxed Pacing)", xp: "140k to 200k XP/hr", gp: "Saves 60% GP", afk: "Low intensity", note: "Way easier on your wrists than spam-clicking Mahogany Tables." }
    ],
    profit: [
      { min: 83, title: "83 Construction Max POH (Saves Hours Everywhere!)", xp: "Utility ROI", gp: "Huge indirect GP", note: "With Crystal Saw + Spicy Stew (+8 boost), 83 unlocks Ornate Rejuvenation Pool, Fairy Ring & Occult Altar." }
    ],
    milestones: [[50, "Mounted Glory & Portal Room"], [75, "Gilded Altar"], [83, "Max POH (Ornate Pool + Jewellery Box)"], [99, "Unlimited House Teleports"]]
  },
  mining: {
    active: [
      { min: 1, title: "Power-Mining Iron Ore (Mining Guild)", xp: "55k to 75k XP/hr", gp: "Unidentified Minerals", note: "Fastest simple active XP and earns Mining Gloves." },
      { min: 60, title: "Blast Mine / Volcanic Mine", xp: "70k to 95k XP/hr", gp: "+400k to 700k GP/hr", note: "Volcanic Mine (Fossil Island) is super chill AND high XP/hr." },
      { min: 70, title: "3-Tick Granite (Quarry)", xp: "100k to 130k XP/hr", gp: "None", note: "Highest Mining XP/hr in the game if you want max speed." }
    ],
    afk: [
      { min: 10, title: "Shooting Stars (Star Miners)", xp: "24k to 32k XP/hr", gp: "+150k GP/hr", afk: "7 min per click", note: "Best second-monitor AFK Mining method from level 10 to 99." },
      { min: 41, title: "Cam Torum Calcified Rocks (Bone Shards)", xp: "35k to 45k XP/hr", gp: "+12k Prayer XP/hr", afk: "1.5 min AFK", quest: "Perilous Moons", note: "Super chill Varlamore Mining that banks free Prayer XP." },
      { min: 92, title: "Amethyst (Mining Guild)", xp: "20k to 24k XP/hr", gp: "+400k to 550k GP/hr", afk: "2 min AFK", note: "Ultra-AFK profitable Mining to 99." }
    ],
    profit: [
      { min: 30, title: "Motherlode Mine (Upper Level at 72)", xp: "40k to 52k XP/hr", gp: "+300k GP/hr", note: "Unlocks Prospector Outfit and Coal Bag." },
      { min: 70, title: "Zalcano (Prifddinas)", xp: "15k XP/hr", gp: "+1.2M to 1.8M GP/hr", quest: "Song of the Elves", note: "Fun group skilling boss printing bars, ores and Crystal Tool Seeds." },
      { min: 92, title: "Amethyst / Runite Ore", xp: "22k XP/hr", gp: "+500k to 900k GP/hr", note: "Steady relaxed GP." }
    ],
    milestones: [[60, "Mining Guild"], [72, "Upper Motherlode Mine"], [85, "Runite Ore"], [92, "Amethyst (AFK GP)"]]
  },
  woodcutting: {
    active: [
      { min: 1, title: "Quests -> Oaks -> Willows -> Teaks (35)", xp: "50k to 90k XP/hr", gp: "None", note: "Fossil Island Hardwood Teaks (35) are fast and right beside a bank." },
      { min: 65, title: "Sulliuscep Mushrooms (Fossil Island)", xp: "85k to 110k XP/hr", gp: "Fossils (Prayer/XP)", quest: "Bone Voyage", note: "Best non-tick-manipulation Woodcutting XP + tons of Fossils." }
    ],
    afk: [
      { min: 30, title: "Willows / Maples / Forestry Events", xp: "35k to 55k XP/hr", gp: "+80k GP/hr", afk: "1 to 2 min AFK", note: "Forestry worlds give +10 invisible level boost and fixed tree timers." },
      { min: 60, title: "Yew Trees (Woodcutting Guild)", xp: "40k to 50k XP/hr", gp: "+120k GP/hr", afk: "2 min AFK", note: "+7 invisible boost in the guild." },
      { min: 90, title: "Redwood Trees (Woodcutting Guild)", xp: "65k to 72k XP/hr", gp: "+120k GP/hr", afk: "4.5 min AFK", note: "One of the best AFK activities in all of OSRS." }
    ],
    profit: [
      { min: 60, title: "Yews / Magic Trees (75) + Bird Nests", xp: "30k to 45k XP/hr", gp: "+150k to 220k GP/hr", note: "Wear Strung Rabbit Foot for extra bird nest seeds." }
    ],
    milestones: [[60, "Woodcutting Guild"], [61, "Dragon Axe"], [75, "Magic Trees"], [90, "Redwoods (4.5 min AFK)"]]
  },
  fishing: {
    active: [
      { min: 1, title: "Sea Slug Quest -> Fly Fishing / Tempoross (35)", xp: "45k to 75k XP/hr", gp: "+250k GP/hr", note: "Tempoross is fun, profitable and unlocks the Fish Barrel (game-changer for AFK Fishing!)." },
      { min: 58, title: "Barbarian Fishing (Otto's Grotto)", xp: "55k to 75k XP/hr", gp: "+Agility & Str XP", note: "Trains Fishing, Agility and Strength simultaneously." }
    ],
    afk: [
      { min: 58, title: "Barbarian Fishing (CoX Bank)", xp: "50k XP/hr", gp: "Free Agility XP", afk: "1.5 min AFK", note: "Very relaxed clicking." },
      { min: 65, title: "Karambwans (with Fish Barrel)", xp: "38k to 42k XP/hr", gp: "+300k GP/hr", afk: "3.5 to 4 min AFK", quest: "Tai Bwo Wannai Trio", note: "Spot never moves! Best AFK fishing in OSRS." },
      { min: 82, title: "Anglerfish / Sacred Eels (87)", xp: "20k to 24k XP/hr", gp: "+350k to 450k GP/hr", afk: "2 to 3 min AFK", note: "Sacred Eels never require banking (cut into Zulrah scales on the spot)." }
    ],
    profit: [
      { min: 35, title: "Tempoross", xp: "55k to 75k XP/hr", gp: "+250k to 400k GP/hr", note: "Reward permit loot scales up past 81 Fishing." },
      { min: 82, title: "Minnows / Anglerfish / Dark Crabs (85)", xp: "45k XP/hr", gp: "+400k to 650k GP/hr", note: "Dark Crabs with Wildy Elite Diary + Fish Barrel are surprisingly profitable." }
    ],
    milestones: [[35, "Tempoross & Fish Barrel"], [65, "Karambwans (AFK King)"], [82, "Minnows & Anglerfish"], [91, "Morytania Elite Diary"]]
  },
  cooking: {
    active: [
      { min: 1, title: "Wines (Jug of Water + Grapes at 35)", xp: "350k to 480k XP/hr", gp: "-300k GP/hr", note: "Fastest 99 Cooking in the game (under 30 hours total!)." },
      { min: 65, title: "1-Tick Karambwans (Hosidius Range)", xp: "700k to 900k XP/hr", gp: "+300k GP/hr", note: "Insane XP/hr AND profit once you stop burning them." }
    ],
    afk: [
      { min: 35, title: "Cooking Fish at Myths' Guild / Rogues' Den / Hosidius", xp: "160k to 260k XP/hr", gp: "+150k to 350k GP/hr", afk: "1 min AFK", note: "Use Cooking Gauntlets (Family Crest) + Hosidius Range to stop burning Sharks/Anglers early." }
    ],
    profit: [
      { min: 70, title: "Karambwans / Sharks (80) / Anglerfish (84)", xp: "200k to 260k XP/hr", gp: "+250k to 450k GP/hr", note: "Easy, profitable 99 while watching YouTube." }
    ],
    milestones: [[35, "Jug of Wine (450k XP/hr)"], [70, "Recipe for Disaster"], [80, "Sharks w/ Gauntlets"], [99, "Cooking Cape (Never Burn)"]]
  },
  firemaking: {
    active: [
      { min: 1, title: "Burn Logs -> Wintertodt (50)", xp: "150k to 300k XP/hr", gp: "+250k to 450k GP/hr", note: "Wintertodt at 50+ gives fast XP, profit, Pyromancer outfit and Tome of Fire chance." },
      { min: 75, title: "Burning Magic / Redwood Logs (90) at GE", xp: "300k to 520k XP/hr", gp: "-1M GP/hr", note: "Fastest raw XP/hr if you want to rush 99." }
    ],
    afk: [
      { min: 50, title: "Forester's Campfire (Bonfires)", xp: "100k to 175k XP/hr", gp: "Cheap", afk: "1.5 min AFK", note: "Add logs to a Forester's Campfire for completely AFK Firemaking." }
    ],
    profit: [
      { min: 50, title: "Wintertodt (Mass or Solo)", xp: "220k to 300k XP/hr", gp: "+300k to 500k GP/hr", note: "Free Woodcutting, Fletching and Construction XP on the side." }
    ],
    milestones: [[50, "Wintertodt"], [75, "Desert Treasure II"], [85, "Infernal Axe"], [90, "Redwood Logs"]]
  },
  fletching: {
    active: [
      { min: 1, title: "Darts (Mithril / Adamant / Rune / Amethyst)", xp: "1.0M to 2.5M XP/hr", gp: "-3 to -6 GP/XP", note: "0-time XP you can fletch while running Agility rooftops or Herbiboar." },
      { min: 55, title: "Stringing Maple / Yew (70) / Magic Longbows (85)", xp: "160k to 240k XP/hr", gp: "+200k to 350k GP/hr", note: "Profitable and simple." }
    ],
    afk: [
      { min: 55, title: "Cutting Yew (70) / Magic Longbows (85)", xp: "110k to 145k XP/hr", gp: "+150k GP/hr", afk: "50 sec AFK", note: "Relaxed bankstanding with small profit." }
    ],
    profit: [
      { min: 70, title: "Stringing Yew / Magic Longbows or Ruby/Diamond Bolts", xp: "180k XP/hr", gp: "+250k to 450k GP/hr", note: "Always check live GE margins on bowstrings vs. unstrung bows." }
    ],
    milestones: [[55, "Maple Longbows"], [70, "Yew Longbows"], [85, "Magic Longbows"], [90, "Amethyst Darts"]]
  },
  crafting: {
    active: [
      { min: 1, title: "Blowing Molten Glass -> Air Battlestaves (66)", xp: "120k to 330k XP/hr", gp: "-2 to -5 GP/XP", note: "Air Battlestaves or Green/Black D'hide Bodies are ultra-fast." },
      { min: 77, title: "Black D'hide Bodies (84) / Cutting Gems", xp: "350k to 450k XP/hr", gp: "-4 GP/XP", note: "Quickest path to the Crafting Cape (closest bank teleport in OSRS!)." }
    ],
    afk: [
      { min: 46, title: "Blowing Unpowered Orbs / Lantern Lenses / Light Orbs (87)", xp: "80k to 110k XP/hr", gp: "Very cheap", afk: "50 sec AFK", note: "Super chill bankstanding with tiny cost." },
      { min: 75, title: "Amethyst Dart Tips (89)", xp: "55k XP/hr", gp: "+100k GP/hr", afk: "50 sec AFK", note: "Profitable AFK Crafting." }
    ],
    profit: [
      { min: 30, title: "Gold Bracelets / Sapphire/Emerald Rings -> Dragonstone Jewelry", xp: "55k to 100k XP/hr", gp: "+250k to 450k GP/hr", note: "Edgeville Furnace jewelry turns Crafting into a profit skill." }
    ],
    milestones: [[70, "Monkey Madness II / SOTE"], [75, "Slayer Rings"], [85, "Fury / Tormented Bracelet"], [99, "Crafting Cape (Best Bank Tele)"]]
  },
  smithing: {
    active: [
      { min: 1, title: "The Knight's Sword (1 to 29!) -> Blast Furnace Gold Bars (40)", xp: "300k to 380k XP/hr", gp: "-5 GP/XP", note: "Goldsmith Gauntlets at Blast Furnace are the fastest realistic Smithing XP." },
      { min: 50, title: "Giants' Foundry (Mithril/Addy Alloys)", xp: "140k to 220k XP/hr", gp: "+250k to 400k GP/hr", note: "Engaging minigame that PROFITS while giving 180k+ XP/hr and unlocks Double Ammo Mould." }
    ],
    afk: [
      { min: 35, title: "Smelting Cannonballs (Double Ammo Mould)", xp: "25k XP/hr", gp: "+300k to 450k GP/hr", afk: "1.5 to 2.5 min AFK", note: "Classic AFK money maker at Edgeville Furnace." },
      { min: 74, title: "Adamant Platebodies / Dart Tips", xp: "70k to 200k XP/hr", gp: "+100k GP/hr (Dart tips)", afk: "1 min AFK", note: "Dart tips are slow, AFK and often profitable." }
    ],
    profit: [
      { min: 50, title: "Blast Furnace (Steel / Mithril / Addy 70 / Rune 85)", xp: "85k to 105k XP/hr", gp: "+1.0M to 1.8M GP/hr", note: "Requires Coal Bag + Ice Gloves for max GP/hr." }
    ],
    milestones: [[40, "Gold Bars (Blast Furnace)"], [70, "Dragon Slayer II / Addy Bars"], [85, "Rune Bars (1.5M+ GP/hr)"], [88, "Adamant Platebodies"]]
  },
  herblore: {
    active: [
      { min: 1, title: "Druidic Ritual -> Prayer Potions (38) -> Super Combat (90)", xp: "250k to 450k XP/hr", gp: "-5 to -9 GP/XP", note: "Check live potion margins before buying supplies in bulk." },
      { min: 60, title: "Mastering Mixology (Varlamore)", xp: "65k to 90k XP/hr", gp: "Saves 60% herbs + Unlocks!", quest: "Children of the Sun", note: "Unlocks Prescription Goggles & Alchemist's Amulet which permanently save Herblore GP." }
    ],
    afk: [
      { min: 38, title: "Making Potions / Cleaning Herbs (Degrime Spell)", xp: "120k to 250k XP/hr", gp: "Varies", afk: "20 to 30 sec cycles", note: "Use Bank Tags + Withdrawal-14 for smooth rhythm." }
    ],
    profit: [
      { min: 3, title: "Cleaning Grimy Herbs / Making Unfinished Potions", xp: "40k XP/hr", gp: "+300k to 600k GP/hr", note: "Always profitable on high-demand herbs like Ranarr, Snapdragon and Torstol." }
    ],
    milestones: [[70, "Song of the Elves"], [78, "CoX Raids Potions"], [81, "Saradomin Brews"], [90, "Super Combat Potions"]]
  },
  agility: {
    active: [
      { min: 1, title: "Tourist Trap -> Canifis (40) -> Seers' Village (60)", xp: "35k to 58k XP/hr", gp: "Marks of Grace (Graceful)", note: "Get Full Graceful early at Canifis/Seers'!" },
      { min: 52, title: "Hallowed Sepulchre (Darkmeyer)", xp: "65k to 98k XP/hr", gp: "+800k to 2.5M GP/hr", quest: "Sins of the Father", note: "Actually fun Agility! Floor 5 (92 Agility) prints 2M+ GP/hr with Ring of Endurance drops." },
      { min: 70, title: "Pollnivneach / Rellekka (80) / Ardougne Rooftop (90)", xp: "55k to 68k XP/hr", gp: "+300k GP/hr (Amylase)", note: "Ardougne Rooftop with Elite Diary is smooth and steady to 99." }
    ],
    afk: [
      { min: 58, title: "Barbarian Fishing (Passive Agility XP)", xp: "6k to 7k Agi + 65k Fish/hr", gp: "Free", afk: "1.5 min AFK", note: "Skip early/mid Agility levels passively while training Fishing." }
    ],
    profit: [
      { min: 52, title: "Wilderness Agility Course (Mass) or Hallowed Sepulchre", xp: "55k to 95k XP/hr", gp: "+1.5M to 2.5M GP/hr", note: "Wildy Agility dispenser prints huge alchables in mass worlds; Sepulchre is 100% safe." }
    ],
    milestones: [[60, "Seers' Rooftop"], [70, "Song of the Elves & Taverley Pipe"], [80, "Rellekka Rooftop"], [92, "Sepulchre Floor 5 (2M+ GP/hr)"]]
  },
  thieving: {
    active: [
      { min: 1, title: "Fruit Stalls (25) -> Blackjacking (45) -> Artefacts (49)", xp: "80k to 220k XP/hr", gp: "+100k GP/hr", note: "Stealing Artefacts in Port Piscarilius is 180k+ XP/hr and much chillier than Blackjacking." },
      { min: 55, title: "Ardougne Knights (Splash World) / Pyramid Plunder", xp: "140k to 250k XP/hr", gp: "+250k GP/hr", note: "Wear Rogue's Outfit + Dodgy Necklaces + Ardougne Medium Diary." },
      { min: 82, title: "Vyres (82) & Elves (85) with Shadow Veil", xp: "120k to 160k XP/hr", gp: "+2.5M to 4.0M GP/hr", quest: "Sins of the Father", note: "Huge money while pushing 99 Thieving." }
    ],
    afk: [
      { min: 50, title: "Varlamore Wealthy Citizens (Distraction Auto-Pickpocket)", xp: "60k to 75k XP/hr", gp: "+150k GP/hr + Easy Clues", afk: "1 min AFK", quest: "Children of the Sun", note: "One click auto-pickpockets for ~15 seconds whenever a citizen is distracted, plus House Keys." },
      { min: 55, title: "Ardougne Knights (Foot Pedal / 1-Spot)", xp: "140k to 230k XP/hr", gp: "+250k GP/hr", afk: "No mouse movement", note: "Zero camera or mouse movement needed on splash worlds." }
    ],
    profit: [
      { min: 82, title: "Pickpocketing Vyres (Blood Shards) & Elves (Crystal Seeds)", xp: "130k XP/hr", gp: "+2.5M to 4.0M GP/hr", quest: "Song of the Elves", note: "Top skilling GP/hr in OSRS." }
    ],
    milestones: [[50, "Wealthy Citizens & Rogue's Outfit"], [55, "Ardougne Knights"], [82, "Vyres (3M GP/hr)"], [85, "Elves (3.5M GP/hr)"]]
  },
  runecraft: {
    active: [
      { min: 1, title: "Temple of the Eye -> Guardians of the Rift (27)", xp: "40k to 65k XP/hr", gp: "+300k to 500k GP/hr", note: "GOTR makes Runecraft actually enjoyable AND unlocks Raiments of the Eye (+60% bonus runes!)." },
      { min: 75, title: "Lava Runes (Magic Imbue) / Ourania Altar (ZMI)", xp: "60k to 105k XP/hr", gp: "+300k GP/hr (ZMI)", note: "Daeyalt Essence boosts ZMI XP by +50%." }
    ],
    afk: [
      { min: 77, title: "Zeah Blood Runes (Arceuus)", xp: "35k to 42k XP/hr", gp: "+550k to 800k GP/hr", afk: "1.5 min AFK", note: "The legendary AFK Runecraft unlock at 77." },
      { min: 90, title: "Zeah Soul Runes", xp: "45k to 50k XP/hr", gp: "+450k GP/hr", afk: "1.5 min AFK", note: "Even faster AFK XP to 99." }
    ],
    profit: [
      { min: 44, title: "Nature / Law / Cosmic / True Blood Altar (77)", xp: "35k to 50k XP/hr", gp: "+1.2M to 2.2M GP/hr", note: "True Blood Altar with Raiments of the Eye + Blood Essence prints 2M+ GP/hr." },
      { min: 95, title: "Wrath Runes (Myths' Guild)", xp: "35k XP/hr", gp: "+2.0M to 2.5M GP/hr", quest: "Dragon Slayer II", note: "Super fast banking via Mythical Cape + Crafting Cape." }
    ],
    milestones: [[27, "Guardians of the Rift"], [77, "Zeah Blood Runes (AFK)"], [85, "Colossal Pouch"], [95, "Wrath Runes (2M+ GP/hr)"]]
  },
  hunter: {
    active: [
      { min: 1, title: "Varrock Museum Quiz (1 to 9) + Birdhouse Runs", xp: "120k+ effective XP/hr", gp: "+1.5M effective GP/hr", quest: "Bone Voyage", note: "Birdhouses easily carry you straight from 9 to 70+ passively." },
      { min: 46, title: "Hunter Rumours (Varlamore Hunter Guild)", xp: "90k to 180k XP/hr", gp: "+400k to 700k GP/hr", quest: "Children of the Sun", note: "Like Slayer for Hunter! Great variety, loot sacks, Quetzal Whistle and Guild outfit." },
      { min: 80, title: "Herbiboar (Fossil Island) / Black Chinchompas (73)", xp: "120k to 170k XP/hr", gp: "+600k to 1.2M GP/hr", quest: "Bone Voyage", note: "Herbiboar is super relaxed and drops tons of high-level herbs." }
    ],
    afk: [
      { min: 5, title: "Birdhouse Runs (Every 50 mins)", xp: "4k to 5.5k XP per 2 min", gp: "+50k GP/run", afk: "Passive", quest: "Bone Voyage", note: "Zero grinding required." },
      { min: 60, title: "Maniacal Monkeys (MM2)", xp: "90k to 110k XP/hr", gp: "Free", afk: "30 to 45 sec AFK", quest: "Monkey Madness II", note: "Super chill banana-basket Hunter training." }
    ],
    profit: [
      { min: 63, title: "Red Chinchompas / Black Chinchompas (73) / Hunter Rumours", xp: "110k to 160k XP/hr", gp: "+700k to 1.4M GP/hr", note: "Black Chins in Wilderness are big profit with a Royal Seed Pod escape." }
    ],
    milestones: [[46, "Varlamore Hunter Rumours"], [63, "Red Chinchompas"], [70, "Song of the Elves"], [80, "Herbiboar"]]
  },
  farming: {
    active: [
      { min: 1, title: "Fairytale I + Tree Runs (Oak -> Maple -> Yew -> Magic)", xp: "100k+ XP per 10-min run", gp: "Cheap w/ Fruit Trees", note: "Fruit Trees (Papaya/Palm/Dragonfruit) + Hardwood Mahogany Trees on Fossil Island make 99 Farming effortless." },
      { min: 34, title: "Tithe Farm (Auto-Weed + Seed Box + Herb Sack)", xp: "70k to 110k XP/hr", gp: "Unlocks", note: "Only active Farming training; great for unlocking Herb Sack & Auto-Weed." }
    ],
    afk: [
      { min: 15, title: "Daily Fruit Tree + Hardwood Tree + Hespori Runs", xp: "150k+ XP/day (10 mins)", gp: "Cheap / Profit w/ Herbs", afk: "Passive daily", note: "10 minutes a day reaches 99 Farming without ever grinding." }
    ],
    profit: [
      { min: 32, title: "Ranarr / Toadflax / Snapdragon Herb Runs + Yanillian Hops", xp: "25k XP/run", gp: "+2.0M to 3.5M effective GP/hr", note: "Farming Guild contracts (65 / 85) add free seed packs worth 100k+ each." }
    ],
    milestones: [[32, "Ranarr Herbs (Big GP)"], [65, "Farming Guild Medium Contracts"], [85, "Hard Contracts + Torstol"], [99, "Farming Cape (Bank + Spirit Tree)"]]
  },
  hitpoints: {
    active: [
      { min: 1, title: "Trained Automatically via All Combat & Slayer", xp: "33% of Combat XP", gp: "Varies", note: "Always level Hitpoints naturally while training Attack, Strength, Defence, Ranged and Magic." }
    ],
    afk: [
      { min: 50, title: "Gemstone Crab (Tlati Rainforest)", xp: "25k to 35k HP XP/hr", gp: "Uncut Gems", afk: "10 min AFK", quest: "Children of the Sun", note: "Passive HP XP alongside your 10-minute AFK combat training." }
    ],
    profit: [
      { min: 70, title: "Bossing & Slayer", xp: "20k to 35k HP XP/hr", gp: "+1.5M to 5.0M GP/hr", note: "Natural byproduct of PvM." }
    ],
    milestones: [[70, "Survive Mid-Game Bosses"], [85, "Raid Comfort Zone"], [99, "Max 99 HP & Regen Cape"]]
  }
};

export const ALL_23_SKILLS = [
  "attack", "hitpoints", "mining",
  "strength", "agility", "smithing",
  "defence", "herblore", "fishing",
  "ranged", "thieving", "cooking",
  "prayer", "crafting", "firemaking",
  "magic", "fletching", "woodcutting",
  "runecraft", "slayer", "farming",
  "construction", "hunter"
];

function capSkill(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function getSkillLevel(state, skill) {
  if (state.skills && state.skills[skill]) return Number(state.skills[skill]) || 1;
  if (state.allSkills && state.allSkills[skill] && state.allSkills[skill].level) {
    return Number(state.allSkills[skill].level) || 1;
  }
  return 1;
}

export function isQuestDone(state, questName, manualQuests) {
  if (!questName) return true;
  if (manualQuests && manualQuests.has(questName)) return true;
  const qMap = state.wikiSync?.quests;
  if (!qMap) return false;
  if (qMap[questName] === 2) return true;
  // Fairytale II only needs to be started (status 1 or 2) for Fairy Rings
  if (questName === "Fairytale II - Cure a Queen" && qMap[questName] >= 1) return true;
  return false;
}

export function checkSkillReqs(state, reqs) {
  const missing = [];
  for (const [sk, need] of Object.entries(reqs || {})) {
    const have = getSkillLevel(state, sk);
    if (have < need) missing.push({ skill: sk, have, need, diff: need - have });
  }
  return missing;
}

function pickBestForLevel(list, lv) {
  if (!list || !list.length) return null;
  let best = list[0];
  for (const m of list) {
    if (lv >= m.min) best = m;
  }
  return best;
}

export function getSkillDetail(state, skill, manualQuests) {
  const lv = getSkillLevel(state, skill);
  const g = SKILL_GUIDES[skill] || SKILL_GUIDES.attack;
  const active = pickBestForLevel(g.active, lv);
  const afk = pickBestForLevel(g.afk, lv);
  const profit = pickBestForLevel(g.profit, lv);
  const nextMilestone = (g.milestones || []).find(([mlv]) => mlv > lv) || [99, `99 ${capSkill(skill)} Skillcape`];

  const decorate = (m) => {
    if (!m) return null;
    const unlocked = isQuestDone(state, m.quest, manualQuests);
    return { ...m, unlocked };
  };

  return {
    skill,
    name: capSkill(skill),
    level: lv,
    active: decorate(active),
    afk: decorate(afk),
    profit: decorate(profit),
    nextMilestone: { level: nextMilestone[0], label: nextMilestone[1], levelsLeft: Math.max(0, nextMilestone[0] - lv) }
  };
}

export function getPersonalizedAfkFeed(state, manualQuests) {
  return AFK_SPOTLIGHT.map((item) => {
    const missingSkills = checkSkillReqs(state, item.minReqs);
    const questDone = isQuestDone(state, item.quest, manualQuests);
    const skillReady = missingSkills.length === 0;
    const fullyUnlocked = skillReady && questDone;
    // Highlight Gemstone Crab first whenever combat stats aren't all 99!
    let score = fullyUnlocked ? 100 : (skillReady ? 65 : 20);
    if (item.id === "gemstone_crab") {
      const avgCmb = (getSkillLevel(state, "attack") + getSkillLevel(state, "strength") + getSkillLevel(state, "defence")) / 3;
      if (avgCmb < 99) score += 25;
    }
    return { ...item, missingSkills, questDone, skillReady, fullyUnlocked, score };
  }).sort((a, b) => b.score - a.score);
}

export function getPersonalizedMoneyFeed(state, manualQuests) {
  return MONEY_MAKERS.map((item) => {
    const missingSkills = checkSkillReqs(state, item.minReqs);
    const questDone = isQuestDone(state, item.quest, manualQuests);
    const skillReady = missingSkills.length === 0;
    const fullyUnlocked = skillReady && questDone;
    const score = (fullyUnlocked ? 200 : skillReady ? 100 : 10) + (item.id === "dt2_bosses" ? 50 : item.id === "toa" ? 48 : item.id === "corrupted_gauntlet" ? 45 : item.id === "muspah" ? 42 : item.id === "vorkath" ? 40 : item.id === "elves_thieving" ? 36 : item.id === "vyres_thieving" ? 34 : item.id === "zulrah" ? 32 : item.id === "herb_runs" ? 30 : item.id === "perilous_moons" ? 28 : 20);
    return { ...item, missingSkills, questDone, skillReady, fullyUnlocked, score };
  }).sort((a, b) => b.score - a.score);
}

export function getPersonalizedQuestFeed(state, manualQuests) {
  return HIGH_IMPACT_QUESTS.map((q) => {
    const done = isQuestDone(state, q.name, manualQuests);
    const missingSkills = checkSkillReqs(state, q.reqs);
    const readyNow = !done && (q.partialOk || missingSkills.length === 0);
    const totalMissingLv = missingSkills.reduce((a, b) => a + b.diff, 0);
    let score = done ? -100 : readyNow ? 200 : Math.max(10, 120 - totalMissingLv);
    if (q.name === "Children of the Sun" && !done) score += 40;
    if (q.name === "Bone Voyage" && !done) score += 30;
    return { ...q, done, missingSkills, readyNow, score };
  }).sort((a, b) => b.score - a.score);
}
