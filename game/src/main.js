// Gobble Getaway — the loop: screens, timing, and the staged screenshot mode.
// One job: own the animation frame, hand state to the world and the renderer,
// and turn a ?shot= query into one frozen, deterministic frame.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createSound } from './audio.js';
import { createWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, draw } from './render.js';
import { autopilot, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const input = createInput();
const sound = createSound();
const world = createWorld(seed);
const { state } = world;

let screen = SCREEN_TITLE;
let lastTime = performance.now();
let best = 0;

// Any script error is stamped on the title, so a headless run can see it.
window.addEventListener('error', (event) => {
  document.title = `ERR: ${event.message}`;
});

function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function restart() {
  world.reset();
  screen = SCREEN_PLAY;
  best = Math.max(best, state.score);
  sound.gobble();
}

function frame(now) {
  const dt = Math.min(1 / 30, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  if (screen === SCREEN_TITLE) {
    // The farmyard idles behind the title, the turkey running on autopilot;
    // any key or click starts the run for real.
    if (state.over) world.reset();
    world.step(dt, autopilot(state, 0.9, world.speed()), null);
    if (input.state.anyPressed || input.state.jumpPressed) {
      sound.unlock();
      restart();
    }
  } else if (screen === SCREEN_PLAY) {
    const events = world.step(dt, input.state, sound);
    if (events & 1) {
      screen = SCREEN_OVER;
      best = Math.max(best, state.score);
    }
  } else if (input.state.anyPressed || input.state.jumpPressed) {
    sound.unlock();
    restart();
  }
  input.consumeEdges();
  draw(ctx, state, screen, world.stageFor());
  requestAnimationFrame(frame);
}

if (shotName) {
  // Screenshot mode: stage one deterministic scene, draw it once, stop.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  resize();
  draw(ctx, state, screen, world.stageFor());
  document.title = `shot:${shotName}`;
} else {
  input.attach(window);
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
}
