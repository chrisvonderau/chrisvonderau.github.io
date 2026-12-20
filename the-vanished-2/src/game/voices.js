// "Voices (experimental)" — OFF by default (Settings). The owner dislikes robotic text-to-speech, so nothing here plays
// unless he switches it on to hear what the samples sound like. When on: the three narrator clips play with the matching
// paragraphs of the opening crawl, and each character's ONE sample line is spoken where that exact line occurs.
// Captions are never touched: every line is still shown and typed out. Nothing else in the game is voiced.
// Samples: assets/audio/voice_samples (Kokoro-82M, Apache-2.0; see assets/CREDITS.md and assets/REAL-ASSETS.md §4).
const V = 'assets/audio/voice_samples/';
const norm = (s) => String(s || '').replace(/<[^>]+>/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
/** who → the start of the one line that has a recording (matched on letters and digits only, so *emphasis* and punctuation do not matter). */
export const VOICE_LINES = {
  earhart: ['earhart', 'Everything the dark ever swallowed ends up on this shore'],
  vonderau: ['vonderau', 'Understood. Nobody gets on that ship who has not chosen to'],
  slim: ['slim', 'And that, folks, is a textbook landing'],
  dottie: ['dottie', 'Nobody talk to Marguerite for a minute. She has had a day'],
  doc: ['doc', 'Nobody breathe! I have not tested the air'],
  tally: ['tally', 'Good morning. You have been unconscious for either nine minutes or four hundred years'],
};
export const NARRATOR = ['narrator_crawl_1', 'narrator_crawl_2', 'narrator_crawl_3'];

export class Voices {
  constructor(game) { this.game = game; this._h = null; for (const k in VOICE_LINES) VOICE_LINES[k][2] = norm(VOICE_LINES[k][1]); }
  get on() { return !!(this.game.save && this.game.save.settings && this.game.save.settings.voices); }
  _file(name) { const f = V + name + '.m4a'; return this.game.assets.has(f) ? f : null; }
  _play(name, volume = 1) { this.stop(); const f = this._file(name); if (!f) return false; this._h = this.game.audio.play(f, { volume, bus: 'sfx' }); return true; }
  /** Warm the decoder so a clip starts on time (called when the setting is switched on and before the crawl). */
  preload(names) { if (!this.on) return; for (const n of names || [...NARRATOR, ...Object.values(VOICE_LINES).map((v) => v[0])]) { const f = this._file(n); if (f && this.game.audio.load) { try { this.game.audio.load(f); } catch (_) { /* optional */ } } } }
  /** A dialogue line is being shown. Returns true if its recording started. */
  line(who, text) { this.stop(); if (!this.on || !who) return false; const v = VOICE_LINES[who]; return !!v && norm(text).startsWith(v[2]) && this._play(v[0]); }
  /** Paragraph i (0-based) of the opening crawl appeared. */
  crawl(i) { return this.on && NARRATOR[i] ? this._play(NARRATOR[i]) : false; }
  stop() { if (this._h) { try { this._h.stop(0.12); } catch (_) { /* ignore */ } this._h = null; } }
}
