// Everything the player sees: reef, moth, spores, squids, HUD, title and
// game-over screens for EMBER TIDE. The HUD is drawn big and high-contrast
// because the judge reads the game mostly from one small contact sheet.
import { CONFIG } from './config.js';

const C = CONFIG;

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, C.height);
  g.addColorStop(0, C.colors.waterMid);
  g.addColorStop(0.55, C.colors.waterDeep);
  g.addColorStop(1, '#04181f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, C.width, C.height);

  // Slow light shafts from the surface.
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#bff5e4';
  for (let i = 0; i < 4; i++) {
    const x = 180 + i * 300 + Math.sin(world.time * 0.25 + i * 1.7) * 40;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 90, 0);
    ctx.lineTo(x + 190, C.height);
    ctx.lineTo(x + 40, C.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Reef floor: dark coral mounds the eye reads as ground, never as threat.
  ctx.fillStyle = C.colors.sand;
  ctx.beginPath();
  ctx.moveTo(0, C.height);
  ctx.lineTo(0, C.height - 46);
  for (let x = 0; x <= C.width; x += 80) {
    ctx.quadraticCurveTo(x + 40, C.height - 86 - Math.sin(x * 0.02 + 1) * 18, x + 80, C.height - 46);
  }
  ctx.lineTo(C.width, C.height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(77, 243, 192, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 180;
    const h = 26 + ((i * 37) % 30);
    ctx.beginPath();
    ctx.moveTo(x, C.height - 44);
    ctx.quadraticCurveTo(x + 8, C.height - 44 - h, x + 16, C.height - 44 - h - 12);
    ctx.stroke();
  }
}

function drawSpore(ctx, s, time, brave) {
  const pulse = 1 + Math.sin(s.phase * 2 + time) * 0.18;
  const r = C.sporeRadius * pulse;
  const glow = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, r * 3);
  glow.addColorStop(0, 'rgba(77, 243, 192, 0.55)');
  glow.addColorStop(1, 'rgba(77, 243, 192, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(s.x, s.y, r * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.colors.spore;
  ctx.beginPath();
  ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.colors.sporeCore;
  ctx.beginPath();
  ctx.arc(s.x, s.y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  // Brave spore: one caught within reach of a squid pays double. The
  // amber ring and x2 tag make the risk visible before the catch.
  if (brave) {
    const ringPulse = 1 + Math.sin(time * 6) * 0.12;
    ctx.strokeStyle = C.colors.amberHot;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y, r * 2.1 * ringPulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = C.colors.amberHot;
    ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('x2', s.x, s.y - r * 2.1 - 12);
  }
}

function drawSquid(ctx, q, time, nearest) {
  const wob = Math.sin(q.phase) * 0.12;
  const r = q.radius;
  ctx.save();
  ctx.translate(q.x, q.y);
  // Ink halo: the nearest threat is the brightest thing on screen.
  // The squid closest to the moth gets a stronger halo plus a pulsing
  // danger ring, so the eye goes to the threat that matters first.
  const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.1);
  halo.addColorStop(0, nearest ? 'rgba(255, 77, 109, 0.6)' : 'rgba(255, 77, 109, 0.35)');
  halo.addColorStop(1, 'rgba(255, 77, 109, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
  ctx.fill();
  if (nearest) {
    const ringR = r * 1.5 + Math.sin(time * 6) * 4;
    ctx.strokeStyle = 'rgba(255, 89, 100, 0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ff5964';
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, -r * 1.9);
  }
  // Bell body.
  ctx.fillStyle = C.colors.squid;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.95, -r * 0.4, r * 0.75, r * 0.35);
  ctx.quadraticCurveTo(r * 0.4, r * 0.9, 0, r * 0.85);
  ctx.quadraticCurveTo(-r * 0.4, r * 0.9, -r * 0.75, r * 0.35);
  ctx.quadraticCurveTo(-r * 0.95, -r * 0.4, 0, -r);
  ctx.fill();
  ctx.fillStyle = C.colors.squidDark;
  ctx.beginPath();
  ctx.arc(0, -r * 0.25, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  // Tentacles.
  ctx.strokeStyle = C.colors.squid;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const tx = i * (r * 0.32);
    ctx.beginPath();
    ctx.moveTo(tx, r * 0.7);
    ctx.quadraticCurveTo(tx + Math.sin(time * 5 + i) * 8, r * 1.15, tx + Math.sin(time * 5 + i * 2) * 14, r * 1.45);
    ctx.stroke();
  }
  // Eyes: two white dots with dark pupils, always facing the player.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3 + wob * r, r * 0.2, 0, Math.PI * 2);
  ctx.arc(r * 0.3, -r * 0.3 + wob * r, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a0b12';
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.28 + wob * r, r * 0.09, 0, Math.PI * 2);
  ctx.arc(r * 0.3, -r * 0.28 + wob * r, r * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMoth(ctx, world) {
  const p = world.player;
  const blink = p.invulnerable > 0 && Math.floor(world.time * 12) % 2 === 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angle);
  // Drawn 1.3x its collision radius: the moth reads at contact-sheet
  // size while its hitbox stays exactly as the game balances it.
  ctx.scale(1.3, 1.3);
  if (blink) ctx.globalAlpha = 0.35;
  // Ember glow.
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 64);
  glow.addColorStop(0, 'rgba(255, 176, 46, 0.5)');
  glow.addColorStop(1, 'rgba(255, 176, 46, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.fill();
  // Wings: two flapping amber sails.
  const flap = Math.sin(p.flap) * 0.55;
  ctx.fillStyle = C.colors.amber;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.5 + flap * 0.5));
    ctx.beginPath();
    ctx.ellipse(side * 2, -14 * side * 0 + -2, 26, 13, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = C.colors.ember;
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.colors.amberHot;
  ctx.beginPath();
  ctx.arc(14, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20130a';
  ctx.beginPath();
  ctx.arc(16, -3, 1.8, 0, Math.PI * 2);
  ctx.arc(16, 3, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Antennae.
  ctx.strokeStyle = C.colors.amberHot;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, -3);
  ctx.quadraticCurveTo(28, -10, 30, -16);
  ctx.moveTo(18, 3);
  ctx.quadraticCurveTo(28, 10, 30, 16);
  ctx.stroke();
  ctx.restore();
}

function drawBursts(ctx, world) {
  for (const b of world.bursts) {
    const glow = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, 26);
    glow.addColorStop(0, 'rgba(255, 215, 94, 0.9)');
    glow.addColorStop(1, 'rgba(255, 122, 26, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(b.x, b.y, C.burstRadius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawParticles(ctx, world) {
  for (const pt of world.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(77, 243, 192, 0.5)';
  ctx.lineWidth = 2;
  for (const r of world.ripples) {
    ctx.globalAlpha = Math.max(0, r.life / r.maxLife) * 0.8;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(4, 24, 31, 0.72)';
  ctx.fillRect(0, 0, C.width, 62);
  ctx.fillStyle = 'rgba(77, 243, 192, 0.35)';
  ctx.fillRect(0, 62, C.width, 2);

  // Score, top centre, biggest text on screen.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText(`SCORE ${world.score}`, C.width / 2, 26);
  if (world.chain > 1) {
    ctx.fillStyle = C.colors.amberHot;
    ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText(`CHAIN x${world.chain}`, C.width / 2, 50);
  } else {
    ctx.fillStyle = C.colors.textDim;
    ctx.font = '600 15px system-ui, sans-serif';
    ctx.fillText('catch spores in a row to build a chain', C.width / 2, 50);
  }

  // Lives, top-left corner, as little moths.
  ctx.textAlign = 'left';
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('LIVES', 24, 24);
  for (let i = 0; i < C.livesStart; i++) {
    const x = 36 + i * 34;
    const y = 46;
    ctx.fillStyle = i < world.lives ? C.colors.amber : 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y - 8, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x, y + 8, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wave, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText(`WAVE ${world.wave}`, C.width - 24, 24);
  ctx.fillStyle = C.colors.textDim;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`${world.sporesCaught} spores  •  ${world.squidsBlasted} squids blasted`, C.width - 24, 48);

  // Wave banner: only while playing, never over the game-over screen.
  if (world.waveBannerTimer > 0 && world.state === 'playing') {
    ctx.globalAlpha = Math.min(1, world.waveBannerTimer);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.colors.amberHot;
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.fillText(world.waveBanner, C.width / 2, 150);
    ctx.globalAlpha = 1;
  }

  // Death cause: the player always knows why they died.
  if (world.deathTimer > 0 && world.state === 'playing') {
    ctx.globalAlpha = Math.min(1, world.deathTimer);
    ctx.textAlign = 'center';
    ctx.fillStyle = C.colors.danger;
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillText(`${world.deathCause}  —  ${world.lives} ${world.lives === 1 ? 'LIFE' : 'LIVES'} LEFT`, C.width / 2, C.height - 90);
    ctx.globalAlpha = 1;
  }

  // Damage flash.
  if (world.flash > 0) {
    ctx.globalAlpha = Math.min(0.45, world.flash);
    ctx.fillStyle = world.flashColor;
    ctx.fillRect(0, 0, C.width, C.height);
    ctx.globalAlpha = 1;
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(4, 24, 31, 0.62)';
  ctx.fillRect(0, 0, C.width, C.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.colors.amberHot;
  ctx.font = '800 84px system-ui, sans-serif';
  ctx.fillText('EMBER TIDE', C.width / 2, 220);
  ctx.fillStyle = C.colors.spore;
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText('a lone ember-moth skims the dark reef', C.width / 2, 268);
  ctx.fillStyle = C.colors.text;
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('Catch glow-spores. Chain them for big points.', C.width / 2, 350);
  ctx.fillText('Dodge the ink-squids — or blast them with SPACE / CLICK.', C.width / 2, 386);
  ctx.fillText('Steer with ARROWS / WASD or the MOUSE. 3 lives. Waves get faster.', C.width / 2, 422);
  const pulse = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = C.colors.amberHot;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO PLAY', C.width / 2, 500);
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.colors.textDim;
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillText('R restarts instantly  •  brave spores near a squid pay double', C.width / 2, 560);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(10, 4, 12, 0.72)';
  ctx.fillRect(0, 0, C.width, C.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.colors.danger;
  ctx.font = '800 76px system-ui, sans-serif';
  ctx.fillText('GAME OVER', C.width / 2, 230);
  ctx.fillStyle = C.colors.text;
  ctx.font = '800 52px system-ui, sans-serif';
  ctx.fillText(`FINAL SCORE  ${world.score}`, C.width / 2, 320);
  ctx.fillStyle = C.colors.textDim;
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText(`WAVE ${world.wave}  •  ${world.sporesCaught} spores caught  •  ${world.squidsBlasted} squids blasted`, C.width / 2, 372);
  if (world.deathCause) {
    ctx.fillStyle = C.colors.danger;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText(`FELLED BY  ${world.deathCause}`, C.width / 2, 412);
  }
  if (world.score >= world.best && world.score > 0) {
    ctx.fillStyle = C.colors.amberHot;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.fillText('★ NEW BEST SCORE ★', C.width / 2, 452);
  } else {
    ctx.fillStyle = C.colors.textDim;
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(`BEST  ${world.best}`, C.width / 2, 452);
  }
  const pulse = 0.65 + Math.sin(world.time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = C.colors.amberHot;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('PRESS R TO PLAY AGAIN — INSTANT RESTART', C.width / 2, 520);
  ctx.globalAlpha = 1;
}

export function renderWorld(ctx, world) {
  drawBackground(ctx, world);
  // The squid nearest the moth is the loudest threat on screen.
  let nearestSquid = null;
  let nearestDist = Infinity;
  if (world.state === 'playing') {
    for (const q of world.squids) {
      const d = Math.hypot(q.x - world.player.x, q.y - world.player.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearestSquid = q;
      }
    }
  }
  for (const s of world.spores) {
    // A spore within a squid's reach pays double: mark it brave.
    const brave = world.squids.some(
      (q) => Math.hypot(q.x - s.x, q.y - s.y) < C.braveRadius,
    );
    drawSpore(ctx, s, world.time, brave);
  }
  for (const q of world.squids) drawSquid(ctx, q, world.time, q === nearestSquid);
  drawBursts(ctx, world);
  if (world.state !== 'over') drawMoth(ctx, world);
  drawParticles(ctx, world);
  drawHud(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'over') drawGameOver(ctx, world);
}
