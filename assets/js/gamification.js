/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2
 * Gamification System - Level, Quest, dan RPG Experience
 * ============================================================================
 */

class GamificationSystem {
  constructor() {
    this.level = 1;
    this.experience = 0;
    this.nextLevelExp = 100;
    this.quests = [];
    this.badges = [];
    this.inventory = [];
    
    this.loadProgress();
  }

  // Level System
  gainExperience(amount, source = 'unknown') {
    this.experience += amount;
    
    // Check for level up
    if (this.experience >= this.nextLevelExp) {
      this.levelUp();
    }
    
    this.saveProgress();
    
    // Dispatch event for UI update
    const event = new CustomEvent('experienceGained', {
      detail: { amount, total: this.experience, level: this.level }
    });
    document.dispatchEvent(event);
  }

  levelUp() {
    const prevLevel = this.level;
    this.level++;
    this.experience = 0;
    this.nextLevelExp = Math.floor(this.nextLevelExp * 1.5); // Exponential growth
    
    // Award level-up reward
    this.awardBadge(`Level ${this.level} - Arsiparis Terbang`);
    
    // Play celebration sound
    if (window.ArchiveAudio) {
      window.ArchiveAudio.playCelebration();
    }
    
    // Show level up animation
    this.showLevelUpAnimation(prevLevel);
    
    const event = new CustomEvent('levelUp', {
      detail: { level: this.level, nextExp: this.nextLevelExp }
    });
    document.dispatchEvent(event);
  }

  showLevelUpAnimation(prevLevel) {
    const overlay = document.createElement('div');
    overlay.className = 'level-up-overlay';
    overlay.innerHTML = `
      <div class="level-up-content">
        <h1>🎉 LEVEL UP!</h1>
        <p>Anda naik dari Level ${prevLevel} ke Level ${this.level}</p>
      </div>
    `;
    document.body.appendChild(overlay);
    
    setTimeout(() => {
      overlay.classList.add('show');
      setTimeout(() => {
        overlay.classList.remove('show');
        setTimeout(() => overlay.remove(), 300);
      }, 3000);
    }, 100);
  }

  // Quest System
  initQuests() {
    this.quests = [
      {
        id: 'complete_phase_1',
        title: 'Fase Pertama: Lulusan Pertama',
        description: 'Selesaikan fase pertama penelitian arsip',
        criteria: 'phase_complete',
        targetId: 'phase_1',
        reward: 50,
        completed: false
      },
      {
        id: 'quiz_master',
        title: 'Ratu Kuis',
        description: 'Dapatkan skor 90%+ di semua kuis',
        criteria: 'quiz_score',
        targetId: 90,
        reward: 75,
        completed: false
      },
      {
        id: 'detektif_bintang',
        title: 'Detektif Bintang',
        description: 'Selesaikan semua 5 kasus detektif',
        criteria: 'all_cases',
        reward: 100,
        completed: false
      },
      {
        id: 'dark_mode_master',
        title: 'Penguasa Gelap',
        description: 'Aktifkan mode gelap 10 kali',
        criteria: 'dark_mode_uses',
        targetId: 10,
        reward: 30,
        completed: false
      }
    ];
    
    this.saveProgress();
  }

  checkQuestProgress(questId, value = 1) {
    const quest = this.quests.find(q => q.id === questId);
    if (!quest || quest.completed) return false;

    let completed = false;
    
    switch (quest.criteria) {
      case 'phase_complete':
        completed = window.AppState?.completedCases?.has(quest.targetId) || false;
        break;
      case 'quiz_score':
        completed = (window.AppState?.quizScore || 0) >= quest.targetId;
        break;
      case 'all_cases':
        completed = (window.AppState?.completedCases?.size || 0) >= 5;
        break;
      case 'dark_mode_uses':
        const uses = parseInt(localStorage.getItem('jejak_perang_theme_uses') || '0');
        completed = uses >= quest.targetId;
        break;
    }

    if (completed && !quest.completed) {
      quest.completed = true;
      this.gainExperience(quest.reward, questId);
      this.awardBadge(quest.title);
      this.saveProgress();
      
      const event = new CustomEvent('questCompleted', {
        detail: { quest, reward: quest.reward }
      });
      document.dispatchEvent(event);
      return true;
    }
    
    return false;
  }

  // Badge System
  awardBadge(name, description = '') {
    const badge = {
      id: Date.now(),
      name,
      description,
      earned: new Date().toISOString(),
      icon: this.getBadgeIcon(name)
    };
    
    // Check for duplicates
    if (!this.badges.find(b => b.name === name)) {
      this.badges.push(badge);
      this.saveProgress();
      
      const event = new CustomEvent('badgeEarned', {
        detail: { badge }
      });
      document.dispatchEvent(event);
    }
  }

  getBadgeIcon(name) {
    const icons = {
      'Level 1 - Apprentice': '📜',
      'Level 5 - Historian': '📚',
      'Level 10 - Arsiparis Terbang': '🏆',
      'Ratu Kuis': '✅',
      'Detektif Bintang': '🔍',
      'Penguasa Gelap': '🌙',
      'Pembacaan Luar Biasa': '📖'
    };
    return icons[name] || '🏅';
  }

  // Inventory System
  addItem(item) {
    this.inventory.push(item);
    this.saveProgress();
  }

  // Progress saving
  saveProgress() {
    try {
      const data = {
        level: this.level,
        experience: this.experience,
        nextLevelExp: this.nextLevelExp,
        quests: this.quests,
        badges: this.badges,
        inventory: this.inventory,
        lastSaved: Date.now()
      };
      localStorage.setItem('jejak_perang_gamification', JSON.stringify(data));
    } catch (e) {
      console.warn('Could not save gamification progress:', e);
    }
  }

  loadProgress() {
    try {
      const data = localStorage.getItem('jejak_perang_gamification');
      if (data) {
        const parsed = JSON.parse(data);
        this.level = parsed.level || 1;
        this.experience = parsed.experience || 0;
        this.nextLevelExp = parsed.nextLevelExp || 100;
        this.quests = parsed.quests || [];
        this.badges = parsed.badges || [];
        this.inventory = parsed.inventory || [];
        this.initQuests();
      } else {
        this.initQuests();
      }
    } catch (e) {
      console.warn('Could not load gamification progress:', e);
      this.initQuests();
    }
  }

  resetProgress() {
    this.level = 1;
    this.experience = 0;
    this.nextLevelExp = 100;
    this.quests = [];
    this.badges = [];
    this.inventory = [];
    localStorage.removeItem('jejak_perang_gamification');
    this.initQuests();
  }

  // Get summary for display
  getSummary() {
    return {
      level: this.level,
      experience: this.experience,
      nextLevelExp: this.nextLevelExp,
      progressPercent: Math.min(100, (this.experience / this.nextLevelExp) * 100),
      quests: {
        total: this.quests.length,
        completed: this.quests.filter(q => q.completed).length
      },
      badges: this.badges.length
    };
  }
}

window.Gamification = new GamificationSystem();