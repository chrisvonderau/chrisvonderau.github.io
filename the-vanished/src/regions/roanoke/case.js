// ─────────────────────────────────────────────────────────────────────────────────────────────
//  ROANOKE — the mystery. Who lifted the Coolant Heart off its hook between the watch-bells?
//
//  Three scripted variants (culprit: Ashby / Thorne / Fenn). The structure is the same in each, so it
//  is always solvable by the same kind of reasoning, but the evidence, the alibis and the lie all move:
//
//    1. The FROST prints are the thief's (the Heart froze the wet ground as it was carried).
//       The print shape names a kind of shoe, and exactly TWO neighbours wear that shoe.
//    2. One of those two is vouched for by a third neighbour's statement (an alibi).
//    3. The other told you something that a physical sign — and another neighbour — contradicts.
//
//  Speakers in line arrays:  C Commander · T TALLY · E Eleanor · slim/dottie/doc (present, or on the
//  radio) · vale ashby thorne crane lark fenn (the six neighbours) · {name,title} for props that "speak".
// ─────────────────────────────────────────────────────────────────────────────────────────────

export const SHOES = {
  patten: { name: 'Pattens', print: 'a ring and a wooden bar', desc: 'Wooden overshoes raised on an iron ring. They leave a ring-shaped print.' },
  hobnail: { name: 'Hobnailed boots', print: 'rows of square nail-heads', desc: 'Heavy boots studded with square nails. The smith makes them.' },
  smooth: { name: 'Smooth-soled shoes', print: 'a plain smooth sole', desc: 'Light leather shoes with a smooth sole.' },
};

export const SUSPECTS = [
  { id: 'vale', char: 'rk_vale', name: 'Master Edmund Vale', role: 'Governor\u2019s Assistant', shoes: 'smooth', about: 'Keeps the keys, the watch-roll and a very high opinion of both.' },
  { id: 'ashby', char: 'rk_ashby', name: 'Goodwife Temperance Ashby', role: 'Storekeeper', shoes: 'patten', about: 'Keeps the storehouse and its ledger. Nothing leaves either without her say.' },
  { id: 'thorne', char: 'rk_thorne', name: 'Josiah Thorne', role: 'Blacksmith', shoes: 'hobnail', about: 'Has shod the town since it was founded. Does not care for the cold lamp.' },
  { id: 'crane', char: 'rk_crane', name: 'Reverend Obadiah Crane', role: 'Preacher', shoes: 'smooth', about: 'Rings the hours. Does not sleep well, and walks the churchyard instead.' },
  { id: 'lark', char: 'rk_lark', name: 'Widow Prudence Lark', role: 'Herbwife', shoes: 'patten', about: 'Tends the fevered in the sick-loft over the meeting house.' },
  { id: 'fenn', char: 'rk_fenn', name: 'Tobias Fenn', role: 'Night watchman', shoes: 'hobnail', about: 'Walks the rounds and keeps the lantern at the north wicket.' },
];
export const SUSPECT = Object.fromEntries(SUSPECTS.map((s) => [s.id, s]));

export const TIMELINE = [
  'At the <b>evening bell</b> the whole town saw the lamp alight on its hook.',
  'At <b>first watch-bell</b> the watchman walked his round. The lamp was still lit.',
  'At <b>second watch-bell</b> the Reverend looked to the green. It was dark.',
  'So it was lifted <b>between the bells</b> \u2014 the night before you arrived.',
];

// Lines shared by every variant ---------------------------------------------------------------
const VALE_OPEN = [
  ['vale', 'You will find me entirely co-operative. I keep the keys, the roll, and the peace. I should like the first two back in good order when you have finished disturbing the third.'],
];
const THORNE_PLANE = [
  ['slim', 'Honest question, friend \u2014 you ever seen an aeroplane? It\u2019s like a cart. With wings. Don\u2019t flap. There\u2019s a kind of windmill on the front that pulls it along.'],
  ['thorne', 'A windmill. That pulls a cart. Through the sky.'],
  ['slim', '\u2026Yes.'],
  ['thorne', 'And you get *in* it. By choice.'],
  ['slim', 'Never landed one without bouncing, neither.'],
];
const LARK_DOC = [
  ['doc', 'Madam, forgive me \u2014 what precisely are you giving these fever patients? Please tell me it is not leeches. Or mercury. Or *prayer and leeches*.'],
  ['lark', 'Willow-bark tea, cool cloths, and nobody breathing on anybody. Is your physician quite well? He has gone a strange colour.'],
  ['doc', 'That is salicin. That is \u2014 she is prescribing *aspirin*. With infection control. In fifteen eighty-seven.'],
];

/** What a neighbour says when wrongly accused and their shoes simply do not fit the frost prints. */
export const SHOE_DEFENCE = {
  vale: 'I wear court shoes, sir. Smooth as a psalter. Go and look at the frost again and then look at my feet, and then, I think, apologise.',
  crane: 'I own one pair of shoes, Commander, and they are as smooth as my sermons are long. Those are not my prints.',
  ashby: 'Pattens, Commander. Rings. I have never worn a hobnail in my life and I shall not begin for your convenience.',
  lark: 'Those prints are nail-heads. I go about in pattens, like any woman with sense and a wet yard. Look again.',
  thorne: 'Hobnails, me. The size of a spade. That frost shows a patten-ring half the length of my foot.',
  fenn: 'My boots are nailed, sir, same as the smith\u2019s \u2014 he made them. Them\u2019s patten-rings in the frost. I\u2019d not fit one on my thumb.',
};

// ─────────────────────────────────────────────────────────────── the three variants
export const VARIANTS = {
  // ════════════════════════════════════════════════════════════ A — the storekeeper
  a: {
    id: 'a', culprit: 'ashby', frost: 'patten', alibi: 'lark', alibiBy: 'crane', proofClue: 'ledger', heartSpot: 'springhouse',
    statements: {
      vale: {
        summary: ['Between the bells he was at his desk, writing up the roll.', 'From his window he saw a light cross the green toward the north wall \u2014 carried, he says, by \u201Ca tall figure\u201D.'],
        lines: [...VALE_OPEN,
          ['vale', 'Between the bells I was at my desk, writing up the roll. From my window I saw a light cross the green toward the north wall.'],
          ['vale', 'A *tall* figure carried it. Your people are tall. I merely observe.'],
          ['T', 'For the record, we landed after sunrise. I have timestamps. Nobody ever asks for the timestamps.']],
      },
      ashby: {
        summary: ['Locked the storehouse at dusk.', 'Was abed before first bell and heard nothing all night.'],
        lines: [
          ['ashby', 'Forty-one barrels, nineteen sacks, one ledger. Everything in this town that can be counted, I count. Ask what you came to ask.'],
          ['ashby', 'I locked the storehouse at dusk and was abed before first bell. I heard nothing. A storekeeper sleeps soundly, Commander; her accounts are in order.'],
          ['ashby', 'If you want to know what moved in this town last night, the ledger is on the desk outside. It does not forget and it does not gossip.']],
      },
      thorne: {
        summary: ['Banked his forge fire at dusk and slept.', 'The frosted glove is his \u2014 one of the spare pairs that hang on the forge rail for anyone to borrow.', 'Makes no secret that he dislikes the lamp.'],
        lines: [
          ['thorne', 'I\u2019ll say it plain so you needn\u2019t dig for it. I never liked that lamp. Light with no fire in it. A town should strike its own.'],
          ['thorne', 'But I banked my fire at dusk and I slept. A smith who doesn\u2019t sleep loses fingers.'],
          ['thorne', 'If you find a glove about the place, aye, it\u2019ll be mine. Spare pairs hang on the rail there for anyone lifting a hot kettle. Half the town borrows them. Nobody brings them back.'],
          ...THORNE_PLANE],
      },
      crane: {
        summary: ['Sleepless; walked the churchyard from first bell to second.', 'Just after first bell he saw the Widow cross to the storehouse and come straight back.', 'From then until second bell her candle never left the sick-loft window \u2014 he saw her shadow at the beds the whole while.', 'At second bell the green was dark.'],
        lines: [
          ['crane', 'I do not sleep, Commander. It is my one talent. I walk the churchyard instead and try to be useful to God by not waking anyone else.'],
          ['crane', 'Just after first bell I saw the Widow Lark cross to the storehouse and come straight back. From then until second bell her candle never left the sick-loft window.'],
          ['crane', 'I saw her shadow pass and pass at the beds, the whole while. Then I rang second bell, and looked to the green, and it was dark.']],
      },
      lark: {
        summary: ['Sat with the fevered all night in the sick-loft.', 'At first bell she went down to the storehouse for willow-bark. Goodwife Ashby herself handed it to her at the door.', 'Then straight back up.'],
        lines: [
          ['lark', 'Mind the kettle. Four abed with the ague, and I\u2019ll not have a fifth because a sky-man tripped over the physic.'],
          ['lark', 'I sat with the fevered all night. At first bell I went down to the storehouse for willow-bark. Goodwife Ashby herself handed it me at the door.'],
          ['lark', 'Then straight back up. You\u2019ll find my pattens in the mud going and coming, I dare say.'],
          ...LARK_DOC],
      },
      fenn: {
        summary: ['Walked his round at first bell: the lamp was lit.', 'Warmed his hands at the forge door, went back to the north wicket \u2014 and dozed.', 'The wicket was barred when he woke.'],
        lines: [
          ['fenn', 'I\u2019m the watch, sir. Tobias Fenn. I mean \u2014 I was the watch. I expect I still am. Nobody\u2019s said.'],
          ['fenn', 'I walked my round at first bell and the lamp was lit, I\u2019d swear it. Then I warmed my hands at the forge door a minute and went back to the wicket.'],
          ['fenn', 'And I\u2026 may have dozed, sir. The wicket was barred when I woke. But I\u2019ll not lie to you: a body could have opened it, gone through, and I\u2019d not have known.']],
      },
    },
    clues: {
      frost: { lines: [
        ['C', 'Frozen solid, in soft ground. Whoever carried the Heart, it froze the wet earth under every step.'],
        ['T', 'Print shape: a *ring and a wooden bar*. That is a patten \u2014 a wooden overshoe. They go one way only, toward the north wicket, and they do not come back.']],
        title: 'Frost prints', where: 'From the lamp, round the meeting house, to the north wicket', text: 'Footprints frozen hard into the mud: a <b>ring and a wooden bar</b> \u2014 pattens. One way only, toward the north wicket.', means: 'The thief wore pattens, and left town by the wicket.' },
      mud: { lines: [
        ['C', 'A second set. Plain mud, no frost. From the lamp to the storehouse door \u2014 and back again.'],
        ['T', 'Also pattens. Two trails, the same kind of shoe. I find that inconvenient. One of them was carrying something very cold and one was not.']],
        title: 'Muddy prints', where: 'From the lamp to the storehouse door, and back', text: 'Ordinary muddy prints \u2014 also <b>pattens</b> \u2014 from the lamp to the storehouse door and back again. No frost.', means: 'Someone in pattens walked to the storehouse and returned, carrying nothing cold.' },
      glove: { spot: 'cellar', lines: [
        ['C', 'A smith\u2019s glove. The palm is frozen stiff as a board.'],
        ['T', 'The Heart cannot be held in a bare hand. Whoever took it needed this. It was dropped here, by the storehouse cellar.']],
        title: 'A frosted glove', where: 'Dropped beside the storehouse cellar hatch', text: 'A heavy forge glove, its palm frozen stiff. The Heart is too cold to carry bare-handed.', means: 'The thief used a forge glove \u2014 and paused at the storehouse cellar.' },
      latch: { spot: 'cellar', lines: [
        ['C', 'Frost on the cellar latch. Just the latch \u2014 nothing round it.'],
        ['T', 'Something very cold was held here while a hand worked the latch. Then it was taken away again. The cellar was tried first, and judged not good enough.']],
        title: 'Frost on a latch', where: 'The storehouse cellar hatch', text: 'A bloom of frost on the cellar latch and nowhere else.', means: 'The Heart rested here a moment. Someone with business at the storehouse cellar.' },
      ledger: { lines: [
        [{ name: 'The storehouse ledger', title: 'In a neat, firm hand' }, '\u201CWillow-bark, one bundle, to Wid. Lark for the sick-loft. Given out *at first watch-bell*. \u2014 T.A.\u201D'],
        ['T', 'T.A. Temperance Ashby. Entered at first bell, in her own hand. I will simply leave that there.']],
        title: 'The ledger', where: 'On the desk outside the storehouse', text: '\u201CWillow-bark, one bundle, to Wid. Lark. Given out <b>at first watch-bell</b>. \u2014 T.A.\u201D Written in the storekeeper\u2019s own hand.', means: 'Goodwife Ashby was up and at the storehouse door at first bell.' },
      lantern: { spot: 'wicket', lines: [
        ['C', 'A lantern, set down by the wicket and left to burn dry. It has a storehouse tally-mark scratched in the base.'],
        ['T', 'The storehouse door-lantern. It walked here by itself, or it was carried by someone who needed both hands for the bar.']],
        title: 'A lantern out of place', where: 'Set down by the north wicket', text: 'The <b>storehouse door-lantern</b>, set down by the wicket and burnt dry.', means: 'Whoever went out by the wicket came from the storehouse.' },
    },
    press: {
      ashby: { clue: 'ledger', label: 'The ledger says first bell', caught: true, note: 'Swore she was abed before first bell \u2014 but her own ledger, and the Widow, put her at the storehouse door at first bell.', lines: [
        ['C', 'You told me you were abed before first bell. Your ledger says you gave out willow-bark at first bell. In your handwriting.'],
        ['ashby', '\u2026A storekeeper may rise to do a duty and still call it sleeping.'],
        ['ashby', 'I have nothing further to enter at this time, Commander. If you have a charge to make, the bell is on the green.']] },
      vale: { clue: 'frost', label: 'The frost prints are pattens', note: 'Admits he saw only a light. The \u201Ctall figure\u201D was his own addition.', lines: [
        ['C', 'The thief wore pattens, Master Vale. Small ones. Tell me again about the tall figure.'],
        ['vale', 'Pattens? Then \u2014 hm. I saw the *light*, sir. The figure I may have\u2026 supplied. One assumes. One is the Governor\u2019s Assistant; one is expected to have seen things.']] },
      lark: { clue: 'mud', label: 'The muddy prints to the storehouse', note: 'The muddy patten prints are hers: down for willow-bark and straight back.', lines: [
        ['lark', 'Those? Mine. Down for the bark and back up to the beds. If I\u2019d been carrying your cold lamp, Commander, the fevered would have had the good of it, not the fog.']] },
      thorne: { clue: 'glove', label: 'Your glove was by the cellar', note: 'The glove is from the borrowing rail. Goodwife Ashby had the loan of a pair this week for the lye-kettle.', lines: [
        ['thorne', 'That\u2019s off the rail, right enough. Who had it last? Goodwife Ashby took a pair Tuesday for the lye-kettle. She\u2019ll have it down in her book. She has *everything* down in her book.']] },
    },
    alibiLine: ['lark', 'The Reverend watched my candle from first bell to second, Commander. Ask him whether one widow can cast a shadow in the sick-loft and carry a lamp through the wicket at the same hour.'],
    proof: [
      { value: 'ledger', text: 'The ledger: she was at the storehouse at first bell, when she swore she was abed.' },
      { value: 'glove', text: 'The forge glove dropped at her cellar.' },
      { value: 'shoes', text: 'The patten prints in the frost.' }],
    proofWrong: { glove: 'Half the town borrows those gloves. It shows where the thief stopped, not who it was.', shoes: 'The Widow wears pattens too. The prints alone cannot choose between them.' },
    reckoning: [
      ['C', 'The frost prints are pattens. Two people here wear pattens: the Widow Lark and Goodwife Ashby.'],
      ['C', 'The Reverend watched the Widow\u2019s candle in the sick-loft from first bell to second. That leaves one.'],
      ['C', 'Goodwife \u2014 you said you were abed before first bell. Your own ledger has you at the storehouse door at first bell, and the Widow took the bark from your hand.']],
    confession: [
      ['ashby', 'I did not steal it. I *moved* it. There is a difference, and I will thank you to enter it in the record.'],
      ['ashby', 'The spring-house has run warm since midsummer. The salt fish is turning. The Widow\u2019s physic spoils in a day. And all the while the coldest thing in the world hangs on the green \u2014 as an *ornament*.'],
      ['ashby', 'A lamp is a comfort. Bread is a necessity. I chose, and I would choose so again. But I should have asked, and I lied to a guest of this town. For that I am ashamed.'],
      ['ashby', 'I set it in the old spring-house in the Hollow, past the wicket, and meant to carry the stores out to it by daylight. But the lights have gathered there since \u2014 more than I have ever seen. I dared not go back.']],
    atHeart: ['ashby', 'There. On the crate by the spring-house door, just where I left it. And every light in the wood come to look at it.'],
    work: 'prying the Heart off the frozen crate',
    mercy: [
      ['dottie', 'Commander, there\u2019s a spare thermal plate in the survival kit. Bolt that inside the spring-house and it\u2019ll hold a cellar cold for a hundred years. Tell her his name is Gerald.'],
      ['ashby', '\u2026Gerald. One cold plate, received of the sky-people, in good order. I shall enter it.'],
      ['ashby', 'And I shall enter, beneath it, that you spoke for me when you had no cause to. The ledger does not forget.']],
    stern: [
      ['ashby', 'That is fair. I have kept this town\u2019s accounts since the day we landed. I can keep my own.']],
  },

  // ════════════════════════════════════════════════════════════ B — the blacksmith
  b: {
    id: 'b', culprit: 'thorne', frost: 'hobnail', alibi: 'fenn', alibiBy: 'crane', proofClue: 'ledger', heartSpot: 'pool',
    statements: {
      vale: {
        summary: ['Between the bells he was at his desk, writing up the roll.', 'From his window he saw a light cross the green toward the north wall \u2014 carried, he says, by \u201Ca tall figure\u201D.'],
        lines: [...VALE_OPEN,
          ['vale', 'Between the bells I was at my desk, writing up the roll. From my window I saw a light cross the green toward the north wall.'],
          ['vale', 'A *tall* figure carried it. Your people are tall. I merely observe.'],
          ['T', 'For the record, we landed after sunrise. I have timestamps. Nobody ever asks for the timestamps.']],
      },
      ashby: {
        summary: ['Locked the storehouse at dusk.', 'Rose at first bell to give the Widow her willow-bark \u2014 it is in the ledger \u2014 and went back to bed.'],
        lines: [
          ['ashby', 'Forty-one barrels, nineteen sacks, one ledger. Everything in this town that can be counted, I count. Ask what you came to ask.'],
          ['ashby', 'I locked the storehouse at dusk. I rose at first bell to give the Widow her willow-bark \u2014 it is in the ledger \u2014 and I went back to my bed. That is the whole of my night.'],
          ['ashby', 'The ledger is on the desk outside. Read all of it. People only ever read the line they came for.']],
      },
      thorne: {
        summary: ['Says he was at his anvil until second bell, fire roaring, making hinge-nails for Master Vale.', 'The frosted glove is from the borrowing rail on his forge.', 'Makes no secret that he dislikes the lamp.'],
        lines: [
          ['thorne', 'I\u2019ll say it plain so you needn\u2019t dig for it. I never liked that lamp. Light with no fire in it. A town should strike its own.'],
          ['thorne', 'As for last night: I was at my anvil till second bell. A rush of hinge-nails for Master Vale. Fire roaring \u2014 ask anyone.'],
          ['thorne', 'If you find a glove about the place, aye, it\u2019ll be mine. Spare pairs hang on the rail for anyone lifting a hot kettle. Half the town borrows them.'],
          ...THORNE_PLANE],
      },
      crane: {
        summary: ['Sleepless. He kept young Fenn with him at the churchyard gate, saying psalms, from first bell to second.', 'So the north wicket stood unwatched \u2014 he takes the blame for that.', 'At second bell the green was dark.'],
        lines: [
          ['crane', 'I do not sleep, Commander. It is my one talent. I walk the churchyard instead and try to be useful to God by not waking anyone else.'],
          ['crane', 'Last night I was selfish. Young Fenn came by on his round at first bell and I kept him at the churchyard gate, saying psalms with me, until I rang the second.'],
          ['crane', 'So the wicket stood unwatched, and if blame is wanted for that it is mine and not the lad\u2019s. When we parted, the green was dark.']],
      },
      lark: {
        summary: ['Sat with the fevered all night in the sick-loft.', 'At first bell she went down to the storehouse for willow-bark and came straight back.', 'The muddy patten prints will be hers.'],
        lines: [
          ['lark', 'Mind the kettle. Four abed with the ague, and I\u2019ll not have a fifth because a sky-man tripped over the physic.'],
          ['lark', 'I sat with the fevered all night. At first bell I went down to the storehouse for willow-bark; Goodwife Ashby gave it me, and wrote it in her book before I\u2019d turned round.'],
          ['lark', 'Then straight back up. You\u2019ll find my pattens in the mud going and coming, I dare say.'],
          ...LARK_DOC],
      },
      fenn: {
        summary: ['Walked his round at first bell: the lamp was lit.', 'The Reverend kept him at the churchyard gate until second bell.', 'Passing the forge afterwards it was dark and cold \u2014 he would have warmed his hands otherwise.'],
        lines: [
          ['fenn', 'I\u2019m the watch, sir. Tobias Fenn. I mean \u2014 I was the watch. I expect I still am. Nobody\u2019s said.'],
          ['fenn', 'I walked my round at first bell and the lamp was lit. Then the Reverend called me in at the churchyard gate, and we said psalms till second bell. He doesn\u2019t sleep, and I hadn\u2019t the heart to leave him.'],
          ['fenn', 'So the wicket stood open to anyone, and that\u2019s my fault. I passed the forge after, hoping to warm my hands. It was dark and stone cold.']],
      },
    },
    clues: {
      frost: { lines: [
        ['C', 'Frozen solid, in soft ground. Whoever carried the Heart, it froze the wet earth under every step.'],
        ['T', 'Print shape: *rows of square nail-heads*. Hobnailed boots. They go one way only, toward the north wicket, and they do not come back.']],
        title: 'Frost prints', where: 'From the lamp, round the meeting house, to the north wicket', text: 'Footprints frozen hard into the mud: <b>rows of square nail-heads</b> \u2014 hobnailed boots. One way only, toward the north wicket.', means: 'The thief wore hobnailed boots, and left town by the wicket.' },
      mud: { lines: [
        ['C', 'A second set. Plain mud, no frost. From the lamp to the storehouse door \u2014 and back again.'],
        ['T', 'A ring and a bar: pattens. Somebody went to the storehouse and returned, and whatever they carried was not cold.']],
        title: 'Muddy prints', where: 'From the lamp to the storehouse door, and back', text: 'Ordinary muddy prints \u2014 <b>pattens</b> \u2014 from the lamp to the storehouse door and back again. No frost.', means: 'Someone in pattens walked to the storehouse and returned, carrying nothing cold.' },
      glove: { spot: 'forgeBack', lines: [
        ['C', 'A smith\u2019s glove. The palm is frozen stiff as a board.'],
        ['T', 'The Heart cannot be held in a bare hand. Whoever took it needed this. It was dropped here, behind the forge.']],
        title: 'A frosted glove', where: 'Dropped behind the forge', text: 'A heavy forge glove, its palm frozen stiff. The Heart is too cold to carry bare-handed.', means: 'The thief used a forge glove \u2014 and went in or out by the back of the forge.' },
      latch: { spot: 'forgeBack', lines: [
        ['C', 'Frost on the latch of the forge\u2019s back door. Still white. Still hard.'],
        ['T', 'I note that frost does not generally survive on the door of a building with a roaring fire inside it. I note it without comment.']],
        title: 'Frost on a latch', where: 'The back door of the forge', text: 'A bloom of frost on the forge\u2019s back-door latch, still hard and white.', means: 'The Heart was carried into the forge. And the forge cannot have been hot.' },
      ledger: { lines: [
        [{ name: 'The storehouse ledger', title: 'In a neat, firm hand' }, '\u201CWillow-bark, one bundle, to Wid. Lark, at first watch-bell. \u2014 Charcoal: *none drawn these three days*; forge to stand cold until the new clamp is burned. \u2014 T.A.\u201D'],
        ['T', 'No charcoal for three days. A forge with no charcoal is a shed with an anvil in it.']],
        title: 'The ledger', where: 'On the desk outside the storehouse', text: '\u201CWillow-bark to Wid. Lark, at first watch-bell.\u201D And below it: \u201CCharcoal: <b>none drawn these three days</b>; forge to stand cold.\u201D', means: 'The Widow\u2019s errand is confirmed. And nobody has had fuel for a forge fire in three days.' },
      lantern: { spot: 'wicket', lines: [
        ['C', 'A lantern, set down by the wicket and left to burn dry. Heavy iron, soot all over it, a hammer-mark on the base.'],
        ['T', 'The forge lantern. It is a long way from the forge.']],
        title: 'A lantern out of place', where: 'Set down by the north wicket', text: 'The <b>forge lantern</b> \u2014 heavy iron, sooty \u2014 set down by the wicket and burnt dry.', means: 'Whoever went out by the wicket came from the forge.' },
    },
    press: {
      thorne: { clue: 'ledger', label: 'No charcoal drawn in three days', caught: true, note: 'Swore his forge was roaring until second bell \u2014 but no charcoal has been drawn in three days, frost sits on his own latch, and the watchman found the forge dark and cold.', lines: [
        ['C', 'Fire roaring till second bell, you said. The ledger says you\u2019ve drawn no charcoal in three days. And there is frost on your back-door latch.'],
        ['thorne', '\u2026'],
        ['thorne', 'The forge was cold. Aye. I\u2019ll say no more of it here. If you\u2019ve a thing to say to me, ring the bell and say it where the town can hear.']] },
      vale: { clue: 'frost', label: 'The frost prints are hobnails', note: 'Only two people in town wear hobnailed boots: the smith, who makes them, and the watch, who is issued them.', lines: [
        ['C', 'The thief wore hobnailed boots. Who in this town wears them?'],
        ['vale', 'Hobnails? The smith makes them. For himself, and one pair a year for the watch, entered in the roll. No one else would be seen in them. *I* certainly would not.']] },
      lark: { clue: 'mud', label: 'The muddy prints to the storehouse', note: 'The muddy patten prints are hers: down for willow-bark and straight back.', lines: [
        ['lark', 'Those? Mine. Down for the bark and back up to the beds. It\u2019s in the ledger, if you\u2019d rather take the word of a book than a widow.']] },
      fenn: { clue: 'latch', label: 'Frost on the forge latch', note: 'Confirms it: the forge was dark and cold when he passed after second bell.', lines: [
        ['fenn', 'Frost? On the forge door? Then it was colder than I thought, sir. I told you \u2014 dark and stone cold. Goodman Thorne\u2019s never let that fire die in all the years I\u2019ve known him.']] },
    },
    alibiLine: ['fenn', 'The Reverend had me by the sleeve from first bell to second, sir. He told you so himself. I\u2019ve done wrong enough leaving my post \u2014 I\u2019ll not wear this as well.'],
    proof: [
      { value: 'ledger', text: 'His forge was cold: no charcoal drawn in three days, and frost on his own latch.' },
      { value: 'glove', text: 'The glove is his.' },
      { value: 'shoes', text: 'The hobnail prints in the frost.' }],
    proofWrong: { glove: 'Half the town borrows those gloves off his rail. It shows where the thief stopped, not who it was.', shoes: 'The watch wears hobnails too. The prints alone cannot choose between them.' },
    reckoning: [
      ['C', 'The frost prints are hobnailed boots. Two people here wear them: the smith who makes them, and the watchman he makes them for.'],
      ['C', 'The Reverend kept Tobias Fenn at the churchyard gate from first bell to second. That leaves one.'],
      ['C', 'Goodman Thorne \u2014 you said your forge was roaring till second bell. You have had no charcoal in three days. The frost is still on your own latch.']],
    confession: [
      ['thorne', 'Aye. Me.'],
      ['thorne', 'More nights than I can count I\u2019ve watched this town sit under that thing like moths. Nobody trims a wick now. Nobody banks a fire. My own prentice asked me last week what a tinderbox was *for*.'],
      ['thorne', 'I took it to the anvil and hit it with the eight-pound sledge. It rang like a church bell and I\u2019ve a numb arm yet. So I carried it out to the Hollow to drown it in the spring.'],
      ['thorne', 'It wouldn\u2019t sink. It froze the pool round itself and sat there shining. Then the lights came out of the trees, all of them at once. I ran. I\u2019m not proud of the running.']],
    atHeart: ['thorne', 'There. Froze the whole spring round itself, the stubborn thing. And every light in the wood come to warm its hands at it. Or cool them.'],
    work: 'breaking the Heart out of the ice',
    mercy: [
      ['C', 'There\u2019s a fire-steel in my kit, Goodman. A rod of metal. Strike it with a knife-back and it throws sparks in the rain \u2014 ten thousand fires\u2019 worth. No magic in it. Just metal.'],
      ['thorne', '\u2026Now *that* is a tool. A man could teach a prentice with that.'],
      ['thorne', 'You spoke for me, sky-man. I\u2019ll not forget it. And I\u2019ll hang lanterns on that green myself, every one of them lit by hand.']],
    stern: [
      ['thorne', 'Fair. I\u2019ll take what the town gives me. I\u2019ve given the town harder.']],
  },

  // ════════════════════════════════════════════════════════════ C — the watchman
  c: {
    id: 'c', culprit: 'fenn', frost: 'hobnail', alibi: 'thorne', alibiBy: 'lark', proofClue: 'lantern', heartSpot: 'oak',
    statements: {
      vale: {
        summary: ['Between the bells he was at his desk, writing up the roll.', 'From his window he saw a light cross the green toward the north wall. He took it for the watch on his round.'],
        lines: [...VALE_OPEN,
          ['vale', 'Between the bells I was at my desk, writing up the roll. From my window I saw a light cross the green toward the north wall.'],
          ['vale', 'I took it for the watch on his round and thought no more of it. I now think a great deal of it. Chiefly I think it was one of *you*.'],
          ['T', 'For the record, we landed after sunrise. I have timestamps. Nobody ever asks for the timestamps.']],
      },
      ashby: {
        summary: ['Locked the storehouse at dusk.', 'Rose at first bell to give the Widow her willow-bark \u2014 it is in the ledger \u2014 and went back to bed.'],
        lines: [
          ['ashby', 'Forty-one barrels, nineteen sacks, one ledger. Everything in this town that can be counted, I count. Ask what you came to ask.'],
          ['ashby', 'I locked the storehouse at dusk. I rose at first bell to give the Widow her willow-bark \u2014 it is in the ledger \u2014 and I went back to my bed. That is the whole of my night.'],
          ['ashby', 'The ledger is on the desk outside. Read all of it. People only ever read the line they came for.']],
      },
      thorne: {
        summary: ['Banked his forge at dusk.', 'Then sat on the sick-loft stair until past second bell, mending the Widow\u2019s kettle.', 'The frosted glove is from the borrowing rail on his forge. Dislikes the lamp.'],
        lines: [
          ['thorne', 'I\u2019ll say it plain so you needn\u2019t dig for it. I never liked that lamp. Light with no fire in it. A town should strike its own.'],
          ['thorne', 'Last night I banked my fire at dusk, then sat on the sick-loft stair till past second bell, mending the Widow\u2019s kettle. She\u2019ll tell you. I grumbled the whole time; she\u2019ll tell you that as well.'],
          ['thorne', 'If you find a glove about the place, aye, it\u2019ll be mine. Spare pairs hang on the rail for anyone lifting a hot kettle. Half the town borrows them.'],
          ...THORNE_PLANE],
      },
      crane: {
        summary: ['Sleepless; walked the churchyard from first bell to second.', 'He looked north more than once: the lantern at the north wicket was out. \u201CDark as a well.\u201D', 'At second bell the green was dark too.'],
        lines: [
          ['crane', 'I do not sleep, Commander. It is my one talent. I walk the churchyard instead and try to be useful to God by not waking anyone else.'],
          ['crane', 'Between the bells I looked north more than once. The lantern at the wicket was *out*. Dark as a well. I thought the lad had let it gutter, and meant to speak to him kindly.'],
          ['crane', 'Then I rang second bell, and looked to the green, and that was dark too. I have not felt easy since.']],
      },
      lark: {
        summary: ['Sat with the fevered all night in the sick-loft.', 'Fetched willow-bark from the storehouse at first bell \u2014 the muddy patten prints are hers.', 'Goodman Thorne sat on her stair mending a kettle from first bell until past second. He never left.'],
        lines: [
          ['lark', 'Mind the kettle. Four abed with the ague, and I\u2019ll not have a fifth because a sky-man tripped over the physic.'],
          ['lark', 'I sat with the fevered all night. I fetched willow-bark from the storehouse at first bell \u2014 those are my pattens in the mud.'],
          ['lark', 'And Goodman Thorne sat on my stair from first bell till past second, mending the kettle and complaining of the lamp, the fog, and the kettle. He never left. I\u2019d have noticed the quiet.'],
          ...LARK_DOC],
      },
      fenn: {
        summary: ['Says he never left the north wicket.', 'Says its lantern burned all night; he trimmed it himself.', 'Says nobody passed.'],
        lines: [
          ['fenn', 'I\u2019m the watch, sir. Tobias Fenn. I mean \u2014 I was the watch. I expect I still am. Nobody\u2019s said.'],
          ['fenn', 'I walked my round at first bell and the lamp was lit. After that I never left the wicket. The lantern burned there all night; I trimmed it myself.'],
          ['fenn', 'Nobody passed, sir. Nobody. You\u2026 you mustn\u2019t look at the lights out there. That\u2019s all I\u2019d say. You mustn\u2019t look at them.']],
      },
    },
    clues: {
      frost: { lines: [
        ['C', 'Frozen solid, in soft ground. Whoever carried the Heart, it froze the wet earth under every step.'],
        ['T', 'Print shape: *rows of square nail-heads*. Hobnailed boots. They go one way only, toward the north wicket, and they do not come back.']],
        title: 'Frost prints', where: 'From the lamp, round the meeting house, to the north wicket', text: 'Footprints frozen hard into the mud: <b>rows of square nail-heads</b> \u2014 hobnailed boots. One way only, toward the north wicket.', means: 'The thief wore hobnailed boots, and left town by the wicket.' },
      mud: { lines: [
        ['C', 'A second set. Plain mud, no frost. From the lamp to the storehouse door \u2014 and back again.'],
        ['T', 'A ring and a bar: pattens. Somebody went to the storehouse and returned, and whatever they carried was not cold.']],
        title: 'Muddy prints', where: 'From the lamp to the storehouse door, and back', text: 'Ordinary muddy prints \u2014 <b>pattens</b> \u2014 from the lamp to the storehouse door and back again. No frost.', means: 'Someone in pattens walked to the storehouse and returned, carrying nothing cold.' },
      glove: { spot: 'wicket', lines: [
        ['C', 'A smith\u2019s glove. The palm is frozen stiff as a board.'],
        ['T', 'The Heart cannot be held in a bare hand. Whoever took it needed this. It was dropped here, at the wicket itself, as if in a hurry.']],
        title: 'A frosted glove', where: 'Dropped at the north wicket', text: 'A heavy forge glove, its palm frozen stiff. The Heart is too cold to carry bare-handed.', means: 'The thief used a forge glove, and dropped it at the wicket in a hurry.' },
      latch: { spot: 'hut', lines: [
        ['C', 'Frost on the latch of the watch-hut. Just the latch.'],
        ['T', 'The Heart was kept in there a while before it went through the wicket. Somebody waited with it. For what, I cannot calculate.']],
        title: 'Frost on a latch', where: 'The watch-hut door, by the north wicket', text: 'A bloom of frost on the watch-hut latch and nowhere else.', means: 'The Heart was kept inside the watch-hut for a time.' },
      ledger: { lines: [
        [{ name: 'The storehouse ledger', title: 'In a neat, firm hand' }, '\u201CWillow-bark, one bundle, to Wid. Lark, at first watch-bell. \u2014 Lamp oil, *one full measure*, to the Watch at dusk, for the wicket lantern. \u2014 T.A.\u201D'],
        ['T', 'One full measure of oil burns from dusk to dawn. I mention it because I have nothing else to do with the information yet.']],
        title: 'The ledger', where: 'On the desk outside the storehouse', text: '\u201CWillow-bark to Wid. Lark, at first watch-bell.\u201D And: \u201CLamp oil, <b>one full measure</b>, to the Watch at dusk, for the wicket lantern.\u201D', means: 'The Widow\u2019s errand is confirmed. The wicket lantern was filled at dusk \u2014 enough to burn until dawn.' },
      lantern: { spot: 'bracket', lines: [
        ['C', 'The wicket lantern, on its bracket. Stone cold. The wick has been pinched out \u2014 and it is still *full* of oil.'],
        ['T', 'A lantern that burned all night is empty by morning. This one was put out early, by hand. The wicket was dark.']],
        title: 'A lantern gone cold', where: 'On its bracket at the north wicket', text: 'The <b>wicket lantern</b>, on its bracket: wick pinched out by hand \u2014 and <b>still full of oil</b>.', means: 'The wicket lantern did not burn all night. Someone put it out early.' },
    },
    press: {
      fenn: { clue: 'lantern', label: 'Your lantern is full of oil', caught: true, note: 'Swore the wicket lantern burned all night \u2014 but it hangs there pinched out and full of oil, and the Reverend saw the wicket dark.', lines: [
        ['C', 'You said the lantern burned at the wicket all night. I found it cold on its bracket, pinched out by hand. It\u2019s still full, Tobias.'],
        ['fenn', 'It \u2014 it must have blown out. The wind \u2014'],
        ['fenn', '\u2026Please, sir. Not here. If you must say it, ring the bell and say it to all of them. I\u2019d rather they all heard it once.']] },
      vale: { clue: 'frost', label: 'The frost prints are hobnails', note: 'Only two people in town wear hobnailed boots: the smith, who makes them, and the watch, who is issued them.', lines: [
        ['C', 'The thief wore hobnailed boots. Who in this town wears them?'],
        ['vale', 'Hobnails? The smith makes them. For himself, and one pair a year for the watch, entered in the roll. No one else would be seen in them. *I* certainly would not.']] },
      lark: { clue: 'mud', label: 'The muddy prints to the storehouse', note: 'The muddy patten prints are hers: down for willow-bark and straight back.', lines: [
        ['lark', 'Those? Mine. Down for the bark and back up to the beds. It\u2019s in the ledger, if you\u2019d rather take the word of a book than a widow.']] },
      thorne: { clue: 'glove', label: 'Your glove was at the wicket', note: 'The glove is from the borrowing rail. The watch borrows a pair most nights against the cold.', lines: [
        ['thorne', 'Off the rail, right enough. Who had it last? The lad on the watch takes a pair most nights \u2014 cold work, standing at a wicket. I never grudged him. Why?']] },
    },
    alibiLine: ['thorne', 'I was on the Widow\u2019s stair with her cursed kettle from first bell till past second. She\u2019ll swear to it. She\u2019ll swear to my language as well.'],
    proof: [
      { value: 'lantern', text: 'The wicket lantern: pinched out and full of oil, when he swore it burned all night.' },
      { value: 'glove', text: 'The forge glove dropped at his wicket.' },
      { value: 'shoes', text: 'The hobnail prints in the frost.' }],
    proofWrong: { glove: 'Half the town borrows those gloves. It shows where the thief stopped, not who it was.', shoes: 'The smith wears hobnails too. The prints alone cannot choose between them.' },
    reckoning: [
      ['C', 'The frost prints are hobnailed boots. Two people here wear them: the smith who makes them, and the watchman he makes them for.'],
      ['C', 'Goodman Thorne sat on the sick-loft stair from first bell until past second. The Widow never lost sight of him. That leaves one.'],
      ['C', 'Tobias \u2014 you said the wicket lantern burned all night. It was pinched out by hand, and it is still full of oil. The Reverend saw the wicket dark.']],
    confession: [
      ['fenn', 'They looked like mast-lanterns.'],
      ['fenn', 'Three lights in a line, the way a ship carries them. Beyond the wicket, every night this month. And I thought \u2014 it\u2019s the Governor. It\u2019s the ships. They\u2019ve come back for us and they can\u2019t find us in the fog.'],
      ['fenn', 'So I took the brightest thing we have, to show them where we are. I put out my own lantern so nobody would see me go, and I hung the lamp on the dead oak in the Hollow, as high as I could reach.'],
      ['fenn', 'They weren\u2019t ships. When I hung it up they all turned, and they *came*. I ran, and I\u2019ve lied to everyone since sunrise. Mistress Dare \u2014 I\u2019m sorry. I only wanted him to find you.'],
      ['E', 'Oh, Tobias.']],
    atHeart: ['fenn', 'There \u2014 on the oak. I can reach it, sir, I hung it. Only keep them off me. Please keep them off me.'],
    work: 'climbing the dead oak for the Heart',
    mercy: [
      ['C', 'There\u2019s a signal lamp in our survival kit, Tobias. Warm light \u2014 the fetches won\u2019t want it \u2014 and it flashes in a pattern any sailor would know. Hang *that* at the wicket.'],
      ['fenn', 'So if they ever do come \u2014 they\u2019d see it?'],
      ['C', 'They\u2019d see it.'],
      ['fenn', 'Then I\u2019ll keep it trimmed, sir. Every night. I\u2019ll not let this one out.']],
    stern: [
      ['fenn', 'Yes, sir. I\u2019ll stand whatever\u2019s decided. I only wish I\u2019d stood my post.']],
  },
};

/** Turn a clue's journal text into the short toast shown when it is found. */
export const CLUE_ORDER = ['frost', 'mud', 'glove', 'latch', 'ledger', 'lantern'];

/** TALLY's escalating hints. level 1..4; returns html. `st` = live case state. */
export function tallyHint(v, st, level, maxLevel) {
  const S = SUSPECT, need = [];
  const heard = SUSPECTS.filter((s) => st.heard[s.id]).length, found = CLUE_ORDER.filter((c) => st.found[c]).length;
  if (heard < 6) need.push(`You have heard <b>${heard} of 6</b> neighbours. Still to hear: ${SUSPECTS.filter((s) => !st.heard[s.id]).map((s) => s.name.split(' ').slice(-1)[0]).join(', ')}.`);
  if (found < 6) { const hintWhere = { frost: 'the frozen prints beyond the lamp', mud: 'the muddy prints beyond the lamp', glove: 'something dropped along the way the thief went', latch: 'a door latch that is colder than it should be', ledger: 'the ledger on the desk outside the storehouse', lantern: 'a lantern that is not where it belongs, near the north wicket' }; need.push(`You have found <b>${found} of 6</b> signs. Look for ${CLUE_ORDER.filter((c) => !st.found[c]).map((c) => hintWhere[c]).slice(0, 2).join(', and ')}.`); }
  if (need.length && level <= 1) return need.join(' ');
  const pair = SUSPECTS.filter((s) => s.shoes === v.frost).map((s) => s.name);
  const l = Math.min(level, maxLevel);
  if (l <= 1) return 'You have everything. Start with the <b>frost prints</b>: they are the thief\u2019s. What kind of shoe made them \u2014 and who wears that kind? My notes on everyone\u2019s shoes are in the journal.';
  if (l === 2) return `The frost prints are <b>${SHOES[v.frost].name.toLowerCase()}</b>. Exactly two neighbours wear those: <b>${pair[0]}</b> and <b>${pair[1]}</b>. One of them can be accounted for between the bells. Somebody else\u2019s statement does it.`;
  if (l === 3) return `<b>${S[v.alibiBy].name}</b> vouches for <b>${S[v.alibi].name}</b> between the bells. That leaves <b>${S[v.culprit].name}</b>. Read their statement again beside the sign called \u201C${v.clues[v.proofClue].title}\u201D.`;
  return `It is <b>${S[v.culprit].name}</b>. The proof is ${v.proofClue === 'ledger' ? 'in the ledger' : 'the lantern'}: ${v.press[v.culprit].note} I would ring the bell.`;
}
