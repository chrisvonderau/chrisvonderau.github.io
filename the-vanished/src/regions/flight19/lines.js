// Flight 19 — every word of the region lives here. Captions only; nothing is ever spoken aloud.
// The airmen are treated warmly: competent, homesick, wry. The comedy belongs to the crew.

export const WHO = {
  powers: { name: 'Capt. Powers', title: 'Fox Tare 36', id: 'f19_powers' },
  stivers: { name: 'Capt. Stivers', title: 'Fox Tare 117', id: 'f19_stivers' },
  gerber: { name: 'Lt. Gerber', title: 'Fox Tare 81', id: 'f19_gerber' },
  bossi: { name: 'Ens. Bossi', title: 'Fox Tare 3', id: 'f19_bossi' },
  gallivan: { name: 'Sgt. Gallivan', title: 'Gunner', id: 'f19_gallivan' },
  parpart: { name: 'Radioman Parpart', title: 'Radio', id: 'f19_parpart' },
};

export const INTRO = [
  { who: 'doc', text: 'Nobody said it would be *high*. Why is it high? I can see the curve of something. I should not be able to see the curve of anything.' },
  { who: 'slim', text: 'Commander. Those are Grumman Avengers. Five of them, chocked and polished. I am not crying. It is the altitude.' },
  { who: 'tally', text: 'Five aircraft. Fourteen men. Lost on the fifth of December, 1945. They appear to have swept the runway.' },
];

export const TAYLOR_MEET = [
  { who: 'taylor', text: 'Lieutenant Charles Taylor, United States Navy. Flight leader, *Flight 19*. You folks would not happen to know which way Fort Lauderdale is?' },
  { who: 'vonderau', text: 'Commander Vonderau. We came down a few days\u2019 walk from here. Lieutenant, how long do you think you have been on this rock?' },
  { who: 'taylor', text: 'A few weeks. The sun keeps poor hours. We have kept every ship flight-ready, engines turned over daily. When the weather opens, we go home.' },
  { who: 'slim', text: 'Flight-ready. Did you hear him? *Flight-ready.* Commander, I have never loved a man so quickly.' },
  { who: 'taylor', text: 'Trouble is the compasses. Both of mine went out over what I took for the Keys. Here they only spin. Every needle on the plateau spins.' },
  { who: 'dottie', text: 'Your compasses are fine, Lieutenant. It is *north* that is broken.' },
  { who: 'vonderau', text: 'We lost a navigation gyro on the way down. It does not care where north is. It only remembers which way it was pointed.' },
  { who: 'taylor', text: 'Bright thing, trailing smoke? Bossi tracked it. It went into the cloud sea east of here and hung up on *the Anvil* \u2014 a floating rock under a storm that never moves.' },
  { who: 'taylor', text: 'An instrument that still knows which way is which. Commander, that is worth more to my men than gasoline.',
    choices: [{ text: 'Then let us go and get it.', value: 'go' }, { text: 'Can your aircraft reach it?', value: 'ask' }] },
];
export const TAYLOR_ASK = [
  { who: 'taylor', text: 'An Avenger will reach anything you point her at. It is the pointing we have had trouble with.' },
];
export const TAYLOR_PLAN = [
  { who: 'taylor', text: 'I will lead in Fox Tare 28 with Powers and Stivers on my wing. You take Bossi\u2019s ship, Fox Tare 3. She seats three.' },
  { who: 'slim', text: 'I will fly her. I was born to fly her. I have a *speech* prepared.' },
  { who: 'taylor', text: 'Mister, I watched you walk into a tent pole on the way in. The Commander flies. You may call the plays.' },
  { who: 'slim', text: 'That is fair. I narrate better than I land. That is just statistics.' },
  { who: 'tally', text: 'It is. Slim: 1,412 landings, 1,412 bounces.' },
  { who: 'taylor', text: 'She needs gasoline first. Three drums from the dump at the north-east rim. And mind the *crabs* \u2014 they come up out of the cloud for the fuel.' },
];

export const DOTTIE_ENGINE = [
  { who: 'dottie', text: 'Fourteen cylinders. Two rows. *Air-cooled.* Commander, look at her. Nineteen hundred horsepower and not one circuit board.' },
  { who: 'dottie', text: 'I am calling her *Gladys*.' },
  { who: WHO.gallivan, text: 'Ma\u2019am, that engine is called Number Three.' },
  { who: 'dottie', text: 'Not any more.' },
];
export const DOC_HEIGHT = [
  { who: 'doc', text: 'I am fine. I am sitting down because I choose to. The ground is very nice here. I am going to keep hold of it.' },
  { who: 'doc', text: 'Do you know what altitude does to the inner ear? I do. I wish I did not.' },
];
export const SLIM_GAWK = [
  { who: 'slim', text: 'Folding wings, Commander. They fold. I have dreamed about a thing and here it is, parked.' },
  { who: WHO.powers, text: 'Your man has been patting that cowling for ten minutes.' },
  { who: 'slim', text: 'She likes it.' },
];
export const TALLY_STRIP = [
  { who: 'tally', text: 'Observation: all fourteen airmen believe it is still December 1945. I have decided not to be the one who mentions it.' },
];

export const AIRMEN_BARKS = {
  powers: ['Marine Corps, sir. We keep the Navy honest.', 'Thirty-six will be ready when you are.'],
  stivers: ['Weather has not moved in weeks. Neither have we.', 'You fly her gently, Commander. She is all we have.'],
  gerber: ['I will hold the strip. Somebody has to watch the windsock.', 'Bring my wingmen back.'],
  bossi: ['She pulls left on the roll. Give her right rudder and a kind word.', 'Fox Tare 3 is my ship, sir. Bring her home with the paint on.'],
  gallivan: ['Number Three never missed a beat. Do not let the lady rename her.'],
  parpart: ['I have been calling Fort Lauderdale every hour on the hour. Somebody will answer.'],
};

export const ERRAND_START = 'Three fuel drums at the dump, north-east rim. <b>Y</b> picks one up; carry it to Fox Tare 3, the aircraft with the <b>yellow nose</b>.';
export const CRAB_HINT = 'Cloud crabs. They are after the gasoline. <b>X</b> swings, <b>RT</b> fires, <b>B</b> rolls clear of the claws.';
export const BOARD_HINT = 'Fox Tare 3 is fuelled. <b>Y</b> at the wing to climb aboard. I will be here. On the ground. Counting.';

export const BOARD = [
  { who: 'taylor', text: 'Flight 19, start engines. Commander, form on me. We go east, through the canyons, and we stay out of the white stuff.' },
  { who: 'slim', text: 'And we are LIVE from the plateau, folks, where the Commander is strapping into nine tons of Navy blue. Conditions: perfect. Pilot: nervous.' },
  { who: 'doc', text: 'I will stay here and hold the planet down.' },
];

export const FLIGHT_HINTS = {
  basics: '<b>Left stick</b> flies. She levels herself if you let go. <b>RT</b> or <b>X</b> fires the wing guns. Thread the <b>rings</b>.',
  speed: '<b>A</b> is boost. <b>LT</b> is the airbrake for tight corners. <b>B</b> is a barrel roll: nothing can hit you mid-roll.',
  crates: 'Supply crates drift on parachutes. Fly through them: ammunition, hull patches, and things Dottie will want.',
  fight: 'Hostiles. A <b>red flash</b> means one is about to dive or fire. <b>B</b> rolls through it. The turret covers your tail.',
  storm: 'Lightning shows itself first: a <b>pale column</b>, then the strike. Do not be in the column.',
  boss: 'That is the queen. Shoot the queen. I have no further analysis.',
  land: '<b>LT</b> slows you down. Follow the three rings down to the ledge. Slow is smooth.',
  home: 'No hostiles. No lightning. I am detecting an unfamiliar condition. I believe it is called a nice evening.',
  p2: 'Player two has the <b>turret</b>: stick to aim, <b>RT</b> to fire.',
};

// Radio chatter during flight: [who, text]. who = crew id or key of WHO.
export const RADIO = {
  takeoff: [['slim', 'She is rolling! Tail is up! The Commander has remembered which pedal is which!'], ['taylor', 'Flight 19 airborne. Form up and follow the rings \u2014 Bossi marked the safe air with flares.']],
  airborne: [['slim', 'WHEELS UP! And the crowd, which is me, goes wild!']],
  ringHit: [['slim', 'Right through the middle!'], ['slim', 'Nothing but sky!'], ['slim', 'Threaded it. I taught him that. I did not teach him that.'], ['powers', 'Nice flying, Three.'], ['slim', 'Beautiful. A little showy. Beautiful.']],
  ringMiss: [['slim', 'Wide! The ring was over THERE, Commander. Big glowing circle.'], ['slim', 'We call that one a scenic route.'], ['stivers', 'Close enough for the Navy, Three.']],
  crate: [['dottie', 'Was that a crate of spark plugs? Go back. No, do not go back. Go back a little.'], ['slim', 'Supplies aboard! Free groceries!'], ['tally', 'Crate recovered. Contents: useful. Parachute: sadly not recoverable.']],
  canyon: [['taylor', 'Canyon ahead. Stay under the anvil tops and mind the rocks. Some of them have aircraft on.'], ['slim', 'Commander, there is a whole biplane parked on that island. Somebody had a worse day than us.']],
  bump: [['slim', 'OFF the rock! That is going in the highlights. And the low-lights.'], ['slim', 'He has bounced off a mountain, folks, and kept the wings on!'], ['bossi', 'Commander. The paint. We discussed the paint.']],
  deck: [['slim', 'That is the cloud sea, Commander. We fly ABOVE the weather. It is in the name.'], ['doc', 'I heard that from here. Whatever that was, stop it.']],
  respawn: [['taylor', 'Easy, Three. Circle back to the last flare and try her again.'], ['tally', 'The Commander has been returned to the last ring by forces I am calling "luck".']],
  leg2: [['taylor', 'Bandits, eleven o\u2019clock high! They are not Zeros, I do not know what in God\u2019s name they are \u2014 break and engage!'], ['slim', 'Here come the visitors, and they have brought STINGERS! Guns are hot!']],
  kill: [['slim', 'SPLASH ONE! He is not getting up from that!'], ['slim', 'And DOWN it goes! Somebody start a tally. Not you, TALLY.'], ['powers', 'Good kill, Three.'], ['stivers', 'Scratch one.'], ['slim', 'That is a strikeout, ladies and gentlemen!'], ['tally', 'Hostile destroyed. I am keeping count regardless.']],
  tail: [['powers', 'Thirty-six, one on my tail and I cannot shake him!'], ['stivers', 'One-seventeen has company. Anybody?']],
  thanks: [['powers', 'Much obliged, Three. I owe you a coffee. I have owed everybody coffee since December.'], ['stivers', 'He is off me. Thank you, Commander.']],
  hurt: [['slim', 'We are hit! It is cosmetic! I think it is cosmetic!'], ['dottie', 'That was Gladys\u2019s cowling. You apologise to her.'], ['tally', 'Hull integrity reduced. I would describe the flying as "spirited".']],
  turret: [['slim', 'Turret is talking! Tail is covered!'], ['slim', 'Got him off our six. You are welcome, by the way.']],
  wave: [['taylor', 'More of them coming up out of the cloud. Stay with me.'], ['slim', 'Second inning, folks, and the visitors are sending in the big fellas.']],
  leg2done: [['taylor', 'Sky is clear. Flight 19, re-form. That is the storm ahead \u2014 the Anvil is under it.'], ['slim', 'And THAT is the ball game. Commander, I take back most of what I said.']],
  storm: [['taylor', 'This is the weather that took us. Same green light. Stay on the rings and do not trust your eyes.'], ['slim', 'It is getting dark, it is getting bumpy, and your announcer has swallowed his gum.']],
  bolt: [['slim', 'LIGHTNING! I felt that in my fillings!'], ['doc', 'Was that thunder? Tell me that was thunder and not you.']],
  boltHit: [['slim', 'We are STRUCK! Everything is fine! My hair is doing a thing!'], ['dottie', 'Every fuse in that aircraft is older than my grandmother and they all just held. I love her.']],
  boss: [['taylor', 'Good God. There is the reason nothing comes back from the Anvil.'], ['slim', 'Folks, I am told that is a wasp. I am told it is the size of a church.']],
  bossMid: [['taylor', 'She is hurting! Keep on her \u2014 Powers, Stivers, with me!'], ['slim', 'The queen is wobbling! Do not let up, Commander!']],
  bossLow: [['slim', 'One more pass! ONE MORE PASS! I am standing on my seat!']],
  bossDead: [['slim', 'DOWN GOES THE QUEEN! DOWN GOES THE QUEEN!'], ['taylor', 'Storm is breaking. Look at that. First clear sky over the Anvil in... well. In a few weeks.']],
  approach: [['taylor', 'Three, the ledge is short. Gear down, brake on, follow the rings to the deck. I will talk you in.'], ['slim', 'Now, landing. My specialist subject. Nice and slow. Do as I say and not as I have ever done.']],
  goAround: [['taylor', 'Wave off, Three, wave off. Go around and line her up again. No shame in it.'], ['slim', 'A go-around! Very professional. I have never done one. I simply land wherever I am.']],
  talkDown: [['taylor', 'I have you, Three. Hands light. I will talk you down the whole way.']],
  bounce1: [['slim', 'One bounce! One! That is practically a greaser. I am a little insulted.']],
  bounce2: [['slim', 'TWO bounces! Now we are landing like a Dawson!']],
  bounce3: [['slim', 'THREE! Three landings for the price of one! Commander, I have never been prouder.']],
  landedIsle: [['tally', 'Landing complete. Bounces recorded. I have opened a column for the Commander.']],
  takeoff2: [['taylor', 'Flight 19, gyro aboard. Turn for home and keep the sun on your nose.'], ['slim', 'And we are away, with a navigational instrument and \u2014 Commander, the monkey is in my seat.']],
  homeA: [['taylor', 'Would you look at that. I had forgotten the sky did colours.']],
  homeB: [['slim', 'I have got nothing. First time all day. It is just... real pretty, is all.']],
  homeC: [['powers', 'Lieutenant. With that gyro on the strip we could set a true heading. A real one.'], ['taylor', 'I know it, Ed. I have been doing the arithmetic since we lifted.']],
  homeD: [['doc', 'I can see you. Four aeroplanes. I counted. I am almost standing up.'], ['dottie', 'Bring Gladys in soft. She has had a day.']],
  homeLand: [['taylor', 'Home plate in sight. Three, you have the honour. Land her and let us count the bounces.']],
  critique: [['slim', 'Powers: seven out of ten, flared late. Stivers: six, crabbed it. The Lieutenant: nine, and I am only taking the point off for showing me up.'], ['tally', 'Slim has now critiqued four landings. His own record remains 1,412 bounces from 1,412 attempts.']],
};

export const ISLE_ARRIVE = [
  { who: 'slim', text: 'Any landing you walk away from, Commander. And you can walk away from all three of those.' },
  { who: 'taylor', text: 'So this is the Anvil. Quiet, without the weather. The gyro should be up in the rocks. And \u2014 Commander. That is not one of ours.' },
  { who: 'vonderau', text: 'A space capsule. Nineteen-sixties, by the look of it. Somebody rode that down.' },
];
export const BISCUIT_MEET = [
  { who: 'biscuit', text: '*The hatch swings open. A very small astronaut climbs out, straightens his suit, and salutes.*' },
  { who: 'slim', text: 'Commander. That is a monkey.' },
  { who: 'tally', text: 'Chimpanzee. The name stencilled on the couch is *Colonel Biscuit*. Launched 1962. He outranks everyone present.' },
  { who: 'taylor', text: 'He is in uniform and he saluted first. Flight 19 \u2014 *attention.*' },
  { who: 'biscuit', text: '*Colonel Biscuit inspects the line. He stops at Slim, holds up three fingers, and bounces his hand three times.*' },
  { who: 'slim', text: 'He is counting the bounces. The monkey counted the bounces.' },
  { who: 'tally', text: 'His count is correct. I find I like him.' },
];
export const BISCUIT_WRENCH = [
  { who: 'dottie', text: 'Hey. HEY. That is my wrench. He has my wrench. Commander, the Colonel has pinched my *wrench*.' },
  { who: 'vonderau', text: 'Let him work, Dottie. I think he has been running this island for sixty years.' },
  { who: 'biscuit', text: '*Three turns, a tap, and the Nav Gyro drops out of the rock into his arms. He salutes again. He keeps the wrench.*' },
];
export const BISCUIT_OFFER = { who: 'vonderau', text: 'Colonel. We have a ship, and a seat in it. Earth is still there. Would you care to finish your mission?',
  choices: [{ text: 'Offer Colonel Biscuit the seat', value: true, sub: 'He will join the crew at the ship' }, { text: 'Leave him his island', value: false }] };
export const BISCUIT_YES = [
  { who: 'biscuit', text: '*Colonel Biscuit considers the capsule. He considers the sky. He picks up a small bag that was already packed.*' },
  { who: 'slim', text: 'He was packed. He has been packed since 1962.' },
  { who: 'tally', text: 'Colonel Biscuit recruited. Note: he has taken Slim\u2019s seat in the aircraft. I am not going to ask him to move.' },
];
export const BISCUIT_NO = [
  { who: 'biscuit', text: '*Colonel Biscuit salutes, and goes back to polishing his capsule. He keeps the wrench.*' },
  { who: 'dottie', text: 'That was a good wrench.' },
];
export const GYRO_GOT = [
  { who: 'tally', text: 'Nav Gyro recovered. Still spinning. Still certain. It is the only thing on this world with a sense of direction.' },
  { who: 'taylor', text: 'Then let us get it home before the weather remembers us. Mount up.' },
];

export const DEBRIEF = [
  { who: 'taylor', text: 'Commander. Before you carry that gyro off. A word, if you have one to spare.' },
  { who: 'taylor', text: 'You came from after us. I worked that much out. So you would know. *Were the families told?*' },
  { who: 'vonderau', text: 'They were told, Lieutenant. The Navy searched for five days. Hundreds of aircraft and ships, a quarter of a million square miles of ocean.' },
  { who: 'vonderau', text: 'Nobody ever stopped wondering. Where I come from, everyone still knows the name *Flight 19*.' },
  { who: 'taylor', text: 'And the report. What did they put in the report?' },
  { who: 'vonderau', text: 'Your mother would not let it stand against you. She fought until the record read "cause unknown". That is how it reads today.' },
  { who: 'taylor', text: '...That sounds like her.' },
  { who: 'taylor', text: 'Thirteen men followed me out here. I have owed them a way home ever since.' },
];
export const TAYLOR_OFFER = { who: 'vonderau', text: 'There is a seat on our ship, Lieutenant. If we get home, somebody should be there who can say where the rest of you are.',
  choices: [{ text: 'Offer Lt. Taylor the seat', value: true, sub: 'He will join the crew at the ship' }, { text: 'Leave him with his flight', value: false }] };
export const TAYLOR_YES = [
  { who: 'taylor', text: 'Miss Earhart says the clock starts again for whoever leaves. I am twenty-eight. I would rather not do that arithmetic.' },
  { who: 'taylor', text: 'But a flight leader goes where the way home is. Powers has the strip, and a gyro survey to fly. I will come and see this ship of yours, Commander.' },
  { who: WHO.powers, text: 'We will keep them turning over, Charlie. Every morning. Go and tell them where we are.' },
];
export const TAYLOR_NO = [
  { who: 'taylor', text: 'Then I stay with my flight. Thank you for the answer, Commander. It is more than I had this morning.' },
];
export const OUTRO = [
  { who: 'dottie', text: 'Goodbye, Gladys. Do not let them call you Number Three.' },
  { who: 'doc', text: 'Are we going down now? Downhill? All of it? Wonderful. I will lead.' },
];
