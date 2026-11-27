// Gobble Getaway — staged scenes for the entry's screenshots.
// One job: play the real rules forward from a fresh world so each screenshot
// is what a short game really looks like. Same seed, same frame, every time.

import { GROUND_Y, TURKEY, VIEW } from './config.js';
import { EVENT_OVER, KIND_KNIFE, KIND_OBSTACLE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;
const STEP = 1 / 60;

// The play pilot looks well ahead and keeps its lives; the end pilot reacts
// late, as a hurried player does, so it is caught once the knives speed up.
const HORIZON_PLAY = 0.9;
const HORIZON_END = 0.22;

/** The nearest threat ahead of the turkey, or null when the road is clear. */
function threatAhead(state, aheadPx) {
  const turkey = state.turkey;
  let nearest = null;
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.kind !== KIND_OBSTACLE) continue;
    // An obstacle counts until its far edge has passed the turkey: a wide
    // one still overlaps the turkey after its front edge goes by.
    if (item.x + item.width < turkey.x || item.x > turkey.x + aheadPx) continue;
    if (nearest === null || item.x < nearest.x) nearest = item;
  }
  return nearest;
}

/** A knife about to land on the turkey's lane, or null. */
function knifeAbove(state) {
  const turkey = state.turkey;
  for (const item of state.items) {
    if (!item.active || item.kind !== KIND_KNIFE) continue;
    if (item.y < 0 || item.y > GROUND_Y - 200) continue;
    if (Math.abs(item.x - turkey.x) < 110) return item;
  }
  return null;
}

/** The lowest corn ahead of the turkey, or null when there is none to chase. */
function lowestCorn(state) {
  let corn = null;
  for (const item of state.items) {
    if (!item.active || item.kind !== 'corn') continue;
    if (item.x < state.turkey.x + 20) continue;
    if (corn === null || item.y > corn.y) corn = item;
  }
  return corn;
}

/**
 * One step of autopilot: jump what must be jumped, duck under the line,
 * sidestep a falling knife, drift toward corn. Returns an input-like object.
 * The jump is timed from the scroll speed: the turkey must still be airborne
 * when it crosses the obstacle's far edge, so it jumps when the gap is under
 * one jump's travel minus the obstacle's width.
 */
export function autopilot(state, horizon, speed) {
  const turkey = state.turkey;
  const runSpeed = speed || 280;
  const aheadPx = 150 + horizon * 160;
  const threat = threatAhead(state, aheadPx);
  const knife = knifeAbove(state);
  const corn = lowestCorn(state);
  const input = {
    left: false,
    right: false,
    jumpPressed: false,
    duck: false,
    dashPressed: false,
    jump: false,
    dash: false,
    anyPressed: false,
  };
  if (knife) {
    // Step aside from the knife's shadow.
    if (knife.x + 7 < turkey.x + TURKEY.width / 2) input.right = true;
    else input.left = true;
    return input;
  }
  if (threat) {
    const gap = threat.x - (turkey.x + TURKEY.width);
    if (threat.type === 'line') {
      // Duck under it on the ground; airborne, the jump already clears it.
      if (turkey.onGround && gap < 160) input.duck = true;
      return input;
    }
    // Jump late enough that the turkey is still high when the obstacle's far
    // edge passes under it: the overlap must end while the jump is above the
    // obstacle's top, so the gap must be under most of one jump's travel
    // minus the obstacle's width and the turkey's own width.
    const jumpAt = 0.85 * runSpeed - threat.width - (TURKEY.width - 8);
    if (turkey.onGround && gap < jumpAt && gap > -threat.width) input.jumpPressed = true;
    return input;
  }
  if (corn) {
    const centre = turkey.x + TURKEY.width / 2;
    if (corn.x + 13 > centre + 14) input.right = true;
    else if (corn.x + 13 < centre - 14) input.left = true;
    return input;
  }
  // No corn ahead: hold a lane where the farmer stays in frame behind.
  if (turkey.x < 320) input.right = true;
  else if (turkey.x > 360) input.left = true;
  return input;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * start: a few seconds in, title up. play: mid-run, lives intact.
 * end: a careless run, caught — the CAUGHT screen.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      world.step(STEP, autopilot(world.state, HORIZON_PLAY, world.speed()), null);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  for (let i = 0; i < limit / STEP; i += 1) {
    if (world.step(STEP, autopilot(world.state, horizon, world.speed()), null) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0 || world.state.farmerGap <= 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}

export function shotNames() {
  return ['start', 'play', 'end'];
}
