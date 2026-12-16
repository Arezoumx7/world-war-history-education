/* ==========================================================================
   JEJAK PERANG: DETEKTIF SUMBER WW2
   Mesin Audio Prosedural (Web Audio API Synthesizer)
   Tanpa Ketergantungan File Audio Eksternal (Zero Missing Assets)
   ========================================================================== */

class ArchiveSoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.ambientNode = null;
    this.ambientGain = null;
    this.isAmbientPlaying = false;

    // Load mute preference from LocalStorage
    const savedMute = localStorage.getItem('jejak_perang_muted');
    if (savedMute !== null) {
      this.isMuted = savedMute === 'true';
    }

    this.bindGestureUnlock();
  }

  // Browser menahan AudioContext sampai ada gesture pengguna. Pasang
  // listener sekali agar suara typewriter/UI langsung aktif setelah klik
  // atau tombol keyboard pertama.
  bindGestureUnlock() {
    if (this.unlockBound) return;
    this.unlockBound = true;

    const unlock = () => {
      this.initContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.startAmbient();
    };

    ['pointerdown', 'keydown', 'touchstart'].forEach(eventName => {
      document.addEventListener(eventName, unlock, { once: true, passive: true });
    });

    // Hemat baterai: jeda ambient saat tab disembunyikan, lanjutkan saat kembali.
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx || !this.isAmbientPlaying) return;
      if (document.hidden) this.ctx.suspend().catch(() => {});
      else if (!this.isMuted) this.ctx.resume().catch(() => {});
    });
  }

  // Inisialisasi AudioContext pada interaksi pertama pengguna
  initContext() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    localStorage.setItem('jejak_perang_muted', this.isMuted);

    if (this.isMuted) {
      this.stopAmbient();
    } else {
      // Dipanggil dari klik tombol, jadi AudioContext boleh dibuat/dilanjutkan.
      this.startAmbient();
    }
    return this.isMuted;
  }

  // 0. Suara Latar (Ambient): ruang arsip yang sepi.
  // Dengung rendah (dua osilator sedikit tidak selaras) + desir angin
  // (noise berfilter low-pass dengan LFO lambat). Dibuat prosedural, tanpa MP3.
  startAmbient() {
    if (this.isMuted || this.isAmbientPlaying) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const nodes = [];

      const master = ctx.createGain();
      master.gain.setValueAtTime(0, t);
      master.gain.linearRampToValueAtTime(0.04, t + 3); // fade-in halus
      master.connect(ctx.destination);
      this.ambientGain = master;

      // Dengung rendah
      [55, 55.7, 82.4].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(i === 2 ? 0.25 : 0.5, t);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        nodes.push(osc);
      });

      // Desir angin: noise 4 detik yang diulang
      const len = ctx.sampleRate * 4;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(380, t);
      lp.Q.setValueAtTime(0.7, t);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.35, t);

      const lfo = ctx.createOscillator();
      const lfoDepth = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.07, t); // satu siklus ~14 detik
      lfoDepth.gain.setValueAtTime(160, t);
      lfo.connect(lfoDepth);
      lfoDepth.connect(lp.frequency);

      noise.connect(lp);
      lp.connect(windGain);
      windGain.connect(master);
      noise.start(t);
      lfo.start(t);
      nodes.push(noise, lfo);

      this.ambientNode = nodes;
      this.isAmbientPlaying = true;
    } catch (e) {
      this.isAmbientPlaying = false;
    }
  }

  stopAmbient() {
    if (!this.isAmbientPlaying || !this.ctx) return;

    const nodes = this.ambientNode || [];
    const master = this.ambientGain;
    this.isAmbientPlaying = false;
    this.ambientNode = null;
    this.ambientGain = null;

    try {
      const t = this.ctx.currentTime;
      if (master) {
        master.gain.cancelScheduledValues(t);
        master.gain.setValueAtTime(master.gain.value, t);
        master.gain.linearRampToValueAtTime(0, t + 0.4);
      }
      setTimeout(() => {
        nodes.forEach(n => { try { n.stop(); } catch (e) {} });
        if (master) { try { master.disconnect(); } catch (e) {} }
      }, 500);
    } catch (e) {}
  }

  // 1. Suara Ketukan Mesin Tik (Typewriter Strike)
  playTypewriter() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Pitch acak sedikit agar seperti tuts mesin tik asli
      const freq = 420 + Math.random() * 80;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(120, t + 0.04);

      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.05);
    } catch (e) {
      // Abaikan jika browser membatasi audio
    }
  }

  // 2. Suara Kertas Arsip / Flip Kartu (Paper Rustle)
  playPaperFlip() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.12;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      // Noise generator untuk tekstur gesekan kertas
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.4));
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, t);
      filter.Q.setValueAtTime(1.8, t);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      noise.start(t);
    } catch (e) {}
  }

  // 3. Suara Klik Antarmuka Halus (Vintage UI Click)
  playClick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, t);
      osc.frequency.exponentialRampToValueAtTime(200, t + 0.03);

      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.035);
    } catch (e) {}
  }

  // 4. Suara Benar / Jawaban Sukses (Warm Chime)
  playSuccess() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Kord Mayor Bersih)

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t + idx * 0.08);

        gain.gain.setValueAtTime(0, t + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.1, t + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + idx * 0.08);
        osc.stop(t + idx * 0.08 + 0.5);
      });
    } catch (e) {}
  }

  // 5. Suara Jawaban Salah / Kesalahan Arsip (Muted Tone)
  playWrong() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const notes = [220, 196]; // A3 -> G3

      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t + idx * 0.12);

        gain.gain.setValueAtTime(0.07, t + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.12 + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + idx * 0.12);
        osc.stop(t + idx * 0.12 + 0.26);
      });
    } catch (e) {}
  }

  // 6. Suara Pengungkapan Kasus / Misteri Terpecahkan (Mystery Solve Chime)
  playSolve() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const chords = [392.00, 493.88, 587.33, 739.99]; // G, B, D, F#

      chords.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + i * 0.07);

        gain.gain.setValueAtTime(0.08, t + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, t + i * 0.07 + 0.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(t + i * 0.07);
        osc.stop(t + i * 0.07 + 0.85);
      });
    } catch (e) {}
  }

  // 7. Gesekan Slider Kredibilitas
  playTick() {
    if (this.isMuted) return;
    this.initContext();
    if (!this.ctx) return;

    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(950, t);
      osc.frequency.exponentialRampToValueAtTime(400, t + 0.015);

      gain.gain.setValueAtTime(0.03, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.02);
    } catch (e) {}
  }
}

// Global Sound Instance
window.ArchiveAudio = new ArchiveSoundEngine();

