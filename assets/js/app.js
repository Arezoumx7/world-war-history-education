/* ==========================================================================
   JEJAK PERANG: DETEKTIF SUMBER WW2
   Logika Aplikasi Utama, Routing, Animasi Interaktif, Partikel, & Kuis
   IFB-303 Teknik Multimedia - 2026
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // ------------------------------------------------------------------------
  // 1. STATE MANAGEMENT
  // ------------------------------------------------------------------------
  const STATE_VERSION = 2;

  const AppState = {
    currentPage: 'page-intro',
    activePhase: 1,
    activeCaseId: 1,
    caseRatings: {}, // { caseId: { sourceId: rating } }
    completedCases: new Set(),
    exploredPhases: new Set(),
    caseNotes: {},
    caseReasons: {}, // { caseId: { sourceId: "alasan singkat" } }
    caseScores: {},  // { caseId: skor kasus 0-100 }
    caseStep: 1,     // langkah wizard aktif (1-4), tidak disimpan
    caseMaxStep: 1,  // langkah terjauh yang sudah dibuka pada kasus aktif
    quizCurrentIndex: 0,
    quizScore: 0,
    quizAnswers: [], // [{ qId, selectedIndex, correct }]
    mapInstance: null,
    mapMarkers: [],
    mapLens: 'contemporary', // 'contemporary' | 'declassified' | 'summary'
    mapActivePhaseFilter: null,
    hasStarted: false,

    load() {
      try {
        const saved = localStorage.getItem('jejak_perang_state');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.completedCases) this.completedCases = new Set(parsed.completedCases);
          if (parsed.exploredPhases) this.exploredPhases = new Set(parsed.exploredPhases);
          if (parsed.caseRatings) this.caseRatings = parsed.caseRatings;
          if (parsed.caseNotes) this.caseNotes = parsed.caseNotes;
          if (parsed.caseReasons) this.caseReasons = parsed.caseReasons;
          if (parsed.caseScores) this.caseScores = parsed.caseScores;
          if (typeof parsed.quizCurrentIndex === 'number') this.quizCurrentIndex = parsed.quizCurrentIndex;
          if (Array.isArray(parsed.quizAnswers)) {
            this.quizAnswers = parsed.quizAnswers.filter(a => a && ARCHIVE_DATA.quizzes.some(q => q.id === a.qId));
          }

          // Migrasi dari versi lama: skor tidak boleh melebihi 100 dan harus
          // dihitung ulang dari jawaban yang benar, bukan ditambah berulang.
          this.recalculateQuizScore();
          this.completedCases.forEach(caseId => {
            const caseData = ARCHIVE_DATA.cases.find(c => c.id === caseId);
            if (caseData && this.caseRatings[caseId]) {
              this.caseScores[caseId] = computeCaseScore(caseData, this.caseRatings[caseId]);
            }
          });
        }
      } catch (e) {
        console.warn('Gagal memuat state dari storage:', e);
      }
    },

    save() {
      try {
        const data = {
          version: STATE_VERSION,
          completedCases: Array.from(this.completedCases),
          exploredPhases: Array.from(this.exploredPhases),
          caseRatings: this.caseRatings,
          caseNotes: this.caseNotes,
          caseReasons: this.caseReasons,
          caseScores: this.caseScores,
          quizCurrentIndex: this.quizCurrentIndex,
          quizScore: this.quizScore,
          quizAnswers: this.quizAnswers
        };
        localStorage.setItem('jejak_perang_state', JSON.stringify(data));
      } catch (e) {
        console.warn('Gagal menyimpan state:', e);
      }
    },

    getQuizAnswer(qId) {
      return this.quizAnswers.find(a => a.qId === qId) || null;
    },

    recalculateQuizScore() {
      const unique = new Map();
      this.quizAnswers.forEach(a => {
        if (a && ARCHIVE_DATA.quizzes.some(q => q.id === a.qId)) {
          unique.set(a.qId, {
            qId: a.qId,
            selectedIndex: Number.isInteger(a.selectedIndex) ? a.selectedIndex : -1,
            correct: !!a.correct
          });
        }
      });
      this.quizAnswers = Array.from(unique.values());
      this.quizScore = Math.min(100, this.quizAnswers.filter(a => a.correct).length * 10);
      this.quizCurrentIndex = Math.min(
        Math.max(0, this.quizCurrentIndex),
        Math.max(0, ARCHIVE_DATA.quizzes.length - 1)
      );
    },

    reset() {
      this.completedCases.clear();
      this.exploredPhases.clear();
      this.caseRatings = {};
      this.caseNotes = {};
      this.caseReasons = {};
      this.caseScores = {};
      this.activePhase = 1;
      this.activeCaseId = 1;
      this.caseStep = 1;
      this.caseMaxStep = 1;
      this.quizCurrentIndex = 0;
      this.quizScore = 0;
      this.quizAnswers = [];
      localStorage.removeItem('jejak_perang_state');
      this.save();
    }
  };

  AppState.load();

  // Ekspos state agar dashboard progres & modul lain dapat membaca data nyata.
  window.AppState = AppState;

  // ------------------------------------------------------------------------
  // 2. ROUTING & CLEAN PAGE TRANSITIONS (PREVENTS OVERLAPPING)
  // ------------------------------------------------------------------------
  const pages = document.querySelectorAll('.page');
  const navLinks = document.querySelectorAll('.nav-links a');
  const globalProgressBar = document.getElementById('global-progress-bar');
  const btnMute = document.getElementById('btn-mute');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const mainNav = document.getElementById('main-nav');
  const pageAnnouncer = document.getElementById('page-announcer');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Navbar Scroll Shadow
  window.addEventListener('scroll', () => {
    if (mainNav) {
      if (window.scrollY > 25) {
        mainNav.classList.add('scrolled');
      } else {
        mainNav.classList.remove('scrolled');
      }
    }
  });

  function showPage(pageId) {
    if (window.ArchiveAudio) window.ArchiveAudio.playClick();

    // Sembunyikan semua halaman secara eksplisit agar tidak saling timpa
    pages.forEach(p => {
      p.classList.remove('active');
      p.style.display = 'none';
    });

    const targetPage = document.getElementById(pageId);
    if (targetPage) {
      targetPage.style.display = 'flex';
      // Trigger browser reflow for CSS keyframe animation
      void targetPage.offsetWidth;
      targetPage.classList.add('active');
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    AppState.currentPage = pageId;

    // Update active nav links
    navLinks.forEach(link => {
      if (link.getAttribute('data-page') === pageId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Close mobile nav drawer
    if (mobileNav) {
      mobileNav.classList.remove('open');
      mobileNav.setAttribute('aria-hidden', 'true');
      mobileNav.inert = true;
    }
    if (mobileMenuBtn) {
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      mobileMenuBtn.setAttribute('aria-label', 'Buka menu navigasi');
    }

    // Inisialisasi sesuai halaman target
    if (pageId === 'page-menu') {
      updateMenuProgress();
    } else if (pageId === 'page-jelajah') {
      renderTimeline(AppState.activePhase);
      initOrRefreshMap();
    } else if (pageId === 'page-detektif') {
      renderCaseSelector();
      renderCase(AppState.activeCaseId);
    } else if (pageId === 'page-kuis') {
      renderQuizQuestion();
    } else if (pageId === 'page-skor') {
      renderScorePage();
      triggerConfetti();
    } else if (pageId === 'page-advanced') {
      // Halaman Fitur Lanjutan (tidak memerlukan inisialisasi awal)
    }

    updateGlobalProgress();
    updateJourney();

    // Pindahkan fokus ke judul halaman agar pembaca layar mengetahui
    // bahwa navigasi SPA benar-benar berpindah halaman.
    if (targetPage) {
      const heading = targetPage.querySelector('h1, h2, h3');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
      if (pageAnnouncer) {
        const title = heading ? heading.textContent.trim() : pageId;
        window.setTimeout(() => { pageAnnouncer.textContent = `Halaman: ${title}`; }, 50);
      }
    }
  }

  // ------------------------------------------------------------------------
  // 2b. PENANDA PERJALANAN 5 TAHAP (Pembuka → Penutup)
  // ------------------------------------------------------------------------
  const journeyBar = document.getElementById('journey-bar');
  const JOURNEY_STAGES = [
    { id: 1, label: 'Pembuka' },
    { id: 2, label: 'Penjelajahan' },
    { id: 3, label: 'Kasus Detektif' },
    { id: 4, label: 'Pengungkapan' },
    { id: 5, label: 'Penutup' }
  ];

  // 0 = berada di menu utama (belum memilih jalur)
  function getJourneyStage() {
    switch (AppState.currentPage) {
      case 'page-intro':
      case 'page-briefing': return 1;
      case 'page-jelajah': return 2;
      case 'page-detektif': return AppState.caseStep === 4 ? 4 : 3;
      case 'page-kuis':
      case 'page-skor': return 5;
      default: return 0;
    }
  }

  function goToJourneyStage(stageId) {
    if (stageId === 1) return showPage('page-briefing');
    if (stageId === 2) return showPage('page-jelajah');
    if (stageId === 5) return showPage('page-skor');
    showPage('page-detektif');
    if (stageId === 4) {
      if (AppState.completedCases.has(AppState.activeCaseId)) {
        setCaseStep(4);
      } else {
        const firstCompletedId = Array.from(AppState.completedCases)[0];
        if (firstCompletedId) {
          renderCase(firstCompletedId);
          setCaseStep(4);
          showToast(`Membuka Pengungkapan untuk Kasus ${firstCompletedId}.`);
        } else {
          showToast('Beri penilaian kredibilitas kasus terlebih dahulu untuk membuka tahap Pengungkapan.');
          setCaseStep(3);
        }
      }
    }
  }

  function updateJourney() {
    if (!journeyBar) return;
    document.body.classList.toggle('journey-on', AppState.currentPage !== 'page-intro');

    const active = getJourneyStage();
    journeyBar.innerHTML = '';
    JOURNEY_STAGES.forEach(st => {
      const isDone = st.id < active || (active === 0 && st.id === 1);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `journey-step ${active === st.id ? 'active' : ''} ${isDone ? 'done' : ''}`;
      btn.innerHTML = `<span class="j-num">${isDone ? '✓' : st.id}</span><span class="j-label">${st.label}</span>`;
      if (active === st.id) btn.setAttribute('aria-current', 'step');
      btn.addEventListener('click', () => goToJourneyStage(st.id));
      journeyBar.appendChild(btn);
    });
  }

  // Bind Navigation Links
  document.querySelectorAll('[data-page]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.getAttribute('data-page');
      showPage(target);
    });
  });

  // Mobile nav toggling
  if (mobileMenuBtn && mobileNav) {
    const focusableMenuItems = () => Array.from(
      mobileNav.querySelectorAll('a[href], button:not([disabled])')
    ).filter(el => el.offsetParent !== null);

    const closeMobileMenu = (restoreFocus = true) => {
      mobileNav.classList.remove('open');
      mobileNav.setAttribute('aria-hidden', 'true');
      mobileNav.inert = true;
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
      mobileMenuBtn.setAttribute('aria-label', 'Buka menu navigasi');
      if (restoreFocus) mobileMenuBtn.focus({ preventScroll: true });
    };

    const openMobileMenu = () => {
      mobileNav.inert = false;
      mobileNav.setAttribute('aria-hidden', 'false');
      mobileNav.classList.add('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
      mobileMenuBtn.setAttribute('aria-label', 'Tutup menu navigasi');
      const first = focusableMenuItems()[0];
      if (first) first.focus({ preventScroll: true });
    };

    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.contains('open');
      if (isOpen) closeMobileMenu(false);
      else openMobileMenu();
      if (window.ArchiveAudio) window.ArchiveAudio.playClick();
    });

    const backdrop = mobileNav.querySelector('.mobile-nav-backdrop');
    if (backdrop) {
      backdrop.addEventListener('click', () => closeMobileMenu(false));
    }

    mobileNav.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMobileMenu();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusableMenuItems();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  // Audio Mute Button & Dark Mode Toggle
  const btnDarkMode = document.getElementById('btn-dark-mode');
  
  // Load Dark Mode preference
  const savedTheme = localStorage.getItem('jejak_perang_theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (btnDarkMode) btnDarkMode.innerHTML = '☀️';
  }

  if (btnDarkMode) {
    btnDarkMode.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      if (currentTheme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('jejak_perang_theme', 'light');
        btnDarkMode.innerHTML = '🌙';
        showToast('Mode Terang diaktifkan');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('jejak_perang_theme', 'dark');
        btnDarkMode.innerHTML = '☀️';
        showToast('Mode Gelap diaktifkan');
      }
      if (window.ArchiveAudio) window.ArchiveAudio.playClick();
    });
  }

  if (btnMute) {
    function updateMuteIcon() {
      const isMuted = window.ArchiveAudio ? window.ArchiveAudio.isMuted : false;
      btnMute.innerHTML = isMuted ? '🔇' : '🔊';
      btnMute.setAttribute('title', isMuted ? 'Nyalakan Suara' : 'Matikan Suara');
      btnMute.setAttribute('aria-label', isMuted ? 'Nyalakan suara' : 'Matikan suara');
      btnMute.setAttribute('aria-pressed', String(isMuted));
    }
    updateMuteIcon();

    btnMute.addEventListener('click', () => {
      if (window.ArchiveAudio) {
        window.ArchiveAudio.toggleMute();
        updateMuteIcon();
        showToast(window.ArchiveAudio.isMuted ? 'Suara dimatikan' : 'Suara diaktifkan');
      }
    });
  }

  // ------------------------------------------------------------------------
  // Progress Dashboard Modal
  // ------------------------------------------------------------------------
  const btnOpenDashboard = document.getElementById('btn-open-dashboard');
  let dashboardModal = null;

  if (btnOpenDashboard) {
    btnOpenDashboard.addEventListener('click', () => {
      if (!dashboardModal) {
        dashboardModal = document.createElement('div');
        dashboardModal.className = 'dashboard-modal';
        dashboardModal.innerHTML = `
          <div class="dashboard-modal-content">
            <button class="dashboard-close" id="btn-close-dashboard">✕</button>
            <div class="progress-dashboard"></div>
          </div>
        `;
        document.body.appendChild(dashboardModal);
      }

      // Render Dashboard Content
      const completedCases = AppState.completedCases || new Set();
      const quizScore = AppState.quizScore || 0;
      const quizAnswers = AppState.quizAnswers || [];
      
      const dashboardContent = dashboardModal.querySelector('.progress-dashboard');
      if (dashboardContent && window.ProgressDashboard) {
        dashboardContent.innerHTML = window.ProgressDashboard.render(completedCases, quizScore, quizAnswers).innerHTML;
      }

      const closeDashboard = () => {
        dashboardModal.classList.remove('active');
        if (window.ArchiveAudio && typeof window.ArchiveAudio.playClick === 'function') {
          window.ArchiveAudio.playClick();
        }
      };

      // Bind semua tombol tutup (ikon ✕ di atas & tombol "Tutup Dashboard" di bawah)
      dashboardModal.querySelectorAll('#btn-close-dashboard, .dashboard-close').forEach(btn => {
        btn.onclick = closeDashboard;
      });
      dashboardModal.onclick = (e) => {
        if (e.target === dashboardModal) closeDashboard();
      };

      dashboardModal.classList.add('active');

      if (window.ArchiveAudio && typeof window.ArchiveAudio.playClick === 'function') {
        window.ArchiveAudio.playClick();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 3. TOAST NOTIFICATIONS
  // ------------------------------------------------------------------------
  function showToast(message) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => toast.classList.add('show'), 15);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3200);
  }

  // ------------------------------------------------------------------------
  // 4. FLOATING DUST PARTICLES ANIMATION (HERO INTRO)
  // ------------------------------------------------------------------------
  function initHeroParticles() {
    const canvas = document.getElementById('hero-particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const particleCount = 45;
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.5 + 0.2,
        speedY: - (Math.random() * 0.4 + 0.15),
        speedX: (Math.random() - 0.5) * 0.3,
        pulse: Math.random() * Math.PI
      });
    }

    function drawParticles(update = true) {
      ctx.clearRect(0, 0, width, height);

      particles.forEach(p => {
        if (update) {
          p.y += p.speedY;
          p.x += p.speedX;
          p.pulse += 0.02;

          // Wrap around borders
          if (p.y < -10) p.y = height + 10;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
        }

        const currentAlpha = p.alpha + Math.sin(p.pulse) * 0.15;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 170, 95, ${Math.max(0.1, currentAlpha)})`;
        ctx.fill();
      });
    }

    if (prefersReducedMotion) {
      drawParticles(false);
      return;
    }

    function animate() {
      // Hanya jalankan jika halaman intro aktif untuk menghemat daya
      if (AppState.currentPage === 'page-intro' && !document.hidden) {
        drawParticles(true);
      }
      requestAnimationFrame(animate);
    }
    animate();
  }
  initHeroParticles();

  // ------------------------------------------------------------------------
  // 5. GLOBAL PROGRESS CALCULATION
  // ------------------------------------------------------------------------
  function updateGlobalProgress() {
    const exploreWeight = (AppState.exploredPhases.size / 5) * 20;
    const caseWeight = (AppState.completedCases.size / 5) * 40;
    const quizWeight = (AppState.quizScore / 100) * 40;
    const total = Math.min(100, Math.round(exploreWeight + caseWeight + quizWeight));

    if (globalProgressBar) {
      globalProgressBar.style.width = `${total}%`;
    }
    return total;
  }

  // ------------------------------------------------------------------------
  // 6. INTRO & TYPEWRITER EFFECT
  // ------------------------------------------------------------------------
  const typewriterText = "Arsip ini berantakan. Ada saksi mata, laporan resmi, propaganda, dan tulisan sejarawan yang isinya saling bertolak belakang. Tugasmu: bukan sekadar menghafal tanggal, tetapi menjadi Detektif Sumber yang menguji kebenaran masa lalu.";
  const typewriterTarget = document.getElementById('hero-typewriter-text');
  let typeIndex = 0;
  let typeTimer = null;

  function runTypewriter() {
    if (!typewriterTarget) return;
    typewriterTarget.textContent = '';
    typeIndex = 0;

    if (prefersReducedMotion) {
      typewriterTarget.textContent = typewriterText;
      return;
    }

    function typeChar() {
      if (typeIndex < typewriterText.length) {
        typewriterTarget.textContent += typewriterText.charAt(typeIndex);
        if (typeIndex % 3 === 0 && window.ArchiveAudio) {
          window.ArchiveAudio.playTypewriter();
        }
        typeIndex++;
        typeTimer = setTimeout(typeChar, 32);
      }
    }
    typeChar();
  }

  if (typewriterTarget) {
    typewriterTarget.setAttribute('role', 'button');
    typewriterTarget.setAttribute('tabindex', '0');
    typewriterTarget.setAttribute('aria-label', 'Lewati animasi teks pembuka');

    const skipTypewriter = () => {
      if (typeTimer) clearTimeout(typeTimer);
      typewriterTarget.textContent = typewriterText;
    };

    typewriterTarget.addEventListener('click', skipTypewriter);
    typewriterTarget.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        skipTypewriter();
      }
    });
  }

  const btnStartMission = document.getElementById('btn-start-mission');
  if (btnStartMission) {
    btnStartMission.addEventListener('click', () => {
      AppState.hasStarted = true;
      if (window.ArchiveAudio) window.ArchiveAudio.playClick();
      showPage('page-briefing');
    });
  }

  // ------------------------------------------------------------------------
  // 7. MAIN MENU PROGRESS
  // ------------------------------------------------------------------------
  function updateMenuProgress() {
    const statCases = document.getElementById('stat-cases-count');
    const statScore = document.getElementById('stat-quiz-score');
    const statGlobal = document.getElementById('stat-global-percent');

    const cardDetektifBar = document.getElementById('menu-detektif-bar');
    const cardKuisBar = document.getElementById('menu-kuis-bar');
    const cardJelajahBar = document.getElementById('menu-jelajah-bar');

    const completedCount = AppState.completedCases.size;
    const globalPercent = updateGlobalProgress();

    if (statCases) statCases.textContent = `${completedCount} / 5`;
    if (statScore) statScore.textContent = `${AppState.quizScore} Pts`;
    if (statGlobal) statGlobal.textContent = `${globalPercent}%`;

    const explorePercent = (AppState.exploredPhases.size / 5) * 100;
    if (cardDetektifBar) cardDetektifBar.style.width = `${(completedCount / 5) * 100}%`;
    if (cardKuisBar) cardKuisBar.style.width = `${Math.min(100, AppState.quizScore)}%`;
    if (cardJelajahBar) cardJelajahBar.style.width = `${explorePercent}%`;

    [cardDetektifBar, cardKuisBar, cardJelajahBar].forEach(bar => {
      if (!bar) return;
      const parent = bar.parentElement;
      if (!parent) return;
      parent.setAttribute('role', 'progressbar');
      parent.setAttribute('aria-valuemin', '0');
      parent.setAttribute('aria-valuemax', '100');
      parent.setAttribute('aria-valuenow', String(Math.round(parseFloat(bar.style.width) || 0)));
    });
  }

  // ------------------------------------------------------------------------
  // 8. MODE JELAJAH: TIMELINE & ACCORDION EXPANSION
  // ------------------------------------------------------------------------
  const phaseTabsContainer = document.getElementById('phase-tabs');
  const phaseInfoContainer = document.getElementById('phase-info');
  const timelineListContainer = document.getElementById('timeline-list');

  function renderPhaseTabs() {
    if (!phaseTabsContainer) return;
    phaseTabsContainer.innerHTML = '';
    phaseTabsContainer.setAttribute('role', 'tablist');
    phaseTabsContainer.setAttribute('aria-label', 'Pilih fase sejarah');

    ARCHIVE_DATA.phases.forEach((ph) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `phase-tab ${ph.id === AppState.activePhase ? 'active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(ph.id === AppState.activePhase));
      btn.innerHTML = `<span class="phase-num">${ph.id}</span> ${ph.title}`;
      btn.addEventListener('click', () => {
        AppState.activePhase = ph.id;
        if (window.ArchiveAudio) window.ArchiveAudio.playClick();
        renderPhaseTabs();
        renderTimeline(ph.id);
        filterMapByPhase(ph.id);
      });
      phaseTabsContainer.appendChild(btn);
    });
  }

  function renderTimeline(phaseId) {
    renderPhaseTabs();
    const phase = ARCHIVE_DATA.phases.find(p => p.id === phaseId);
    if (!phase) return;

    if (!AppState.exploredPhases.has(phaseId)) {
      AppState.exploredPhases.add(phaseId);
      AppState.save();
      updateGlobalProgress();
    }

    if (phaseInfoContainer) {
      const refs = ARCHIVE_DATA.references && ARCHIVE_DATA.references.phases
        ? ARCHIVE_DATA.references.phases[phase.id]
        : null;
      phaseInfoContainer.innerHTML = `
        <div class="phase-info-grid">
          <div>
            <div class="section-label">FASE ${phase.id} · ${phase.period}</div>
            <h3>${phase.title}</h3>
            <p>${phase.description}</p>
            ${renderReferences(refs, 'Referensi Fase Ini')}
          </div>
          <figure class="phase-figure">
            <img src="assets/images/fase-${phase.id}.svg" alt="Ilustrasi arsip untuk fase ${escapeHtml(phase.title)}, periode ${escapeHtml(phase.period)}" loading="lazy">
            <figcaption>Ilustrasi vektor orisinal, bukan foto peristiwa.</figcaption>
          </figure>
        </div>
      `;
    }

    if (timelineListContainer) {
      timelineListContainer.innerHTML = '';
      phase.events.forEach((ev, idx) => {
        const item = document.createElement('div');
        item.className = 'timeline-item';
        item.innerHTML = `
          <div class="timeline-dot"></div>
          <div class="timeline-card" data-event-id="${ev.id}">
            <div class="flex justify-between items-center" style="margin-bottom: 4px;">
              <span class="event-date">${ev.date}</span>
              <span class="stamp stamp-tan">${ev.tag}</span>
            </div>
            <h4>${ev.title}</h4>
            <p class="text-muted" style="margin-bottom: 6px;">📍 ${ev.location}</p>
            <p>${ev.summary}</p>
            <div class="detail-panel">
              ${ev.image ? `
              <figure class="event-figure">
                <img src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.imageAlt || ev.title)}" loading="lazy">
                <figcaption>${ev.imageCreditUrl
                  ? `<a href="${escapeHtml(ev.imageCreditUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ev.imageCredit || 'Sumber foto arsip')}</a>`
                  : escapeHtml(ev.imageCredit || 'Sumber foto arsip')}</figcaption>
              </figure>` : ''}
              <p>${ev.detail}</p>
              <div style="margin-top: 14px; display: flex; gap: 8px;">
                <button class="btn btn-ghost btn-sm btn-zoom-map" data-lat="${ev.coords[0]}" data-lng="${ev.coords[1]}" data-title="${ev.title}">
                  🗺️ Buka di Peta Teater
                </button>
              </div>
            </div>
            <div class="expand-indicator">
              <span class="arrow">▶</span> Baca Catatan Lengkap Arsip
            </div>
          </div>
        `;

        const eventFigure = item.querySelector('.event-figure');
        if (eventFigure) {
          const figImg = eventFigure.querySelector('img');
          const figCap = eventFigure.querySelector('figcaption');
          let fallbackStage = 0;
          figImg.addEventListener('error', () => {
            if (fallbackStage === 0) {
              fallbackStage = 1;
              figImg.src = `assets/images/fase-${phase.id}.svg`;
              figImg.alt = `Ilustrasi vektor orisinal fase ${phase.id}: ${phase.title}`;
              if (figCap) figCap.textContent = 'Ilustrasi vektor orisinal (foto arsip gagal dimuat).';
            } else {
              eventFigure.style.display = 'none';
            }
          });
        }

        const card = item.querySelector('.timeline-card');
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-expanded', 'false');
        card.setAttribute('aria-label', `Baca catatan lengkap: ${ev.title}`);

        const toggleEvent = (e) => {
          if (e.target.closest('.btn-zoom-map')) return;
          if (e.target.closest('.event-figure a')) return;
          const expanded = card.classList.toggle('expanded');
          card.setAttribute('aria-expanded', String(expanded));
          if (window.ArchiveAudio) window.ArchiveAudio.playPaperFlip();
        };

        card.addEventListener('click', toggleEvent);
        card.addEventListener('keydown', (e) => {
          if (e.target.closest('.btn-zoom-map') || e.target.closest('.event-figure a')) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleEvent(e);
          }
        });

        const btnZoom = item.querySelector('.btn-zoom-map');
        if (btnZoom) {
          btnZoom.addEventListener('click', (e) => {
            e.stopPropagation();
            const lat = parseFloat(btnZoom.getAttribute('data-lat'));
            const lng = parseFloat(btnZoom.getAttribute('data-lng'));
            if (AppState.mapInstance) {
              AppState.mapInstance.flyTo([lat, lng], 6, { duration: prefersReducedMotion ? 0 : 1.5 });
              document.getElementById('map').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
          });
        }

        timelineListContainer.appendChild(item);
        setTimeout(() => item.classList.add('revealed'), idx * 80 + 40);
      });
    }
  }

  // ------------------------------------------------------------------------
  // 9. MODE JELAJAH: PETA INTERAKTIF (LEAFLET)
  // ------------------------------------------------------------------------
  function initOrRefreshMap() {
    const mapElement = document.getElementById('map');
    const mapStatus = document.getElementById('map-status');
    if (!mapElement) return;

    const showMapStatus = (message) => {
      if (!mapStatus || mapStatus.textContent === message) return;
      mapStatus.textContent = message;
      mapStatus.classList.add('visible');
    };

    const progressEl = document.getElementById('map-progress');
    const progressFill = progressEl ? progressEl.querySelector('.map-progress-fill') : null;
    const showTileProgress = (visible) => {
      if (progressEl) progressEl.classList.toggle('visible', visible);
    };
    const setTileProgress = (ratio) => {
      if (progressFill) progressFill.style.width = `${Math.round(Math.max(0, Math.min(1, ratio)) * 100)}%`;
    };

    const attachTileProgress = (layer) => {
      let started = 0;
      let finished = 0;
      let hideTimer = null;
      layer.on('tileloadstart', () => {
        started++;
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
        showTileProgress(true);
        setTileProgress(started ? finished / started : 0);
      });
      const finishTile = () => {
        finished++;
        setTileProgress(started ? finished / started : 1);
        if (finished >= started) {
          if (hideTimer) clearTimeout(hideTimer);
          hideTimer = setTimeout(() => {
            showTileProgress(false);
            setTileProgress(0);
            started = 0;
            finished = 0;
          }, 350);
        }
      };
      layer.on('tileload', finishTile);
      layer.on('tileerror', finishTile);
    };

    const setupTileLayer = () => {
      const addLayer = (url, options, isFallback) => {
        const layer = L.tileLayer(url, options);
        attachTileProgress(layer);
        let errorCount = 0;

        layer.on('tileerror', () => {
          errorCount++;
          // Jika tile primer gagal, coba penyedia cadangan sekali.
          if (!isFallback && errorCount >= 2) {
            AppState.mapInstance.removeLayer(layer);
            addLayer(
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
              { attribution: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ', maxZoom: 19 },
              true
            );
            return;
          }
          if (isFallback) {
            showMapStatus('Peta dasar membutuhkan koneksi internet. Titik peristiwa dan catatan arsip tetap dapat dibaca.');
          }
        });

        layer.on('load', () => {
          if (mapStatus && (isFallback || errorCount === 0)) mapStatus.classList.remove('visible');
        });

        layer.addTo(AppState.mapInstance);
      };

      addLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        { attribution: '&copy; OpenStreetMap contributors', subdomains: 'abc', maxZoom: 19 },
        false
      );
    };

    if (!window.L) {
      mapElement.innerHTML = `
        <div style="padding: 40px; text-align: center; color: var(--tan);">
          <p>Peta interaktif tidak dapat dimuat. Periksa berkas assets/vendor/leaflet.</p>
        </div>
      `;
      showMapStatus('Modul peta lokal tidak ditemukan. Garis waktu dan catatan arsip tetap dapat digunakan.');
      return;
    }

    if (!AppState.mapInstance) {
      AppState.mapInstance = L.map('map', {
        center: [30, 20],
        zoom: 2,
        minZoom: 2,
        maxZoom: 10
      });

      setupTileLayer();

      // Add Legend
      addMapLegend();
      
      // Add Search Bar
      addMapSearchBar();

      // Add Vintage Overlay
      addMapVintageOverlay();
      
      // Distance panel
      addDistanceInfoPanel();
      
      initMapLensControls();
      renderMapFilterButtons();
      plotAllEventsOnMap();
      applyMapLens(AppState.mapLens, { silent: true });
      
      // Marker click tracking & popup interactive controls
      setupMarkerInteraction();
      setupMapPopupHandlers();
    } else {
      setTimeout(() => AppState.mapInstance.invalidateSize(), 250);
    }
  }

  // ==========================================================================
  // MAP LENS: "BERITA SAAT ITU" VS "ARSIP TERUNGKAP"
  // ==========================================================================
  const MAP_LENS_META = {
    contemporary: {
      caption: 'Menampilkan gambaran pemberitaan & narasi publik saat peristiwa berlangsung (1919–1945). Titik dengan <strong>cincin putus-putus</strong> memiliki kesenjangan tinggi dibanding arsip pascaperang.'
    },
    declassified: {
      caption: 'Menampilkan temuan arsip resmi & konsensus sejarawan setelah dokumen dibuka pascaperang. Titik dengan <strong>cincin merah solid</strong> menandai peristiwa yang dulunya banyak tertutup/terdistorsi.'
    },
    summary: {
      caption: 'Menampilkan ringkasan arsip netral untuk setiap peristiwa. Pilih <strong>Berita Saat Itu</strong> atau <strong>Arsip Terungkap</strong> untuk membandingkan sudut pandang informasi.'
    }
  };

  function getFeaturedMapEvent() {
    if (AppState.selectedMapEvent) return AppState.selectedMapEvent;
    const targetPhaseId = AppState.mapActivePhaseFilter || AppState.activePhase || 1;
    const phase = ARCHIVE_DATA.phases.find(p => p.id === targetPhaseId) || ARCHIVE_DATA.phases[0];
    if (!phase || !phase.events || !phase.events.length) return null;
    const highGap = phase.events.find(ev => {
      const entry = getMapLensEntry(ev.id);
      return entry && entry.distortionLevel === 'tinggi';
    });
    return highGap || phase.events[0];
  }

  function renderMapLensMaterial(lens) {
    const captionEl = document.getElementById('map-lens-caption');
    if (!captionEl) return;

    const ev = getFeaturedMapEvent();
    const entry = ev ? getMapLensEntry(ev.id) : null;
    if (!ev || !entry) {
      captionEl.innerHTML = MAP_LENS_META[lens].caption;
      return;
    }

    if (lens === 'contemporary') {
      captionEl.innerHTML = `
        <div class="lens-material-tag">📰 ${escapeHtml(entry.contemporary.source)} · ${escapeHtml(ev.title)} (${escapeHtml(ev.date)})</div>
        <div class="lens-material-headline">“${escapeHtml(entry.contemporary.headline)}”</div>
        <div class="lens-material-text">${escapeHtml(entry.contemporary.narrative)}</div>
        <div class="lens-material-blindspot"><strong>Yang tertutup saat itu:</strong> ${escapeHtml(entry.contemporary.blindSpot)}</div>
      `;
    } else if (lens === 'declassified') {
      captionEl.innerHTML = `
        <div class="lens-material-tag">🗂️ ${escapeHtml(entry.declassified.source)} · Terungkap ${escapeHtml(entry.declassified.revealYear)}</div>
        <div class="lens-material-headline">${escapeHtml(entry.declassified.headline)} (${escapeHtml(ev.title)})</div>
        <div class="lens-material-text">${escapeHtml(entry.declassified.narrative)}</div>
      `;
    } else {
      captionEl.innerHTML = `
        <div class="lens-material-tag">⚖️ Ringkasan Materi · ${escapeHtml(ev.title)} (${escapeHtml(ev.date)}, ${escapeHtml(ev.location)})</div>
        <div class="lens-material-text">${escapeHtml(ev.summary)} ${escapeHtml(ev.detail || '')}</div>
      `;
    }
  }

  function getSavedMapLens() {
    try {
      const saved = localStorage.getItem('jejak_perang_map_lens');
      if (saved && MAP_LENS_META[saved]) return saved;
    } catch (e) {
      // diabaikan
    }
    return 'contemporary';
  }

  function getMapLensEntry(eventId) {
    return (window.MAP_LENS_DATA && window.MAP_LENS_DATA[eventId]) ? window.MAP_LENS_DATA[eventId] : null;
  }

  function getDistortionMeta(level) {
    if (level === 'tinggi') return { label: 'Kesenjangan Tinggi', cls: 'gap-high' };
    if (level === 'sedang') return { label: 'Kesenjangan Sedang', cls: 'gap-medium' };
    return { label: 'Kesenjangan Rendah', cls: 'gap-low' };
  }

  function initMapLensControls() {
    AppState.mapLens = getSavedMapLens();
    const panel = document.getElementById('map-lens-panel');
    if (!panel) return;

    // Hitung statistik kesenjangan tinggi dari data lensa
    const statsEl = document.getElementById('map-lens-stats');
    if (statsEl && window.MAP_LENS_DATA) {
      const entries = Object.values(window.MAP_LENS_DATA);
      const highCount = entries.filter(item => item.distortionLevel === 'tinggi').length;
      statsEl.textContent = `${entries.length} peristiwa · ${highCount} kesenjangan informasi tinggi`;
    }

    const buttons = panel.querySelectorAll('.lens-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const nextLens = btn.getAttribute('data-lens');
        if (!MAP_LENS_META[nextLens] || nextLens === AppState.mapLens) return;
        applyMapLens(nextLens);
      });
    });
  }

  function applyMapLens(lens, opts = {}) {
    if (!MAP_LENS_META[lens]) return;
    AppState.mapLens = lens;

    try {
      localStorage.setItem('jejak_perang_map_lens', lens);
    } catch (e) {
      // diabaikan
    }

    const panel = document.getElementById('map-lens-panel');
    if (panel) {
      panel.dataset.activeLens = lens;
      panel.querySelectorAll('.lens-btn').forEach(btn => {
        const isActive = btn.getAttribute('data-lens') === lens;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }

    renderMapLensMaterial(lens);

    const mapContainer = document.querySelector('.map-container');
    if (mapContainer) {
      mapContainer.classList.remove('map-lens-contemporary', 'map-lens-declassified', 'map-lens-summary');
      mapContainer.classList.add(`map-lens-${lens}`);
    }

    // Perbarui konten popup & tampilan pin untuk setiap marker
    AppState.mapMarkers.forEach(marker => {
      if (!marker.phaseData || !marker.eventData) return;
      const newIcon = buildMapMarkerIcon(marker.phaseData, marker.eventData, lens);
      marker.setIcon(newIcon);
      marker.setPopupContent(buildMapPopupContent(marker.phaseData, marker.eventData, lens));
      if (marker.isPopupOpen && marker.isPopupOpen()) {
        bindMapPopupElement(marker.getPopup(), marker);
      }
    });

    if (!opts.silent) {
      if (window.ArchiveAudio) {
        if (typeof window.ArchiveAudio.playPaperFlip === 'function') {
          window.ArchiveAudio.playPaperFlip();
        } else {
          window.ArchiveAudio.playClick();
        }
      }
      const announcer = document.getElementById('page-announcer');
      if (announcer) {
        const labelMap = {
          contemporary: 'Lensa peta diubah ke Berita Saat Itu.',
          declassified: 'Lensa peta diubah ke Arsip Terungkap.',
          summary: 'Lensa peta diubah ke Ringkasan.'
        };
        announcer.textContent = labelMap[lens] || '';
      }
    }
  }

  function buildMapMarkerIcon(phase, ev, lens) {
    const phaseColors = {
      1: '#8A2A1F',
      2: '#B22222',
      3: '#CD5C5C',
      4: '#D2691E',
      5: '#CD853F'
    };
    const phaseColor = phaseColors[phase.id] || '#8A2A1F';
    const entry = getMapLensEntry(ev.id);
    const isHighGap = entry && entry.distortionLevel === 'tinggi';
    const lensClass = lens === 'contemporary'
      ? (isHighGap ? 'pin-lens-contemporary pin-gap-high' : 'pin-lens-contemporary')
      : lens === 'declassified'
        ? (isHighGap ? 'pin-lens-declassified pin-gap-high' : 'pin-lens-declassified')
        : 'pin-lens-summary';

    return L.divIcon({
      className: 'custom-map-pin',
      html: `<div class="map-pin-dot ${lensClass}" style="background-color: ${phaseColor};">${phase.id}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -16]
    });
  }

  function buildMapPopupContent(phase, ev, activeLens) {
    const phaseColors = {
      1: '#8A2A1F',
      2: '#B22222',
      3: '#CD5C5C',
      4: '#D2691E',
      5: '#CD853F'
    };
    const phaseColor = phaseColors[phase.id] || '#8A2A1F';
    const entry = getMapLensEntry(ev.id);
    const gap = entry ? getDistortionMeta(entry.distortionLevel) : null;
    const gapBadge = gap
      ? `<span class="popup-gap-badge ${gap.cls}">${escapeHtml(gap.label)}</span>`
      : '';

    let bodyHtml = '';
    let flipBtnHtml = '';

    if (entry && activeLens === 'contemporary') {
      bodyHtml = `
        <div class="popup-lens-card popup-lens-contemporary">
          <div class="popup-lens-source">📰 ${escapeHtml(entry.contemporary.source)}</div>
          <div class="popup-lens-headline">“${escapeHtml(entry.contemporary.headline)}”</div>
          <p class="popup-lens-text">${escapeHtml(entry.contemporary.narrative)}</p>
          <div class="popup-blindspot">
            <strong>Yang tertutup saat itu:</strong> ${escapeHtml(entry.contemporary.blindSpot)}
          </div>
        </div>
      `;
      flipBtnHtml = `<button type="button" class="popup-flip-btn" data-event-id="${escapeHtml(ev.id)}" data-target-lens="declassified">⇄ Lihat Arsip Terungkap</button>`;
    } else if (entry && activeLens === 'declassified') {
      bodyHtml = `
        <div class="popup-lens-card popup-lens-declassified">
          <div class="popup-lens-source">🗂️ ${escapeHtml(entry.declassified.source)} · Terungkap ${escapeHtml(entry.declassified.revealYear)}</div>
          <div class="popup-lens-headline">${escapeHtml(entry.declassified.headline)}</div>
          <p class="popup-lens-text">${escapeHtml(entry.declassified.narrative)}</p>
        </div>
      `;
      flipBtnHtml = `<button type="button" class="popup-flip-btn" data-event-id="${escapeHtml(ev.id)}" data-target-lens="contemporary">⇄ Bandingkan Berita Saat Itu</button>`;
    } else {
      bodyHtml = `<p class="popup-summary-text">${escapeHtml(ev.summary)}</p>`;
      if (entry) {
        flipBtnHtml = `<button type="button" class="popup-flip-btn" data-event-id="${escapeHtml(ev.id)}" data-target-lens="contemporary">⇄ Lihat Berita Saat Itu</button>`;
      }
    }

    const caseObj = ARCHIVE_DATA.cases.find(c => c.phaseId === phase.id);
    const caseBtnHtml = caseObj
      ? `<button type="button" class="btn btn-sm btn-ghost btn-view-case" data-case-id="${caseObj.id}">Buka Kasus Fase ${phase.id} →</button>`
      : '';

    return `
      <div class="archive-map-popup" data-popup-lens="${escapeHtml(activeLens)}">
        <div class="popup-meta-row">
          <span class="popup-phase-tag" style="color: ${phaseColor};">FASE ${phase.id} · ${escapeHtml(ev.date)}</span>
          ${gapBadge}
        </div>
        <div class="popup-scroll-body">
          <h4 class="popup-title">${escapeHtml(ev.title)}</h4>
          <p class="popup-location">📍 ${escapeHtml(ev.location)}</p>
          ${bodyHtml}
        </div>
        <div class="popup-actions">
          ${flipBtnHtml}
          ${caseBtnHtml}
        </div>
      </div>
    `;
  }

  function bindMapPopupElement(popup, marker) {
    const popupEl = popup && popup.getElement ? popup.getElement() : null;
    if (!popupEl) return;

    const flipBtn = popupEl.querySelector('.popup-flip-btn');
    if (flipBtn) {
      flipBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const targetLens = flipBtn.getAttribute('data-target-lens');
        if (marker && marker.phaseData && marker.eventData && targetLens) {
          if (window.ArchiveAudio) {
            if (typeof window.ArchiveAudio.playPaperFlip === 'function') {
              window.ArchiveAudio.playPaperFlip();
            } else {
              window.ArchiveAudio.playClick();
            }
          }
          popup.setContent(buildMapPopupContent(marker.phaseData, marker.eventData, targetLens));
          bindMapPopupElement(popup, marker);
        }
      });
    }

    const caseBtn = popupEl.querySelector('.btn-view-case');
    if (caseBtn) {
      caseBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const caseId = parseInt(caseBtn.getAttribute('data-case-id'), 10);
        if (window.ArchiveAudio) window.ArchiveAudio.playClick();
        popup.remove();
        if (Number.isInteger(caseId)) {
          AppState.activeCaseId = caseId;
          renderCaseSelector();
          renderCase(caseId);
        }
        showPage('page-detektif');
      });
    }
  }

  function setupMapPopupHandlers() {
    if (!AppState.mapInstance) return;
    AppState.mapInstance.on('popupopen', (e) => {
      const popup = e.popup;
      const marker = AppState.mapMarkers.find(m => m.getPopup() === popup);
      if (marker && marker.eventData) {
        AppState.selectedMapEvent = marker.eventData;
        renderMapLensMaterial(AppState.mapLens || 'contemporary');
      }
      bindMapPopupElement(popup, marker);
    });
  }

  // ==========================================================================
  // MAP LEGEND
  // ==========================================================================
  function addMapLegend() {
    const legendContainer = document.createElement('div');
    legendContainer.className = 'map-legend';
    legendContainer.innerHTML = `
      <h4>📍 Legenda Fase</h4>
      <div class="legend-item">
        <div class="legend-color legend-phase-1"></div>
        <span>Fase 1: Jalan Menuju Perang</span>
      </div>
      <div class="legend-item">
        <div class="legend-color legend-phase-2"></div>
        <span>Fase 2: Perang di Eropa</span>
      </div>
      <div class="legend-item">
        <div class="legend-color legend-phase-3"></div>
        <span>Fase 3: Pasifik & Asia</span>
      </div>
      <div class="legend-item">
        <div class="legend-color legend-phase-4"></div>
        <span>Fase 4: Kemanusiaan</span>
      </div>
      <div class="legend-item">
        <div class="legend-color legend-phase-5"></div>
        <span>Fase 5: Pascaperang</span>
      </div>
      <div class="legend-divider"></div>
      <div class="legend-item legend-item-gap">
        <div class="legend-ring-sample" aria-hidden="true"></div>
        <span>Cincin: kesenjangan tinggi</span>
      </div>
    `;
    document.querySelector('.map-container').appendChild(legendContainer);
  }

  // ==========================================================================
  // MAP SEARCH BAR
  // ==========================================================================
  function addMapSearchBar() {
    const searchContainer = document.createElement('div');
    searchContainer.className = 'map-search-bar';
    searchContainer.innerHTML = `
      <input type="text" class="map-search-input" placeholder="Cari lokasi, judul, tahun..." aria-label="Cari peristiwa di peta" />
      <button type="button" class="map-search-btn" id="map-search-btn" title="Cari di peta" aria-label="Cari di peta">🔍</button>
    `;
    document.querySelector('.map-container').appendChild(searchContainer);

    document.getElementById('map-search-btn').addEventListener('click', () => {
      const query = document.querySelector('.map-search-input').value.trim();
      if (query) {
        searchOnMap(query);
      }
    });

    document.querySelector('.map-search-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const query = e.target.value.trim();
        if (query) searchOnMap(query);
      }
    });
  }

  function searchOnMap(query) {
    if (!AppState.mapInstance || !window.L) return;

    query = query.toLowerCase().trim();
    
    ARCHIVE_DATA.phases.forEach(phase => {
      phase.events.forEach(ev => {
        const marker = AppState.mapMarkers.find(m => m._latlng && 
          ev.coords[0] === m._latlng.lat && ev.coords[1] === m._latlng.lng);
        
        if (marker) {
          const match = ev.title.toLowerCase().includes(query) || 
                       ev.location?.toLowerCase().includes(query) ||
                       ev.date?.toLowerCase().includes(query);
          
          if (match) {
            AppState.mapInstance.setView(ev.coords, 6, { animate: true });
            marker.openPopup();
          }
        }
      });
    });
  }

  // ==========================================================================
  // MAP VINTAGE OVERLAY
  // ==========================================================================
  function addMapVintageOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'map-vintage-overlay';
    document.querySelector('.map-container').appendChild(overlay);
  }

  // ==========================================================================
  // DISTANCE INFO PANEL
  // ==========================================================================
  function addDistanceInfoPanel() {
    const panel = document.createElement('div');
    panel.className = 'distance-info';
    panel.innerHTML = `
      <h5>📏 Jarak</h5>
      <p>Pilih marker untuk melihat jarak</p>
    `;
    document.querySelector('.map-container').appendChild(panel);
    
    AppState.distanceToMarker = null;
  }

  function showDistanceInfo(marker1, marker2) {
    const panel = document.querySelector('.distance-info');
    if (!panel) return;
    
    if (!marker1 || !marker2) {
      panel.classList.remove('show');
      return;
    }
    
    const d = AppState.mapInstance.distance(marker1._latlng, marker2._latlng);
    const km = (d / 1000).toFixed(1);
    
    panel.innerHTML = `
      <h5>📏 Jarak</h5>
      <p>${km} km antara marker yang dipilih</p>
      <button class="btn btn-sm btn-ghost" id="close-distance" style="margin-top: 8px; padding: 4px 8px;">Tutup</button>
    `;
    panel.classList.add('show');
    
    document.getElementById('close-distance')?.addEventListener('click', () => {
      panel.classList.remove('show');
    }, { once: true });
  }

  // ==========================================================================
  // MARKER VISIT TRACKING
  // ==========================================================================
  function setupMarkerInteraction() {
    const visitedMarkers = new Set();
    
    AppState.mapMarkers.forEach(marker => {
      marker.on('click', () => {
        const eventId = marker._latlng ? 
          `${marker._latlng.lat.toFixed(4)}_${marker._latlng.lng.toFixed(4)}` : null;
        
        if (eventId && !visitedMarkers.has(eventId)) {
          visitedMarkers.add(eventId);
          marker.getElement().classList.add('marker-visited');
          
          // Award experience in gamification
          if (window.Gamification) {
            window.Gamification.gainExperience(5, 'map_visit');
          }
        }
      });
    });
  }

  function renderMapFilterButtons() {
    const container = document.getElementById('map-filter-container');
    if (!container) return;
    container.innerHTML = `
      <button class="filter-btn active" data-filter="all">Semua Fase</button>
      <button class="filter-btn" data-filter="1">Fase 1: Jalan Menuju Perang</button>
      <button class="filter-btn" data-filter="2">Fase 2: Eropa</button>
      <button class="filter-btn" data-filter="3">Fase 3: Pasifik & Asia</button>
      <button class="filter-btn" data-filter="4">Fase 4: Kemanusiaan</button>
      <button class="filter-btn" data-filter="5">Fase 5: Pascaperang</button>
    `;

    container.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filterVal = btn.getAttribute('data-filter');
        filterMapByPhase(filterVal === 'all' ? null : parseInt(filterVal));
        if (window.ArchiveAudio) window.ArchiveAudio.playClick();
      });
    });
  }

  function plotAllEventsOnMap() {
    if (!AppState.mapInstance || !window.L) return;

    AppState.mapMarkers.forEach(m => AppState.mapInstance.removeLayer(m));
    AppState.mapMarkers = [];

    const activeLens = AppState.mapLens || 'contemporary';

    ARCHIVE_DATA.phases.forEach(phase => {
      phase.events.forEach(ev => {
        const marker = L.marker(ev.coords, {
          icon: buildMapMarkerIcon(phase, ev, activeLens)
        });
        marker.phaseId = phase.id;
        marker.phaseData = phase;
        marker.eventData = ev;

        marker.bindPopup(buildMapPopupContent(phase, ev, activeLens), {
          maxWidth: 320,
          minWidth: 290,
          autoPan: true,
          autoPanPaddingTopLeft: [60, 74],
          autoPanPaddingBottomRight: [230, 28],
          className: 'archive-leaflet-popup'
        });
        marker.addTo(AppState.mapInstance);
        AppState.mapMarkers.push(marker);
      });
    });
  }

  function filterMapByPhase(phaseId) {
    if (!AppState.mapInstance) return;
    AppState.mapActivePhaseFilter = phaseId;
    AppState.selectedMapEvent = null;
    AppState.mapMarkers.forEach(marker => {
      if (!phaseId || marker.phaseId === phaseId) {
        AppState.mapInstance.addLayer(marker);
      } else {
        AppState.mapInstance.removeLayer(marker);
      }
    });
    renderMapLensMaterial(AppState.mapLens || 'contemporary');
  }

  // ------------------------------------------------------------------------
  // 10. MODE DETEKTIF SUMBER (INTI PROYEK)
  // ------------------------------------------------------------------------
  const caseSelectorContainer = document.getElementById('case-selector');
  const caseBriefContainer = document.getElementById('case-brief');
  const sourcesGridContainer = document.getElementById('sources-grid');
  const ratingSectionContainer = document.getElementById('rating-section');
  const verdictPanelContainer = document.getElementById('verdict-panel');
  const wizardStepsEl = document.getElementById('wizard-steps');
  const comparePanelEl = document.getElementById('compare-panel');
  const wizardNavEl = document.getElementById('wizard-nav');
  const MIN_REASON = 30; // minimal alasan singkat: sebutkan penulis, waktu, dan tujuan

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function renderReferences(refs, title = 'Referensi & Bacaan Lanjutan') {
    if (!Array.isArray(refs) || !refs.length) return '';

    const items = refs.map(ref => {
      const label = typeof ref === 'string' ? ref : ref.label;
      const rawUrl = typeof ref === 'object' && ref ? ref.url : null;
      const safeUrl = rawUrl && /^https?:\/\//i.test(rawUrl) ? rawUrl : null;
      const text = escapeHtml(label || '');
      return `<li>${safeUrl
        ? `<a href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">${text}</a>`
        : text}</li>`;
    }).join('');

    return `
      <div class="references-block">
        <h5>${escapeHtml(title)}</h5>
        <ul>${items}</ul>
      </div>
    `;
  }

  function renderCaseSelector() {
    if (!caseSelectorContainer) return;
    caseSelectorContainer.innerHTML = '';

    ARCHIVE_DATA.cases.forEach((cs) => {
      const isDone = AppState.completedCases.has(cs.id);
      const isActive = cs.id === AppState.activeCaseId;

      const btn = document.createElement('button');
      btn.className = `case-btn ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`;
      btn.innerHTML = `
        <span class="check">✓</span>
        Kasus ${cs.id}
      `;
      btn.addEventListener('click', () => {
        AppState.activeCaseId = cs.id;
        if (window.ArchiveAudio) window.ArchiveAudio.playClick();
        renderCaseSelector();
        renderCase(cs.id);
      });
      caseSelectorContainer.appendChild(btn);
    });
  }

  function getCredibilityDetails(value) {
    if (value <= 25) {
      return { className: 'level-very-low', label: '⚠️ Propaganda / Sangat Bias' };
    } else if (value <= 50) {
      return { className: 'level-low', label: '⚡ Cenderung Bias / Perlu Diuji' };
    } else if (value <= 75) {
      return { className: 'level-mid', label: '⚖️ Cukup Berimbang' };
    } else {
      return { className: 'level-high', label: '🛡️ Sangat Kredibel & Kritis' };
    }
  }

  function renderCase(caseId) {
    const currentCase = ARCHIVE_DATA.cases.find(c => c.id === caseId);
    if (!currentCase) return;

    // Render Brief
    if (caseBriefContainer) {
      caseBriefContainer.innerHTML = `
        <div class="brief-icon">🔍</div>
        <div>
          <div class="section-label">${currentCase.badge}</div>
          <h3>${currentCase.title}</h3>
          <p>${currentCase.intro}</p>
          <div style="margin-top: 10px; font-weight: 600; color: var(--brick); font-size: 0.9rem;">
            Pertanyaan Kritis: "${escapeHtml(currentCase.question)}"
          </div>
          ${renderReferences(
            ARCHIVE_DATA.references && ARCHIVE_DATA.references.cases
              ? ARCHIVE_DATA.references.cases[currentCase.id]
              : null,
            'Referensi Kasus Ini'
          )}
        </div>
        <figure class="case-figure">
          <img src="assets/images/fase-${currentCase.phaseId}.svg" alt="Ilustrasi arsip untuk ${escapeHtml(currentCase.title)}" loading="lazy">
          <figcaption>Ilustrasi vektor orisinal, bukan foto peristiwa.</figcaption>
        </figure>
      `;
    }

    // Render Flip Cards for Sources
    if (sourcesGridContainer) {
      sourcesGridContainer.innerHTML = '';

      currentCase.sources.forEach((src) => {
        const cardWrapper = document.createElement('div');
        cardWrapper.className = 'flip-card';
        cardWrapper.setAttribute('role', 'button');
        cardWrapper.setAttribute('tabindex', '0');
        cardWrapper.setAttribute('aria-pressed', 'false');
        cardWrapper.setAttribute('aria-label', `Balik kartu sumber: ${src.title}`);
        cardWrapper.innerHTML = `
          <div class="flip-card-inner">
            <!-- DEPAN KARTU -->
            <div class="flip-card-front">
              <div>
                <span class="source-type ${src.type}">${src.type === 'primer' ? 'Sumber Primer' : 'Sumber Sekunder'}</span>
              </div>
              <div class="source-header">
                <div class="source-title">${src.title}</div>
                <div class="source-meta">📅 ${src.year} · 📍 ${src.location}</div>
                <div class="source-meta" style="font-weight: 600; color: var(--dark-brown);">✍️ ${src.author}</div>
              </div>
              <div class="source-quote">
                "${src.quote}"
              </div>
              <div class="source-claim">
                <strong>Klaim Utama:</strong> ${src.claim}
              </div>
              <div class="flip-hint">
                <span>🔄</span> Klik kartu untuk memeriksa konteks & bias penulis
              </div>
            </div>

            <!-- BELAKANG KARTU (METADATA ARSIP) -->
            <div class="flip-card-back">
              <div class="back-header">
                🔍 Identifikasi Penulis & Konteks Arsip
              </div>
              <div class="back-field">
                <div class="field-label">Konteks Pembuatan:</div>
                <div class="field-value">${src.context}</div>
              </div>
              <div class="back-field">
                <div class="field-label">Tujuan Penulis (Intent):</div>
                <div class="field-value">${src.intent}</div>
              </div>
              <div class="back-bias-note">
                <div class="field-label" style="color: var(--brick-light);">Analisis Bias:</div>
                ${src.bias}
              </div>
              <div class="flip-hint" style="color: var(--tan-light); margin-top: auto;">
                <span>🔄</span> Klik untuk membalik kembali ke kutipan
              </div>
            </div>
          </div>
        `;

        const toggleFlip = () => {
          const flipped = cardWrapper.classList.toggle('flipped');
          cardWrapper.setAttribute('aria-pressed', String(flipped));
          if (window.ArchiveAudio) window.ArchiveAudio.playPaperFlip();
        };

        cardWrapper.addEventListener('click', toggleFlip);
        cardWrapper.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
          }
        });

        // 3D Card Tilt Interaction on mouse move (hanya perangkat pointer presisi
        // dan bila pengguna tidak meminta animasi dikurangi)
        cardWrapper.addEventListener('mousemove', (e) => {
          if (prefersReducedMotion) return;
          if (!window.matchMedia('(pointer: fine)').matches) return;
          if (cardWrapper.classList.contains('flipped')) return;
          const rect = cardWrapper.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          const rotateX = (-y / (rect.height / 2)) * 6;
          const rotateY = (x / (rect.width / 2)) * 6;
          const inner = cardWrapper.querySelector('.flip-card-inner');
          if (inner) {
            inner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
          }
        });

        cardWrapper.addEventListener('mouseleave', () => {
          const inner = cardWrapper.querySelector('.flip-card-inner');
          if (inner && !cardWrapper.classList.contains('flipped')) {
            inner.style.transform = 'rotateX(0deg) rotateY(0deg)';
          }
        });

        sourcesGridContainer.appendChild(cardWrapper);
      });
    }

    // ---- LANGKAH 2: BANDINGKAN ----
    renderComparePanel(currentCase);

    // ---- LANGKAH 3: BERI PENILAIAN (penanda kredibilitas + alasan singkat wajib) ----
    if (ratingSectionContainer) {
      const savedRatings = AppState.caseRatings[caseId] || {};
      const savedReasons = AppState.caseReasons[caseId] || {};

      ratingSectionContainer.innerHTML = `
        <h4>⚖️ Beri Penilaian: Seberapa Kredibel Setiap Sumber?</h4>
        <p class="text-muted" style="margin-bottom: 20px; font-size: 0.88rem;">
          Seret penanda pada spektrum (kiri = sangat bias/meragukan, kanan = sangat kredibel &amp; teruji). Lalu tulis <strong>alasan singkat</strong> (minimal ${MIN_REASON} karakter) untuk setiap sumber: siapa penulisnya, kapan ditulis, dan untuk siapa.
          <button type="button" class="link-btn" id="btn-reread-sources">↩ Lihat ulang kartu sumber</button>
        </p>
        <div class="rating-grid" id="rating-sliders-container"></div>
        <div style="margin-top: 26px; text-align: center;">
          <button class="btn btn-primary btn-lg" id="btn-submit-verdict">
            Periksa &amp; Analisis Arsip
          </button>
          <div class="rating-hint" id="rating-hint" aria-live="polite"></div>
        </div>
      `;

      const slidersContainer = document.getElementById('rating-sliders-container');
      currentCase.sources.forEach(src => {
        const currentVal = savedRatings[src.id] !== undefined ? savedRatings[src.id] : 50;
        const credDetails = getCredibilityDetails(currentVal);
        const reasonVal = savedReasons[src.id] || '';

        const row = document.createElement('div');
        row.className = 'rating-item rating-item-v2';
        row.innerHTML = `
          <div class="rating-head">
            <div>
              <span class="source-type ${src.type}">${src.type === 'primer' ? 'Sumber Primer' : 'Sumber Sekunder'}</span>
              <div class="rating-source-name">${src.title}</div>
              <div class="rating-source-meta">${src.author} (${src.year})</div>
              <div class="rating-claim"><strong>Klaim:</strong> ${src.claim}</div>
            </div>
            <div class="slider-value" id="val-${src.id}">${currentVal}%</div>
          </div>
          <div class="credibility-level-tag ${credDetails.className}" id="tag-${src.id}">
            ${credDetails.label}
          </div>
          <div class="credibility-slider">
            <label>Penanda:</label>
            <div class="slider-wrap">
              <input type="range" class="slider" min="0" max="100" value="${currentVal}" data-source-id="${src.id}" aria-label="Kredibilitas ${escapeHtml(src.title)}" aria-describedby="tag-${src.id} count-${src.id}" aria-valuetext="${currentVal} persen: ${escapeHtml(credDetails.label)}">
              <div class="slider-scale"><span>Propaganda</span><span>Perlu diuji</span><span>Berimbang</span><span>Kredibel</span></div>
            </div>
          </div>
          <div class="reason-field">
            <label for="reason-${src.id}">Alasan singkat <span class="req">(wajib)</span></label>
            <textarea class="reasoning-box reason-input" id="reason-${src.id}" data-source-id="${src.id}" rows="2" maxlength="280" placeholder="Contoh: Ditulis pejabat untuk membenarkan keputusan perang kepada rakyatnya, jadi perlu dibaca dengan hati-hati.">${escapeHtml(reasonVal)}</textarea>
            <div class="reason-count" id="count-${src.id}"></div>
          </div>
        `;

        const slider = row.querySelector('input[type="range"]');
        const valDisplay = row.querySelector('.slider-value');
        const tagDisplay = row.querySelector(`#tag-${src.id}`);
        const reasonInput = row.querySelector('.reason-input');
        const reasonCount = row.querySelector('.reason-count');

        slider.addEventListener('input', (e) => {
          const val = parseInt(e.target.value, 10);
          valDisplay.textContent = `${val}%`;
          const updated = getCredibilityDetails(val);
          tagDisplay.className = `credibility-level-tag ${updated.className}`;
          tagDisplay.textContent = updated.label;
          slider.setAttribute('aria-valuetext', `${val} persen: ${updated.label}`);

          if (window.ArchiveAudio) window.ArchiveAudio.playTick();
        });

        const refreshCount = () => {
          const len = reasonInput.value.trim().length;
          const ok = len >= MIN_REASON;
          reasonCount.textContent = ok ? `✓ ${len} karakter` : `${len}/${MIN_REASON} karakter minimal`;
          reasonCount.classList.toggle('ok', ok);
          if (ok) reasonInput.classList.remove('invalid');
        };
        reasonInput.addEventListener('input', refreshCount);
        refreshCount();

        slidersContainer.appendChild(row);
      });

      document.getElementById('btn-submit-verdict').addEventListener('click', () => {
        submitCaseEvaluation(currentCase);
      });
      document.getElementById('btn-reread-sources').addEventListener('click', () => setCaseStep(1));
    }

    // Kasus yang sudah dinilai boleh membuka semua langkah; kasus baru mulai dari langkah 1
    AppState.caseMaxStep = AppState.completedCases.has(caseId) ? 4 : 1;
    setCaseStep(1, { scroll: false });
  }

  // ------------------------------------------------------------------------
  // 9b. WIZARD 4 LANGKAH: Baca Sumber → Bandingkan → Beri Penilaian → Dapat Penjelasan
  // ------------------------------------------------------------------------
  const WIZARD_STEPS = [
    { id: 1, icon: '📖', label: 'Baca Sumber', desc: 'Kartu sumber ditampilkan berdampingan. Perhatikan label jenis (primer/sekunder) dan tahunnya. Klik kartu untuk membalik dan melihat konteks penulis.' },
    { id: 2, icon: '🔎', label: 'Bandingkan', desc: 'Lihat perbedaan angka, sudut pandang, dan klaim antar sumber. Klik baris tabel untuk menandai perbedaan yang menurutmu penting.' },
    { id: 3, icon: '⚖️', label: 'Beri Penilaian', desc: 'Seret penanda kredibilitas untuk tiap sumber, lalu tulis alasan singkat.' },
    { id: 4, icon: '🗝️', label: 'Dapat Penjelasan', desc: 'Arsiparis menjelaskan secara netral mengapa sumber-sumber ini berbeda, lengkap dengan skor kasus.' }
  ];

  function getActiveCase() {
    return ARCHIVE_DATA.cases.find(c => c.id === AppState.activeCaseId);
  }

  function setCaseStep(step, opts = {}) {
    const currentCase = getActiveCase();
    if (!currentCase) return;

    // Langkah 4 hanya terbuka setelah penilaian dikirim
    if (step === 4 && !AppState.completedCases.has(currentCase.id)) step = 3;

    AppState.caseStep = step;
    AppState.caseMaxStep = Math.max(AppState.caseMaxStep, step);

    const toggle = (el, visible) => { if (el) el.style.display = visible ? '' : 'none'; };
    toggle(sourcesGridContainer, step === 1);
    toggle(comparePanelEl, step === 2);
    toggle(ratingSectionContainer, step === 3);

    if (verdictPanelContainer) {
      if (step === 4) {
        showVerdictPanel(currentCase, false);
      } else {
        verdictPanelContainer.classList.remove('visible');
        verdictPanelContainer.style.display = 'none';
      }
    }

    renderWizardSteps();
    renderWizardNav();
    updateJourney();

    if (opts.scroll !== false && wizardStepsEl) {
      wizardStepsEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function renderWizardSteps() {
    if (!wizardStepsEl) return;
    const done = AppState.completedCases.has(AppState.activeCaseId);
    const maxStep = done ? 4 : AppState.caseMaxStep;
    const current = WIZARD_STEPS.find(s => s.id === AppState.caseStep);

    wizardStepsEl.innerHTML = '<div class="wizard-bar" role="tablist"></div><p class="wizard-desc"></p>';
    const bar = wizardStepsEl.querySelector('.wizard-bar');
    wizardStepsEl.querySelector('.wizard-desc').textContent = current ? current.desc : '';

    WIZARD_STEPS.forEach(st => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      const isDoneStep = st.id < AppState.caseStep;
      btn.className = `wizard-step ${AppState.caseStep === st.id ? 'active' : ''} ${isDoneStep ? 'done' : ''}`;
      btn.disabled = st.id > maxStep;
      btn.innerHTML = `<span class="ws-num">${isDoneStep ? '✓' : st.id}</span><span class="ws-label">${st.label}</span>`;
      btn.addEventListener('click', () => {
        if (window.ArchiveAudio) window.ArchiveAudio.playClick();
        setCaseStep(st.id);
      });
      bar.appendChild(btn);
    });
  }

  function renderWizardNav() {
    if (!wizardNavEl) return;
    const step = AppState.caseStep;
    wizardNavEl.innerHTML = '';
    wizardNavEl.style.display = step === 4 ? 'none' : 'flex';

    const addBtn = (label, cls, target) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `btn ${cls}`;
      b.textContent = label;
      b.addEventListener('click', () => {
        if (window.ArchiveAudio) window.ArchiveAudio.playClick();
        setCaseStep(target);
      });
      wizardNavEl.appendChild(b);
    };

    if (step === 1) addBtn('Lanjut: Bandingkan Sumber ▶', 'btn-primary', 2);
    if (step === 2) {
      addBtn('◀ Baca Ulang Sumber', 'btn-ghost', 1);
      addBtn('Lanjut: Beri Penilaian ▶', 'btn-primary', 3);
    }
    if (step === 3) addBtn('◀ Kembali ke Perbandingan', 'btn-ghost', 2);
  }

  // Ambil tahun pertama (4 digit) dari teks seperti "3 September 1939"
  function extractYear(str) {
    const m = String(str).match(/\d{4}/);
    return m ? parseInt(m[0], 10) : null;
  }

  // Ambil angka bermakna dari teks (angka berunit atau >= 3 digit, bukan tahun)
  function extractFigures(text) {
    const re = /(\d[\d.,]*)(%|\s+(?:juta|ribu|ratus|miliar|persen|jiwa|orang|korban|kapal|pesawat|tank|prajurit|tentara|km|kilometer|hari|bulan|tahun))?/gi;
    const found = [];
    let m;
    while ((m = re.exec(text)) !== null) {
      const num = m[1].replace(/[.,]+$/, '');
      const unit = m[2] ? m[2].trim() : '';
      const digits = num.replace(/\D/g, '');
      if (!unit) {
        if (/^\d{1,2}[.:]\d{2}$/.test(num)) continue; // jam, mis. 11.00
        if (digits.length < 3) continue;
        if (/^(18|19|20)\d{2}$/.test(digits)) continue; // tahun
      }
      const label = unit ? (unit === '%' ? `${num}%` : `${num} ${unit}`) : num;
      if (!found.includes(label)) found.push(label);
    }
    return found;
  }

  function renderComparePanel(currentCase) {
    if (!comparePanelEl) return;
    const sources = currentCase.sources;

    const years = sources.map(s => extractYear(s.year)).filter(y => y !== null);
    const minY = Math.min(...years);
    const maxY = Math.max(...years);
    const primerCount = sources.filter(s => s.type === 'primer').length;
    const sekunderCount = sources.length - primerCount;

    const rows = [
      {
        label: 'Jenis Sumber',
        differs: primerCount > 0 && sekunderCount > 0,
        cell: s => `<span class="source-type ${s.type}">${s.type === 'primer' ? 'Primer' : 'Sekunder'}</span>`
      },
      {
        label: 'Tahun',
        differs: years.length > 1 && maxY !== minY,
        cell: s => escapeHtml(s.year)
      },
      { label: 'Penulis', differs: true, cell: s => escapeHtml(s.author) },
      { label: 'Tempat', differs: true, cell: s => escapeHtml(s.location) },
      { label: 'Klaim Utama', differs: true, cell: s => escapeHtml(s.claim) },
      {
        label: 'Angka yang Disebut',
        differs: false,
        cell: s => {
          const figs = extractFigures(s.quote);
          return figs.length ? figs.map(f => `<span class="fig-chip">${escapeHtml(f)}</span>`).join(' ') : '<span class="text-muted">—</span>';
        }
      }
    ];

    const headCells = sources.map(s => `<th scope="col">${escapeHtml(s.title)}</th>`).join('');
    const bodyRows = rows.map(r => `
      <tr class="${r.differs ? 'differs' : ''}" tabindex="0" role="button" aria-pressed="false" aria-label="Tandai perbedaan pada baris ${r.label}">
        <th scope="row">${r.label}</th>
        ${sources.map(s => `<td>${r.cell(s)}</td>`).join('')}
      </tr>`).join('');

    const timeSpan = maxY !== minY
      ? `Rentang waktu: <strong>${minY} – ${maxY}</strong> (selisih ${maxY - minY} tahun)`
      : `Seluruh sumber berasal dari tahun <strong>${minY}</strong>`;

    comparePanelEl.innerHTML = `
      <h4>🔎 Bandingkan Sumber</h4>
      <div class="compare-findings">
        <span class="finding-chip">${timeSpan}</span>
        <span class="finding-chip">Komposisi: <strong>${primerCount} primer · ${sekunderCount} sekunder</strong></span>
      </div>
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead><tr><th scope="col"></th>${headCells}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
      </div>
      <p class="compare-hint">
        Pertanyaan kritis: <em>"${escapeHtml(currentCase.question)}"</em><br>
        Klik baris untuk menandai perbedaan penting. Butuh konteks penulis?
        <button type="button" class="link-btn" id="btn-compare-back">Balik kartu sumber di langkah 1</button>
      </p>
    `;

    comparePanelEl.querySelectorAll('tbody tr').forEach(tr => {
      const mark = () => {
        const marked = tr.classList.toggle('marked');
        tr.setAttribute('aria-pressed', String(marked));
        if (window.ArchiveAudio) window.ArchiveAudio.playTick();
      };
      tr.addEventListener('click', mark);
      tr.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mark(); }
      });
    });
    const backBtn = document.getElementById('btn-compare-back');
    if (backBtn) backBtn.addEventListener('click', () => setCaseStep(1));
  }

  // Skor kasus: seberapa dekat penilaian pengguna dengan rekomendasi sejarawan
  function computeCaseScore(currentCase, ratings) {
    const ideal = currentCase.idealScores;
    let totalDiff = 0;
    currentCase.sources.forEach(src => {
      const userVal = ratings[src.id] !== undefined ? ratings[src.id] : 50;
      const idealVal = ideal[src.id] || 75;
      totalDiff += Math.abs(userVal - idealVal);
    });
    const maxDiff = currentCase.sources.length * 100;
    // Skor 0-100: makin dekat penilaian pengguna dengan rekomendasi
    // sejarawan, makin tinggi skornya. Tidak ada lagi nilai minimum palsu.
    return Math.max(0, Math.min(100, Math.round(100 - (totalDiff / maxDiff) * 100)));
  }

  function submitCaseEvaluation(currentCase) {
    const ratings = {};
    ratingSectionContainer.querySelectorAll('input[type="range"]').forEach(s => {
      ratings[s.getAttribute('data-source-id')] = parseInt(s.value, 10);
    });

    // Alasan singkat wajib diisi untuk setiap sumber
    const reasons = {};
    let firstInvalid = null;
    ratingSectionContainer.querySelectorAll('.reason-input').forEach(t => {
      const text = t.value.trim();
      reasons[t.getAttribute('data-source-id')] = text;
      const ok = text.length >= MIN_REASON;
      t.classList.toggle('invalid', !ok);
      if (!ok && !firstInvalid) firstInvalid = t;
    });

    if (firstInvalid) {
      const hint = document.getElementById('rating-hint');
      if (hint) hint.textContent = `Tulis alasan singkat (minimal ${MIN_REASON} karakter) untuk setiap sumber sebelum melanjutkan.`;
      if (window.ArchiveAudio) window.ArchiveAudio.playWrong();
      showToast('Alasan singkat untuk setiap sumber wajib diisi.');
      firstInvalid.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
      firstInvalid.focus();
      return;
    }

    AppState.caseRatings[currentCase.id] = ratings;
    AppState.caseReasons[currentCase.id] = reasons;
    AppState.caseScores[currentCase.id] = computeCaseScore(currentCase, ratings);
    AppState.completedCases.add(currentCase.id);
    AppState.save();

    renderCaseSelector();
    setCaseStep(4);
    updateGlobalProgress();

    if (window.ArchiveAudio) window.ArchiveAudio.playSolve();
    showToast(`Kasus ${currentCase.id} berhasil diteliti & tersimpan!`);
  }

  function showVerdictPanel(currentCase, animateScroll = true) {
    if (!verdictPanelContainer) return;

    const userRatings = AppState.caseRatings[currentCase.id] || {};
    const userReasons = AppState.caseReasons[currentCase.id] || {};
    const ideal = currentCase.idealScores;
    const accuracy = AppState.caseScores[currentCase.id] !== undefined
      ? AppState.caseScores[currentCase.id]
      : computeCaseScore(currentCase, userRatings);

    let sourcesHtml = '';
    currentCase.sources.forEach(src => {
      const userVal = userRatings[src.id] !== undefined ? userRatings[src.id] : 50;
      const idealVal = ideal[src.id] || 75;
      let scoreClass = 'score-high';
      if (idealVal < 50) scoreClass = 'score-low';
      else if (idealVal < 80) scoreClass = 'score-mid';

      const reasonHtml = userReasons[src.id]
        ? `<span>Alasan Anda: "${escapeHtml(userReasons[src.id])}"</span>`
        : '';

      sourcesHtml += `
        <div class="verdict-source-item">
          <div class="source-score ${scoreClass}">${userVal}%</div>
          <div class="source-detail">
            <strong>${src.title}</strong>
            <span>Penilaian Anda: ${userVal}% · Rekomendasi Sejarawan: ${idealVal}%</span>
            ${reasonHtml}
            <span>Catatan Arsiparis: ${src.bias}</span>
          </div>
        </div>
      `;
    });

    verdictPanelContainer.innerHTML = `
      <div class="verdict-header">
        <div class="verdict-icon">⚖️</div>
        <div>
          <div class="verdict-title">${currentCase.verdict.headline}</div>
          <div class="verdict-subtitle">Laporan Pengungkapan Arsiparis Senior</div>
        </div>
      </div>

      <div class="verdict-score-box">
        <div class="score-label">Skor Kasus · Ketelitian Detektif Sumber</div>
        <div class="final-score">${accuracy} <span style="font-size: 1rem; color: var(--tan);">/ 100</span></div>
        <div style="font-size: 0.82rem; color: var(--tan); margin-top: 4px;">Penilaian Kritis Berhasil Direkam ke Balai Arsip</div>
      </div>

      <div class="verdict-explanation">
        ${currentCase.verdict.explanation.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}
      </div>

      <div class="verdict-sources">
        ${sourcesHtml}
      </div>

      ${renderReferences(
        ARCHIVE_DATA.references && ARCHIVE_DATA.references.cases
          ? ARCHIVE_DATA.references.cases[currentCase.id]
          : null,
        'Sumber & Bacaan Lanjutan untuk Kasus Ini'
      )}

      <div class="verdict-message">
        "${currentCase.verdict.lesson}"
      </div>

      <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 24px;">
        <button class="btn btn-secondary" id="btn-next-case">
          ${currentCase.id < 5 ? 'Lanjut ke Kasus Berikutnya ▶' : '🏆 Selesai Semua Kasus! Lihat Skor Akhir'}
        </button>
        <button class="btn btn-ghost" id="btn-re-evaluate">
          Ulangi Penilaian Kasus Ini
        </button>
      </div>
    `;

    verdictPanelContainer.style.display = 'block';
    verdictPanelContainer.classList.add('visible');

    if (animateScroll) {
      setTimeout(() => {
        verdictPanelContainer.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }, 100);
    }

    const btnNext = document.getElementById('btn-next-case');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        if (currentCase.id < 5) {
          AppState.activeCaseId = currentCase.id + 1;
          renderCaseSelector();
          renderCase(AppState.activeCaseId);
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        } else {
          showPage('page-skor');
        }
      });
    }

    const btnReEval = document.getElementById('btn-re-evaluate');
    if (btnReEval) {
      btnReEval.addEventListener('click', () => setCaseStep(3));
    }
  }

  // ------------------------------------------------------------------------
  // 11. MODE KUIS (PILIHAN GANDA & FEEDBACK ANIMASI)
  // ------------------------------------------------------------------------
  const quizCounterEl = document.getElementById('quiz-counter');
  const quizProgressFill = document.getElementById('quiz-progress-fill');
  const quizTextEl = document.getElementById('quiz-text');
  const quizImageTitle = document.getElementById('quiz-image-title');
  const quizImageCredit = document.getElementById('quiz-image-credit');
  const quizAnswersContainer = document.getElementById('quiz-answers');
  const quizFeedbackBanner = document.getElementById('quiz-feedback');
  const btnNextQuestion = document.getElementById('btn-next-question');

  function renderQuizQuestion() {
    const questions = ARCHIVE_DATA.quizzes;
    if (!questions.length) return;

    // Jangan pernah melewati batas indeks, termasuk saat state lama dimuat.
    AppState.quizCurrentIndex = Math.min(
      Math.max(0, AppState.quizCurrentIndex),
      questions.length - 1
    );

    const currentQ = questions[AppState.quizCurrentIndex];
    const existing = AppState.getQuizAnswer(currentQ.id);
    const answered = !!existing;

    const progressPercent = ((AppState.quizCurrentIndex + (answered ? 1 : 0)) / questions.length) * 100;
    if (quizProgressFill) quizProgressFill.style.width = `${Math.min(100, progressPercent)}%`;
    if (quizCounterEl) quizCounterEl.textContent = `SOAL ${AppState.quizCurrentIndex + 1} DARI ${questions.length} · FASE ${currentQ.phase}`;
    if (quizTextEl) quizTextEl.textContent = currentQ.question;

    // Foto arsip lokal. Rantai fallback: foto soal -> ilustrasi SVG soal ->
    // ilustrasi fase -> sembunyikan gambar (keterangan tetap tampil).
    const quizPhase = ARCHIVE_DATA.phases.find(p => p.id === currentQ.phase);
    const fallbackLabel = quizPhase
      ? `Ilustrasi Fase ${quizPhase.id}: ${quizPhase.title}`
      : 'Ilustrasi fase sejarah';
    const customSrc = currentQ.image || '';
    const quizSvgSrc = `assets/images/quiz-${String(currentQ.id).padStart(2, '0')}.svg`;
    const phaseSrc = `assets/images/fase-${currentQ.phase}.svg`;
    const quizImageEl = document.getElementById('quiz-image');

    const applyQuizImageCaption = (kind) => {
      const title = currentQ.imageTitle || '';
      const isPhoto = kind === 'photo';
      const isQuizSvg = kind === 'quiz-fallback';
      let caption = '';
      if (title) {
        if (isPhoto) caption = `📷 Foto Arsip: ${title}`;
        else if (isQuizSvg) caption = `📄 Ilustrasi Arsip: ${title}`;
        else caption = quizPhase ? `🗂️ Ilustrasi Fase ${quizPhase.id}: ${title}` : `🗂️ ${fallbackLabel}`;
      } else {
        caption = isPhoto ? '📷 Foto Arsip Terkait' : (isQuizSvg ? '📄 Ilustrasi Arsip Terkait' : fallbackLabel);
      }
      if (quizImageTitle) quizImageTitle.textContent = caption;
      if (quizImageEl) {
        if (isPhoto) quizImageEl.alt = currentQ.imageAlt || `Foto arsip: ${title || 'dokumen sejarah'}`;
        else if (isQuizSvg) quizImageEl.alt = title ? `Ilustrasi arsip: ${title}` : 'Ilustrasi arsip terkait';
        else quizImageEl.alt = title ? `${fallbackLabel} — ${title}` : fallbackLabel;
      }
      if (quizImageCredit) {
        if (isPhoto && currentQ.imageCredit) {
          quizImageCredit.innerHTML = currentQ.imageCreditUrl
            ? `Sumber: <a href="${escapeHtml(currentQ.imageCreditUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(currentQ.imageCredit)}</a>`
            : `Sumber: ${escapeHtml(currentQ.imageCredit)}`;
          quizImageCredit.style.display = 'block';
        } else {
          quizImageCredit.textContent = '';
          quizImageCredit.style.display = 'none';
        }
      }
    };

    const showQuizImage = (src, kind) => {
      if (!quizImageEl) { applyQuizImageCaption(kind); return; }
      applyQuizImageCaption(kind);
      quizImageEl.onerror = () => {
        if (kind === 'photo') {
          // Foto soal gagal dimuat -> pakai ilustrasi SVG khusus soal.
          showQuizImage(quizSvgSrc, 'quiz-fallback');
        } else if (kind === 'quiz-fallback') {
          // Ilustrasi soal gagal dimuat -> pakai ilustrasi fase.
          showQuizImage(phaseSrc, 'phase-fallback');
        } else {
          // Semua fallback gagal: sembunyikan gambar, judul tetap tampil.
          quizImageEl.onerror = null;
          quizImageEl.style.display = 'none';
        }
      };
      quizImageEl.style.display = 'block';
      quizImageEl.src = src;
    };

    if (customSrc) showQuizImage(customSrc, 'photo');
    else showQuizImage(quizSvgSrc, 'quiz-fallback');

    if (quizFeedbackBanner) {
      quizFeedbackBanner.className = 'feedback-banner';
      quizFeedbackBanner.style.display = answered ? 'block' : 'none';
      quizFeedbackBanner.textContent = '';
      if (answered) {
        quizFeedbackBanner.className = `feedback-banner ${existing.correct ? 'correct' : 'incorrect'} visible`;
        quizFeedbackBanner.innerHTML = `<strong>${existing.correct ? 'Tepat Sekali!' : 'Kurang Tepat.'}</strong> ${escapeHtml(currentQ.explanation)}`;
      }
    }

    if (btnNextQuestion) {
      btnNextQuestion.style.display = answered ? 'inline-flex' : 'none';
      if (AppState.quizCurrentIndex === questions.length - 1) {
        btnNextQuestion.textContent = 'Selesai, Lihat Skor & Pembahasan';
      } else {
        btnNextQuestion.textContent = 'Pertanyaan Selanjutnya ▶';
      }
    }

    if (quizAnswersContainer) {
      quizAnswersContainer.innerHTML = '';
      const letters = ['A', 'B', 'C', 'D'];

      currentQ.options.forEach((opt, optIndex) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'answer-btn';
        btn.innerHTML = `
          <div class="answer-letter">${letters[optIndex]}</div>
          <div style="flex: 1;">${escapeHtml(opt)}</div>
        `;

        if (answered) {
          btn.classList.add('locked');
          btn.disabled = true;
          btn.setAttribute('aria-disabled', 'true');
          if (optIndex === currentQ.correctIndex) btn.classList.add('correct');
          if (optIndex === existing.selectedIndex && !existing.correct) btn.classList.add('incorrect');
        } else {
          btn.addEventListener('click', () => {
            handleQuizAnswer(currentQ, optIndex, btn);
          });
        }

        quizAnswersContainer.appendChild(btn);
      });
    }
  }

  function handleQuizAnswer(currentQ, selectedIndex, selectedBtn) {
    // Satu soal hanya bisa dijawab sekali. Ini mencegah skor bertambah
    // berulang saat halaman dimuat ulang atau soal dibuka kembali.
    if (AppState.getQuizAnswer(currentQ.id)) return;

    const buttons = quizAnswersContainer.querySelectorAll('.answer-btn');
    buttons.forEach(b => {
      b.classList.add('locked');
      b.disabled = true;
      b.setAttribute('aria-disabled', 'true');
    });

    const isCorrect = selectedIndex === currentQ.correctIndex;
    selectedBtn.classList.add(isCorrect ? 'correct' : 'incorrect');
    if (!isCorrect && buttons[currentQ.correctIndex]) {
      buttons[currentQ.correctIndex].classList.add('correct');
    }

    AppState.quizAnswers = AppState.quizAnswers
      .filter(a => a.qId !== currentQ.id)
      .concat({ qId: currentQ.id, selectedIndex, correct: isCorrect });
    AppState.recalculateQuizScore();
    AppState.save();

    if (window.ArchiveAudio) {
      if (isCorrect) window.ArchiveAudio.playSuccess();
      else window.ArchiveAudio.playWrong();
    }

    if (quizFeedbackBanner) {
      quizFeedbackBanner.className = `feedback-banner ${isCorrect ? 'correct' : 'incorrect'} visible`;
      quizFeedbackBanner.style.display = 'block';
      quizFeedbackBanner.innerHTML = `<strong>${isCorrect ? 'Tepat Sekali!' : 'Kurang Tepat.'}</strong> ${escapeHtml(currentQ.explanation)}`;
    }

    updateGlobalProgress();

    if (btnNextQuestion) {
      btnNextQuestion.style.display = 'inline-flex';
      btnNextQuestion.textContent = AppState.quizCurrentIndex === ARCHIVE_DATA.quizzes.length - 1
        ? 'Selesai, Lihat Skor & Pembahasan'
        : 'Pertanyaan Selanjutnya ▶';
    }
  }

  if (btnNextQuestion) {
    btnNextQuestion.addEventListener('click', () => {
      if (AppState.quizCurrentIndex < ARCHIVE_DATA.quizzes.length - 1) {
        AppState.quizCurrentIndex++;
        AppState.save();
        renderQuizQuestion();
      } else {
        AppState.save();
        showPage('page-skor');
      }
    });
  }

  // ------------------------------------------------------------------------
  // 12. MODE SKOR & LENCANA DENGAN ANIMASI HITUNG
  // ------------------------------------------------------------------------
  function renderScorePage() {
    const badgeRing = document.getElementById('badge-ring');
    const badgeLabel = document.getElementById('badge-label');
    const finalScoreValue = document.getElementById('final-total-score');
    const scoreCasesVal = document.getElementById('score-cases-val');
    const scoreExploreVal = document.getElementById('score-explore-val');
    const scoreQuizVal = document.getElementById('score-quiz-val');
    const recommendationText = document.getElementById('score-recommendation-text');

    const completedCasesCount = AppState.completedCases.size;
    const quizPts = AppState.quizScore;
    const targetPercent = updateGlobalProgress();

    if (scoreCasesVal) scoreCasesVal.textContent = `${completedCasesCount} dari 5 Kasus Selesai`;
    if (scoreExploreVal) scoreExploreVal.textContent = `${AppState.exploredPhases.size} dari 5 Fase Dibaca`;
    if (scoreQuizVal) scoreQuizVal.textContent = `${quizPts} Poin (dari 100)`;

    // Rincian skor tiap kasus
    const caseList = document.getElementById('score-case-list');
    if (caseList) {
      caseList.innerHTML = ARCHIVE_DATA.cases.map(cs => {
        const done = AppState.completedCases.has(cs.id);
        const sc = AppState.caseScores[cs.id];
        const shortTitle = escapeHtml(cs.title.replace(/^Kasus \d+:\s*/, ''));
        const result = done ? (sc !== undefined ? `${sc} / 100` : 'Selesai') : 'Belum diselidiki';
        return `<div class="score-case-row ${done ? 'done' : ''}"><span class="sc-name">Kasus ${cs.id} · ${shortTitle}</span><span class="sc-val">${result}</span></div>`;
      }).join('');
    }

    // Animasi Hitung Angka Total Skor
    if (finalScoreValue) {
      if (AppState.scoreCounterTimer) {
        clearInterval(AppState.scoreCounterTimer);
        AppState.scoreCounterTimer = null;
      }
      if (targetPercent <= 0) {
        finalScoreValue.textContent = '0';
      } else {
        let currentVal = 0;
        const stepDuration = 1200 / targetPercent;
        AppState.scoreCounterTimer = setInterval(() => {
          currentVal++;
          finalScoreValue.textContent = currentVal;
          if (currentVal >= targetPercent) {
            clearInterval(AppState.scoreCounterTimer);
            AppState.scoreCounterTimer = null;
            finalScoreValue.textContent = targetPercent;
          }
        }, stepDuration);
      }
    }

    // Tentukan Lencana Kehormatan
    let badgeText = "Peneliti Arsip Pratama";
    let badgeIcon = "📜";

    if (targetPercent >= 85) {
      badgeText = "Arsiparis Utama WW2";
      badgeIcon = "🎖️";
    } else if (targetPercent >= 60) {
      badgeText = "Detektif Sumber Mahir";
      badgeIcon = "🔍";
    }

    if (badgeLabel) badgeLabel.textContent = badgeText;
    if (badgeRing) {
      badgeRing.innerHTML = `
        <span style="font-size: 3rem;">${badgeIcon}</span>
        <span class="badge-label">${badgeText}</span>
      `;
    }

    // Rekomendasi Personal
    if (recommendationText) {
      const unfinishedCases = [];
      for (let i = 1; i <= 5; i++) {
        if (!AppState.completedCases.has(i)) {
          unfinishedCases.push(`Kasus ${i}`);
        }
      }

      const unexploredPhases = [];
      for (let i = 1; i <= 5; i++) {
        if (!AppState.exploredPhases.has(i)) {
          unexploredPhases.push(`Fase ${i}`);
        }
      }

      if (unfinishedCases.length > 0) {
        recommendationText.innerHTML = `
          Anda masih memiliki berkas yang belum diselidiki di: <strong>${unfinishedCases.join(', ')}</strong>. Buka kembali mode Detektif Sumber untuk melengkapi investigasi arsip Anda!
        `;
      } else if (unexploredPhases.length > 0) {
        recommendationText.innerHTML = `
          Kasus detektif sudah lengkap. Namun fase <strong>${unexploredPhases.join(', ')}</strong> belum Anda jelajahi. Buka Mode Jelajah untuk membaca konteks dan referensi sejarahnya.
        `;
      } else if (quizPts < 80) {
        recommendationText.innerHTML = `
          Semua kasus detektif dan fase jelajah sudah Anda selesaikan! Namun skor kuis literasi Anda (${quizPts}/100) masih dapat ditingkatkan. Baca pembahasan kuis di bawah dan pelajari kembali catatan di Mode Jelajah.
        `;
      } else {
        recommendationText.innerHTML = `
          Luar biasa! Anda telah menguasai keahlian membaca sumber sejarah secara kritis. Anda tidak hanya mengingat peristiwa, tetapi mampu membedakan propaganda, mengenali bias pengarang, dan memahami perspektif yang berbeda.
        `;
      }
    }

    renderQuizReview();
  }

  function renderQuizReview() {
    const container = document.getElementById('score-quiz-review');
    if (!container) return;

    const answeredCount = AppState.quizAnswers.length;
    const correctCount = AppState.quizAnswers.filter(a => a.correct).length;

    if (!answeredCount) {
      container.innerHTML = `
        <h4>Pembahasan Kuis Literasi</h4>
        <p class="text-muted" style="font-size: 0.86rem;">
          Belum ada soal yang dijawab. Buka Mode Kuis untuk mulai menguji pemahaman sumber sejarah Anda.
        </p>
      `;
      return;
    }

    const items = ARCHIVE_DATA.quizzes.map((q, idx) => {
      const answer = AppState.getQuizAnswer(q.id);
      const status = !answer ? 'Belum dijawab' : answer.correct ? 'Benar' : 'Salah';
      const statusClass = !answer ? 'pending' : answer.correct ? 'correct' : 'incorrect';
      const chosen = answer && Number.isInteger(answer.selectedIndex) && q.options[answer.selectedIndex] !== undefined
        ? q.options[answer.selectedIndex]
        : '(belum dijawab)';

      return `
        <details class="quiz-review-item ${statusClass}">
          <summary>
            <span class="review-question">${idx + 1}. ${escapeHtml(q.question)}</span>
            <span class="review-status">${status}</span>
          </summary>
          <div class="review-body">
            <p><strong>Jawaban Anda:</strong> ${escapeHtml(chosen)}</p>
            <p><strong>Jawaban yang benar:</strong> ${escapeHtml(q.options[q.correctIndex])}</p>
            <p><strong>Penjelasan:</strong> ${escapeHtml(q.explanation)}</p>
          </div>
        </details>
      `;
    }).join('');

    container.innerHTML = `
      <h4>Pembahasan Kuis Literasi</h4>
      <p class="text-muted" style="font-size: 0.86rem; margin-bottom: 14px;">
        ${answeredCount} dari ${ARCHIVE_DATA.quizzes.length} soal terjawab, ${correctCount} benar.
        Buka tiap soal untuk membaca alasan jawaban yang tepat.
      </p>
      <div class="quiz-review-list">${items}</div>
    `;
  }

  function renderMenuReferences() {
    const container = document.getElementById('menu-references');
    if (!container) return;
    const refs = ARCHIVE_DATA.references ? ARCHIVE_DATA.references.general : null;
    container.innerHTML = `
      <h4>Sumber, Bacaan Lanjutan &amp; Kredit</h4>
      <p class="text-muted" style="font-size: 0.86rem;">
        Materi sejarah di situs ini disusun untuk latihan literasi sumber. Selalu periksa sumber primer dan bacaan akademik sebelum mengutipnya dalam tugas.
      </p>
      ${renderReferences(refs, 'Referensi Umum')}
      <p class="asset-credit">
        Ilustrasi gambar dibuat sebagai vektor orisinal (bukan foto peristiwa). Efek suara dihasilkan secara prosedural dengan Web Audio API.
      </p>
    `;
  }

  // Efek Perayaan Confetti di Halaman Skor
  function triggerConfetti() {
    if (prefersReducedMotion) return;

    const confettiContainer = document.createElement('div');
    confettiContainer.style.position = 'fixed';
    confettiContainer.style.inset = '0';
    confettiContainer.style.pointerEvents = 'none';
    confettiContainer.style.zIndex = '4500';
    document.body.appendChild(confettiContainer);

    const colors = ['#8A2A1F', '#D4AA5F', '#C4B08E', '#FAF6EE'];
    for (let i = 0; i < 40; i++) {
      const piece = document.createElement('div');
      piece.style.position = 'absolute';
      piece.style.width = `${Math.random() * 8 + 6}px`;
      piece.style.height = `${Math.random() * 12 + 6}px`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.top = '-20px';
      piece.style.opacity = '0.9';
      piece.style.borderRadius = '2px';
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;

      const fallDuration = Math.random() * 2.5 + 2;
      piece.style.transition = `top ${fallDuration}s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform ${fallDuration}s ease`;

      confettiContainer.appendChild(piece);

      setTimeout(() => {
        piece.style.top = '105vh';
        piece.style.transform = `rotate(${Math.random() * 720}deg) translateX(${Math.random() * 60 - 30}px)`;
      }, 20);
    }

    setTimeout(() => confettiContainer.remove(), 5000);
  }

  // Tombol Ulangi Misi
  const btnRestartMission = document.getElementById('btn-restart-mission');
  if (btnRestartMission) {
    btnRestartMission.addEventListener('click', () => {
      if (confirm('Apakah Anda yakin ingin mengulang seluruh misi dari awal? Data investigasi Anda akan direset.')) {
        AppState.reset();
        showPage('page-menu');
        showToast('Misi telah direset. Selamat bertugas kembali!');
      }
    });
  }

  // ------------------------------------------------------------------------
  // 13. STARTUP INITIALIZATION
  // ------------------------------------------------------------------------
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    setTimeout(() => {
      loadingScreen.style.opacity = '0';
      setTimeout(() => {
        loadingScreen.style.display = 'none';
        runTypewriter();
      }, 500);
    }, 400);
  } else {
    runTypewriter();
  }

  renderPhaseTabs();
  renderMenuReferences();
  updateGlobalProgress();
  updateJourney();
});
