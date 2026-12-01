// Seeded randomness for EMBER TIDE. A fixed seed replays the same reef,
// which is what the screenshot staging hook leans on.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length)];
}

export function randomInRange(random, min, max) {
  return min + random() * (max - min);
}

export function randomAngle(random) {
  return random() * Math.PI * 2;
}
