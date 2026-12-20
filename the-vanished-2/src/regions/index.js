// Region table. One entry per region id → lazy import of its module.
// To ship a region, replace the body of src/regions/<id>.js (keep the default export shape, see ENGINE.md).
export const REGION_MODULES = {
  rome:      () => import('./rome.js'),
  flight19:  () => import('./flight19.js'),
  roanoke:   () => import('./roanoke.js'),
  wreck:     () => import('./wreck.js'),
  _template: () => import('./_template.js'),   // "The Shallows" practice run — the worked example
};
