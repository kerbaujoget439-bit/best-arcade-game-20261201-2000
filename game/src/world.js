// The reef itself: player, spores, squids, bursts and particles for
// EMBER TIDE. One rule: catch glow-spores, dodge or blast ink-squids.
// Chaining spores without a hit multiplies the score; a hit resets it.
import { CONFIG } from './config.js';
import { mulberry32, pickFrom, randomAngle, randomInRange } from './random.js';

const C = CONFIG;

export function createWorld(seed) {
  const random = mulberry32(seed >>> 0 || 1);
  const world = {
    seed,
    random,
    time: 0,
    state: 'title',
    score: 0,
    best: 0,
    lives: C.livesStart,
    wave: 1,
    chain: 0,
    chainTimer: 0,
    sporesCaught: 0,
    squidsBlasted: 0,
    spawnTimer: 1.2,
    spawnPattern: 0,
    burstCooldown: 0,
    flash: 0,
    flashColor: '#ff5964',
    deathCause: '',
    deathTimer: 0,
    waveBanner: '',
    waveBannerTimer: 0,
    player: {
      x: C.width / 2,
      y: C.height * 0.62,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      invulnerable: 0,
      flap: 0,
    },
    spores: [],
    squids: [],
    bursts: [],
    particles: [],
    ripples: [],
  };
  for (let i = 0; i < 6; i++) spawnSpore(world, true);
  return world;
}

function spawnSpore(world, anywhere) {
  if (world.spores.length >= C.maxSpores) return;
  const margin = 60;
  world.spores.push({
    x: randomInRange(world.random, margin, C.width - margin),
    y: anywhere
      ? randomInRange(world.random, 90, C.height - margin)
      : randomInRange(world.random, 90, 220),
    phase: world.random() * Math.PI * 2,
    bob: randomInRange(world.random, 0.6, 1.4),
    drift: randomInRange(world.random, -14, 14),
    born: world.time,
  });
}

function spawnSquid(world, x, y, speedBoost) {
  if (world.squids.length >= C.maxSquids) return;
  const speed = Math.min(
    C.squidSpeedMax,
    C.squidSpeedStart + (world.wave - 1) * C.squidSpeedPerWave + (speedBoost || 0),
  );
  const angle = randomAngle(world.random);
  world.squids.push({
    x,
    y,
    vx: Math.cos(angle) * speed * 0.4,
    vy: Math.sin(angle) * speed * 0.4,
    speed,
    radius: C.squidBaseRadius + Math.min(10, world.wave),
    phase: world.random() * Math.PI * 2,
    wobble: randomInRange(world.random, 0.8, 1.6),
    hunt: 0,
  });
}

// Squids arrive in readable patterns that rotate with the wave, so the
// player can learn the shape of the danger before it reaches them.
function spawnPattern(world) {
  const patterns = ['line', 'arc', 'ring', 'stream', 'cross'];
  const name = patterns[world.spawnPattern % patterns.length];
  world.spawnPattern += 1;
  const count = Math.min(2 + world.wave, 7);
  const edge = world.random() < 0.5 ? 'top' : pickFrom(world.random, ['left', 'right', 'top']);
  const cx = randomInRange(world.random, 240, C.width - 240);
  if (name === 'line') {
    for (let i = 0; i < count; i++) {
      spawnSquid(world, 140 + i * ((C.width - 280) / Math.max(1, count - 1)), 70, 0);
    }
  } else if (name === 'arc') {
    for (let i = 0; i < count; i++) {
      const t = (i / Math.max(1, count - 1)) * Math.PI;
      spawnSquid(world, cx + Math.cos(t) * 260, 90 + Math.sin(t) * 130, 10);
    }
  } else if (name === 'ring') {
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      spawnSquid(world, cx + Math.cos(t) * 200, 240 + Math.sin(t) * 130, 15);
    }
  } else if (name === 'stream') {
    const x = edge === 'left' ? 60 : edge === 'right' ? C.width - 60 : cx;
    for (let i = 0; i < count; i++) {
      spawnSquid(world, x + randomInRange(world.random, -50, 50), 60 + i * 46, 25);
    }
  } else {
    spawnSquid(world, cx, 80, 0);
    spawnSquid(world, cx - 90, 150, 0);
    spawnSquid(world, cx + 90, 150, 0);
    spawnSquid(world, cx, 230, 10);
  }
}

function burstParticles(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    if (world.particles.length >= C.particleCap) return;
    const a = randomAngle(world.random);
    const s = randomInRange(world.random, speed * 0.3, speed);
    world.particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: randomInRange(world.random, 0.35, 0.8),
      maxLife: 0.8,
      size: randomInRange(world.random, 2, 5),
      color,
    });
  }
}

function startWave(world, wave) {
  world.wave = wave;
  world.waveBanner = `WAVE ${wave}`;
  world.waveBannerTimer = 1.6;
  world.spawnTimer = 0.6;
}

function loseLife(world, cause, audio) {
  if (world.player.invulnerable > 0 || world.state !== 'playing') return;
  world.lives -= C.squidTouchDamage;
  world.chain = 0;
  world.chainTimer = 0;
  world.deathCause = cause;
  world.deathTimer = 1.8;
  world.flash = 0.5;
  world.flashColor = '#ff5964';
  world.player.invulnerable = C.invulnerableSeconds;
  burstParticles(world, world.player.x, world.player.y, '#ff5964', 26, 260);
  world.ripples.push({ x: world.player.x, y: world.player.y, r: 10, life: 0.6, maxLife: 0.6 });
  if (audio) audio.hit();
  if (world.lives <= 0) {
    world.state = 'over';
    world.best = Math.max(world.best, world.score);
    burstParticles(world, world.player.x, world.player.y, '#ffb02e', 40, 320);
    if (audio) audio.gameOver();
  }
}

function updatePlayer(world, dt, input) {
  const p = world.player;
  const axis = input.axis();
  if (axis.x !== 0 || axis.y !== 0) {
    p.vx += axis.x * C.playerAccel * dt;
    p.vy += axis.y * C.playerAccel * dt;
  } else if (performance.now() - input.mouseMovedAt < 900) {
    // Mouse steers the moth when the keys are quiet: same-frame answer,
    // no click needed, and the keyboard always wins when it is used.
    const dx = input.mouseX - p.x;
    const dy = input.mouseY - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 8) {
      p.vx += (dx / dist) * C.playerAccel * 0.9 * dt;
      p.vy += (dy / dist) * C.playerAccel * 0.9 * dt;
    }
  }
  const drag = Math.exp(-C.playerFriction * dt);
  p.vx *= drag;
  p.vy *= drag;
  const speed = Math.hypot(p.vx, p.vy);
  const max = C.playerSpeed;
  if (speed > max) {
    p.vx = (p.vx / speed) * max;
    p.vy = (p.vy / speed) * max;
  }
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.x = Math.max(C.playerRadius, Math.min(C.width - C.playerRadius, p.x));
  p.y = Math.max(64, Math.min(C.height - C.playerRadius, p.y));
  if (speed > 40) p.angle = Math.atan2(p.vy, p.vx);
  p.flap += dt * (6 + speed / 40);
  if (p.invulnerable > 0) p.invulnerable -= dt;
}

function updateSpores(world, dt, audio) {
  const p = world.player;
  for (let i = world.spores.length - 1; i >= 0; i--) {
    const s = world.spores[i];
    s.phase += dt * 2.2;
    s.y += Math.sin(s.phase) * s.bob * 12 * dt + 6 * dt;
    s.x += s.drift * dt;
    if (s.y > C.height - 30) s.y = C.height - 30;
    if (s.x < 30) s.x = 30;
    if (s.x > C.width - 30) s.x = C.width - 30;
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (d < C.playerRadius + C.sporeRadius + 4) {
      world.spores.splice(i, 1);
      world.sporesCaught += 1;
      const nearSquid = world.squids.some((q) => Math.hypot(q.x - s.x, q.y - s.y) < C.braveRadius);
      world.chain = Math.min(world.chain + 1, C.sporeChainMax);
      world.chainTimer = C.sporeChainWindowSeconds;
      let value = C.sporeValue * world.chain;
      if (nearSquid) {
        value *= 2;
        if (audio) audio.bravePickup();
      } else if (audio) {
        audio.pickup(world.chain);
      }
      world.score += value;
      burstParticles(world, s.x, s.y, C.colors.spore, nearSquid ? 16 : 10, 160);
      const nextWave = 1 + Math.floor(world.sporesCaught / C.sporesToAdvanceWave);
      if (nextWave > world.wave) {
        startWave(world, nextWave);
        if (audio) audio.waveUp(nextWave);
      }
      spawnSpore(world, false);
      spawnSpore(world, false);
    }
  }
  while (world.spores.length < 5) spawnSpore(world, false);
}

function updateSquids(world, dt, audio) {
  const p = world.player;
  for (let i = world.squids.length - 1; i >= 0; i--) {
    const q = world.squids[i];
    q.phase += dt * 3;
    q.hunt += dt;
    // Squids drift, then home gently once close: the threat is readable,
    // never a teleport onto the player.
    const dx = p.x - q.x;
    const dy = p.y - q.y;
    const dist = Math.hypot(dx, dy) || 1;
    const home = dist < 260 ? 0.55 : 0.12;
    q.vx += (dx / dist) * q.speed * home * dt * 2.2;
    q.vy += (dy / dist) * q.speed * home * dt * 2.2;
    q.vx += Math.cos(q.phase * q.wobble) * 26 * dt;
    q.vy += Math.sin(q.phase * q.wobble) * 26 * dt;
    const sp = Math.hypot(q.vx, q.vy);
    if (sp > q.speed * 1.25) {
      q.vx = (q.vx / sp) * q.speed * 1.25;
      q.vy = (q.vy / sp) * q.speed * 1.25;
    }
    q.x += q.vx * dt;
    q.y += q.vy * dt;
    if (q.x < q.radius) q.x = q.radius;
    if (q.x > C.width - q.radius) q.x = C.width - q.radius;
    if (q.y < 64 + q.radius * 0.5) q.y = 64 + q.radius * 0.5;
    if (q.y > C.height - q.radius) q.y = C.height - q.radius;
    if (dist < C.playerRadius + q.radius - 4) {
      world.squids.splice(i, 1);
      burstParticles(world, q.x, q.y, C.colors.ink, 18, 200);
      loseLife(world, 'INK SQUID HIT!', audio);
    }
  }
}

function updateBursts(world, dt, audio) {
  for (let i = world.bursts.length - 1; i >= 0; i--) {
    const b = world.bursts[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.travelled += Math.hypot(b.vx, b.vy) * dt;
    let dead = b.travelled > C.burstRange || b.x < 0 || b.x > C.width || b.y < 56 || b.y > C.height;
    if (!dead) {
      for (let j = world.squids.length - 1; j >= 0; j--) {
        const q = world.squids[j];
        if (Math.hypot(q.x - b.x, q.y - b.y) < q.radius + C.burstRadius + 2) {
          world.squids.splice(j, 1);
          world.squidsBlasted += 1;
          world.score += C.squidBlastValue;
          burstParticles(world, q.x, q.y, C.colors.squid, 20, 240);
          if (audio) audio.squidPop();
          dead = true;
          break;
        }
      }
    }
    if (dead) world.bursts.splice(i, 1);
  }
}

function fireBurst(world, input, audio) {
  const p = world.player;
  let angle = p.angle;
  const dx = input.mouseX - p.x;
  const dy = input.mouseY - p.y;
  if (Math.hypot(dx, dy) > 30 && performance.now() - input.mouseMovedAt < 1200) {
    angle = Math.atan2(dy, dx);
  }
  world.bursts.push({
    x: p.x + Math.cos(angle) * (C.playerRadius + 6),
    y: p.y + Math.sin(angle) * (C.playerRadius + 6),
    vx: Math.cos(angle) * C.burstSpeed,
    vy: Math.sin(angle) * C.burstSpeed,
    travelled: 0,
  });
  world.burstCooldown = C.burstCooldownSeconds;
  if (audio) audio.burst();
}

export function updateWorld(world, dt, input, audio) {
  world.time += dt;
  if (world.flash > 0) world.flash -= dt;
  if (world.deathTimer > 0) world.deathTimer -= dt;
  if (world.waveBannerTimer > 0) world.waveBannerTimer -= dt;
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const pt = world.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.96;
    pt.vy *= 0.96;
    if (pt.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.ripples.length - 1; i >= 0; i--) {
    const r = world.ripples[i];
    r.life -= dt;
    r.r += 260 * dt;
    if (r.life <= 0) world.ripples.splice(i, 1);
  }
  if (world.state !== 'playing') return;
  if (world.chainTimer > 0) {
    world.chainTimer -= dt;
    if (world.chainTimer <= 0) world.chain = 0;
  }
  if (world.burstCooldown > 0) world.burstCooldown -= dt;
  updatePlayer(world, dt, input);
  // Burst on held fire OR on the key/click edge itself, so a quick tap
  // can never fall between two frames and be lost.
  const burstEdge = input.consumePressed('Space') || input.consumePressed('MouseClick');
  if ((input.wantsBurst() || burstEdge) && world.burstCooldown <= 0) fireBurst(world, input, audio);
  updateSpores(world, dt, audio);
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnPattern(world);
    const interval = Math.max(
      C.spawnIntervalMin,
      C.spawnIntervalStart - (world.wave - 1) * 0.22,
    );
    world.spawnTimer = interval * randomInRange(world.random, 0.85, 1.15);
  }
  updateSquids(world, dt, audio);
  updateBursts(world, dt, audio);
}

export function startGame(world) {
  const fresh = createWorld(world.seed + 1);
  fresh.best = world.best;
  Object.assign(world, fresh);
  world.state = 'playing';
  world.waveBanner = 'WAVE 1 — CATCH THE GLOW';
  world.waveBannerTimer = 1.8;
}
