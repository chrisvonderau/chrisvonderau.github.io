// Persist physical key codes and standard button indices. Display text can
// change with the interface without changing the player's controls.
const keyboard = Object.freeze({
  left: 'KeyA', right: 'KeyD', tuck: 'KeyW', back: 'KeyX', brake: 'KeyS', jump: 'Space',
  spinLeft: 'KeyQ', spinRight: 'KeyE', front: 'KeyF', backflip: 'KeyB',
  mute: 'Digit1', safety: 'Digit2', tail: 'Digit3', japan: 'Digit4',
  shifty: 'Digit5', spread: 'Digit6', daffy: 'Digit7',
  camera: 'KeyC', guide: 'KeyG', pause: 'KeyP', retry: 'KeyR',
  restart: 'KeyT', sound: 'KeyM', help: 'KeyH', rewind: 'KeyY'
});
const pad = Object.freeze({
  tuck: 7, brake: 6, jump: 0, mute: 2, safety: 3, tail: 1, japan: 4,
  shifty: 5, spread: 12, daffy: 13, camera: 10, guide: 8, pause: 9
});
export const DEFAULT_BINDINGS = Object.freeze({keyboard, pad});
export const ACTIONS = Object.freeze(Object.keys(keyboard));

const extra = {
  left: ['ArrowLeft'], right: ['ArrowRight'], tuck: ['ArrowUp'],
  brake: ['ArrowDown', 'ShiftLeft', 'ShiftRight'], mute: ['KeyZ'], shifty: ['KeyV']
};
const padLabels = ['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','↑','↓','←','→'];
const labels = {
  Space: 'Space', ShiftLeft: 'L Shift', ShiftRight: 'R Shift',
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
  Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']',
  Backslash: '\\', IntlBackslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
  NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num ×',
  NumpadDivide: 'Num ÷', NumpadDecimal: 'Num .',
  Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn',
  Insert: 'Ins', Delete: 'Del', Backspace: '⌫'
};

// Reserve browser/system shortcuts and the fixed accept and cancel keys.
// The same allowlist applies to captured input and data from local storage.
export function codeLabel(code) {
  if (Number.isInteger(code)) return padLabels[code] || '';
  if (typeof code !== 'string') return '';
  if (Object.hasOwn(labels,code)) return labels[code];
  if (/^Key[A-Z]$/.test(code) || /^Digit[0-9]$/.test(code)) return code.slice(-1);
  if (/^Numpad[0-9]$/.test(code)) return 'Num ' + code.slice(-1);
  return '';
}

export function validBinding(device, action, value) {
  if (!Object.hasOwn(DEFAULT_BINDINGS,device) || !Object.hasOwn(DEFAULT_BINDINGS[device],action))
    return false;
  return (device === 'keyboard' ? typeof value === 'string' : Number.isInteger(value))
    && codeLabel(value) !== '';
}

function swap(map, action, value) {
  if (map[action] === value) return;
  const other = Object.keys(map).find(a => map[a] === value);
  if (other) map[other] = map[action];
  map[action] = value;
}

export function normalizeBindings(raw) {
  const result = {keyboard: {...keyboard}, pad: {...pad}};
  for (const device of ['keyboard','pad']) {
    const saved = raw?.[device];
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) continue;
    const taken = new Set();
    // Repair partial saves by swapping against defaults in a stable order.
    // Each device always has one distinct primary control per action.
    for (const action of Object.keys(result[device])) {
      if (!Object.hasOwn(saved,action)) continue;
      const value = saved[action];
      if (taken.has(value) || !validBinding(device,action,value)) continue;
      taken.add(value);
      swap(result[device],action,value);
    }
  }
  return result;
}

export function rebind(bindings, device, action, value) {
  const result = normalizeBindings(bindings);
  if (validBinding(device,action,value)) swap(result[device],action,value);
  return result;
}

export function bindingLabel(bindings, device, action) {
  const value = bindings?.[device]?.[action];
  if (validBinding(device,action,value)) return codeLabel(value);
  return codeLabel(DEFAULT_BINDINGS[device]?.[action]);
}

// Secondary controls are available until someone explicitly claims them.
// They return automatically when the primary is moved to another key.
export function aliases(bindings, action) {
  if (!Object.hasOwn(extra,action)) return [];
  const primary = bindings?.keyboard || keyboard;
  return extra[action].filter(code => !ACTIONS.some(a => primary[a] === code));
}
