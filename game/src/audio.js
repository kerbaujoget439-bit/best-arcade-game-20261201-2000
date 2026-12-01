// Synthesised sound for EMBER TIDE: every blip is an oscillator, so the
// game ships no audio files and plays fully offline.
export function createAudio() {
  let context = null;
  let master = null;

  function ensureContext() {
    if (context) {
      if (context.state === 'suspended') void context.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.16;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freqStart, freqEnd, duration, type, volume) {
    if (!ensureContext() || !context || !master) return;
    try {
      const now = context.currentTime;
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Sound is garnish: a failed blip never stops the game.
    }
  }

  return {
    unlock() {
      ensureContext();
    },
    pickup(chain) {
      const base = 520 + Math.min(chain, 8) * 70;
      tone(base, base * 1.6, 0.12, 'sine', 0.5);
    },
    bravePickup() {
      tone(880, 1760, 0.16, 'triangle', 0.5);
    },
    burst() {
      tone(340, 90, 0.14, 'square', 0.28);
    },
    squidPop() {
      tone(220, 40, 0.2, 'sawtooth', 0.4);
    },
    hit() {
      tone(160, 45, 0.35, 'sawtooth', 0.55);
      tone(90, 30, 0.4, 'square', 0.35);
    },
    waveUp(wave) {
      tone(440 + wave * 20, 660 + wave * 20, 0.18, 'triangle', 0.4);
      setTimeout(() => tone(660 + wave * 20, 990 + wave * 20, 0.2, 'triangle', 0.35), 110);
    },
    gameOver() {
      tone(392, 392, 0.22, 'triangle', 0.45);
      setTimeout(() => tone(311, 311, 0.22, 'triangle', 0.45), 200);
      setTimeout(() => tone(233, 155, 0.5, 'triangle', 0.45), 400);
    },
  };
}
