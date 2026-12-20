// Game data: cast, parts, regions, upgrades, difficulty, TALLY's lines.
// Region authors: read CHARACTERS for ids you can pass to ctx.spawn.* and ctx.dialogue.say({who:…}).

export const SAVE_KEY = 'the-vanished-save-v1';
export const SETTINGS_KEY = 'the-vanished-settings-v1';

// ── Difficulty: THE one place fight length and danger are tuned. ───────────────────────────────────────────────
// How long a fight lasts is set by what the crew deals (regions keep their own enemy hit points):
//   meleeDamage / rangedDamage  × the Commander's (and player two's) swings and shots
//   allyDamage                  × computer-played crewmates and recruits, so the player stays the star
//   enemyHp                     × every enemy's hit points (the regions' own numbers, including Flight 19's aircraft)
// Abilities (RB) and recruit skills (LB) are NOT scaled: they are the big hitters, on purpose. Shots hit harder than
// fists because ammunition is scarce. How dangerous a fight is: playerDamageTaken, enemyCd (attack rate), enemyWindup
// (length of the red warning), reviveInPlace (Easy never sends you back). Measured with a button-mashing test player on
// the Rome arena (Easy): recruits ≈ 10 s, shield wall ≈ 20 s, champion ≈ 40 s; a person takes about half as long again.
export const DIFFICULTY = {
  easy:   { id: 'easy',   label: 'Easy',   blurb: 'Generous health, strong auto-aim, you get straight back up. Finish the story.',
            meleeDamage: 0.3, rangedDamage: 0.5, allyDamage: 0.14,
            playerDamageTaken: 0.4, enemyHp: 0.7, aimCone: 0.55, hipCone: 1.5, enemySpread: 0.1, enemyCd: 1.5, enemyWindup: 1.5, enemyAggro: 0.85, loot: 1.5, reviveTime: 2.0, reviveInPlace: true, drain: 0.5 },
  normal: { id: 'normal', label: 'Normal', blurb: 'A fair fight. Dodge the wind-ups, mind your ammo.',
            meleeDamage: 0.36, rangedDamage: 0.58, allyDamage: 0.18,
            playerDamageTaken: 1.0, enemyHp: 1.0, aimCone: 0.28, hipCone: 0.7, enemySpread: 0.05, enemyCd: 1.0, enemyWindup: 1.0, enemyAggro: 1.0, loot: 1.0, reviveTime: 3.0, reviveInPlace: false, drain: 1 },
  hard:   { id: 'hard',   label: 'Hard',   blurb: 'Enemies hit hard and aim well. Little help aiming. For the stubborn.',
            meleeDamage: 0.4, rangedDamage: 0.62, allyDamage: 0.2,
            playerDamageTaken: 1.55, enemyHp: 1.35, aimCone: 0.13, hipCone: 0.3, enemySpread: 0.025, enemyCd: 0.75, enemyWindup: 0.75, enemyAggro: 1.2, loot: 0.8, reviveTime: 4.0, reviveInPlace: false, drain: 1.25 },
};

export const PARTS = {
  flux_coil:        { id: 'flux_coil',        name: 'Flux Coil',        region: 'rome',     glyph: '⌬', blurb: 'Turns raw reactor output into thrust. The Legion uses it as a trophy.' },
  nav_gyro:         { id: 'nav_gyro',         name: 'Nav Gyro',         region: 'flight19', glyph: '◎', blurb: 'Tells the ship which way is home. Flight 19 could have used one.' },
  coolant_heart:    { id: 'coolant_heart',    name: 'Coolant Heart',    region: 'roanoke',  glyph: '❖', blurb: 'Keeps the engines from melting. The colony keeps its cellar cold with it.' },
  singularity_core: { id: 'singularity_core', name: 'Singularity Core', region: 'wreck',    glyph: '✦', blurb: 'The only thing that opens the door we came through.' },
};
export const PART_ORDER = ['flux_coil', 'nav_gyro', 'coolant_heart', 'singularity_core'];

export const REGIONS = {
  rome:     { id: 'rome',     name: 'The Ninth Legion', era: 'Lost AD 117',  part: 'flux_coil',        blurb: 'Five thousand men marched into the mist and never marched out. They have kept the drill up.', twist: 'Arena brawl', sw: 'linear-gradient(120deg,#7a2a14,#d08a3a)', tip: 'fight for it, trade for it, or earn it' },
  flight19: { id: 'flight19', name: 'Flight 19',        era: 'Lost 1945',    part: 'nav_gyro',         blurb: 'Five Avenger bombers on a training run. Their leader is still looking for Florida.', twist: 'You fly one', sw: 'linear-gradient(120deg,#1c4a6a,#8ac0d8)', tip: 'a small astronaut is rumoured to live in a capsule out there' },
  roanoke:  { id: 'roanoke',  name: 'The Lost Colony',  era: 'Lost c. 1590', part: 'coolant_heart',    blurb: 'Three generations deep and running a tidy town in the fog. Somebody there is lying.', twist: 'Who do you trust?', sw: 'linear-gradient(120deg,#26323a,#8a9a94)', tip: 'bring a lantern and a suspicious nature' },
  wreck:    { id: 'wreck',    name: 'The City of Z',    era: 'Lost 1925',    part: 'singularity_core', blurb: 'Colonel Fawcett found his lost city after all. It is a starship, and it is not empty.', twist: 'Puzzle & guardian', sw: 'linear-gradient(120deg,#063a3a,#35e0c0)', tip: 'hardest of the four — go last' },
};
export const REGION_ORDER = ['rome', 'flight19', 'roanoke', 'wreck'];

// ---------------------------------------------------------------------------------------------
// Cast. `look` drives the procedural figure (always available). `model`/`anims`/`clipMap` are filled
// in by src/game/models.js when rigged GLBs exist in assets/models (see ENGINE.md → Characters).
export const CHARACTERS = {
  // ── crew ──
  vonderau: { id: 'vonderau', name: 'Commander Vonderau', short: 'Commander', title: 'Mission commander', role: 'Balanced', crew: true, height: 1.82, prop: 'blaster',
    look: { kind: 'crew', suit: 0xe4e8ec, trim: 0x22304a, accent: 0xff7a2a, skin: 0xe8b894, hair: 0x7a7672, hairStyle: 'short' },
    stats: { maxHp: 110, speed: 5.3, meleeDmg: 24, rangedDmg: 17, fireCd: 0.28, usesAmmo: true }, ability: 'rally' },
  slim: { id: 'slim', name: 'Buck "Slim" Dawson', short: 'Slim', title: 'Pilot', role: 'Marksman', crew: true, height: 1.92, prop: 'blaster',
    look: { kind: 'crew', suit: 0xdcd6c4, trim: 0x3a2c22, accent: 0xd02a2a, skin: 0xd9a57c, hair: 0x5a3a1c, hairStyle: 'short', moustache: true, hat: 'cap', build: 0.94 },
    stats: { maxHp: 95, speed: 5.4, meleeDmg: 18, rangedDmg: 25, fireCd: 0.24, usesAmmo: true, range: 55 }, ability: 'marksman' },
  dottie: { id: 'dottie', name: 'Dottie Okafor', short: 'Dottie', title: 'Engineer', role: 'Gadgeteer', crew: true, height: 1.68, prop: 'wrench',
    look: { kind: 'crew', suit: 0xd8dde3, trim: 0x2b3440, accent: 0xffc928, skin: 0x7a4a2c, hair: 0x14100e, hairStyle: 'bun' },
    stats: { maxHp: 100, speed: 5.6, meleeDmg: 26, rangedDmg: 15, fireCd: 0.3, usesAmmo: true }, ability: 'gadget' },
  doc: { id: 'doc', name: 'Dr. Lars Pembrook', short: 'Doc', title: 'Flight surgeon', role: 'Medic', crew: true, height: 1.78, prop: 'blaster',
    look: { kind: 'crew', suit: 0xeef2f4, trim: 0x2a4a4a, accent: 0x3fd6a0, skin: 0xf1d2b8, hair: 0xd8c690, hairStyle: 'short', glasses: true, build: 0.96 },
    stats: { maxHp: 90, speed: 5.2, meleeDmg: 16, rangedDmg: 15, fireCd: 0.3, usesAmmo: true }, ability: 'heal' },
  tally: { id: 'tally', name: 'TALLY', short: 'TALLY', title: 'Ship\u2019s robot', robot: true },

  // ── the lost (recruitable) ──
  earhart: { id: 'earhart', name: 'Amelia Earhart', short: 'Amelia', title: 'Aviator · lost 1937', lost: true, height: 1.74, skill: 'updraft', style: 'ranged', prop: 'blaster',
    look: { kind: 'pilot37', suit: 0x6a4428, legs: 0xb8a078, trim: 0x2a1c12, accent: 0xf2ecdc, skin: 0xf1c9a5, hair: 0xa8764a, hairStyle: 'curly' },
    stats: { maxHp: 120, rangedDmg: 14, fireCd: 0.4 }, seat: 'She has waited since 1937 to finish a flight.' },
  marcus: { id: 'marcus', name: 'Centurion Marcus', short: 'Marcus', title: 'Ninth Legion · lost AD 117', lost: true, height: 1.84, skill: 'shieldwall', style: 'melee', prop: 'gladius',
    look: { kind: 'roman', suit: 0xb8bcc2, trim: 0x5a3a1c, accent: 0x8c1c1c, skin: 0xd9a57c, hair: 0x2a1c14, hat: 'crest', cape: 0xa01818, build: 1.08 },
    stats: { maxHp: 170, meleeDmg: 30, meleeRange: 2.3 }, seat: 'Rome fell sixteen centuries ago. He would like to see what replaced it.' },
  taylor: { id: 'taylor', name: 'Lt. Charles Taylor', short: 'Taylor', title: 'Flight 19 leader · lost 1945', lost: true, height: 1.8, skill: 'strafe', style: 'ranged', prop: 'blaster',
    look: { kind: 'airman', suit: 0x9a8c62, trim: 0x3a2c1c, accent: 0xe8c020, skin: 0xe8b894, hair: 0x3a2a1c, hat: 'flight' },
    stats: { maxHp: 120, rangedDmg: 16, fireCd: 0.35 }, seat: 'He still owes fourteen men a way home.' },
  dare: { id: 'dare', name: 'Eleanor Dare', short: 'Eleanor', title: 'Roanoke Colony · lost c. 1590', lost: true, height: 1.66, skill: 'insight', style: 'ranged', prop: 'lantern',
    look: { kind: 'colonist', suit: 0x4a5a6a, trim: 0x2a2420, accent: 0xe9e2d0, skin: 0xf1d2b8, hair: 0x6a4428, hat: 'bonnet', skirt: true, build: 0.92 },
    stats: { maxHp: 100, rangedDmg: 12, fireCd: 0.5 }, seat: 'She has raised three generations here. Leaving is not simple.' },
  fawcett: { id: 'fawcett', name: 'Col. Percy Fawcett', short: 'Fawcett', title: 'Explorer · lost 1925', lost: true, height: 1.83, skill: 'dynamite', style: 'ranged', prop: 'rifle',
    look: { kind: 'explorer', suit: 0xa89868, trim: 0x4a3a22, accent: 0x7a5a2a, skin: 0xd9a57c, hair: 0x8a8a84, beard: true, moustache: true, hat: 'fedora' },
    stats: { maxHp: 120, rangedDmg: 22, fireCd: 0.7 }, seat: 'He found his city. Nobody at the Royal Geographical Society will ever believe him otherwise.' },
  biscuit: { id: 'biscuit', name: 'Colonel Biscuit', short: 'Biscuit', title: 'Astro-chimp · lost 1962', lost: true, height: 1.08, skill: 'fetch', style: 'melee',
    look: { kind: 'chimp', suit: 0xe8eaec, trim: 0x8a9098, accent: 0xff7a2a, hat: 'bubble' },
    stats: { maxHp: 90, speed: 6.4, meleeDmg: 14 }, seat: 'He outranks everyone aboard and knows it.' },

  // ── others ──
  noonan: { id: 'noonan', name: 'Fred Noonan', short: 'Noonan', title: 'Navigator · lost 1937', height: 1.8,
    look: { kind: 'pilot37', suit: 0x3a3a44, legs: 0x4a4a52, trim: 0x1c1c22, accent: 0xb8b0a0, skin: 0xe8b894, hair: 0x2a2420, hat: 'fedora' } },
  legionary: { id: 'legionary', name: 'Legionary', height: 1.8, prop: 'gladius',
    look: { kind: 'roman', suit: 0xa8acb2, trim: 0x5a3a1c, accent: 0x7a1c1c, skin: 0xd9a57c, hair: 0x2a1c14, hat: 'crest', cape: null } },
  airman: { id: 'airman', name: 'Airman', height: 1.78,
    look: { kind: 'airman', suit: 0x8a7c58, trim: 0x3a2c1c, accent: 0xe8c020, skin: 0xe8b894, hat: 'flight' } },
  colonist: { id: 'colonist', name: 'Colonist', height: 1.72,
    look: { kind: 'townsfolk', suit: 0x5a4a3a, trim: 0x2a2420, accent: 0xe9e2d0, skin: 0xf1c9a5, hair: 0x4a3a2a, hat: 'colonial' } },
  // "Echoes": things the black hole swallowed that never quite arrived. The engine's generic hostile.
  echo: { id: 'echo', name: 'Echo', height: 1.85,
    look: { kind: 'guardian', suit: 0x10141c, trim: 0x0a0c12, accent: 0x35ffd0 } },
  echo_brute: { id: 'echo_brute', name: 'Greater Echo', height: 2.5,
    look: { kind: 'guardian', suit: 0x1a0c14, trim: 0x0a0c12, accent: 0xff5a8a, build: 1.2 } },
};

export const CREW = ['vonderau', 'slim', 'dottie', 'doc'];
export const BUDDIES = ['slim', 'dottie', 'doc'];
export const LOST = ['earhart', 'marcus', 'taylor', 'dare', 'fawcett', 'biscuit'];

export const ABILITY_INFO = {
  rally:    { name: 'Rally',         glyph: 'RB', desc: 'Everyone nearby hits harder and gets a second wind.' },
  marksman: { name: 'Marksman Shot', glyph: 'RB', desc: 'One piercing shot that never misses what it is aimed at.' },
  gadget:   { name: 'Deploy Gadget', glyph: 'RB', desc: 'Drops a sentry turret. She will tell you its name.' },
  heal:     { name: 'Heal Pulse',    glyph: 'RB', desc: 'Heals the whole party and gets the fallen up.' },
};
export const SKILL_INFO = {
  updraft:    { name: 'Tailwind',     desc: 'The party moves and dodges faster for a while.' },
  shieldwall: { name: 'Shield Wall',  desc: 'Knocks enemies back; the party shrugs off half of all damage.' },
  strafe:     { name: 'Strafing Run', desc: 'Calls a line of fire across the ground ahead.' },
  insight:    { name: 'Clear Sight',  desc: 'Steadies the party: healing over time and extra supplies found.' },
  dynamite:   { name: 'Dynamite',     desc: 'Throws a stick of it. Usually in the right direction.' },
  fetch:      { name: 'Fetch',        desc: 'Collects every pickup nearby and finds ammunition somewhere.' },
};

export const UPGRADES = {
  health:   { name: 'Suit Plating',     desc: '+20 max health for the whole crew.', max: 3, cost: [4, 8, 14] },
  ammo:     { name: 'Ammo Bandolier',   desc: 'Carry 15 more rounds.',              max: 3, cost: [3, 7, 12] },
  damage:   { name: 'Overcharged Cells', desc: '+15% damage.',                      max: 3, cost: [5, 10, 16] },
  cooldown: { name: 'Quick Capacitors', desc: 'Abilities recharge 12% faster.',     max: 3, cost: [4, 9, 14] },
  power:    { name: 'Reactor Baffles',  desc: 'Ship power lasts longer; +25 capacity.', max: 2, cost: [6, 12] },
};

export const NEW_SAVE = () => ({
  v: 1, slot: 1, difficulty: 'easy', started: Date.now(), updated: Date.now(),
  parts: [], regionsDone: [], recruits: [], away: [], buddy: 'slim',
  upgrades: { health: 0, ammo: 0, damage: 0, cooldown: 0, power: 0 },
  inv: { ammo: 24, scrap: 2, cell: 1, ration: 6 }, power: 70,
  tally: { vonderau: 0, slim: 3, dottie: 1, doc: 0 },
  flags: {}, stats: { expeditions: 0, kills: 0 },
});

// ---------------------------------------------------------------------------------------------
// TALLY. Dry, literal, statistical. Fond of the crew in a way it would deny.
export const TIPS = [
  'Tip: <b>B</b> dodges. During a dodge you cannot be hurt. I recommend it over the current strategy, which is being hurt.',
  'Tip: enemies glow red before they swing. That is your cue to be somewhere else.',
  'Tip: ammunition is scarce here. Fists are not. <b>X</b> is always loaded.',
  'Tip: hold <b>LT</b> to aim. On Easy I will quietly help. Nobody has to know.',
  'Tip: <b>RB</b> is your crew ability. It recharges. Unlike Slim\u2019s judgement.',
  'Tip: <b>LB</b> calls on a recruit\u2019s skill. They have had centuries to practise.',
  'Tip: a second controller may press <b>Start</b> at any time to join as Slim, Dottie or the Doc.',
  'Tip: scrap buys upgrades at the workshop. Dottie asks that you not call it "junk" where the machines can hear.',
  'Tip: power cells and rations keep the ship comfortable. Comfortable crews live 31% longer. I made that number up but it feels right.',
  'Fact: nobody ages here. You can, however, still be hit by a Roman.',
  'Fact: there are two spare seats on the ship. I have counted them several times.',
  'Fact: I keep a tally of near-disasters per crew member. It is not a competition. Slim is winning.',
  'Tip: if you fall, you will get back up. On Easy, almost immediately. I have stopped being impressed.',
  'Tip: the map table inside the ship\u2019s shadow chooses your next expedition. Start with whichever sounds least fatal.',
  'Fact: the Doc has washed his hands 212 times since we landed. There is no running water.',
];

export const TALLY_NEARMISS = {
  vonderau: ['Commander down. Adjusting the tally. I had hoped not to need your column.', 'Noted, Commander. Leading from the front has a cost. The cost is {n}.'],
  slim: ['Slim is down. He would like it known he "meant to do that".', 'That is {n} for Slim. He is narrating it as a comeback already.'],
  dottie: ['Dottie is down. Her wrench is fine. She asked first.', 'Dottie: {n}. She blames the equipment. The equipment has declined to comment.'],
  doc: ['The Doc is down. He has diagnosed himself with eleven things.', 'Doc: {n}. He would like a second opinion. It is also his.'],
};

export const CRAWL = [
  'Things vanish. <em>A legion. A colony. Five aeroplanes on a clear afternoon.</em> We look for a while, and then we write it down as a mystery and go home to supper.',
  'At dawn on the Texas coast, four people who should have known better strapped themselves to the tallest machine ever built and pointed it at the dark between the stars.',
  'They did not come back on schedule. This is the story of <em>where they went</em> — and of who was already there, waiting.',
];
