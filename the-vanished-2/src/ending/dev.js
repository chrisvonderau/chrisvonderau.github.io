// Ending viewer: boots the game straight into playEnding() with a chosen pair.
//   the-vanished/src/ending/dev.html?seats=earhart,biscuit&endat=shot
// It works on an in-memory copy of the save (nothing is written) unless `persist` is in the query string.
import { Game } from '../game/game.js';
import { LOST } from './script.js';

const q = new URLSearchParams(location.search);
const game = new Game(); game.start();
const pick = (s, dflt) => (s ? s.split(',').map((x) => x.trim()).filter((x) => LOST.includes(x)) : dflt);
const seats = pick(q.get('seats'), ['earhart', 'biscuit']).slice(0, 2);
const recruits = Array.from(new Set([...pick(q.get('recruits'), LOST), ...seats]));
const save = game.save, d = save.data;
if (!q.has('persist')) { save.commit = () => true; save.saveSettings = () => {}; }
d.parts = ['flux_coil', 'nav_gyro', 'coolant_heart', 'singularity_core']; d.recruits = recruits; d.flags = Object.assign({}, d.flags, { introDone: true, tutorialDone: true });

const go = document.getElementById('endgo');
document.getElementById('endgo-what').textContent = `Seats: ${seats.join(' + ') || 'nobody'} · left on the shore: ${recruits.filter((r) => !seats.includes(r)).join(', ') || 'nobody'} · from: ${q.get('endat') || 'the beginning'}`;
let started = false;
const start = () => { if (started) return; started = true; go.remove(); try { game.audio.unlock(); } catch (_) { /* ignore */ } game.launchEnding(seats.slice()); };
document.getElementById('endgo-btn').addEventListener('click', start);
window.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'Space') start(); });
if (q.has('auto')) start();
