(() => {
  "use strict";

  const MuseumAudio = {
    ctx: null,
    muted: false,

    ensureCtx() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    tone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
      const ac = this.ensureCtx();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration);
    },

    pickup() {
      this.tone(587.33, 0.09, "triangle", 0.09, 0);
      this.tone(880, 0.14, "triangle", 0.09, 0.06);
    },

    gem() {
      this.tone(783.99, 0.08, "sine", 0.08, 0);
      this.tone(1174.66, 0.16, "sine", 0.09, 0.05);
    },

    keycard() {
      this.tone(440, 0.07, "square", 0.05, 0);
      this.tone(659.25, 0.09, "triangle", 0.08, 0.05);
      this.tone(987.77, 0.14, "triangle", 0.08, 0.11);
    },

    switchHack() {
      this.tone(330, 0.06, "sawtooth", 0.05, 0);
      this.tone(493.88, 0.08, "triangle", 0.07, 0.05);
      this.tone(740, 0.14, "sine", 0.08, 0.1);
    },

    dash() {
      this.tone(320, 0.08, "sine", 0.06, 0);
      this.tone(520, 0.1, "triangle", 0.05, 0.03);
    },

    cameraWarn() {
      this.tone(920, 0.05, "square", 0.035, 0);
    },

    unlock() {
      this.tone(523.25, 0.1, "sine", 0.09, 0);
      this.tone(659.25, 0.1, "sine", 0.09, 0.09);
      this.tone(783.99, 0.18, "sine", 0.1, 0.18);
    },

    levelClear() {
      this.tone(523.25, 0.12, "triangle", 0.1, 0);
      this.tone(659.25, 0.12, "triangle", 0.1, 0.1);
      this.tone(783.99, 0.14, "triangle", 0.1, 0.2);
      this.tone(1046.5, 0.28, "triangle", 0.11, 0.3);
    },

    lose() {
      this.tone(240, 0.16, "sawtooth", 0.09, 0);
      this.tone(175, 0.28, "sawtooth", 0.09, 0.14);
    }
  };

  window.MuseumAudio = MuseumAudio;
})();
