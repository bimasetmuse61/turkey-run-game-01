// Gobble Getaway — the world: physics, spawning, the farmer, scoring.
// One job: the rules of the escape. It draws nothing and hears nothing;
// main.js reads state and render.js draws it.

import {
  CORN,
  FARMER,
  FEATHER,
  GAME,
  GOAL_METRES,
  GROUND_Y,
  KNIFE,
  OBSTACLES,
  PIXELS_PER_METRE,
  TURKEY,
  VIEW,
  stageFor,
} from './config.js';
import { mulberry32, pick, range } from './random.js';

export const EVENT_OVER = 1;
export const EVENT_HIT = 2;
export const EVENT_PICKUP = 4;

export const KIND_OBSTACLE = 'obstacle';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';

const OBSTACLES_BY_STAGE = [
  ['fence', 'hay', 'pumpkin', 'line'],
  ['fence', 'hay', 'crate', 'pitchfork', 'line'],
  ['crate', 'pitchfork', 'oven', 'pot', 'line'],
];

export function createWorld(seed) {
  const random = mulberry32(seed || 1);
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      turkey: {
        x: TURKEY.startX,
        y: GROUND_Y - TURKEY.height,
        vy: 0,
        onGround: true,
        ducking: false,
        dashTime: 0,
        dashCooldown: 0,
        invulnerable: 0,
        legPhase: 0,
      },
      farmerGap: FARMER.startGap,
      lastHitAt: -99,
      lives: GAME.startLives,
      corn: 0,
      dodged: 0,
      distancePx: 0,
      metres: 0,
      stageIndex: 0,
      items: [],
      spawnTimer: 0.9,
      knifeTimer: 2.4,
      featherTimer: 24,
      over: false,
      won: false,
      score: 0,
      shake: 0,
    };
  }

  function reset() {
    const fresh = freshState();
    for (const key of Object.keys(fresh)) state[key] = fresh[key];
  }

  function speed() {
    const stage = stageFor(state.metres);
    const dash = state.turkey.dashTime > 0 ? TURKEY.dashMultiplier : 1;
    return (GAME.baseSpeed + stage.speedBonus + state.metres * 0.05) * dash;
  }

  function spawnObstacle() {
    const stage = stageFor(state.metres);
    const type = pick(random, OBSTACLES_BY_STAGE[stage.index]);
    const spec = OBSTACLES[type];
    const height = type === 'line' ? spec.height : spec.height;
    const y = type === 'line' ? GROUND_Y - 44 : GROUND_Y - spec.height;
    state.items.push({
      kind: KIND_OBSTACLE,
      type,
      x: VIEW.width + 60,
      y,
      width: spec.width,
      height,
      active: true,
      passed: false,
    });
  }

  function spawnCornArc() {
    const baseX = VIEW.width + 60;
    const count = 3 + Math.floor(random() * 3);
    for (let i = 0; i < count; i += 1) {
      state.items.push({
        kind: KIND_CORN,
        type: 'corn',
        x: baseX + i * 34,
        y: GROUND_Y - 96 - Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 46,
        width: CORN.width,
        height: CORN.height,
        active: true,
        passed: false,
      });
    }
  }

  function spawnKnife() {
    // Knives always start ahead of the turkey, never right on top of it:
    // the shadow on the ground is the warning, and the turkey gets time.
    state.items.push({
      kind: KIND_KNIFE,
      type: 'knife',
      x: state.turkey.x + range(random, 60, 300),
      y: -KNIFE.height,
      width: KNIFE.width,
      height: KNIFE.height,
      fall: KNIFE.fallSpeed * range(random, 0.9, 1.15),
      active: true,
      passed: false,
    });
  }

  function spawnFeather() {
    state.items.push({
      kind: KIND_FEATHER,
      type: 'feather',
      x: VIEW.width + 60,
      y: GROUND_Y - 150,
      width: FEATHER.width,
      height: FEATHER.height,
      active: true,
      passed: false,
    });
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function turkeyBox() {
    const turkey = state.turkey;
    const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    // turkey.y already sits on the ground for the current height, so the box
    // is simply the turkey's own rectangle, slightly narrowed.
    return { x: turkey.x + 4, y: turkey.y, width: TURKEY.width - 8, height };
  }

  function hitObstacle(item, sound) {
    if (state.turkey.invulnerable > 0) return 0;
    state.lives -= 1;
    state.farmerGap -= FARMER.hitPenalty;
    state.lastHitAt = state.time;
    state.turkey.invulnerable = GAME.invulnerableSeconds;
    state.shake = 0.35;
    item.active = false;
    if (sound) sound.hit();
    if (state.lives <= 0 || state.farmerGap <= 0) {
      state.over = true;
      state.won = false;
      if (sound) sound.caught();
      return EVENT_OVER | EVENT_HIT;
    }
    return EVENT_HIT;
  }

  function step(dt, input, sound) {
    if (state.over) return EVENT_OVER;
    state.time += dt;
    const turkey = state.turkey;
    const stage = stageFor(state.metres);
    state.stageIndex = stage.index;

    // Dash: a short burst of speed, then a cooldown.
    if (input.dashPressed && turkey.dashCooldown <= 0 && turkey.onGround) {
      turkey.dashTime = TURKEY.dashSeconds;
      turkey.dashCooldown = TURKEY.dashCooldownSeconds;
      if (sound) sound.dash();
    }
    turkey.dashTime = Math.max(0, turkey.dashTime - dt);
    turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);

    // Sidestep: the turkey can run left and right inside its lane.
    if (input.left) turkey.x -= TURKEY.moveSpeed * dt;
    if (input.right) turkey.x += TURKEY.moveSpeed * dt;
    turkey.x = Math.max(TURKEY.minX, Math.min(TURKEY.maxX, turkey.x));

    // Jump, and duck (ducking only counts on the ground).
    if (input.jumpPressed && turkey.onGround) {
      turkey.vy = -TURKEY.jumpSpeed;
      turkey.onGround = false;
      turkey.ducking = false;
      if (sound) sound.jump();
    }
    turkey.ducking = Boolean(input.duck && turkey.onGround);

    // Gravity and landing.
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    if (turkey.y >= GROUND_Y - height) {
      turkey.y = GROUND_Y - height;
      turkey.vy = 0;
      turkey.onGround = true;
    }
    turkey.legPhase += dt * (turkey.onGround ? speed() / 28 : 0);
    turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
    state.shake = Math.max(0, state.shake - dt);

    // The world scrolls under the turkey; distance is the score's backbone.
    const runSpeed = speed();
    state.distancePx += runSpeed * dt;
    state.metres = state.distancePx / PIXELS_PER_METRE;
    state.score = Math.floor(state.metres) + state.corn * GAME.cornScore + state.dodged * 5;

    // The farmer gains whenever the turkey is not being hit: the gap recovers.
    if (state.time - state.lastHitAt > FARMER.recoverDelaySeconds) {
      state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.recoverPerSecond * dt);
    }

    // Spawning: obstacles, corn arcs, falling knives, the rare feather.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      if (random() < 0.62) spawnObstacle();
      else spawnCornArc();
      state.spawnTimer = stage.spawnEverySeconds * range(random, 0.8, 1.25);
    }
    state.knifeTimer -= dt;
    if (state.knifeTimer <= 0 && stage.index >= 1) {
      spawnKnife();
      state.knifeTimer = (stage.index === 2 ? 1.5 : 2.3) * range(random, 0.85, 1.2);
    }
    state.featherTimer -= dt;
    if (state.featherTimer <= 0) {
      spawnFeather();
      state.featherTimer = 24 + random() * 10;
    }

    // Move everything left with the world; knives also fall.
    let events = 0;
    const box = turkeyBox();
    for (const item of state.items) {
      if (!item.active) continue;
      item.x -= runSpeed * dt;
      if (item.kind === KIND_KNIFE) item.y += item.fall * dt;
      if (item.x + item.width < -80 || item.y > VIEW.height + 80) {
        item.active = false;
        continue;
      }
      if (item.kind === KIND_OBSTACLE && !item.passed && item.x + item.width < turkey.x) {
        item.passed = true;
        state.dodged += 1;
      }
      if (item.kind === KIND_CORN && overlaps(box, item)) {
        item.active = false;
        state.corn += 1;
        events |= EVENT_PICKUP;
        if (sound) sound.corn();
      }
      if (item.kind === KIND_FEATHER && overlaps(box, item)) {
        item.active = false;
        state.lives = Math.min(3, state.lives + 1);
        events |= EVENT_PICKUP;
        if (sound) sound.feather();
      }
      if ((item.kind === KIND_OBSTACLE || item.kind === KIND_KNIFE) && overlaps(box, item)) {
        events |= hitObstacle(item, sound);
        if (state.over) return events | EVENT_OVER;
      }
    }
    state.items = state.items.filter((item) => item.active);

    // The farm gate: reach it and the turkey is free.
    if (state.metres >= GOAL_METRES) {
      state.over = true;
      state.won = true;
      state.score += GAME.stageBonus;
      if (sound) sound.escaped();
      return events | EVENT_OVER;
    }
    return events;
  }

  return { state, reset, step, speed, stageFor: () => stageFor(state.metres) };
}
