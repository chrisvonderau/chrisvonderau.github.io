/* Unicorn Joust 2 - arenas, riders, difficulty and jokes. */
window.UJ = window.UJ || {};
UJ.Data = (() => {
  const P = (x, y, w) => ({ x, y, w });
  const arenas = [
    { name: "Molten Pit", tip: "Old-school rules: rock ledges, hot lava, and a hand that grabs. Flap free!", theme: 10, plat: "rock", floor: "lava", hazard: "lava", hand: true, base: true,
      platforms: [P(80, 530, 290), P(910, 530, 290), P(470, 420, 340), P(40, 300, 250), P(990, 300, 250), P(500, 185, 280)] },
    { name: "Cotton Candy Clouds", tip: "Everything is bouncy. Everything.", theme: 1, plat: "cloud", floor: "cloud", hazard: "bouncy",
      platforms: [P(60, 565, 240), P(520, 585, 240), P(980, 565, 240), P(280, 450, 220), P(780, 450, 220), P(40, 320, 200), P(1040, 320, 200), P(500, 305, 280), P(250, 190, 200), P(830, 190, 200)] },
    { name: "Crystal Caverns", tip: "Watch the ceiling. Crystals fall when they wobble!", theme: 2, plat: "crystal", floor: "crystal", hazard: "stalactite",
      platforms: [P(80, 555, 260), P(940, 555, 260), P(450, 470, 380), P(150, 360, 240), P(890, 360, 240), P(520, 260, 240)] },
    { name: "Pumpkin Patch", tip: "Baron Von Grumpus wants his patch back. Hit him from above!", theme: 3, plat: "pumpkin", floor: "pumpkin", hazard: null, boss: "baron",
      platforms: [P(120, 545, 280), P(880, 545, 280), P(520, 430, 240), P(140, 305, 220), P(920, 305, 220)] },
    { name: "Stormy Castle", tip: "When a column glows, lightning is coming. Move!", theme: 4, plat: "stone", floor: "stone", hazard: "lightning",
      platforms: [P(60, 565, 220), P(1000, 565, 220), P(380, 500, 200), P(700, 500, 200), P(180, 385, 260), P(840, 385, 260), P(520, 290, 240), P(120, 200, 180), P(980, 200, 180)] },
    { name: "Lava Bakery", tip: "The floor is hot caramel. Stay on the cake!", theme: 5, plat: "cake", floor: "lava", hazard: "lava",
      platforms: [P(200, 545, 240), P(840, 545, 240), P(520, 455, 240), P(60, 400, 200), P(1020, 400, 200), P(330, 300, 240), P(710, 300, 240), P(520, 185, 240)] },
    { name: "Frozen Peaks", tip: "Slippery ice and gusty winds. Hold on to your helmet!", theme: 6, plat: "ice", floor: "ice", hazard: "wind",
      platforms: [P(90, 555, 320), P(870, 555, 320), P(480, 455, 320), P(150, 335, 260), P(870, 335, 260), P(510, 230, 260)] },
    { name: "Rainbow Throne", tip: "The Duchess of Doom throws pies. Dodge, then bonk!", theme: 7, plat: "rainbow", floor: "rainbow", hazard: null, boss: "duchess",
      platforms: [P(100, 555, 260), P(920, 555, 260), P(480, 470, 320), P(200, 345, 220), P(860, 345, 220), P(540, 235, 200)] },
  ];

  const diffs = [
    { name: "Easy", desc: "Lots of lives, gentle foes, you win close calls. Finish it all!", lives: 5, maxLives: 9, speed: 0.68, flap: 1.55, tieWin: true, tie: 16, invuln: 210, hatch: 1.7, bossHp: [4, 5], hurts: false, continues: Infinity, waveLife: true, countAdj: -1, ai: 0.45 },
    { name: "Normal", desc: "A fair fight. A few continues if things go sideways.", lives: 4, maxLives: 7, speed: 1, flap: 1, tieWin: false, tie: 8, invuln: 150, hatch: 1, bossHp: [5, 7], hurts: true, continues: 3, waveLife: false, countAdj: 0, ai: 0.75 },
    { name: "Hard", desc: "Fast, mean Grumpicorns. One continue. Good luck!", lives: 3, maxLives: 5, speed: 1.25, flap: 0.75, tieWin: false, tie: 6, invuln: 120, hatch: 0.72, bossHp: [7, 9], hurts: true, continues: 1, waveLife: false, countAdj: 1, ai: 1 },
  ];

  const pal = {
    p1: { body: "#ffb3c7", mane: ["#ff5e7e", "#ffa94d", "#ffe066", "#69db7c", "#74c0fc", "#b197fc"], horn: ["#fff5d6", "#ffc94d"], hoof: "#ffd43b", muzzle: "#ffd6e0", armor: "#ffd43b", armorDark: "#d9480f", plume: "#ff4d6d", saddle: "#e64980", pennant: "#ff4d6d", wing: ["#ffffff", "#ffd6e6"], tag: "#ff6b8a" },
    p2: { body: "#a5d8ff", mane: ["#4dabf7", "#9775fa", "#e599f7", "#63e6be", "#ffffff"], horn: ["#ffffff", "#9ad8ff"], hoof: "#dee2e6", muzzle: "#d0ebff", armor: "#dee2e6", armorDark: "#5c7cfa", plume: "#7048e8", saddle: "#4c6ef5", pennant: "#4dabf7", wing: ["#ffffff", "#d0ebff"], tag: "#5aa9ff" },
    e0: { body: "#9c6b4e", mane: ["#ff922b", "#e8590c", "#ffc078"], horn: ["#ced4da", "#868e96"], hoof: "#343a40", muzzle: "#c08a6a", armor: "#adb5bd", armorDark: "#495057", plume: "#e8590c", saddle: "#a61e4d", pennant: "#e8590c", wing: ["#8d6e63", "#5d4037"], grumpy: true },
    e1: { body: "#6741d9", mane: ["#f06595", "#cc5de8", "#ffa8e5"], horn: ["#e9ecef", "#adb5bd"], hoof: "#212529", muzzle: "#8f6ae6", armor: "#868e96", armorDark: "#343a40", plume: "#f06595", saddle: "#212529", pennant: "#cc5de8", wing: ["#5f3dc4", "#3b2a80"], grumpy: true },
    e2: { body: "#2b3a4a", mane: ["#20c997", "#12b886", "#96f2d7"], horn: ["#63e6be", "#0ca678"], hoof: "#0b1218", muzzle: "#3d5166", armor: "#495057", armorDark: "#141a1f", plume: "#20c997", saddle: "#0b7285", pennant: "#20c997", wing: ["#22303d", "#111a22"], grumpy: true },
    baron: { body: "#7a5a43", mane: ["#ffa94d", "#f76707", "#ffd8a8"], horn: ["#ffe066", "#f59f00"], hoof: "#212529", muzzle: "#a07a60", armor: "#868e96", armorDark: "#343a40", plume: "#f76707", saddle: "#862e9c", pennant: "#f76707", wing: ["#6d4c41", "#3e2723"], grumpy: true, crown: true },
    duchess: { body: "#3b2a5c", mane: ["#ff6bcb", "#da77f2", "#ffd43b", "#ff922b"], horn: ["#fff3bf", "#fab005"], hoof: "#1a1030", muzzle: "#5c4680", armor: "#e599f7", armorDark: "#5f3dc4", plume: "#ff6bcb", saddle: "#c2255c", pennant: "#ff6bcb", wing: ["#4a3570", "#251840"], grumpy: true, crown: true },
  };

  const knightNames = ["Sir Loin", "Sir Cumference", "Lady Grumblesworth", "Sir Lance-a-Little", "Dame Sourpuss", "Count Cranky", "Sir Fumbles", "Lord Huffington", "Sir Snoozalot", "Duke of Earl Grey", "Lady Pickles", "Sir Pouts-a-Lot", "Baron Bumblebum", "Sir Wobbles", "Dame Doodlebug", "Sir Squeaks", "Lord Grumbleguts", "Sir Mopes"];
  const bonkWords = ["BONK!", "BONKED!", "Unhorsed!", "Yoink!", "Boop!", "Kerplunk!", "Ding!"];
  const comboWords = ["", "", "Double Bonk!", "TRIPLE BONK!", "BONKTASTIC!", "UNBONKABLE!"];
  const taunts = ["Back to the stable!", "Neigh-sayer!", "Polish that lance!", "Get off my cloud!", "Hoof-ul!", "Ha! Rainbow sherbet!"];
  const chickLines = ["Hmph!", "Peep. Rude.", "I want my pony!", "Cheep shot!", "Put me down!", "I'm telling Mom!"];
  const waveQuips = ["Tidy jousting!", "Nobody tell their moms.", "Grumpicorns: 0. Rainbows: everything.", "Lances up, dignity optional.", "That'll leave a mark.", "Sparkles everywhere!"];
  const arenaQuips = [
    "The pit is cooled. The lava hand will sulk for a week.",
    "Cloud cleanup complete. Still bouncy, though.",
    "The caverns sparkle in your honor.",
    "Baron Von Grumpus is filing a complaint.",
    "The castle is quiet. Too quiet. Nope, just thunder.",
    "The bakery is saved! Free cupcakes for life.",
    "You thawed the peaks with pure bravery.",
    "The Rainbow Kingdom is saved!",
  ];
  const bosses = {
    baron: { name: "Baron Von Grumpus", pal: "baron", scale: 1.85, intro: "I am Baron Von Grumpus! Kneel, sparkle ponies!", hurt: ["Ow! My dignity!", "That was a practice round!", "Mother warned me about this!", "My mustache!"], minion: "Minions! Do something useful!", defeat: "I shall write a strongly worded letter!" },
    duchess: { name: "The Duchess of Doom", pal: "duchess", scale: 2.05, intro: "The Duchess of Doom does not lose! Have a pie!", hurt: ["My crown is crooked!", "How dare you!", "I just had this armor polished!", "Pie them! PIE THEM ALL!"], minion: "Guards! Bring more pies!", defeat: "Fine! Keep your silly rainbows!" },
  };
  const gameOverLines = ["The Grumpicorns are insufferable now.", "Even the chicks are laughing.", "Shake it off. Unicorns always get up."];
  return { arenas, diffs, pal, knightNames, bonkWords, comboWords, taunts, chickLines, waveQuips, arenaQuips, bosses, gameOverLines };
})();
