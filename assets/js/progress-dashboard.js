/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2
 * Progress Dashboard & Per-Fase Achievement System
 * Menampilkan statistik detail per fase dan sistem pencapaian
 * ============================================================================
 */

class ProgressDashboard {
  constructor() {
    this.totalPhases = 5;
    this.totalCases = 5;
  }

  // Hitung progres per fase
  getPhaseProgress(completedCases) {
    const phaseProgress = [];

    ARCHIVE_DATA.phases.forEach((phase) => {
      const caseId = phase.id;
      const isCompleted = completedCases.has(caseId);
      const progress = isCompleted ? 100 : 0;

      phaseProgress.push({
        phaseId: phase.id,
        title: phase.title,
        period: phase.period,
        completed: isCompleted,
        progress,
      });
    });

    return phaseProgress;
  }

  // Hitung statistik kasus yang terselesaikan
  getCaseStats(completedCases) {
    const completedCount = completedCases.size;
    const remainingCount = this.totalCases - completedCount;
    const completionRate = Math.round((completedCount / this.totalCases) * 100);

    return {
      completedCount,
      remainingCount,
      completionRate,
    };
  }

  // Hitung statistik kuis
  getQuizStats(quizScore, quizAnswers) {
    const totalQuestions = ARCHIVE_DATA.quizzes.length;
    const correctAnswers = quizAnswers.filter((a) => a.correct).length;
    const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

    return {
      totalQuestions,
      correctAnswers,
      accuracy,
      quizScore,
    };
  }

  // Render dashboard progres
  render(completedCases, quizScore, quizAnswers) {
    const container = document.createElement('div');
    container.className = 'progress-dashboard';

    const phaseProgress = this.getPhaseProgress(completedCases);
    const caseStats = this.getCaseStats(completedCases);
    const quizStats = this.getQuizStats(quizScore, quizAnswers);

    container.innerHTML = `
      <div class="dashboard-header">
        <h2>📊 Detail Pencapaian Peneliti</h2>
        <p>Ringkasan progres investigasi Anda setiap fase sejarah</p>
      </div>

      <!-- Case Progress per Phase -->
      <div class="phase-progress-section">
        <h3>Progres Kasus Detektif per Fase</h3>
        <div class="phase-cards">
          ${phaseProgress
            .map(
              (phase) => `
            <div class="phase-card ${phase.completed ? 'completed' : ''}">
              <div class="phase-header">
                <span class="phase-number">${phase.phaseId}</span>
                <span class="phase-title">${phase.title}</span>
              </div>
              <div class="phase-period">${phase.period}</div>
              <div class="phase-progress-bar">
                <div class="phase-progress-fill" style="width: ${phase.progress}%"></div>
              </div>
              <div class="phase-status">
                ${phase.completed ? '✅ Selesai' : '⏳ Belum Terselesaikan'}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <!-- Case & Quiz Stats -->
      <div class="stats-section">
        <div class="stat-card">
          <div class="stat-number">${caseStats.completionRate}%</div>
          <div class="stat-label">Tingkat Selesai Kasus</div>
          <div class="stat-detail">${caseStats.completedCount} dari ${this.totalCases} kasus terselesaikan</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">${quizStats.accuracy}%</div>
          <div class="stat-label">Akurasi Kuis Literasi</div>
          <div class="stat-detail">${quizStats.correctAnswers} dari ${quizStats.totalQuestions} jawaban benar</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">${quizStats.quizScore}</div>
          <div class="stat-label">Skor Kuis (Maks 100)</div>
          <div class="stat-detail">Poin total dari kuis evaluasi</div>
        </div>
      </div>

      <!-- Timeline Progress -->
      <div class="timeline-progress-section">
        <h3>Sejarah yang Telah Dieksplorasi</h3>
        <div class="timeline-nodes">
          ${phaseProgress
            .map(
              (phase) => `
            <div class="timeline-node ${phase.completed ? 'active' : ''}" title="${phase.title}">
              <div class="node-circle">${phase.phaseId}</div>
              <div class="node-label">${phase.title}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>

      <div class="dashboard-actions">
        <button class="btn btn-ghost" id="btn-close-dashboard">Tutup Dashboard</button>
      </div>
    `;

    return container;
  }
}

window.ProgressDashboard = new ProgressDashboard();