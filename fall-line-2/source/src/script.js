// THE CLOCK IS STILL RUNNING. Chapter one: Alta.
// [speaker, mood, line] with an optional leading place. H: start hut, S: summit, T: timing shed at the finish, G: glacier.
export const cast={
 joss:{name:'Joss Halloran',role:'Fixes chairlifts. Dutch\'s daughter.',ink:'#ff7a45',bib:17},
 gus:{name:'Gus Lindqvist',role:'Second place, 1987. Would like to talk about it.',ink:'#4fb6ff',bib:2},
 marlo:{name:'Marlo Vance',role:'Race director. Owns eleven stopwatches.',ink:'#e9d8a6',bib:0},
 dutch:{name:'Dutch Halloran',role:'On course since 1987.',ink:'#ffd166',bib:17},
 bix:{name:'Bix Calloway',role:'Streams everything. Including this.',ink:'#d46bff',bib:21},
 ingrid:{name:'Ingrid Solheim',role:'Three words a year.',ink:'#7de3c3',bib:22},
 duke:{name:'Duke Farraday',role:'Reigning champion. Sells waffle irons.',ink:'#ffcc33',bib:23},
 teddy:{name:'Dr. Teddy Okoye',role:'Dentist. Keeps qualifying by accident.',ink:'#9bd35a',bib:24},
 earl:{name:'Earl on the radio',role:'KALT 1430. Weather, traffic, grudges.',ink:'#c7d6e6',bib:0}
};
export const opening=[
 ['G','earl','calm','Good morning, Alta. Thirty-nine years ago today, Dutch Halloran left the start gate nine seconds ahead of the field.'],
 ['earl','calm','He did not reach the finish. Nobody found him. Nobody stopped the clock, either.'],
 ['earl','calm','Yesterday the glacier gave back his snowboard. In other news, eggs are up.'],
 ['H','marlo','calm','This is it. Bib seventeen. Your father\'s board, Ms. Halloran.'],
 ['joss','calm','It\'s been in the ice for thirty-nine years.'],
 ['marlo','calm','Smell it.'],
 ['joss','shock','That\'s wax.'],
 ['marlo','calm','That is this season\'s wax. Cherry. They only started making it in October.'],
 ['gus','calm','He always did over-prepare.'],
 ['joss','calm','And you are?'],
 ['gus','win','Gus Lindqvist. Second place. By nine seconds.'],
 ['marlo','calm','Nine point four.'],
 ['gus','calm','It was windy.']
];
export const before=[
 ['H','joss','calm','There are four names scratched under the binding. Alta, Whistler, Chamonix, Cardrona.'],
 ['gus','calm','Those were the stops on the \'87 tour. He was going to win all four. He told me so. Often.'],
 ['joss','calm','Then somebody is still riding it. I\'m going down his line.'],
 ['marlo','calm','The course is closed for the race. You would need to be an entrant.'],
 ['joss','win','Is bib seventeen still entered?'],
 ['marlo','calm','Technically, bib seventeen is still on course.'],
 ['S','duke','calm','Duke Farraday. Three-time champion, two-time waffle iron of the year.'],
 ['joss','calm','You won waffle iron of the year?'],
 ['duke','calm','My company did. I accepted it in person.'],
 ['bix','calm','Hi, chat. That\'s the dead guy\'s daughter. She seems nice.'],
 ['teddy','calm','I was looking for the bunny slope. I have a root canal at two.'],
 ['ingrid','calm','Avalanche.'],
 ['joss','shock','Where?'],
 ['ingrid','calm','Later.'],
 ['gus','win','I\'ll ride with you. I know every inch of this hill. I have had time to think about it.']
];
export const won=[
 ['T','marlo','calm','A clean result. I have written it down twice.'],
 ['gus','win','First! Do you know how long I\'ve waited to stand near first?'],
 ['joss','calm','Thirty-nine years?'],
 ['gus','calm','And nine seconds.'],
 ['marlo','shock','Ms. Halloran. The old timer. It has just printed something.'],
 ['joss','calm','It prints?'],
 ['marlo','calm','It prints when bib seventeen crosses a checkpoint. This one is from four-twelve this morning.'],
 ['joss','shock','I wasn\'t on the hill at four-twelve this morning.'],
 ['marlo','calm','No.'],
 ['gus','shock','He\'s still ahead of me.'],
 ['joss','win','Get in the truck, Gus. We\'re going to Whistler.']
];
export const placed=[
 ['T','marlo','calm','You finished. That puts you ahead of your father.'],
 ['gus','calm','I would have braked less at the ridge. I\'ve run it four thousand times. In the shower.'],
 ['marlo','shock','Ms. Halloran. The old timer. It has just printed something.'],
 ['joss','calm','It prints?'],
 ['marlo','calm','It prints when bib seventeen crosses a checkpoint. This one is from four-twelve this morning.'],
 ['joss','shock','I wasn\'t on the hill at four-twelve this morning.'],
 ['gus','shock','He\'s still ahead of me.'],
 ['joss','win','Get in the truck, Gus. We\'re going to Whistler.']
];
// Heard over the race radio. {a} is a rival, {p} the player's rider.
export const radio={
 start:['And they\'re away. Gus Lindqvist has already begun a sentence about 1987.','They drop in. Somewhere a clock keeps going.'],
 passed:['{a} goes by. Politely, for {a}.','{a} takes the place. There will be a post about it.'],
 pass:['{p} moves up. Gus would like that on the record.','{p} is past {a}. That\'s a Halloran line.'],
 bigair:['That is a lot of air for a Tuesday.','{p} has left the mountain. We expect {p} back shortly.'],
 grind:['{p} is riding the handrail. Please do not try this at the library.'],
 crash:['{p} has stopped to look at the snow. Closely.','That one\'s going to sound better when Gus tells it.'],
 avalanche:['Ingrid said later. It is later.'],
 escaped:['Out in front of it! The mountain is annoyed.'],
 ridge:['This is where Dutch was nine seconds up.'],
 last:['Final pitch. The big clock at the bottom says thirty-nine years and change.']
};
