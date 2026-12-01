// Screenshot staging for EMBER TIDE. `?shot=play|late|over|title&seed=N`
// puts the real game into a deterministic, photogenic state so the
// screenshots are honest renders of the game's own code, never composites.
import { CONFIG } from './config.js';
import { startGame } from './world.js';

function seedSpores(world, count) {
  world.spores.length = 0;
  for (let i = 0; i < count; i++) {
    world.spores.push({
      x: 180 + ((i * 173) % 900),
      y: 150 + ((i * 97) % 380),
      phase: i * 1.3,
      bob: 1,
      drift: 0,
      born: 0,
    });
  }
}

function seedSquids(world, positions) {
  world.squids.length = 0;
  for (const [x, y] of positions) {
    world.squids.push({
      x,
      y,
      vx: 0,
      vy: 0,
      speed: 60,
      radius: CONFIG.squidBaseRadius + 4,
      phase: 0.7,
      wobble: 1,
      hunt: 0,
    });
  }
}

export function applyShot(world, shot, seed) {
  if (shot === 'title') {
    world.state = 'title';
    world.time = 1.2;
    return true;
  }
  if (shot === 'play') {
    startGame(world);
    world.score = 1240;
    world.chain = 4;
    world.chainTimer = 2.0;
    world.wave = 2;
    world.sporesCaught = 31;
    world.squidsBlasted = 5;
    world.player.x = 640;
    world.player.y = 430;
    // Frozen pose: the staged moth must sit where the screenshot shows
    // it, not drift away while the capture waits.
    world.player.vx = 0;
    world.player.vy = 0;
    world.player.angle = -0.4;
    seedSpores(world, 9);
    // Two extra spores fill the lower half, and one sits deliberately
    // inside a squid's reach: the brave ring and x2 tag show the risk
    // that pays double. A burst is already mid-flight at the top-right
    // squid, so the third verb is visible in the cover.
    world.spores.push(
      { x: 480, y: 580, phase: 2.1, bob: 1, drift: 0, born: 0 },
      { x: 830, y: 600, phase: 4.0, bob: 1, drift: 0, born: 0 },
      { x: 562, y: 216, phase: 0.5, bob: 1, drift: 0, born: 0 },
    );
    seedSquids(world, [[300, 220], [520, 180], [900, 250], [1020, 420], [220, 480]]);
    world.bursts.push({ x: 665, y: 413, vx: 592, vy: -410, travelled: 0 });
    world.waveBanner = 'WAVE 2';
    world.waveBannerTimer = 1.6;
    world.time = 8.4;
    return true;
  }
  if (shot === 'late') {
    startGame(world);
    world.score = 9870;
    world.chain = 8;
    world.chainTimer = 2.2;
    world.wave = 6;
    world.sporesCaught = 92;
    world.squidsBlasted = 27;
    world.player.x = 620;
    world.player.y = 500;
    world.player.vx = 0;
    world.player.vy = 0;
    world.player.angle = Math.PI + 0.4;
    world.lives = 1;
    seedSpores(world, 11);
    seedSquids(world, [
      [280, 200], [470, 160], [660, 210], [850, 170], [1040, 230],
      [350, 380], [560, 330], [950, 400], [1120, 480], [180, 560],
    ]);
    world.bursts.push({ x: 637, y: 475, vx: 413, vy: -592, travelled: 0 });
    world.waveBanner = 'WAVE 6';
    world.waveBannerTimer = 1.6;
    world.time = 42.5;
    return true;
  }
  if (shot === 'over') {
    startGame(world);
    world.score = 15430;
    world.best = 15430;
    world.wave = 7;
    world.sporesCaught = 118;
    world.squidsBlasted = 41;
    world.lives = 0;
    world.state = 'over';
    world.deathCause = 'INK SQUID HIT!';
    world.waveBanner = '';
    world.waveBannerTimer = 0;
    world.time = 3.0;
    seedSpores(world, 6);
    seedSquids(world, [[300, 240], [900, 200], [1060, 460]]);
    return true;
  }
  return false;
}
