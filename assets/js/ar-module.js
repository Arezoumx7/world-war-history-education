/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2
 * Augmented Reality Module
 * Mode AR berbasis kamera (getUserMedia) + overlay rekonstruksi dokumen.
 * Jika kamera tidak tersedia, tersedia Mode Demo tanpa kamera.
 * ============================================================================
 */

class ARModule {
  constructor() {
    this.container = null;
    this.stream = null;
    this.videoEl = null;
    this.stageEl = null;
    this.hologramEl = null;
    this.statusEl = null;

    this.scanTimer = null;
    this.scanTimeout = null;
    this.scanning = false;
    this.hologramVisible = false;
    this.isARSupported = false;
    this.cameraToken = 0;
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
    this.container = container || document.getElementById('ar-container');
    if (!this.container) return;

    this.stopCamera();

    this.container.style.display = 'block';
    this.container.style.height = 'auto';
    this.container.style.minHeight = '0';
    this.container.style.background = 'transparent';

    this.isARSupported = Boolean(
      navigator.mediaDevices && navigator.mediaDevices.getUserMedia
    );

    this.renderLauncher();
  }

  renderLauncher(message = '', isError = false) {
    if (!this.container) return;

    this.stopCamera();

    const cameraAvailable = Boolean(
      navigator.mediaDevices && navigator.mediaDevices.getUserMedia
    );

    this.container.innerHTML = `
      <div class="ar-launcher">
        <div class="ar-launcher-visual">
          <div class="ar-launcher-phone">📱</div>
          <div class="ar-launcher-scan"></div>
        </div>
        <h3>Pindai Dokumen Arsip</h3>
        <p>
          Aktifkan kamera, lalu arahkan ke QR code dokumen arsip. Rekonstruksi
          dokumen sejarah akan muncul sebagai lapisan AR di layar.
        </p>
        <div class="ar-launcher-actions">
          <button type="button" class="btn btn-primary btn-sm" data-ar-start ${cameraAvailable ? '' : 'disabled'}>
            📷 Aktifkan Kamera
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-ar-demo>
            🖥 Mode Demo
          </button>
        </div>
        ${message ? `<div class="ar-message ${isError ? 'is-error' : ''}">${this.escapeHTML(message)}</div>` : ''}
        ${!cameraAvailable ? '<div class="ar-message is-error">Kamera tidak tersedia di browser ini. Gunakan Mode Demo.</div>' : ''}
        <small class="ar-privacy">
          🔒 Kamera diproses sepenuhnya di perangkat Anda. Tidak ada gambar yang dikirim ke server.
        </small>
      </div>
    `;

    const startBtn = this.container.querySelector('[data-ar-start]');
    const demoBtn = this.container.querySelector('[data-ar-demo]');

    if (startBtn) startBtn.addEventListener('click', () => this.startCamera());
    if (demoBtn) demoBtn.addEventListener('click', () => this.showDemo());
  }

  async startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.renderLauncher(
        'Browser ini tidak mendukung akses kamera. Gunakan Chrome/Edge terbaru melalui HTTPS atau localhost.',
        true
      );
      return;
    }

    this.stopCamera();
    const token = ++this.cameraToken;

    this.renderCameraUI('Meminta izin kamera…');

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
    } catch (error) {
      if (token !== this.cameraToken) return;

      // Coba lagi tanpa constraint menghindari OverconstrainedError.
      if (error && (error.name === 'OverconstrainedError' || error.name === 'ConstraintNotSatisfiedError')) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
        } catch (secondError) {
          if (token !== this.cameraToken) return;
          this.renderLauncher(this.describeCameraError(secondError), true);
          return;
        }
      } else {
        this.renderLauncher(this.describeCameraError(error), true);
        return;
      }
    }

    // Pengguna menutup panel / memilih mode lain saat izin masih diproses.
    if (token !== this.cameraToken) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }

    this.stream = stream;
    this.renderCameraUI('Kamera aktif · arahkan ke QR code arsip');

    if (!this.videoEl) return;

    this.videoEl.srcObject = stream;

    try {
      await this.videoEl.play();
    } catch (error) {
      console.warn('[ARModule] video.play gagal:', error);
    }

    this.startAutoScan();

    const hasDetector = 'BarcodeDetector' in window;
    this.setStatus(
      hasDetector
        ? 'Kamera aktif. Pemindaian QR berjalan otomatis — atau tekan tombol pindai.'
        : 'Kamera aktif. Pemindaian QR otomatis tidak didukung browser ini — gunakan tombol “Pindai Rekonstruksi”.'
    );
  }

  describeCameraError(error) {
    const name = error && error.name ? error.name : '';

    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'Izin kamera ditolak. Izinkan akses kamera melalui ikon di address bar, lalu coba lagi.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'Kamera tidak ditemukan pada perangkat ini. Gunakan Mode Demo untuk melihat simulasi AR.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.';
    }
    if (name === 'SecurityError') {
      return 'Akses kamera diblokir. Jalankan aplikasi melalui HTTPS atau localhost.';
    }
    return 'Kamera tidak dapat diaktifkan. Periksa izin kamera lalu coba lagi.';
  }

  renderCameraUI(statusMessage = '') {
    if (!this.container) return;

    const record = this.getHologramRecord();

    this.container.innerHTML = `
      <div class="ar-live">
        <div class="ar-stage" data-ar-stage>
          <video data-ar-video autoplay playsinline muted></video>

          <div class="ar-overlay">
            <div class="ar-frame">
              <span class="ar-corner tl"></span>
              <span class="ar-corner tr"></span>
              <span class="ar-corner bl"></span>
              <span class="ar-corner br"></span>
            </div>

            <div class="ar-crosshair" aria-hidden="true"></div>
            <div class="ar-scanline" aria-hidden="true"></div>

            <div class="ar-holo" data-ar-holo>
              <div class="ar-holo-head">
                <span>REKONSTRUKSI ARSIP</span>
                <span data-ar-holo-tag></span>
              </div>
              <h4 data-ar-holo-title></h4>
              <div class="ar-holo-meta" data-ar-holo-meta></div>
              <p data-ar-holo-desc></p>
              <div class="ar-holo-lines" aria-hidden="true">
                <span></span><span></span><span></span>
              </div>
            </div>

            <div class="ar-stage-label" data-ar-stage-label>
              Arahkan kamera ke QR code arsip
            </div>
          </div>
        </div>

        <div class="ar-live-actions">
          <button type="button" class="btn btn-primary btn-sm" data-ar-scan>
            🔍 Pindai Rekonstruksi
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-ar-stop>
            ■ Hentikan Kamera
          </button>
          <button type="button" class="btn btn-ghost btn-sm" data-ar-demo>
            🖥 Mode Demo
          </button>
        </div>

        <div class="ar-status" data-ar-status role="status">${this.escapeHTML(statusMessage)}</div>
      </div>
    `;

    this.videoEl = this.container.querySelector('[data-ar-video]');
    this.stageEl = this.container.querySelector('[data-ar-stage]');
    this.hologramEl = this.container.querySelector('[data-ar-holo]');
    this.statusEl = this.container.querySelector('[data-ar-status]');

    const titleEl = this.container.querySelector('[data-ar-holo-title]');
    const tagEl = this.container.querySelector('[data-ar-holo-tag]');
    const metaEl = this.container.querySelector('[data-ar-holo-meta]');
    const descEl = this.container.querySelector('[data-ar-holo-desc]');

    if (titleEl) titleEl.textContent = record.title;
    if (tagEl) tagEl.textContent = record.tag;
    if (metaEl) metaEl.textContent = record.meta;
    if (descEl) descEl.textContent = record.desc;

    const scanBtn = this.container.querySelector('[data-ar-scan]');
    const stopBtn = this.container.querySelector('[data-ar-stop]');
    const demoBtn = this.container.querySelector('[data-ar-demo]');

    if (scanBtn) scanBtn.addEventListener('click', () => this.scanNow());
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        this.stopCamera();
        this.renderLauncher('Kamera dihentikan. Anda dapat mengaktifkannya kembali kapan saja.');
      });
    }
    if (demoBtn) demoBtn.addEventListener('click', () => this.showDemo());
  }

  getHologramRecord() {
    const data = this.getData();
    const phases = data && Array.isArray(data.phases) ? data.phases : [];
    const phase = phases[2] || phases[0] || null;
    const events = phase && Array.isArray(phase.events) ? phase.events : [];
    const event = events[1] || events[0] || null;

    return {
      tag: phase ? phase.title : 'ARSIP DIGITAL',
      title: event ? event.title : (phase ? phase.title : 'Dokumen Arsip Sejarah'),
      meta: [event && event.date, event && event.location].filter(Boolean).join(' · '),
      desc: (event && event.summary) || (phase && phase.summary) || 'Rekonstruksi dokumen arsip Perang Dunia II.'
    };
  }

  startAutoScan() {
    this.stopAutoScan();

    if (!('BarcodeDetector' in window) || !this.videoEl) return;

    let detector;
    try {
      detector = new window.BarcodeDetector({ formats: ['qr_code'] });
    } catch (error) {
      return;
    }

    this.scanTimer = setInterval(async () => {
      if (this.scanning || this.hologramVisible) return;
      if (!this.videoEl || this.videoEl.readyState < 2) return;

      try {
        const codes = await detector.detect(this.videoEl);
        if (codes && codes.length > 0) {
          const value = codes[0].rawValue || 'QR code';
          this.revealHologram('QR code terdeteksi: ' + String(value).slice(0, 60));
        }
      } catch (error) {
        // Deteksi gagal pada frame ini; coba lagi pada interval berikutnya.
      }
    }, 900);
  }

  stopAutoScan() {
    if (this.scanTimer) {
      clearInterval(this.scanTimer);
      this.scanTimer = null;
    }
    if (this.scanTimeout) {
      clearTimeout(this.scanTimeout);
      this.scanTimeout = null;
    }
  }

  scanNow() {
    if (this.scanning) return;

    this.scanning = true;
    if (this.stageEl) this.stageEl.classList.add('is-scanning');
    this.setStatus('Memindai bidang pandang kamera…');

    this.scanTimeout = setTimeout(() => {
      this.scanning = false;
      if (this.stageEl) this.stageEl.classList.remove('is-scanning');
      this.revealHologram('Rekonstruksi dokumen berhasil dimunculkan.');
    }, 1400);
  }

  revealHologram(message) {
    if (!this.hologramEl || this.hologramVisible) {
      if (message) this.setStatus(message);
      return;
    }

    this.hologramVisible = true;
    this.hologramEl.classList.add('is-visible');
    if (this.stageEl) this.stageEl.classList.add('has-target');

    const label = this.container && this.container.querySelector('[data-ar-stage-label]');
    if (label) label.textContent = 'Rekonstruksi arsip ditemukan';

    if (message) this.setStatus(message);
  }

  setStatus(message) {
    if (this.statusEl) this.statusEl.textContent = message;
  }

  showDemo() {
    if (!this.container) return;

    this.stopCamera();

    const record = this.getHologramRecord();

    this.container.innerHTML = `
      <div class="ar-demo">
        <div class="ar-demo-label">📡 SIMULASI AR · REKONSTRUKSI DOKUMEN</div>
        <div class="ar-demo-stage">
          <div class="ar-demo-ring"></div>
          <div class="ar-demo-doc">
            <span class="ar-demo-stamp">RAHASIA</span>
            <h4>${this.escapeHTML(record.title)}</h4>
            <div class="ar-demo-lines">
              <span></span><span></span><span></span><span></span>
            </div>
            <small>ARSIP DIGITAL · IFB-303</small>
          </div>
        </div>
        <p class="ar-demo-note">
          Ini adalah simulasi visual tanpa kamera. Untuk mode kamera, kembali ke
          pemindai lalu pilih “Aktifkan Kamera”.
        </p>
        <div class="ar-demo-actions">
          <button type="button" class="btn btn-sm btn-primary" data-ar-camera>
            📷 Coba Kamera
          </button>
          <button type="button" class="btn btn-sm btn-ghost" data-ar-reset>
            ← Kembali ke Pemindai
          </button>
        </div>
      </div>
    `;

    const resetBtn = this.container.querySelector('[data-ar-reset]');
    const cameraBtn = this.container.querySelector('[data-ar-camera]');

    if (resetBtn) resetBtn.addEventListener('click', () => this.renderLauncher());
    if (cameraBtn) cameraBtn.addEventListener('click', () => this.startCamera());
  }

  stopCamera() {
    this.cameraToken += 1;
    this.stopAutoScan();
    this.scanning = false;
    this.hologramVisible = false;

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    if (this.videoEl) {
      try {
        this.videoEl.pause();
        this.videoEl.srcObject = null;
      } catch (error) {
        // diabaikan
      }
    }

    this.videoEl = null;
    this.stageEl = null;
    this.hologramEl = null;
    this.statusEl = null;
  }

  // Dipanggil saat panel ditutup / pengguna berpindah halaman.
  stop() {
    this.stopCamera();
  }

  destroy() {
    this.stopCamera();
    if (this.container) this.container.innerHTML = '';
    this.container = null;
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

window.ARModule = new ARModule();
