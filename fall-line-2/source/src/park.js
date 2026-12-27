// Man-made fun on a natural mountain: kickers shaped into the snow and rails set above it.
// route: 0 the Sunday line, 1 the Needle, 2 Dutch's line. side: metres right of that line.
export const kickers=[
 {route:0,d:150,h:2.7,len:15,width:9,side:0},{route:0,d:276,h:3.2,len:16,width:9,side:0},
 {route:0,d:418,h:3.6,len:17,width:10,side:0},{route:0,d:566,h:3.4,len:16,width:10,side:0},
 {route:0,d:722,h:4.2,len:19,width:11,side:0},{route:0,d:884,h:4.6,len:20,width:13,side:0},
 {route:1,d:492,h:3.0,len:15,width:8,side:0},{route:1,d:845,h:3.8,len:17,width:10,side:0},
 {route:2,d:168,h:3.0,len:15,width:9,side:0},{route:2,d:400,h:3.8,len:17,width:9,side:0},
 {route:2,d:525,h:3.6,len:16,width:9,side:0},{route:2,d:880,h:4.4,len:19,width:11,side:0}
];
// from/to are downhill distances; h is the height above the snow at each end, arc lifts the middle.
export const rails=[
 {name:'Handrail',route:0,side:6.5,from:112,to:138,h:[.55,.8],arc:0,style:'steel'},
 {name:'The Log',route:0,side:-6,from:228,to:256,h:[.45,.75],arc:.2,style:'log'},
 {name:'Rainbow',route:0,side:7,from:362,to:392,h:[.5,.7],arc:1.5,style:'steel'},
 {name:'Fallen Giant',route:0,side:-7.5,from:512,to:548,h:[.45,.9],arc:.35,style:'log'},
 {name:'The Long One',route:0,side:7.5,from:655,to:702,h:[.5,.95],arc:.2,style:'steel'},
 {name:'Last Call',route:0,side:-8,from:828,to:868,h:[.5,.9],arc:.8,style:'steel'},
 {name:'Needle Pin',route:1,side:0,from:392,to:420,h:[.5,.8],arc:.1,style:'log'},
 {name:'Widow',route:2,side:7,from:268,to:302,h:[.5,.9],arc:.3,style:'log'},
 {name:'Dutch\'s Banister',route:2,side:0,from:742,to:778,h:[.5,1],arc:.5,style:'steel'}
];
