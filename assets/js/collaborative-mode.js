/**
 * ============================================================================
 * JEJAK PERANG: DETEKTIF SUMBER WW2
 * Collaborative Mode - WebSocket Real-time Collaboration
 * SIMULASI CLIENT-SIDE + DOCS UNTUK BACKEND SERVER
 * ============================================================================
 */

class CollaborativeMode {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.userId = null;
    this.roomId = null;
    this.participants = [];
    this.presenceChannel = null;
    this.messageChannel = null;
    
    this.events = {
      CONNECTED: 'collaborative:connected',
      DISCONNECTED: 'collaborative:disconnected',
      USER_JOIN: 'collaborative:user_join',
      USER_LEAVE: 'collaborative:user_leave',
      PRESENCE_UPDATE: 'collaborative:presence_update',
      MESSAGE: 'collaborative:message',
      SYNC_STATE: 'collaborative:sync_state'
    };
  }

  // ==========================================================================
  // LOCAL STORAGE SIMULATION MODE (Tanpa server backend)
  // ==========================================================================
  initLocalSimulation() {
    this.userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    this.isConnected = true;
    
    // Simulate room with local storage for demo
    this.roomId = 'room_' + (window.location.pathname.split('/').pop() || 'main');
    
    // Load participants from localStorage
    this.loadParticipants();
    
    return true;
  }

  loadParticipants() {
    try {
      const data = localStorage.getItem('collab_participants_' + this.roomId);
      this.participants = data ? JSON.parse(data) : [];
    } catch (e) {
      this.participants = [];
    }
  }

  saveParticipants() {
    try {
      localStorage.setItem('collab_participants_' + this.roomId, JSON.stringify(this.participants));
    } catch (e) {
      console.warn('Could not save participants:', e);
    }
  }

  addParticipant(name = 'Tamu', color = this.generateColor()) {
    const participant = {
      id: this.userId,
      name,
      color,
      joined: new Date().toISOString(),
      cursor: { x: 0, y: 0 },
      active: true
    };

    if (!this.participants.find(p => p.id === this.userId)) {
      this.participants.push(participant);
      this.saveParticipants();
    }

    this.dispatchLocalEvent('USER_JOIN', participant);
    return participant;
  }

  removeParticipant(id) {
    this.participants = this.participants.filter(p => p.id !== id);
    this.saveParticipants();
  }

  updatePresence(cursor) {
    const p = this.participants.find(p => p.id === this.userId);
    if (p) {
      p.cursor = cursor;
      p.lastActive = Date.now();
      this.saveParticipants();
    }
  }

  dispatchLocalEvent(type, data) {
    const event = new CustomEvent(type, { detail: { userId: this.userId, ...data } });
    document.dispatchEvent(event);
  }

  // ==========================================================================
  // WEBSOCKET MODE (For production with backend server)
  // ==========================================================================
  
  connect(serverUrl, roomId, userName) {
    // WebSocket connection for production
    if (!window.WebSocket) {
      console.warn('WebSocket not supported, using local simulation');
      return this.initLocalSimulation();
    }

    try {
      this.socket = new WebSocket(serverUrl);
      this.roomId = roomId;
      
      this.socket.onopen = () => {
        this.isConnected = true;
        this.send({ type: 'join', room: roomId, name: userName });
        this.dispatchLocalEvent('CONNECTED', { roomId, userName });
      };

      this.socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        this.handleServerMessage(data);
      };

      this.socket.onclose = () => {
        this.isConnected = false;
        this.dispatchLocalEvent('DISCONNECTED');
      };

      this.socket.onerror = (error) => {
        console.error('Collaborative mode error:', error);
      };

    } catch (error) {
      console.error('Could not connect to collaborative server:', error);
      // Fallback to local simulation
      return this.initLocalSimulation();
    }
  }

  handleServerMessage(data) {
    switch (data.type) {
      case 'presence_update':
        this.participants = data.participants;
        this.dispatchLocalEvent('PRESENCE_UPDATE', data);
        break;
      
      case 'user_join':
        this.participants.push(data.user);
        this.dispatchLocalEvent('USER_JOIN', data);
        break;
      
      case 'user_leave':
        this.participants = this.participants.filter(p => p.id !== data.userId);
        this.dispatchLocalEvent('USER_LEAVE', data);
        break;
      
      case 'sync_state':
        // Sync application state with other participants
        this.syncState(data.state);
        break;
    }
  }

  send(message) {
    if (!this.isConnected || !this.socket) return;
    
    const data = {
      userId: this.userId,
      roomId: this.roomId,
      timestamp: Date.now(),
      ...message
    };
    
    this.socket.send(JSON.stringify(data));
  }

  syncState(state) {
    // Sync quiz answers, phase completion, etc.
    if (window.AppState) {
      Object.assign(window.AppState, state);
    }
  }

  // ==========================================================================
  // COLLABORATIVE FEATURES
  // ==========================================================================

  // Share current phase progress with collaborators
  sharePhaseProgress(phaseId, completed = true) {
    const data = {
      phaseId,
      completed,
      timestamp: Date.now()
    };
    
    this.send({ type: 'phase_progress', data });
    this.dispatchLocalEvent('SYNC_STATE', data);
  }

  // Share quiz results
  shareQuizResult(score, answers) {
    const data = {
      quizScore: score,
      quizAnswers: answers,
      timestamp: Date.now()
    };
    
    this.send({ type: 'quiz_result', data });
    this.dispatchLocalEvent('SYNC_STATE', data);
  }

  // Cursor position sharing
  shareCursorPosition(x, y) {
    this.updatePresence({ x, y });
    this.send({ type: 'cursor', position: { x, y } });
  }

  // Generate unique color for participant
  generateColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  }

  // Disconnect
  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.isConnected = false;
  }

  // Get participants count
  getParticipantCount() {
    return this.participants.filter(p => p.active !== false).length;
  }

  // Get other participants (excluding self)
  getOthers() {
    return this.participants.filter(p => p.id !== this.userId);
  }
}

window.CollaborativeMode = new CollaborativeMode();

/**
 * ==========================================================================
 * BACKEND SERVER IMPLEMENTATION (Node.js + Socket.IO)
 * ==========================================================================
 * 
 * Untuk menjalankan mode Kolaboratif sebenarnya, buat server.js:
 * 
 * ----------------------------------------------------
 * const express = require('express');
 * const http = require('http');
 * const { Server } = require('socket.io');
 * 
 * const app = express();
 * const server = http.createServer(app);
 * const io = new Server(server, {
 *   cors: { origin: '*' }
 * });
 * 
 * io.on('connection', (socket) => {
 *   console.log('User connected:', socket.id);
 * 
 *   socket.on('join', ({ room, name }) => {
 *     socket.join(room);
 *     socket.name = name;
 *     socket.room = room;
 *   },
 * });
 * 
 * server.listen(3000, () => {
 *   console.log('Collaborative server running on port 3000');
 * });
 * ----------------------------------------------------
 */