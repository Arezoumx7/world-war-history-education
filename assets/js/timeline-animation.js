/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2
 * Timeline Animation Controller
 * Animasi garis waktu dengan stage peristiwa, progress, dan kontrol lengkap.
 * ============================================================================
 */

class TimelineAnimation {
  constructor() {
    this.phases = [];
    this.currentPhaseIndex = 0;
    this.isPlaying = false;
    this.finished = false;
    this.elapsed = 0;
    this.lastFrame = 0;
    this.rafId = null;
    this.baseDuration = 7000; // ms per fase pada kecepatan 1x
    this.speed = 1;

    this.container = null;
    this.stage = null;
    this.progressFill = null;
    this.playBtn = null;
    this.rail = null;
    this.counter = null;

    this.tick = this.tick.bind(this);
  }

  get duration() {
    return Math.max(1200, this.baseDuration / this.speed);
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

  async init(container = null) {
    const data = this.getData();
    if (!data || !Array.isArray(data.phases) || data.phases.length === 0) {
      console.error('[TimelineAnimation] ARCHIVE_DATA tidak tersedia.');
      return;
    }

    this.stop();
    this.container = container || document.getElementById('timeline-animation-container');
    if (!this.container) return;

    this.phases = data.phases;
    this.currentPhaseIndex = 0;
    this.elapsed = 0;
    this.finished = false;

    this.render();
    this.updateStage();
  }

  render() {
    const phaseOptions = this.phases
      .map((phase, index) => `
        <button type="button" class="ta-node" data-ta-index="${index}">
          <span class="ta-node-dot"></span>
          <span class="ta-node-year">${phase.period || ''}</span>
          <span class="ta-node-label">${phase.title || ''}</span>
        </button>
      `)
      .join('');

    this.container.innerHTML = `
      <div class="ta-shell">
        <div class="ta-stage" data-ta-stage>
          <div class="ta-stage-head">
            <span class="ta-chip" data-ta-chip>FASE 1</span>
            <span class="ta-period" data-ta-period></span>
          </div>
          <h3 class="ta-title" data-ta-title></h3>
          <p class="ta-summary" data-ta-summary></p>
          <div class="ta-events" data-ta-events></div>
          <div class="ta-progress">
            <div class="ta-progress-fill" data-ta-progress></div>
          </div>
        </div>

        <div class="ta-controls">
          <button type="button" class="btn btn-sm btn-ghost" data-ta="prev" title="Fase sebelumnya">◀</button>
          <button type="button" class="btn btn-sm btn-primary" data-ta="play">▶ Putar</button>
          <button type="button" class="btn btn-sm btn-ghost" data-ta="next" title="Fase berikutnya">▶</button>
          <button type="button" class="btn btn-sm btn-ghost" data-ta="restart" title="Mulai dari awal">⟲</button>
          <label class="ta-speed">
            Kecepatan
            <select data-ta-speed>
              <option value="0.75">0.75×</option>
              <option value="1" selected>1×</option>
              <option value="1.5">1.5×</option>
              <option value="2">2×</option>
            </select>
          </label>
          <span class="ta-counter" data-ta-counter>1 / ${this.phases.length}</span>
        </div>

        <div class="ta-rail" data-ta-rail>${phaseOptions}</div>
      </div>
    `;

    this.stage = this.container.querySelector('[data-ta-stage]');
    this.progressFill = this.container.querySelector('[data-ta-progress]');
    this.playBtn = this.container.querySelector('[data-ta="play"]');
    this.rail = this.container.querySelector('[data-ta-rail]');
    this.counter = this.container.querySelector('[data-ta-counter]');

    this.bindControls();
  }

  bindControls() {
    if (this._clickHandler) {
      this.container.removeEventListener('click', this._clickHandler);
    }

    this._clickHandler = (event) => {
      const actionBtn = event.target.closest('[data-ta]');
      if (actionBtn) {
        const action = actionBtn.dataset.ta;
        if (action === 'prev') this.previousPhase();
        else if (action === 'play') this.togglePlay();
        else if (action === 'next') this.nextPhase();
        else if (action === 'restart') this.restart();
        return;
      }

      const railBtn = event.target.closest('[data-ta-index]');
      if (railBtn) {
        this.goToPhase(Number(railBtn.dataset.taIndex));
      }
    };

    this.container.addEventListener('click', this._clickHandler);

    const speedSelect = this.container.querySelector('[data-ta-speed]');
    if (speedSelect) {
      speedSelect.addEventListener('change', () => {
        this.setSpeed(Number(speedSelect.value) || 1);
      });
    }
  }

  renderEvents(phase) {
    const eventsContainer = this.container.querySelector('[data-ta-events]');
    if (!eventsContainer) return;

    eventsContainer.innerHTML = '';
    const events = Array.isArray(phase.events) ? phase.events.slice(0, 3) : [];

    if (events.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'ta-event';
      empty.textContent = 'Tidak ada peristiwa kunci pada fase ini.';
      eventsContainer.appendChild(empty);
      return;
    }

    events.forEach((event, index) => {
      const item = document.createElement('div');
      item.className = 'ta-event';
      item.style.animationDelay = `${index * 70}ms`;

      const date = document.createElement('span');
      date.className = 'ta-event-date';
      date.textContent = event.date || '';

      const title = document.createElement('strong');
      title.className = 'ta-event-title';
      title.textContent = event.title || '';

      item.appendChild(date);
      item.appendChild(title);
      eventsContainer.appendChild(item);
    });
  }

  updateStage() {
    const phase = this.phases[this.currentPhaseIndex];
    if (!phase || !this.container) return;

    const chip = this.container.querySelector('[data-ta-chip]');
    const period = this.container.querySelector('[data-ta-period]');
    const title = this.container.querySelector('[data-ta-title]');
    const summary = this.container.querySelector('[data-ta-summary]');

    if (chip) chip.textContent = `FASE ${phase.id}`;
    if (period) period.textContent = phase.period || '';
    if (title) title.textContent = phase.title || '';
    if (summary) summary.textContent = phase.summary || '';

    this.renderEvents(phase);

    if (this.stage) {
      this.stage.classList.remove('is-changing');
      void this.stage.offsetWidth;
      this.stage.classList.add('is-changing');
    }

    this.updateRail();
    this.updateCounter();
    this.updateProgress(this.elapsed / this.duration);
    this.updatePlayButton();
  }

  updateRail() {
    if (!this.rail) return;
    this.rail.querySelectorAll('[data-ta-index]').forEach((node, index) => {
      node.classList.toggle('active', index === this.currentPhaseIndex);
      node.classList.toggle('visited', index < this.currentPhaseIndex);
    });
  }

  updateCounter() {
    if (this.counter) {
      this.counter.textContent = `${this.currentPhaseIndex + 1} / ${this.phases.length}`;
    }
  }

  updateProgress(ratio) {
    if (!this.progressFill) return;
    const value = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
    this.progressFill.style.width = `${value * 100}%`;
  }

  updatePlayButton() {
    if (!this.playBtn) return;

    if (this.isPlaying) {
      this.playBtn.textContent = '⏸ Jeda';
      this.playBtn.classList.remove('btn-primary');
      this.playBtn.classList.add('btn-ghost');
    } else if (this.finished) {
      this.playBtn.textContent = '↻ Ulangi';
      this.playBtn.classList.add('btn-primary');
      this.playBtn.classList.remove('btn-ghost');
    } else {
      this.playBtn.textContent = '▶ Putar';
      this.playBtn.classList.add('btn-primary');
      this.playBtn.classList.remove('btn-ghost');
    }
  }

  togglePlay() {
    if (this.isPlaying) this.pause();
    else this.play();
  }

  play() {
    if (this.phases.length === 0 || this.isPlaying) return;

    if (this.finished) {
      this.currentPhaseIndex = 0;
      this.elapsed = 0;
      this.finished = false;
      this.updateStage();
    }

    this.isPlaying = true;
    this.lastFrame = performance.now();
    this.updatePlayButton();

    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = requestAnimationFrame(this.tick);
    this.highlightPhase();
  }

  pause() {
    this.isPlaying = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.updatePlayButton();
  }

  stop() {
    this.isPlaying = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.elapsed = 0;
    this.finished = false;
    this.updateProgress(0);
    this.updatePlayButton();
  }

  finish() {
    this.isPlaying = false;
    this.finished = true;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.elapsed = this.duration;
    this.updateProgress(1);
    this.updatePlayButton();
    this.highlightPhase();
  }

  tick(now) {
    if (!this.isPlaying) return;

    if (!this.lastFrame) this.lastFrame = now;
    const delta = Math.max(0, now - this.lastFrame);
    this.lastFrame = now;
    this.elapsed += delta;

    const ratio = this.elapsed / this.duration;
    this.updateProgress(ratio);

    if (ratio >= 1) {
      if (this.currentPhaseIndex < this.phases.length - 1) {
        this.currentPhaseIndex += 1;
        this.elapsed = 0;
        this.updateStage();
        this.highlightPhase();
      } else {
        this.finish();
        return;
      }
    }

    this.rafId = requestAnimationFrame(this.tick);
  }

  nextPhase() {
    this.pause();
    this.currentPhaseIndex = (this.currentPhaseIndex + 1) % this.phases.length;
    this.elapsed = 0;
    this.finished = false;
    this.updateStage();
    this.highlightPhase();
  }

  previousPhase() {
    this.pause();
    this.currentPhaseIndex =
      (this.currentPhaseIndex - 1 + this.phases.length) % this.phases.length;
    this.elapsed = 0;
    this.finished = false;
    this.updateStage();
    this.highlightPhase();
  }

  goToPhase(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.phases.length) return;
    this.pause();
    this.currentPhaseIndex = index;
    this.elapsed = 0;
    this.finished = false;
    this.updateStage();
    this.highlightPhase();
  }

  restart() {
    this.pause();
    this.currentPhaseIndex = 0;
    this.elapsed = 0;
    this.finished = false;
    this.updateStage();
    this.play();
  }

  setSpeed(speed) {
    const previousDuration = this.duration;
    const ratio = previousDuration > 0 ? this.elapsed / previousDuration : 0;

    this.speed = Math.max(0.25, Math.min(4, speed || 1));
    this.elapsed = ratio * this.duration;

    if (this.isPlaying) this.lastFrame = performance.now();
    this.updateProgress(this.elapsed / this.duration);
  }

  highlightPhase() {
    const phase = this.phases[this.currentPhaseIndex];
    if (!phase) return;

    document.dispatchEvent(new CustomEvent('timelinePhaseChange', {
      detail: { phase, index: this.currentPhaseIndex }
    }));
  }

  destroy() {
    this.stop();
    if (this.container && this._clickHandler) {
      this.container.removeEventListener('click', this._clickHandler);
    }
    this._clickHandler = null;
    if (this.container) this.container.innerHTML = '';
    this.container = null;
    this.stage = null;
    this.progressFill = null;
    this.playBtn = null;
    this.rail = null;
    this.counter = null;
    this.phases = [];
  }
}

window.TimelineAnimation = new TimelineAnimation();
