/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2
 * Historical Timeline Comparison
 * Membandingkan dua versi sumber sejarah berbeda
 * ============================================================================
 */

class TimelineComparison {
  constructor() {
    this.comparisons = [];
    this.activeComparison = null;
  }

  // Register a comparison between two historical interpretations
  registerComparison(eventId, versionA, versionB) {
    const comparison = {
      id: Date.now(),
      eventId,
      versionA,
      versionB,
      createdAt: new Date().toISOString(),
      differences: this.analyzeDifferences(versionA, versionB)
    };
    
    this.comparisons.push(comparison);
    this.saveComparisons();
    return comparison;
  }

  analyzeDifferences(versionA, versionB) {
    // Simple text similarity analysis
    const differences = [];
    
    // Compare key fields
    const fields = ['description', 'context', 'bias', 'quote'];
    
    fields.forEach(field => {
      const aText = (versionA[field] || '').toLowerCase();
      const bText = (versionB[field] || '').toLowerCase();
      
      if (aText !== bText) {
        differences.push({
          field,
          versionA: versionA[field],
          versionB: versionB[field],
          type: this.identifyDifferenceType(aText, bText)
        });
      }
    });
    
    return differences;
  }

  identifyDifferenceType(textA, textB) {
    // Simple heuristic to identify difference type
    if (textA.length === 0 || textB.length === 0) return 'omission';
    if (textA.includes('bias') || textB.includes('bias')) return 'bias';
    if (textA.includes('propaganda') || textB.includes('propaganda')) return 'propaganda';
    if (textA.includes('fact') || textB.includes('fact')) return 'fact_check';
    return 'content';
  }

  // Render perbandingan antar sumber dalam satu kasus detektif.
  // Setiap sumber ditampilkan berdampingan lengkap dengan bias penulisnya.
  renderCaseComparison(caseId, container = null) {
    const data = window.ARCHIVE_DATA ||
      (typeof ARCHIVE_DATA !== 'undefined' ? ARCHIVE_DATA : null);

    if (!data || !Array.isArray(data.cases)) return '';

    const caseData = data.cases.find(item => String(item.id) === String(caseId));
    if (!caseData) return '';

    const sources = Array.isArray(caseData.sources) ? caseData.sources : [];

    const cards = sources.map((source, index) => `
      <div class="comparison-card">
        <div class="comparison-header">
          <span class="version-badge version-${index + 1}">
            ${source.type === 'primer' ? 'Sumber Primer' : 'Sumber Sekunder'} ${index + 1}
          </span>
          <span class="difference-count">${source.year || ''}</span>
        </div>
        <div class="comparison-content">
          <div class="compare-details">
            <div class="compare-field">
              <div class="field-label">Dokumen</div>
              <div class="field-value">
                <strong>${source.title || '—'}</strong><br>
                <span style="font-size:0.8rem; color:var(--text-muted);">
                  ${source.author || ''}${source.author && source.location ? ' · ' : ''}${source.location || ''}
                </span>
              </div>
            </div>
            <div class="compare-field">
              <div class="field-label">Klaim Utama</div>
              <div class="field-value">${source.claim || '—'}</div>
            </div>
            <div class="compare-field">
              <div class="field-label">Kutipan</div>
              <div class="field-value"><em>“${source.quote || '—'}”</em></div>
            </div>
            <div class="compare-field">
              <div class="field-label">Konteks</div>
              <div class="field-value">${source.context || '—'}</div>
            </div>
            <div class="compare-field">
              <div class="field-label">Kecenderungan Penulisan</div>
              <div class="field-value diff-bias"><mark class="highlight">${source.bias || '—'}</mark></div>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    const html = `
      <div class="timeline-comparison">
        <h3>${caseData.title}</h3>
        <div class="comparison-count">
          ${sources.length} sumber dibandingkan · ${caseData.badge || 'Analisis literasi sumber'}
        </div>
        <p style="margin: -8px 0 18px; font-size: 0.88rem; line-height: 1.6; color: var(--text-muted);">
          ${caseData.question || ''}
        </p>
        <div class="comparison-grid">${cards}</div>
      </div>
    `;

    if (container) container.innerHTML = html;
    return html;
  }

  // Render comparison side-by-side view
  renderComparison(eventId, container = null) {
    if (!ARCHIVE_DATA) return '';

    const event = ARCHIVE_DATA.phases
      .flatMap(p => p.events || [])
      .find(e => e.id === eventId || e.eventId === eventId);

    if (!event) return '';

    // Get alternate sources if available
    const primarySource = event;
    const alternateSources = event.alternateVersions || event.comparisons || [];

    const comparisonCount = alternateSources.length;
    
    let html = `
      <div class="timeline-comparison">
        <h3>Membandingkan Version Sejarah: ${event.title || eventId}</h3>
        <div class="comparison-count">
          Ditemukan ${comparisonCount} versi alternates
        </div>
    `;

    if (alternateSources.length > 0) {
      html += '<div class="comparison-grid">';
      
      alternateSources.forEach((altSource, index) => {
        const diff = this.analyzeDifferences(primarySource, altSource);
        
        html += `
          <div class="comparison-card">
            <div class="comparison-header">
              <span class="version-badge version-${index + 1}">Versi ${index + 1}</span>
              <span class="difference-count">${diff.length} perbedaan</span>
            </div>
            <div class="comparison-content">
              ${this.renderComparisonCard(primarySource, altSource, diff, index)}
            </div>
          </div>
        `;
      });
      
      html += '</div>';
    } else {
      html += `
        <div class="no-comparison">
          <p>Tidak ada versi alternatif yang tersedia untuk peristiwa ini.</p>
        </div>
      `;
    }

    html += '</div>';
    
    if (container) {
      container.innerHTML = html;
    }
    
    return html;
  }

  renderComparisonCard(primary, alternate, differences, versionIndex) {
    const highlightDiff = (text, field) => {
      const diff = differences.find(d => d.field === field);
      if (!diff) return `<div class="field-value">${text || '—'}</div>`;
      
      return `<div class="field-value diff-${diff.type}">
        <mark class="highlight">${text}</mark>
      </div>`;
    };

    return `
      <div class="compare-details">
        <div class="compare-field">
          <div class="field-label">Deskripsi</div>
          ${highlightDiff(alternate.description || '—', 'description')}
        </div>
        ${alternate.context ? `
          <div class="compare-field">
            <div class="field-label">Konteks</div>
            ${highlightDiff(alternate.context, 'context')}
          </div>
        ` : ''}
        ${differences.length > 0 ? `
          <div class="difference-summary">
            <div class="summary-title">Perbedaan Utama:</div>
            <ul class="diff-list">
              ${differences.map(d => `<li class="diff-item diff-${d.type}">${this.getDifferenceLabel(d)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
    `;
  }

  getDifferenceLabel(diff) {
    const labels = {
      'omission': 'Informasi yang hilang',
      'bias': 'Kecenderungan Penulisan',
      'propaganda': 'Propaganda Politik',
      'fact_check': 'Verifikasi Fakta',
      'content': 'Perbedaan Isi'
    };
    return labels[diff.type] || 'Perbedaan Konten';
  }

  // Interactive side-by-side comparison view
  renderInteractiveComparison(eventId, container) {
    if (!container) return;

    const html = this.renderComparison(eventId);
    container.innerHTML = html;

    // Add event listeners for comparison interactions
    container.querySelectorAll('.compare-details').forEach(card => {
      card.addEventListener('click', (e) => {
        const field = e.target.closest('.compare-field');
        if (field) {
          e.stopPropagation();
          this.showDetailModal(field);
        }
      });
    });
  }

  showDetailModal(fieldEl) {
    // Create and show modal with detailed comparison
    const modal = document.createElement('div');
    modal.className = 'comparison-modal';
    modal.innerHTML = `
      <div class="comparison-modal-content">
        <button class="modal-close">✕</button>
        <h3>Detail Perbedaan</h3>
        <div class="modal-body">
          ${fieldEl.innerHTML}
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    
    modal.querySelector('.modal-close').onclick = () => modal.remove();
    modal.addEventListener('click', (event) => {
      if (event.target === modal) modal.remove();
    });
  }

  // Get comparison data for export
  getComparisonData(eventId) {
    const comparison = this.comparisons.find(c => c.eventId === eventId);
    if (!comparison) return null;

    return {
      eventId,
      timestamp: new Date().toISOString(),
      differences: comparison.differences.length,
      versions: comparison.versionA && comparison.versionB ? 2 : 1,
      analysis: comparison.differences
    };
  }

  // Export comparison report
  exportReport() {
    const data = this.comparisons.map(c => this.getComparisonData(c.eventId));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `timeline-comparison-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
  }

  saveComparisons() {
    try {
      localStorage.setItem('jejak_perang_comparisons', JSON.stringify(this.comparisons));
    } catch (e) {
      console.warn('Could not save comparisons:', e);
    }
  }

  loadComparisons() {
    try {
      const data = localStorage.getItem('jejak_perang_comparisons');
      if (data) {
        this.comparisons = JSON.parse(data);
      }
    } catch (e) {
      console.warn('Could not load comparisons:', e);
    }
  }
}

window.TimelineComparison = new TimelineComparison();
window.TimelineComparison.loadComparisons();