// THE VANISHED — ending script. Every word the ending shows lives here: goodbyes, film captions,
// the faces-in-the-windows lines, epilogues, pair epilogues, the credit roll and the radio teaser.
// Captions only (no speech audio, ever). *asterisks* highlight a phrase.

export const LOST = ['earhart', 'marcus', 'taylor', 'dare', 'fawcett', 'biscuit'];
export const CREDIT_NAME = 'Christopher Thomas Vonderau';

/** Canonical key for a pair of seats (order-independent): 'earhart+taylor'. One id → 'solo:earhart'. None → 'empty'. */
export function pairKey(seats) {
  const s = (seats || []).filter((id) => LOST.includes(id)).sort((a, b) => LOST.indexOf(a) - LOST.indexOf(b));
  if (s.length >= 2) return s[0] + '+' + s[1];
  if (s.length === 1) return 'solo:' + s[0];
  return 'empty';
}
export const TOTAL_ENDINGS = 15;   // 6 choose 2

// ───────────────────────────────────────────── 1. goodbyes on the shore
export const GOODBYE = {
  card: { kicker: 'The Shore of the Lost', title: 'The last evening' },
  open: [
    { who: 'tally', text: 'Four parts fitted. Two spare seats. I have counted the seats again. There are still two.', secs: 5.2 },
    { who: 'vonderau', text: 'You all know the rule. Nobody ages here. The moment we lift, the clock starts again for whoever is aboard.', secs: 6.2 },
    { who: 'vonderau', text: 'Not to catch up. Just to *start*. An ordinary life, from the morning we land. That is the whole offer.', secs: 6.4 },
  ],
  /** One line each for the two who board. It has to land. */
  board: {
    earhart: { text: 'I set out to fly around the world. Nobody ever said *which* one. …Come on. Let us go and finish it.', secs: 6.4, emote: 'talk' },
    marcus: { text: 'I have held this line for nineteen hundred years. Optio, it is yours. I am going to see what they did with our roads.', secs: 6.8, emote: 'talk' },
    taylor: { text: 'Fourteen men followed me the wrong way. I am going to tell their families which way that was. Then I am coming back with a map.', secs: 7.0, emote: 'talk' },
    dare: { text: 'I have kept a lantern lit on this shore since before your country had a name. Keep it burning. I go to tell them where to look.', secs: 7.0, emote: 'talk' },
    fawcett: { text: 'They will say I never found it. Splendid. I shall enjoy correcting them for the rest of my natural life. I am finally to *have* one.', secs: 7.0, emote: 'talk' },
    biscuit: { text: '*Salutes the shore. Takes Slim\u2019s cap. Boards first.* He outranks everyone, and has for sixty-four years.', secs: 5.8, emote: 'wave', stage: true },
  },
  /** Those recruited but left behind: one short line each as they see you off. */
  stay: {
    earhart: 'Go on. Fred and I have a whole sky to chart, and nobody is timing us.',
    marcus: 'The Ninth will hold the shore. We are good at waiting. Do not make us *excellent* at it.',
    taylor: 'Tell them Flight 19 is still in formation. And bring fuel.',
    dare: 'We will keep a lantern in the window. We have had the practice.',
    fawcett: 'Take your time, Commander. I have a city to finish mapping and no deadline whatsoever.',
    biscuit: '*Bangs a wrench on the hull, twice.* In chimp this means either \u201cgood luck\u201d or \u201cmine\u201d.',
    noonan: 'I will keep the radio warm. Somebody ought to be listening when you call.',
  },
  promise: [
    { who: 'vonderau', text: 'We are coming back. For every one of you. That is not a hope. It is a *flight plan*.', secs: 6.0 },
    { who: 'slim', text: 'And next time I will set her down gentle. No bounce. You have my word.', secs: 4.4 },
    { who: 'tally', text: 'I have filed his word under \u201cpending\u201d.', secs: 3.6 },
  ],
  hatch: { who: 'dottie', text: 'Up you get, Marguerite. One more time. *Home.*', secs: 4.2 },
  nobody: { who: 'vonderau', text: 'Two empty seats. I will fill them on the next trip. All of you, if it takes me ten.', secs: 5.6 },
};

// ───────────────────────────────────────────── 3. captions over the film (times are seconds within each clip)
export const FILM_CAPTIONS = {
  '08': [
    { t: 2.6, who: 'doc', text: 'Is that… that is *Earth*. I have never been so pleased to see somewhere I can catch a cold.', secs: 4.4 },
  ],
  '09': [
    { t: 0.5, who: 'slim', text: 'And HERE he comes, folks. Dawson, over the coast, a touch warm on the underside…', secs: 3.4 },
    { t: 4.1, who: 'doc', text: 'We are on *fire*, Slim.', secs: 1.9 },
    { t: 6.0, who: 'slim', text: '…the crowd is on its *feet*…', secs: 1.9 },
  ],
  '10': [
    { t: 0.9, who: 'vonderau', text: 'Slim. Why is there a rocket on our pad?', secs: 3.0 },
    { t: 4.3, who: 'slim', text: 'Commander… that *is* our rocket.', secs: 3.2 },
  ],
  '11': [
    { t: 0.6, who: 'slim', text: 'Easy… easy… nobody breathe…', secs: 3.2 },
    { t: 6.9, who: 'tally', text: 'Contact. Bounces: *zero*. For the record, that is a first.', secs: 3.0 },
  ],
  '12': [
    { t: 3.9, who: 'slim', text: 'And he *sticks* the launch. Flawless. Who is that handsome devil?', secs: 3.0 },
  ],
};

// ───────────────────────────────────────────── 4. the faces in the windows
export const SHOT = {
  setup: [
    { who: 'dottie', text: 'That is Marguerite. That is Marguerite *this morning*.', secs: 3.6 },
    { who: 'doc', text: 'Then the people inside her are…', secs: 2.6 },
  ],
  commander: { who: 'vonderau', text: 'Go on, then. …Somebody has to go and *fetch* them.', secs: 5.2 },
  tally: { who: 'tally', text: 'Tally for that crew: zero near-disasters. I give it nine minutes.', secs: 4.6 },
};

// ───────────────────────────────────────────── 5. epilogues
export const EPILOGUE = {
  earhart: { name: 'Amelia Earhart', tag: 'Lost 1937 · Home 2026',
    text: 'She walked into a Texas dawn eighty-nine years late and asked who held the record now. She had her licence back in eleven weeks; the examiner wanted an autograph first. In 2027 she finished the flight. Lae to Howland, and on to Oakland. This time she radioed ahead. The right-hand seat she kept empty, for a navigator who was running late.' },
  marcus: { name: 'Centurion Marcus', tag: 'Lost AD 117 · Home 2026',
    text: 'He walked the length of a wall that was built five years after he vanished, and pronounced the workmanship \u201cacceptable\u201d. He teaches Latin in Carlisle now, where nobody has ever been late to his class twice. Each spring he lays a wreath in an empty field in Scotland. He is the only man alive who knows why that field.' },
  taylor: { name: 'Lt. Charles Taylor', tag: 'Lost 1945 · Home 2026',
    text: 'He asked the Navy for one thing: fourteen addresses. He knocked on every door himself. Sons. Nieces. One sister, a hundred and one years old, who had left a porch light on since 1945. He teaches instrument flying in Fort Lauderdale. Lesson one is the same every term. *Trust the compass.*' },
  dare: { name: 'Eleanor Dare', tag: 'Lost c. 1590 · Home 2026',
    text: 'She stood on Roanoke Island and read a plaque about herself, then corrected it, in pencil, in a firm Elizabethan hand. She keeps bees outside Manteo. On Thursdays she tells the schoolchildren what the word carved on the post really meant. It meant: *we left a note. Nobody read it properly.*' },
  fawcett: { name: 'Col. Percy Fawcett', tag: 'Lost 1925 · Home 2026',
    text: 'He presented his findings to the Royal Geographical Society a hundred and one years late. The lecture ran four hours. Nobody believed a word, which delighted him. His memoir, *I Told You So*, is in its ninth printing. He walks in the park every morning with a compass he does not need, and has never once gone home the same way.' },
  biscuit: { name: 'Colonel Biscuit', tag: 'Lost 1962 · Home 2026',
    text: 'He was debriefed for six hours and gave nothing away. He retired with full honours to a sanctuary in Florida: a tyre swing, a lifetime of bananas, and command of eleven other chimpanzees. He still wears the helmet. On launch days they drive him to the fence at the Cape, and he salutes. *Nobody taught him that.*' },
};

/** A closing card for every pair. Key = pairKey(). */
export const PAIRS = {
  'earhart+marcus': 'She took him up once. He held the seat with both hands the whole way and said only: \u201cRome would have paid any price for this.\u201d On the way home she let him take the controls.',
  'earhart+taylor': 'On Sundays, two pilots who each went missing over open water rent a small aeroplane and fly it out to sea. And back. That is the whole flight plan. *And back.*',
  'earhart+dare': 'Two women the world wrote off as mysteries meet for tea each spring and decline, politely, to explain themselves to anyone.',
  'earhart+fawcett': 'They were booked on the same lecture tour exactly once. He ran four hours over. She flew home.',
  'earhart+biscuit': 'She taught him to hold a heading. He taught her nothing at all, but he did once land the simulator better than Slim. Slim disputes this. *The tape exists.*',
  'marcus+taylor': 'Two officers who each lost a command meet on the fifth of December and say very little. The Centurion brings the wine. The Lieutenant brings the names.',
  'marcus+dare': 'Each August the Centurion crosses an ocean he was taught did not exist, to help with the honey harvest. He calls it \u201cthe provinces\u201d. She lets him.',
  'marcus+fawcett': 'Fawcett is writing the definitive history of the Ninth Legion. Marcus is his only source and his harshest critic. Chapter one has been sent back eleven times, marked: *No.*',
  'marcus+biscuit': 'The Centurion visits every spring and stands to attention at the fence. The chimp inspects him. So far, he has always passed.',
  'taylor+dare': 'He flew her over the Outer Banks in a rented two-seater so she could see it all at once: the island, the sound, the sea they crossed. She was quiet a long while. Then she asked him to go round again.',
  'taylor+fawcett': 'Fawcett has offered to navigate. Taylor has declined eleven times so far, on the grounds of 1925.',
  'taylor+biscuit': 'Every December the Lieutenant drives up with a crate of bananas and sits by the fence. They were found in the same patch of sky. Neither one has to explain anything.',
  'dare+fawcett': 'He asked if he might study her. She handed him a broom. He is, by all accounts, improving.',
  'dare+biscuit': 'She sends honey. He sends back the jars, very clean, with one banana in each. Nobody is sure what the treaty says, but it has held.',
  'fawcett+biscuit': 'The Colonel and the Colonel dine together once a year. Only one of them is allowed a knife. *It is not Fawcett.*',
};
export const SOLO_NOTE = 'One seat came home empty. The Commander has not stopped thinking about who ought to be sitting in it.';
export const EMPTY_NOTE = 'Both spare seats came home empty. The Commander filed a new flight plan before the engines were cold. It has only one destination.';

// ───────────────────────────────────────────── 6. the credit roll
// Every credit is the same man. Roles start straight and lose their grip. `h` = section heading, `note` = centred line,
// `gap` = extra space. The marker {sting:true} is where the radio interrupts.
const N = CREDIT_NAME;
export const CREDITS = [
  { title: 'The Vanished', sub: 'Black Hole Edition' },
  { gap: 2 },
  { role: 'Directed by', big: true }, { role: 'Written by', big: true }, { role: 'Produced by', big: true }, { role: 'Executive Producer', big: true },
  { gap: 1 },
  { role: 'Director of Photography' }, { role: 'Edited by' }, { role: 'Production Designer' }, { role: 'Music by' }, { role: 'Casting by' },
  { gap: 1 },
  { h: 'Starring' },
  { role: 'Commander Vonderau' }, { role: 'Buck \u201cSlim\u201d Dawson' }, { role: 'Dottie Okafor' }, { role: 'Dr. Lars Pembrook' }, { role: 'TALLY (and all beeps)' },
  { role: 'Amelia Earhart' }, { role: 'Fred Noonan' }, { role: 'Centurion Marcus' }, { role: 'Lt. Charles Taylor' }, { role: 'Eleanor Dare' }, { role: 'Col. Percy Fawcett' },
  { role: 'Colonel Biscuit (motion capture)' }, { role: 'The Ninth Legion (all 5,000)' },
  { gap: 1 },
  { h: 'Production' },
  { role: 'Unit Production Manager' }, { role: 'First Assistant Director' }, { role: 'Assistant to Mr. Vonderau' }, { role: 'Second Assistant to the Assistant to Mr. Vonderau' },
  { role: 'Fetched Coffee for the Second Assistant' },
  { gap: 1 },
  { h: 'Specialists' },
  { role: 'Roman Legion Wrangler' }, { role: 'Chimpanzee Wardrobe' }, { role: 'Banana Continuity' }, { role: 'Black Hole Catering' }, { role: 'Black Hole Catering (Vegetarian)' },
  { sting: true },
  { gap: 1 },
  { h: 'Still Going' },
  { role: 'Stunt Coordinator' }, { role: 'Mr. Dawson\u2019s Bounce Double' }, { role: 'Latin Dialect Coach' }, { role: 'Elizabethan Dialect Coach' }, { role: 'Chimpanzee Dialect Coach' },
  { role: 'Duct Tape Supervisor' }, { role: 'Spoon Wrangler' }, { role: 'Hand Sanitiser for Dr. Pembrook' }, { role: 'Fog (Roanoke Unit)' },
  { role: 'Key Grip' }, { role: 'Best Boy' }, { role: 'Second-Best Boy' }, { role: 'Gaffer' }, { role: 'Gaffe Coordinator' },
  { gap: 1 },
  { h: 'Frankly Out of Hand' },
  { role: 'Time-Travel Continuity' }, { role: 'Time-Travel Continuity (Earlier)' }, { role: 'Paradox Insurance' }, { role: 'Legal Counsel' }, { role: 'Opposing Counsel' },
  { role: 'Man Who Said It Would Never Fly' }, { role: 'Man Who Was Wrong' }, { role: 'Test Audience' }, { role: 'Dissenting Member of Test Audience' },
  { role: 'Assistant to the Chimpanzee' }, { role: 'Read These Credits to the End' },
  { gap: 1 },
  { h: 'Special Thanks' },
  { role: 'Without whom ' + N + ' would not have been possible', wide: true },
  { gap: 2 },
  { note: 'No astronauts were harmed. Slim was mildly inconvenienced.' },
  { note: 'The Ninth Legion were paid in salt, at their own insistence.' },
  { note: 'The historical figures appear with great affection and no permission from history whatsoever.' },
  { gap: 2 },
  { note: 'A ' + N + ' Production', strong: true },
  { gap: 2 },
  { straight: 'Film sequences created with AI video tools. 3D models, textures and sounds used under free licences \u2014 see assets/CREDITS.md.' },
  { gap: 3 },
];

// ───────────────────────────────────────────── 7. the transmission
/** @param left ids of the recruited who stayed  @param CH the cast table (names) */
export function transmission(left, CH) {
  const short = (id) => (CH[id] && (CH[id].short || CH[id].name)) || id;
  const names = left.filter((id) => id !== 'biscuit').map(short);
  let roll;
  if (names.length >= 3) roll = names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] + ' send their regards.';
  else if (names.length === 2) roll = names[0] + ' and ' + names[1] + ' send their regards.';
  else if (names.length === 1) roll = names[0] + ' sends regards.';
  else roll = 'The whole shore sends its regards.';
  if (left.includes('biscuit')) roll += ' The chimp has taken command. Nobody has objected.';
  return {
    header: 'Incoming \u00b7 the Shore \u00b7 origin unresolved',
    lines: [
      { text: '\u2026ander. Commander Vonderau. This is the shore. Noonan on the key.', secs: 4.6 },
      { text: 'All well here. The fire is lit, as you asked. ' + roll, secs: 6.0 },
      { text: 'We count the camp lights every night. The Legion. The airmen. The colony. The city. *Four.*', secs: 6.0 },
      { text: 'Tonight there are *five*.', secs: 3.8, beat: true },
      { text: 'The fifth is not a camp. It did not wash up, like the rest of us. It *arrived*.', secs: 5.6 },
      { text: 'The colony children have a name for it. They will not say it after dark.', secs: 5.2 },
      { text: 'Commander\u2026 I do not think any of us were ever *lost*. I think we were *collected*.', secs: 6.4, beat: true },
      { text: 'Come back for us. And Christopher\u2026', secs: 3.6 },
      { text: '\u2026bring a bigger ship.', secs: 4.4, last: true },
    ],
    title: 'The Vanished: Rescue Edition',
    sub: 'Coming when the Commander says so.',
  };
}

/** Number as a word for small counts (credits and cards read better). */
export function word(n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'][n] ?? String(n); }
