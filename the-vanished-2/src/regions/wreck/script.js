// The City of Z — every caption in the region. Captions only: there is no speech audio anywhere.
// Tone: Fawcett is treated warmly (brilliant, charming, a century alone, not quite straight with you);
// the comedy comes from the crew; the Commander is the straight man; TALLY is dry and statistical.

const F = 'fawcett', V = 'vonderau', S = 'slim', D = 'dottie', DOC = 'doc', T = 'tally';
const L = (who, text, extra) => Object.assign({ who, text }, extra);

export const RELICS = {
  compass:  'Fawcett\u2019s compass, 1925 \u2014 it points at the Heart',
  lens:     'A builder\u2019s lens \u2014 still warm',
  faceplate:'A Sleeper\u2019s faceplate',
  notebook: 'Fawcett\u2019s field notebook, volume one',
  boot:     'Fawcett\u2019s left boot \u2014 thrown at the Hand since 1958',
  keystone: 'The Warden\u2019s keystone',
};

export const intro = () => [
  L(DOC, 'Commander, the trees are glowing. Trees should not glow. Glowing is how nature says *do not lick this*.'),
  L(D, 'It is bioluminescence, Doc. It is pretty.'),
  L(DOC, 'And the floating specks? Those are *spores*. I am breathing spores. I can feel them filling in forms to colonise my sinuses.'),
  L(T, 'The Doc has inhaled four thousand one hundred and twelve spores. He asked me not to count. I counted.'),
  L(V, 'The Core\u2019s signal is under that canopy. Breathing is optional. Complaining is optional. Move out.'),
];

export const reveal = () => [
  L(D, 'Oh. Oh, *look* at her. That is no ruin. Those are ribs. That is a *ship*, and she goes on for miles.'),
  L(D, 'I am calling her *Marjorie*.'),
  L(S, 'Dottie, I hate to speak ill of Marjorie, but whoever was flying her did *not* stick the landing.'),
  L(S, 'I have bounced a few in my time. I never once left a canyon.'),
  L(T, 'Slim is criticising a landing. I have opened a new column for irony.'),
  L(V, 'There is a campfire down there. Somebody is home.'),
];

export const meet = () => [
  L(F, 'Stand where you are! \u2026No, stand anywhere, it is all one; the floor is only alive on Tuesdays. Visitors! In *my* city!'),
  L(V, 'Commander Vonderau. We came down in a ship a few days ago. We are looking for \u2014'),
  L(F, 'Fawcett. Colonel, Royal Artillery. In nineteen twenty-five I walked into the Mato Grosso to find a lost city I called *Z*.'),
  L(F, 'I found it. It is a starship the size of Surrey. The Royal Geographical Society will be *insufferable* about the paperwork.'),
  L(T, 'Commander, his pulse suggests he has been alone for some time. Approximately one hundred years.'),
  L(F, 'Your gauntlet spoke! A spirit of the city \u2014 a century of offerings at every door, and *now* it answers. O Voice of Z, I bring\u2026 I have a pipe. You may not have the pipe.'),
  L(T, 'I am a ship\u2019s robot. I count things.'),
  L(F, 'It keeps a *tally*. A god of judgement. Naturally.'),
  L(T, 'I see no operational reason to correct him.'),
  L(DOC, 'Colonel \u2014 the spores. Tell me the spores are safe.'),
  L(F, 'Perfectly! I have breathed them since nineteen twenty-five. Do I look a day over a hundred and fifty?'),
  L(DOC, 'That is not the reassurance you think it is.'),
  L(V, 'Colonel, a part of our ship was pulled in here. Small, black, a ring of light bent round it.'),
  L(F, 'The collectors carried it past my camp \u2014 to the *Heart*. The city has a heart, you know, and yours is the same breed of thing. The Warden will have plugged it in like a fresh battery.'),
  L(F, 'I know every hall between here and there. I mapped them on the walls; I ran out of paper in nineteen thirty-one. Come along \u2014 I shall guide you. Mind the collectors. They *tidy*.'),
];
export const meetAgain = () => [
  L(F, 'Back again? Capital. The city has rearranged itself since breakfast, so I shall pretend I have not shown you this before.'),
  L(T, 'For the record, he has shown us this before.'),
];

export const naveFight = 'Collectors! They tidied my second-best boots in \u2019sixty-one. Have at them!';
export const naveClear = () => [
  L(F, 'Sparing with the ammunition, I see. Good. The city does not restock, and neither do I.'),
  L(F, 'Do look at the walls as we go. The builders drew on them. So did I. Mine are the ones in chalk.'),
];

export const catalogue = () => [
  L(V, 'Ships. A column of soldiers. A walled village. Five aeroplanes. \u2026A rocket. That is *our* rocket.'),
  L(F, 'The wall drew that one last week. I watched it appear. In nineteen forty-five it drew five little aeroplanes; I thought I had gone mad, and then the aeroplanes arrived.'),
  L(D, 'So it is not wreckage washing up. It is\u2026'),
  L(F, 'A *catalogue*, madam. Something keeps a list. And there is one niche left on it \u2014 empty \u2014 and since Tuesday it has begun to glow.'),
  L(T, 'I would like that sentence removed from the record. It is staying in the record.'),
];

export const prismIntro = () => [
  L(F, 'The Prism Hall. Light comes in *there*; the door wants it *there*. Each glass turns the beam a corner.'),
  L(F, 'There is a gate across the middle. It opens while a man stands on that amber plate \u2014 and shuts the moment he steps off to turn a glass.'),
  L(F, 'I have been one man since nineteen twenty-five.'),
  L(D, 'So the whole ship is built for a crew.'),
  L(F, 'Every door of it. You begin to see my difficulty. *I* shall take the plate. You turn the glasses.'),
];
export const prismSolved = () => [
  L(F, 'Ha! Nine years it took me to prove that hall could not be done alone, and you do it before my pipe goes out. \u2026I am not bitter.'),
  L(S, 'He is a little bitter.'),
];
export const prismSecret = 'A second eye in the wall. Something has opened behind it.';

export const cityMap = () => [
  L(V, 'A survey of the whole midsection. This is careful work.'),
  L(D, 'Left-hand passage: \u201cGallery \u2014 the Sleepers \u2014 AVOID\u201d, underlined three times. Right-hand: \u201cSpine \u2014 clear \u2014 my study.\u201d'),
  L(T, 'Noted and filed. I file everything.'),
];

export const fork = (mapSeen) => [
  L(F, 'Now then. *Left*, here \u2014 through the Gallery. The right-hand way, the Spine, fell in during the\u2026 forties. Quite impassable. Great pity.', {
    choices: [
      { text: 'Lead on, Colonel.', value: 'trust', sub: 'Left: the Gallery' },
      mapSeen ? { text: 'Your own map says the Spine is clear.', value: 'defy', sub: 'Right: the Spine' } : { text: 'I would rather try the right-hand way.', value: 'defy', sub: 'Right: the Spine' },
    ] }),
];
export const forkTrust = (mapSeen) => [
  L(F, 'Splendid. Quietly, now. Nothing in the Gallery is\u2026 awake.'),
  ...(mapSeen ? [L(T, 'Commander, for the record: the Colonel\u2019s map disagreed with the Colonel. I mention it only because I count things.')] : []),
];
export const forkDefy = (mapSeen) => (mapSeen ? [
  L(F, '\u2026You *read* my map.'),
  L(V, 'You underlined it three times.'),
  L(F, 'Nobody reads my maps. Fifty miles of wall and not one reader in a hundred years. \u2026Very well. The Spine may have un-collapsed. Touch *nothing* in my study.'),
] : [
  L(F, 'The right-hand \u2014 but I distinctly *said* \u2014 oh, very well. It may have un-collapsed. Touch nothing.'),
  L(T, 'His pulse went up. I am only counting.'),
]);

export const galleryWake = 'Ah. They *do* wake, then. I had wondered.';
export const galleryClear = () => [
  L(S, '\u201cNothing in there is awake,\u201d he says.'),
  L(F, 'I may have\u2026 misremembered which passage was which.'),
  L(V, 'Colonel.'),
  L(F, '\u2026The Spine has my study in it. My notes. My sums. A man grows particular about who sees his sums. It was unworthy of me. You trusted me and I walked you into the Sleepers.'),
  L(T, 'I have opened a column for the Colonel. He is on one.'),
  L(F, 'It judges me. Quite right.'),
];
export const spineFight = 'My notes! Unhand those, you ambulatory dustpans!';
export const spineClear = () => [
  L(F, 'Well. Now you have seen it. A hundred years of sums, and a flag I had no business planting.'),
  L(D, '\u201cClaimed for the Royal Geographical Society.\u201d You claimed a spaceship.'),
  L(F, 'I claimed a *city*. It was the done thing.'),
  L(T, 'The ledger on the wall may repay reading. It is, at least, in order.'),
];
export const ledger = () => [
  L(V, '\u201cArrivals. A legion. A village entire. Self. An aeroplane. Five aeroplanes. A capsule, one ape.\u201d He has logged everything that ever came through.'),
  L(DOC, 'The gaps are getting shorter.'),
  L(F, 'You see it too. It is not weather, Commander. Weather does not *choose*. Something is collecting \u2014 and by my sums the next arrival is due. A large one. The Heart has begun to hum about it.'),
  L(T, 'I would like it noted that I do not enjoy that sentence either.'),
];

export const rejoinTrust = 'The Mill is through here. I shall tell you the truth about this one. I have run out of other things to tell you.';
export const rejoinDefy = 'The Mill is through here. You will want my diagram. People generally do not, but you will.';

export const millIntro = () => [
  L(F, 'The Mill. Either the room turns or *down* does. After a century I have stopped asking which.'),
  L(F, 'The short lever gives a quarter turn. The long lever, on the middle rock, gives a half \u2014 and springs back unless a man leans on it. I mapped all four walls. Mostly by falling off them.'),
  L(DOC, 'Is anyone else\u2019s lunch aware of which way is down? Mine has questions.'),
];
export const millDiagram = () => [
  L(V, 'Four walls, numbered. Wall two carries the near bridge. Wall four, opposite, carries the far one.'),
  L(D, 'So a quarter turn to cross the first gap, and a *half* turn for the second \u2014 and the half-turn lever will not stay put.'),
  L(F, '\u201cNeeds two men. I am one man.\u201d I wrote that in nineteen forty-eight. I was in a mood.'),
];
export const millFirstRoll = { slim: 'Whoa \u2014 I am not flying this one!', dottie: 'Oh, she is *beautifully* balanced!', doc: 'My inner ear has filed a complaint!' };
export const millHold = { slim: 'I got her, Commander. Go!', dottie: 'Go on, I have got Brenda. Brenda is the lever.', doc: 'I am holding a lever older than medicine. Go!' };
export const millSpring = 'It only holds while somebody leans on it. I did mention the mood I was in.';
export const millSolved = (buddy) => [
  L(F, 'Anchored! Every wall is \u201cdown\u201d at once. The builders\u2019 own answer; I could only ever read about it.'),
  L(buddy, { slim: 'I jumped the last bit. Do not tell the robot.', dottie: 'Brenda and I parted on good terms. I jumped the last bit.', doc: 'I closed my eyes and jumped. I may still be jumping.' }[buddy] || 'I jumped the last bit.'),
];
export const millJump = { slim: 'Slim has jumped a chasm he could have walked across in a moment. That is {n}.', dottie: 'Dottie has jumped a chasm while saying goodbye to a lever. That is {n}.', doc: 'The Doc has jumped a chasm with his eyes shut. That is {n}.' };
export const millAir = 'The Commander has attempted to stand on a bridge that was leaving. That is {n}.';

export const choirIntro = () => [
  L(F, 'The Choir. Six voices, and the door wants a song. The song is on the wall \u2014 everything is on the wall.'),
  L(F, 'The last note is two voices at once. I have stood at this door for sixty of my hundred years, Commander, throwing a boot at the far stone.'),
  L(D, 'You have never been inside the Heart?'),
  L(F, 'I have never been past this door.'),
];
export const choirChart = () => [
  L(V, '\u201cThe Door-Song.\u201d River. Ladder. Eye. Then the Twin Moons and the Hand, bracketed: \u201ctogether \u2014 two voices.\u201d'),
  L(S, 'And a tooth with a line through it. \u201cNEVER.\u201d He wrote never four times.'),
  L(F, 'I touched the Tooth in nineteen thirty-four. The alarms stopped in nineteen thirty-six.'),
];
export const choirChord = 'The far stone is mine! Sound the other \u2014 NOW!';
export const choirTooth = 'Not the Tooth! Never the Tooth!';
export const choirWrong = 'Out of order. It is all on the wall, Commander!';
export const choirSolved = () => [
  L(F, '\u2026It is open. Sixty years of a boot, and it simply \u2014 opens.'),
  L(V, 'After you, Colonel.'),
  L(F, 'No. No, I think \u2014 together. That appears to be how this ship prefers it.'),
];

export const coreReveal = (route) => [
  L(D, 'There is ours. In the cradle. It is feeding the big one.'),
  ...(route === 'trust' ? [
    L(F, 'Commander \u2014 before you touch it. The city has been dying since before Rome. Your little core is the first good meal it has had in ten thousand years. Take it, and my lights go out.'),
    L(V, 'Leave it, and four people never go home. Five, Colonel.'),
  ] : [
    L(F, 'So that is the Heart. A hundred years, and I see it over the shoulder of a man who reads maps. \u2026If you take your core, Commander, the lights go out. I thought you should hear it from me, for once.'),
    L(V, 'If we leave it, nobody here ever goes home. You included.'),
  ]),
  L(T, 'Commander. The large statue is no longer a statue.'),
];
export const bossStart = (route) => (route === 'trust'
  ? 'I walked you into the Sleepers; I shall not leave you to the Warden. The pylons, man! It drinks through the pylons!'
  : 'I will not raise a hand against the city. I shall observe. Do try not to break it.');
export const bossJoin = 'It is rubbing out my maps! A CENTURY of chalk! Right. *Right.*';
export const bossDefeat = () => [
  L(D, 'Easy, big fella. Stand down. You kept her safe a very long time.'),
  L(D, 'I am calling him Humphrey.'),
  L(T, 'Humphrey is no longer hostile. I have also stopped counting, briefly, out of respect.'),
  L(V, 'The core is in the cradle. Let us take what is ours and go.'),
];

export const ending1 = () => [
  L(F, '\u2026There go my lights.'),
  L(V, 'Dimming. Not dying. She ran ten thousand years before our core showed up; she will run a while yet.'),
  L(F, 'Commander. When I walked into that jungle they called me a crank. Did anyone \u2014 *ever* \u2014 believe me?', {
    choices: [{ text: 'They searched for you for a hundred years.', value: 'searched' }, { text: 'They will, when you tell them yourself.', value: 'tell' }] }),
];
export const endingAnswer = (v) => (v === 'searched'
  ? [L(F, 'A hundred years. Good Lord. All those poor fellows tramping about in the mud after *me*.')]
  : [L(F, 'Ha! With what? A sketchbook and a pipe? \u2026Although it is a very good sketchbook.')]);
export const ending2 = () => [
  L(F, 'You have two spare seats, the Voice tells me. And the moment I leave this place, every one of my hundred-odd years comes due at once. I did the sum on the wall. Twice.', {
    choices: [{ text: 'There is a seat for you, Colonel. Come and tell them.', value: true, sub: 'Recruit Fawcett' }, { text: 'The city needs its mapmaker. Stay, and keep watch.', value: false, sub: 'He stays with Z' }] }),
];
export const endingRecruit = (route) => (route === 'trust'
  ? [L(F, 'After what I did at the fork? \u2026You are a better man than my maps deserve. Yes. *Yes.* Let me fetch my notes \u2014 all four hundred volumes.'), L(F, '\u2026One volume. The good one.')]
  : [L(F, 'You read my maps, you caught me in a lie, and still you offer me a chair. Insufferable. I accept.'), L(F, 'I shall bring one volume of notes. The good one. You may read it. You have earned the habit.')]);
export const endingStay = (route) => (route === 'trust'
  ? [L(F, 'Then I shall stay. I owe the place an honest century. Somebody ought to be standing here, with a lamp and a notebook, when the next thing arrives.')]
  : [L(F, 'Then I shall stay. You have taught me to expect readers; I had better leave them something accurate. And somebody ought to be here, with a lamp, when the next thing arrives.')]);
export const endingNiche = (recruited) => [
  L(T, 'Commander. That niche was dark when we came in. I counted it twice.'),
  L(F, recruited ? 'It is not empty any more, is it. \u2026Then we had better be quick about mending your ship.' : 'It is not empty any more, is it. \u2026Go. Mend your ship. Quickly, I think.'),
];
