// Camera rig. Modes:
//   follow — third-person orbit with collision; frames both players in co-op; over-the-shoulder when aiming
//   arena  — locked, elevated view of a fixed area (boss rooms, brawls)
//   chase  — rigidly-offset chase camera for vehicles
//   script — fully driven by cutscene calls (cut / moveTo / orbit)
import * as THREE from 'three';
import { clamp, damp, dampAngle, lerp } from './util.js';

const _t = new THREE.Vector3(), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _l = new THREE.Vector3();

export class CameraRig {
  constructor(game) {
    this.game = game;
    this.cam = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.15, 2000);
    this.mode = 'follow';
    this.yaw = 0; this.pitch = 0.32; this.dist = 6.2; this.baseDist = 6.2; this.fov = 55; this.baseFov = 55;
    this.aimDir = new THREE.Vector3(0, 0, -1); this.flatForward = new THREE.Vector3(0, 0, -1);
    this.look = new THREE.Vector3(); this._curDist = 6.2; this._idle = 0; this._shake = 0; this._shakeT = 0; this._shakeD = 1;
    this.arena = null; this.chase = null; this._orbit = null; this.autoFollow = true; this.height = 1.5;
    this._first = true;
  }
  get world() { return this.game.world; }

  /** Back to the default third-person camera. opts: {yaw, pitch, dist, snap} */
  follow(o = {}) { this.mode = 'follow'; this.arena = this.chase = this._orbit = null; if (o.yaw !== undefined) this.yaw = o.yaw; if (o.pitch !== undefined) this.pitch = o.pitch; this.baseDist = o.dist ?? 6.2; this.baseFov = o.fov ?? 55; if (o.snap) this._first = true; }
  /**
   * Locked arena camera. o: {center:{x,y,z}, radius=16 (distance back), height=11, yaw=0, fov=50, track=0.3 (how much it drifts with the players)}
   * Movement stays camera-relative, so controls feel identical.
   */
  setArena(o) { this.mode = 'arena'; this.arena = Object.assign({ radius: 16, height: 11, yaw: 0, fov: 50, track: 0.3 }, o); this.arena.center = new THREE.Vector3(o.center.x, o.center.y ?? 0, o.center.z); }
  /**
   * Chase camera for a vehicle. o: {object: Object3D, offset: Vector3 (local: +Z forward, +Y up; e.g. (0,3.2,-10)), look: Vector3 local (0,1,12), damping=5, fov=62, roll=0.5 (follow object's bank)}
   */
  setChase(o) { this.mode = 'chase'; this.chase = Object.assign({ offset: new THREE.Vector3(0, 3.2, -10), look: new THREE.Vector3(0, 1, 12), damping: 5, fov: 62, roll: 0.5 }, o); this._first = true; }
  /** Hard cut to a fixed shot. pos/look: {x,y,z}. Enters script mode. */
  cut(pos, look, fov = 50) { this.mode = 'script'; this._orbit = null; this.cam.position.set(pos.x, pos.y, pos.z); this.look.set(look.x, look.y, look.z); this.fov = fov; this.cam.fov = fov; this.cam.updateProjectionMatrix(); this.cam.up.set(0, 1, 0); this.cam.lookAt(this.look); this._syncYaw(); }
  /** Smoothly move to a shot over `time` seconds (game time). Returns a Promise. */
  moveTo(pos, look, time = 2, fov) {
    this.mode = 'script'; this._orbit = null;
    const p0 = this.cam.position.clone(), l0 = this.look.clone(), f0 = this.fov, p1 = new THREE.Vector3(pos.x, pos.y, pos.z), l1 = new THREE.Vector3(look.x, look.y, look.z), f1 = fov ?? this.fov;
    return this.world.tween(time, (k) => { this.cam.position.lerpVectors(p0, p1, k); this.look.lerpVectors(l0, l1, k); this.fov = lerp(f0, f1, k); });
  }
  /** Slow orbit around a point (title-card shots). o: {center, radius, height, speed (rad/s), startAngle, fov} */
  orbit(o) { this.mode = 'script'; this._orbit = Object.assign({ radius: 10, height: 4, speed: 0.1, angle: o.startAngle ?? 0, fov: 45 }, o); }
  shake(amount = 0.3, time = 0.3) { this._shake = Math.max(this._shake, amount); this._shakeT = this._shakeD = time; }
  /** Point the follow camera so it looks along a world direction (e.g. toward an objective). */
  faceDirection(x, z) { this.yaw = Math.atan2(-x, -z); }
  _syncYaw() { this.yaw = Math.atan2(this.cam.position.x - this.look.x, this.cam.position.z - this.look.z); }

  update(dt, rawDt) {
    const g = this.game, w = g.world, cam = this.cam; if (!w) return;
    const party = g.party, p1 = party && party.p1, humans = party ? party.humans() : [];
    if (this.mode === 'follow' && p1) {
      const pin = g.input.players[0];
      const aiming = pin.down('lt') && !p1.controlLocked && !p1.frozen && g.state === 'play';
      if (g.state === 'play' && !g.inputLocked) {
        const sens = g.input.sensitivity;
        if (pin.lookIsDelta) { this.yaw -= pin.look.x * sens; this.pitch -= pin.look.y * sens; }
        else { this.yaw -= pin.look.x * 2.6 * sens * rawDt * (aiming ? 0.55 : 1); this.pitch -= pin.look.y * 1.6 * sens * rawDt * (aiming ? 0.55 : 1); }
        if (Math.abs(pin.look.x) + Math.abs(pin.look.y) > 0.05) this._idle = 0; else this._idle += rawDt;
      }
      this.pitch = clamp(this.pitch, -0.3, 1.25);
      // gentle auto-follow behind the player when the right stick is left alone
      if (this.autoFollow && this._idle > 1.0 && p1.speedNow > 1.5 && !aiming) {
        const want = p1.yaw + Math.PI; let d = Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw));
        if (Math.abs(d) < 2.3) this.yaw += d * (1 - Math.exp(-0.9 * rawDt));
      }
      // target: P1, or the midpoint of the human players
      _t.copy(p1.pos); let sep = 0;
      if (humans.length > 1) { const p2 = humans[1]; _t.lerp(p2.pos, 0.5); sep = p1.pos.distanceTo(p2.pos); }
      _t.y += this.height;
      const wantDist = aiming && humans.length < 2 ? 3.3 : this.baseDist + sep * 0.62;
      this.dist = damp(this.dist, wantDist, 8, rawDt);
      this.fov = damp(this.fov, aiming && humans.length < 2 ? 46 : this.baseFov, 8, rawDt);
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      _d.set(Math.sin(this.yaw) * cp, sp, Math.cos(this.yaw) * cp);
      if (aiming && humans.length < 2) { _t.x += Math.cos(this.yaw) * 0.65; _t.z += -Math.sin(this.yaw) * 0.65; }
      _p.copy(_t).addScaledVector(_d, this.dist);
      let k = w.segmentClear(_t, _p, true);
      const cd = Math.max(0.9, this.dist * k - 0.25);
      this._curDist = cd < this._curDist ? cd : damp(this._curDist, cd, 5, rawDt);
      _p.copy(_t).addScaledVector(_d, this._curDist);
      const gy = w.heightAt(_p.x, _p.z) + 0.35; if (_p.y < gy) _p.y = gy;
      if (this._first) { cam.position.copy(_p); this.look.copy(_t); this._first = false; }
      else { cam.position.lerp(_p, 1 - Math.exp(-18 * rawDt)); this.look.lerp(_t, 1 - Math.exp(-18 * rawDt)); }
      cam.up.set(0, 1, 0);
    } else if (this.mode === 'arena' && this.arena) {
      const a = this.arena; _t.copy(a.center);
      if (humans.length) { _l.set(0, 0, 0); for (const h of humans) _l.add(h.pos); _l.multiplyScalar(1 / humans.length); _t.lerp(_l, a.track); }
      _p.set(_t.x + Math.sin(a.yaw) * a.radius, a.center.y + a.height, _t.z + Math.cos(a.yaw) * a.radius);
      _t.y += 1;
      if (this._first) { cam.position.copy(_p); this.look.copy(_t); this._first = false; }
      cam.position.lerp(_p, 1 - Math.exp(-4 * rawDt)); this.look.lerp(_t, 1 - Math.exp(-4 * rawDt));
      this.fov = damp(this.fov, a.fov, 4, rawDt); this.yaw = a.yaw; cam.up.set(0, 1, 0);
    } else if (this.mode === 'chase' && this.chase && this.chase.object) {
      const c = this.chase, o = c.object; o.updateMatrixWorld();
      _p.copy(c.offset).applyMatrix4(o.matrixWorld); _t.copy(c.look).applyMatrix4(o.matrixWorld);
      const kk = this._first ? 1 : 1 - Math.exp(-c.damping * rawDt); this._first = false;
      cam.position.lerp(_p, kk); this.look.lerp(_t, Math.min(1, kk * 1.6));
      const gy = w.heightAt(cam.position.x, cam.position.z) + 0.6; if (cam.position.y < gy) cam.position.y = gy;
      _d.set(0, 1, 0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())); cam.up.lerp(_l.set(0, 1, 0).lerp(_d, c.roll), kk).normalize();
      this.fov = damp(this.fov, c.fov, 4, rawDt); this._syncYaw();
    } else if (this.mode === 'script') {
      if (this._orbit) { const o = this._orbit; o.angle += o.speed * dt; cam.position.set(o.center.x + Math.sin(o.angle) * o.radius, (o.center.y || 0) + o.height, o.center.z + Math.cos(o.angle) * o.radius); this.look.set(o.center.x, (o.center.y || 0) + (o.lookHeight ?? 1.2), o.center.z); this.fov = o.fov; }
      cam.up.set(0, 1, 0); this._syncYaw();
    }
    cam.lookAt(this.look);
    if (this._shakeT > 0) {
      this._shakeT -= rawDt; const s = this._shake * (this._shakeT / this._shakeD);
      cam.position.x += (Math.random() - 0.5) * s; cam.position.y += (Math.random() - 0.5) * s; cam.position.z += (Math.random() - 0.5) * s;
      if (this._shakeT <= 0) this._shake = 0;
    }
    if (Math.abs(cam.fov - this.fov) > 0.01) { cam.fov = this.fov; cam.updateProjectionMatrix(); }
    // aim vectors for the player controller
    cam.getWorldDirection(_d); this.flatForward.set(_d.x, 0, _d.z).normalize();
    if (p1) { _p.copy(cam.position).addScaledVector(_d, 60); this.aimDir.set(_p.x - p1.pos.x, _p.y - (p1.pos.y + 1.3), _p.z - p1.pos.z).normalize(); }
    w.focus.copy(this.mode === 'follow' && p1 ? p1.pos : this.look);
    _l.set(1, 0, 0).applyQuaternion(cam.quaternion);
    g.audio.setListener(p1 && this.mode !== 'script' ? p1.pos : cam.position, _l);
  }
}
