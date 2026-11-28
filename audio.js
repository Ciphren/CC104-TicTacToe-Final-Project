
export class SoundManager {
  constructor() {
    this.audioContext = null;
    this.masterGain = null;

    // User settings
    this.soundEffectsOn = true;
    this.volume = 0.7; // Default volume: 70%
  }

  // Initialize audio after the user's first interaction.
  init() {
    if (this.audioContext) {
      if (this.audioContext.state === "suspended") {
        this.audioContext.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.audioContext = new AudioCtx();

    // Controls the overall volume of all sound effects.
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = this.volume;
    this.masterGain.connect(this.audioContext.destination);
  }

  // Apply the current volume setting.
  applyVolume() {
    if (this.masterGain) {
      this.masterGain.gain.value = this.volume;
    }
  }

  // Set volume between 0 and 1.
  setVolume(value) {
    this.volume = Math.max(0, Math.min(1, value));
    this.applyVolume();
  }

  // Play one arcade-style note.
  playNote(frequency, startTime, duration, type = "square", peak = 0.25) {
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.005);
    gain.gain.setValueAtTime(peak, startTime + duration * 0.6);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  // Play a sliding arcade tone.
  playSlide(fromFreq, toFreq, startTime, duration, type = "square", peak = 0.25) {
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(fromFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(1, toFreq),
      startTime + duration
    );

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.005);
    gain.gain.setValueAtTime(peak, startTime + duration * 0.7);
    gain.gain.linearRampToValueAtTime(0, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  // -----------------------------------------
  // SOUND EFFECTS
  // -----------------------------------------

  // Sound when a player places X or O.
  playMove(player) {
    if (!this.soundEffectsOn) return;

    this.init();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;

    if (player === "X") {
      // Lower-pitched sound for X.
      this.playNote(329.63, now, 0.09, "square", 0.22);
      this.playNote(440, now + 0.05, 0.07, "square", 0.18);
    } else {
      // Higher-pitched sound for O.
      this.playNote(440, now, 0.09, "square", 0.22);
      this.playNote(587.33, now + 0.05, 0.07, "square", 0.18);
    }
  }

  // Victory sound.
  playWin() {
    if (!this.soundEffectsOn) return;

    this.init();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;

    const melody = [
      { f: 523.25, t: 0.0, d: 0.1 },
      { f: 659.25, t: 0.1, d: 0.1 },
      { f: 783.99, t: 0.2, d: 0.1 },
      { f: 1046.5, t: 0.3, d: 0.12 },
      { f: 1318.51, t: 0.42, d: 0.18 },
    ];

    melody.forEach(({ f, t, d }) => {
      this.playNote(f, now + t, d, "square", 0.24);
    });

    // Final victory chord.
    this.playNote(1046.5, now + 0.6, 0.28, "square", 0.22);
    this.playNote(1318.51, now + 0.6, 0.28, "triangle", 0.2);
  }

  // Draw / no-winner sound.
  playDraw() {
    if (!this.soundEffectsOn) return;

    this.init();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;
    const notes = [392.0, 349.23, 311.13, 293.66];

    notes.forEach((frequency, index) => {
      this.playNote(
        frequency,
        now + index * 0.12,
        0.11,
        "square",
        0.22
      );
    });
  }

  // Undo sound.
  playUndo() {
    if (!this.soundEffectsOn) return;

    this.init();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;

    this.playSlide(880, 220, now, 0.22, "square", 0.22);
  }

  // Restart / new game sound.
  playRestart() {
    if (!this.soundEffectsOn) return;

    this.init();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;

    this.playNote(440, now, 0.08, "square", 0.22);
    this.playNote(659.25, now + 0.08, 0.08, "square", 0.22);
    this.playNote(880, now + 0.16, 0.18, "square", 0.24);
  }

  // Button click sound.
  playClick() {
    if (!this.soundEffectsOn) return;

    this.init();
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;

    this.playNote(880, now, 0.04, "square", 0.16);
  }
}
