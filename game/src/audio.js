// Gobble Getaway — tiny synthesised sound effects.
// One job: gobbles, jumps, thuds and jingles from WebAudio alone, no audio files.
// Everything is guarded: no gesture yet, or no AudioContext, means silence, never a crash.

export function createSound() {
  let context = null;
  let muted = false;

  function ensure() {
    if (muted || context) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
      muted = true;
    }
    return context;
  }

  function tone(startFrequency, endFrequency, seconds, type, volume, delay) {
    const audio = ensure();
    if (!audio) return;
    try {
      const when = audio.currentTime + (delay || 0);
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type || 'sine';
      oscillator.frequency.setValueAtTime(startFrequency, when);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), when + seconds);
      gain.gain.setValueAtTime(volume || 0.12, when);
      gain.gain.exponentialRampToValueAtTime(0.001, when + seconds);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(when);
      oscillator.stop(when + seconds + 0.02);
    } catch {
      // A blocked context stays silent; the game never depends on sound.
    }
  }

  function unlock() {
    const audio = ensure();
    if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
  }

  return {
    unlock,
    jump() {
      tone(280, 620, 0.14, 'sine', 0.1);
    },
    dash() {
      tone(500, 900, 0.1, 'triangle', 0.08);
    },
    corn() {
      tone(880, 1320, 0.09, 'sine', 0.1);
      tone(1320, 1760, 0.09, 'sine', 0.07, 0.07);
    },
    feather() {
      tone(660, 660, 0.1, 'triangle', 0.1);
      tone(990, 990, 0.12, 'triangle', 0.1, 0.1);
    },
    hit() {
      tone(160, 60, 0.25, 'sawtooth', 0.16);
    },
    gobble() {
      // Three quick descending clucks, the turkey's own voice.
      tone(420, 300, 0.07, 'square', 0.06);
      tone(380, 260, 0.07, 'square', 0.06, 0.09);
      tone(340, 220, 0.1, 'square', 0.06, 0.18);
    },
    caught() {
      tone(300, 90, 0.5, 'sawtooth', 0.14);
      tone(220, 70, 0.5, 'sawtooth', 0.12, 0.15);
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((note, i) => tone(note, note, 0.16, 'triangle', 0.11, i * 0.13));
    },
  };
}
