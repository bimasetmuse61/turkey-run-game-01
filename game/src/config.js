// Gobble Getaway — tuning, stages and palette.
// One job: every number the rest of the game reads, in one place.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 470;
export const PIXELS_PER_METRE = 20;
export const GOAL_METRES = 1000;

export const TURKEY = {
  width: 54,
  height: 46,
  duckHeight: 28,
  minX: 110,
  maxX: 430,
  startX: 180,
  gravity: 1900,
  jumpSpeed: 950,
  moveSpeed: 320,
  dashMultiplier: 1.65,
  dashSeconds: 0.45,
  dashCooldownSeconds: 2.5,
};

export const FARMER = {
  startGap: 210,
  maxGap: 240,
  hitPenalty: 70,
  recoverPerSecond: 15,
  recoverDelaySeconds: 3,
};

export const GAME = {
  startLives: 3,
  cornScore: 10,
  stageBonus: 150,
  invulnerableSeconds: 1.2,
  baseSpeed: 260,
};

// The escape runs through three places, each harder than the last.
export const STAGES = [
  {
    name: 'FARMYARD',
    untilMetres: 300,
    speedBonus: 0,
    spawnEverySeconds: 1.4,
    skyTop: '#f7b733',
    skyBottom: '#fde9c8',
    hill: '#c98a3d',
    ground: '#8a5a2b',
    groundTop: '#a9743f',
    accent: '#e2703a',
  },
  {
    name: 'BARN',
    untilMetres: 650,
    speedBonus: 35,
    spawnEverySeconds: 1.2,
    skyTop: '#e88f3a',
    skyBottom: '#f6d9a0',
    hill: '#a8642f',
    ground: '#6e4520',
    groundTop: '#8a5a2b',
    accent: '#b8452c',
  },
  {
    name: 'KITCHEN',
    untilMetres: Infinity,
    speedBonus: 70,
    spawnEverySeconds: 1.0,
    skyTop: '#c65a2e',
    skyBottom: '#f2b879',
    hill: '#8a3d22',
    ground: '#5a3418',
    groundTop: '#75451f',
    accent: '#ff7a1a',
  },
];

// Ground hazards: jump them, or sidestep them with left/right.
export const OBSTACLES = {
  fence: { width: 46, height: 44, score: 5 },
  hay: { width: 58, height: 52, score: 5 },
  pumpkin: { width: 40, height: 34, score: 5 },
  crate: { width: 44, height: 40, score: 5 },
  pitchfork: { width: 26, height: 56, score: 8 },
  oven: { width: 84, height: 62, score: 12 },
  pot: { width: 48, height: 36, score: 8 },
  // A washing line hangs at head height: duck under it, do not jump.
  line: { width: 70, height: 10, hangY: 34, score: 8 },
};

export const KNIFE = { width: 14, height: 52, fallSpeed: 470 };
export const CORN = { width: 26, height: 30 };
export const FEATHER = { width: 26, height: 30 };

export function stageFor(metres) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (metres < STAGES[i].untilMetres) return { index: i, ...STAGES[i] };
  }
  return { index: STAGES.length - 1, ...STAGES[STAGES.length - 1] };
}
