// From Byrnes Pool Hall (Vonderau Games). Attaches to window.BPH.

// Byrnes Pool Hall — 8-ball rules (friendly bar flavor). Owner: PHYSICS agent.
(function () {
  'use strict';
  var BPH = (window.BPH = window.BPH || {});
  var SOL = [1, 2, 3, 4, 5, 6, 7], STR = [9, 10, 11, 12, 13, 14, 15];

  function groupOf(id) { return BPH.isSolid(id) ? 'solids' : BPH.isStripe(id) ? 'stripes' : null; }
  function groupIds(g) { return g === 'solids' ? SOL : g === 'stripes' ? STR : []; }
  function other(g) { return g === 'solids' ? 'stripes' : 'solids'; }

  function newGame(opts) {
    opts = opts || {};
    var breaker = opts.breaker === 1 ? 1 : 0;
    var o = {
      breaker: breaker,
      call8: opts.call8 !== false,
      openAfterBreak: opts.openAfterBreak !== false,
      foulPlacement: opts.foulPlacement === 'kitchen' ? 'kitchen' : 'anywhere'
    };
    return {
      opts: o, breaker: breaker, call8: o.call8,
      turn: breaker, isBreak: true, breakShot: true,
      open: true, groups: [null, null],
      ballInHand: true, kitchen: true,          // breaker shoots from behind the head string
      down: {},                                  // ids pocketed so far
      visit: { player: breaker, pocketed: [] },  // balls pocketed by the current shooter this turn
      shots: 0, over: false, winner: -1, last: null
    };
  }

  function onTable(state, balls, id) {
    if (balls && balls[id]) return !!balls[id].onTable;
    return !state.down[id];
  }

  function legalTargets(state, player, balls) {
    if (!state) return [];
  if(state.nine){for(let id=1;id<=9;id++)if(onTable(state,balls,id))return [id];return []}
    var p = player == null ? state.turn : player, out = [], i;
    var g = state.groups ? state.groups[p] : null;
    if (state.open || !g) {
      for (i = 1; i <= 15; i++) if (i !== 8 && onTable(state, balls, i)) out.push(i);
      if (!out.length && onTable(state, balls, 8)) out.push(8);
      return out;
    }
    var ids = groupIds(g);
    for (i = 0; i < ids.length; i++) if (onTable(state, balls, ids[i])) out.push(ids[i]);
    if (!out.length) out.push(8);
    return out;
  }

  function needsCall8(state, player, balls) {
    if (!state || state.over || state.isBreak) return false;
  if(state.nine)return false;
    if (!state.opts.call8) return false;
    var t = legalTargets(state, player, balls);
    return t.length === 1 && t[0] === 8;
  }

  function evaluate(state, shot) {
    var s = state;
    shot = shot || {};
    var p = (shot.shooter === 0 || shot.shooter === 1) ? shot.shooter : s.turn, o = 1 - p;
    var res = { foul: false, foulText: '', keepTurn: false, ballInHand: false, kitchen: false, groupSet: null,
      gameOver: false, winner: -1, winText: '', bonus: false, bonusText: '', events: [] };
    if (s.over) { res.gameOver = true; res.winner = s.winner; return res; }

    var raw = shot.pocketed || [];
    var pocketed = [], i;
    for (i = 0; i < raw.length; i++) if (raw[i] !== 0 && pocketed.indexOf(raw[i]) < 0 && !s.down[raw[i]]) pocketed.push(raw[i]);
    var cueIn = !!shot.cuePocketed || raw.indexOf(0) >= 0;
    var firstHit = shot.firstHit == null ? -1 : shot.firstHit;
    var pocketOf = shot.pocketOf || {};
    var isBreak = shot.isBreak != null ? !!shot.isBreak : !!s.isBreak;
    if (s.isBreak && !isBreak) isBreak = true;          // the first shot of a rack is always the break

    if(s.nine){
      const first=legalTargets(s,p,null)[0];
      const foul=cueIn?'Scratch':firstHit!==first?'Hit the '+first+' first':
         !pocketed.length&&(isBreak?Object.keys(shot.cushionsBefore||{}).filter(k=>+k>0).length<4:!shot.railAfterContact)?
           (isBreak?'Dry break needs four object balls to rails':'No rail after contact'):'';
      s.isBreak=s.breakShot=false;s.shots++;
      res.foul=!!foul;res.foulText=foul?foul+'. Ball in hand.':'';
      res.spotNine=!!foul&&pocketed.includes(9);
      for(const id of pocketed)if(id!==9||!foul)s.down[id]=true;
      if(!foul&&pocketed.includes(9)){
        res.gameOver=s.over=true;res.winner=s.winner=p;
        res.winText=isBreak?'Golden break!':first===9?'Clean finish on the 9.':'The 9 goes on a legal combination!';
      }
      res.keepTurn=!foul&&pocketed.length>0;
      s.turn=res.keepTurn?p:o;s.ballInHand=res.ballInHand=!!foul;s.kitchen=false;
      s.last=res;return res;
    }

    var targets = legalTargets(s, p, null);             // what was legal before this shot
    var onEight = !s.open && targets.length === 1 && targets[0] === 8;
    var eightIn = pocketed.indexOf(8) >= 0;

    for (i = 0; i < pocketed.length; i++) s.down[pocketed[i]] = true;
    if (s.visit.player !== p) s.visit = { player: p, pocketed: [] };
    for (i = 0; i < pocketed.length; i++) s.visit.pocketed.push(pocketed[i]);
    s.shots++;
    s.isBreak = false; s.breakShot = false;

    function win(w, text, tag) {
      res.gameOver = true; res.winner = w; res.winText = text; s.over = true; s.winner = w;
      res.events.push(tag || (w === p ? 'win' : 'loss8'));
      if (w === p && tag !== 'eightBreak') {
        // ran the table: all 7 of the winner's group and the 8 in this one visit
        var g = s.groups[w], ids = groupIds(g), all = !!g;
        for (var k = 0; k < ids.length; k++) if (s.visit.pocketed.indexOf(ids[k]) < 0) { all = false; break; }
        if (all) { res.bonus = true; res.bonusText = 'Ran the table!'; res.events.push('runout'); }
      }
    }
    function foul(text, tag) {
      res.foul = true; res.foulText = text; res.events.push('foul'); if (tag) res.events.push(tag);
    }

    if (isBreak) {
      res.events.push('break');
      if (eightIn) {
        if (cueIn) { res.events.push('scratch'); win(o, 'Scratched on the 8-ball break.', 'loss8'); }
        else { win(p, '8-ball on the break!', 'eightBreak'); res.bonus = true; res.bonusText = '8 on the break!'; res.events.push('eightBreak', 'win'); }
      } else if (cueIn) {
        foul('Scratch on the break. Ball in hand behind the line.', 'scratch');
        res.ballInHand = true; res.kitchen = true;
      } else if (pocketed.length) {
        // A ball that really fell on the break proves rack contact even if a clustered
        // break did not report a separate cue/object collision. A scratch still wins priority.
        res.keepTurn = true; res.events.push('pocket');
        if (!s.opts.openAfterBreak) assignGroup(groupOf(pocketed[0]));
      } else if (firstHit < 0) {
        foul('Missed the rack. Ball in hand behind the line.', 'miss');
        res.ballInHand = true; res.kitchen = true;
      } else res.events.push('miss');
    } else {
      // fouls
      if (cueIn) foul('Scratch! Ball in hand.', 'scratch');
      else if (firstHit < 0) foul('No ball hit. Ball in hand.', 'nohit');
      else if (targets.indexOf(firstHit) < 0) {
        foul(firstHit === 8 ? 'Hit the 8 first. Ball in hand.' : 'Wrong ball first. Ball in hand.', 'wrongball');
      } else if (!pocketed.length && !shot.railAfterContact) foul('No rail after contact. Ball in hand.', 'norail');

      if (eightIn) {
        if (!onEight) { res.events.push('early8'); win(o, 'Sank the 8 early.', 'loss8'); }
        else if (res.foul) win(o, cueIn ? 'Scratched on the 8.' : 'Fouled on the 8.', 'loss8');
        else if (s.opts.call8 && shot.calledPocket != null && shot.calledPocket >= 0 && pocketOf[8] != null && pocketOf[8] !== shot.calledPocket) {
          res.events.push('wrongPocket'); win(o, 'The 8 went in the wrong pocket.', 'loss8');
        } else win(p, 'Sank the 8.', 'win');
      } else if (res.foul) {
        res.ballInHand = true; res.kitchen = s.opts.foulPlacement === 'kitchen';
      } else {
        if (pocketed.length) res.events.push('pocket');
        if (s.open) {
          var first = -1;
          for (i = 0; i < pocketed.length; i++) if (pocketed[i] !== 8) { first = pocketed[i]; break; }
          if (first > 0) {
            // called-group rule of thumb: the first ball hit decides when it went in, else the first ball down
            var g0 = pocketed.indexOf(firstHit) >= 0 ? groupOf(firstHit) : groupOf(first);
            assignGroup(g0);
            res.keepTurn = true;
          }
        } else {
          var mine = s.groups[p];
          for (i = 0; i < pocketed.length; i++) if (groupOf(pocketed[i]) === mine) { res.keepTurn = true; break; }
        }
        if (!res.keepTurn) res.events.push('miss');
      }
    }

    function assignGroup(g) {
      if (!g) return;
      s.groups[p] = g; s.groups[o] = other(g); s.open = false;
      res.groupSet = { player: p, group: g }; res.events.push('groupSet');
    }

    if (!res.gameOver) {
      if (!res.keepTurn) { s.turn = o; s.visit = { player: o, pocketed: [] }; }
      else s.turn = p;
      s.ballInHand = res.ballInHand; s.kitchen = res.kitchen;
    } else { s.ballInHand = false; s.kitchen = false; }
    s.last = res;
    return res;
  }

  BPH.Rules = { newGame: newGame, evaluate: evaluate, legalTargets: legalTargets, needsCall8: needsCall8, groupOf: groupOf };
})();

;
