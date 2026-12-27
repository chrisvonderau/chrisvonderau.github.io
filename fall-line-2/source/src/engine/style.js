// The menu sits on the image. A race bib and the diagonal cut of the
// wordmark supply the colour and angled leading edges throughout.
export const css=`
:root {
  --ink:#071731; --blue:#182d4b; --snow:#f6faff; --ice:#b8d2eb;
  --flare:#ff5428; --signal:#d6fa45; --muted:#bed0e2;
  --gutter:clamp(24px,5.4vw,126px); --unit:clamp(14px,min(1.29vw,2.13vh),23px);
  --top:max(4.2vh,env(safe-area-inset-top)); --foot:max(5vh,env(safe-area-inset-bottom));
  font-family:system-ui,sans-serif; font-size:var(--unit); line-height:1.35;
  font-weight:540; color:var(--snow); background:var(--ink); font-variant-numeric:tabular-nums;
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{width:100%;height:100%;margin:0;overflow:hidden;overscroll-behavior:none}
body{user-select:none;-webkit-user-select:none}
body>canvas#scene,#ui{position:fixed;inset:0;width:100%;height:100%;touch-action:none}
#scene{display:block}
#ui{pointer-events:none;touch-action:manipulation}
#ui>*{position:absolute}
#ui[hidden],button[hidden],[hidden]{display:none!important}
button,input,aside,.scroll,.report,.table-wrap{pointer-events:auto}
button{display:inline-flex;align-items:center;justify-content:center;gap:.65em;min-height:2.45rem;
 font:inherit;line-height:1.1;border:0;color:inherit;background:transparent;cursor:pointer;padding:0;touch-action:manipulation}
button:focus-visible,input:focus-visible,button.navfocus{outline:.16rem solid var(--signal);outline-offset:.2rem}
button:disabled{opacity:.48;cursor:default}
button:active{filter:brightness(.87)}
h1,h2,strong,p{margin:0}
h1{font-size:2.1rem;line-height:1.05;letter-spacing:-.047em;font-weight:830}
h2{font-size:1.27rem;letter-spacing:-.028em;line-height:1.2}
p{line-height:1.48;color:#e0ebf6}
small{font-size:.83em}
.icon{flex:none;width:1.26em;height:1.26em;display:inline-block;vertical-align:middle}
.badge{flex:none;width:1.78em;vertical-align:middle}
.event-tag,.title-event{display:flex;align-items:center;gap:.54em;font-weight:850;font-style:italic;text-transform:uppercase}
.event-tag{font-size:1rem;letter-spacing:.05em}
.event-tag .badge,.title-event .badge{color:var(--flare)}
.plain,.soft,.language{font-weight:700;font-size:.92rem}
.plain{padding:.3rem .6rem;gap:.55rem}
.plain:hover{color:var(--signal)}
.soft,.language,.tool{color:var(--snow);background:#081a35d6;border:1px solid #f1f7ff47;border-radius:.37rem;
 box-shadow:0 2px 9px #13274425;backdrop-filter:blur(8px)}
.soft,.language{min-height:2.66rem;padding-inline:.92rem}
.tools,.replay-top{top:var(--top);right:3.4vw;display:flex;gap:.55rem;align-items:center}
@media(max-width:420px){
 .tools .kit-link,.tools .language{padding-inline:.63em}
 .tools .kit-link{gap:.33em}
}
@media(max-width:345px){.kit-link svg{display:none}}
.tool{width:2.66rem;height:2.66rem;min-height:0}
.tool:hover,.soft:hover,.language:hover{background:var(--snow);color:var(--ink)}
.tool.selected{color:var(--signal)}
.tool.selected:hover{background:var(--blue)}
.choices{display:grid;justify-items:start;gap:.42rem}
.action{
 font-weight:770;font-size:1.28rem;letter-spacing:-.023em;isolation:isolate;position:relative;
 padding:.12em 1.4em .19em 1.02em;min-height:3.22rem;min-width:13em;justify-content:start;
 transition:transform .17s ease,color .15s ease
}
.action::before{content:"";z-index:-1;position:absolute;inset:0;
 background:transparent;border-radius:.31rem;transform:skewX(-10deg)}
.action .icon{width:1.06em;height:1.06em;opacity:.84}
.action.primary{color:var(--ink);text-shadow:none}
.action.primary::before{background:var(--signal);box-shadow:0 .22rem 1rem #010b2240}
.action:hover{transform:translateX(.3rem)}
.action:not(.primary):hover::before,.choices .action.navfocus:not(.primary)::before{background:#b9d9f524}
.action.primary:hover::before{background:#e6ff8c}
.action:focus-visible,.action.navfocus{outline:0}
.action.navfocus::before,.action:focus-visible::before{outline:.145rem solid white;outline-offset:.12rem}
.help{color:var(--muted);margin-top:1.22rem}
.fade{inset:0;background:linear-gradient(90deg,#06132cfb,#081c3adb 26%,#05183146 59%,transparent 81%)}
.title-fade{background:linear-gradient(90deg,rgba(3,17,40,.96) 0%,rgba(6,26,52,.77) 21%,rgba(5,24,51,.21) 50%,transparent 75%),
 linear-gradient(0deg,#03132a63,transparent 26%)}
.title-menu,.crash-card{left:var(--gutter);top:50%;transform:translateY(-50%);width:max-content;max-width:88vw}
.title-event{gap:.59em;font-size:1.38rem;letter-spacing:.035em;padding-inline-start:1.4rem}
.title-event .badge{width:1.85em}
.wordmark{display:block;color:#fff;width:min(44vw,82vh);margin:.9rem 0 2.75rem -.1rem;filter:drop-shadow(0 .18rem .17rem #07224226)}
.title-menu .choices{margin-left:.9rem}
.title-menu .action{font-size:1.43rem;min-width:12.6em;min-height:3.5rem}
.title-menu .help{margin-left:1.54rem}
.home-caption{bottom:var(--foot);right:3.6vw;text-align:right;text-shadow:0 2px 8px #07162fb0}
.home-caption>div{font-size:1.45rem;letter-spacing:-.03em;font-weight:830}
.home-caption small{font-size:.91rem;color:#f2f6fc}
.home-caption p{display:flex;justify-content:end;gap:1rem;margin-top:.5rem}
.award{display:inline-flex;align-items:center;gap:.3em;font-weight:800}
.award.gold{color:#ffe76b}.award.silver{color:#cfe6ff}.award.bronze{color:#ffb277}
.crash-card p{max-width:25rem;margin:.9rem 0 2rem;font-size:1.1rem}
.crash-card h1{margin-top:1rem;font-size:3.1rem}
.crash-card .choices{margin-left:.45rem}
#traces{inset:0;width:100%;height:100%;overflow:hidden;pointer-events:auto;touch-action:none;cursor:grab}
#traces .interactive{pointer-events:auto;cursor:pointer}
#traces.dragging,#traces.dragging *{cursor:grabbing}
.map-optics{display:grid;right:3vw;top:50%;transform:translateY(-50%);gap:.25em;justify-items:center}
.map-optics output{padding:.25em .65em;background:#071731dd;font-size:.82rem;border-radius:.3em;font-weight:720}
#layers{margin-top:.5rem}
.scouting{line-height:1.3;padding-block:.29rem;display:flex;align-items:center;flex-wrap:wrap;gap:.39rem}
.scouting small{color:var(--route);font-weight:680}
.scouting p{width:100%;font-size:.9rem;color:var(--muted)}
#linecard{inset:0 auto 0 0;width:clamp(310px,29vw,570px);padding:2.7vh 2rem 2vh;display:flex;flex-direction:column;gap:1.6vh;
 background:linear-gradient(153deg,#0a213e 0%,#08152af9 75%);box-shadow:1vw 0 5vw #00143140}
#linecard header,.result-header{display:flex;justify-content:space-between;align-items:center;font-size:.89rem;color:var(--muted)}
#linecard .back{padding:0}
#linecard h1{margin-bottom:.4vh;font-size:2rem}
.line-tabs{display:flex;gap:2px}
.line-tabs button{flex:1;min-width:0;font-size:.89rem;font-weight:700;min-height:3.2em;padding:.42em .22em;line-height:1.12;
 color:var(--muted);background:#ffffff08;border-bottom:3px solid #ffffff29}
.line-tabs button:hover{background:#d4e9fa1b}
.line-tabs .selected{background:#f3fcff1f;color:#fff;border-color:var(--route)}
.line-detail{flex:1;min-height:0;overflow:auto;scrollbar-width:thin;scrollbar-color:#e1eeff43 transparent;touch-action:pan-y}
.route-title{display:flex;justify-content:space-between;font-size:.96em;align-items:center}
.route-title span{color:var(--muted);font-size:.9em}
.line-detail p{margin:.47em 0 1em;font-size:.92em;color:var(--muted)}
.advisory{color:#ffbf5f;display:block;margin:-.18em 0 .6em;font-size:.95em;font-weight:730}
.advisory:hover{text-decoration:underline}
.features{display:grid}
.feature{min-height:clamp(2.38rem,5.2vh,3.28rem);padding:.3rem .3rem .3rem .08rem;border-top:1px solid #e8f4ff1e}
.feature>span{display:flex;align-items:center;text-align:left;gap:.78rem;width:100%}
.feature i{font-style:normal;font-size:.8em;font-weight:750;color:var(--route);background:#fff1;border-radius:50%;
 display:grid;place-items:center;width:1.8em;height:1.8em;flex:none}
.feature b{font-size:.98rem;font-weight:640}
.feature small{margin-left:auto;white-space:nowrap;color:var(--muted)}
.feature.active,.feature:hover{background:#e8f5ff17}
.feature.active i{color:var(--ink);background:var(--route)}
.line-actions{display:flex;flex-direction:column;align-items:center;gap:.12rem}
.line-actions .short{display:none}
.line-actions .action{width:97%;min-width:0;font-size:1.11rem;justify-content:center;padding:0 .7rem}
.line-actions .plain{font-size:.88rem}
.map-actions{display:flex;align-items:center;gap:1rem}
.map-actions button:first-child:not(:last-child){color:var(--signal)}
.map-actions button:hover{text-decoration:underline}
.map-caption{right:3vw;top:var(--top);display:flex;gap:.6rem;align-items:center;color:var(--ink)}
.map-caption b,.map-tip{padding:.63rem 1rem;border-radius:.4rem;font-size:.93em;background:#f2f8ffea;box-shadow:0 .18rem .7rem #071a3733}
.map-tip{bottom:3vh;right:3vw;color:var(--ink);font-weight:670}
.veil{inset:0;display:grid;place-items:center;padding:3vh 3vw;background:#02112887;backdrop-filter:blur(6px);pointer-events:auto}
.drawer{width:min(94vw,30rem);padding:1.8rem 2rem 2rem;background:#07192df7;
 border-radius:.55rem;box-shadow:0 1.2em 3em #00102244;max-height:94vh;display:flex;flex-direction:column}
.drawer header{display:flex;align-items:center;justify-content:space-between;gap:.9rem;margin-bottom:1.1rem}
.drawer header .tool{background:transparent;border:0}
.drawer header .tool:hover{background:#f4fcff1a;color:var(--signal)}
.drawer .choices,.scroll{overflow:auto;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#dbeeff4f transparent}
.drawer .choices{padding:.5rem;gap:.3rem}
.drawer .choices .action{font-size:1.11rem}
.drawer p{margin:.55rem 0 1rem}
.drawer .action{min-width:99%}
@media(max-height:520px) and (min-width:460px){
 #ui[data-view=paused] .drawer{width:min(94vw,42rem)}
 #ui[data-view=paused] .choices{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:1rem}
 #ui[data-view=paused] .action{width:100%;font-size:1.02rem;padding-inline:.92rem}
 #ui[data-view=paused] .choices .plain{padding-inline:.92rem}
}
.row{padding:.77rem .35rem;display:flex;width:100%;justify-content:start;border-top:1px solid #d9edff26}
.row>span{display:flex;align-items:center;justify-content:space-between;gap:1rem;text-align:left;flex:1}
.row b{font-weight:620}
.row em{display:flex;align-items:center;color:var(--signal);font-style:normal;gap:.6rem;white-space:nowrap}
.row em .icon{width:.88rem;opacity:.68}
.row:hover,.row.navfocus{background:#b7e4ff14}
.row.navfocus,.row:focus-visible{outline-offset:-2px}
.controls{width:min(94vw,51rem)}
.controls table{font-size:.95rem;width:100%;white-space:nowrap;border-collapse:collapse;text-align:left}
.table-wrap{overflow-x:auto;touch-action:pan-x}
.bindings th,.bindings td{padding:.46em .7em .46em .25em;border-bottom:1px solid #e8f0ff22}
.bindings thead th{color:var(--muted);font-size:.9em}
.bindings td{color:#dbeaf9}
.controls .move-list{line-height:2;padding:.5rem 0}
kbd{display:inline-block;min-width:1.75em;text-align:center;padding:.12em .35em .17em;color:var(--ink);
 background:var(--snow);font:inherit;font-size:.86em;font-weight:750;line-height:1.22;border-radius:.18em;box-shadow:0 .13em 0 #8291a4}
.move-list span{display:inline-block;margin-right:1em;white-space:nowrap}
.move-list kbd+kbd{margin-left:.3em;background:var(--signal);border-radius:1em}
.keymap{width:min(94vw,42rem)}
.keymap .line-tabs .selected{border-color:var(--signal)}
.keymap p{font-size:.92em;min-height:2.7em;margin:.68rem 0}
.keymap strong,.keymap footer button:last-child{color:var(--signal)}
.keymap .assignments{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:1.8rem}
.keymap .row{min-height:2.8rem;padding:.58rem .3rem}
.keymap small{font-size:.82rem;color:var(--muted);white-space:pre}
.keymap kbd{min-width:2.15em;font-size:.89em}
.keymap .changed kbd{background:var(--signal)}
.keymap .listening{background:var(--signal);color:var(--ink)}
.keymap .listening small{color:var(--ink)}
.keymap footer{padding-top:.8rem;display:flex;justify-content:space-between}
@media(max-width:590px){.keymap .assignments{grid-template-columns:1fr}.controls .scroll{touch-action:pan-y}.controls .table-wrap{touch-action:pan-x pan-y}}
.hud-shade{inset:0;background:linear-gradient(180deg,#02102483,transparent 20%,transparent 72%,#02102481)}
.race-label,.speed,.running-score,.vertical,.next,.combo,.danger{color:white;text-shadow:0 1px 2px #05112a,0 2px 5px #011332c4,0 .18rem .95rem #011332af}
.race-label{top:var(--top);left:3.4vw;display:flex;align-items:center;gap:.73rem}
.race-label .badge{width:2.45rem;color:var(--signal);filter:drop-shadow(0 .12rem .17rem #06193662)}
.race-label b{display:block;font-size:1.32rem;font-weight:850;letter-spacing:-.027em}
.race-label small{display:block;font-weight:650}
.race-tools .tool{width:2.44rem;height:2.44rem;font-size:.95rem}
.start-panel{inset:auto 0 5.2vh;display:flex;flex-direction:column;align-items:center;color:white;text-shadow:0 1px 6px #051127}
.start-panel>div{font-size:1.01rem;font-weight:730;margin-bottom:.79rem}
.start-panel .action{min-width:10.85em;justify-content:center;padding-inline:1.5rem}
.start-panel .action kbd{font-size:.65em;vertical-align:.14em;margin-left:1.4em;
 background:transparent;border:1px solid #07173188;box-shadow:none;border-radius:.24em}
.start-panel.summit{inset:auto 4vw var(--foot);align-items:flex-start}
.summit>div:first-child{margin-left:.42rem}
.summit .action{padding-inline:1.05rem 1.24rem;min-width:9.3em}
.summit .soft{position:absolute;right:0;bottom:.2rem}
.summit .clinic-link{bottom:3.4rem}
#ui[data-mode=lesson] .touch :is(.rotate,.touch-grabs){display:none}
#ui[data-mode=lesson][data-touch=true]{--rise:max(6vh,env(safe-area-inset-bottom))}
#ui[data-mode=lesson] .start-panel.summit>div{max-width:52vw}
.summit .primer{position:absolute;right:0;bottom:3rem;display:flex;flex-direction:column;align-items:flex-end;
 gap:.47em;font-size:.94rem;font-weight:720;text-shadow:0 1px 2px #071731,0 1px .44em #071731}
.primer kbd{margin-right:.36em;text-shadow:none}
@media(max-width:700px){
 .summit .primer{display:none}
 .summit .action{min-width:8em}
 .summit .soft{padding-inline:.71em}
 .summit .clinic-link{bottom:3.37rem}
 .summit .action kbd{margin-left:.6em}
 .summit>div:first-child{max-width:85%}
}
.speed{bottom:var(--foot);left:3.4vw;font-size:1.06rem;font-weight:690}
.speed strong,.running-score b{font-size:3.8rem;font-style:italic;letter-spacing:-.072em;line-height:1;vertical-align:baseline}
.speed small,.running-score small{display:block;font-weight:670;line-height:1.6}
.running-score{bottom:var(--foot);right:3.4vw;text-align:right;display:flex;gap:1rem;align-items:end}
.running-score #credit{line-height:1;padding-bottom:.19rem}
.running-score #credit em{font-weight:850;letter-spacing:-.035em;font-size:1.56rem}
.running-score #credit .plus{color:var(--signal)}
.running-score #credit .minus{color:#ffb772}
@media(max-width:640px){
 .running-score{gap:.7rem}
 .running-score #credit em{font-size:1.25rem}
 .running-score #credit small{font-size:.78rem}
}
.running-score b{font-size:2.57rem}
.running-score small{font-size:.88rem}
.vertical{top:calc(var(--top) + 3.95rem);left:3.4vw;font-size:.94rem;display:flex;align-items:center;gap:.54rem}
.vertical::before{content:"";height:.48rem;width:.48rem;border:solid currentColor;border-width:0 .14rem .14rem 0;transform:rotate(45deg) translateY(-.13rem)}
.vertical:empty{display:none}
.clock-stop{display:inline-flex;align-items:center;gap:.8rem;padding:.58rem 1.1rem;background:var(--signal);color:#06162f;text-shadow:none;border-radius:.25rem;line-height:1.18}
.clock-stop b{font-weight:600;font-variant-numeric:tabular-nums;padding-left:.8rem;border-left:1px solid #06162f59}
.next,.combo,.danger{left:50%;transform:translateX(-50%);text-align:center}
.next{top:var(--top);font-size:1.15rem;line-height:1.1;font-weight:750}
.next strong{font-size:1.3rem}
.next small{font-size:.74em;display:block;margin-top:.34rem}
.combo{top:58%;font-weight:840;font-size:1.92rem;letter-spacing:-.039em}
.combo small{display:block;font-size:max(11px,.51em);letter-spacing:0;font-weight:720}
.combo .meter{display:block;margin-top:.28rem;height:.26rem;width:6rem;border-radius:.2rem;
 box-shadow:0 .06rem .28rem #01163265;background:linear-gradient(90deg,var(--signal) var(--fill),#132a49ab var(--fill))}
.combo:has(.meter) small{font-size:max(12px,.58em)}
.combo span{position:relative;overflow:hidden}
.combo .pop-key,.combo .pop-now{font-size:max(13px,.58em)}
.combo .pop-key kbd{background:var(--signal)}
.combo span.pop-now{background:var(--signal);color:var(--ink)}
.combo span i,.danger i{position:absolute;left:0;width:var(--progress);bottom:0;height:.21rem;background:var(--signal)}
.combo span,.danger:not(:empty){background:#061831d9;color:var(--snow);padding:.39em .83em;border-radius:.26em;font-size:1.17rem;
 letter-spacing:0;font-weight:740;text-shadow:none;display:inline-block}
.air-menu .scroll{padding:.36rem}
.air-menu .drill.complete em .icon{color:var(--signal)}
.air-menu .choices{margin-top:1.1rem;gap:.23rem;padding:.3rem}
.air-menu .training-stat{color:var(--signal);margin-block:.41rem 1rem}
#ui[data-mode=clinic] :is(.running-score,.vertical){display:none}
#ui[data-mode=clinic] .next{padding:.65rem 1.23rem;border-radius:.42rem;background:#061831df;min-width:14rem}
.coach{padding-top:.65rem;font-size:.87rem;position:relative;font-weight:640}
.coach em{font-style:normal;color:var(--signal);font-weight:840}
.coach i{margin-top:.54rem;display:block;height:.24rem;background:linear-gradient(90deg,var(--signal) var(--fill),#ffffff35 var(--fill))}
.danger:not(:empty){bottom:15vh;background:#ffb435;color:var(--ink);overflow:hidden}
.danger i{height:.29rem;background:#ae2a0e}
.danger b{white-space:nowrap}
#ui[data-view="gate"] :is(.vertical,.speed,.running-score),#ui[data-mode="lesson"] :is(.vertical,.running-score){display:none}
.result-bg{inset:0;background:linear-gradient(109deg,#051831ef,#071d36da);backdrop-filter:blur(6px)}
.results{inset:0;max-width:64rem;margin:auto;display:flex;flex-direction:column;justify-content:center;gap:3.4vh;
 padding:4.2vh 3vw;pointer-events:auto}
.results header,.results footer{display:flex;align-items:center;gap:1rem}
.results header{justify-content:space-between;min-height:1.75rem}
.attempts{display:flex;gap:.35em}
.attempts button{padding:.23em 1em .32em;font-size:.95rem;font-weight:720;border-bottom:2px solid #ffffff2a}
.attempts button:hover,.attempts button.selected{background:#ffffff13;border-color:var(--signal);color:var(--signal)}
.results footer{flex-wrap:wrap}
.results footer .action{min-width:11.4em;font-size:1.16rem}
.results footer .plain{margin-left:auto}
.report{display:grid;grid-template-columns:1fr 1fr;gap:7%;overflow:auto;touch-action:pan-y;scrollbar-width:thin}
.report article{padding-bottom:.55rem}
.report article p{color:var(--muted);margin-top:1rem;font-size:.97rem}
.big-score{font-weight:880;font-style:italic;letter-spacing:-.08em;font-size:5.4rem;line-height:1.05}
.big-score .award{font-style:normal;letter-spacing:0;font-size:1.15rem}
.report h2{margin-block:.35rem 1rem}
.scores>button{display:grid;width:100%;grid-template-columns:1fr auto;gap:.34rem;margin-top:1.1rem;min-height:0}
.scores>button>span{text-align:left}
.scores>button .icon{width:.82em;margin-left:.42rem;color:var(--muted)}
.scores>button:is(:hover,.navfocus,:focus-visible){color:var(--signal);outline-offset:.03rem}
.scores small{color:var(--muted);opacity:.87}
.scores i{height:.24rem;background:linear-gradient(90deg,var(--signal) var(--fill),#cedfff30 var(--fill));grid-column:1/-1}
.standings table{width:100%;text-align:right;border-collapse:collapse;color:var(--muted)}
.standings th:first-child,.standings td:first-child{width:2.1em}
.standings th:nth-child(2){text-align:left;color:white}
.standings :is(th,td){padding:.38em .52em;border-bottom:1px solid #e2edff1c}
.standings thead th{font-size:.86em;font-weight:560}
.standings td.best{font-weight:730;color:white}
.standings h2 small{float:right;font-size:.79rem;color:var(--muted);line-height:1.92;font-weight:620;letter-spacing:0}
.entry{min-height:0;padding:.38em .52em;justify-content:end;width:100%;gap:.45rem}
.standings tr td:has(.entry){padding:0}
.entry .icon{width:.78em;height:.78em;opacity:.55}
.entry:is(:hover,.navfocus,:focus-visible){outline-offset:-2px;background:#d6fa4533;color:var(--signal)}
.entry:is(:hover,.navfocus,:focus-visible) .icon{opacity:1}
.player .entry:is(:hover,.navfocus,:focus-visible){background:#071731da}
.start-list{top:calc(var(--top) + 3.2rem);left:3.4vw;border-radius:.34rem;display:flex;gap:.8rem;
 align-items:center;background:#071731e0;padding:0 .85em 0 0;overflow:hidden;font-size:.97rem}
.start-list span{color:var(--muted);font-size:.9em}
.start-list b{color:var(--signal)}
.start-list i{background:var(--signal);color:var(--ink);font-weight:850;padding:.43em .7em}
.standings tr.player{background:var(--signal);color:var(--ink)}
.standings tr.player>*{color:var(--ink)}
.unlock{font-weight:750;color:var(--signal);min-height:1.6rem;font-size:.94rem}
.unlock:hover{text-decoration:underline}
.replay-top{left:3.4vw;justify-content:space-between}
.preview-readout{top:calc(var(--top) + 3.36rem);left:3.4vw;color:white;background:#061732e3;
  width:14rem;padding:.66rem .86rem;border-radius:.4rem;pointer-events:none;font-size:.9rem}
.preview-readout header{font-size:.91em;font-weight:720;color:var(--ice)}
.input-row{display:flex;align-items:center;gap:.74em;margin:.2em 0 .09em}
.input-row strong{font-size:1.55em;font-style:italic;min-width:4.02em}
.input-row small{font-size:.54em}
.input-row i{height:3px;position:relative;background:#b5cdec7a;flex:1}
.input-row i:before,.input-row i b{content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);height:.72em;width:2px;background:white}
.input-row i b{height:.74em;width:.74em;border-radius:100%;background:var(--signal);box-shadow:0 0 0 1px #223860}
.input-action{font-weight:720;color:var(--signal)}
.preview-readout .join{background:var(--signal);color:var(--ink);border:0;width:100%;margin-top:.55em;
 padding:.4em;min-height:2.35rem;font-size:1em;pointer-events:auto}
.preview-readout .join:hover{background:white}
@media(max-width:710px),(max-height:530px){
 .map-actions{gap:.4rem}
 .map-actions .plain{padding:0 .28rem;gap:.35rem}
 .preview-readout{font-size:.8rem;width:12rem;padding:.35rem .53rem}
}
@media(max-width:560px){
 #linecard .line-actions{gap:.42rem}
 .map-actions .plain{font-size:.85rem}
}
@media(max-width:390px){
 .map-actions .plain svg{display:none}
}
.rewind-data{left:8vw;bottom:calc(var(--foot) + 6rem);display:flex;gap:1rem;align-items:baseline;
 text-shadow:0 1px 4px #000c;font-weight:700;font-variant-numeric:tabular-nums}
.rewind-data strong{font-size:2rem}
.rewind .action{margin:.15rem .4rem;padding-inline:1rem}
#countIn{top:40%;left:50%;transform:translate(-50%,-50%);background:var(--signal);color:var(--ink);
 font-size:1.45rem;font-weight:780;white-space:nowrap;border-radius:.3rem;padding:.55rem 1rem;font-variant-numeric:tabular-nums}
@media (max-width:520px){
 .rewind-data{left:4vw;gap:.55rem;bottom:calc(var(--foot) + 8.2rem)}
 .rewind-data strong{font-size:1.3rem}
 .replay-bar.rewind{display:grid;grid-template-columns:auto 1fr auto;gap:0 .56rem}
 .rewind .action{font-size:1.06rem;padding-inline:.64rem;grid-column:1/-1;justify-content:center}
 .rewind input{width:100%}
 #ui[data-view=rewind] .race-label small{max-width:55vw}
 #countIn{font-size:1.09rem}
}
.replay-bar{left:8vw;right:8vw;bottom:var(--foot);display:flex;align-items:center;gap:.83rem;border-radius:.44rem;
 background:#071c35e8;padding:.52rem .92rem}
.home-caption .personal{display:flex;margin:.74rem 0 0 auto;color:var(--signal)}
.home-caption .personal:hover{color:var(--ink)}
.results footer .plain+.plain{margin-left:0}
.trails{--route:var(--signal)}
.trace-key{display:flex;justify-content:space-between;align-items:center;font-size:.94em}
.trace-key b{color:var(--signal)}
.trace-key>*::before{display:inline-block;content:"";width:1.7rem;border-top:.2em solid;
 margin-right:.5em;vertical-align:middle}
.trace-key span::before{border-top-style:dashed}
.rival-log{display:flex;gap:.55em 1.2em;flex-wrap:wrap;font-size:.89rem;margin:1rem 0;color:var(--muted)}
.rival-log b{margin-left:.38em;color:white}
.trails .feature:hover i,#traces .interactive:hover circle{fill:var(--signal);background:var(--signal);color:var(--ink)}
.trails .feature{padding-right:.52em}
.log{width:min(94vw,37rem)}
.log .scroll{padding-inline:.35rem}
.run-heading{color:var(--signal);font-weight:750}
.log .metrics{display:flex;gap:1.25rem;flex-wrap:wrap;margin-top:1rem}
.metrics small,.moment small,time{color:var(--muted)}
.metrics b{display:block;font-size:1.33em;letter-spacing:-.025em}
.log p{font-size:.95rem}
.log h2{padding:.66em 0}
.moment{display:flex;width:100%;text-align:left;padding:.58rem .47rem;border-top:1px solid #d3f1ff29}
.moment:hover,.moment.navfocus,.moment:focus-visible{background:#c7e3ff19;outline-offset:-2px}
.moment .icon{order:1;width:1em}
.moment span{display:flex;align-items:center;gap:1.2rem;flex:1}
.moment em{font-style:normal;margin-left:auto;white-space:nowrap}
.moment small{font-weight:500;display:block;margin-top:.22em}
.moment.highlight{color:var(--signal)}
.replay-top button:nth-child(2){margin-left:auto}
.scrub{flex:1;position:relative;min-width:0;display:flex}
.scrub i{position:absolute;bottom:-.19rem;width:2px;height:.3rem;background:#ffffff83}
.scrub .key{background:var(--signal);height:.48rem}
.replay-bar input{flex:1;min-width:0;accent-color:var(--signal);margin:0;height:2.65rem;touch-action:none}
#chapter-caption{display:flex;align-items:baseline;gap:.91rem;left:8vw;bottom:calc(var(--foot) + 4.3rem);
 font-weight:700;color:white;text-shadow:0 1px 3px #031630,0 2px .53rem #031333}
#chapter-caption b{font-size:1.65rem;letter-spacing:-.045em}
#chapter-caption small{font-size:1.07rem}
@media(max-width:650px){
 .replay-top .soft{padding:.56rem;font-size:.84rem}
 .replay-bar{left:3vw;right:3vw;gap:.46rem;padding-inline:.37rem}
 #chapter-caption{left:4vw;align-items:start;gap:.2rem;flex-direction:column}
 .log .metrics{display:grid;grid-template-columns:1fr 1fr;gap:.35rem}
 .moment span{gap:.64rem}
}
.replay-bar .tool{border:0;background:none}
.replay-bar .tool:hover{color:var(--signal)}
#rate{width:3rem}
.touch{inset:0}
.touch>*{position:absolute}
.touch :is(button,.pad){pointer-events:auto;touch-action:none;background:#061a37ad;border:1px solid #fff8;
 color:white;font-size:.9rem;font-weight:730;display:grid;place-items:center;box-shadow:0 2px 6px #041d3444}
.touch .pressed{background:#ff5926d9}
#ui[data-touch=true]{
 --stick:min(30vw,clamp(74px,21vh,8.6rem));--key:min(21vw,clamp(47px,12vh,6.75rem));
 --rise:max(6vh,env(safe-area-inset-bottom));--row:max(2.83rem,40px);
 --grab-base:max(3vh,env(safe-area-inset-bottom))
}
.touch .pad,.brake,.pop{width:var(--key);aspect-ratio:1;border-radius:50%;bottom:var(--rise)}
.touch .pad{width:var(--stick);background:#0c284568}
.pad i{position:absolute;width:47%;height:47%;border-radius:50%;background:#fff4;transform:var(--move)}
.pad.move{left:4vw}
.pad.rotate{right:4vw;bottom:calc(var(--rise) + 2vh + var(--key))}
.brake{right:calc(6vw + var(--key))}
.pop{right:4vw}
.touch-grabs{display:flex;gap:3px;bottom:var(--grab-base);height:var(--row);
 left:calc(6vw + var(--stick));right:calc(8vw + 2 * var(--key));justify-content:center}
.touch .touch-grabs button{padding:0;font-size:clamp(10px,1.52vw,.86rem);min-width:0;flex:1;max-width:5.8rem;
 border-radius:.31rem;letter-spacing:-.024em}
#ui[data-touch=true][data-view=run] .speed{bottom:calc(var(--rise) + 1vh + var(--stick))}
#ui[data-touch=true] .running-score{bottom:calc(var(--rise) + 3vh + var(--key) + var(--stick))}
@media(max-aspect-ratio:11/10),(max-width:540px) and (min-height:460px){
 #ui[data-touch=true]{--rise:calc(var(--grab-base) + var(--row) + 1.6vh);--grab-base:max(1.6vh,env(safe-area-inset-bottom))}
 .touch-grabs{left:3vw;right:3vw}
 .touch .touch-grabs button{font-size:clamp(10px,2.96vw,.91rem)}
}
@media(max-width:395px){.touch .touch-grabs button{letter-spacing:-.052em}}
#ui[data-touch="true"] :is(.speed strong,.running-score b){font-size:2.1rem}
:lang(zh-Hant) :is(.action,h1,h2,.feature b){letter-spacing:.02em}
@media(max-aspect-ratio:11/10){
 .wordmark{width:65vw}
 .title-fade{background:linear-gradient(90deg,#051833dd,#01172924),linear-gradient(0deg,#0517316b,transparent 36%)}
 .home-caption{bottom:3.7vh}
 #linecard{inset:auto 0 0 0;width:100%;height:45%;padding:.82rem 5vw;gap:.55rem}
 #linecard h1{display:none}
 #linecard header{position:fixed;top:var(--top);left:4vw;color:white;gap:1rem}
 #linecard header>b,.map-caption>b,.map-tip{display:none}
 #linecard header .back{background:#071b35d9;border-radius:.37rem;padding:0 .8rem}
 .line-tabs button{min-height:2.5rem}
 .map-caption{right:4vw}
 .map-optics{right:4vw;top:31%;gap:.2rem}
 .map-optics .tool{width:2.4rem;height:2.4rem}
 .scouting{padding-block:0}
 .line-actions{flex-direction:row;gap:1rem}
 .line-actions .action{min-height:2.8rem;width:auto;flex:1}
 .report{grid-template-columns:1fr;gap:2vh}
 .results{padding-inline:6vw;gap:2vh}
 .results footer{display:grid;grid-template-columns:1fr 1fr;gap:.35rem}
 .results footer :is(.action,.plain){font-size:.96rem;min-width:0;padding-inline:.62rem;justify-content:center;margin:0}
 .results footer .plain{margin:0}
 .results footer .plain:last-child{grid-column:span 2;min-height:2.1rem}
 .results footer button span{word-break:keep-all}
 .results footer .action{min-height:3rem}
}
@media(max-width:600px){
 .results header .attempts button{padding:.35em .55em}
 .results footer button{letter-spacing:-.03em}
 .results footer button .icon{width:1em}
 .line-actions .long{display:none}
 .line-actions .short{display:inline}
 .map-caption .soft{padding-inline:.68em}
 .map-caption{gap:.42rem}
 #linecard .line-actions button{font-size:.9em}
 .tools{gap:.33rem}
 .wordmark{width:86vw;margin-bottom:2rem}
 .title-menu{top:47%}
 .title-menu .action{font-size:1.27rem;min-height:3.45rem}
 .title-event{font-size:1.1rem}
 .race-label .badge{display:none}
 .race-label b{font-size:1.08rem}
 .race-tools .tool{width:2.75rem;height:2.75rem}
 .next{top:calc(var(--top) + 6rem);min-width:68vw}
 .combo{width:90vw;top:55%;font-size:1.48rem}
 .crash-card h1{font-size:2.3rem}
 .drawer{padding:1.2rem}
 .table-wrap{font-size:.89rem}
 .controls table{font-size:.82rem}
 .report article p{font-size:.86rem}
}
@media(max-width:480px){
 .map-caption .kit-link span{display:none}
 .map-caption .kit-link svg{display:block}
 .map-caption .kit-link{width:2.66rem;padding:0}
}
@media(max-width:392px){
 .map-caption #toFace span{display:none}
 .map-caption #toFace{width:2.66rem;padding:0}
}
@media(max-height:560px) and (min-aspect-ratio:11/10){
 .line-actions .long{display:none}
 .line-actions .short{display:inline}
 :root{--unit:12px;--top:3.5vh}
 .title-menu .action{min-height:2.8rem;font-size:1.2rem}
 .title-menu .help{margin-top:.3rem}
 .wordmark{width:min(43vw,72vh);margin:.61rem 0 1.1rem}
 .title-event{font-size:1rem}
 .choices{gap:.1rem}
 #linecard{gap:.45rem;padding:1.3vh 1.6rem;width:min(35vw,315px)}
 #linecard h1,.line-detail p,.map-tip{display:none}
 .line-tabs button{font-size:.92rem;min-height:2.7em}
 .feature{min-height:2.53rem}
 .line-actions .action{min-height:2.55rem}
 .map-caption b{display:none}
 .scouting p{display:none}
 .results{gap:2vh;padding:2vh 4vw}
 .big-score{font-size:3rem}
 .results footer .action{min-height:2.7rem}
 .results footer{gap:.4rem}
 .results footer .action{padding-inline:.62rem;min-width:9.4em;font-size:1.07rem}
 .scores>button{margin-top:.5rem}
 .standings :is(th,td){padding:.24em .4em}
 .entry{padding:.28em .4em}
 .standings h2 small{font-size:.74rem}
 .drawer{padding:1rem 1.5rem}
 .drawer header{margin-bottom:.4rem}
 .combo{top:53%}
 .next{font-size:1rem}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
#ui[data-view=run]:not([data-mode=lesson]) .combo:not(:empty){
  top:32%;left:3.4vw;transform:none;text-align:left;max-width:29vw;font-size:clamp(16px,2.15vw,32px)}
#ui[data-touch=true] .danger{bottom:auto;top:24%;font-size:1rem;max-width:78vw}
@media(max-width:650px){
 .danger:not(:empty){width:max-content;max-width:84vw;font-size:.95rem}
 #ui[data-touch=true] .danger{top:28%}
 #ui[data-view=run]:not([data-mode=lesson]) .combo:not(:empty){top:36%;font-size:1.1rem;max-width:39vw}
}
`;
