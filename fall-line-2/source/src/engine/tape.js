// Keep the best run independent of the frequently saved settings. A single
// storage write replaces it only after the entire replay has been packed.
import {STEP, GRABS} from './physics.js';
import {HALF_WIDTH} from './terrain.js';
import {lines} from './course.js';
import {begin, ride, result} from './competition.js';

export const TAPE_KEY = 'rimefall-best-run';
export const TAPE_VERSION = 1;
// Bump this separately when simulation, terrain or judging rules change.
const PHYSICS_REVISION = 8;
const MAX_TICKS = Math.round(300 / STEP);
// Conservative storage bound including the key, at two bytes per character.
const MAX_CHARS = 512 * 1024 - TAPE_KEY.length;
const MAX_BYTES = 3 * Math.floor((MAX_CHARS - 512) / 4);
const fields = ['steer','lean','brake','jump','spin','flip','grab'];
const absent = Symbol('absent');
const axis = [absent,undefined,0,-0,1,-1];
const common = [
  axis, axis, [absent,undefined,0,-0,1], [absent,undefined,false,true,0,1],
  axis, axis, [absent,undefined,'',...GRABS]
];

// A finite big-endian double in [-1,1] never starts with 0xc0 or above.
// Use these prefixes as one-byte codes for common values. All other analog
// samples keep their actual 64 bits, including the smallest stick changes.
const TAG = 0xc0;
function analog(field, value) {
  return field !== 3 && field !== 6 && Number.isFinite(value)
    && value >= (field === 2 ? 0 : -1) && value <= 1;
}

// Each record starts with seven changed-channel flags. The high bit adds
// a two-byte repetition count at the end of the record. An unchanged
// keyboard command held for five seconds therefore costs just a few bytes.
function pack(tape) {
  const bytes = new Uint8Array(MAX_BYTES), view = new DataView(bytes.buffer);
  const last = fields.map(() => absent);
  let offset = 0, marker = 0, first = 0;
  function repeat(until) {
    if (until - first <= 1) return;
    bytes[marker] |= 128;
    view.setUint16(offset,until - first);
    offset += 2;
  }
  for (let tick = 0; tick < tape.length; tick++) {
    const input = tape[tick];
    if (!input || typeof input !== 'object' || Array.isArray(input)
        || Object.keys(input).some(key => !fields.includes(key))) return null;
    let mask = 0;
    for (let i = 0; i < fields.length; i++) {
      const key = fields[i];
      const value = Object.hasOwn(input,key) ? input[key] : absent;
      if (!Object.is(value,last[i])) {
        mask |= 1 << i;
        last[i] = value;
      }
    }
    if (!mask && tick) continue;
    repeat(tick);
    first = tick;
    marker = offset;
    view.setUint8(offset++,mask);
    for (let i = 0; i < fields.length; i++) {
      if (!(mask & (1 << i))) continue;
      const value = last[i];
      const code = common[i].findIndex(v => Object.is(value,v));
      if (code >= 0) view.setUint8(offset++,TAG + code);
      else if (analog(i,value)) {
        view.setFloat64(offset,value);
        offset += 8;
      } else return null;
    }
  }
  repeat(tape.length);
  let binary = '';
  for (let i = 0; i < offset; i += 16384)
    binary += String.fromCharCode(...bytes.subarray(i,Math.min(i + 16384,offset)));
  return btoa(binary);
}

function simulate(header,data) {
  const binary = atob(data);
  const view = new DataView(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) view.setUint8(i,binary.charCodeAt(i));
  const run = begin(header.start,true,header.board), input = {};
  let offset = 0;
  while (offset < view.byteLength) {
    const mask = view.getUint8(offset++);
    if (!(mask & 127) && run.tape.length) return null;
    for (let i = 0; i < fields.length; i++) {
      if (!(mask & (1 << i))) continue;
      const code = view.getUint8(offset);
      let value;
      if (code >= TAG) {
        if (code - TAG >= common[i].length) return null;
        value = common[i][code - TAG];
        offset++;
      } else {
        value = view.getFloat64(offset);
        offset += 8;
        if (!analog(i,value)) return null;
      }
      if (value === absent) delete input[fields[i]];
      else input[fields[i]] = value;
    }
    let count = 1;
    if (mask & 128) {
      count = view.getUint16(offset);
      offset += 2;
      if (count < 2) return null;
    }
    if (count > header.ticks - run.tape.length) return null;
    // ride records a fresh input for every tick, including the coast after
    // the finish. The normal replay can then pause, seek or change speed.
    for (let i = 0; i < count; i++) ride(run,input);
  }
  return run.tape.length === header.ticks ? run : null;
}

// Detect accidental edits to the stored bytes separately from replay drift.
// The second check covers the judged run and physical state at the end.
function hash(text, value = 2166136261) {
  for (let i = 0; i < text.length; i++)
    value = Math.imul(value ^ text.charCodeAt(i),16777619);
  return value >>> 0;
}
const checksum = (header,data) => hash(data,hash(JSON.stringify(header)));
function signature({judge,s}) {
  return hash(JSON.stringify([judge,s.t,s.x,s.d,s.y,s.vx,s.vd,s.vy,s.heading,
    s.pitch,s.speed,s.switch,s.crashed,s.slab,s.sluff]));
}

function validHeader(h) {
  if (!h || h.version !== TAPE_VERSION || h.physics !== PHYSICS_REVISION || h.step !== STEP)
    return false;
  if (!Array.isArray(h.start) || h.start.length !== 4 || !h.start.every(Number.isFinite))
    return false;
  const [x,d,speed,heading] = h.start;
  const ticks = Math.round(h.time / STEP);
  return Math.abs(x) <= HALF_WIDTH && d === 0 && speed >= 0 && speed <= 36
    && Number.isInteger(h.kit) && h.kit >= 0 && h.kit <= 3
    && typeof h.board === 'boolean'
    && Math.abs(heading) <= Math.PI / 2 && ['day','dawn','storm'].includes(h.weather)
    && Number.isInteger(h.ticks) && h.ticks > 0 && h.ticks <= MAX_TICKS
    && Number.isFinite(h.time) && ticks > 0 && ticks <= h.ticks && Math.abs(ticks * STEP - h.time) < 1e-6
    && Number.isInteger(h.route) && h.route >= -1 && h.route < lines.length
    && Number.isFinite(h.score) && h.score > 0 && h.score <= 100
    && Number.isInteger(h.signature) && h.signature >= 0 && h.signature <= 0xffffffff;
}

function read(storage) {
  try {
    const text = storage.getItem(TAPE_KEY);
    if (typeof text !== 'string' || text.length > MAX_CHARS) return null;
    const {header,data,check} = JSON.parse(text);
    if (!validHeader(header) || typeof data !== 'string' || !data.length
        || data.length % 4 || data.length > 4 * MAX_BYTES / 3
        || !/^[A-Za-z0-9+/]+={0,2}$/.test(data) || checksum(header,data) !== check) return null;
    return {header,data};
  } catch { return null; }
}

// For menus, check the envelope without paying for a full physics run.
export function tapeInfo(storage) {
  const saved = read(storage);
  if (!saved) return null;
  const {score,route,weather,time,ticks,version} = saved.header;
  return {score,route,weather,time,ticks,version};
}

export function saveTape(storage,run,weather,kit=0) {
  try {
    if (!Array.isArray(run.tape) || !run.tape.length || run.tape.length > MAX_TICKS
        || Math.round(run.s.t / STEP) !== run.tape.length) return false;
    const r = result(run);
    if (r.dnf || r.section) return false;
    const header = {
      version:TAPE_VERSION, physics:PHYSICS_REVISION, step:STEP, start:run.start,
      ticks:run.tape.length, weather, kit, board:!!run.s.board, score:r.score.total, route:r.route, time:r.time,
      signature:signature(run)
    };
    if (!validHeader(header)) return false;
    const data = pack(run.tape);
    if (!data) return false;
    const text = JSON.stringify({header,data,check:checksum(header,data)});
    if (text.length > MAX_CHARS) return false;
    storage.setItem(TAPE_KEY,text);
    return true;
  } catch { return false; } // Includes a full buffer, storage denial or quota.
}

export function loadTape(storage) {
  const saved = read(storage);
  if (!saved) return null;
  try {
    const {header,data} = saved;
    const run = simulate(header,data);
    if (!run || signature(run) !== header.signature) return null;
    const r = result(run);
    if (r.dnf || r.section || r.time !== header.time || r.score.total !== header.score
        || r.route !== header.route) return null;
    return {run,weather:header.weather,kit:header.kit,result:r,record:true,unlocks:[],imprints:null};
  } catch { return null; } // Truncated bytes or a stale record cannot start playback.
}
