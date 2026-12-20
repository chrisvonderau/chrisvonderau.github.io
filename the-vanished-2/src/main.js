// Entry point. Dev/test URL switches:  ?q=low|medium|high  ?fast (short waits)  ?scene=hub|<regionId>  ?skipintro
import { Game } from './game/game.js';

const game = new Game();
game.start();

(async () => {
  const q = game.debug, scene = q.get('scene');
  try {
    if (scene) {
      if (!game.save.exists) game.save.newGame(game.save.settings.difficulty);
      if (q.has('skipintro')) { game.save.data.flags.introDone = true; game.save.data.flags.tutorialDone = true; game.save.addRecruit('earhart'); }
      if (scene === 'hub') await game.goHub({}); else await game.startRegion(scene);
    } else await game.goTitle();
  } catch (e) { console.error('[boot]', e); }
})();
