/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2
 * Timeline Visualizer 3D - Menggunakan Three.js
 * ============================================================================
 * Catatan penting:
 * - JANGAN menyentuh objek THREE di constructor. Three.js dimuat secara
 *   dinamis saat init() dipanggil, sehingga `new THREE.Clock()` di
 *   constructor akan membuat seluruh file ini gagal dimuat.
 * - URL CDN r152 di cdnjs TIDAK ADA (404). Gunakan jsDelivr/unpkg.
 */

class Timeline3DVisualizer {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.world = null;
    this.meshes = [];
    this.phaseGroups = [];
    this.pickables = [];
    this.raycaster = null;
    this.pointer = null;

    this.clock = null;
    this.animationId = null;
    this.initialized = false;
    this.isAnimating = false;
    this._playing = false;

    this.container = null;
    this.infoPanel = null;
    this.resizeObserver = null;

    this.dragging = false;
    this.pointerStart = null;
    this.lastPointer = null;
    this.targetRotY = 0;

    this.init = this.init.bind(this);
  }

  static get CDN_URLS() {
    return [
      'https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js',
      'https://unpkg.com/three@0.152.2/build/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.152.2/three.min.js'
    ];
  }

  /**
   * Muat Three.js sekali saja, dengan beberapa CDN cadangan.
   * @returns {Promise<object>} window.THREE
   */
  static ensureThree() {
    if (window.THREE) return Promise.resolve(window.THREE);
    if (Timeline3DVisualizer._threePromise) {
      return Timeline3DVisualizer._threePromise;
    }

    const urls = Timeline3DVisualizer.CDN_URLS;

    Timeline3DVisualizer._threePromise = new Promise((resolve, reject) => {
      let index = 0;

      const tryNext = () => {
        if (index >= urls.length) {
          reject(new Error('Semua CDN Three.js gagal dimuat. Periksa koneksi internet.'));
          return;
        }

        const url = urls[index++];
        const script = document.createElement('script');
        script.src = url;
        script.async = true;

        script.onload = () => {
          if (window.THREE) {
            resolve(window.THREE);
          } else {
            script.remove();
            tryNext();
          }
        };

        script.onerror = () => {
          script.remove();
          tryNext();
        };

        document.head.appendChild(script);
      };

      tryNext();
    });

    // Jika gagal, izinkan percobaan ulang pada klik berikutnya.
    Timeline3DVisualizer._threePromise.catch(() => {
      Timeline3DVisualizer._threePromise = null;
    });

    return Timeline3DVisualizer._threePromise;
  }

  showStatus(message, isError = false) {
    if (!this.container) return;
    this.container.innerHTML = `
      <div style="
        display:flex; align-items:center; justify-content:center;
        width:100%; height:100%; min-height:220px; padding:24px;
        text-align:center; font-size:0.9rem; line-height:1.6;
        color:${isError ? '#F0B8AE' : '#F2EAD8'};
      ">${message}</div>
    `;
  }

  async init(container = null) {
    this.container = container || document.getElementById('timeline-3d-container');
    if (!this.container) {
      console.error('[Timeline3D] Container tidak ditemukan.');
      return;
    }

    // Sudah pernah diinisialisasi: cukup pastikan ukuran renderer benar.
    if (this.initialized && this.renderer) {
      this.onWindowResize();
      return;
    }

    this.container.style.position = 'relative';
    this.container.style.overflow = 'hidden';
    this.showStatus('⏳ Memuat mesin visualisasi 3D…');

    try {
      await Timeline3DVisualizer.ensureThree();
    } catch (error) {
      console.error('[Timeline3D]', error);
      this.showStatus(
        '⚠️ Gagal memuat pustaka Three.js.<br>' +
        'Pastikan perangkat terhubung ke internet, lalu klik kembali tombol "Mulai Timeline 3D".',
        true
      );
      return;
    }

    if (!window.THREE) {
      this.showStatus('⚠️ Pustaka Three.js tidak tersedia di browser ini.', true);
      return;
    }

    const data = window.ARCHIVE_DATA ||
      (typeof ARCHIVE_DATA !== 'undefined' ? ARCHIVE_DATA : null);

    if (!data || !Array.isArray(data.phases) || data.phases.length === 0) {
      this.showStatus('⚠️ Data fase sejarah belum termuat (ARCHIVE_DATA kosong).', true);
      return;
    }

    const width = Math.max(this.container.clientWidth || 0, 320);
    const height = Math.max(this.container.clientHeight || 0, 400);

    try {
      this.setupScene(width, height, data);
    } catch (error) {
      console.error('[Timeline3D] Gagal membuat scene:', error);
      this.showStatus(
        '⚠️ Browser ini tampaknya tidak mendukung WebGL.<br>' +
        'Coba aktifkan akselerasi perangkat keras atau gunakan browser lain.',
        true
      );
      return;
    }

    this.initialized = true;
    this.animate();
  }

  setupScene(width, height, data) {
    const THREE = window.THREE;

    this.container.innerHTML = '';
    this.container.style.display = 'block';

    // Scene & kamera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1c1a15);
    this.scene.fog = new THREE.Fog(0x1c1a15, 42, 80);

    this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    this.camera.position.set(0, 10, 24);
    this.camera.lookAt(0, 2, 0);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    // Cahaya
    this.scene.add(new THREE.AmbientLight(0xf2ead8, 0.65));

    const directionalLight = new THREE.DirectionalLight(0xfff3dc, 1.0);
    directionalLight.position.set(12, 18, 14);
    this.scene.add(directionalLight);

    const rimLight = new THREE.PointLight(0x8a2a1f, 1.1, 70);
    rimLight.position.set(-14, 6, -10);
    this.scene.add(rimLight);

    // Dunia (diputar saat pengguna men-drag)
    this.world = new THREE.Group();
    this.scene.add(this.world);

    this.clock = new THREE.Clock();
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    // Lantai grid
    const grid = new THREE.GridHelper(70, 35, 0x4a4336, 0x332e26);
    grid.position.y = -0.05;
    grid.material.opacity = 0.55;
    grid.material.transparent = true;
    this.world.add(grid);

    this.createTimeline(data);

    this.addControls();
    this.addInfoPanel();
    this.bindPointerEvents();
    this.observeResize();

    // Animasi masuk untuk penanda
    this.playAnimation();
  }

  createTimeline(data) {
    const THREE = window.THREE;
    const phases = data.phases;

    const colors = {
      parchment: 0xf2ead8,
      brick: 0x8a2a1f,
      brickLight: 0xc25a45,
      tan: 0xa89778,
      accent: 0x7cb87f
    };

    const spacing = 8;
    const startX = -((phases.length - 1) * spacing) / 2;

    // Jalur garis waktu sebagai tube agar terlihat tebal
    const curvePoints = phases.map((phase, index) =>
      new THREE.Vector3(startX + index * spacing, 0.35, 0)
    );

    if (curvePoints.length > 1) {
      const curve = new THREE.CatmullRomCurve3(curvePoints);
      const tubeGeometry = new THREE.TubeGeometry(curve, 120, 0.09, 8, false);
      const tubeMaterial = new THREE.MeshStandardMaterial({
        color: colors.brickLight,
        emissive: 0x3a0f0a,
        metalness: 0.35,
        roughness: 0.45
      });
      const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
      this.world.add(tube);
      this.meshes.push(tube);
    }

    phases.forEach((phase, index) => {
      const x = startX + index * spacing;
      this.createPhaseMarker(phase, x, colors, index);
    });
  }

  createPhaseMarker(phase, x, colors, index) {
    const THREE = window.THREE;
    const group = new THREE.Group();
    group.position.x = x;
    group.userData.phase = phase;
    group.userData.index = index;

    // Alas silinder
    const baseGeometry = new THREE.CylinderGeometry(0.95, 1.1, 0.42, 32);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x2a261f,
      metalness: 0.5,
      roughness: 0.5
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.21;
    group.add(base);

    // Cincin bercahaya
    const ringGeometry = new THREE.TorusGeometry(0.78, 0.07, 12, 40);
    const ringMaterial = new THREE.MeshBasicMaterial({ color: colors.brickLight });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.46;
    group.add(ring);

    // Tiang
    const poleGeometry = new THREE.CylinderGeometry(0.055, 0.055, 2.1, 12);
    const poleMaterial = new THREE.MeshStandardMaterial({
      color: colors.tan,
      metalness: 0.6,
      roughness: 0.35
    });
    const pole = new THREE.Mesh(poleGeometry, poleMaterial);
    pole.position.y = 1.5;
    group.add(pole);

    // Bola penanda (objek yang bisa diklik)
    const sphereGeometry = new THREE.SphereGeometry(0.38, 24, 24);
    const sphereMaterial = new THREE.MeshStandardMaterial({
      color: index === 0 ? colors.accent : colors.brickLight,
      emissive: index === 0 ? 0x1d4a24 : 0x3a0f0a,
      metalness: 0.3,
      roughness: 0.3
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    sphere.position.y = 2.7;
    sphere.userData.phase = phase;
    sphere.userData.isPickable = true;
    group.add(sphere);
    this.pickables.push(sphere);

    // Label judul fase (tinggi diselang-seling agar tidak bertumpuk)
    const label = this.createLabelSprite(phase);
    label.position.y = index % 2 === 0 ? 4.5 : 5.9;
    group.add(label);

    // Nomor fase di alas
    const numberSprite = this.createNumberSprite(index + 1);
    numberSprite.position.set(0, 0.9, 1.15);
    numberSprite.scale.set(0.85, 0.85, 1);
    group.add(numberSprite);

    this.world.add(group);
    this.phaseGroups.push(group);
    this.meshes.push(group);

    return group;
  }

  createLabelSprite(phase) {
    const THREE = window.THREE;
    const canvas = document.createElement('canvas');
    const width = 512;
    const height = 190;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');

    // Latar rounded rectangle
    const radius = 22;
    const padding = 6;
    ctx.beginPath();
    ctx.moveTo(padding + radius, padding);
    ctx.lineTo(width - padding - radius, padding);
    ctx.quadraticCurveTo(width - padding, padding, width - padding, padding + radius);
    ctx.lineTo(width - padding, height - padding - radius);
    ctx.quadraticCurveTo(width - padding, height - padding, width - padding - radius, height - padding);
    ctx.lineTo(padding + radius, height - padding);
    ctx.quadraticCurveTo(padding, height - padding, padding, height - padding - radius);
    ctx.lineTo(padding, padding + radius);
    ctx.quadraticCurveTo(padding, padding, padding + radius, padding);
    ctx.closePath();

    ctx.fillStyle = 'rgba(28, 26, 21, 0.92)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242, 234, 216, 0.35)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Judul
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F2EAD8';
    ctx.font = 'bold 40px Georgia, "Playfair Display", serif';

    const words = String(phase.title || '').split(' ');
    const lines = [];
    let line = '';

    words.forEach(word => {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > width - 70 && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);

    const lineHeight = 46;
    const titleBlockHeight = lines.length * lineHeight;
    let titleY = 40 + lineHeight / 2 + (titleBlockHeight <= lineHeight ? 8 : 0);

    if (lines.length === 1) titleY = 72;

    lines.forEach((text, i) => {
      ctx.fillText(text, width / 2, titleY + i * lineHeight);
    });

    // Periode
    ctx.fillStyle = '#D6A96A';
    ctx.font = '30px "Segoe UI", Arial, sans-serif';
    ctx.fillText(String(phase.period || ''), width / 2, height - 36);

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 4;
    texture.needsUpdate = true;

    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    });

    const sprite = new THREE.Sprite(material);
    const scale = 7.4;
    sprite.scale.set(scale, scale * (height / width), 1);
    sprite.userData.texture = texture;
    return sprite;
  }

  createNumberSprite(number) {
    const THREE = window.THREE;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.fillStyle = '#F2EAD8';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#8A2A1F';
    ctx.stroke();

    ctx.fillStyle = '#1C1A15';
    ctx.font = 'bold 66px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(number), 64, 68);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;

    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false
    });

    const sprite = new THREE.Sprite(material);
    sprite.userData.texture = texture;
    return sprite;
  }

  addControls() {
    const bar = document.createElement('div');
    bar.style.cssText = `
      position:absolute; top:12px; left:12px; z-index:3;
      display:flex; gap:8px; flex-wrap:wrap;
    `;
    bar.innerHTML = `
      <button type="button" data-t3d-action="play" style="
        background:#8A2A1F; color:#FFF8EC; border:0; border-radius:6px;
        padding:8px 14px; font-size:0.78rem; font-weight:600; cursor:pointer;
        font-family:inherit; box-shadow:0 3px 10px rgba(0,0,0,0.35);
      ">▶ Putar Animasi</button>
      <button type="button" data-t3d-action="reset" style="
        background:rgba(28,26,21,0.75); color:#F2EAD8;
        border:1px solid rgba(242,234,216,0.35); border-radius:6px;
        padding:8px 14px; font-size:0.78rem; font-weight:600; cursor:pointer;
        font-family:inherit;
      ">⟲ Reset Tampilan</button>
    `;

    this.container.appendChild(bar);

    bar.querySelector('[data-t3d-action="play"]').addEventListener('click', () => {
      this.playAnimation();
    });

    bar.querySelector('[data-t3d-action="reset"]').addEventListener('click', () => {
      this.resetView();
    });

    const hint = document.createElement('div');
    hint.style.cssText = `
      position:absolute; top:14px; right:14px; z-index:3;
      color:rgba(242,234,216,0.7); font-size:0.7rem; line-height:1.5;
      text-align:right; pointer-events:none; max-width:210px;
    `;
    hint.textContent = 'Drag untuk memutar · Scroll untuk zoom · Klik bola penanda untuk detail';
    this.container.appendChild(hint);
  }

  addInfoPanel() {
    const panel = document.createElement('div');
    panel.id = 'timeline-3d-info';
    panel.style.cssText = `
      position:absolute; left:12px; right:12px; bottom:12px; z-index:4;
      max-height:46%; overflow:auto; display:none;
      background:rgba(20,18,14,0.94);
      border:1px solid rgba(242,234,216,0.22);
      border-radius:10px; padding:16px 18px;
      color:#F2EAD8; font-family:inherit;
      box-shadow:0 10px 30px rgba(0,0,0,0.45);
      backdrop-filter: blur(4px);
    `;
    panel.addEventListener('click', (event) => {
      if (event.target.closest('[data-t3d-close]')) {
        panel.style.display = 'none';
      }
    });

    this.container.appendChild(panel);
    this.infoPanel = panel;
  }

  showPhaseInfo(phase) {
    if (!this.infoPanel || !phase) return;

    const events = Array.isArray(phase.events) ? phase.events : [];
    const eventItems = events.slice(0, 5).map(event => `
      <li style="margin-bottom:6px;">
        <strong style="color:#D6A96A;">${event.date || ''}</strong> — ${event.title || ''}
      </li>
    `).join('');

    this.infoPanel.innerHTML = `
      <button type="button" data-t3d-close style="
        position:absolute; top:8px; right:10px;
        background:transparent; border:0; color:#F2EAD8;
        font-size:1.1rem; cursor:pointer; line-height:1;
      " aria-label="Tutup">✕</button>
      <div style="font-size:0.72rem; letter-spacing:0.14em; text-transform:uppercase; color:#D6A96A; margin-bottom:4px;">
        Fase ${phase.id} · ${phase.period || ''}
      </div>
      <h4 style="margin:0 0 6px; font-family:Georgia, serif; font-size:1.15rem; color:#FFF8EC;">
        ${phase.title || ''}
      </h4>
      <p style="margin:0 0 10px; font-size:0.82rem; line-height:1.55; color:rgba(242,234,216,0.85);">
        ${phase.summary || ''}
      </p>
      ${eventItems ? `
        <div style="font-size:0.75rem; letter-spacing:0.08em; text-transform:uppercase; color:#D6A96A; margin-bottom:6px;">
          Peristiwa Kunci
        </div>
        <ul style="margin:0; padding-left:18px; font-size:0.8rem; line-height:1.5;">
          ${eventItems}
        </ul>
      ` : ''}
    `;

    this.infoPanel.style.display = 'block';
  }

  playAnimation() {
    const now = performance.now();
    this.phaseGroups.forEach((group, index) => {
      group.userData.animStart = now + index * 170;
      group.scale.setScalar(0.001);
    });
    this._playing = true;
  }

  resetView() {
    this.targetRotY = 0;
    if (this.world) this.world.rotation.set(0, 0, 0);
    if (this.camera) {
      this.camera.position.set(0, 10, 24);
      this.camera.lookAt(0, 2, 0);
    }
    if (this.phaseGroups.length) this.playAnimation();
  }

  bindPointerEvents() {
    const el = this.renderer.domElement;

    el.style.touchAction = 'none';
    el.style.cursor = 'grab';

    const updateRotation = (dx) => {
      this.targetRotY += dx * 0.006;
    };

    el.addEventListener('pointerdown', (event) => {
      this.dragging = true;
      el.style.cursor = 'grabbing';
      this.pointerStart = { x: event.clientX, y: event.clientY };
      this.lastPointer = { x: event.clientX, y: event.clientY };
      try {
        if (el.setPointerCapture && event.pointerId !== undefined) {
          el.setPointerCapture(event.pointerId);
        }
      } catch (error) {
        // Pointer sintetis / tidak aktif: abaikan.
      }
    });

    el.addEventListener('pointermove', (event) => {
      if (this.dragging && this.lastPointer) {
        const dx = event.clientX - this.lastPointer.x;
        updateRotation(dx);
        this.lastPointer = { x: event.clientX, y: event.clientY };
        return;
      }
      this.updateHover(event);
    });

    const stopDragging = (event) => {
      if (!this.dragging) return;
      this.dragging = false;
      el.style.cursor = 'grab';

      const start = this.pointerStart;
      if (start) {
        const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
        if (moved < 6) this.pickPhase(event);
      }
      this.pointerStart = null;
      this.lastPointer = null;
    };

    el.addEventListener('pointerup', stopDragging);
    el.addEventListener('pointercancel', stopDragging);
    el.addEventListener('pointerleave', () => {
      this.dragging = false;
      el.style.cursor = 'grab';
      this.clearHover();
    });

    el.addEventListener('wheel', (event) => {
      if (!this.camera) return;
      event.preventDefault();
      const nextZ = this.camera.position.z + Math.sign(event.deltaY) * 2.2;
      this.camera.position.z = Math.max(14, Math.min(55, nextZ));
      this.camera.lookAt(0, 2, 0);
    }, { passive: false });
  }

  setPointerFromEvent(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  getIntersectedPhase(event) {
    if (!this.raycaster || !this.camera || !this.pickables.length) return null;
    this.setPointerFromEvent(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);
    return hits.length ? hits[0].object : null;
  }

  updateHover(event) {
    const hit = this.getIntersectedPhase(event);
    this.clearHover();
    if (hit) {
      hit.scale.setScalar(1.25);
      this.renderer.domElement.style.cursor = 'pointer';
    }
  }

  clearHover() {
    if (!this.renderer) return;
    this.pickables.forEach(object => object.scale.setScalar(1));
    if (!this.dragging) this.renderer.domElement.style.cursor = 'grab';
  }

  pickPhase(event) {
    const hit = this.getIntersectedPhase(event);
    if (hit && hit.userData.phase) {
      this.showPhaseInfo(hit.userData.phase);
    }
  }

  observeResize() {
    this.onWindowResize();

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.onWindowResize());
      this.resizeObserver.observe(this.container);
    }
  }

  onWindowResize() {
    if (!this.renderer || !this.camera || !this.container) return;

    const width = Math.max(this.container.clientWidth || 0, 320);
    const height = Math.max(this.container.clientHeight || 0, 320);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    this.animationId = requestAnimationFrame(() => this.animate());

    if (!this.scene || !this.camera || !this.renderer || !this.world) return;

    const delta = this.clock ? Math.min(this.clock.getDelta(), 0.1) : 0.016;

    // Rotasi otomatis lembut saat tidak di-drag
    if (!this.dragging) {
      this.targetRotY += delta * 0.18;
    }
    this.world.rotation.y += (this.targetRotY - this.world.rotation.y) * 0.08;

    // Animasi masuk penanda
    if (this._playing) {
      const now = performance.now();
      let finished = true;

      this.phaseGroups.forEach((group) => {
        const start = group.userData.animStart || 0;
        const progress = Math.min(Math.max((now - start) / 650, 0), 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        group.scale.setScalar(0.001 + eased * 0.999);
        if (progress < 1) finished = false;
      });

      if (finished) this._playing = false;
    }

    // Bintang/partikel debu sederhana
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }

    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement) this.renderer.domElement.remove();
      this.renderer = null;
    }

    if (this.container) {
      this.container.innerHTML = '';
    }

    this.scene = null;
    this.camera = null;
    this.world = null;
    this.clock = null;
    this.meshes = [];
    this.phaseGroups = [];
    this.pickables = [];
    this.initialized = false;
  }
}

// Export singleton
window.Timeline3DVisualizer = new Timeline3DVisualizer();
