// Gobble Getaway — everything the eye sees, on one canvas.
// One job: draw the world state. It never changes the state, never reads input.

import { GROUND_Y, GOAL_METRES, TURKEY, VIEW } from './config.js';
import { KIND_CORN, KIND_FEATHER, KIND_KNIFE, KIND_OBSTACLE } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const INK = '#3a2410';
const CREAM = '#fff6e0';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawSky(ctx, stage, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, stage.skyTop);
  gradient.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // A low autumn sun and slow clouds.
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.arc(820, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((time * 12 + i * 340) % 1100) - 70;
    const cy = 56 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills, then the farm's fence line.
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.quadraticCurveTo(240, GROUND_Y - 90, 520, GROUND_Y - 30);
  ctx.quadraticCurveTo(760, GROUND_Y - 80, VIEW.width, GROUND_Y - 20);
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(58,36,16,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 34);
  ctx.lineTo(VIEW.width, GROUND_Y - 34);
  ctx.stroke();
  ctx.fillStyle = '#6e4520';
  for (let x = 20; x < VIEW.width; x += 90) {
    ctx.fillRect(x, GROUND_Y - 58, 8, 26);
  }
}

function drawGround(ctx, stage, distancePx) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.groundTop;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  // Tufts of grass and pebbles scroll past with the world.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  const offset = distancePx % 70;
  for (let x = -offset; x < VIEW.width; x += 70) {
    ctx.fillRect(x, GROUND_Y + 26, 14, 4);
    ctx.fillRect(x + 34, GROUND_Y + 48, 10, 4);
  }
  if (stage.name === 'KITCHEN') {
    // Indoors: the yard gives way to checkered kitchen tiles.
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    for (let x = 0; x < VIEW.width; x += 56) {
      for (let y = GROUND_Y + 12; y < VIEW.height; y += 28) {
        if (((x / 56 + y / 28) | 0) % 2 === 0) ctx.fillRect(x, y, 56, 28);
      }
    }
  }
}

function drawTurkey(ctx, state) {
  const turkey = state.turkey;
  const height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
  const x = turkey.x;
  const y = GROUND_Y - height;
  const blink = state.time % 2.4 < 0.12 ? 0.2 : 1;
  const legSwing = turkey.onGround ? Math.sin(turkey.legPhase) * 7 : 4;
  ctx.save();
  if (turkey.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
  // Tail feathers, fanned behind.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x + 8, y + 16);
    ctx.rotate(i * 0.32 - 0.5);
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#a9743f';
  ctx.beginPath();
  ctx.ellipse(x + 27, y + 26, 27, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a3d';
  ctx.beginPath();
  ctx.ellipse(x + 27, y + 30, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#7c4a1e';
  ctx.beginPath();
  ctx.ellipse(x + 24, y + 24, 14, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak, wattle and eye.
  ctx.fillStyle = '#a9743f';
  ctx.beginPath();
  ctx.arc(x + 46, y + 8, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2703a';
  ctx.beginPath();
  ctx.moveTo(x + 54, y + 6);
  ctx.lineTo(x + 66, y + 10);
  ctx.lineTo(x + 54, y + 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(x + 50, y + 16, 3, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(x + 49, y + 5, 2.4 * blink + 0.6, 0, Math.PI * 2);
  ctx.fill();
  // Legs, running.
  ctx.strokeStyle = '#e2703a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 42);
  ctx.lineTo(x + 20 + legSwing, GROUND_Y);
  ctx.moveTo(x + 34, y + 42);
  ctx.lineTo(x + 34 - legSwing, GROUND_Y);
  ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, state) {
  // The farmer runs in from the left, arms reaching. His gap is his distance behind.
  const gap = state.farmerGap;
  const x = state.turkey.x - gap - 46;
  if (x < -120) return;
  const bob = Math.sin(state.time * 11) * 3;
  const reach = 10 + Math.sin(state.time * 7) * 5;
  ctx.save();
  // Overalls and shirt.
  ctx.fillStyle = '#2c4a7c';
  roundRect(ctx, x + 10, GROUND_Y - 58 + bob, 30, 58, 6);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  roundRect(ctx, x + 8, GROUND_Y - 84 + bob, 34, 30, 8);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(x + 25, GROUND_Y - 94 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(x + 25, GROUND_Y - 102 + bob, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 14, GROUND_Y - 116 + bob, 22, 14);
  // Reaching arms.
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 38, GROUND_Y - 74 + bob);
  ctx.lineTo(x + 48 + reach, GROUND_Y - 62 + bob);
  ctx.stroke();
  // Legs, mid-stride.
  ctx.strokeStyle = '#2c4a7c';
  ctx.lineWidth = 8;
  const stride = Math.sin(state.time * 11) * 10;
  ctx.beginPath();
  ctx.moveTo(x + 18, GROUND_Y - 2);
  ctx.lineTo(x + 18 + stride, GROUND_Y);
  ctx.moveTo(x + 32, GROUND_Y - 2);
  ctx.lineTo(x + 32 - stride, GROUND_Y);
  ctx.stroke();
  ctx.restore();
}

function drawObstacle(ctx, item) {
  const { x, y, width, height, type } = item;
  ctx.save();
  if (type === 'fence') {
    ctx.fillStyle = '#7c4a1e';
    ctx.fillRect(x, y, 6, height);
    ctx.fillRect(x + width - 6, y, 6, height);
    ctx.fillRect(x, y + 8, width, 7);
    ctx.fillRect(x, y + 24, width, 7);
  } else if (type === 'hay') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height, width / 2, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#a8741a';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + width / 2 + i * 10, y + height - 8);
      ctx.lineTo(x + width / 2 + i * 12, y + 10);
      ctx.stroke();
    }
  } else if (type === 'pumpkin') {
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height / 2 + 4, width / 2, height / 2 - 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f7a2e';
    ctx.fillRect(x + width / 2 - 3, y - 6, 6, 10);
    ctx.strokeStyle = '#b8452c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + width / 2 - 10, y + 8);
    ctx.quadraticCurveTo(x + width / 2 - 12, y + height / 2, x + width / 2 - 10, y + height - 4);
    ctx.moveTo(x + width / 2 + 10, y + 8);
    ctx.quadraticCurveTo(x + width / 2 + 12, y + height / 2, x + width / 2 + 10, y + height - 4);
    ctx.stroke();
  } else if (type === 'crate') {
    ctx.fillStyle = '#a9743f';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#6e4520';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + width - 2, y + height - 2);
    ctx.moveTo(x + width - 2, y + 2);
    ctx.lineTo(x + 2, y + height - 2);
    ctx.stroke();
  } else if (type === 'pitchfork') {
    ctx.strokeStyle = '#8a8a8a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + width / 2, y + height);
    ctx.lineTo(x + width / 2, y + 14);
    ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + width / 2 + i * 9, y + 16);
      ctx.lineTo(x + width / 2 + i * 9, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#7c4a1e';
    ctx.fillRect(x + width / 2 - 3, y + height - 14, 6, 14);
  } else if (type === 'oven') {
    // The oven: the thing the turkey is running from, glowing and hungry.
    ctx.fillStyle = '#3a3a3a';
    roundRect(ctx, x, y, width, height, 6);
    ctx.fill();
    const flicker = 0.7 + Math.sin(Date.now() / 90) * 0.3;
    ctx.fillStyle = `rgba(255,122,26,${0.55 + flicker * 0.35})`;
    roundRect(ctx, x + 10, y + 14, width - 20, height - 26, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.moveTo(x + width / 2, y + 22);
    ctx.quadraticCurveTo(x + width / 2 + 12, y + 34, x + width / 2, y + 46);
    ctx.quadraticCurveTo(x + width / 2 - 12, y + 34, x + width / 2, y + 22);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(x + width / 2 - 16, y - 6, 32, 8);
  } else if (type === 'pot') {
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height - 8, width / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x, y + 8, width, height - 14);
    ctx.fillStyle = '#6a6a6a';
    ctx.fillRect(x - 4, y + 4, 8, 8);
    ctx.fillRect(x + width - 4, y + 4, 8, 8);
    ctx.fillStyle = '#cfe8ff';
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + 6, width / 2 - 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'line') {
    // A washing line at head height: duck under it.
    ctx.strokeStyle = '#5a3418';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + 5);
    ctx.lineTo(x + width, y + 5);
    ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.fillRect(x + 10, y + 5, 12, 14);
    ctx.fillStyle = '#7fb3d5';
    ctx.fillRect(x + 40, y + 5, 12, 14);
  }
  ctx.restore();
}

function drawItems(ctx, state) {
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.kind === KIND_OBSTACLE) {
      drawObstacle(ctx, item);
    } else if (item.kind === KIND_CORN) {
      ctx.save();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.ellipse(item.x + 13, item.y + 15, 11, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a91c';
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 3; col += 1) {
          ctx.beginPath();
          ctx.arc(item.x + 6 + col * 7, item.y + 7 + row * 8, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.fillStyle = '#3f7a2e';
      ctx.fillRect(item.x + 10, item.y + 28, 6, 6);
      ctx.restore();
    } else if (item.kind === KIND_FEATHER) {
      ctx.save();
      ctx.translate(item.x + 13, item.y + 15);
      ctx.rotate(Math.sin(state.time * 3) * 0.3);
      ctx.fillStyle = '#fff6e0';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c98a3d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 12);
      ctx.stroke();
      ctx.restore();
    } else if (item.kind === KIND_KNIFE) {
      // A falling carving knife, with its shadow telegraphing where it lands.
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(item.x + 7, GROUND_Y + 4, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(item.x + 7, item.y + 26);
      ctx.rotate(0.5);
      ctx.fillStyle = '#d7dee8';
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(6, -8);
      ctx.lineTo(6, 10);
      ctx.lineTo(0, 16);
      ctx.lineTo(-6, 10);
      ctx.lineTo(-6, -8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5a3418';
      ctx.fillRect(-4, 16, 8, 10);
      ctx.restore();
    }
  }
}

function drawHud(ctx, state, stage) {
  ctx.save();
  ctx.fillStyle = 'rgba(58,36,16,0.72)';
  roundRect(ctx, 12, 12, 300, 74, 10);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${state.score}`, 24, 38);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${Math.floor(state.metres)} m  ·  ${stage.name}`, 24, 62);
  ctx.fillText(`CORN ${state.corn}`, 24, 80);
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 330 + i * 30;
    const hy = 34;
    ctx.fillStyle = i < state.lives ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 6);
    ctx.bezierCurveTo(hx - 10, hy - 4, hx - 5, hy - 12, hx, hy - 5);
    ctx.bezierCurveTo(hx + 5, hy - 12, hx + 10, hy - 4, hx, hy + 6);
    ctx.fill();
  }
  // The farmer meter: how close the farmer is behind the turkey.
  ctx.fillStyle = 'rgba(58,36,16,0.72)';
  roundRect(ctx, 12, 96, 300, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#e63946';
  const danger = 1 - state.farmerGap / 240;
  ctx.fillRect(20, 104, 284 * Math.max(0, Math.min(1, danger)), 14);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('FARMER', 22, 115);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(state.farmerGap)} m behind`, 302, 115);
  ctx.textAlign = 'left';
  // Dash cooldown pip.
  if (state.turkey.dashCooldown > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('DASH…', 330, 108);
  }
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(58,36,16,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE', VIEW.width / 2, 150);
  ctx.fillText('GETAWAY', VIEW.width / 2, 216);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.fillText('One turkey. One farmer. One thousand metres to freedom.', VIEW.width / 2, 258);
  ctx.fillStyle = CREAM;
  ctx.font = '18px sans-serif';
  ctx.fillText('← → run   SPACE / click jump   ↓ duck   SHIFT dash', VIEW.width / 2, 306);
  ctx.fillText('Jump the fences, dodge the falling knives, duck the washing line.', VIEW.width / 2, 334);
  ctx.fillText('Grab corn. Do not let the farmer catch you. Mind the oven.', VIEW.width / 2, 360);
  const pulse = 0.7 + Math.sin(state.time * 4) * 0.3;
  ctx.fillStyle = `rgba(255,210,62,${pulse})`;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW.width / 2, 420);
  ctx.restore();
}

function drawOver(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(58,36,16,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  if (state.won) {
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 190);
    ctx.fillStyle = CREAM;
    ctx.font = '22px sans-serif';
    ctx.fillText('Giblet slipped the farm gate and vanished into the woods.', VIEW.width / 2, 240);
    ctx.fillText('No turkey dinner tonight.', VIEW.width / 2, 272);
  } else {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 190);
    ctx.fillStyle = CREAM;
    ctx.font = '22px sans-serif';
    ctx.fillText('The farmer got his turkey. The oven was already warm.', VIEW.width / 2, 240);
    ctx.fillText('Thanksgiving dinner is served… unless you run again.', VIEW.width / 2, 272);
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${state.score}   ·   ${Math.floor(state.metres)} m   ·   ${state.corn} corn`, VIEW.width / 2, 330);
  const pulse = 0.7 + Math.sin(state.time * 4) * 0.3;
  ctx.fillStyle = `rgba(255,210,62,${pulse})`;
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 396);
  ctx.restore();
}

// The farm gate at the end of the run, drawn when the turkey nears it.
function drawGate(ctx, state) {
  const remaining = (GOAL_METRES - state.metres) * 20;
  if (remaining > VIEW.width + 100 || remaining < -100) return;
  const x = state.turkey.x + remaining;
  ctx.save();
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(x - 8, GROUND_Y - 150, 14, 150);
  ctx.fillRect(x + 90, GROUND_Y - 150, 14, 150);
  ctx.fillStyle = '#7c4a1e';
  ctx.fillRect(x - 8, GROUND_Y - 150, 112, 12);
  ctx.fillRect(x - 8, GROUND_Y - 84, 112, 10);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', x + 48, GROUND_Y - 164);
  ctx.restore();
}

export function draw(ctx, state, screen, stage) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake * 18, (Math.random() - 0.5) * state.shake * 18);
  }
  drawSky(ctx, stage, state.time);
  drawGate(ctx, state);
  drawGround(ctx, stage, state.distancePx);
  drawFarmer(ctx, state);
  drawItems(ctx, state);
  drawTurkey(ctx, state);
  ctx.restore();
  if (screen === SCREEN_PLAY) drawHud(ctx, state, stage);
  if (screen === SCREEN_TITLE) drawTitle(ctx, state);
  if (screen === SCREEN_OVER) drawOver(ctx, state);
}
