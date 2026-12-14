/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2
 * Voice Narration Module
 * Narasi sejarah dengan Web Speech API + kontrol pemutaran lengkap.
 * ============================================================================
 */

class VoiceNarration {
  constructor() {
    this.synth = window.speechSynthesis || null;
    this.speakers = [];
    this.currentUtterance = null;
    this.isSpeaking = false;
    this.isPaused = false;

    this.language = 'id-ID';
    this.rate = 0.95;
    this.pitch = 1.0;
    this.volume = 1.0;
    this.selectedVoiceURI = '';

    this.container = null;
    this.phases = [];
    this.currentPhaseIndex = 0;

    this.currentText = '';
    this.segments = [];
    this.activeSegmentIndex = -1;

    this._speechToken = 0;
    this._fallbackTimer = null;
    this._fallbackStartedAt = 0;
    this._fallbackProgress = 0;
    this._boundarySeen = false;
    this._autoPlayed = false;

    if (this.synth && typeof this.synth.addEventListener === 'function') {
      this.synth.addEventListener('voiceschanged', () => {
        this.refreshVoices();
        if (this.container) this.populateVoiceOptions();
      });
    }
  }

  get supported() {
    return Boolean(this.synth) &&
      typeof window.SpeechSynthesisUtterance !== 'undefined';
  }

  getData() {
    if (window.ARCHIVE_DATA) return window.ARCHIVE_DATA;
    try {
      if (typeof ARCHIVE_DATA !== 'undefined') return ARCHIVE_DATA;
    } catch (error) {
      // diabaikan
    }
    return null;
  }

  refreshVoices() {
    if (!this.synth || typeof this.synth.getVoices !== 'function') return [];
    const voices = this.synth.getVoices() || [];
    if (voices.length > 0) this.speakers = voices;
    return this.speakers;
  }

  async initVoices() {
    this.refreshVoices();
    if (this.speakers.length > 0 || !this.synth) return this.speakers;

    return new Promise((resolve) => {
      let done = false;

      const finish = () => {
        if (done) return;
        done = true;
        this.refreshVoices();
        if (this.synth && typeof this.synth.removeEventListener === 'function') {
          this.synth.removeEventListener('voiceschanged', onChange);
        }
        resolve(this.speakers);
      };

      const onChange = () => {
        this.refreshVoices();
        if (this.speakers.length > 0) finish();
      };

      if (typeof this.synth.addEventListener === 'function') {
        this.synth.addEventListener('voiceschanged', onChange);
      }
      setTimeout(finish, 1500);
    });
  }

  init(container = null, options = {}) {
    const data = this.getData();
    this.container = container || document.getElementById('voice-narration-container');

    if (!this.container) return;
    if (!data || !Array.isArray(data.phases) || data.phases.length === 0) {
      this.container.innerHTML =
        '<div style="padding:18px;color:#8A2A1F;">Data fase sejarah tidak tersedia.</div>';
      return;
    }

    this.stop();
    this.phases = data.phases;
    this.currentPhaseIndex = Math.max(
      0,
      Math.min(this.phases.length - 1, Number(options.phaseIndex) || 0)
    );
    this._autoPlayed = false;

    this.render();
    this.populatePhaseOptions();
    this.populateVoiceOptions();
    this.updatePreview();

    if (this.supported) {
      this.initVoices().then(() => {
        if (this.container) this.populateVoiceOptions();
      });
    }

    if (options.autoPlay && this.supported) {
      this._autoPlayed = true;
      this.play();
    }
  }

  render() {
    const supported = this.supported;

    this.container.innerHTML = `
      <div class="voice-panel">
        <div class="voice-head">
          <span class="voice-badge" data-voice-badge>${supported ? 'SIAP' : 'TIDAK DIDUKUNG'}</span>
          <span class="voice-support" data-voice-support>
            ${supported
              ? 'Web Speech API tersedia di browser ini.'
              : 'Browser ini tidak mendukung Web Speech API. Coba Chrome, Edge, atau Safari terbaru.'}
          </span>
        </div>

        <div class="voice-settings">
          <label class="voice-field" for="voice-phase-select">
            <span>Fase Sejarah</span>
            <select data-voice-phase id="voice-phase-select"></select>
          </label>

          <label class="voice-field" for="voice-voice-select">
            <span>Suara</span>
            <select data-voice-voice id="voice-voice-select">
              <option value="">Default (Bahasa Indonesia)</option>
            </select>
          </label>

          <label class="voice-field" for="voice-rate">
            <span>Kecepatan <b data-voice-rate-label>0.95×</b></span>
            <input type="range" id="voice-rate" data-voice-rate min="0.6" max="1.5" step="0.05" value="0.95">
          </label>
        </div>

        <div class="voice-actions">
          <button type="button" class="btn btn-primary btn-sm" data-voice-action="play" ${supported ? '' : 'disabled'}>
            ▶ Putar Narasi
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-voice-action="pause" disabled>⏸ Jeda</button>
          <button type="button" class="btn btn-ghost btn-sm" data-voice-action="resume" disabled>▶ Lanjut</button>
          <button type="button" class="btn btn-ghost btn-sm" data-voice-action="stop" disabled>⏹ Stop</button>
        </div>

        <div class="voice-reader">
          <div class="voice-progress"><div class="voice-progress-fill" data-voice-progress></div></div>
          <div class="voice-text" data-voice-text></div>
        </div>

        <p class="voice-hint" data-voice-hint>
          Narasi dibacakan oleh mesin Text-to-Speech perangkat Anda. Tidak ada audio yang diunduh.
        </p>
      </div>
    `;

    this.textEl = this.container.querySelector('[data-voice-text]');
    this.progressEl = this.container.querySelector('[data-voice-progress]');
    this.badgeEl = this.container.querySelector('[data-voice-badge]');
    this.hintEl = this.container.querySelector('[data-voice-hint]');

    this.bindControls();
    this.syncControls();
  }

  bindControls() {
    const playBtn = this.container.querySelector('[data-voice-action="play"]');
    const pauseBtn = this.container.querySelector('[data-voice-action="pause"]');
    const resumeBtn = this.container.querySelector('[data-voice-action="resume"]');
    const stopBtn = this.container.querySelector('[data-voice-action="stop"]');
    const phaseSelect = this.container.querySelector('[data-voice-phase]');
    const voiceSelect = this.container.querySelector('[data-voice-voice]');
    const rateInput = this.container.querySelector('[data-voice-rate]');
    const rateLabel = this.container.querySelector('[data-voice-rate-label]');

    if (playBtn) playBtn.addEventListener('click', () => this.play());
    if (pauseBtn) pauseBtn.addEventListener('click', () => this.pause());
    if (resumeBtn) resumeBtn.addEventListener('click', () => this.resume());
    if (stopBtn) stopBtn.addEventListener('click', () => this.stop());

    if (phaseSelect) {
      phaseSelect.addEventListener('change', () => {
        this.stop();
        this.currentPhaseIndex = Number(phaseSelect.value) || 0;
        this.updatePreview();
      });
    }

    if (voiceSelect) {
      voiceSelect.addEventListener('change', () => {
        this.selectedVoiceURI = voiceSelect.value;
      });
    }

    if (rateInput) {
      rateInput.addEventListener('input', () => {
        this.setRate(Number(rateInput.value));
        if (rateLabel) rateLabel.textContent = `${this.rate.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')}×`;
      });
    }
  }

  populatePhaseOptions() {
    const select = this.container.querySelector('[data-voice-phase]');
    if (!select) return;

    select.innerHTML = this.phases
      .map((phase, index) => `
        <option value="${index}" ${index === this.currentPhaseIndex ? 'selected' : ''}>
          Fase ${phase.id}: ${this.escapeHTML(phase.title)} (${this.escapeHTML(phase.period || '')})
        </option>
      `)
      .join('');
  }

  populateVoiceOptions() {
    if (!this.container) return;
    this.refreshVoices();

    const select = this.container.querySelector('[data-voice-voice]');
    if (!select) return;

    const previous = this.selectedVoiceURI || select.value;
    const voices = [...this.speakers].sort((a, b) => {
      const score = (voice) => {
        const lang = String(voice.lang || '').toLowerCase();
        if (lang.startsWith('id')) return 0;
        if (lang.startsWith('en')) return 1;
        return 2;
      };
      return score(a) - score(b) || String(a.name).localeCompare(String(b.name));
    });

    const options = ['<option value="">Default (Bahasa Indonesia)</option>'];
    voices.forEach(voice => {
      options.push(
        `<option value="${this.escapeHTML(voice.voiceURI)}">${this.escapeHTML(voice.name)} (${this.escapeHTML(voice.lang)})</option>`
      );
    });
    select.innerHTML = options.join('');

    if (previous && voices.some(voice => voice.voiceURI === previous)) {
      select.value = previous;
      this.selectedVoiceURI = previous;
    }

    const hasIndonesian = voices.some(voice =>
      String(voice.lang || '').toLowerCase().startsWith('id')
    );

    if (this.hintEl) {
      if (!this.supported) {
        this.hintEl.textContent =
          'Text-to-Speech tidak tersedia. Gunakan Chrome, Edge, atau Safari terbaru untuk mendengarkan narasi.';
      } else if (voices.length === 0) {
        this.hintEl.textContent =
          'Mesin suara belum termuat. Narasi tetap dapat diputar dengan suara default browser.';
      } else if (!hasIndonesian) {
        this.hintEl.textContent =
          'Suara Bahasa Indonesia belum terpasang. Narasi tetap dapat diputar dengan suara default, tetapi pelafalannya bisa kurang tepat. Di Windows, tambahkan suara Indonesia melalui Settings → Time & Language → Speech → Add voices.';
      } else {
        this.hintEl.textContent =
          'Narasi dibacakan oleh mesin Text-to-Speech perangkat Anda. Tidak ada audio yang diunduh.';
      }
    }
  }

  getVoiceForLanguage(lang = 'id-ID') {
    this.refreshVoices();

    if (this.selectedVoiceURI) {
      const selected = this.speakers.find(voice => voice.voiceURI === this.selectedVoiceURI);
      if (selected) return selected;
    }

    const exact = this.speakers.find(voice => voice.lang === lang);
    if (exact) return exact;

    const family = String(lang).split('-')[0].toLowerCase();
    const familyMatch = this.speakers.find(
      voice => String(voice.lang || '').toLowerCase().startsWith(family)
    );
    if (familyMatch) return familyMatch;

    const nameMatch = this.speakers.find(
      voice => /indonesia/i.test(voice.name || '')
    );
    if (nameMatch) return nameMatch;

    // Jangan paksa suara asing untuk teks Indonesia. Biarkan browser memilih
    // suara default untuk utterance.lang (bisa jadi voice daring id-ID).
    if (family === 'id') return null;

    return this.speakers[0] || null;
  }

  buildPhaseText(phase) {
    if (!phase) return '';

    const intro = `Fase ${phase.id}: ${phase.title}. Periode ${phase.period}.`;
    const description = phase.description || phase.summary || '';
    const events = (phase.events || []).slice(0, 3).map(event => {
      return `${event.date || ''}. ${event.title || ''}. ${event.summary || ''}`;
    });
    const outro = `Demikian narasi untuk fase ${phase.id}, ${phase.title}.`;

    return [intro, description, ...events, outro]
      .filter(Boolean)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  splitSegments(text) {
    const segments = [];
    const regex = /[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g;
    let match;

    while ((match = regex.exec(text)) !== null) {
      if (!match[0].trim()) continue;
      segments.push({
        text: match[0],
        start: match.index,
        end: match.index + match[0].length
      });
    }

    if (segments.length === 0) {
      segments.push({ text, start: 0, end: text.length });
    }
    return segments;
  }

  updatePreview() {
    const phase = this.phases[this.currentPhaseIndex];
    if (!phase || !this.textEl) return;

    this.currentText = this.buildPhaseText(phase);
    this.segments = this.splitSegments(this.currentText);
    this.activeSegmentIndex = -1;

    this.textEl.innerHTML = '';
    this.segments.forEach((segment, index) => {
      const span = document.createElement('span');
      span.className = 'voice-sentence';
      span.dataset.index = String(index);
      span.textContent = segment.text;
      this.textEl.appendChild(span);
    });

    this.updateProgress(0);
  }

  updateProgress(ratio) {
    if (!this.progressEl) return;
    const value = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
    this.progressEl.style.width = `${value * 100}%`;
  }

  highlightSegmentByChar(charIndex) {
    if (!this.segments.length) return;

    let index = this.segments.findIndex(
      segment => charIndex >= segment.start && charIndex < segment.end
    );
    if (index === -1) index = this.segments.length - 1;

    if (index === this.activeSegmentIndex) return;
    this.activeSegmentIndex = index;

    this.textEl.querySelectorAll('.voice-sentence').forEach((span, spanIndex) => {
      span.classList.toggle('active', spanIndex === index);
    });

    const active = this.textEl.querySelector('.voice-sentence.active');
    if (active && this.textEl.scrollHeight > this.textEl.clientHeight) {
      active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  setBadge(state) {
    if (!this.badgeEl) return;
    const labels = {
      idle: 'SIAP',
      playing: 'MEMBACA',
      paused: 'DIJEDA',
      done: 'SELESAI',
      error: 'GAGAL',
      unsupported: 'TIDAK DIDUKUNG'
    };
    this.badgeEl.textContent = labels[state] || 'SIAP';
    this.badgeEl.dataset.state = state;
  }

  syncControls() {
    if (!this.container) return;

    const playBtn = this.container.querySelector('[data-voice-action="play"]');
    const pauseBtn = this.container.querySelector('[data-voice-action="pause"]');
    const resumeBtn = this.container.querySelector('[data-voice-action="resume"]');
    const stopBtn = this.container.querySelector('[data-voice-action="stop"]');

    const speaking = this.isSpeaking && !this.isPaused;
    const paused = this.isPaused;

    if (playBtn) playBtn.disabled = !this.supported || speaking;
    if (pauseBtn) pauseBtn.disabled = !this.supported || !speaking;
    if (resumeBtn) resumeBtn.disabled = !this.supported || !paused;
    if (stopBtn) stopBtn.disabled = !this.supported || (!speaking && !paused);
  }

  play() {
    if (!this.supported || !this.container) return Promise.resolve();

    const phase = this.phases[this.currentPhaseIndex];
    if (!phase) return Promise.resolve();

    const text = this.buildPhaseText(phase);
    if (!text) return Promise.resolve();

    this.stop();

    this.currentText = text;
    this.segments = this.splitSegments(text);
    this.updatePreviewTextFromCurrent();
    this.updateProgress(0);
    this.setBadge('playing');
    this.isSpeaking = true;
    this.isPaused = false;
    this.syncControls();

    const voice = this.getVoiceForLanguage(this.language);
    const token = ++this._speechToken;

    const options = {
      voice,
      rate: Math.max(0.5, Math.min(1.6, this.rate)),
      pitch: this.pitch,
      volume: this.volume,
      onstart: () => {
        if (token !== this._speechToken) return;
        this.isSpeaking = true;
        this.isPaused = false;
        this.setBadge('playing');
        this.syncControls();
        this.startFallbackProgress();
      },
      onboundary: (event) => {
        if (token !== this._speechToken) return;
        this._boundarySeen = true;
        this.stopFallbackProgress();
        const charIndex = Number(event.charIndex) || 0;
        this.highlightSegmentByChar(charIndex);
        this.updateProgress(charIndex / Math.max(1, this.currentText.length));
      },
      onend: () => {
        if (token !== this._speechToken) return;
        this.finishSpeech();
      },
      onerror: (event) => {
        if (token !== this._speechToken) return;

        const reason = String(event && event.error ? event.error : '');
        if (reason === 'interrupted' || reason === 'canceled') return;

        this.stopFallbackProgress();
        this.isSpeaking = false;
        this.isPaused = false;
        this.setBadge('error');
        this.syncControls();
        this.setHint(
          'Narasi gagal diputar. Pastikan suara perangkat aktif, lalu coba lagi.'
        );
      }
    };

    this._boundarySeen = false;
    this.currentUtterance = this.createUtterance(text, options);

    const startSpeaking = () => {
      if (token !== this._speechToken) return;
      try {
        this.synth.speak(this.currentUtterance);
      } catch (error) {
        console.warn('[VoiceNarration] speak gagal:', error);
        this.setBadge('error');
        this.isSpeaking = false;
        this.syncControls();
      }
    };

    // Chrome kadang mengabaikan utterance baru bila cancel() dan speak()
    // dipanggil tepat bersamaan.
    if (this.synth.speaking || this.synth.pending || this.synth.paused) {
      this.synth.cancel();
      setTimeout(startSpeaking, 90);
    } else {
      startSpeaking();
    }

    return Promise.resolve();
  }

  updatePreviewTextFromCurrent() {
    if (!this.textEl) return;

    this.activeSegmentIndex = -1;
    this.textEl.innerHTML = '';
    this.segments.forEach((segment, index) => {
      const span = document.createElement('span');
      span.className = 'voice-sentence';
      span.dataset.index = String(index);
      span.textContent = segment.text;
      this.textEl.appendChild(span);
    });

    this.startFallbackProgress();
  }

  createUtterance(text, options = {}) {
    if (!this.supported) return null;

    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = this.language;
    if (options.voice) utterance.voice = options.voice;
    utterance.rate = options.rate !== undefined ? options.rate : this.rate;
    utterance.pitch = options.pitch !== undefined ? options.pitch : this.pitch;
    utterance.volume = options.volume !== undefined ? options.volume : this.volume;

    if (typeof options.onstart === 'function') utterance.onstart = options.onstart;
    if (typeof options.onboundary === 'function') utterance.onboundary = options.onboundary;
    if (typeof options.onend === 'function') utterance.onend = options.onend;
    if (typeof options.onerror === 'function') utterance.onerror = options.onerror;

    return utterance;
  }

  startFallbackProgress(startRatio = 0) {
    this.stopFallbackProgress();
    if (!this.currentText) return;

    const estimatedMs = Math.max(
      2000,
      (this.currentText.length / 13.5) * 1000 / Math.max(0.5, this.rate)
    );

    const ratio = Math.max(0, Math.min(0.985, Number(startRatio) || 0));
    this._fallbackProgress = ratio;
    this._fallbackStartedAt = performance.now() - ratio * estimatedMs;

    this._fallbackTimer = setInterval(() => {
      if (!this.isSpeaking || this.isPaused) return;

      const elapsed = performance.now() - this._fallbackStartedAt;
      this._fallbackProgress = Math.min(0.985, elapsed / estimatedMs);

      if (!this._boundarySeen) {
        const charIndex = Math.floor(this._fallbackProgress * this.currentText.length);
        this.highlightSegmentByChar(charIndex);
        this.updateProgress(this._fallbackProgress);
      }
    }, 250);
  }

  stopFallbackProgress() {
    if (this._fallbackTimer) {
      clearInterval(this._fallbackTimer);
      this._fallbackTimer = null;
    }
  }

  finishSpeech() {
    this.stopFallbackProgress();
    this.isSpeaking = false;
    this.isPaused = false;
    this.currentUtterance = null;
    this.setBadge('done');
    this.updateProgress(1);
    this.syncControls();
    this.clearActiveSegment();
  }

  clearActiveSegment() {
    this.activeSegmentIndex = -1;
    if (this.textEl) {
      this.textEl.querySelectorAll('.voice-sentence.active').forEach(span => {
        span.classList.remove('active');
      });
    }
  }

  pause() {
    if (!this.synth || !this.isSpeaking || this.isPaused) return;

    try {
      this.synth.pause();
    } catch (error) {
      console.warn('[VoiceNarration] pause gagal:', error);
    }

    this.isPaused = true;
    this.stopFallbackProgress();
    this.setBadge('paused');
    this.syncControls();
  }

  resume() {
    if (!this.synth || !this.isPaused) return;

    try {
      this.synth.resume();
    } catch (error) {
      console.warn('[VoiceNarration] resume gagal:', error);
    }

    this.isPaused = false;
    this.setBadge('playing');
    this.syncControls();

    // Lanjutkan estimasi progress dari posisi terakhir.
    if (this.currentText) {
      this.startFallbackProgress(this._fallbackProgress);
    }
  }

  stop() {
    this._speechToken += 1;
    this.stopFallbackProgress();
    this.clearActiveSegment();

    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (error) {
        // diabaikan
      }
    }

    this.isSpeaking = false;
    this.isPaused = false;
    this.currentUtterance = null;
    this.updateProgress(0);

    if (this.container) {
      if (this.supported) this.setBadge('idle');
      this.syncControls();
    }
  }

  setHint(message) {
    if (this.hintEl) this.hintEl.textContent = message;
  }

  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  setRate(rate) {
    this.rate = Math.max(0.5, Math.min(1.6, rate));
  }

  setLanguage(lang) {
    this.language = lang || 'id-ID';
  }

  speak(text, options = {}) {
    if (!this.supported) return Promise.reject(new Error('Speech synthesis not supported'));
    if (typeof text !== 'string' || text.trim() === '') {
      return Promise.reject(new Error('Invalid text input'));
    }

    return new Promise((resolve, reject) => {
      const utterance = this.createUtterance(text, {
        ...options,
        onend: () => {
          this.isSpeaking = false;
          this.isPaused = false;
          this.currentUtterance = null;
          if (typeof options.onend === 'function') options.onend();
          resolve();
        },
        onerror: (event) => {
          const reason = String(event && event.error ? event.error : '');
          if (reason === 'interrupted' || reason === 'canceled') {
            resolve();
            return;
          }
          if (typeof options.onerror === 'function') options.onerror(event);
          reject(event);
        }
      });

      this.currentUtterance = utterance;
      this.isSpeaking = true;
      this.isPaused = false;
      this.synth.speak(utterance);
    });
  }

  speakPhase(phase, options = {}) {
    if (!phase) return Promise.reject(new Error('No phase data'));

    const text = phase.narration ||
      `Fase ${phase.id}: ${phase.title}. ${phase.description || phase.summary || ''}`;

    return this.speak(text, {
      rate: 0.9,
      pitch: 1.05,
      ...options
    });
  }

  speakQuote(source, options = {}) {
    if (!source) return Promise.reject(new Error('No source data'));

    const quotes = [
      source.quote || source.kutipan || '',
      source.context || source.konteks || '',
      source.analysis || source.analisis || ''
    ].filter(Boolean);

    return this.speak(quotes.join('. '), {
      rate: 0.95,
      ...options
    });
  }

  async narrateCompletePhase(phaseIndex = 0) {
    const data = this.getData();
    const phase = data && data.phases ? data.phases[phaseIndex] : null;
    if (!phase) return;

    return this.speak(this.buildPhaseText(phase), {
      rate: 0.9,
      pitch: 1.05,
      volume: 0.95
    });
  }

  destroy() {
    this.stop();
    if (this.container) this.container.innerHTML = '';
    this.container = null;
    this.textEl = null;
    this.progressEl = null;
    this.badgeEl = null;
    this.hintEl = null;
  }

  escapeHTML(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

window.VoiceNarration = new VoiceNarration();
