// EMBER TIDE — entry point. Owns the frame loop, the title/playing/over
// state machine and the debug hook the playtest and screenshots use.
import { CONFIG } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { renderWorld } from './render.js';
import { applyShot } from './shots.js';
import { createWorld, startGame, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261201') >>> 0;
const shot = params.get('shot') || '';
const audio = createAudio();
const input = createInput(canvas);
const world = createWorld(seed);

if (shot) {
  applyShot(world, shot, seed);
} else {
  world.state = 'title';
}

// Debug hook for the playtest and the screenshot run: real game state,
// never a picture pasted over the canvas.
window.__emberTide = {
  world,
  input,
  start() {
    startGame(world);
  },
  state() {
    return {
      state: world.state,
      score: world.score,
      lives: world.lives,
      wave: world.wave,
      chain: world.chain,
      spores: world.spores.length,
      squids: world.squids.length,
      playerX: Math.round(world.player.x),
      playerY: Math.round(world.player.y),
    };
  },
};

let lastTime = performance.now();
let paused = false;

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (input.consumePressed('Enter') || input.consumePressed('MouseClick')) {
    audio.unlock();
    if (world.state === 'title') startGame(world);
  }
  if (input.consumePressed('KeyR')) {
    audio.unlock();
    if (world.state === 'playing' || world.state === 'over') startGame(world);
  }
  if (input.consumePressed('KeyP')) paused = !paused;

  if (!paused) updateWorld(world, dt, input, audio);
  renderWorld(ctx, world);
  requestAnimationFrame(frame);
}

document.addEventListener('visibilitychange', () => {
  lastTime = performance.now();
});

requestAnimationFrame(frame);
