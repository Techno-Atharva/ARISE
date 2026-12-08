/* ==========================================================================
   ARISE — PERSONAL PERFORMANCE & ACADEMIC OPERATING SYSTEM
   Master State Engine & Real-Time Network (Zero Hardcoded Characters)
   Supports: Real User Onboarding, Multi-Client Friend Requests (Accept/Reject),
   Teacher Class Management & Real Live Roster, Dynamic Leaderboards,
   Spaced Repetition (1-3-7-30), 7-Axis Competency Radar, Web Audio Synthesis.
   ========================================================================== */

// --------------------------------------------------------------------------
// 1. WEB AUDIO SOUND & AMBIENT SYNTHESIS ENGINE
// --------------------------------------------------------------------------
const SoundEngine = {
  ctx: null,
  enabled: true,
  ambientSource: null,
  ambientGain: null,

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  },

  playCheck() {
    if (!this.enabled) return;
    try {
      this.init();
      [523.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.08);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.08 + 0.14);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + i * 0.08);
        osc.stop(this.ctx.currentTime + i * 0.08 + 0.14);
      });
    } catch(e) {}
  },

  playHit() {
    if (!this.enabled) return;
    try {
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch(e) {}
  },

  playFanfare() {
    if (!this.enabled) return;
    try {
      this.init();
      [261.63, 329.63, 392.00, 523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + i * 0.08);
        gain.gain.setValueAtTime(0.18, this.ctx.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + i * 0.08 + 0.24);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + i * 0.08);
        osc.stop(this.ctx.currentTime + i * 0.08 + 0.24);
      });
    } catch(e) {}
  },

  playArise() {
    if (!this.enabled) return;
    try {
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(65, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.7);
      gain.gain.setValueAtTime(0.28, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.7);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.7);
    } catch(e) {}
  },

  playSirenTick() {
    if (!this.enabled) return;
    try {
      this.init();
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    } catch(e) {}
  },

  startAmbient(type) {
    this.stopAmbient();
    if (type === 'none') return;
    try {
      this.init();
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      this.ambientGain.connect(this.ctx.destination);

      if (type === 'binaural') {
        const oscL = this.ctx.createOscillator();
        const oscR = this.ctx.createOscillator();
        oscL.frequency.value = 200;
        oscR.frequency.value = 240;
        oscL.connect(this.ambientGain);
        oscR.connect(this.ambientGain);
        oscL.start();
        oscR.start();
        this.ambientSource = { stop: () => { oscL.stop(); oscR.stop(); } };
      } else if (type === 'brown' || type === 'rain') {
        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut + (0.02 * white)) / 1.02;
          lastOut = output[i];
          output[i] *= (type === 'rain' ? 3.0 : 4.5);
        }
        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = type === 'rain' ? 'bandpass' : 'lowpass';
        filter.frequency.value = type === 'rain' ? 800 : 350;

        whiteNoise.connect(filter);
        filter.connect(this.ambientGain);
        whiteNoise.start();
        this.ambientSource = whiteNoise;
      }
    } catch(e) {}
  },

  stopAmbient() {
    if (this.ambientSource) {
      try { this.ambientSource.stop(); } catch(e) {}
      this.ambientSource = null;
    }
  }
};
document.addEventListener('click', () => SoundEngine.init(), { once: true });

function toggleSound() {
  SoundEngine.enabled = !SoundEngine.enabled;
  const label = SoundEngine.enabled ? "Sound: ON" : "Sound: OFF";
  const btn = document.getElementById('sidebar-sound-btn');
  if (btn) btn.innerHTML = `<span>${SoundEngine.enabled ? '🔊' : '🔇'}</span> <span class="action-text">${label}</span>`;
}

function switchAmbientSound(type) {
  SoundEngine.startAmbient(type);
}

// Particle Canvas Burst
function launchSparks() {
  const canvas = document.getElementById('fx-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 42 }, () => ({
    x: canvas.width / 2 + (Math.random() - 0.5) * 320,
    y: canvas.height / 2 + (Math.random() - 0.5) * 200,
    vx: (Math.random() - 0.5) * 11,
    vy: (Math.random() - 0.9) * 13,
    color: ['#CBAD8D', '#A48374', '#3A2D28', '#15803D', '#C2410C', '#00f0ff', '#fbbf24'][Math.floor(Math.random() * 7)],
    size: Math.random() * 4 + 2,
    alpha: 1
  }));

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.alpha -= 0.024;
      if (p.alpha > 0) {
        active = true;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    });
    if (active) requestAnimationFrame(loop);
  }
  loop();
}

// Live Notification Toast
let toastTimeout = null;
function showToast(message, icon = "📢", duration = 4500) {
  const toast = document.getElementById('live-notification-toast');
  const msgEl = document.getElementById('toast-message');
  const iconEl = document.getElementById('toast-icon');
  if (!toast || !msgEl) return;

  msgEl.innerText = message;
  if (iconEl) iconEl.innerText = icon;
  toast.classList.add('visible');

  SoundEngine.playCheck();

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('visible');
  }, duration);
}

function dismissToast() {
  const toast = document.getElementById('live-notification-toast');
  if (toast) toast.classList.remove('visible');
}

// --------------------------------------------------------------------------
// 1B. SHARED UI & FAIRNESS HELPERS + BACKGROUND NOTIFICATION ENGINE
// --------------------------------------------------------------------------
function escapeHTML(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderAvatarBadgeHTML(avatarSrc, displayName, sizePx = 34) {
  const safeName = escapeHTML(displayName || 'Hunter');
  const initials = (displayName || 'H')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(p => p[0] ? p[0].toUpperCase() : '')
    .join('') || 'H';
  if (avatarSrc && typeof avatarSrc === 'string' && (avatarSrc.startsWith('data:image/') || avatarSrc.startsWith('http') || avatarSrc.startsWith('./') || avatarSrc.startsWith('logo.'))) {
    return `<img src="${escapeHTML(avatarSrc)}" alt="${safeName}" class="lb-avatar-img" style="width:${sizePx}px;height:${sizePx}px;" onerror="this.outerHTML='<span class=\\'lb-avatar-fallback\\' style=\\'width:${sizePx}px;height:${sizePx}px;\\'>${escapeHTML(initials)}</span>'" />`;
  }
  return `<span class="lb-avatar-fallback" style="width:${sizePx}px;height:${sizePx}px;">${escapeHTML(initials)}</span>`;
}

function compressAvatarDataUrl(fileOrDataUrl, maxSize = 128, quality = 0.78) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        const minDim = Math.min(img.width, img.height);
        const sx = Math.max(0, (img.width - minDim) / 2);
        const sy = Math.max(0, (img.height - minDim) / 2);
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch (e) {
        resolve(typeof fileOrDataUrl === 'string' ? fileOrDataUrl : '');
      }
    };
    img.onerror = () => resolve(typeof fileOrDataUrl === 'string' ? fileOrDataUrl : '');
    if (typeof fileOrDataUrl === 'string') {
      img.src = fileOrDataUrl;
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => { img.src = ev.target.result; };
      reader.readAsDataURL(fileOrDataUrl);
    }
  });
}

function computeFairLeaderboardMetrics(profile) {
  const verifiedSecs = Number(
    profile.verified_focus_seconds ??
    profile.verifiedFocusSeconds ??
    profile.study_seconds ??
    profile.studySeconds ??
    0
  );
  const verifiedHours = Math.max(0, verifiedSecs / 3600);
  const rawXP = Math.max(0, Number(profile.lifetime_xp ?? profile.lifetimeXP ?? profile.xp ?? 0));
  // Fairness cap: 300 starter XP + 250 XP per verified focus timer hour
  const allowedFairXP = Math.round(verifiedHours * 250) + 300;
  const fairXP = Math.min(rawXP, allowedFairXP);
  const fairScore = Math.round(verifiedHours * 100 + fairXP * 0.5);
  const isVerified = rawXP <= allowedFairXP || verifiedHours >= 0.5;
  return {
    verifiedSecs,
    verifiedHours,
    rawXP,
    fairXP,
    fairScore,
    isVerified,
    lvl: Math.floor(fairXP / XP_PER_LVL) + 1
  };
}

// Optional VAPID public key for closed-browser Web Push via Supabase Edge Function
const ARISE_VAPID_PUBLIC_KEY = "";

const AriseNotifications = {
  swReg: null,

  init() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then((reg) => {
        this.swReg = reg;
        this.updateButtonUI();
      }).catch(() => {});
    }
    this.updateButtonUI();
  },

  updateButtonUI() {
    const btn = document.getElementById('btn-push-alerts');
    if (!btn) return;
    if (!('Notification' in window)) {
      btn.style.display = 'none';
      return;
    }
    if (Notification.permission === 'granted') {
      btn.innerText = '🔔 Alerts ON';
      btn.title = 'Background notifications & OS alert sound enabled';
    } else if (Notification.permission === 'denied') {
      btn.innerText = '🔕 Blocked';
      btn.title = 'Notifications blocked in browser settings';
    } else {
      btn.innerText = '🔔 Enable Alerts';
      btn.title = 'Click to enable background notifications & OS alert sound';
    }
  },

  urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
    return outputArray;
  },

  async subscribePushIfConfigured() {
    if (!ARISE_VAPID_PUBLIC_KEY || !this.swReg || !this.swReg.pushManager) return;
    try {
      let sub = await this.swReg.pushManager.getSubscription();
      if (!sub) {
        sub = await this.swReg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this.urlBase64ToUint8Array(ARISE_VAPID_PUBLIC_KEY)
        });
      }
      if (sub && typeof AriseCloud !== 'undefined' && AriseCloud.isConfigured() && state.hunterId) {
        await AriseCloud.savePushSubscription(sub.toJSON());
      }
    } catch (e) {
      console.warn('Web Push subscription skipped:', e);
    }
  },

  async notifySystem({ title, body, tag = 'arise-alert', requireInteraction = false, forceEvenIfVisible = false }) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (!document.hidden && !forceEvenIfVisible) return;

    const options = {
      body: body || '',
      icon: './logo.jpg',
      badge: './logo.jpg',
      tag,
      vibrate: [180, 90, 180],
      renotify: true,
      requireInteraction
    };

    try {
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'SHOW_NOTIFICATION',
          payload: { title, ...options }
        });
        return;
      }
      if (this.swReg && typeof this.swReg.showNotification === 'function') {
        await this.swReg.showNotification(title, options);
        return;
      }
      new Notification(title, options);
    } catch (e) {
      try { new Notification(title, options); } catch (_) {}
    }
  }
};

async function enableSystemNotifications() {
  if (!('Notification' in window)) {
    return alert("This browser does not support system notifications.");
  }
  try {
    const perm = await Notification.requestPermission();
    AriseNotifications.updateButtonUI();
    if (perm === 'granted') {
      await AriseNotifications.subscribePushIfConfigured();
      SoundEngine.playFanfare();
      showToast("🔔 System Alerts Enabled! Notifications & OS sound will alert you in the background.", "🔔", 5000);
      AriseNotifications.notifySystem({
        title: "ARISE OS Alerts Active",
        body: "You will now receive friend requests, announcements, and timer alerts with sound.",
        tag: "arise-test-alert",
        forceEvenIfVisible: true
      });
    } else {
      showToast("⚠️ Notification permission was not granted. Enable it in browser site settings.", "⚠️", 5000);
    }
  } catch (e) {
    console.warn("Notification permission error:", e);
  }
}

// --------------------------------------------------------------------------
// 2. REAL MULTI-CLIENT NETWORK ENGINE (BroadcastChannel + Supabase Realtime)
// --------------------------------------------------------------------------
const SUPABASE_URL = "https://iwhjfkqbhmetxiuuagdf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ZztFu03nBrbof4IXQh3OLA_9fQP3fgX";

const AriseNetwork = {
  broadcastChannel: null,
  supabaseChannel: null,
  supabaseClient: null,

  init() {
    // 1. Browser Native Broadcast Channel (for instant multi-tab communication on same origin/computer)
    if (typeof window.BroadcastChannel === 'function') {
      try {
        this.broadcastChannel = new BroadcastChannel('arise_global_channel');
        this.broadcastChannel.onmessage = (event) => {
          this.handleIncomingPacket(event.data);
        };
      } catch(e) {
        console.warn("BroadcastChannel fallback:", e);
      }
    }

    // 2. Supabase Realtime Channel & Presence (WebSockets across the internet)
    try {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        this.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        this.supabaseChannel = this.supabaseClient.channel('arise-realtime-network', {
          config: {
            presence: { key: state.hunterId || 'hunter-' + Math.floor(Math.random() * 9000) }
          }
        });

        this.supabaseChannel
          .on('broadcast', { event: 'arise_net_event' }, (payload) => {
            if (payload && payload.payload) {
              this.handleIncomingPacket(payload.payload);
            }
          })
          .on('presence', { event: 'sync' }, () => {
            const presenceState = this.supabaseChannel.presenceState();
            this.handlePresenceSync(presenceState);
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'arise_profiles' }, (payload) => {
            const row = payload && (payload.new || payload.old);
            if (row && row.hunter_id && typeof recordHunterInDirectory === 'function' && payload.eventType !== 'DELETE') {
              recordHunterInDirectory({
                hunterId: row.hunter_id,
                handle: row.handle || '',
                userName: row.user_name,
                userRole: row.user_role,
                studySeconds: row.study_seconds || 0,
                verifiedFocusSeconds: row.verified_focus_seconds ?? row.study_seconds ?? 0,
                dayStreak: row.day_streak || 1,
                floor: row.floor || 1,
                lifetimeXP: row.lifetime_xp || 0,
                habitsRate: row.habits_rate || 0,
                targetExam: row.target_exam || 'Target Examination',
                avatar: row.avatar_data || ''
              });
            }
            if (typeof AriseCloud !== 'undefined') {
              AriseCloud.fetchAllProfiles().then(() => {
                if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
                const devModal = document.getElementById('modal-dev-console');
                if (devModal && devModal.style.display === 'grid') {
                  if (typeof updateDevTelemetryUI === 'function') updateDevTelemetryUI();
                  if (typeof inspectAllStudents === 'function') inspectAllStudents(true);
                  if (typeof loadDevLeaderboardCandidates === 'function') loadDevLeaderboardCandidates(true);
                }
              });
            }
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'arise_announcements' }, () => {
            if (typeof AriseCloud !== 'undefined') {
              AriseCloud.fetchGlobalAnnouncements().then(() => {
                if (typeof renderAnnouncementsView === 'function') renderAnnouncementsView();
                if (typeof renderDevPublishedAnnouncements === 'function') renderDevPublishedAnnouncements();
              });
            }
          })
          .on('postgres_changes', { event: '*', schema: 'public', table: 'arise_global_config' }, () => {
            if (typeof AriseCloud !== 'undefined') {
              AriseCloud.fetchGlobalLeaderboardConfig().then(() => {
                if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
              });
            }
          })
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'arise_friend_events' }, (payload) => {
            const ev = payload && payload.new;
            if (ev && state.hunterId && (ev.to_id || '').toUpperCase() === state.hunterId.toUpperCase()) {
              if (typeof AriseCloud !== 'undefined') AriseCloud.syncFriendEvents();
            }
          })
          .subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              this.trackSelfPresence();
            }
          });
      }
    } catch(e) {
      console.warn("Supabase Realtime channel setup:", e);
    }

    // 3. Storage Event Listener (secondary cross-tab fallback)
    window.addEventListener('storage', (e) => {
      if (e.key === 'arise_network_bridge_event' && e.newValue) {
        try {
          const packet = JSON.parse(e.newValue);
          this.handleIncomingPacket(packet);
        } catch(err) {}
      }
    });
  },

  trackSelfPresence() {
    if (!this.supabaseChannel || !state.hunterId) return;
    try {
      const todayKey = getLocalDateKey();
      const todayHourly = (state.studyHoursByHour && state.studyHoursByHour[todayKey]) ? state.studyHoursByHour[todayKey] : {};
      this.supabaseChannel.track({
        id: state.hunterId,
        handle: state.userHandle || '',
        name: state.userName || 'Hunter',
        role: state.userRole || 'student',
        avatar: state.customAvatar || '',
        studySeconds: state.studySecondsToday || 0,
        verifiedFocusSeconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
        studyHours: ((state.studySecondsToday || 0) / 3600).toFixed(1),
        studyHoursByHourToday: todayHourly,
        isFocusing: typeof pomoRunning !== 'undefined' ? !!pomoRunning : false,
        floor: state.floor || 1,
        dayStreak: state.day || 1,
        lifetimeXP: state.lifetimeXP || 0,
        habitsRate: typeof calculateHabitCompletionRate === 'function' ? calculateHabitCompletionRate() : 0,
        targetExam: state.targetExam ? state.targetExam.name : 'Target Examination',
        onlineAt: Date.now()
      });
    } catch(e) {}
  },

  handlePresenceSync(presenceState) {
    if (!presenceState) return;
    let count = 0;
    const liveMap = {};
    Object.keys(presenceState).forEach(key => {
      const entries = presenceState[key] || [];
      count += entries.length;
      entries.forEach(entry => {
        if (entry && entry.id) {
          liveMap[entry.id.toUpperCase()] = entry;
          if (typeof recordHunterInDirectory === 'function') {
            recordHunterInDirectory({
              hunterId: entry.id,
              handle: entry.handle || '',
              userName: entry.name,
              userRole: entry.role,
              avatar: entry.avatar || '',
              studySeconds: entry.studySeconds || Math.round((parseFloat(entry.studyHours) || 0) * 3600),
              verifiedFocusSeconds: entry.verifiedFocusSeconds || entry.studySeconds || 0,
              dayStreak: entry.dayStreak || 1,
              floor: entry.floor || 1,
              lifetimeXP: entry.lifetimeXP || 0,
              habitsRate: entry.habitsRate || 0,
              targetExam: entry.targetExam || 'Target Examination',
              studyHoursByHourToday: entry.studyHoursByHourToday || null,
              studyDate: getLocalDateKey()
            });
          }
        }
      });
    });
    state.livePresenceMap = liveMap;
    state.onlinePresenceCount = Math.max(1, count);
    if (typeof updateDevTelemetryUI === 'function') {
      updateDevTelemetryUI();
    }
  },

  broadcast(type, data) {
    const packet = {
      type,
      senderId: state.hunterId,
      senderName: state.userName,
      senderRole: state.userRole,
      data,
      timestamp: Date.now()
    };

    // Send via BroadcastChannel
    if (this.broadcastChannel) {
      try { this.broadcastChannel.postMessage(packet); } catch(e) {}
    }

    // Send via Supabase Realtime
    if (this.supabaseChannel) {
      try {
        this.supabaseChannel.send({
          type: 'broadcast',
          event: 'arise_net_event',
          payload: packet
        });
      } catch(e) {}
    }

    // Local Storage Bridge
    try {
      localStorage.setItem('arise_network_bridge_event', JSON.stringify(packet));
    } catch(e) {}
  },

  handleIncomingPacket(packet) {
    if (!packet || packet.senderId === state.hunterId) return; // Ignore own echoes

    switch (packet.type) {
      case 'FRIEND_REQUEST':
        if (packet.data && packet.data.toId === state.hunterId) {
          handleIncomingFriendRequest(packet.data);
        }
        break;

      case 'FRIEND_ACCEPT':
        if (packet.data && packet.data.toId === state.hunterId) {
          handleFriendRequestAcceptedByPeer(packet.data);
        }
        break;

      case 'FRIEND_REJECT':
        if (packet.data && packet.data.toId === state.hunterId) {
          handleFriendRequestRejectedByPeer(packet.data);
        }
        break;

      case 'FRIEND_CANCEL':
        if (packet.data && packet.data.toId === state.hunterId) {
          handleFriendRequestCancelledByPeer(packet.data);
        }
        break;

      case 'FRIEND_REMOVE':
        if (packet.data && packet.data.toId === state.hunterId) {
          handleFriendRemovedByPeer(packet.data);
        }
        break;

      case 'DEV_BROADCAST_DELETE':
        handleIncomingDevBroadcastDelete(packet.data);
        break;

      case 'GLOBAL_LEADERBOARD_UPDATE':
        if (packet.data) {
          state.globalLeaderboardConfig = packet.data;
          localStorage.setItem('arise_global_lb_config', JSON.stringify(state.globalLeaderboardConfig));
          if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
        }
        break;

      case 'STUDENT_ENROLLED':
        if (state.userRole === 'teacher' && state.teacherBatch && state.teacherBatch.code === packet.data.batchCode) {
          handleStudentEnrolledInBatch(packet.data);
        }
        break;

      case 'STUDENT_STUDY_UPDATE':
        if (state.userRole === 'teacher' && state.teacherBatch && state.teacherBatch.code === packet.data.batchCode) {
          handleStudentStudyUpdateInBatch(packet.data);
        }
        // Also update if they are an accepted friend
        handlePeerStudyUpdate(packet.data);
        break;

      case 'TEACHER_NUDGE':
        if (packet.data && packet.data.targetStudentId === state.hunterId) {
          handleIncomingTeacherNudge(packet.data, packet.senderName);
        }
        break;

      case 'TEACHER_BROADCAST':
        if (state.enrolledClass && state.enrolledClass.code === packet.data.batchCode) {
          handleIncomingTeacherBroadcast(packet.data, packet.senderName);
        }
        break;

      case 'DEV_BROADCAST':
        handleIncomingDevBroadcast(packet.data, packet.senderName);
        break;

      case 'DEV_SIREN':
        try { SoundEngine.init(); } catch(e) {}
        triggerSirenAndQuest();
        showToast("⚠️ GLOBAL HIGH-FOCUS SPRINT SIREN TRIGGERED BY DEVELOPER!", "👑", 10000);
        if (typeof AriseNotifications !== 'undefined') {
          AriseNotifications.notifySystem({
            title: "👑 ARISE OS — Global Focus Siren",
            body: "Developer triggered an immediate 20-second High-Focus Sprint!",
            tag: "arise-dev-siren",
            requireInteraction: true
          });
        }
        break;

      case 'PROFILE_ANNOUNCE':
        if (packet.data && packet.data.hunterId && typeof recordHunterInDirectory === 'function') {
          recordHunterInDirectory({
            hunterId: packet.data.hunterId,
            handle: packet.data.handle || '',
            userName: packet.data.userName || packet.senderName,
            userRole: packet.data.userRole || packet.senderRole,
            avatar: packet.data.avatar || '',
            studySeconds: packet.data.studySeconds || 0,
            verifiedFocusSeconds: packet.data.verifiedFocusSeconds ?? packet.data.studySeconds ?? 0,
            dayStreak: packet.data.dayStreak || 1,
            floor: packet.data.floor || 1,
            lifetimeXP: packet.data.lifetimeXP || 0,
            habitsRate: packet.data.habitsRate || 0,
            targetExam: packet.data.targetExam || 'Target Examination',
            studyHoursByHourToday: packet.data.studyHoursByHourToday || null,
            studyDate: getLocalDateKey()
          });
          const devModal = document.getElementById('modal-dev-console');
          if (devModal && devModal.style.display === 'grid' && typeof inspectAllStudents === 'function') {
            inspectAllStudents(true);
          }
          if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
        }
        break;

      case 'PEER_HEARTBEAT':
        if (packet.data && packet.data.hunterId && typeof recordHunterInDirectory === 'function') {
          recordHunterInDirectory({
            hunterId: packet.data.hunterId,
            handle: packet.data.handle || '',
            userName: packet.data.name || packet.senderName,
            userRole: packet.senderRole || 'student',
            avatar: packet.data.avatar || '',
            studySeconds: packet.data.studySeconds || 0,
            verifiedFocusSeconds: packet.data.verifiedFocusSeconds ?? packet.data.studySeconds ?? 0,
            dayStreak: packet.data.streak || 1,
            habitsRate: packet.data.habitsRate || 0,
            studyHoursByHourToday: packet.data.studyHoursByHourToday || null,
            studyDate: getLocalDateKey(),
            isFocusing: !!packet.data.isFocusing
          });
        }
        handlePeerStudyUpdate(packet.data);
        break;

      case 'DEV_RAID_EVENT':
        if (packet.data && packet.data.active) {
          state.devRaidEvent = {
            active: true,
            multiplier: packet.data.multiplier || 2,
            endsAt: packet.data.endsAt || (Date.now() + 30 * 60000),
            title: packet.data.title || 'DOUBLE XP RAID MARATHON'
          };
          localStorage.setItem('arise_dev_raid_event', JSON.stringify(state.devRaidEvent));
          updateGameState();
          SoundEngine.playFanfare();
          launchSparks();
          showToast(`⚡ RAID BOSS MARATHON ACTIVE: ${state.devRaidEvent.multiplier}x XP BOOST!`, "👑", 8000);
        } else {
          state.devRaidEvent = { active: false, multiplier: 1, endsAt: null };
          localStorage.setItem('arise_dev_raid_event', JSON.stringify(state.devRaidEvent));
          updateGameState();
          showToast("🛡️ Raid Boss Marathon has ended.", "⚔️", 4000);
        }
        break;

      case 'DEV_CACHE_PURGE':
        if ('caches' in window) {
          caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).catch(() => {});
        }
        showToast("🧹 Remote cache purged by Sovereign Developer.", "👑", 4500);
        break;

      case 'DEV_APP_UPDATE':
        if ('caches' in window) {
          caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).catch(() => {});
        }
        showToast("🚀 System update pushed by Developer! Reloading in 3 seconds...", "👑", 4000);
        setTimeout(() => { location.reload(); }, 3000);
        break;
    }
  }
};

// Consistent Local YYYY-MM-DD Date Helper (avoids UTC timezone drift)
function getLocalDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// --------------------------------------------------------------------------
// 2B. CLOUD DATABASE PERSISTENCE ENGINE (Supabase PostgreSQL + Local Fallback)
// --------------------------------------------------------------------------
const AriseCloud = {
  client: null,
  isOnline: false,
  syncStatus: 'OFFLINE_MODE',

  init() {
    try {
      if (window.supabase && typeof window.supabase.createClient === 'function') {
        this.client = AriseNetwork.supabaseClient || window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        this.isOnline = navigator.onLine !== false;
        this.syncStatus = this.isOnline ? 'CONNECTED' : 'LOCAL_FALLBACK';
      } else {
        this.client = null;
        this.isOnline = false;
        this.syncStatus = 'LOCAL_FALLBACK';
      }
    } catch (e) {
      console.warn("AriseCloud init fallback:", e);
      this.client = null;
      this.isOnline = false;
      this.syncStatus = 'OFFLINE_MODE';
    }
    return this.isConfigured();
  },

  isConfigured() {
    return !!(this.client && this.isOnline);
  },

  async syncAll() {
    if (!this.isConfigured()) {
      this.syncStatus = navigator.onLine === false ? 'OFFLINE_MODE' : 'LOCAL_FALLBACK';
      if (typeof updateDevTelemetryUI === 'function') updateDevTelemetryUI();
      return { synced: false, status: this.syncStatus };
    }

    const results = await Promise.allSettled([
      this.saveProfile(),
      this.syncStudyHours(),
      this.fetchTeacherKeys(),
      this.fetchAllProfiles(),
      this.fetchGlobalAnnouncements(),
      this.fetchGlobalLeaderboardConfig(),
      this.syncFriendEvents()
    ]);

    this.syncStatus = results.some(r => r.status === 'fulfilled' && r.value) ? 'CONNECTED' : 'LOCAL_FALLBACK';
    if (typeof updateDevTelemetryUI === 'function') updateDevTelemetryUI();
    if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
    if (typeof renderAnnouncementsView === 'function') renderAnnouncementsView();
    return { synced: true, status: this.syncStatus, results };
  },

  async saveProfile() {
    if (!this.isConfigured() || !state.hunterId) return false;
    try {
      const payload = {
        hunter_id: state.hunterId,
        handle: state.userHandle || null,
        pin_hash: state.userPinHash || null,
        user_name: state.userName || 'Hunter',
        user_role: state.userRole || 'student',
        avatar_data: state.customAvatar || null,
        study_seconds: state.studySecondsToday || 0,
        verified_focus_seconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
        day_streak: state.day || 1,
        floor: state.floor || 1,
        lifetime_xp: state.lifetimeXP || 0,
        habits_rate: typeof calculateHabitCompletionRate === 'function' ? calculateHabitCompletionRate() : 0,
        target_exam: state.targetExam ? state.targetExam.name : 'Target Examination',
        updated_at: new Date().toISOString()
      };
      let { error } = await this.client
        .from('arise_profiles')
        .upsert(payload, { onConflict: 'hunter_id' });
      // Graceful fallback if optional newer columns haven't been added to SQL yet
      if (error && /column .* does not exist/i.test(error.message || '')) {
        const corePayload = {
          hunter_id: state.hunterId,
          user_name: state.userName || 'Hunter',
          user_role: state.userRole || 'student',
          study_seconds: state.studySecondsToday || 0,
          day_streak: state.day || 1,
          floor: state.floor || 1,
          lifetime_xp: state.lifetimeXP || 0,
          habits_rate: typeof calculateHabitCompletionRate === 'function' ? calculateHabitCompletionRate() : 0,
          target_exam: state.targetExam ? state.targetExam.name : 'Target Examination',
          updated_at: new Date().toISOString()
        };
        ({ error } = await this.client.from('arise_profiles').upsert(corePayload, { onConflict: 'hunter_id' }));
      }
      if (error) {
        this.lastError = error.message;
        console.warn("AriseCloud saveProfile:", error.message);
        return false;
      }
      this.lastError = null;
      return true;
    } catch (e) {
      console.warn("AriseCloud saveProfile exception:", e);
      return false;
    }
  },

  async loadProfile(identifier) {
    if (!this.isConfigured() || !identifier) return null;
    try {
      const clean = identifier.trim().replace(/^@/, '');
      let { data, error } = await this.client
        .from('arise_profiles')
        .select('*')
        .ilike('hunter_id', clean)
        .limit(1)
        .maybeSingle();
      if (!data && !error) {
        const resByHandle = await this.client
          .from('arise_profiles')
          .select('*')
          .ilike('handle', clean)
          .limit(1)
          .maybeSingle();
        if (!resByHandle.error && resByHandle.data) data = resByHandle.data;
      }
      if (error) {
        this.lastError = error.message;
        console.warn("AriseCloud loadProfile:", error.message);
        return null;
      }
      this.lastError = null;
      return data || null;
    } catch (e) {
      this.lastError = e.message || String(e);
      console.warn("AriseCloud loadProfile exception:", e);
      return null;
    }
  },

  async checkHandleAvailability(handle) {
    const clean = (handle || '').trim().toUpperCase().replace(/[^A-Z0-9_]/g, '');
    if (!clean) return { available: false, reason: 'Invalid handle' };
    // Check local directory first
    const dir = { ...(JSON.parse(localStorage.getItem('arise_hunters_directory') || '{}')), ...(state.huntersDirectory || {}) };
    const localConflict = Object.values(dir).find(
      h => h && (h.handle || '').toUpperCase() === clean && h.hunterId !== state.hunterId
    );
    if (localConflict) return { available: false, reason: 'Handle already taken locally' };
    if (!this.isConfigured()) return { available: true };
    try {
      const { data, error } = await this.client
        .from('arise_profiles')
        .select('hunter_id, handle')
        .ilike('handle', clean)
        .limit(1)
        .maybeSingle();
      if (error) return { available: true }; // Column may not exist yet
      if (data && data.hunter_id !== state.hunterId) {
        return { available: false, reason: `Handle @${clean} is already claimed!` };
      }
      return { available: true };
    } catch (e) {
      return { available: true };
    }
  },

  async loginWithHandleAndPin(identifier, pinHash) {
    if (!identifier || !pinHash) return null;
    const clean = identifier.trim().replace(/^@/, '').toUpperCase();
    // 1. Try Supabase Cloud
    if (this.isConfigured()) {
      try {
        let profile = await this.loadProfile(clean);
        if (profile && profile.pin_hash) {
          if (profile.pin_hash === pinHash) return profile;
          return { authError: 'Incorrect 4-digit PIN for this account.' };
        }
      } catch (e) {}
    }
    // 2. Fallback to local huntersDirectory
    const dir = { ...(JSON.parse(localStorage.getItem('arise_hunters_directory') || '{}')), ...(state.huntersDirectory || {}) };
    const match = Object.values(dir).find(h =>
      h && ((h.hunterId || '').toUpperCase() === clean || (h.handle || '').toUpperCase() === clean)
    );
    if (match && match.pinHash) {
      if (match.pinHash === pinHash) {
        return {
          hunter_id: match.hunterId,
          handle: match.handle,
          pin_hash: match.pinHash,
          user_name: match.userName,
          user_role: match.userRole,
          avatar_data: match.avatar || '',
          study_seconds: match.studySeconds || 0,
          verified_focus_seconds: match.verifiedFocusSeconds ?? match.studySeconds ?? 0,
          day_streak: match.dayStreak || 1,
          floor: match.floor || 1,
          lifetime_xp: match.lifetimeXP || 0,
          target_exam: match.targetExam || 'Target Examination'
        };
      }
      return { authError: 'Incorrect 4-digit PIN for this account.' };
    }
    return null;
  },

  async fetchAllProfiles() {
    if (!this.isConfigured()) return state.cloudProfilesCache || [];
    try {
      const { data, error } = await this.client
        .from('arise_profiles')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(250);
      if (error) {
        this.lastError = error.message;
        console.warn("AriseCloud fetchAllProfiles:", error.message);
        return state.cloudProfilesCache || [];
      }
      this.lastError = null;
      const rows = Array.isArray(data) ? data : [];
      state.cloudProfilesCache = rows;
      try { localStorage.setItem('arise_cloud_profiles_cache', JSON.stringify(rows)); } catch (e) {}
      rows.forEach(p => {
        if (p && p.hunter_id && typeof recordHunterInDirectory === 'function') {
          recordHunterInDirectory({
            hunterId: p.hunter_id,
            handle: p.handle || '',
            userName: p.user_name,
            userRole: p.user_role || 'student',
            avatar: p.avatar_data || '',
            studySeconds: p.study_seconds || 0,
            verifiedFocusSeconds: p.verified_focus_seconds ?? p.study_seconds ?? 0,
            dayStreak: p.day_streak || 1,
            floor: p.floor || 1,
            lifetimeXP: p.lifetime_xp || 0,
            habitsRate: p.habits_rate || 0,
            targetExam: p.target_exam || 'Target Examination'
          });
        }
      });
      return rows;
    } catch (e) {
      this.lastError = e.message || String(e);
      return state.cloudProfilesCache || [];
    }
  },

  async syncStudyHours() {
    if (!this.isConfigured() || !state.hunterId) return false;
    try {
      const updateObj = {
        study_seconds: state.studySecondsToday || 0,
        verified_focus_seconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
        lifetime_xp: state.lifetimeXP || 0,
        day_streak: state.day || 1,
        floor: state.floor || 1,
        updated_at: new Date().toISOString()
      };
      let { error } = await this.client
        .from('arise_profiles')
        .update(updateObj)
        .eq('hunter_id', state.hunterId);
      if (error && /column .* does not exist/i.test(error.message || '')) {
        ({ error } = await this.client
          .from('arise_profiles')
          .update({ study_seconds: state.studySecondsToday || 0, updated_at: new Date().toISOString() })
          .eq('hunter_id', state.hunterId));
      }
      if (error) {
        console.warn("AriseCloud syncStudyHours:", error.message);
        return false;
      }
      return true;
    } catch (e) {
      console.warn("AriseCloud syncStudyHours exception:", e);
      return false;
    }
  },

  async saveGlobalAnnouncement(ann) {
    if (!this.isConfigured() || !ann) return false;
    try {
      const { error } = await this.client.from('arise_announcements').upsert({
        id: ann.id,
        from_name: ann.from || 'Atharva Pandhari Mare',
        message: ann.message,
        priority: ann.priority || 'ROYAL_OVERRIDE',
        is_active: true,
        created_at: new Date(ann.timestamp || Date.now()).toISOString()
      }, { onConflict: 'id' });
      return !error;
    } catch (e) { return false; }
  },

  async fetchGlobalAnnouncements() {
    if (!this.isConfigured()) return (state.announcements && state.announcements.devHistory) || [];
    try {
      const { data, error } = await this.client
        .from('arise_announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(30);
      if (error) return (state.announcements && state.announcements.devHistory) || [];
      const history = (Array.isArray(data) ? data : []).map(row => {
        const dt = row.created_at ? new Date(row.created_at) : new Date();
        return {
          id: row.id,
          from: row.from_name || 'Atharva Pandhari Mare (Lead Systems Architect)',
          message: row.message,
          date: dt.toLocaleDateString(),
          time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          timestamp: dt.getTime(),
          active: true
        };
      });
      if (!state.announcements) state.announcements = { devSpotlight: null, devHistory: [], items: [] };
      state.announcements.devHistory = history;
      state.announcements.devSpotlight = history.length > 0 ? history[0] : null;
      localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));
      if (typeof renderDevPublishedAnnouncements === 'function') renderDevPublishedAnnouncements();
      return history;
    } catch (e) {
      return (state.announcements && state.announcements.devHistory) || [];
    }
  },

  async deleteGlobalAnnouncement(id) {
    if (!this.isConfigured() || !id) return false;
    try {
      const { error } = await this.client.from('arise_announcements').delete().eq('id', id);
      return !error;
    } catch (e) { return false; }
  },

  async deleteAllGlobalAnnouncements() {
    if (!this.isConfigured()) return false;
    try {
      const { error } = await this.client.from('arise_announcements').delete().neq('id', '');
      return !error;
    } catch (e) { return false; }
  },

  async saveGlobalLeaderboardConfig(config) {
    if (!this.isConfigured() || !config) return false;
    try {
      const { error } = await this.client.from('arise_global_config').upsert({
        config_key: 'global_leaderboard',
        config_value: config,
        updated_at: new Date().toISOString()
      }, { onConflict: 'config_key' });
      return !error;
    } catch (e) { return false; }
  },

  async fetchGlobalLeaderboardConfig() {
    if (!this.isConfigured()) return state.globalLeaderboardConfig;
    try {
      const { data, error } = await this.client
        .from('arise_global_config')
        .select('config_value')
        .eq('config_key', 'global_leaderboard')
        .maybeSingle();
      if (!error && data && data.config_value) {
        state.globalLeaderboardConfig = data.config_value;
        localStorage.setItem('arise_global_lb_config', JSON.stringify(state.globalLeaderboardConfig));
      }
      return state.globalLeaderboardConfig;
    } catch (e) { return state.globalLeaderboardConfig; }
  },

  async sendFriendEvent(ev) {
    if (!this.isConfigured() || !ev) return false;
    try {
      const { error } = await this.client.from('arise_friend_events').upsert({
        id: ev.id || ('fev_' + Date.now() + '_' + Math.floor(Math.random() * 1000)),
        from_id: ev.fromId,
        from_name: ev.fromName || 'Hunter',
        from_avatar: ev.fromAvatar || '',
        to_id: ev.toId,
        event_type: ev.eventType,
        created_at: new Date().toISOString()
      }, { onConflict: 'id' });
      return !error;
    } catch (e) { return false; }
  },

  async syncFriendEvents() {
    if (!this.isConfigured() || !state.hunterId) return false;
    try {
      const { data, error } = await this.client
        .from('arise_friend_events')
        .select('*')
        .eq('to_id', state.hunterId)
        .order('created_at', { ascending: true })
        .limit(100);
      if (error || !Array.isArray(data) || data.length === 0) return false;

      const processedIds = JSON.parse(localStorage.getItem('arise_processed_friend_events') || '[]');
      const processedSet = new Set(processedIds);
      let changed = false;

      data.forEach(ev => {
        if (processedSet.has(ev.id)) return;
        processedSet.add(ev.id);
        changed = true;
        if (ev.event_type === 'REQUEST') {
          handleIncomingFriendRequest({
            id: ev.id,
            fromId: ev.from_id,
            fromName: ev.from_name,
            fromAvatar: ev.from_avatar || '',
            timestamp: new Date(ev.created_at).getTime()
          }, true);
        } else if (ev.event_type === 'ACCEPT') {
          handleFriendRequestAcceptedByPeer({
            fromId: ev.from_id,
            fromName: ev.from_name,
            fromAvatar: ev.from_avatar || ''
          }, true);
        } else if (ev.event_type === 'REJECT') {
          handleFriendRequestRejectedByPeer({ fromId: ev.from_id });
        } else if (ev.event_type === 'CANCEL') {
          handleFriendRequestCancelledByPeer({ fromId: ev.from_id });
        } else if (ev.event_type === 'REMOVE') {
          handleFriendRemovedByPeer({ fromId: ev.from_id, fromName: ev.from_name }, true);
        }
      });

      if (changed) {
        const trimmed = Array.from(processedSet).slice(-300);
        localStorage.setItem('arise_processed_friend_events', JSON.stringify(trimmed));
      }
      return true;
    } catch (e) { return false; }
  },

  async savePushSubscription(subJson) {
    if (!this.isConfigured() || !state.hunterId || !subJson) return false;
    try {
      const { error } = await this.client.from('arise_push_subscriptions').upsert({
        hunter_id: state.hunterId,
        subscription: subJson,
        updated_at: new Date().toISOString()
      }, { onConflict: 'hunter_id' });
      return !error;
    } catch (e) { return false; }
  },

  async fetchTeacherKeys() {
    if (!this.isConfigured()) return state.teacherKeys || [];
    try {
      const { data, error } = await this.client
        .from('arise_teacher_keys')
        .select('key_code, status, created_at, used_by')
        .order('created_at', { ascending: false });
      if (error) {
        console.warn("AriseCloud fetchTeacherKeys:", error.message);
        return state.teacherKeys || [];
      }
      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map(row => ({
          key: row.key_code,
          status: row.status || 'ACTIVE',
          createdAt: row.created_at ? new Date(row.created_at).toLocaleDateString() : 'Cloud Sync',
          usedBy: row.used_by || null
        }));
        // Merge with any local keys not yet pushed
        const localMap = new Map(mapped.map(k => [k.key, k]));
        (state.teacherKeys || []).forEach(lk => {
          const kStr = typeof lk === 'string' ? lk : lk.key;
          if (!localMap.has(kStr)) {
            localMap.set(kStr, typeof lk === 'string' ? { key: lk, status: 'ACTIVE', createdAt: 'System Seed', usedBy: null } : lk);
          }
        });
        state.teacherKeys = Array.from(localMap.values());
        localStorage.setItem('arise_teacher_keys', JSON.stringify(state.teacherKeys));
        if (typeof renderDevTeacherKeys === 'function') renderDevTeacherKeys();
      }
      return state.teacherKeys || [];
    } catch (e) {
      console.warn("AriseCloud fetchTeacherKeys exception:", e);
      return state.teacherKeys || [];
    }
  },

  async saveTeacherKey(keyObj) {
    if (!this.isConfigured() || !keyObj || !keyObj.key) return false;
    try {
      const { error } = await this.client
        .from('arise_teacher_keys')
        .upsert({
          key_code: keyObj.key,
          status: keyObj.status || 'ACTIVE',
          created_at: new Date().toISOString(),
          used_by: keyObj.usedBy || null
        }, { onConflict: 'key_code' });
      if (error) {
        console.warn("AriseCloud saveTeacherKey:", error.message);
        return false;
      }
      return true;
    } catch (e) {
      console.warn("AriseCloud saveTeacherKey exception:", e);
      return false;
    }
  },

  async verifyTeacherKey(key) {
    if (!this.isConfigured() || !key) return false;
    try {
      const clean = key.trim().toUpperCase();
      const { data, error } = await this.client
        .from('arise_teacher_keys')
        .select('key_code, status')
        .eq('key_code', clean)
        .eq('status', 'ACTIVE')
        .maybeSingle();
      if (error) return false;
      return !!(data && data.key_code === clean);
    } catch (e) {
      return false;
    }
  }
};

// --------------------------------------------------------------------------
// 3. ZERO-HARDCODED CENTRAL APP STATE
// --------------------------------------------------------------------------
const XP_PER_LVL = 300;

// Default empty templates
const DEFAULT_HABITS = [
  { id: "h1", tag: "STR", title: "Daily Physical Exercise or 30-min Brisk Walk" },
  { id: "h2", tag: "INT", title: "4+ Hours High-Focus Study & Execution Block" },
  { id: "h3", tag: "VIT", title: "Drink 3.5L Water & Balanced Nutrition" },
  { id: "h4", tag: "PER", title: "Review Mistakes / 1-3-7-30 Spaced Repetition" },
  { id: "h5", tag: "REC", title: "Hard Sleep Cutoff Before 11:30 PM" }
];

const RUNES_DATA = [
  { id: "rune-iron", name: "Iron Focus Mode", icon: "👁️", reqLevel: 1, reqStreak: 0, desc: "Enables Focus Isolation. Blurs background elements to isolate deep sprints." },
  { id: "rune-longevity", name: "Cognitive Stamina Core", icon: "💧", reqLevel: 2, reqStreak: 2, desc: "Reduces fatigue drain on multi-hour blocks. Hydration restores extra stamina." },
  { id: "rune-rulers", name: "Executive Momentum", icon: "👑", reqLevel: 3, reqStreak: 4, desc: "Active on 4+ Day Streaks. Amplifies celebration visuals and audio feedback." },
  { id: "rune-bloodlust", name: "Velocity Focus Surge", icon: "⚡", reqLevel: 4, reqStreak: 5, desc: "Unlocks high-velocity Pomodoro Blitzes with enhanced audio cues." },
  { id: "rune-7day", name: "7-Day Foundation Seal", icon: "📅", reqLevel: 5, reqStreak: 7, desc: "Completed your first uninterrupted 7-day consistency chain." },
  { id: "rune-domain", name: "Sovereign Execution", icon: "🌌", reqLevel: 6, reqStreak: 10, desc: "Enhances weekly goal clearance rate by 20% on checked habits." },
  { id: "rune-14day", name: "Fortnight Master", icon: "🛡️", reqLevel: 8, reqStreak: 14, desc: "14 unbroken days of operational momentum. Earns passive streak shields." },
  { id: "rune-immortal", name: "Burnout Shielding", icon: "⚔️", reqLevel: 10, reqStreak: 18, desc: "Grants psychological resilience and prevents fatigue accumulation." },
  { id: "rune-21day", name: "21-Day Habit Lock", icon: "🧠", reqLevel: 12, reqStreak: 21, desc: "Permanent neuroplasticity breakthrough. Daily routines are now effortless." },
  { id: "rune-transcendence", name: "Compounding Transcendence", icon: "👤", reqLevel: 14, reqStreak: 25, desc: "3 weeks of unbroken execution. Multiplies weekly banked points." },
  { id: "rune-30day", name: "30-Day Sprint Sovereign", icon: "🔥", reqLevel: 16, reqStreak: 30, desc: "Complete conquest of an entire month with zero protocol failure." },
  { id: "rune-centurion", name: "Centurion (100 Targets)", icon: "🎯", reqLevel: 18, reqStreak: 35, desc: "Smashed 100 individual scheduled priorities without deviation." },
  { id: "rune-60day", name: "60-Day Transformation", icon: "🦅", reqLevel: 20, reqStreak: 60, desc: "Two solid months of discipline. Physical & cognitive identity upgraded." },
  { id: "rune-90day", name: "90-Day Quarter Titan", icon: "🏛️", reqLevel: 25, reqStreak: 90, desc: "Conquered a full 90-day seasonal quarter with peak consistency." },
  { id: "rune-122day", name: "122-Day Extended Ascendant", icon: "⭐", reqLevel: 30, reqStreak: 122, desc: "Ascended all 18 Floors of the extended transformational protocol." },
  { id: "rune-grandmaster", name: "365-Day Lifetime Grandmaster", icon: "👑", reqLevel: 50, reqStreak: 365, desc: "One year of unyielding human excellence. The ultimate life OS achievement." }
];

const BOSS_ROSTER = [
  { name: "IGNIS, THE BACKLOG TITAN", desc: "Clear your daily habits and weekly schedule to demolish inertia!" },
  { name: "VORTEX, LORD OF ROTATIONAL INERTIA", desc: "Deep work blocks slice through digital distraction." },
  { name: "THERMO-DRAKE, CONSUMER OF HEAT", desc: "Sharpen focus with hydration and clean rest." },
  { name: "THE CALCULUS VOID MONARCH", desc: "Demolish cognitive barriers with sustained execution." },
  { name: "KINETIC COLOSSUS", desc: "Build momentum that cannot be derailed by fatigue." }
];

const EXECUTIVE_TARGETS = [
  { name: "WEEK 1: OVERCOMING INERTIA & PROCRASTINATION", desc: "Establish deep momentum and complete prioritized tasks on schedule." },
  { name: "WEEK 2: ELIMINATING DIGITAL DISTRACTIONS", desc: "Protect cognitive bandwidth from notifications and context switching." },
  { name: "WEEK 3: FATIGUE REDUCTION & RESTORATIVE REST", desc: "Prioritize optimal hydration, clean nutrition, and restorative rest." },
  { name: "WEEK 4: BREAKING COMFORT ZONE CEILINGS", desc: "Push past artificial limits and execute highest-leverage targets." },
  { name: "WEEK 5: EXECUTION FRICTION DEMOLITION", desc: "Streamline workflows and ship commitments without delay." }
];

const RANKS_ARCADE = [
  { minPct: 0, title: "Rank E • Novice" },
  { minPct: 20, title: "Rank D • Aspirant" },
  { minPct: 45, title: "Rank C • Slayer" },
  { minPct: 70, title: "Rank B • High Achiever" },
  { minPct: 88, title: "Rank A • Master" },
  { minPct: 98, title: "Rank S • Monarch" }
];

const RANKS_EXECUTIVE = [
  { minPct: 0, title: "Level 1 • Consistent" },
  { minPct: 20, title: "Level 2 • Momentum" },
  { minPct: 45, title: "Level 3 • High Output" },
  { minPct: 70, title: "Level 4 • Peak Focus" },
  { minPct: 88, title: "Level 5 • Mastery" },
  { minPct: 98, title: "Level 6 • Sovereign Performer" }
];

const DEFAULT_EMERGENCY_MISSIONS = [
  "Execute 30 Minutes of Zero-Distraction Deep Work right now.",
  "Speed Blitz: Solve 10 tough numerical / logic problems in 25 minutes.",
  "Physical Surge: 30 Clean Pushups + 30 Squats immediately.",
  "Digital Blackout: Zero phone notifications and browser tabs for 45 minutes.",
  "Active Recall Drill: Write down key principles from today's revision on blank paper."
];

const PRESETS = {
  productivity: {
    mon: [
      { id: "p1", time: "05:00 AM", tag: "STR", text: "Morning Workout & Physical Alignment", xp: 50 },
      { id: "p2", time: "08:30 AM", tag: "INT", text: "Deep Cognitive Sprint 1 (Top Priority Objective)", xp: 100 },
      { id: "p3", time: "01:30 PM", tag: "AGI", text: "Execution Block (Code / Project Architecture)", xp: 50 },
      { id: "p4", time: "09:00 PM", tag: "PER", text: "Evening Retrospective & Tomorrow's Blueprint", xp: 50 }
    ],
    tue: [
      { id: "p5", time: "08:30 AM", tag: "INT", text: "Complex Synthesis & Deep Problem Solving", xp: 100 },
      { id: "p6", time: "04:30 PM", tag: "AGI", text: "High-Velocity Execution Sprint", xp: 75 }
    ],
    wed: [{ id: "p7", time: "08:30 AM", tag: "INT", text: "Topic Deep Dive & Systems Engineering", xp: 100 }],
    thu: [{ id: "p8", time: "08:30 AM", tag: "INT", text: "High-Leverage Breakthrough Marathon", xp: 100 }],
    fri: [{ id: "p9", time: "02:00 PM", tag: "AGI", text: "Weekly Wrap-up & Project Deliverables", xp: 100 }],
    sat: [{ id: "p10", time: "10:00 AM", tag: "BOSS", text: "3-Hour Deep Passion Project Sprint", xp: 150 }],
    sun: [{ id: "p11", time: "04:00 PM", tag: "VIT", text: "Outdoor Recovery Walk & Horizon Planning", xp: 50 }]
  },
  student: {
    mon: [
      { id: "s1", time: "08:00 AM", tag: "INT", text: "Deep Study Block 1: Key Topic Derivations", xp: 100 },
      { id: "s2", time: "02:00 PM", tag: "AGI", text: "Problem Solving Practice: 30 Timed Questions", xp: 75 },
      { id: "s3", time: "09:00 PM", tag: "PER", text: "Spaced Repetition & Error Notebook Analysis", xp: 50 }
    ],
    tue: [
      { id: "s4", time: "08:30 AM", tag: "INT", text: "Complex Topic Synthesis & Synthesis Block", xp: 100 },
      { id: "s5", time: "05:00 PM", tag: "AGI", text: "Timed 45-Min Benchmark Speed Quiz", xp: 75 }
    ],
    wed: [{ id: "s6", time: "08:30 AM", tag: "INT", text: "Core Formula & Principle Deep Dive", xp: 100 }],
    thu: [{ id: "s7", time: "08:30 AM", tag: "INT", text: "Weak Point Elimination Sprint", xp: 100 }],
    fri: [{ id: "s8", time: "02:00 PM", tag: "AGI", text: "Benchmark Paper Practice Under Exam Conditions", xp: 100 }],
    sat: [{ id: "s9", time: "09:00 AM", tag: "BOSS", text: "Full 3-Hour Proctored Mock Exam", xp: 200 }],
    sun: [{ id: "s10", time: "04:00 PM", tag: "VIT", text: "Deep Recovery Walk & Weekly Synthesis", xp: 50 }]
  },
  fitness: {
    mon: [{ id: "f1", time: "07:00 AM", tag: "STR", text: "Upper Body Hypertrophy & Dips", xp: 75 }],
    tue: [{ id: "f2", time: "07:00 AM", tag: "STR", text: "Leg Power: Barbell Squats & Lunges", xp: 75 }],
    wed: [{ id: "f3", time: "07:00 AM", tag: "VIT", text: "Zone 2 Cardio & Full Mobility Flow", xp: 50 }],
    thu: [{ id: "f4", time: "07:00 AM", tag: "STR", text: "Back & Pull-up Strength Block", xp: 75 }],
    fri: [{ id: "f5", time: "07:00 AM", tag: "STR", text: "Core & High-Intensity Sprint Circuit", xp: 100 }],
    sat: [{ id: "f6", time: "09:00 AM", tag: "BOSS", text: "5km Benchmark Run or Max Pull-up Test", xp: 150 }],
    sun: [{ id: "f7", time: "Morning", tag: "VIT", text: "Active Recovery Walk & Clean Meal Prep", xp: 50 }]
  },
  blank: { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] }
};

// INITIAL CLEAN STATE (Zero hardcoded names or pre-filled dummy profiles)
let state = {
  theme: localStorage.getItem('arise_theme') || 'executive',
  arc: localStorage.getItem('arise_arc') || 'infinite',
  floor: 1,
  day: 1,
  mana: parseInt(localStorage.getItem('arise_mana')) || 100,
  lifetimeXP: parseInt(localStorage.getItem('arise_lifetime_xp')) || 0,
  shields: parseInt(localStorage.getItem('arise_shields')) || 1,
  guardedToday: localStorage.getItem('arise_guarded_today') === 'true',
  customAvatar: localStorage.getItem('arise_avatar') || '',
  customBoss: localStorage.getItem('arise_boss') || '',
  shadowArmy: JSON.parse(localStorage.getItem('arise_shadow_army')) || [],
  schedule: JSON.parse(localStorage.getItem('arise_schedule')) || PRESETS.student,
  habits: JSON.parse(localStorage.getItem('arise_habits')) || DEFAULT_HABITS,
  archives: JSON.parse(localStorage.getItem('arise_archives')) || [],
  emergencyPool: JSON.parse(localStorage.getItem('arise_emergency_pool')) || DEFAULT_EMERGENCY_MISSIONS,
  lastWeekId: localStorage.getItem('arise_last_week_id') || '',
  lastLevel: 1,

  // Academic Suite
  targetExam: JSON.parse(localStorage.getItem('arise_target_exam')) || {
    name: "Target Examination",
    date: new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
    quote: "Consistent daily execution transforms pressure into triumph."
  },
  studySecondsToday: parseInt(localStorage.getItem('arise_study_seconds')) || 0,
  verifiedFocusSeconds: parseInt(localStorage.getItem('arise_verified_focus_seconds')) || parseInt(localStorage.getItem('arise_study_seconds')) || 0,
  studyGoalHours: 6.0,
  srTopics: JSON.parse(localStorage.getItem('arise_sr_topics')) || [],
  mockScores: JSON.parse(localStorage.getItem('arise_mock_scores')) || [],

  // User Profile & Identity (starts empty until onboarding)
  userName: localStorage.getItem('arise_user_name') || '',
  userRole: localStorage.getItem('arise_user_role') || 'student', // 'student' or 'teacher'
  hunterId: localStorage.getItem('arise_hunter_id') || '',
  userHandle: localStorage.getItem('arise_user_handle') || '',
  userPinHash: localStorage.getItem('arise_user_pin_hash') || '',

  // Real Friends & Requests System
  incomingRequests: JSON.parse(localStorage.getItem('arise_incoming_requests')) || [],
  outgoingRequests: JSON.parse(localStorage.getItem('arise_outgoing_requests')) || [],
  friends: JSON.parse(localStorage.getItem('arise_friends')) || [], // array of { id, handle, name, avatar, status, studyHours, verifiedFocusSeconds, streak, level }

  // Real Teacher Batch System & Gated Keys
  teacherBatch: JSON.parse(localStorage.getItem('arise_teacher_batch')) || null, // for teachers
  enrolledClass: JSON.parse(localStorage.getItem('arise_enrolled_class')) || null, // for students
  enrolledStudentsRoster: JSON.parse(localStorage.getItem('arise_enrolled_roster')) || [], // for teachers
  teacherKeys: JSON.parse(localStorage.getItem('arise_teacher_keys')) || [
    { key: 'TEACHER-AUTH-ORIGIN-2026', status: 'ACTIVE', createdAt: 'Master System Seed', usedBy: null }
  ],

  // Announcements & Directives Inbox (Permanent Dev History + Teacher Directives)
  announcements: (() => {
    const saved = JSON.parse(localStorage.getItem('arise_announcements')) || { devSpotlight: null, devHistory: [], items: [] };
    if (!Array.isArray(saved.devHistory)) {
      saved.devHistory = saved.devSpotlight ? [saved.devSpotlight] : [];
    }
    if (!Array.isArray(saved.items)) saved.items = [];
    return saved;
  })(),

  // Global Leaderboard & Cloud Profiles Cache
  leaderboardTab: localStorage.getItem('arise_lb_tab') || 'global',
  globalLeaderboardConfig: JSON.parse(localStorage.getItem('arise_global_lb_config')) || {
    mode: 'all',
    selectedIds: [],
    sortBy: 'fair',
    title: '🌍 Global Community Leaderboard'
  },
  cloudProfilesCache: JSON.parse(localStorage.getItem('arise_cloud_profiles_cache')) || [],

  // Sovereign Developer & Telemetry
  isDevAuthenticated: false,
  onlinePresenceCount: 1,
  devRaidEvent: JSON.parse(localStorage.getItem('arise_dev_raid_event')) || { active: false, multiplier: 1, endsAt: null },
  devCacheStatus: 'HOT',
  maintenanceMode: localStorage.getItem('arise_maintenance_mode') === 'true',

  // Multiple Clans & Study Batches
  clans: (() => {
    const saved = JSON.parse(localStorage.getItem('arise_clans'));
    if (Array.isArray(saved)) return saved;
    const legacy = JSON.parse(localStorage.getItem('arise_clan'));
    return legacy ? [legacy] : [];
  })(),
  clanMembers: JSON.parse(localStorage.getItem('arise_clan_members')) || {},

  // Per-Day Journal & Per-Day Study Hours
  journalByDay: (() => {
    const saved = JSON.parse(localStorage.getItem('arise_journal_by_day'));
    if (saved && typeof saved === 'object') return saved;
    const legacy = localStorage.getItem('arise_journal');
    if (legacy) {
      const obj = {};
      obj[getLocalDateKey()] = legacy;
      return obj;
    }
    return {};
  })(),
  currentJournalDate: getLocalDateKey(),
  studyHoursByDay: JSON.parse(localStorage.getItem('arise_study_hours_by_day')) || {},
  studyHoursByHour: JSON.parse(localStorage.getItem('arise_study_hours_by_hour')) || {},
  livePresenceMap: {},
  huntersDirectory: JSON.parse(localStorage.getItem('arise_hunters_directory')) || {}
};

function recordHunterInDirectory(profile) {
  if (!profile || !profile.hunterId) return;
  const key = profile.hunterId.trim().toUpperCase();
  if (!state.huntersDirectory || typeof state.huntersDirectory !== 'object') {
    state.huntersDirectory = {};
  }
  const prev = state.huntersDirectory[key] || {};
  state.huntersDirectory[key] = {
    ...prev,
    ...profile,
    hunterId: profile.hunterId.trim(),
    updatedAt: Date.now()
  };
  try {
    localStorage.setItem('arise_hunters_directory', JSON.stringify(state.huntersDirectory));
  } catch (e) {}
}

function syncSelfToDirectory() {
  if (!state.hunterId) return;
  const todayKey = getLocalDateKey();
  recordHunterInDirectory({
    hunterId: state.hunterId,
    handle: state.userHandle || '',
    pinHash: state.userPinHash || '',
    userName: state.userName || 'Hunter',
    userRole: state.userRole || 'student',
    avatar: state.customAvatar || '',
    studySeconds: state.studySecondsToday || 0,
    verifiedFocusSeconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
    dayStreak: state.day || 1,
    floor: state.floor || 1,
    lifetimeXP: state.lifetimeXP || 0,
    habitsRate: typeof calculateHabitCompletionRate === 'function' ? calculateHabitCompletionRate() : 0,
    targetExam: state.targetExam ? state.targetExam.name : 'Target Examination',
    studyHoursByHourToday: (state.studyHoursByHour && state.studyHoursByHour[todayKey]) ? state.studyHoursByHour[todayKey] : {},
    studyDate: todayKey,
    isFocusing: typeof pomoRunning !== 'undefined' ? !!pomoRunning : false
  });
}

// --------------------------------------------------------------------------
// 4. ONBOARDING & SYSTEM INDUCTION (Unique Handle + 4-Digit PIN)
// --------------------------------------------------------------------------
function normalizeHandleInput(raw) {
  return (raw || '').trim().replace(/^@/, '').toUpperCase().replace(/[^A-Z0-9_]/g, '').substring(0, 16);
}

function switchOnboardTab(tab) {
  const regForm = document.getElementById('onboarding-form');
  const loginForm = document.getElementById('onboarding-login-form');
  const regBtn = document.getElementById('onboard-tab-register');
  const loginBtn = document.getElementById('onboard-tab-login');
  const isLogin = tab === 'login';
  if (regForm) regForm.style.display = isLogin ? 'none' : 'flex';
  if (loginForm) loginForm.style.display = isLogin ? 'flex' : 'none';
  if (regBtn) regBtn.className = `btn ${isLogin ? 'btn-secondary' : 'btn-primary'} btn-sm`;
  if (loginBtn) loginBtn.className = `btn ${isLogin ? 'btn-primary' : 'btn-secondary'} btn-sm`;
}

function switchAuthModalTab(tab) {
  const editForm = document.getElementById('auth-form');
  const switchForm = document.getElementById('auth-switch-form');
  const editBtn = document.getElementById('auth-tab-edit');
  const switchBtn = document.getElementById('auth-tab-switch');
  const isSwitch = tab === 'switch';
  if (editForm) editForm.style.display = isSwitch ? 'none' : 'flex';
  if (switchForm) switchForm.style.display = isSwitch ? 'flex' : 'none';
  if (editBtn) editBtn.className = `btn ${isSwitch ? 'btn-secondary' : 'btn-primary'} btn-sm`;
  if (switchBtn) switchBtn.className = `btn ${isSwitch ? 'btn-primary' : 'btn-secondary'} btn-sm`;
}

async function generateUniqueHunterIdForHandle(cleanHandle) {
  const prefix = cleanHandle.substring(0, 10) || 'HUNTER';
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = `${prefix}#${Math.floor(1000 + Math.random() * 9000)}`;
    if (typeof AriseCloud !== 'undefined' && AriseCloud.isConfigured()) {
      const existing = await AriseCloud.loadProfile(candidate);
      if (!existing) return candidate;
    } else {
      const dir = JSON.parse(localStorage.getItem('arise_hunters_directory') || '{}');
      if (!dir[candidate.toUpperCase()]) return candidate;
    }
  }
  return `${prefix}#${String(Date.now()).slice(-4)}`;
}

async function handlePinLoginSubmit(e, source = 'onboard') {
  if (e) e.preventDefault();
  const handleEl = document.getElementById(source === 'onboard' ? 'onboard-login-handle' : 'auth-login-handle');
  const pinEl = document.getElementById(source === 'onboard' ? 'onboard-login-pin' : 'auth-login-pin');
  const identifier = handleEl ? handleEl.value.trim() : '';
  const pin = pinEl ? pinEl.value.trim() : '';

  if (!identifier) return alert("Enter your Unique Handle or Hunter ID!");
  if (!/^\d{4}$/.test(pin)) return alert("Enter your exact 4-digit PIN!");

  const pinHash = await computeSha256Hex(`${identifier.replace(/^@/, '').toUpperCase()}:${pin}`);
  // Also compute legacy/generic PIN hash keyed by pin alone if user logged in with Hunter ID vs Handle
  const genericPinHash = await computeSha256Hex(`ARISE_PIN:${pin}`);

  let profile = await AriseCloud.loginWithHandleAndPin(identifier, genericPinHash);
  if (!profile || profile.authError) {
    const alt = await AriseCloud.loginWithHandleAndPin(identifier, pinHash);
    if (alt && !alt.authError) profile = alt;
  }

  if (!profile) {
    SoundEngine.playHit();
    return alert("❌ Account not found. Check your Unique Handle / Hunter ID or create a new account.");
  }
  if (profile.authError) {
    SoundEngine.playHit();
    return alert(`❌ ${profile.authError}`);
  }

  // Restore full identity & stats
  state.hunterId = profile.hunter_id;
  state.userHandle = profile.handle || normalizeHandleInput(profile.hunter_id.split('#')[0]);
  state.userPinHash = profile.pin_hash || genericPinHash;
  state.userName = profile.user_name || 'Hunter';
  state.userRole = profile.user_role || 'student';
  if (profile.avatar_data) {
    state.customAvatar = profile.avatar_data;
    localStorage.setItem('arise_avatar', state.customAvatar);
  }
  state.lifetimeXP = Number(profile.lifetime_xp) || 0;
  state.studySecondsToday = Number(profile.study_seconds) || 0;
  state.verifiedFocusSeconds = Number(profile.verified_focus_seconds ?? profile.study_seconds) || 0;
  state.day = Number(profile.day_streak) || 1;
  state.floor = Number(profile.floor) || 1;
  if (profile.target_exam) {
    state.targetExam.name = profile.target_exam;
    localStorage.setItem('arise_target_exam', JSON.stringify(state.targetExam));
  }

  localStorage.setItem('arise_user_name', state.userName);
  localStorage.setItem('arise_user_role', state.userRole);
  localStorage.setItem('arise_hunter_id', state.hunterId);
  localStorage.setItem('arise_user_handle', state.userHandle);
  localStorage.setItem('arise_user_pin_hash', state.userPinHash);
  localStorage.setItem('arise_lifetime_xp', state.lifetimeXP);
  localStorage.setItem('arise_study_seconds', state.studySecondsToday);
  localStorage.setItem('arise_verified_focus_seconds', state.verifiedFocusSeconds);
  localStorage.setItem('arise_profile_initialized', 'true');

  closeModal(source === 'onboard' ? 'modal-onboarding' : 'modal-auth');
  updateUserCardUI();
  renderAvatars();
  updateTargetExamUI();
  updateGameState();
  renderCommunityView();
  renderAnnouncementsView();
  updateAnnouncementsBadge();
  if (state.userRole === 'teacher') renderTeacherPortal();

  syncSelfToDirectory();
  AriseNetwork.trackSelfPresence();
  if (typeof AriseCloud !== 'undefined') await AriseCloud.syncAll();

  SoundEngine.playFanfare();
  launchSparks();
  showToast(`🔑 Welcome back, ${state.userName} (@${state.userHandle} · ${state.hunterId})!`, "⭐", 6000);
}
function toggleTeacherKeyInput(modalType) {
  const roleSelect = document.getElementById(modalType === 'onboard' ? 'onboard-role-select' : 'auth-role-select');
  const keyGroup = document.getElementById(modalType === 'onboard' ? 'onboard-teacher-key-group' : 'auth-teacher-key-group');
  if (roleSelect && keyGroup) {
    keyGroup.style.display = roleSelect.value === 'teacher' ? 'block' : 'none';
  }
}

async function isTeacherKeyValid(key) {
  if (!key) return false;
  const clean = key.trim().toUpperCase();

  // 1. Local state.teacherKeys check (status === 'ACTIVE' or legacy string)
  const keys = state.teacherKeys || [];
  const localMatch = keys.some(k => {
    if (typeof k === 'string') return k.toUpperCase() === clean;
    return k.key && k.key.toUpperCase() === clean && (k.status === 'ACTIVE' || !k.status);
  });
  if (localMatch) return true;

  // 2. Cloud database check via AriseCloud
  if (typeof AriseCloud !== 'undefined' && AriseCloud.isConfigured()) {
    const cloudValid = await AriseCloud.verifyTeacherKey(clean);
    if (cloudValid) return true;
  }

  // 3. Fallback master seed
  return clean === 'TEACHER-AUTH-ORIGIN-2026';
}

function checkFirstTimeOnboarding() {
  const profileDone = localStorage.getItem('arise_profile_initialized') === 'true';
  if (!profileDone || !state.userName || !state.hunterId) {
    openModal('modal-onboarding');
  } else {
    updateUserCardUI();
  }
}

async function handleOnboardingSubmit(e) {
  if (e) e.preventDefault();
  const name = document.getElementById('onboard-name-input').value.trim();
  const rawHandle = document.getElementById('onboard-handle-input') ? document.getElementById('onboard-handle-input').value : name;
  const cleanHandle = normalizeHandleInput(rawHandle);
  const pin = document.getElementById('onboard-pin-input') ? document.getElementById('onboard-pin-input').value.trim() : '';
  const role = document.getElementById('onboard-role-select').value;
  const exam = document.getElementById('onboard-exam-input').value.trim();

  if (!name) return alert("Please enter your name!");
  if (!cleanHandle || cleanHandle.length < 3) return alert("Please enter a Unique Handle (at least 3 letters/numbers, e.g. ARYA_07)!");
  if (!/^\d{4}$/.test(pin)) return alert("Please set a 4-digit numeric PIN (e.g. 4821) so you can recover your account anytime!");

  // Check unique handle availability
  if (typeof AriseCloud !== 'undefined') {
    const avail = await AriseCloud.checkHandleAvailability(cleanHandle);
    if (!avail.available) {
      SoundEngine.playHit();
      return alert(`❌ ${avail.reason}\n\nIf that's already your account, switch to the "Sign In (Handle + PIN)" tab above.`);
    }
  }

  // Strict Gated Teacher Validation (Async Crypto / Cloud)
  if (role === 'teacher') {
    const keyInput = document.getElementById('onboard-teacher-key');
    const enteredKey = keyInput ? keyInput.value.trim().toUpperCase() : '';
    const isValid = await isTeacherKeyValid(enteredKey);
    if (!isValid) {
      SoundEngine.playHit();
      alert("❌ ACCESS DENIED: Teacher accounts are strictly gated.\n\nYou must enter an authorized Teacher License Key generated by the Developer (Atharva Mare).\n\nPlease obtain a license key or register as a Student.");
      return;
    }
  }

  state.userName = name;
  state.userRole = role;
  state.userHandle = cleanHandle;
  state.userPinHash = await computeSha256Hex(`ARISE_PIN:${pin}`);
  state.hunterId = await generateUniqueHunterIdForHandle(cleanHandle);

  if (exam) {
    state.targetExam.name = exam;
    localStorage.setItem('arise_target_exam', JSON.stringify(state.targetExam));
  }

  // If teacher, auto-initialize a default Class Batch
  if (role === 'teacher') {
    const batchCode = `BATCH-${cleanHandle.substring(0, 4)}${Math.floor(10 + Math.random() * 90)}`;
    state.teacherBatch = {
      name: `${name}'s Class Batch`,
      code: batchCode,
      createdAt: new Date().toLocaleDateString()
    };
    localStorage.setItem('arise_teacher_batch', JSON.stringify(state.teacherBatch));
  }

  // Save profile
  localStorage.setItem('arise_user_name', state.userName);
  localStorage.setItem('arise_user_role', state.userRole);
  localStorage.setItem('arise_hunter_id', state.hunterId);
  localStorage.setItem('arise_user_handle', state.userHandle);
  localStorage.setItem('arise_user_pin_hash', state.userPinHash);
  localStorage.setItem('arise_profile_initialized', 'true');

  closeModal('modal-onboarding');
  updateUserCardUI();
  updateTargetExamUI();
  renderCommunityView();
  renderAnnouncementsView();
  updateAnnouncementsBadge();
  if (state.userRole === 'teacher') renderTeacherPortal();

  SoundEngine.playFanfare();
  launchSparks();
  showToast(`Welcome to ARISE OS, ${state.userName}! @${state.userHandle} (${state.hunterId})`, "⭐", 6000);

  syncSelfToDirectory();

  // Announce presence on network & sync profile to cloud
  const todayKey = getLocalDateKey();
  AriseNetwork.broadcast('PROFILE_ANNOUNCE', {
    hunterId: state.hunterId,
    handle: state.userHandle,
    userName: state.userName,
    userRole: state.userRole,
    avatar: state.customAvatar || '',
    studySeconds: state.studySecondsToday || 0,
    verifiedFocusSeconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
    dayStreak: state.day || 1,
    floor: state.floor || 1,
    lifetimeXP: state.lifetimeXP || 0,
    habitsRate: typeof calculateHabitCompletionRate === 'function' ? calculateHabitCompletionRate() : 0,
    targetExam: state.targetExam ? state.targetExam.name : 'Target Examination',
    studyHoursByHourToday: (state.studyHoursByHour && state.studyHoursByHour[todayKey]) ? state.studyHoursByHour[todayKey] : {}
  });
  AriseNetwork.trackSelfPresence();
  if (typeof AriseCloud !== 'undefined') {
    await AriseCloud.saveProfile();
    await AriseCloud.syncAll();
  }
}

function updateUserCardUI() {
  const dispName = document.getElementById('sidebar-display-name');
  const roleBadge = document.getElementById('sidebar-role-badge');
  const hunterId = document.getElementById('sidebar-hunter-id');
  const commName = document.getElementById('community-user-name');
  const commId = document.getElementById('community-hunter-id');

  const idLabel = state.userHandle
    ? `@${state.userHandle} · ${state.hunterId}`
    : (state.hunterId || "INITIALIZING...");

  if (dispName) dispName.innerText = state.userName || "Hunter";
  if (roleBadge) {
    roleBadge.innerText = (state.userRole || "student").toUpperCase();
    if (state.userRole === 'teacher') {
      roleBadge.style.background = 'rgba(21, 128, 61, 0.2)';
      roleBadge.style.color = 'var(--emerald)';
      roleBadge.style.borderColor = 'rgba(21, 128, 61, 0.4)';
    } else {
      roleBadge.style.background = 'rgba(203, 173, 141, 0.25)';
      roleBadge.style.color = 'var(--text-main)';
      roleBadge.style.borderColor = 'var(--border-subtle)';
    }
  }
  if (hunterId) hunterId.innerText = state.hunterId ? (state.userHandle ? `@${state.userHandle}` : state.hunterId) : "INITIALIZING...";
  if (hunterId && state.hunterId) hunterId.title = idLabel;
  if (commName) commName.innerText = state.userName || "Your Profile";
  if (commId) commId.innerText = idLabel;

  // Sidebar Teacher Portal visibility
  const teacherNav = document.getElementById('nav-teacher-portal');
  if (teacherNav) {
    teacherNav.style.display = (state.userRole === 'teacher') ? 'flex' : 'none';
  }

  // Update requests badge in sidebar
  updateRequestsBadgeUI();
}

function copyHunterID() {
  if (!state.hunterId) return;
  navigator.clipboard.writeText(state.hunterId).then(() => {
    SoundEngine.playCheck();
    showToast(`📋 Hunter ID [${state.hunterId}] copied to clipboard! Share it with friends or mentors.`, "📋");
  }).catch(() => {
    prompt("Copy your Hunter ID:", state.hunterId);
  });
}

// --------------------------------------------------------------------------
// 5. REAL WORKING FRIEND REQUESTS & PEER STREAM
// --------------------------------------------------------------------------
function resolveProfileByIdentifier(rawInput) {
  const clean = (rawInput || '').trim().replace(/^@/, '').toUpperCase();
  if (!clean) return null;
  const dir = { ...(JSON.parse(localStorage.getItem('arise_hunters_directory') || '{}')), ...(state.huntersDirectory || {}) };
  const byId = dir[clean];
  if (byId) return byId;
  return Object.values(dir).find(
    h => h && ((h.hunterId || '').toUpperCase() === clean || (h.handle || '').toUpperCase() === clean)
  ) || null;
}

async function sendFriendRequest() {
  const input = document.getElementById('add-friend-input');
  if (!input) return;
  let targetRaw = input.value.trim().replace(/^@/, '').toUpperCase();
  if (!targetRaw) {
    return alert("Please enter a Hunter ID (e.g. NAME#1234) or @Handle!");
  }

  let targetId = targetRaw;
  let targetName = '';
  let targetAvatar = '';

  // Resolve @handle or Hunter ID via local directory or Supabase Cloud
  let matched = resolveProfileByIdentifier(targetRaw);
  if (!matched && typeof AriseCloud !== 'undefined' && AriseCloud.isConfigured()) {
    const cloudProf = await AriseCloud.loadProfile(targetRaw);
    if (cloudProf && cloudProf.hunter_id) {
      matched = {
        hunterId: cloudProf.hunter_id,
        handle: cloudProf.handle || '',
        userName: cloudProf.user_name || '',
        avatar: cloudProf.avatar_data || ''
      };
    }
  }
  if (matched && matched.hunterId) {
    targetId = matched.hunterId.toUpperCase();
    targetName = matched.userName || '';
    targetAvatar = matched.avatar || '';
  } else if (!targetRaw.includes('#')) {
    return alert("No user found for that Handle. Ask for their Hunter ID (e.g. NAME#1234) or ensure they are synced online.");
  }

  if (targetId === (state.hunterId || '').toUpperCase()) {
    return alert("You cannot send a friend request to yourself!");
  }

  if (state.friends.some(f => (f.id || '').toUpperCase() === targetId)) {
    return alert(`You are already connected as friends with ${targetId}!`);
  }

  if (state.outgoingRequests.some(r => (r.toId || '').toUpperCase() === targetId)) {
    return alert(`A friend request to ${targetId} is already pending!`);
  }

  const req = {
    id: 'req_' + Date.now(),
    fromId: state.hunterId,
    fromHandle: state.userHandle || '',
    fromName: state.userName,
    fromAvatar: state.customAvatar || '',
    toId: targetId,
    toName: targetName,
    toAvatar: targetAvatar,
    timestamp: Date.now(),
    status: 'pending'
  };

  state.outgoingRequests.unshift(req);
  localStorage.setItem('arise_outgoing_requests', JSON.stringify(state.outgoingRequests));

  AriseNetwork.broadcast('FRIEND_REQUEST', req);
  if (typeof AriseCloud !== 'undefined') {
    AriseCloud.sendFriendEvent({
      id: req.id,
      fromId: state.hunterId,
      fromName: state.userName,
      fromAvatar: state.customAvatar || '',
      toId: targetId,
      eventType: 'REQUEST'
    });
  }

  input.value = '';
  renderFriendRequestsUI();
  SoundEngine.playCheck();
  showToast(`✉️ Friend request transmitted to ${targetId}!`, "✉️");
}

function handleIncomingFriendRequest(req, silentIfOld = false) {
  if (!req || !req.fromId) return;
  if (state.friends.some(f => (f.id || '').toUpperCase() === req.fromId.toUpperCase())) return;
  if (state.incomingRequests.some(r => r.id === req.id || (r.fromId || '').toUpperCase() === req.fromId.toUpperCase())) return;

  state.incomingRequests.unshift(req);
  localStorage.setItem('arise_incoming_requests', JSON.stringify(state.incomingRequests));

  updateRequestsBadgeUI();
  renderFriendRequestsUI();
  if (!silentIfOld) {
    showToast(`🔔 Friend request received from ${req.fromName} (${req.fromId})!`, "🔔", 6000);
    SoundEngine.playCheck();
    if (typeof AriseNotifications !== 'undefined') {
      AriseNotifications.notifySystem({
        title: `New Friend Request — ${req.fromName}`,
        body: `${req.fromName} (${req.fromId}) wants to connect with you on ARISE OS.`,
        tag: `arise-freq-${req.fromId}`
      });
    }
  }
}

function acceptFriendRequest(reqId) {
  const idx = state.incomingRequests.findIndex(r => r.id === reqId);
  if (idx === -1) return;
  const req = state.incomingRequests[idx];
  const dirEntry = resolveProfileByIdentifier(req.fromId);

  if (!state.friends.some(f => (f.id || '').toUpperCase() === req.fromId.toUpperCase())) {
    state.friends.unshift({
      id: req.fromId,
      handle: req.fromHandle || (dirEntry && dirEntry.handle) || '',
      name: req.fromName,
      avatar: req.fromAvatar || (dirEntry && dirEntry.avatar) || '',
      status: "Connected Partner",
      studyHours: dirEntry ? ((dirEntry.studySeconds || 0) / 3600).toFixed(1) + "h" : "0.0h",
      verifiedFocusSeconds: (dirEntry && dirEntry.verifiedFocusSeconds) || 0,
      streak: (dirEntry && dirEntry.dayStreak) || 1,
      level: dirEntry ? Math.floor((dirEntry.lifetimeXP || 0) / XP_PER_LVL) + 1 : 1,
      xp: (dirEntry && dirEntry.lifetimeXP) || 0
    });
    localStorage.setItem('arise_friends', JSON.stringify(state.friends));
  }

  state.incomingRequests.splice(idx, 1);
  localStorage.setItem('arise_incoming_requests', JSON.stringify(state.incomingRequests));

  const acceptPayload = {
    reqId: req.id,
    fromId: state.hunterId,
    fromHandle: state.userHandle || '',
    fromName: state.userName,
    fromAvatar: state.customAvatar || '',
    toId: req.fromId,
    studyHours: (state.studySecondsToday / 3600).toFixed(1) + "h",
    verifiedFocusSeconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
    streak: state.day,
    level: Math.floor(state.lifetimeXP / XP_PER_LVL) + 1,
    xp: state.lifetimeXP || 0
  };
  AriseNetwork.broadcast('FRIEND_ACCEPT', acceptPayload);
  if (typeof AriseCloud !== 'undefined') {
    AriseCloud.sendFriendEvent({
      id: 'acc_' + Date.now(),
      fromId: state.hunterId,
      fromName: state.userName,
      fromAvatar: state.customAvatar || '',
      toId: req.fromId,
      eventType: 'ACCEPT'
    });
  }

  updateRequestsBadgeUI();
  renderFriendRequestsUI();
  renderFriendsStreamUI();
  renderLeaderboardUI();
  SoundEngine.playFanfare();
  launchSparks();
  showToast(`🎉 Accepted! You and ${req.fromName} are now connected peers.`, "🤝");
}

function rejectFriendRequest(reqId) {
  const idx = state.incomingRequests.findIndex(r => r.id === reqId);
  if (idx === -1) return;
  const req = state.incomingRequests[idx];

  state.incomingRequests.splice(idx, 1);
  localStorage.setItem('arise_incoming_requests', JSON.stringify(state.incomingRequests));

  AriseNetwork.broadcast('FRIEND_REJECT', {
    reqId: req.id,
    fromId: state.hunterId,
    toId: req.fromId
  });
  if (typeof AriseCloud !== 'undefined') {
    AriseCloud.sendFriendEvent({
      id: 'rej_' + Date.now(),
      fromId: state.hunterId,
      fromName: state.userName,
      toId: req.fromId,
      eventType: 'REJECT'
    });
  }

  updateRequestsBadgeUI();
  renderFriendRequestsUI();
  SoundEngine.playHit();
}

function cancelFriendRequest(reqId) {
  const idx = state.outgoingRequests.findIndex(r => r.id === reqId);
  if (idx === -1) return;
  const req = state.outgoingRequests[idx];

  state.outgoingRequests.splice(idx, 1);
  localStorage.setItem('arise_outgoing_requests', JSON.stringify(state.outgoingRequests));

  AriseNetwork.broadcast('FRIEND_CANCEL', {
    reqId: req.id,
    fromId: state.hunterId,
    toId: req.toId
  });
  if (typeof AriseCloud !== 'undefined') {
    AriseCloud.sendFriendEvent({
      id: 'can_' + Date.now(),
      fromId: state.hunterId,
      fromName: state.userName,
      toId: req.toId,
      eventType: 'CANCEL'
    });
  }

  renderFriendRequestsUI();
  SoundEngine.playHit();
  showToast(`✕ Cancelled friend request to ${req.toId}.`, "✉️", 3500);
}

function removeFriend(friendId) {
  const target = state.friends.find(f => f.id === friendId);
  if (!target) return;
  if (!confirm(`Remove ${target.name} (${target.id}) from your friends list? This will also remove you from their friends list.`)) return;

  state.friends = state.friends.filter(f => f.id !== friendId);
  localStorage.setItem('arise_friends', JSON.stringify(state.friends));

  AriseNetwork.broadcast('FRIEND_REMOVE', {
    fromId: state.hunterId,
    fromName: state.userName,
    toId: friendId
  });
  if (typeof AriseCloud !== 'undefined') {
    AriseCloud.sendFriendEvent({
      id: 'rem_' + Date.now(),
      fromId: state.hunterId,
      fromName: state.userName,
      toId: friendId,
      eventType: 'REMOVE'
    });
  }

  renderFriendRequestsUI();
  renderFriendsStreamUI();
  renderLeaderboardUI();
  SoundEngine.playHit();
  showToast(`Removed ${target.name} from friends.`, "🤝", 3500);
}

function handleFriendRequestAcceptedByPeer(data, silentIfOld = false) {
  state.outgoingRequests = state.outgoingRequests.filter(r => (r.toId || '').toUpperCase() !== (data.fromId || '').toUpperCase());
  localStorage.setItem('arise_outgoing_requests', JSON.stringify(state.outgoingRequests));

  const dirEntry = resolveProfileByIdentifier(data.fromId);
  if (!state.friends.some(f => (f.id || '').toUpperCase() === (data.fromId || '').toUpperCase())) {
    state.friends.unshift({
      id: data.fromId,
      handle: data.fromHandle || (dirEntry && dirEntry.handle) || '',
      name: data.fromName,
      avatar: data.fromAvatar || (dirEntry && dirEntry.avatar) || '',
      status: "Connected Partner",
      studyHours: data.studyHours || "0.0h",
      verifiedFocusSeconds: data.verifiedFocusSeconds || (dirEntry && dirEntry.verifiedFocusSeconds) || 0,
      streak: data.streak || 1,
      level: data.level || 1,
      xp: data.xp || 0
    });
    localStorage.setItem('arise_friends', JSON.stringify(state.friends));
  }

  renderFriendRequestsUI();
  renderFriendsStreamUI();
  renderLeaderboardUI();
  if (!silentIfOld) {
    SoundEngine.playFanfare();
    launchSparks();
    showToast(`🎉 ${data.fromName} accepted your friend request! You can now track each other's focus progress.`, "🤝", 6000);
    if (typeof AriseNotifications !== 'undefined') {
      AriseNotifications.notifySystem({
        title: "Friend Request Accepted!",
        body: `${data.fromName} (${data.fromId}) accepted your friend request on ARISE OS.`,
        tag: `arise-facc-${data.fromId}`
      });
    }
  }
}

function handleFriendRequestRejectedByPeer(data) {
  state.outgoingRequests = state.outgoingRequests.filter(r => (r.toId || '').toUpperCase() !== (data.fromId || '').toUpperCase());
  localStorage.setItem('arise_outgoing_requests', JSON.stringify(state.outgoingRequests));
  renderFriendRequestsUI();
}

function handleFriendRequestCancelledByPeer(data) {
  if (!data || !data.fromId) return;
  const before = state.incomingRequests.length;
  state.incomingRequests = state.incomingRequests.filter(r => (r.fromId || '').toUpperCase() !== data.fromId.toUpperCase());
  if (state.incomingRequests.length !== before) {
    localStorage.setItem('arise_incoming_requests', JSON.stringify(state.incomingRequests));
    updateRequestsBadgeUI();
    renderFriendRequestsUI();
  }
}

function handleFriendRemovedByPeer(data, silentIfOld = false) {
  if (!data || !data.fromId) return;
  const before = state.friends.length;
  state.friends = state.friends.filter(f => (f.id || '').toUpperCase() !== data.fromId.toUpperCase());
  if (state.friends.length !== before) {
    localStorage.setItem('arise_friends', JSON.stringify(state.friends));
    renderFriendRequestsUI();
    renderFriendsStreamUI();
    renderLeaderboardUI();
    if (!silentIfOld) {
      showToast(`${data.fromName || data.fromId} removed the friend connection.`, "🤝", 4000);
    }
  }
}

function updateRequestsBadgeUI() {
  const badge = document.getElementById('badge-friend-requests');
  if (!badge) return;
  const count = state.incomingRequests.length;
  if (count > 0) {
    badge.innerText = count;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

function renderFriendRequestsUI() {
  // Incoming
  const inContainer = document.getElementById('incoming-requests-container');
  const inCount = document.getElementById('incoming-count-text');
  if (inCount) inCount.innerText = state.incomingRequests.length;

  if (inContainer) {
    inContainer.innerHTML = '';
    if (state.incomingRequests.length === 0) {
      inContainer.innerHTML = `<p class="empty-hint-text">No incoming friend requests right now.</p>`;
    } else {
      state.incomingRequests.forEach(req => {
        const prof = resolveProfileByIdentifier(req.fromId);
        const avSrc = req.fromAvatar || (prof && prof.avatar) || '';
        const card = document.createElement('div');
        card.className = 'friend-req-card';
        card.innerHTML = `
          <div style="display:flex; align-items:center; gap:8px;">
            ${renderAvatarBadgeHTML(avSrc, req.fromName, 32)}
            <div>
              <strong style="color:var(--text-main); font-size:0.86rem;">${escapeHTML(req.fromName)}</strong>
              <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-dim); display:block;">${escapeHTML(req.fromId)}</span>
            </div>
          </div>
          <div class="req-actions">
            <button class="btn-accept" onclick="acceptFriendRequest('${escapeHTML(req.id)}')">✓ Accept</button>
            <button class="btn-reject" onclick="rejectFriendRequest('${escapeHTML(req.id)}')">✕ Reject</button>
          </div>
        `;
        inContainer.appendChild(card);
      });
    }
  }

  // Outgoing
  const outContainer = document.getElementById('outgoing-requests-container');
  const outCount = document.getElementById('outgoing-count-text');
  if (outCount) outCount.innerText = state.outgoingRequests.length;

  if (outContainer) {
    outContainer.innerHTML = '';
    if (state.outgoingRequests.length === 0) {
      outContainer.innerHTML = `<p class="empty-hint-text">No pending outgoing requests.</p>`;
    } else {
      state.outgoingRequests.forEach(req => {
        const prof = resolveProfileByIdentifier(req.toId);
        const avSrc = req.toAvatar || (prof && prof.avatar) || '';
        const card = document.createElement('div');
        card.className = 'friend-req-card';
        card.innerHTML = `
          <div style="display:flex; align-items:center; gap:8px;">
            ${renderAvatarBadgeHTML(avSrc, req.toName || req.toId, 30)}
            <div>
              <span style="font-family:var(--font-mono); font-size:0.82rem; color:var(--text-main); font-weight:700;">${escapeHTML(req.toName ? `${req.toName} (${req.toId})` : req.toId)}</span>
              <span style="font-size:0.7rem; color:var(--text-dim); display:block;">Sent ${new Date(req.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            <span class="tag-badge tag-per">PENDING</span>
            <button class="btn-cancel-req" onclick="cancelFriendRequest('${escapeHTML(req.id)}')" title="Cancel friend request">✕ Cancel</button>
          </div>
        `;
        outContainer.appendChild(card);
      });
    }
  }

  const countEl = document.getElementById('comm-friends-count');
  if (countEl) countEl.innerText = state.friends.length;
}

function renderFriendsStreamUI() {
  const container = document.getElementById('friends-stream-container');
  if (!container) return;
  container.innerHTML = '';

  if (state.friends.length === 0) {
    container.innerHTML = `<p class="empty-hint-text">No friends added yet. Share your Hunter ID above or connect with peers to see live focus activity.</p>`;
    return;
  }

  state.friends.forEach(f => {
    const prof = resolveProfileByIdentifier(f.id);
    const avSrc = f.avatar || (prof && prof.avatar) || '';
    const card = document.createElement('div');
    card.className = 'friend-activity-card';
    card.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        ${renderAvatarBadgeHTML(avSrc, f.name, 34)}
        <div>
          <strong style="color:var(--text-main); font-size:0.88rem;">${escapeHTML(f.name)}</strong>
          <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-dim); display:block;">${f.handle ? '@' + escapeHTML(f.handle) + ' · ' : ''}${escapeHTML(f.id)}</span>
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <div style="text-align:right;">
          <span class="tag-badge tag-vit" style="font-size:0.68rem;">🟢 ${escapeHTML(f.status || 'Active Partner')}</span>
          <span style="display:block; font-size:0.75rem; color:var(--emerald); font-weight:700; margin-top:2px;">⏱️ ${escapeHTML(f.studyHours || '0.0h')}</span>
        </div>
        <button class="btn-remove-friend" onclick="removeFriend('${escapeHTML(f.id)}')" title="Remove Friend">✕</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function handlePeerStudyUpdate(data) {
  if (!data || !data.hunterId) return;
  const friend = state.friends.find(f => (f.id || '').toUpperCase() === data.hunterId.toUpperCase());
  if (friend) {
    if (data.studySeconds !== undefined) {
      friend.studyHours = (data.studySeconds / 3600).toFixed(1) + "h";
    }
    if (data.verifiedFocusSeconds !== undefined) friend.verifiedFocusSeconds = data.verifiedFocusSeconds;
    if (data.avatar) friend.avatar = data.avatar;
    if (data.handle) friend.handle = data.handle;
    if (data.status) friend.status = data.status;
    if (data.streak) friend.streak = data.streak;
    if (data.xp) {
      friend.xp = data.xp;
      friend.level = Math.floor(data.xp / XP_PER_LVL) + 1;
    }
    localStorage.setItem('arise_friends', JSON.stringify(state.friends));
    renderFriendsStreamUI();
    renderLeaderboardUI();
  }
}

// --------------------------------------------------------------------------
// 6. REAL TEACHER PORTAL & BATCH ENROLLMENT SYSTEM
// --------------------------------------------------------------------------
function promptCreateTeacherBatch() {
  const name = prompt("Enter Class / Batch Name (e.g. Advanced Physics 2026):");
  if (!name || !name.trim()) return;

  const codePrefix = name.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 4) || 'CLASS';
  const code = `BATCH-${codePrefix}${Math.floor(100 + Math.random() * 900)}`;

  state.teacherBatch = {
    name: name.trim(),
    code,
    createdAt: new Date().toLocaleDateString()
  };
  state.enrolledStudentsRoster = []; // fresh roster
  localStorage.setItem('arise_teacher_batch', JSON.stringify(state.teacherBatch));
  localStorage.setItem('arise_enrolled_roster', JSON.stringify(state.enrolledStudentsRoster));

  renderTeacherPortal();
  SoundEngine.playFanfare();
  launchSparks();
  alert(`✓ Class Batch Created!\nName: ${state.teacherBatch.name}\nInvite Code: ${code}\nShare this code with your students to populate your live roster.`);
}

function copyClassCode() {
  if (!state.teacherBatch || !state.teacherBatch.code) return;
  navigator.clipboard.writeText(state.teacherBatch.code).then(() => {
    SoundEngine.playCheck();
    showToast(`📋 Class Invite Code [${state.teacherBatch.code}] copied to clipboard!`, "📋");
  }).catch(() => {
    prompt("Copy Class Code:", state.teacherBatch.code);
  });
}

function enrollInTeacherClass() {
  const input = document.getElementById('join-class-code-input');
  if (!input) return;
  const code = input.value.trim().toUpperCase();

  if (!code || !code.startsWith('BATCH-')) {
    return alert("Please enter a valid Class Code formatted like BATCH-1234");
  }

  state.enrolledClass = {
    code,
    enrolledAt: new Date().toLocaleDateString()
  };
  localStorage.setItem('arise_enrolled_class', JSON.stringify(state.enrolledClass));

  // Compute our current habit rate
  const habitRate = calculateHabitCompletionRate();

  // Broadcast to teacher's supervision console
  AriseNetwork.broadcast('STUDENT_ENROLLED', {
    batchCode: code,
    studentId: state.hunterId,
    name: state.userName,
    studySeconds: state.studySecondsToday,
    streak: state.day,
    habitsRate: habitRate
  });

  input.value = '';
  updateEnrolledStatusUI();
  SoundEngine.playFanfare();
  showToast(`🎓 Successfully enrolled in Class Batch [${code}]! Your instructor can now monitor your focus hours.`, "🎓", 6000);
}

function updateEnrolledStatusUI() {
  const statusEl = document.getElementById('student-enrolled-status');
  if (!statusEl) return;
  if (state.enrolledClass && state.enrolledClass.code) {
    statusEl.innerHTML = `✓ Currently Enrolled in Class: <strong>${state.enrolledClass.code}</strong>`;
  } else {
    statusEl.innerText = '';
  }
}

function handleStudentEnrolledInBatch(data) {
  // Prevent duplicate insertion
  const existing = state.enrolledStudentsRoster.find(s => s.id === data.studentId);
  if (existing) {
    existing.name = data.name;
    existing.studySeconds = data.studySeconds;
    existing.streak = data.streak;
    existing.habitsRate = data.habitsRate;
  } else {
    state.enrolledStudentsRoster.unshift({
      id: data.studentId,
      name: data.name,
      studySeconds: data.studySeconds || 0,
      streak: data.streak || 1,
      habitsRate: data.habitsRate || 0
    });
  }

  localStorage.setItem('arise_enrolled_roster', JSON.stringify(state.enrolledStudentsRoster));
  renderTeacherPortal();
  showToast(`👨‍🏫 Student [${data.name}] just joined your class batch roster!`, "🎓", 5000);
  SoundEngine.playCheck();
}

function handleStudentStudyUpdateInBatch(data) {
  const student = state.enrolledStudentsRoster.find(s => s.id === data.studentId);
  if (student) {
    student.studySeconds = data.studySeconds || student.studySeconds;
    student.streak = data.streak || student.streak;
    student.habitsRate = data.habitsRate || student.habitsRate;
    localStorage.setItem('arise_enrolled_roster', JSON.stringify(state.enrolledStudentsRoster));
    renderTeacherPortal();
  }
}

let currentNudgeTarget = { id: '', name: '' };

function openTeacherNudgeModal(studentId, studentName) {
  currentNudgeTarget = { id: studentId, name: studentName };
  const nameEl = document.getElementById('nudge-student-name');
  const idEl = document.getElementById('nudge-student-id');
  const msgInput = document.getElementById('nudge-custom-message');
  if (nameEl) nameEl.innerText = studentName;
  if (idEl) idEl.innerText = studentId;
  if (msgInput) msgInput.value = "Time for a focused execution sprint! Clear your top priority task now.";
  openModal('modal-teacher-nudge');
}

function selectNudgePreset(text) {
  const msgInput = document.getElementById('nudge-custom-message');
  if (msgInput) msgInput.value = text;
}

function sendCustomStudentNudge() {
  const msgInput = document.getElementById('nudge-custom-message');
  const msg = msgInput ? msgInput.value.trim() : '';
  if (!msg) return alert("Please enter guidance text!");

  AriseNetwork.broadcast('TEACHER_NUDGE', {
    targetStudentId: currentNudgeTarget.id,
    studentName: currentNudgeTarget.name,
    message: msg,
    timestamp: Date.now()
  });

  closeModal('modal-teacher-nudge');
  SoundEngine.playCheck();
  showToast(`📢 Custom directive transmitted to ${currentNudgeTarget.name}!`, "📢");
}

function handleIncomingTeacherNudge(data, senderName) {
  const item = {
    id: 'nudge-' + Date.now(),
    from: senderName || 'Instructor',
    role: 'Teacher',
    type: 'DIRECTIVE',
    message: data.message || "Time for a focused execution sprint!",
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false
  };
  if (!state.announcements) state.announcements = { devSpotlight: null, items: [] };
  if (!state.announcements.items) state.announcements.items = [];
  state.announcements.items.unshift(item);
  localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));
  updateAnnouncementsBadge();
  renderAnnouncementsView();

  showToast(`📢 STUDY DIRECTIVE FROM INSTRUCTOR (${senderName}): "${data.message}"`, "⚠️", 8000);
  SoundEngine.playFanfare();
  if (typeof AriseNotifications !== 'undefined') {
    AriseNotifications.notifySystem({
      title: `Instructor Directive (${senderName || 'Teacher'})`,
      body: data.message || "Time for a focused execution sprint!",
      tag: 'arise-teacher-nudge'
    });
  }
}

function handleIncomingTeacherBroadcast(data, senderName) {
  const item = {
    id: 'broadcast-' + Date.now(),
    from: senderName || 'Instructor',
    role: 'Teacher',
    type: 'CLASS BROADCAST',
    batchCode: data.batchCode,
    message: data.message,
    date: new Date().toLocaleDateString(),
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false
  };
  if (!state.announcements) state.announcements = { devSpotlight: null, devHistory: [], items: [] };
  if (!state.announcements.items) state.announcements.items = [];
  state.announcements.items.unshift(item);
  localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));
  updateAnnouncementsBadge();
  renderAnnouncementsView();

  showToast(`📢 CLASS ANNOUNCEMENT (${senderName}): "${data.message}"`, "📢", 8000);
  SoundEngine.playFanfare();
  if (typeof AriseNotifications !== 'undefined') {
    AriseNotifications.notifySystem({
      title: `Class Announcement (${senderName || 'Teacher'})`,
      body: data.message,
      tag: 'arise-teacher-broadcast'
    });
  }
}

function handleIncomingDevBroadcast(data, senderName) {
  if (!data || !data.message) return;
  if (!state.announcements) state.announcements = { devSpotlight: null, devHistory: [], items: [] };
  if (!Array.isArray(state.announcements.devHistory)) state.announcements.devHistory = [];

  const ann = {
    id: data.id || ('dev-' + (data.timestamp || Date.now())),
    from: data.devName || 'Atharva Pandhari Mare (Lead Systems Architect)',
    message: data.message,
    date: new Date(data.timestamp || Date.now()).toLocaleDateString(),
    time: new Date(data.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timestamp: data.timestamp || Date.now(),
    active: true
  };

  state.announcements.devSpotlight = ann;
  if (!state.announcements.devHistory.some(a => a.id === ann.id)) {
    state.announcements.devHistory.unshift(ann);
  }
  localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));
  updateAnnouncementsBadge();
  renderAnnouncementsView();
  if (typeof renderDevPublishedAnnouncements === 'function') renderDevPublishedAnnouncements();

  SoundEngine.playFanfare();
  launchSparks();
  showToast(`👑 SOVEREIGN DEVELOPER DIRECTIVE: "${data.message}"`, "👑", 10000);
  if (typeof AriseNotifications !== 'undefined') {
    AriseNotifications.notifySystem({
      title: "👑 ARISE OS — Global Announcement",
      body: data.message,
      tag: `arise-dev-${ann.id}`,
      requireInteraction: true
    });
  }
}

function handleIncomingDevBroadcastDelete(data) {
  if (!state.announcements) state.announcements = { devSpotlight: null, devHistory: [], items: [] };
  if (!Array.isArray(state.announcements.devHistory)) state.announcements.devHistory = [];
  if (data && data.deleteAll) {
    state.announcements.devHistory = [];
    state.announcements.devSpotlight = null;
  } else if (data && data.id) {
    state.announcements.devHistory = state.announcements.devHistory.filter(a => a.id !== data.id);
    state.announcements.devSpotlight = state.announcements.devHistory.length > 0 ? state.announcements.devHistory[0] : null;
  }
  localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));
  updateAnnouncementsBadge();
  renderAnnouncementsView();
  if (typeof renderDevPublishedAnnouncements === 'function') renderDevPublishedAnnouncements();
}

function sendStudentNudge(studentId, studentName) {
  openTeacherNudgeModal(studentId, studentName);
}

function openBroadcastModal() {
  if (!state.teacherBatch) {
    return alert("Please create an active class batch first!");
  }
  const msg = prompt(`Enter broadcast announcement for class batch [${state.teacherBatch.name}]:`);
  if (!msg || !msg.trim()) return;

  AriseNetwork.broadcast('TEACHER_BROADCAST', {
    batchCode: state.teacherBatch.code,
    message: msg.trim()
  });

  SoundEngine.playFanfare();
  showToast(`📢 Announcement transmitted to all enrolled students in [${state.teacherBatch.code}]!`, "📢");
}

function renderTeacherPortal() {
  const nameEl = document.getElementById('teacher-batch-name');
  const codeEl = document.getElementById('teacher-batch-code');
  const countEl = document.getElementById('teacher-student-count');
  const avgStudyEl = document.getElementById('teacher-avg-study');
  const habitRateEl = document.getElementById('teacher-habit-rate');
  const flagEl = document.getElementById('teacher-flag-count');
  const tbody = document.getElementById('teacher-students-tbody');

  if (state.teacherBatch) {
    if (nameEl) nameEl.innerText = state.teacherBatch.name;
    if (codeEl) codeEl.innerText = state.teacherBatch.code;
  } else {
    if (nameEl) nameEl.innerText = "No Class Created";
    if (codeEl) codeEl.innerText = "NONE";
  }

  const roster = state.enrolledStudentsRoster || [];
  if (countEl) countEl.innerText = roster.length;

  let totalStudySecs = 0;
  let totalHabitRate = 0;
  let interventionCount = 0;

  if (tbody) {
    tbody.innerHTML = '';
    if (roster.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding:24px; color:var(--text-muted); font-size:0.86rem;">
            No students have enrolled in this class batch yet.<br>
            Give your Class Invite Code <strong>${state.teacherBatch ? state.teacherBatch.code : '[BATCH-CODE]'}</strong> to your students to populate your live supervision roster.
          </td>
        </tr>
      `;
    } else {
      roster.forEach(s => {
        totalStudySecs += (s.studySeconds || 0);
        totalHabitRate += (s.habitsRate || 0);

        const hours = ((s.studySeconds || 0) / 3600).toFixed(1);
        let riskClass = "risk-ok";
        let riskLabel = "🟡 On Track";

        if ((s.studySeconds || 0) >= 14400 && (s.habitsRate || 0) >= 80) {
          riskClass = "risk-elite";
          riskLabel = "🟢 High Performer";
        } else if ((s.studySeconds || 0) < 3600 || (s.habitsRate || 0) < 50) {
          riskClass = "risk-high";
          riskLabel = "🔴 Needs Intervention";
          interventionCount++;
        }

        const prof = resolveProfileByIdentifier(s.id);
        const avSrc = s.avatar || (prof && prof.avatar) || '';
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>
            <div class="lb-user-cell">
              ${renderAvatarBadgeHTML(avSrc, s.name, 28)}
              <strong>${escapeHTML(s.name)}</strong>
            </div>
          </td>
          <td style="font-family:var(--font-mono); font-size:0.75rem;">${escapeHTML(s.id)}</td>
          <td style="font-weight:700; color:var(--emerald);">${hours}h</td>
          <td>${s.streak || 1} Days</td>
          <td><strong>${s.habitsRate || 0}%</strong></td>
          <td><span class="status-pill-risk ${riskClass}">${riskLabel}</span></td>
          <td><button class="btn btn-secondary btn-sm" onclick="openTeacherNudgeModal('${escapeHTML(s.id)}', '${escapeHTML(s.name)}')">💬 Guide</button></td>
        `;
        tbody.appendChild(tr);
      });
    }
  }

  const avgHours = roster.length > 0 ? (totalStudySecs / roster.length / 3600).toFixed(1) : "0.0";
  const avgHabits = roster.length > 0 ? Math.round(totalHabitRate / roster.length) : 0;

  if (avgStudyEl) avgStudyEl.innerText = `${avgHours}h`;
  if (habitRateEl) habitRateEl.innerText = `${avgHabits}%`;
  if (flagEl) flagEl.innerText = interventionCount;
}

function exportBatchReport() {
  const roster = state.enrolledStudentsRoster || [];
  if (roster.length === 0) {
    return alert("No enrolled students in the active roster to export.");
  }

  let csv = "Student Name,Hunter ID,Study Hours Today,Streak Days,Habit Consistency,Risk Flag\n";
  roster.forEach(s => {
    const hours = ((s.studySeconds || 0) / 3600).toFixed(1);
    let flag = "On Track";
    if ((s.studySeconds || 0) >= 14400 && (s.habitsRate || 0) >= 80) flag = "High Performer";
    else if ((s.studySeconds || 0) < 3600 || (s.habitsRate || 0) < 50) flag = "Needs Intervention";

    csv += `"${s.name}","${s.id}",${hours}h,${s.streak || 1},${s.habitsRate || 0}%,${flag}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.download = `ARISE_${state.teacherBatch ? state.teacherBatch.code : 'BATCH'}_REPORT_${new Date().toISOString().split('T')[0]}.csv`;
  a.href = URL.createObjectURL(blob);
  a.click();
}

// --------------------------------------------------------------------------
// 7. REAL LIVE COMMUNITY & GLOBAL LEADERBOARD (Avatars + Verified Focus Fairness)
// --------------------------------------------------------------------------
function switchLeaderboardTab(tab) {
  state.leaderboardTab = tab === 'friends' ? 'friends' : 'global';
  localStorage.setItem('arise_lb_tab', state.leaderboardTab);
  renderLeaderboardUI();
}

function getAllKnownHunterProfiles() {
  const map = new Map();

  const upsert = (p) => {
    if (!p || !p.id) return;
    const key = p.id.toUpperCase();
    const prev = map.get(key) || {};
    map.set(key, {
      id: p.id,
      handle: p.handle || prev.handle || '',
      name: p.name || prev.name || 'Hunter',
      avatar: p.avatar || prev.avatar || '',
      streak: p.streak ?? prev.streak ?? 1,
      studySeconds: Math.max(Number(p.studySeconds ?? 0), Number(prev.studySeconds ?? 0)),
      verifiedFocusSeconds: Math.max(Number(p.verifiedFocusSeconds ?? p.studySeconds ?? 0), Number(prev.verifiedFocusSeconds ?? 0)),
      xp: Math.max(Number(p.xp ?? 0), Number(prev.xp ?? 0)),
      isSelf: !!p.isSelf || !!prev.isSelf
    });
  };

  // 1. Cloud profiles cache
  (state.cloudProfilesCache || []).forEach(c => {
    if (!c || !c.hunter_id) return;
    upsert({
      id: c.hunter_id,
      handle: c.handle || '',
      name: c.user_name || 'Hunter',
      avatar: c.avatar_data || '',
      streak: c.day_streak || 1,
      studySeconds: c.study_seconds || 0,
      verifiedFocusSeconds: c.verified_focus_seconds ?? c.study_seconds ?? 0,
      xp: c.lifetime_xp || 0
    });
  });

  // 2. Live presence
  Object.values(state.livePresenceMap || {}).forEach(p => {
    if (!p || !p.id) return;
    upsert({
      id: p.id,
      handle: p.handle || '',
      name: p.name || 'Hunter',
      avatar: p.avatar || '',
      streak: p.dayStreak || 1,
      studySeconds: p.studySeconds || Math.round((parseFloat(p.studyHours) || 0) * 3600),
      verifiedFocusSeconds: p.verifiedFocusSeconds ?? p.studySeconds ?? 0,
      xp: p.lifetimeXP || 0
    });
  });

  // 3. Local huntersDirectory
  const dir = { ...(JSON.parse(localStorage.getItem('arise_hunters_directory') || '{}')), ...(state.huntersDirectory || {}) };
  Object.values(dir).forEach(h => {
    if (!h || !h.hunterId) return;
    upsert({
      id: h.hunterId,
      handle: h.handle || '',
      name: h.userName || 'Hunter',
      avatar: h.avatar || '',
      streak: h.dayStreak || 1,
      studySeconds: h.studySeconds || 0,
      verifiedFocusSeconds: h.verifiedFocusSeconds ?? h.studySeconds ?? 0,
      xp: h.lifetimeXP || 0
    });
  });

  // 4. Current user (always freshest)
  if (state.hunterId) {
    upsert({
      id: state.hunterId,
      handle: state.userHandle || '',
      name: (state.userName || 'You') + ' (You)',
      avatar: state.customAvatar || '',
      streak: state.day || 1,
      studySeconds: state.studySecondsToday || 0,
      verifiedFocusSeconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
      xp: state.lifetimeXP || 0,
      isSelf: true
    });
  }

  return map;
}

function renderLeaderboardUI() {
  const tbody = document.getElementById('leaderboard-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  const tab = state.leaderboardTab || 'global';
  const btnGlobal = document.getElementById('btn-lb-tab-global');
  const btnFriends = document.getElementById('btn-lb-tab-friends');
  const titleEl = document.getElementById('leaderboard-section-title');
  const subEl = document.getElementById('leaderboard-section-subtitle');

  if (btnGlobal) btnGlobal.className = `btn ${tab === 'global' ? 'btn-primary' : 'btn-secondary'} btn-sm`;
  if (btnFriends) btnFriends.className = `btn ${tab === 'friends' ? 'btn-primary' : 'btn-secondary'} btn-sm`;

  const knownMap = getAllKnownHunterProfiles();
  const participantsMap = new Map();

  if (tab === 'global') {
    const cfg = state.globalLeaderboardConfig || { mode: 'all', selectedIds: [], sortBy: 'fair', title: '🌍 Global Community Leaderboard' };
    if (titleEl) titleEl.innerText = cfg.title || '🌍 Global Community Leaderboard';
    if (subEl) subEl.innerText = `Curated Global Rankings (${cfg.mode === 'selected' ? `${(cfg.selectedIds || []).length} selected hunters` : 'All registered hunters'}) · Ranked fairly by verified focus hours & capped XP.`;

    if (cfg.mode === 'selected' && Array.isArray(cfg.selectedIds) && cfg.selectedIds.length > 0) {
      const allowed = new Set(cfg.selectedIds.map(id => String(id).toUpperCase()));
      knownMap.forEach((p, key) => {
        if (allowed.has(key)) participantsMap.set(key, p);
      });
    } else {
      knownMap.forEach((p, key) => participantsMap.set(key, p));
    }
  } else {
    if (titleEl) titleEl.innerText = '🤝 Friends & Batch Leaderboard';
    if (subEl) subEl.innerText = 'Your personal circle & enrolled batch · Fairness-weighted by verified focus timer hours.';

    if (state.hunterId && knownMap.has(state.hunterId.toUpperCase())) {
      participantsMap.set(state.hunterId.toUpperCase(), knownMap.get(state.hunterId.toUpperCase()));
    }

    (state.friends || []).forEach(f => {
      const key = (f.id || '').toUpperCase();
      const known = knownMap.get(key);
      participantsMap.set(key, known || {
        id: f.id,
        handle: f.handle || '',
        name: f.name,
        avatar: f.avatar || '',
        streak: f.streak || 1,
        studySeconds: Math.round((parseFloat(f.studyHours) || 0) * 3600),
        verifiedFocusSeconds: f.verifiedFocusSeconds || Math.round((parseFloat(f.studyHours) || 0) * 3600),
        xp: f.xp || ((f.level || 1) * XP_PER_LVL)
      });
    });

    (state.enrolledStudentsRoster || []).forEach(s => {
      const key = (s.id || '').toUpperCase();
      if (!participantsMap.has(key)) {
        const known = knownMap.get(key);
        participantsMap.set(key, known || {
          id: s.id,
          handle: s.handle || '',
          name: s.name,
          avatar: s.avatar || '',
          streak: s.streak || 1,
          studySeconds: s.studySeconds || 0,
          verifiedFocusSeconds: s.verifiedFocusSeconds ?? s.studySeconds ?? 0,
          xp: 100
        });
      }
    });
  }

  const sortMode = (tab === 'global' && state.globalLeaderboardConfig && state.globalLeaderboardConfig.sortBy) || 'fair';
  const enriched = Array.from(participantsMap.values()).map(item => {
    const metrics = computeFairLeaderboardMetrics(item);
    const displayName = item.isSelf && !String(item.name).includes('(You)') ? `${item.name} (You)` : item.name;
    return { ...item, displayName, ...metrics };
  });

  enriched.sort((a, b) => {
    if (sortMode === 'hours') return b.verifiedSecs - a.verifiedSecs || b.fairScore - a.fairScore;
    if (sortMode === 'xp') return b.rawXP - a.rawXP || b.verifiedSecs - a.verifiedSecs;
    return b.fairScore - a.fairScore || b.verifiedSecs - a.verifiedSecs;
  });

  if (enriched.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:var(--text-dim);">No hunters in this leaderboard yet.</td></tr>`;
    return;
  }

  enriched.forEach((item, index) => {
    let medal = `${index + 1}`;
    if (index === 0) medal = "🥇";
    else if (index === 1) medal = "🥈";
    else if (index === 2) medal = "🥉";

    const idText = item.handle ? `@${item.handle} · ${item.id}` : item.id;
    const verifyTag = item.isVerified
      ? `<span class="lb-verified-badge" title="XP matches verified focus timer hours">✓ VERIFIED</span>`
      : `<span class="lb-unverified-badge" title="Raw XP exceeds verified timer cap; ranked by Fair XP">⚖️ CAPPED</span>`;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${medal}</strong></td>
      <td style="text-align:left;">
        <div class="lb-user-cell">
          ${renderAvatarBadgeHTML(item.avatar, item.displayName, 34)}
          <div>
            <strong>${escapeHTML(item.displayName)}</strong>${verifyTag}
            <span style="font-family:var(--font-mono); font-size:0.7rem; color:var(--text-muted); display:block;">${escapeHTML(idText)}</span>
          </div>
        </div>
      </td>
      <td><span class="tag-badge tag-int">LVL ${item.lvl}</span></td>
      <td><strong>${item.streak}d</strong></td>
      <td style="font-weight:700; color:var(--emerald);">${item.verifiedHours.toFixed(1)}h</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderCommunityView() {
  updateUserCardUI();
  renderFriendRequestsUI();
  renderFriendsStreamUI();
  renderLeaderboardUI();
  updateEnrolledStatusUI();

  const listContainer = document.getElementById('clans-list-container');
  const topClanName = document.getElementById('comm-clan-name');

  const clans = state.clans || [];
  if (topClanName) {
    if (clans.length === 0) topClanName.innerText = "NONE";
    else if (clans.length === 1) topClanName.innerText = clans[0].name;
    else topClanName.innerText = `${clans[0].name} (+${clans.length - 1})`;
  }

  if (!listContainer) return;
  listContainer.innerHTML = '';

  if (clans.length === 0) {
    listContainer.innerHTML = `
      <div class="active-clan-card">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong>NO CLAN JOINED</strong>
          <span class="tag-badge tag-str">STANDALONE</span>
        </div>
        <p style="font-size:0.8rem; color:var(--text-dim); margin:6px 0 0;">
          Create a clan or enter an invite code above to form study batches and combine focus points.
        </p>
      </div>
    `;
    return;
  }

  clans.forEach(clan => {
    const members = state.clanMembers[clan.code] || [];
    // Ensure current user's live stats reflect in their clan row
    const selfMember = members.find(m => m.id === state.hunterId);
    if (selfMember) {
      selfMember.xp = state.lifetimeXP || 0;
      selfMember.studyHours = parseFloat(((state.studySecondsToday || 0) / 3600).toFixed(1));
    }

    const memberCount = Math.max(members.length, clan.memberCount || 1);
    const totalXP = members.length > 0
      ? members.reduce((sum, m) => sum + (Number(m.xp) || 0), 0)
      : (clan.totalXP || state.lifetimeXP || 0);
    const totalHours = members.length > 0
      ? members.reduce((sum, m) => sum + (Number(m.studyHours) || 0), 0).toFixed(1)
      : ((state.studySecondsToday || 0) / 3600).toFixed(1);

    const card = document.createElement('div');
    card.className = 'clan-item-card';
    card.onclick = () => openClanDetail(clan.code);
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div>
          <strong style="font-size:0.95rem; color:var(--text-main);">${clan.name}</strong>
          <span class="tag-badge tag-str" style="margin-left:6px;">INVITE: ${clan.code}</span>
        </div>
        <button class="btn btn-danger btn-sm" style="padding:3px 8px; font-size:0.72rem;" onclick="event.stopPropagation(); leaveClan('${clan.code}')">Leave</button>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:14px; font-size:0.78rem; color:var(--text-dim); margin-top:8px;">
        <span>👥 Members: <strong style="color:var(--text-main);">${memberCount}</strong></span>
        <span>⚡ Total XP: <strong style="color:var(--gold);">${totalXP.toLocaleString()}</strong></span>
        <span>⏱️ Focus Hours: <strong style="color:var(--emerald);">${totalHours}h</strong></span>
        <span style="margin-left:auto; color:var(--mana-blue); font-weight:700;">Click to inspect →</span>
      </div>
    `;
    listContainer.appendChild(card);
  });
}

function promptJoinClan() {
  const code = prompt("Enter Clan Invite Code (e.g. CLAN-TITAN):");
  if (!code || !code.trim()) return;
  const cleanCode = code.trim().toUpperCase();

  if (!state.clans) state.clans = [];
  if (state.clans.some(c => c.code === cleanCode)) {
    return alert(`You are already a member of clan [${cleanCode}]!`);
  }

  const clanName = "ALLIED GUILD // " + cleanCode;
  const newClan = {
    name: clanName,
    code: cleanCode,
    memberCount: 1,
    totalXP: state.lifetimeXP || 0,
    createdAt: getLocalDateKey()
  };
  state.clans.push(newClan);

  if (!state.clanMembers[cleanCode]) state.clanMembers[cleanCode] = [];
  if (!state.clanMembers[cleanCode].some(m => m.id === state.hunterId)) {
    state.clanMembers[cleanCode].push({
      id: state.hunterId || 'HUNTER#LOCAL',
      name: state.userName || 'Hunter',
      xp: state.lifetimeXP || 0,
      studyHours: parseFloat(((state.studySecondsToday || 0) / 3600).toFixed(1)),
      role: 'Member',
      joinedAt: new Date().toLocaleDateString()
    });
  }

  localStorage.setItem('arise_clans', JSON.stringify(state.clans));
  localStorage.setItem('arise_clan_members', JSON.stringify(state.clanMembers));
  renderCommunityView();
  renderAnnouncementsView();
  updateAnnouncementsBadge();
  SoundEngine.playFanfare();
  showToast(`Joined Clan [${clanName}]!`, "⚔️");
}

function promptCreateClan() {
  const name = prompt("Enter New Clan Name:");
  if (!name || !name.trim()) return;

  const cleanName = name.trim().toUpperCase();
  const code = "CLAN-" + Math.floor(1000 + Math.random() * 9000);
  if (!state.clans) state.clans = [];

  const newClan = {
    name: cleanName,
    code,
    memberCount: 1,
    totalXP: state.lifetimeXP || 0,
    createdAt: getLocalDateKey()
  };
  state.clans.push(newClan);

  state.clanMembers[code] = [{
    id: state.hunterId || 'HUNTER#LOCAL',
    name: state.userName || 'Hunter',
    xp: state.lifetimeXP || 0,
    studyHours: parseFloat(((state.studySecondsToday || 0) / 3600).toFixed(1)),
    role: 'Owner',
    joinedAt: new Date().toLocaleDateString()
  }];

  localStorage.setItem('arise_clans', JSON.stringify(state.clans));
  localStorage.setItem('arise_clan_members', JSON.stringify(state.clanMembers));
  renderCommunityView();
  renderAnnouncementsView();
  updateAnnouncementsBadge();
  SoundEngine.playFanfare();
  launchSparks();
  alert(`Clan Created!\nName: ${cleanName}\nInvite Code: ${code}\nShare this code with your study group.`);
}

function leaveClan(code) {
  const target = (state.clans || []).find(c => c.code === code);
  if (!target) return;
  if (!confirm(`Leave clan "${target.name}" (${code})?`)) return;

  state.clans = (state.clans || []).filter(c => c.code !== code);
  if (state.clanMembers && state.clanMembers[code]) {
    delete state.clanMembers[code];
  }
  localStorage.setItem('arise_clans', JSON.stringify(state.clans));
  localStorage.setItem('arise_clan_members', JSON.stringify(state.clanMembers));
  closeClanDetail();
  renderCommunityView();
  renderAnnouncementsView();
  updateAnnouncementsBadge();
  SoundEngine.playHit();
  showToast(`Left clan [${target.name}].`, "🛡️");
}

let activeDetailClanCode = null;

function openClanDetail(code) {
  const clan = (state.clans || []).find(c => c.code === code);
  if (!clan) return;
  activeDetailClanCode = code;

  const members = state.clanMembers[code] || [{
    id: state.hunterId || 'HUNTER#LOCAL',
    name: state.userName || 'Hunter',
    xp: state.lifetimeXP || 0,
    studyHours: parseFloat(((state.studySecondsToday || 0) / 3600).toFixed(1)),
    role: 'Owner',
    joinedAt: new Date().toLocaleDateString()
  }];

  const selfMember = members.find(m => m.id === state.hunterId);
  if (selfMember) {
    selfMember.xp = state.lifetimeXP || 0;
    selfMember.studyHours = parseFloat(((state.studySecondsToday || 0) / 3600).toFixed(1));
  }

  const totalXP = members.reduce((sum, m) => sum + (Number(m.xp) || 0), 0);
  const totalHours = members.reduce((sum, m) => sum + (Number(m.studyHours) || 0), 0).toFixed(1);

  const nameEl = document.getElementById('clan-detail-name');
  const codeEl = document.getElementById('clan-detail-invite');
  const countEl = document.getElementById('clan-detail-members-count');
  const xpEl = document.getElementById('clan-detail-total-xp');
  const hoursEl = document.getElementById('clan-detail-study-hours');
  const tbody = document.getElementById('clan-detail-members-list');

  if (nameEl) nameEl.innerText = clan.name;
  if (codeEl) codeEl.innerText = clan.code;
  if (countEl) countEl.innerText = members.length;
  if (xpEl) xpEl.innerText = totalXP.toLocaleString();
  if (hoursEl) hoursEl.innerText = `${totalHours}h`;

  if (tbody) {
    tbody.innerHTML = '';
    members.forEach(m => {
      const prof = resolveProfileByIdentifier(m.id);
      const avSrc = m.id === state.hunterId ? state.customAvatar : (m.avatar || (prof && prof.avatar) || '');
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="text-align:left;">
          <div class="lb-user-cell">
            ${renderAvatarBadgeHTML(avSrc, m.name, 28)}
            <div>
              <strong>${escapeHTML(m.name)}</strong>
              <span style="font-family:var(--font-mono); font-size:0.72rem; color:var(--text-muted); display:block;">${escapeHTML(m.id)}</span>
            </div>
          </div>
        </td>
        <td><span class="tag-badge ${m.role === 'Owner' ? 'tag-str' : 'tag-int'}">${escapeHTML(m.role || 'Member')}</span></td>
        <td style="font-weight:700; color:var(--gold);">${(Number(m.xp) || 0).toLocaleString()}</td>
        <td style="font-weight:700; color:var(--emerald);">${Number(m.studyHours || 0).toFixed(1)}h</td>
        <td style="font-size:0.75rem; color:var(--text-muted);">${escapeHTML(m.joinedAt || 'Today')}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  openModal('modal-clan-detail');
}

function closeClanDetail() {
  activeDetailClanCode = null;
  closeModal('modal-clan-detail');
}

function copyActiveClanCode() {
  if (!activeDetailClanCode) return;
  navigator.clipboard.writeText(activeDetailClanCode).then(() => {
    showToast(`Copied Clan Invite Code [${activeDetailClanCode}]!`, "📋");
  }).catch(() => {
    prompt("Copy Clan Invite Code:", activeDetailClanCode);
  });
}

// --------------------------------------------------------------------------
// 8. FOCUS POMODORO, LIVE STUDY STOPWATCH & HEARTBEAT
// --------------------------------------------------------------------------
let pomoSecs = 50 * 60;
let pomoRemaining = pomoSecs;
let pomoInterval = null;
let pomoRunning = false;
let is50Min = true;
let pomoModeKey = 'focus50';
let pomoCustomLabel = '';
let pomoEndTimeMs = null;
let pomoLastCreditedMs = null;
let heartbeatCounter = 0;

function formatPomoDigits(totalSecs) {
  const safe = Math.max(0, Math.floor(totalSecs || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updatePomoTagAndDigitsUI() {
  const tagEl = document.getElementById('pomo-mode-tag');
  const digitsEl = document.getElementById('pomo-digits');
  if (digitsEl) digitsEl.innerText = formatPomoDigits(pomoRemaining);
  if (tagEl) {
    if (pomoModeKey === 'custom') {
      const h = Math.floor(pomoSecs / 3600);
      const m = Math.floor((pomoSecs % 3600) / 60);
      const durTxt = h > 0 ? `${h}H${m > 0 ? ' ' + m + 'M' : ''}` : `${m}M`;
      tagEl.innerText = `⚡ ${pomoCustomLabel ? pomoCustomLabel.toUpperCase() : 'CUSTOM'} (${durTxt})`;
    } else if (pomoModeKey === 'blitz25' || !is50Min) {
      tagEl.innerText = '⚡ BLITZ (25M)';
    } else {
      tagEl.innerText = '⚡ FOCUS (50M)';
    }
  }
}

function savePomoTimerState() {
  try {
    localStorage.setItem('arise_timer_state', JSON.stringify({
      mode: pomoModeKey,
      is50Min,
      totalDurationSec: pomoSecs,
      customLabel: pomoCustomLabel,
      isRunning: pomoRunning,
      endTimeMs: pomoEndTimeMs,
      remainingWhenPausedSec: pomoRemaining,
      lastCreditedAtMs: pomoLastCreditedMs
    }));
  } catch (e) {}
}

function creditVerifiedFocusSeconds(secs, refDate = new Date()) {
  const addSecs = Math.max(0, Math.floor(secs || 0));
  if (addSecs <= 0) return;
  const todayKey = getLocalDateKey(refDate);
  const curHour = String(refDate.getHours());

  if (!state.studyHoursByDay || typeof state.studyHoursByDay !== 'object') state.studyHoursByDay = {};
  state.studyHoursByDay[todayKey] = (state.studyHoursByDay[todayKey] || 0) + addSecs;
  state.studySecondsToday = state.studyHoursByDay[todayKey];
  state.verifiedFocusSeconds = (state.verifiedFocusSeconds || 0) + addSecs;

  if (!state.studyHoursByHour || typeof state.studyHoursByHour !== 'object') state.studyHoursByHour = {};
  if (!state.studyHoursByHour[todayKey] || typeof state.studyHoursByHour[todayKey] !== 'object') {
    state.studyHoursByHour[todayKey] = {};
  }
  state.studyHoursByHour[todayKey][curHour] = (state.studyHoursByHour[todayKey][curHour] || 0) + addSecs;

  localStorage.setItem('arise_study_hours_by_day', JSON.stringify(state.studyHoursByDay));
  localStorage.setItem('arise_study_hours_by_hour', JSON.stringify(state.studyHoursByHour));
  localStorage.setItem('arise_study_seconds', state.studySecondsToday);
  localStorage.setItem('arise_verified_focus_seconds', state.verifiedFocusSeconds);
  localStorage.setItem('arise_study_hours_date', todayKey);

  syncSelfToDirectory();
  updateStudyHoursDisplay();
  if (typeof renderStudyHoursStats === 'function') renderStudyHoursStats();
}

function completePomoSession() {
  clearInterval(pomoInterval);
  pomoInterval = null;
  pomoRunning = false;
  pomoEndTimeMs = null;
  pomoLastCreditedMs = null;

  const btn = document.getElementById('pomo-play-btn');
  if (btn) btn.innerText = 'START';
  SoundEngine.stopAmbient();
  SoundEngine.playFanfare();
  launchSparks();
  drainMana(20);
  broadcastStudyStatus(false);
  if (typeof AriseCloud !== 'undefined') AriseCloud.syncStudyHours();
  showToast("🎉 Focus Block Complete! High-value focus time recorded. Take 5 minutes to hydrate.", "🏆", 7000);
  if (typeof AriseNotifications !== 'undefined') {
    AriseNotifications.notifySystem({
      title: "🏆 Focus Block Complete!",
      body: "Your ARISE OS focus session finished and verified hours were saved.",
      tag: "arise-timer-done",
      requireInteraction: true
    });
  }
  resetPomoTimer();
}

function startPomoIntervalLoop() {
  clearInterval(pomoInterval);
  pomoInterval = setInterval(() => {
    const nowMs = Date.now();
    const targetEnd = pomoEndTimeMs || (nowMs + pomoRemaining * 1000);
    const nextRemaining = Math.max(0, Math.ceil((targetEnd - nowMs) / 1000));

    const elapsedSinceCredit = pomoLastCreditedMs ? Math.floor((Math.min(nowMs, targetEnd) - pomoLastCreditedMs) / 1000) : 1;
    if (elapsedSinceCredit > 0) {
      creditVerifiedFocusSeconds(Math.min(elapsedSinceCredit, pomoSecs), new Date());
      pomoLastCreditedMs = Math.min(nowMs, targetEnd);
    }

    pomoRemaining = nextRemaining;
    updatePomoTagAndDigitsUI();
    savePomoTimerState();

    if (pomoRemaining > 0) {
      heartbeatCounter++;
      if (heartbeatCounter >= 30) {
        heartbeatCounter = 0;
        broadcastStudyStatus(true);
      }
    } else {
      completePomoSession();
    }
  }, 1000);
}

function restorePomoTimerState() {
  try {
    const raw = localStorage.getItem('arise_timer_state');
    if (!raw) {
      updatePomoTagAndDigitsUI();
      return;
    }
    const saved = JSON.parse(raw);
    if (!saved || typeof saved.totalDurationSec !== 'number') return;

    pomoModeKey = saved.mode || 'focus50';
    is50Min = saved.is50Min !== undefined ? !!saved.is50Min : true;
    pomoSecs = Math.max(10, Math.floor(saved.totalDurationSec));
    pomoCustomLabel = saved.customLabel || '';

    const btn = document.getElementById('pomo-play-btn');

    if (saved.isRunning && saved.endTimeMs) {
      const nowMs = Date.now();
      const effectiveEnd = Math.min(nowMs, saved.endTimeMs);
      const lastCred = saved.lastCreditedAtMs || nowMs;
      const missedSecs = Math.max(0, Math.min(pomoSecs, Math.floor((effectiveEnd - lastCred) / 1000)));
      if (missedSecs > 0) {
        creditVerifiedFocusSeconds(missedSecs, new Date(effectiveEnd));
      }

      const remaining = Math.ceil((saved.endTimeMs - nowMs) / 1000);
      if (remaining > 0) {
        pomoRemaining = remaining;
        pomoEndTimeMs = saved.endTimeMs;
        pomoLastCreditedMs = nowMs;
        pomoRunning = true;
        if (btn) btn.innerText = 'PAUSE';
        updatePomoTagAndDigitsUI();
        savePomoTimerState();
        startPomoIntervalLoop();
      } else {
        pomoRemaining = 0;
        completePomoSession();
      }
    } else {
      pomoRunning = false;
      pomoEndTimeMs = null;
      pomoLastCreditedMs = null;
      pomoRemaining = typeof saved.remainingWhenPausedSec === 'number'
        ? Math.max(1, Math.min(pomoSecs, saved.remainingWhenPausedSec))
        : pomoSecs;
      if (btn) btn.innerText = 'START';
      updatePomoTagAndDigitsUI();
    }
  } catch (e) {
    updatePomoTagAndDigitsUI();
  }
}

function togglePomoTimer() {
  const btn = document.getElementById('pomo-play-btn');
  if (pomoRunning) {
    const nowMs = Date.now();
    if (pomoEndTimeMs) {
      pomoRemaining = Math.max(0, Math.ceil((pomoEndTimeMs - nowMs) / 1000));
    }
    clearInterval(pomoInterval);
    pomoInterval = null;
    pomoRunning = false;
    pomoEndTimeMs = null;
    pomoLastCreditedMs = null;
    if (btn) btn.innerText = 'START';
    SoundEngine.stopAmbient();
    savePomoTimerState();
    broadcastStudyStatus(false);
    if (typeof AriseCloud !== 'undefined') AriseCloud.syncStudyHours();
  } else {
    SoundEngine.init();
    const soundSelect = document.getElementById('ambient-audio-select');
    if (soundSelect && soundSelect.value !== 'none') SoundEngine.startAmbient(soundSelect.value);

    if (pomoRemaining <= 0) pomoRemaining = pomoSecs;
    const nowMs = Date.now();
    pomoEndTimeMs = nowMs + pomoRemaining * 1000;
    pomoLastCreditedMs = nowMs;
    pomoRunning = true;
    if (btn) btn.innerText = 'PAUSE';
    savePomoTimerState();
    startPomoIntervalLoop();
    broadcastStudyStatus(true);
  }
}

function resetPomoTimer() {
  clearInterval(pomoInterval);
  pomoInterval = null;
  pomoRunning = false;
  pomoEndTimeMs = null;
  pomoLastCreditedMs = null;
  pomoRemaining = pomoSecs;
  SoundEngine.stopAmbient();
  const btn = document.getElementById('pomo-play-btn');
  if (btn) btn.innerText = 'START';
  updatePomoTagAndDigitsUI();
  savePomoTimerState();
  broadcastStudyStatus(false);
}

function switchPomoMode() {
  is50Min = !is50Min;
  pomoModeKey = is50Min ? 'focus50' : 'blitz25';
  pomoCustomLabel = '';
  pomoSecs = is50Min ? 50 * 60 : 25 * 60;
  resetPomoTimer();
}

function togglePomoCustomEditor(forceOpen) {
  const panel = document.getElementById('pomo-custom-panel');
  if (!panel) return;
  const shouldOpen = forceOpen !== undefined ? forceOpen : panel.style.display === 'none';
  panel.style.display = shouldOpen ? 'block' : 'none';
  if (shouldOpen) {
    const hEl = document.getElementById('pomo-custom-hrs');
    const mEl = document.getElementById('pomo-custom-mins');
    const sEl = document.getElementById('pomo-custom-secs');
    const lEl = document.getElementById('pomo-custom-label');
    const base = pomoSecs || 3000;
    if (hEl) hEl.value = Math.floor(base / 3600);
    if (mEl) mEl.value = Math.floor((base % 3600) / 60);
    if (sEl) sEl.value = base % 60;
    if (lEl) lEl.value = pomoCustomLabel || '';
  }
}

function applyPomoQuickPreset(h, m, s, label) {
  const hEl = document.getElementById('pomo-custom-hrs');
  const mEl = document.getElementById('pomo-custom-mins');
  const sEl = document.getElementById('pomo-custom-secs');
  const lEl = document.getElementById('pomo-custom-label');
  if (hEl) hEl.value = h;
  if (mEl) mEl.value = m;
  if (sEl) sEl.value = s;
  if (lEl) lEl.value = label || '';
  applyCustomPomoTimer();
}

function applyCustomPomoTimer() {
  const h = Math.max(0, Math.min(12, parseInt(document.getElementById('pomo-custom-hrs')?.value, 10) || 0));
  const m = Math.max(0, Math.min(59, parseInt(document.getElementById('pomo-custom-mins')?.value, 10) || 0));
  const s = Math.max(0, Math.min(59, parseInt(document.getElementById('pomo-custom-secs')?.value, 10) || 0));
  const label = (document.getElementById('pomo-custom-label')?.value || '').trim();
  const total = h * 3600 + m * 60 + s;
  if (total < 10) {
    return alert("Please set a timer duration of at least 10 seconds.");
  }

  pomoModeKey = 'custom';
  pomoSecs = total;
  pomoCustomLabel = label;
  resetPomoTimer();
  togglePomoCustomEditor(false);
  SoundEngine.playCheck();
  showToast(`⏱️ Timer set to ${formatPomoDigits(total)}${label ? ` (${label})` : ''}`, "⏱️", 3500);
}

function togglePomoMinimize() {
  document.getElementById('pomo-hud').classList.toggle('minimized');
}

function updateStudyHoursDisplay() {
  const hours = (state.studySecondsToday / 3600).toFixed(1);
  const topDisplay = document.getElementById('top-study-hours');
  const hudDisplay = document.getElementById('hud-study-val');
  if (topDisplay) topDisplay.innerText = `${hours}h`;
  if (hudDisplay) hudDisplay.innerText = `${hours}h`;
}

function broadcastStudyStatus(isInSprint) {
  const habitRate = calculateHabitCompletionRate();
  const todayKey = getLocalDateKey();
  const packet = {
    hunterId: state.hunterId,
    handle: state.userHandle || '',
    name: state.userName,
    avatar: state.customAvatar || '',
    studySeconds: state.studySecondsToday,
    verifiedFocusSeconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
    streak: state.day,
    xp: state.lifetimeXP || 0,
    status: isInSprint
      ? (pomoModeKey === 'custom'
        ? `In ${pomoCustomLabel || 'Custom'} Focus`
        : (is50Min ? "In 50m Focus Block" : "In 25m Focus Blitz"))
      : "Online",
    isFocusing: !!isInSprint,
    batchCode: state.enrolledClass ? state.enrolledClass.code : null,
    habitsRate: habitRate,
    studyHoursByHourToday: (state.studyHoursByHour && state.studyHoursByHour[todayKey]) ? state.studyHoursByHour[todayKey] : {}
  };

  syncSelfToDirectory();
  AriseNetwork.trackSelfPresence();

  // Broadcast to peers
  AriseNetwork.broadcast('PEER_HEARTBEAT', packet);

  // If student enrolled in class, broadcast study update to teacher
  if (state.enrolledClass) {
    AriseNetwork.broadcast('STUDENT_STUDY_UPDATE', packet);
  }
}

// --------------------------------------------------------------------------
// 9. VIEW SWITCHING & COLLAPSIBLE SIDEBAR
// --------------------------------------------------------------------------
function switchView(viewKey) {
  document.querySelectorAll('.sidebar-nav .nav-item').forEach(b => {
    if (b.getAttribute('data-view') === viewKey) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  });

  document.querySelectorAll('.app-view-pane').forEach(p => p.classList.remove('active'));
  const targetPane = document.getElementById('view-' + viewKey);
  if (targetPane) targetPane.classList.add('active');

  const titles = {
    workspace: { section: "OPERATIONS //", title: "WORKSPACE & DAILY HUB" },
    academics: { section: "ACADEMICS //", title: "COMPETITIVE EXAM & SPATIAL LAB" },
    performance: { section: "ANALYTICS //", title: "PERFORMANCE RADAR & ATTRIBUTES" },
    community: { section: "NETWORK //", title: "COMMUNITY, CLANS & LEADERBOARD" },
    milestones: { section: "VAULT //", title: "MILESTONES & CYCLE ARCHIVES" },
    journal: { section: "RETROSPECTIVE //", title: "DAILY NOTES & REFLECTION" },
    playbook: { section: "CODEX //", title: "SYSTEM PLAYBOOK & GUIDELINES" },
    announcements: { section: "COMMUNICATIONS //", title: "ANNOUNCEMENTS & DIRECTIVES" },
    teacher: { section: "SUPERVISION //", title: "TEACHER SUPERVISION PORTAL" }
  };

  const info = titles[viewKey] || titles.workspace;
  const sectionEl = document.getElementById('top-view-section');
  const titleEl = document.getElementById('top-view-title');
  if (sectionEl) sectionEl.innerText = info.section;
  if (titleEl) titleEl.innerText = info.title;

  if (viewKey === 'performance') {
    setTimeout(renderRadarChart, 40);
    renderStudyHoursStats();
  }
  if (viewKey === 'academics') {
    renderSRQueue();
    renderMockHistory();
  }
  if (viewKey === 'community') renderCommunityView();
  if (viewKey === 'announcements') renderAnnouncementsView();
  if (viewKey === 'milestones') {
    renderShadowArmy();
    renderRunesSkillTree();
    renderArchives();
  }
  if (viewKey === 'teacher') renderTeacherPortal();

  closeSidebarMobile();
}

// --------------------------------------------------------------------------
// 9B. ANNOUNCEMENTS & DIRECTIVES INBOX
// --------------------------------------------------------------------------
function updateAnnouncementsBadge() {
  const badge = document.getElementById('badge-announcements');
  if (!badge) return;
  const items = state.announcements ? (state.announcements.items || []) : [];
  const unreadCount = items.filter(i => !i.read).length;
  if (unreadCount > 0) {
    badge.innerText = unreadCount;
    badge.style.display = 'inline-block';
  } else {
    badge.style.display = 'none';
  }
}

function renderAnnouncementsView() {
  updateAnnouncementsBadge();

  // 1. Developer Spotlight Section (Global Sovereign Broadcast)
  const spotTime = document.getElementById('dev-spotlight-time');
  const spotTitle = document.getElementById('dev-spotlight-title');
  const spotText = document.getElementById('dev-spotlight-text');

  if (state.announcements && state.announcements.devSpotlight && state.announcements.devSpotlight.message) {
    if (spotTime) spotTime.innerText = `${state.announcements.devSpotlight.date || 'TODAY'} AT ${state.announcements.devSpotlight.time || 'LIVE'}`;
    if (spotTitle) spotTitle.innerText = "👑 Official Global Developer Directive";
    if (spotText) spotText.innerText = state.announcements.devSpotlight.message;
  } else {
    if (spotTime) spotTime.innerText = "ACTIVE PROTOCOL";
    if (spotTitle) spotTitle.innerText = "Welcome to ARISE OS — The High-Performance Operating System";
    if (spotText) spotText.innerText = "All systems fully operational. Stay consistent with your daily schedule, conquer your 7-Axis radar attributes, and level up your discipline.";
  }

  // 1B. Permanent Global Developer Announcements History
  const devHistContainer = document.getElementById('dev-announcements-history-container');
  if (devHistContainer) {
    const devHistory = (state.announcements && Array.isArray(state.announcements.devHistory)) ? state.announcements.devHistory : [];
    devHistContainer.innerHTML = '';
    if (devHistory.length === 0) {
      devHistContainer.innerHTML = `<p class="empty-hint-text">No global developer announcements posted yet.</p>`;
    } else {
      devHistory.forEach(ann => {
        const card = document.createElement('div');
        card.className = 'nudge-directive-card';
        card.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="tag-badge tag-str" style="font-size:0.7rem;">👑 GLOBAL DIRECTIVE</span>
              <strong style="font-size:0.9rem; color:var(--text-main);">${escapeHTML(ann.from || 'Atharva Pandhari Mare')}</strong>
            </div>
            <span style="font-size:0.75rem; color:var(--text-muted);">${escapeHTML(ann.date || '')} ${escapeHTML(ann.time || '')}</span>
          </div>
          <p style="font-size:0.88rem; color:var(--text-main); line-height:1.5; margin:6px 0 0;">${escapeHTML(ann.message)}</p>
        `;
        devHistContainer.appendChild(card);
      });
    }
  }

  // 2. Teacher Directives List
  const container = document.getElementById('teacher-directives-container');
  if (!container) return;
  container.innerHTML = '';

  const items = state.announcements ? (state.announcements.items || []) : [];
  if (items.length === 0) {
    container.innerHTML = `<p class="empty-hint-text">No active teacher directives in your inbox right now. When your instructor sends custom guidance or class broadcasts, they appear here.</p>`;
    return;
  }

  items.forEach(item => {
    const card = document.createElement('div');
    card.className = `nudge-directive-card ${item.read ? 'read' : 'unread'}`;
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:4px;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="tag-badge tag-vit" style="font-size:0.7rem;">👨‍🏫 ${item.type || 'DIRECTIVE'}</span>
          <strong style="font-size:0.9rem; color:var(--text-main);">${item.from}</strong>
        </div>
        <span style="font-size:0.75rem; color:var(--text-muted);">${item.date} ${item.time}</span>
      </div>
      <p style="font-size:0.88rem; color:var(--text-main); line-height:1.5; margin:6px 0;">${item.message}</p>
      <div style="display:flex; justify-content:flex-end; gap:6px;">
        ${!item.read ? `<button class="btn btn-secondary btn-sm" style="font-size:0.72rem; padding:2px 8px;" onclick="markDirectiveRead('${item.id}')">✓ Mark Read</button>` : ''}
        <button class="btn btn-danger btn-sm" style="font-size:0.72rem; padding:2px 8px;" onclick="deleteDirective('${item.id}')">🗑️ Remove</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function markDirectiveRead(id) {
  if (!state.announcements || !state.announcements.items) return;
  const item = state.announcements.items.find(i => i.id === id);
  if (item) {
    item.read = true;
    localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));
    renderAnnouncementsView();
  }
}

function deleteDirective(id) {
  if (!state.announcements || !state.announcements.items) return;
  state.announcements.items = state.announcements.items.filter(i => i.id !== id);
  localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));
  renderAnnouncementsView();
}

function clearTeacherDirectives() {
  if (!state.announcements || !state.announcements.items) return;
  state.announcements.items = state.announcements.items.filter(i => !i.read);
  localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));
  renderAnnouncementsView();
  showToast("Cleared read directives from inbox.", "✓");
}

// --------------------------------------------------------------------------
// 9C. SOVEREIGN DEVELOPER CONSOLE & MASTER RIGHTS (Cryptographic Auth + Root Modules)
// --------------------------------------------------------------------------
const DEV_MASTER_HASH = "7d6740ab87cb78cb42fd823794748d546a4f3ef9f7a9864ff376a959fbc56478";

async function computeSha256Hex(str) {
  if (window.crypto && window.crypto.subtle) {
    const data = new TextEncoder().encode(str);
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback 32-bit hash for non-secure contexts (e.g. file://)
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function openDeveloperDossier() {
  openModal('modal-developer');
  SoundEngine.playHit();
}

function openDevConsoleWithAuth() {
  // Always require passphrase authentication whenever opening the Dev Console
  state.isDevAuthenticated = false;
  closeModal('modal-developer');
  const input = document.getElementById('dev-passphrase-input');
  if (input) input.value = '';
  openModal('modal-dev-auth');
  setTimeout(() => { if (input) input.focus(); }, 120);
}

async function handleDevAuthSubmit(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('dev-passphrase-input');
  const entered = input ? input.value.trim() : '';
  if (!entered) return;

  const enteredHash = await computeSha256Hex(entered);
  if (enteredHash === DEV_MASTER_HASH) {
    state.isDevAuthenticated = true;
    closeModal('modal-dev-auth');
    openModal('modal-dev-console');
    updateDevTelemetryUI();
    renderDevTeacherKeys();
    if (typeof renderDevPublishedAnnouncements === 'function') renderDevPublishedAnnouncements();
    if (typeof AriseCloud !== 'undefined' && AriseCloud.isConfigured()) {
      AriseCloud.fetchAllProfiles().then(() => {
        updateDevTelemetryUI();
        if (typeof inspectAllStudents === 'function') inspectAllStudents(true);
        if (typeof loadDevLeaderboardCandidates === 'function') loadDevLeaderboardCandidates(true);
      });
      AriseCloud.fetchGlobalAnnouncements().then(() => {
        if (typeof renderDevPublishedAnnouncements === 'function') renderDevPublishedAnnouncements();
      });
    } else {
      if (typeof loadDevLeaderboardCandidates === 'function') loadDevLeaderboardCandidates(true);
    }
    SoundEngine.playFanfare();
    launchSparks();
    showToast("👑 Sovereign Developer Access Granted. Welcome, Atharva Mare.", "👑", 6000);
  } else {
    SoundEngine.playHit();
    alert("❌ ACCESS DENIED: Invalid Sovereign Passphrase. Unauthorized entry attempt logged.");
  }
}

function updateDevTelemetryUI() {
  const onlineEl = document.getElementById('dev-stat-online');
  const totalEl = document.getElementById('dev-stat-total');
  const studentsEl = document.getElementById('dev-stat-students');
  const teachersEl = document.getElementById('dev-stat-teachers');
  const hoursEl = document.getElementById('dev-stat-hours');
  const cacheEl = document.getElementById('dev-stat-cache');

  const onlineCount = state.onlinePresenceCount || 1;
  const teacherCount = (state.teacherKeys || []).filter(k => k.usedBy).length || (state.userRole === 'teacher' ? 1 : 0);
  const totalCount = onlineCount + (state.enrolledStudentsRoster ? state.enrolledStudentsRoster.length : 0);
  const studentCount = Math.max(1, totalCount - teacherCount);
  const totalHours = ((state.studySecondsToday || 0) / 3600).toFixed(1);

  if (onlineEl) onlineEl.innerText = onlineCount;
  if (totalEl) totalEl.innerText = totalCount;
  if (studentsEl) studentsEl.innerText = studentCount;
  if (teachersEl) teachersEl.innerText = teacherCount;
  if (hoursEl) hoursEl.innerText = `${totalHours}h`;
  if (cacheEl) cacheEl.innerText = state.devCacheStatus || 'HOT';
}

function generateNewTeacherKey() {
  const rand1 = Math.floor(1000 + Math.random() * 9000);
  const rand2 = Math.floor(10 + Math.random() * 90);
  const newKey = `TEACHER-AUTH-${rand1}-X${rand2}`;

  const keyObj = {
    key: newKey,
    createdAt: new Date().toLocaleDateString(),
    status: 'ACTIVE',
    usedBy: null
  };

  if (!state.teacherKeys) state.teacherKeys = [];
  state.teacherKeys.unshift(keyObj);

  localStorage.setItem('arise_teacher_keys', JSON.stringify(state.teacherKeys));
  if (typeof AriseCloud !== 'undefined') {
    AriseCloud.saveTeacherKey(keyObj);
  }
  renderDevTeacherKeys();
  SoundEngine.playCheck();
  showToast(`🔑 Generated new Teacher Key: ${newKey}`, "🔑");
}

function copySupabaseSQLSetup() {
  const sql = `-- ARISE OS Supabase Schema Setup & Migration (Run in Supabase SQL Editor)
CREATE TABLE IF NOT EXISTS public.arise_profiles (
  hunter_id TEXT PRIMARY KEY,
  handle TEXT UNIQUE,
  pin_hash TEXT,
  user_name TEXT NOT NULL,
  user_role TEXT DEFAULT 'student',
  avatar_data TEXT,
  study_seconds INTEGER DEFAULT 0,
  verified_focus_seconds INTEGER DEFAULT 0,
  day_streak INTEGER DEFAULT 1,
  floor INTEGER DEFAULT 1,
  lifetime_xp INTEGER DEFAULT 0,
  habits_rate INTEGER DEFAULT 0,
  target_exam TEXT DEFAULT 'Target Examination',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.arise_profiles ADD COLUMN IF NOT EXISTS handle TEXT;
ALTER TABLE public.arise_profiles ADD COLUMN IF NOT EXISTS pin_hash TEXT;
ALTER TABLE public.arise_profiles ADD COLUMN IF NOT EXISTS avatar_data TEXT;
ALTER TABLE public.arise_profiles ADD COLUMN IF NOT EXISTS verified_focus_seconds INTEGER DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS arise_profiles_handle_unique ON public.arise_profiles (UPPER(handle)) WHERE handle IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.arise_teacher_keys (
  key_code TEXT PRIMARY KEY,
  status TEXT DEFAULT 'ACTIVE',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  used_by TEXT
);

CREATE TABLE IF NOT EXISTS public.arise_batches (
  batch_code TEXT PRIMARY KEY,
  batch_name TEXT NOT NULL,
  teacher_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.arise_announcements (
  id TEXT PRIMARY KEY,
  from_name TEXT NOT NULL,
  message TEXT NOT NULL,
  priority TEXT DEFAULT 'ROYAL_OVERRIDE',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.arise_global_config (
  config_key TEXT PRIMARY KEY,
  config_value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.arise_friend_events (
  id TEXT PRIMARY KEY,
  from_id TEXT NOT NULL,
  from_name TEXT NOT NULL,
  from_avatar TEXT,
  to_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.arise_push_subscriptions (
  hunter_id TEXT PRIMARY KEY,
  subscription JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.arise_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arise_teacher_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arise_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arise_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arise_global_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arise_friend_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arise_push_subscriptions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'arise_profiles' AND policyname = 'arise_profiles_public_rw') THEN
    CREATE POLICY arise_profiles_public_rw ON public.arise_profiles FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'arise_teacher_keys' AND policyname = 'arise_teacher_keys_public_rw') THEN
    CREATE POLICY arise_teacher_keys_public_rw ON public.arise_teacher_keys FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'arise_batches' AND policyname = 'arise_batches_public_rw') THEN
    CREATE POLICY arise_batches_public_rw ON public.arise_batches FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'arise_announcements' AND policyname = 'arise_announcements_public_rw') THEN
    CREATE POLICY arise_announcements_public_rw ON public.arise_announcements FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'arise_global_config' AND policyname = 'arise_global_config_public_rw') THEN
    CREATE POLICY arise_global_config_public_rw ON public.arise_global_config FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'arise_friend_events' AND policyname = 'arise_friend_events_public_rw') THEN
    CREATE POLICY arise_friend_events_public_rw ON public.arise_friend_events FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'arise_push_subscriptions' AND policyname = 'arise_push_subscriptions_public_rw') THEN
    CREATE POLICY arise_push_subscriptions_public_rw ON public.arise_push_subscriptions FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;

INSERT INTO public.arise_teacher_keys (key_code, status)
VALUES ('TEACHER-AUTH-ORIGIN-2026', 'ACTIVE')
ON CONFLICT (key_code) DO NOTHING;`;

  navigator.clipboard.writeText(sql).then(() => {
    showToast("🗄️ Complete Supabase SQL Schema copied to clipboard!", "🗄️", 5000);
  }).catch(() => {
    prompt("Copy Supabase SQL Schema:", sql);
  });
}

async function forceCloudSyncAll() {
  if (typeof AriseCloud === 'undefined') return;
  AriseCloud.init();
  const res = await AriseCloud.syncAll();
  updateDevTelemetryUI();
  SoundEngine.playCheck();
  showToast(`☁️ Cloud Sync complete (${res.status}).`, "☁️", 4000);
}

function toggleMaintenanceMode() {
  state.maintenanceMode = !state.maintenanceMode;
  localStorage.setItem('arise_maintenance_mode', state.maintenanceMode ? 'true' : 'false');
  SoundEngine.playHit();
  showToast(
    state.maintenanceMode ? "🚧 Maintenance Mode ENABLED locally." : "✅ Maintenance Mode DISABLED.",
    state.maintenanceMode ? "🚧" : "✅",
    4000
  );
}

function exportSystemData() {
  exportSaveData();
  showToast("💾 Full system state exported as JSON.", "💾");
}

function resetLocalState() {
  if (!confirm("⚠️ WARNING: Permanently wipe all local ARISE OS storage and reload fresh?")) return;
  localStorage.clear();
  location.reload();
}

// --------------------------------------------------------------------------
// 9D. DEV CONSOLE ROOT MODULES (Traffic, Raid Marathon, Shadow Audit, Cache)
// --------------------------------------------------------------------------
let raidAutoCancelTimer = null;

function aggregateLiveHourlyTraffic() {
  const todayKey = getLocalDateKey();
  const hourlySeconds = new Array(24).fill(0);
  const countedUsers = new Set();
  let activeSprinters = 0;
  let totalTodaySeconds = 0;

  const mergeHourlyMap = (mapObj) => {
    if (!mapObj || typeof mapObj !== 'object') return 0;
    let sum = 0;
    for (let h = 0; h < 24; h++) {
      const secs = Number(mapObj[h] || mapObj[String(h)] || 0);
      if (secs > 0) {
        hourlySeconds[h] += secs;
        sum += secs;
      }
    }
    return sum;
  };

  // 1. Self real hourly data today
  const selfId = (state.hunterId || 'SELF').toUpperCase();
  countedUsers.add(selfId);
  const selfHourly = (state.studyHoursByHour && state.studyHoursByHour[todayKey]) || {};
  let selfHourSum = mergeHourlyMap(selfHourly);
  const selfDaySecs = (state.studyHoursByDay && state.studyHoursByDay[todayKey]) || state.studySecondsToday || 0;
  if (selfHourSum === 0 && selfDaySecs > 0) {
    // Attribute today's pre-hourly seconds to current hour so live scan reflects real today total
    const curHr = new Date().getHours();
    hourlySeconds[curHr] += selfDaySecs;
    selfHourSum = selfDaySecs;
  }
  totalTodaySeconds += Math.max(selfHourSum, selfDaySecs);
  if (typeof pomoRunning !== 'undefined' && pomoRunning) activeSprinters++;

  // 2. Live online presence users
  Object.values(state.livePresenceMap || {}).forEach(entry => {
    if (!entry || !entry.id) return;
    const uid = entry.id.toUpperCase();
    if (countedUsers.has(uid)) return;
    countedUsers.add(uid);
    if (entry.isFocusing) activeSprinters++;
    const hrSum = mergeHourlyMap(entry.studyHoursByHourToday);
    const daySecs = Number(entry.studySeconds || Math.round((parseFloat(entry.studyHours) || 0) * 3600));
    if (hrSum === 0 && daySecs > 0) {
      const hr = entry.onlineAt ? new Date(entry.onlineAt).getHours() : new Date().getHours();
      hourlySeconds[hr] += daySecs;
    }
    totalTodaySeconds += Math.max(hrSum, daySecs);
  });

  // 3. Other hunters active today in local/network directory
  Object.values(state.huntersDirectory || {}).forEach(h => {
    if (!h || !h.hunterId || h.studyDate !== todayKey) return;
    const uid = h.hunterId.toUpperCase();
    if (countedUsers.has(uid)) return;
    countedUsers.add(uid);
    if (h.isFocusing) activeSprinters++;
    const hrSum = mergeHourlyMap(h.studyHoursByHourToday);
    const daySecs = Number(h.studySeconds || 0);
    if (hrSum === 0 && daySecs > 0) {
      const hr = h.updatedAt ? new Date(h.updatedAt).getHours() : new Date().getHours();
      hourlySeconds[hr] += daySecs;
    }
    totalTodaySeconds += Math.max(hrSum, daySecs);
  });

  let peakHour = -1;
  let peakSeconds = 0;
  for (let h = 0; h < 24; h++) {
    if (hourlySeconds[h] > peakSeconds) {
      peakSeconds = hourlySeconds[h];
      peakHour = h;
    }
  }

  return {
    hourlySeconds,
    totalUsersToday: countedUsers.size,
    activeSprinters,
    totalTodaySeconds,
    peakHour,
    peakSeconds
  };
}

function formatDurationCompact(secs) {
  if (!secs || secs <= 0) return '0m';
  if (secs < 60) return `${secs}s`;
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m`;
  return `${(secs / 3600).toFixed(1)}h`;
}

function runCampusTrafficScan() {
  const out = document.getElementById('dev-traffic-output');
  const hour = new Date().getHours();
  let band = 'Late Night / Quiet';
  if (hour >= 5 && hour < 9) band = 'Morning Surge';
  else if (hour >= 9 && hour < 17) band = 'Peak Study Hours';
  else if (hour >= 17 && hour < 23) band = 'Evening Grind';

  const stats = aggregateLiveHourlyTraffic();
  const curHourText = formatDurationCompact(stats.hourlySeconds[hour]);
  const peakText = stats.peakHour >= 0
    ? `${String(stats.peakHour).padStart(2, '0')}:00–${String((stats.peakHour + 1) % 24).padStart(2, '0')}:00 (${formatDurationCompact(stats.peakSeconds)})`
    : 'No live focus logged today yet';

  const cumulativeSecs = Object.values(state.studyHoursByDay || {}).reduce((acc, s) => acc + (Number(s) || 0), 0);

  if (out) {
    out.innerText =
      `[LIVE TRAFFIC SCAN // ${new Date().toLocaleTimeString()}]\n` +
      `Current Window: ${band} (${String(hour).padStart(2, '0')}:00)\n` +
      `Online Hunters: ${state.onlinePresenceCount || 1} | Active Sprinters: ${stats.activeSprinters}\n` +
      `Current Hour Focus: ${curHourText} | Live Today Total: ${(stats.totalTodaySeconds / 3600).toFixed(2)}h\n` +
      `Live Peak Study Hour: ${peakText}\n` +
      `Tracked Users Today: ${stats.totalUsersToday} | Cumulative Self: ${(cumulativeSecs / 3600).toFixed(1)}h`;
  }
  SoundEngine.playCheck();
}

function showPeakHourRadar() {
  const out = document.getElementById('dev-traffic-output');
  if (!out) return;

  const stats = aggregateLiveHourlyTraffic();
  const currentHour = new Date().getHours();
  const maxSecs = Math.max(stats.peakSeconds, 60); // Normalize against real peak

  let html = `<div style="font-size:0.7rem; margin-bottom:4px; color:var(--text-dim);">Live Peak: <strong style="color:var(--gold);">${stats.peakHour >= 0 ? String(stats.peakHour).padStart(2, '0') + ':00 (' + formatDurationCompact(stats.peakSeconds) + ')' : 'No focus logged today'}</strong></div>`;
  html += '<div style="display:flex; flex-direction:column; gap:2px;">';
  stats.hourlySeconds.forEach((secs, hr) => {
    const widthPct = secs > 0 ? Math.max(4, Math.round((secs / maxSecs) * 100)) : 0;
    const isNow = hr === currentHour;
    const isPeak = hr === stats.peakHour && secs > 0;
    html += `
      <div class="dev-radar-bar-row" style="${isNow ? 'color:var(--gold); font-weight:800;' : isPeak ? 'color:var(--emerald); font-weight:700;' : ''}">
        <span style="width:28px;">${String(hr).padStart(2, '0')}h</span>
        <div style="flex:1; background:rgba(128,128,128,0.18); border-radius:3px; height:7px; overflow:hidden;">
          <span class="dev-radar-bar-fill ${isNow ? 'current-hour' : ''}" style="width:${widthPct}%; ${isPeak && !isNow ? 'background:var(--emerald);' : ''}"></span>
        </div>
        <span style="width:38px; text-align:right;">${formatDurationCompact(secs)}</span>
      </div>
    `;
  });
  html += '</div>';
  out.innerHTML = html;
  SoundEngine.playCheck();
}

function triggerRaidBossMarathon() {
  const minsInput = prompt("Enter Raid Boss Marathon Duration (minutes):", "30");
  if (!minsInput) return;
  const mins = Math.max(1, parseInt(minsInput, 10) || 30);
  const endsAt = Date.now() + mins * 60000;

  state.devRaidEvent = {
    active: true,
    multiplier: 2,
    endsAt,
    title: 'DOUBLE XP RAID MARATHON'
  };
  localStorage.setItem('arise_dev_raid_event', JSON.stringify(state.devRaidEvent));
  AriseNetwork.broadcast('DEV_RAID_EVENT', state.devRaidEvent);
  updateGameState();

  if (raidAutoCancelTimer) clearTimeout(raidAutoCancelTimer);
  raidAutoCancelTimer = setTimeout(() => {
    if (state.devRaidEvent && state.devRaidEvent.active) {
      cancelRaidEvent(true);
    }
  }, mins * 60000);

  const out = document.getElementById('dev-raid-output');
  if (out) {
    out.innerText = `⚡ ACTIVE: 2x XP Raid Marathon for ${mins} min\nEnds at: ${new Date(endsAt).toLocaleTimeString()}`;
  }
  SoundEngine.playFanfare();
  launchSparks();
  showToast(`⚡ RAID BOSS MARATHON ACTIVATED (${mins}m • 2x XP)!`, "👑", 6000);
}

function cancelRaidEvent(silent = false) {
  if (raidAutoCancelTimer) {
    clearTimeout(raidAutoCancelTimer);
    raidAutoCancelTimer = null;
  }
  state.devRaidEvent = { active: false, multiplier: 1, endsAt: null };
  localStorage.setItem('arise_dev_raid_event', JSON.stringify(state.devRaidEvent));
  AriseNetwork.broadcast('DEV_RAID_EVENT', { active: false, multiplier: 1 });
  updateGameState();

  const out = document.getElementById('dev-raid-output');
  if (out) {
    out.innerText = "No active Raid Marathon. Multiplier: 1x.";
  }
  if (!silent) {
    SoundEngine.playHit();
    showToast("🛡️ Raid Boss Marathon ended.", "⚔️", 4000);
  }
}

async function runShadowAudit() {
  const input = document.getElementById('dev-audit-hunter-id');
  const out = document.getElementById('dev-audit-output');
  const targetId = input ? input.value.trim().replace(/^@/, '') : '';
  if (!targetId) {
    if (out) out.innerText = "Enter a Handle or Hunter ID to audit (e.g. ARYA_07 or RAHUL#9589).";
    return;
  }

  const upperId = targetId.toUpperCase();
  if (out) out.innerText = `🔍 Querying cloud, live presence & directory for [${targetId}]...`;

  let cloudProfile = null;
  if (typeof AriseCloud !== 'undefined' && AriseCloud.isConfigured()) {
    cloudProfile = await AriseCloud.loadProfile(targetId);
  }

  if (cloudProfile) {
    const hrs = ((cloudProfile.study_seconds || 0) / 3600).toFixed(1);
    const vHrs = ((cloudProfile.verified_focus_seconds ?? cloudProfile.study_seconds ?? 0) / 3600).toFixed(1);
    const handleStr = cloudProfile.handle ? ` (@${cloudProfile.handle})` : '';
    if (out) {
      out.innerText =
        `[CLOUD DB AUDIT HIT]\n` +
        `Name: ${cloudProfile.user_name}${handleStr} (${(cloudProfile.user_role || 'student').toUpperCase()})\n` +
        `ID: ${cloudProfile.hunter_id}\n` +
        `XP: ${cloudProfile.lifetime_xp || 0} | Floor: ${cloudProfile.floor || 1} | Streak: ${cloudProfile.day_streak || 1}d\n` +
        `Study Today: ${hrs}h | Verified Focus: ${vHrs}h | Habits: ${cloudProfile.habits_rate || 0}%\n` +
        `Target: ${cloudProfile.target_exam || 'N/A'}\n` +
        `Last Seen: ${cloudProfile.updated_at ? new Date(cloudProfile.updated_at).toLocaleString() : 'N/A'}`;
    }
    SoundEngine.playCheck();
    return;
  }

  if (upperId === (state.hunterId || '').toUpperCase() || upperId === (state.userHandle || '').toUpperCase()) {
    const hrs = ((state.studySecondsToday || 0) / 3600).toFixed(1);
    const handleStr = state.userHandle ? ` (@${state.userHandle})` : '';
    if (out) {
      out.innerText =
        `[ACTIVE SELF PROFILE]\n` +
        `Name: ${state.userName || 'Hunter'}${handleStr} (${(state.userRole || 'student').toUpperCase()})\n` +
        `ID: ${state.hunterId}\n` +
        `XP: ${state.lifetimeXP} | Floor: ${state.floor} | Streak: ${state.day}d\n` +
        `Study Today: ${hrs}h | Habits: ${calculateHabitCompletionRate()}%\n` +
        `Target: ${state.targetExam ? state.targetExam.name : 'N/A'}`;
    }
    SoundEngine.playCheck();
    return;
  }

  const liveMatch = (state.livePresenceMap && (state.livePresenceMap[upperId] ||
    Object.values(state.livePresenceMap).find(p => p && (p.handle || '').toUpperCase() === upperId))) || null;
  if (liveMatch) {
    const hrs = liveMatch.studyHours || (((liveMatch.studySeconds || 0) / 3600).toFixed(1));
    if (out) {
      out.innerText =
        `[LIVE REALTIME PRESENCE HIT]\n` +
        `Name: ${liveMatch.name || 'Hunter'}${liveMatch.handle ? ` (@${liveMatch.handle})` : ''} (${(liveMatch.role || 'student').toUpperCase()})\n` +
        `ID: ${liveMatch.id}\n` +
        `XP: ${liveMatch.lifetimeXP || 0} | Floor: ${liveMatch.floor || 1} | Streak: ${liveMatch.dayStreak || 1}d\n` +
        `Study Today: ${hrs}h | Habits: ${liveMatch.habitsRate || 0}%\n` +
        `Status: ${liveMatch.isFocusing ? '⚡ Focusing Now' : '🟢 Online'}`;
    }
    SoundEngine.playCheck();
    return;
  }

  const dirMatch = resolveProfileByIdentifier(upperId);
  if (dirMatch) {
    const hrs = ((dirMatch.studySeconds || 0) / 3600).toFixed(1);
    if (out) {
      out.innerText =
        `[HUNTER DIRECTORY HIT]\n` +
        `Name: ${dirMatch.userName || 'Hunter'}${dirMatch.handle ? ` (@${dirMatch.handle})` : ''} (${(dirMatch.userRole || 'student').toUpperCase()})\n` +
        `ID: ${dirMatch.hunterId}\n` +
        `XP: ${dirMatch.lifetimeXP || 0} | Floor: ${dirMatch.floor || 1} | Streak: ${dirMatch.dayStreak || 1}d\n` +
        `Study Today: ${hrs}h | Habits: ${dirMatch.habitsRate || 0}%\n` +
        `Target: ${dirMatch.targetExam || 'N/A'}`;
    }
    SoundEngine.playCheck();
    return;
  }

  const peer = (state.friends || []).find(f => (f.id || '').toUpperCase() === upperId || (f.handle || '').toUpperCase() === upperId)
    || (state.enrolledStudentsRoster || []).find(s => (s.id || '').toUpperCase() === upperId);

  if (peer) {
    const studyVal = peer.studyHours || (((peer.studySeconds || 0) / 3600).toFixed(1) + 'h');
    if (out) {
      out.innerText =
        `[LOCAL ROSTER HIT]\n` +
        `Name: ${peer.name}\n` +
        `ID: ${peer.id}\n` +
        `Streak: ${peer.streak || 1}d | Study: ${studyVal}\n` +
        `Status: ${peer.status || 'Enrolled'}`;
    }
    SoundEngine.playCheck();
  } else {
    const cloudHint = (typeof AriseCloud !== 'undefined' && AriseCloud.lastError)
      ? `\n(Cloud Note: ${AriseCloud.lastError} — run "Copy Supabase SQL Setup" in Supabase SQL Editor if tables are missing.)`
      : '';
    if (out) out.innerText = `No profile found in Supabase, live presence, or local directory for "${targetId}".${cloudHint}`;
    SoundEngine.playHit();
  }
}

async function inspectAllStudents(silent = false) {
  const out = document.getElementById('dev-audit-output');
  if (!out) return;
  if (!silent) out.innerText = "🔍 Gathering hunters from Cloud, Live Presence, and Local Roster...";

  const seen = new Map();
  const formatLine = (badge, name, handle, id, secs, xp, extra = '') => {
    const hTag = handle ? ` @${handle}` : '';
    const hrs = ((secs || 0) / 3600).toFixed(1);
    const lvl = Math.floor((xp || 0) / XP_PER_LVL) + 1;
    return `${badge}: ${name || 'Hunter'}${hTag} (${id}) · ${hrs}h · LVL ${lvl}${extra}`;
  };

  if (state.hunterId) {
    seen.set(state.hunterId.toUpperCase(), formatLine('SELF', state.userName, state.userHandle, state.hunterId, state.studySecondsToday, state.lifetimeXP));
  }

  Object.values(state.livePresenceMap || {}).forEach(p => {
    if (p && p.id && !seen.has(p.id.toUpperCase())) {
      const secs = p.studySeconds || Math.round((parseFloat(p.studyHours) || 0) * 3600);
      seen.set(p.id.toUpperCase(), formatLine('🟢 LIVE', p.name, p.handle, p.id, secs, p.lifetimeXP || 0, p.isFocusing ? ' · ⚡Focusing' : ''));
    }
  });

  if (typeof AriseCloud !== 'undefined' && AriseCloud.isConfigured()) {
    const cloudList = silent && (state.cloudProfilesCache || []).length > 0
      ? state.cloudProfilesCache
      : await AriseCloud.fetchAllProfiles();
    cloudList.forEach(p => {
      if (p && p.hunter_id) {
        const key = p.hunter_id.toUpperCase();
        if (!seen.has(key)) {
          const ago = p.updated_at ? ` · ${new Date(p.updated_at).toLocaleDateString()}` : '';
          seen.set(key, formatLine('☁️ CLOUD', p.user_name, p.handle, p.hunter_id, p.study_seconds, p.lifetime_xp, ago));
        }
      }
    });
  }

  const dirFromStorage = JSON.parse(localStorage.getItem('arise_hunters_directory') || '{}');
  Object.values({ ...dirFromStorage, ...(state.huntersDirectory || {}) }).forEach(h => {
    if (h && h.hunterId && !seen.has(h.hunterId.toUpperCase())) {
      seen.set(h.hunterId.toUpperCase(), formatLine('💾 DIR', h.userName, h.handle, h.hunterId, h.studySeconds, h.lifetimeXP));
    }
  });

  (state.friends || []).forEach(f => {
    if (f && f.id && !seen.has(f.id.toUpperCase())) {
      const secs = Math.round((parseFloat(f.studyHours) || 0) * 3600);
      seen.set(f.id.toUpperCase(), formatLine('🤝 PEER', f.name, f.handle, f.id, secs, f.xp || 0));
    }
  });

  (state.enrolledStudentsRoster || []).forEach(s => {
    if (s && s.id && !seen.has(s.id.toUpperCase())) {
      seen.set(s.id.toUpperCase(), formatLine('🎓 BATCH', s.name, s.handle, s.id, s.studySeconds, 0));
    }
  });

  out.innerText = seen.size > 0 ? Array.from(seen.values()).join('\n') : "No hunter profiles registered yet.";
  if (!silent) SoundEngine.playCheck();
}

function pruneLocalDirectoryCache() {
  if (!confirm("Clear local browser directory cache (stale DIR entries)? Your own profile and Supabase Cloud profiles are kept intact.")) return;
  state.huntersDirectory = {};
  localStorage.removeItem('arise_hunters_directory');
  syncSelfToDirectory();
  inspectAllStudents();
  if (typeof loadDevLeaderboardCandidates === 'function') loadDevLeaderboardCandidates(true);
  showToast("🧹 Local directory cache pruned.", "🧹", 3500);
}

function purgeRemoteCache() {
  state.devCacheStatus = 'PURGING';
  updateDevTelemetryUI();

  const out = document.getElementById('dev-cache-output');
  if (out) out.innerText = "🧹 Purging Service Worker caches locally & broadcasting purge...";

  if ('caches' in window) {
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).catch(() => {});
  }
  AriseNetwork.broadcast('DEV_CACHE_PURGE', { timestamp: Date.now() });

  setTimeout(() => {
    state.devCacheStatus = 'HOT';
    updateDevTelemetryUI();
    if (out) out.innerText = `✅ Cache purge complete at ${new Date().toLocaleTimeString()}. Status: HOT.`;
    SoundEngine.playCheck();
    showToast("🧹 Service Worker cache purged across active tabs.", "🧹", 4000);
  }, 1200);
}

function pushInstantAppUpdate() {
  if (!confirm("Broadcast instant app update & reload all connected client tabs in 3 seconds?")) return;
  if ('caches' in window) {
    caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).catch(() => {});
  }
  AriseNetwork.broadcast('DEV_APP_UPDATE', { timestamp: Date.now() });
  const out = document.getElementById('dev-cache-output');
  if (out) out.innerText = `🚀 Instant Update Pushed at ${new Date().toLocaleTimeString()}! Clients reloading...`;
  SoundEngine.playFanfare();
  showToast("🚀 Instant App Update Pushed to all connected hunters!", "👑", 5000);
}

function renderDevTeacherKeys() {
  const tbody = document.getElementById('dev-teacher-keys-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  const keys = state.teacherKeys || [];
  if (keys.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:12px; color:var(--text-muted);">No keys generated yet. Click "+ Generate License Key" above.</td></tr>`;
    return;
  }

  keys.forEach((k, idx) => {
    const keyStr = typeof k === 'string' ? k : k.key;
    const status = typeof k === 'string' ? 'ACTIVE' : k.status;
    const created = typeof k === 'string' ? 'System Seed' : k.createdAt;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td style="font-family:var(--font-mono); font-weight:700; color:var(--gold);">${keyStr}</td>
      <td><span class="tag-badge ${status === 'ACTIVE' ? 'tag-vit' : 'tag-str'}">${status}</span></td>
      <td style="font-size:0.75rem; color:var(--text-muted);">${created}</td>
      <td>
        <button class="btn btn-secondary btn-sm" style="font-size:0.7rem; padding:2px 6px;" onclick="copyDevKey('${keyStr}')">📋 Copy</button>
        <button class="btn btn-danger btn-sm" style="font-size:0.7rem; padding:2px 6px;" onclick="revokeDevKey('${keyStr}')">✕ Revoke</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function copyDevKey(key) {
  navigator.clipboard.writeText(key).then(() => {
    showToast(`Copied ${key} to clipboard!`, "📋");
  }).catch(() => {
    prompt("Copy Teacher Key:", key);
  });
}

function revokeDevKey(key) {
  if (!confirm(`Revoke teacher license key [${key}]?`)) return;
  state.teacherKeys = (state.teacherKeys || []).filter(k => (typeof k === 'string' ? k : k.key) !== key);
  localStorage.setItem('arise_teacher_keys', JSON.stringify(state.teacherKeys));
  renderDevTeacherKeys();
  SoundEngine.playHit();
  showToast(`Revoked key ${key}`, "⚠️");
}

async function transmitDevGlobalBroadcast() {
  const input = document.getElementById('dev-broadcast-input');
  const msg = input ? input.value.trim() : '';
  if (!msg) return alert("Please type an announcement to broadcast!");

  const annId = 'dev-' + Date.now();
  const ts = Date.now();
  const devName = 'Atharva Pandhari Mare (Lead Systems Architect)';
  const devPacket = {
    id: annId,
    message: msg,
    priority: 'ROYAL_OVERRIDE',
    devName,
    timestamp: ts
  };

  const annObj = {
    id: annId,
    from: devName,
    message: msg,
    date: new Date(ts).toLocaleDateString(),
    time: new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    timestamp: ts,
    active: true
  };

  if (!state.announcements) state.announcements = { devSpotlight: null, devHistory: [], items: [] };
  if (!Array.isArray(state.announcements.devHistory)) state.announcements.devHistory = [];
  state.announcements.devSpotlight = annObj;
  state.announcements.devHistory.unshift(annObj);
  localStorage.setItem('arise_announcements', JSON.stringify(state.announcements));

  // Persist permanently in Supabase + broadcast live
  if (typeof AriseCloud !== 'undefined') {
    await AriseCloud.saveGlobalAnnouncement(annObj);
  }
  AriseNetwork.broadcast('DEV_BROADCAST', devPacket);

  input.value = '';
  renderAnnouncementsView();
  renderDevPublishedAnnouncements();
  SoundEngine.playFanfare();
  launchSparks();
  showToast("👑 PERMANENT GLOBAL ANNOUNCEMENT TRANSMITTED!", "👑", 7000);
}

function renderDevPublishedAnnouncements() {
  const container = document.getElementById('dev-published-announcements-list');
  if (!container) return;
  const list = (state.announcements && Array.isArray(state.announcements.devHistory)) ? state.announcements.devHistory : [];
  if (list.length === 0) {
    container.innerHTML = `<span style="color:var(--text-dim);">No active global announcements.</span>`;
    return;
  }
  container.innerHTML = '';
  list.forEach(ann => {
    const row = document.createElement('div');
    row.className = 'dev-ann-row';
    row.innerHTML = `
      <div style="flex:1; min-width:0;">
        <div style="color:var(--text-main); word-break:break-word;">${escapeHTML(ann.message)}</div>
        <div style="font-size:0.65rem; color:var(--text-muted);">${escapeHTML(ann.date || '')} ${escapeHTML(ann.time || '')}</div>
      </div>
      <button class="btn btn-danger btn-sm" style="padding:2px 6px; font-size:0.68rem;" onclick="deleteDevAnnouncementGlobally('${escapeHTML(ann.id)}')" title="Delete globally for all users">🗑️</button>
    `;
    container.appendChild(row);
  });
}

async function deleteDevAnnouncementGlobally(id) {
  if (!id) return;
  if (!confirm("Delete this announcement globally for ALL users?")) return;
  if (typeof AriseCloud !== 'undefined') {
    await AriseCloud.deleteGlobalAnnouncement(id);
  }
  AriseNetwork.broadcast('DEV_BROADCAST_DELETE', { id });
  handleIncomingDevBroadcastDelete({ id });
  SoundEngine.playHit();
  showToast("🗑️ Announcement deleted globally for all users.", "🗑️", 4000);
}

async function deleteAllDevAnnouncementsGlobally() {
  if (!confirm("Permanently delete ALL global developer announcements for ALL users?")) return;
  if (typeof AriseCloud !== 'undefined') {
    await AriseCloud.deleteAllGlobalAnnouncements();
  }
  AriseNetwork.broadcast('DEV_BROADCAST_DELETE', { deleteAll: true });
  handleIncomingDevBroadcastDelete({ deleteAll: true });
  SoundEngine.playHit();
  showToast("🗑️ All global announcements deleted.", "🗑️", 4000);
}

// Dev Console Module 7: Global Leaderboard Publisher
let devLbCandidates = [];
let devLbSelectedIds = new Set();

async function loadDevLeaderboardCandidates(silent = false) {
  if (typeof AriseCloud !== 'undefined' && AriseCloud.isConfigured() && !silent) {
    await AriseCloud.fetchAllProfiles();
  }
  const known = getAllKnownHunterProfiles();
  devLbCandidates = Array.from(known.values());

  const cfg = state.globalLeaderboardConfig || { mode: 'all', selectedIds: [] };
  if (cfg.mode === 'selected' && Array.isArray(cfg.selectedIds) && cfg.selectedIds.length > 0) {
    devLbSelectedIds = new Set(cfg.selectedIds.map(id => String(id).toUpperCase()));
  } else {
    devLbSelectedIds = new Set(devLbCandidates.map(u => u.id.toUpperCase()));
  }

  const titleEl = document.getElementById('dev-lb-title-input');
  const sortEl = document.getElementById('dev-lb-sort-select');
  if (titleEl && cfg.title) titleEl.value = cfg.title;
  if (sortEl && cfg.sortBy) sortEl.value = cfg.sortBy;

  renderDevLeaderboardCandidates();
}

function renderDevLeaderboardCandidates() {
  const container = document.getElementById('dev-lb-users-container');
  const summaryEl = document.getElementById('dev-lb-selection-summary');
  if (!container) return;

  const query = (document.getElementById('dev-lb-search')?.value || '').trim().toUpperCase();
  const filtered = devLbCandidates.filter(u => {
    if (!query) return true;
    return (u.name || '').toUpperCase().includes(query) ||
      (u.id || '').toUpperCase().includes(query) ||
      (u.handle || '').toUpperCase().includes(query);
  });

  if (summaryEl) {
    const allSelected = devLbCandidates.length > 0 && devLbSelectedIds.size >= devLbCandidates.length;
    summaryEl.innerText = allSelected
      ? `Mode: Everyone (${devLbCandidates.length} users selected)`
      : `Mode: Selected Users (${devLbSelectedIds.size} of ${devLbCandidates.length} selected)`;
  }

  container.innerHTML = '';
  if (filtered.length === 0) {
    container.innerHTML = `<p class="empty-hint-text">No matching users found.</p>`;
    return;
  }

  filtered.forEach(u => {
    const key = u.id.toUpperCase();
    const isSel = devLbSelectedIds.has(key);
    const metrics = computeFairLeaderboardMetrics(u);
    const card = document.createElement('div');
    card.className = `dev-lb-user-card ${isSel ? 'selected' : ''}`;
    card.onclick = () => toggleDevLbCandidate(key);
    card.innerHTML = `
      <input type="checkbox" ${isSel ? 'checked' : ''} onclick="event.stopPropagation(); toggleDevLbCandidate('${escapeHTML(key)}')" />
      ${renderAvatarBadgeHTML(u.avatar, u.name, 30)}
      <div style="flex:1; min-width:0;">
        <div style="font-size:0.8rem; font-weight:700; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(u.name)}</div>
        <div style="font-family:var(--font-mono); font-size:0.68rem; color:var(--text-dim); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${u.handle ? '@' + escapeHTML(u.handle) + ' · ' : ''}${escapeHTML(u.id)}</div>
        <div style="font-size:0.68rem; color:var(--emerald);">⏱️ ${metrics.verifiedHours.toFixed(1)}h · LVL ${metrics.lvl} (${metrics.rawXP} XP)</div>
      </div>
    `;
    container.appendChild(card);
  });
}

function toggleDevLbCandidate(upperKey) {
  if (devLbSelectedIds.has(upperKey)) devLbSelectedIds.delete(upperKey);
  else devLbSelectedIds.add(upperKey);
  renderDevLeaderboardCandidates();
}

function toggleSelectAllDevLeaderboard(selectAll) {
  if (selectAll) {
    devLbSelectedIds = new Set(devLbCandidates.map(u => u.id.toUpperCase()));
  } else {
    devLbSelectedIds = new Set();
  }
  renderDevLeaderboardCandidates();
}

async function publishDevGlobalLeaderboard() {
  const title = (document.getElementById('dev-lb-title-input')?.value || '').trim() || '🌍 Global Community Leaderboard';
  const sortBy = document.getElementById('dev-lb-sort-select')?.value || 'fair';
  const allSelected = devLbCandidates.length > 0 && devLbSelectedIds.size >= devLbCandidates.length;

  if (!allSelected && devLbSelectedIds.size === 0) {
    return alert("Please select at least one user or click 'Select Everyone'!");
  }

  const config = {
    mode: allSelected ? 'all' : 'selected',
    selectedIds: allSelected ? [] : Array.from(devLbSelectedIds),
    sortBy,
    title,
    publishedBy: state.userName || 'Atharva Mare',
    updatedAt: Date.now()
  };

  state.globalLeaderboardConfig = config;
  localStorage.setItem('arise_global_lb_config', JSON.stringify(config));

  if (typeof AriseCloud !== 'undefined') {
    await AriseCloud.saveGlobalLeaderboardConfig(config);
  }
  AriseNetwork.broadcast('GLOBAL_LEADERBOARD_UPDATE', config);
  renderLeaderboardUI();
  SoundEngine.playFanfare();
  launchSparks();
  showToast(`🌍 Published "${title}" globally (${config.mode === 'all' ? 'All Users' : config.selectedIds.length + ' Selected'})!`, "🌍", 6000);
}

function triggerDevGlobalSiren() {
  if (!confirm("Trigger an immediate 20-second Focus Siren & Sprint Order on ALL connected devices worldwide?")) return;
  SoundEngine.init();
  AriseNetwork.broadcast('DEV_SIREN', {
    timestamp: Date.now(),
    initiator: state.userName || 'Atharva Mare'
  });
  closeModal('modal-dev-console');
  triggerSirenAndQuest();
  showToast("⚠️ GLOBAL 20-SECOND FOCUS SPRINT SIREN TRIGGERED ACROSS ALL DEVICES!", "👑", 8000);
}

function toggleSidebarCollapse() {
  const sidebar = document.getElementById('app-sidebar');
  if (!sidebar) return;
  sidebar.classList.toggle('collapsed');
  const icon = document.getElementById('collapse-icon');
  if (icon) {
    icon.innerText = sidebar.classList.contains('collapsed') ? '▶' : '◀';
  }
}

function toggleSidebarMobile() {
  const sidebar = document.getElementById('app-sidebar');
  if (sidebar) sidebar.classList.toggle('mobile-open');
}

function closeSidebarMobile() {
  const sidebar = document.getElementById('app-sidebar');
  if (sidebar && sidebar.classList.contains('mobile-open')) {
    sidebar.classList.remove('mobile-open');
  }
}

// --------------------------------------------------------------------------
// 10. DUAL THEME ENGINE (Executive vs Arcade)
// --------------------------------------------------------------------------
function toggleThemeMode() {
  state.theme = state.theme === 'executive' ? 'arcade' : 'executive';
  localStorage.setItem('arise_theme', state.theme);
  applyThemeUI();
  renderFullWeekSchedule();
  renderTodayView();
  updateGameState();
  renderRadarChart();
  renderSRQueue();
  renderMockHistory();
}

function applyThemeUI() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const isExec = state.theme === 'executive';

  const themeBtn = document.getElementById('sidebar-theme-btn');
  if (themeBtn) {
    themeBtn.innerHTML = `<span>${isExec ? '👔' : '👾'}</span> <span class="action-text">${isExec ? 'Style: Executive' : 'Style: Arcade'}</span>`;
  }

  const brandTitle = document.getElementById('sidebar-brand-title');
  if (brandTitle) brandTitle.innerText = isExec ? "ARISE OS" : "ARISE ⚔️";
  const brandSub = document.getElementById('sidebar-brand-tagline');
  if (brandSub) brandSub.innerText = isExec ? "Academic & Performance OS" : "You Are The Monarch";

  const hunterTitle = document.getElementById('hunter-name-display');
  if (hunterTitle) hunterTitle.innerText = isExec ? "DAILY PERFORMANCE OVERVIEW" : "LIFETIME SOVEREIGN PROTOCOL";
  
  const xpHeading = document.getElementById('label-xp-heading');
  if (xpHeading) xpHeading.innerText = isExec ? "WEEKLY GOAL PROGRESS" : "PROGRESSION XP";
  
  const manaHeading = document.getElementById('label-mana-heading');
  if (manaHeading) manaHeading.innerText = isExec ? "DAILY ENERGY LEVEL" : "MANA (MP) / STAMINA";
  
  const bossHeading = document.getElementById('label-boss-heading');
  if (bossHeading) bossHeading.innerText = isExec ? "WEEKLY COMPLETION BAR" : "TITAN HEALTH GAUGE";

  const statStreak = document.getElementById('lbl-stat-streak');
  if (statStreak) statStreak.innerText = isExec ? "Active Streak" : "Streak";
  const statDone = document.getElementById('lbl-stat-done');
  if (statDone) statDone.innerText = isExec ? "Tasks Completed" : "Smashed";
  const statXP = document.getElementById('lbl-stat-xp');
  if (statXP) statXP.innerText = isExec ? "Performance Score" : "Total XP";
  const bossObj = document.getElementById('lbl-boss-objective');
  if (bossObj) bossObj.innerText = isExec ? "Weekly Milestone" : "Cycle Objective";

  const shadowTitle = document.getElementById('shadows-header-title');
  if (shadowTitle) shadowTitle.innerText = isExec ? "🏆 RECORD NEW MILESTONE" : "⚔️ EXTRACT SHADOW LEGIONNAIRE (ARISE)";
  const shadowDesc = document.getElementById('shadows-desc-text');
  if (shadowDesc) shadowDesc.innerText = isExec 
    ? "Conquered a tough exam, finished a product sprint, or broke a personal benchmark? Record it in your permanent vault." 
    : "Conquered a chapter or milestone? Enter it and Invoke ARISE to summon your soldier & build your army!";
  const btnArise = document.getElementById('btn-arise-action');
  if (btnArise) btnArise.innerText = isExec ? "⭐ SAVE MILESTONE" : "⚔️ ARISE";

  renderAvatars();
}

// --------------------------------------------------------------------------
// 11. TIMELINE, MIDNIGHT NORMALIZATION & AUTOMATED MONDAY ARCHIVING
// --------------------------------------------------------------------------
function getISOWeekString(d = new Date()) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((date - yearStart) / 86400000) + 1) / 7);
  return `${date.getUTCFullYear()}-W${weekNo.toString().padStart(2, '0')}`;
}

function calculateTimeline() {
  let stored = localStorage.getItem('arise_start_date');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!stored) {
    stored = today.toISOString();
    localStorage.setItem('arise_start_date', stored);
  }

  const startDate = new Date(stored);
  startDate.setHours(0, 0, 0, 0);

  const diffMs = today.getTime() - startDate.getTime();
  const diffDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

  state.day = diffDays + 1; // Exactly Day 1 on registration day
  state.floor = Math.floor(diffDays / 7) + 1;

  // Monday Rollover
  const currentWeekId = getISOWeekString();
  if (!state.lastWeekId) {
    state.lastWeekId = currentWeekId;
    localStorage.setItem('arise_last_week_id', currentWeekId);
  } else if (state.lastWeekId !== currentWeekId) {
    archiveCompletedWeek(state.lastWeekId);
    state.lastWeekId = currentWeekId;
    localStorage.setItem('arise_last_week_id', currentWeekId);
    state.guardedToday = false;
    localStorage.removeItem('arise_guarded_today');
  }

  populateArchiveDropdown();
  checkUndoResetAvailability();
  checkAutoFeedbackPrompt();
  updateTargetExamUI();
}

function archiveCompletedWeek(weekLabel) {
  let done = 0;
  let activeXP = 0;

  Object.keys(state.schedule).forEach(d => {
    state.schedule[d].forEach(t => {
      if (localStorage.getItem(t.id) === 'true') {
        done++;
        const isUserCustom = t.isCustom === true || String(t.id || '').startsWith('task-');
        const taskXP = isUserCustom ? Math.min(100, Math.max(10, Number(t.xp) || 50)) : (Number(t.xp) || 50);
        activeXP += taskXP;
      }
    });
  });

  state.habits.forEach(h => {
    for (let i = 1; i <= 7; i++) {
      if (localStorage.getItem(`${h.id}-${i}`) === 'true') done++;
    }
  });

  let totalGoals = 0;
  Object.keys(state.schedule).forEach(d => totalGoals += state.schedule[d].length);
  totalGoals += (state.habits.length * 7);
  const pct = totalGoals > 0 ? Math.round((done / totalGoals) * 100) : 0;

  state.archives.unshift({
    week: weekLabel,
    date: new Date().toLocaleDateString(),
    completionPct: pct,
    tasksDone: done,
    bossCleared: pct >= 80,
    earnedXP: activeXP,
    scheduleSnapshot: JSON.parse(JSON.stringify(state.schedule)),
    habitsSnapshot: JSON.parse(JSON.stringify(state.habits))
  });
  localStorage.setItem('arise_archives', JSON.stringify(state.archives));

  // Reset Weekly checkboxes
  Object.keys(state.schedule).forEach(d => {
    state.schedule[d].forEach(t => localStorage.removeItem(t.id));
  });
  state.habits.forEach(h => {
    for (let i = 1; i <= 7; i++) localStorage.removeItem(`${h.id}-${i}`);
  });

  state.shields = Math.min(3, state.shields + 1);
  localStorage.setItem('arise_shields', state.shields);

  renderArchives();
}

function forceManualArchive() {
  if (confirm("Archive current week's metrics and reset weekly checkboxes fresh for a new cycle?")) {
    archiveCompletedWeek(`Manual Archive (${new Date().toLocaleDateString()})`);
    renderFullWeekSchedule();
    renderTodayView();
    renderEditableMatrix();
    updateGameState();
    renderRadarChart();
    alert("Cycle successfully archived! Your schedule is primed for a fresh week.");
  }
}

// --------------------------------------------------------------------------
// 12. LIVE TARGET EXAM ENGINE
// --------------------------------------------------------------------------
function updateTargetExamUI() {
  const targetDate = new Date(state.targetExam.date);
  targetDate.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  const pillExam = document.getElementById('top-exam-name');
  const pillCount = document.getElementById('top-exam-countdown');
  if (pillExam) pillExam.innerText = (state.targetExam.name || 'Target Exam').split('/')[0].trim();
  if (pillCount) pillCount.innerText = `${diffDays}d Left`;

  const badge = document.getElementById('badge-exam-days');
  if (badge) badge.innerText = `${diffDays}d`;

  const bannerTitle = document.getElementById('banner-exam-title');
  const bannerQuote = document.getElementById('banner-exam-quote');
  const bannerDays = document.getElementById('banner-countdown-days');
  if (bannerTitle) bannerTitle.innerText = state.targetExam.name || 'Target Examination';
  if (bannerQuote) bannerQuote.innerText = `"${state.targetExam.quote || 'Consistent daily execution transforms pressure into triumph.'}"`;
  if (bannerDays) bannerDays.innerText = diffDays.toString().padStart(3, '0');
}

function openTargetExamModal() {
  document.getElementById('target-exam-name-input').value = state.targetExam.name;
  document.getElementById('target-exam-date-input').value = state.targetExam.date;
  document.getElementById('target-exam-quote-input').value = state.targetExam.quote;
  openModal('modal-target-exam');
}

function saveTargetExamSettings() {
  const name = document.getElementById('target-exam-name-input').value.trim();
  const date = document.getElementById('target-exam-date-input').value;
  const quote = document.getElementById('target-exam-quote-input').value.trim();

  if (!name || !date) return alert("Please specify the exam name and target date!");

  state.targetExam = {
    name,
    date,
    quote: quote || "Consistent daily execution transforms pressure into triumph."
  };
  localStorage.setItem('arise_target_exam', JSON.stringify(state.targetExam));
  updateTargetExamUI();
  closeModal('modal-target-exam');
  SoundEngine.playCheck();
}

// --------------------------------------------------------------------------
// 13. SPACED REPETITION (1-3-7-30 PROTOCOL) STATION
// --------------------------------------------------------------------------
const SR_INTERVALS = [1, 3, 7, 30];

function renderSRQueue() {
  const container = document.getElementById('sr-topics-container');
  if (!container) return;
  container.innerHTML = '';

  const todayStr = new Date().toISOString().split('T')[0];
  let dueCount = 0;
  let activeCount = 0;
  let masteredCount = 0;

  if (state.srTopics.length === 0) {
    container.innerHTML = `<p class="empty-hint-text">No topics in review queue yet. Click "+ Queue Topic" above to add your study chapters.</p>`;
  } else {
    state.srTopics.forEach((t, idx) => {
      const isDue = t.nextReviewDate <= todayStr && t.stage <= 4;
      if (isDue) dueCount++;
      if (t.stage > 4) masteredCount++; else activeCount++;

      const card = document.createElement('div');
      card.className = `sr-topic-card ${isDue ? 'due-today' : ''}`;

      let stagesHTML = '';
      for (let s = 1; s <= 4; s++) {
        let cls = 'sr-stage-chip';
        if (s < t.stage) cls += ' cleared';
        else if (s === t.stage) cls += ' current';
        stagesHTML += `<span class="${cls}">R${s} (${SR_INTERVALS[s - 1]}d)</span>`;
      }

      card.innerHTML = `
        <div class="sr-card-top">
          <span class="tag-badge tag-int">${t.subject}</span>
          <span style="font-size:0.75rem; font-weight:700; color:${isDue ? 'var(--crimson)' : 'var(--text-dim)'};">
            ${t.stage > 4 ? '⭐ MASTERED' : (isDue ? '⚠️ DUE TODAY' : `Next: ${t.nextReviewDate}`)}
          </span>
        </div>
        <strong style="font-size:0.92rem; color:var(--text-main);">${t.title}</strong>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px;">
          <div class="sr-stages-row">${stagesHTML}</div>
          <div style="display:flex; gap:6px;">
            ${t.stage <= 4 ? `<button class="btn btn-primary btn-sm" onclick="advanceSRStage(${idx})">✓ Mark Reviewed</button>` : ''}
            <button class="btn-del-task" onclick="deleteSRTopic(${idx})">✕</button>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  }

  const dueEl = document.getElementById('sr-due-today-count');
  const actEl = document.getElementById('sr-active-count');
  const mastEl = document.getElementById('sr-mastered-count');
  if (dueEl) dueEl.innerText = dueCount;
  if (actEl) actEl.innerText = activeCount;
  if (mastEl) mastEl.innerText = masteredCount;
}

function openAddTopicModal() {
  openModal('modal-add-sr');
}

function submitNewSRTopic() {
  const title = document.getElementById('sr-topic-title').value.trim();
  const subject = document.getElementById('sr-topic-subject').value;
  if (!title) return alert("Enter the topic or chapter name!");

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  state.srTopics.unshift({
    id: 'sr-' + Date.now(),
    title,
    subject,
    addedDate: new Date().toISOString(),
    stage: 1,
    nextReviewDate: tomorrow
  });

  localStorage.setItem('arise_sr_topics', JSON.stringify(state.srTopics));
  document.getElementById('sr-topic-title').value = '';
  closeModal('modal-add-sr');
  renderSRQueue();
  SoundEngine.playCheck();
}

function advanceSRStage(idx) {
  const t = state.srTopics[idx];
  if (!t) return;

  t.stage++;
  if (t.stage <= 4) {
    const nextDays = SR_INTERVALS[t.stage - 1];
    t.nextReviewDate = new Date(Date.now() + nextDays * 86400000).toISOString().split('T')[0];
    SoundEngine.playCheck();
  } else {
    SoundEngine.playFanfare();
    launchSparks();
    state.lifetimeXP += 100;
    localStorage.setItem('arise_lifetime_xp', state.lifetimeXP);
    updateGameState();
    showToast(`🎉 Mastered Topic: ${t.title}! +100 Points Awarded.`, "🧠", 6000);
  }

  localStorage.setItem('arise_sr_topics', JSON.stringify(state.srTopics));
  renderSRQueue();
}

function deleteSRTopic(idx) {
  if (confirm(`Remove "${state.srTopics[idx].title}" from Spaced Repetition queue?`)) {
    state.srTopics.splice(idx, 1);
    localStorage.setItem('arise_sr_topics', JSON.stringify(state.srTopics));
    renderSRQueue();
    SoundEngine.playHit();
  }
}

// --------------------------------------------------------------------------
// 14. MOCK TEST BENCHMARK TRACKER
// --------------------------------------------------------------------------
function renderMockHistory() {
  const container = document.getElementById('mock-history-container');
  if (!container) return;
  container.innerHTML = '';

  let totalTests = state.mockScores.length;
  let sumPct = 0;
  let topPct = 0;

  if (state.mockScores.length === 0) {
    container.innerHTML = `<p class="empty-hint-text">No mock exams logged yet. Click "+ Log Test" above to record your test benchmarks.</p>`;
  } else {
    state.mockScores.forEach((m, idx) => {
      sumPct += m.pct;
      if (m.pct > topPct) topPct = m.pct;

      const card = document.createElement('div');
      card.className = 'mock-history-card';
      card.innerHTML = `
        <div>
          <strong style="color:var(--text-main); font-size:0.92rem;">${m.examName}</strong>
          <div style="font-size:0.75rem; color:var(--text-dim); margin-top:2px;">
            Scored ${m.scoreObtained} / ${m.totalScore} (${m.pct}%) · ${m.date}
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="mock-grade-badge grade-${m.grade.toLowerCase()}">${m.grade}-Rank</span>
          <button class="btn-del-task" onclick="deleteMockScore(${idx})">✕</button>
        </div>
      `;
      container.appendChild(card);
    });
  }

  const avgPct = totalTests > 0 ? Math.round(sumPct / totalTests) : 0;
  const totEl = document.getElementById('mock-total-tests');
  const avgEl = document.getElementById('mock-avg-pct');
  const topEl = document.getElementById('mock-top-grade');
  if (totEl) totEl.innerText = totalTests;
  if (avgEl) avgEl.innerText = `${avgPct}%`;
  if (topEl) topEl.innerText = topPct > 0 ? `${topPct}% (S)` : 'N/A';
}

function openLogMockModal() {
  openModal('modal-log-mock');
}

function submitMockTestScore() {
  const examName = document.getElementById('mock-exam-name').value.trim();
  const obtained = parseFloat(document.getElementById('mock-score-obtained').value);
  const total = parseFloat(document.getElementById('mock-score-total').value);

  if (!examName || isNaN(obtained) || isNaN(total) || total <= 0) {
    return alert("Please enter valid mock test details and score figures!");
  }

  const pct = Math.round((obtained / total) * 100);
  let grade = "C";
  if (pct >= 80) grade = "S";
  else if (pct >= 70) grade = "A";
  else if (pct >= 60) grade = "B";

  const entry = {
    id: 'mock-' + Date.now(),
    examName,
    scoreObtained: obtained,
    totalScore: total,
    pct,
    grade,
    date: new Date().toLocaleDateString()
  };

  state.mockScores.unshift(entry);
  localStorage.setItem('arise_mock_scores', JSON.stringify(state.mockScores));

  closeModal('modal-log-mock');
  renderMockHistory();

  // Celebrate S-Rank (>=80%)
  if (pct >= 80) {
    SoundEngine.playFanfare();
    launchSparks();
    const milestone = {
      id: 'shadow-' + Date.now(),
      role: 'ACADEMIC • S-Rank Exam Benchmark',
      rank: 'Elite Academic Victory',
      chapter: `Scored ${pct}% (${obtained}/${total}) in ${examName}`,
      date: new Date().toLocaleDateString()
    };
    state.shadowArmy.unshift(milestone);
    localStorage.setItem('arise_shadow_army', JSON.stringify(state.shadowArmy));
    renderShadowArmy();
    showToast(`👑 TRIUMPH! Scored ${pct}% in ${examName}. S-Rank banked to your Milestone Vault!`, "🏆", 7000);
  } else {
    SoundEngine.playCheck();
  }
}

function deleteMockScore(idx) {
  if (confirm("Delete this test score entry?")) {
    state.mockScores.splice(idx, 1);
    localStorage.setItem('arise_mock_scores', JSON.stringify(state.mockScores));
    renderMockHistory();
    SoundEngine.playHit();
  }
}

// --------------------------------------------------------------------------
// 15. 7-AXIS COMPETENCY RADAR & ATTRIBUTES
// --------------------------------------------------------------------------
function calculateHabitCompletionRate() {
  let habitsDone = 0;
  state.habits.forEach(h => {
    for (let d = 1; d <= 7; d++) {
      if (localStorage.getItem(`${h.id}-${d}`) === 'true') habitsDone++;
    }
  });
  const totalHabits = state.habits.length * 7;
  return totalHabits > 0 ? Math.round((habitsDone / totalHabits) * 100) : 0;
}

function getRadarMetrics() {
  let str = 0, int = 0, agi = 0, vit = 0, per = 0;

  Object.keys(state.schedule).forEach(d => {
    state.schedule[d].forEach(t => {
      if (localStorage.getItem(t.id) === 'true') {
        const tag = (t.tag || 'STR').toUpperCase();
        if (tag === 'STR' || tag === 'FITNESS') str++;
        if (tag === 'INT' || tag === 'STUDY' || tag === 'WORK') int++;
        if (tag === 'AGI' || tag === 'ACTION') agi++;
        if (tag === 'VIT' || tag === 'HEALTH' || tag === 'NUT' || tag === 'BIO') vit++;
        if (tag === 'PER' || tag === 'MIND' || tag === 'REC' || tag === 'STRATEGY') per++;
      }
    });
  });

  const habitPct = calculateHabitCompletionRate();

  let totalTasks = 0, totalDone = 0;
  Object.keys(state.schedule).forEach(d => {
    state.schedule[d].forEach(t => {
      totalTasks++;
      if (localStorage.getItem(t.id) === 'true') totalDone++;
    });
  });
  const syncPct = totalTasks > 0 ? Math.round((totalDone / totalTasks) * 100) : 0;

  const isExec = state.theme === 'executive';

  return [
    { label: isExec ? "Fitness" : "STR", val: Math.min(10, str * 2) },
    { label: isExec ? "Deep Work" : "INT", val: Math.min(10, int * 2) },
    { label: isExec ? "Speed" : "AGI", val: Math.min(10, Math.round(agi * 2.5)) },
    { label: isExec ? "Health" : "VIT", val: Math.min(10, vit * 2) },
    { label: isExec ? "Review" : "PER", val: Math.min(10, Math.round(per * 2.5)) },
    { label: isExec ? "Habits" : "WILL", val: Math.min(10, Math.round(habitPct / 10)), pct: habitPct },
    { label: isExec ? "Progress" : "SYNC", val: Math.min(10, Math.round(syncPct / 10)), pct: syncPct }
  ];
}

function renderRadarChart() {
  const canvas = document.getElementById('radarChartCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const cX = w / 2, cY = h / 2 + 6, radius = Math.min(w, h) * 0.32;
  const isExec = state.theme === 'executive';

  ctx.clearRect(0, 0, w, h);
  const metrics = getRadarMetrics();
  const numAxes = metrics.length;
  const angleStep = (Math.PI * 2) / numAxes;

  // Background Web rings
  for (let lvl = 1; lvl <= 5; lvl++) {
    const r = (radius / 5) * lvl;
    ctx.beginPath();
    for (let i = 0; i < numAxes; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x = cX + Math.cos(angle) * r;
      const y = cY + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = isExec ? "#D1C7BD" : "rgba(56, 189, 248, 0.2)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Radial Spokes and Axis Labels
  ctx.font = isExec ? "700 11px 'Plus Jakarta Sans', sans-serif" : "bold 11px 'Rajdhani', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < numAxes; i++) {
    const angle = i * angleStep - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cX, cY);
    ctx.lineTo(cX + Math.cos(angle) * radius, cY + Math.sin(angle) * radius);
    ctx.strokeStyle = isExec ? "#CBAD8D" : "rgba(168, 85, 247, 0.3)";
    ctx.stroke();

    const labelX = cX + Math.cos(angle) * (radius + 20);
    const labelY = cY + Math.sin(angle) * (radius + 20);
    ctx.fillStyle = isExec ? "#3A2D28" : "#00f0ff";
    ctx.fillText(metrics[i].label, labelX, labelY);
  }

  // Glow-Enhanced Filled Value Polygon
  if (metrics.some(m => m.val > 0)) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < numAxes; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const r = (radius / 10) * metrics[i].val;
      const x = cX + Math.cos(angle) * r;
      const y = cY + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();

    if (isExec) {
      ctx.shadowColor = "rgba(203, 173, 141, 0.85)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "rgba(203, 173, 141, 0.4)";
      ctx.strokeStyle = "#3A2D28";
    } else {
      ctx.shadowColor = "rgba(0, 240, 255, 0.9)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "rgba(0, 240, 255, 0.28)";
      ctx.strokeStyle = "#00f0ff";
    }
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    // Glowing Vertex Nodes
    for (let i = 0; i < numAxes; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const r = (radius / 10) * metrics[i].val;
      const x = cX + Math.cos(angle) * r;
      const y = cY + Math.sin(angle) * r;

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      if (isExec) {
        ctx.shadowColor = "rgba(58, 45, 40, 0.8)";
        ctx.shadowBlur = 8;
        ctx.fillStyle = "#3A2D28";
      } else {
        ctx.shadowColor = "rgba(0, 240, 255, 1)";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#ffffff";
      }
      ctx.fill();
      ctx.restore();
    }
  }

  // Update Progress Bars
  const setBar = (lblId, barId, val, isPct = false) => {
    const lbl = document.getElementById(lblId);
    const bar = document.getElementById(barId);
    if (lbl) lbl.innerText = isPct ? `${val}%` : `${val}/10`;
    if (bar) bar.style.width = isPct ? `${val}%` : `${val * 10}%`;
  };

  setBar('label-str', 'bar-str', metrics[0].val);
  setBar('label-int', 'bar-int', metrics[1].val);
  setBar('label-agi', 'bar-agi', metrics[2].val);
  setBar('label-vit', 'bar-vit', metrics[3].val);
  setBar('label-per', 'bar-per', metrics[4].val);
  setBar('label-will', 'bar-will', metrics[5].pct, true);
  setBar('label-sync', 'bar-sync', metrics[6].pct, true);
}

// --------------------------------------------------------------------------
// 16. HABIT MATRIX
// --------------------------------------------------------------------------
function renderEditableMatrix() {
  const tbody = document.getElementById('matrix-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  state.habits.forEach((habit, idx) => {
    const tr = document.createElement('tr');
    let checksHTML = '';
    for (let day = 1; day <= 7; day++) {
      const key = `${habit.id}-${day}`;
      const isChecked = localStorage.getItem(key) === 'true';
      checksHTML += `<td><input type="checkbox" id="${key}" ${isChecked ? 'checked' : ''} onclick="toggleTask('${key}', event)"></td>`;
    }

    tr.innerHTML = `
      <td>
        <span onclick="editHabitTitle(${idx})" style="cursor:pointer;" title="Click to rename habit">
          <span class="tag-badge tag-${(habit.tag || 'STR').toLowerCase()}">${habit.tag}</span>
          <span>${habit.title}</span> ✏️
        </span>
      </td>
      ${checksHTML}
      <td><button class="btn-del-task" onclick="deleteMatrixHabit(${idx})">✕</button></td>
    `;
    tbody.appendChild(tr);
  });
}

function editHabitTitle(idx) {
  const current = state.habits[idx];
  const newTitle = prompt("Edit Habit Name:", current.title);
  if (newTitle && newTitle.trim()) {
    const newTag = prompt("Edit Category Tag (STR, INT, AGI, VIT, PER, REC):", current.tag) || current.tag;
    state.habits[idx].title = newTitle.trim();
    state.habits[idx].tag = newTag.trim().toUpperCase().substring(0, 4);
    localStorage.setItem('arise_habits', JSON.stringify(state.habits));
    renderEditableMatrix();
    updateGameState();
    renderRadarChart();
  }
}

function addNewMatrixHabit() {
  const title = prompt("Enter New Daily Habit Standard:");
  if (!title || !title.trim()) return;
  const tag = (prompt("Enter Category Tag (STR, INT, AGI, VIT, PER):", "INT") || "INT").trim().toUpperCase().substring(0, 4);
  state.habits.push({ id: 'h' + Date.now(), tag, title: title.trim() });
  localStorage.setItem('arise_habits', JSON.stringify(state.habits));
  renderEditableMatrix();
  updateGameState();
  renderRadarChart();
}

function deleteMatrixHabit(idx) {
  if (confirm(`Delete "${state.habits[idx].title}"?`)) {
    const id = state.habits[idx].id;
    for (let d = 1; d <= 7; d++) localStorage.removeItem(`${id}-${d}`);
    state.habits.splice(idx, 1);
    localStorage.setItem('arise_habits', JSON.stringify(state.habits));
    renderEditableMatrix();
    updateGameState();
    renderRadarChart();
  }
}

function resetMatrixToDefault() {
  if (confirm("Restore default daily habits?")) {
    state.habits = JSON.parse(JSON.stringify(DEFAULT_HABITS));
    localStorage.setItem('arise_habits', JSON.stringify(state.habits));
    renderEditableMatrix();
    updateGameState();
    renderRadarChart();
  }
}

// --------------------------------------------------------------------------
// 17. CAMPAIGN ARC HEATMAP
// --------------------------------------------------------------------------
function changeArcPlan(val) {
  state.arc = val;
  localStorage.setItem('arise_arc', state.arc);
  renderHeatmap();
}

function renderHeatmap() {
  const box = document.getElementById('heatmap-grid-box');
  const banner = document.getElementById('arc-status-text');
  const dayIndicator = document.getElementById('lifetime-day-indicator');
  if (!box) return;
  box.innerHTML = '';

  const arcTitles = {
    '21': '21-Day Habit Lock Arc',
    '30': '30-Day Sprint Arc',
    '60': '60-Day Transformation Arc',
    '90': '90-Day Quarter Arc',
    '122': '122-Day Extended Arc (18 Floors)',
    'infinite': 'Infinite Lifetime Chain'
  };

  const totalCells = state.arc === 'infinite' 
    ? Math.max(120, Math.ceil(state.day / 30) * 30) 
    : parseInt(state.arc);

  banner.innerHTML = `Active Protocol: <strong>${arcTitles[state.arc]}</strong> · Continuous Chain: <strong>Day ${state.day}</strong>`;
  if (dayIndicator) dayIndicator.innerText = `Day ${state.day}`;

  for (let i = 1; i <= totalCells; i++) {
    const cell = document.createElement('div');
    cell.className = 'heat-cell';
    cell.innerText = i;

    if (i === state.day) {
      cell.classList.add('current-active-day', 'heat-mid');
    } else if (i < state.day) {
      cell.classList.add('heat-high');
    } else {
      cell.classList.add('heat-0');
    }
    box.appendChild(cell);
  }
}

// --------------------------------------------------------------------------
// 18. RUNES & ACHIEVEMENTS SKILL TREE
// --------------------------------------------------------------------------
function renderRunesSkillTree() {
  const container = document.getElementById('runes-container');
  if (!container) return;
  container.innerHTML = '';

  const totalXP = state.lifetimeXP;
  const level = Math.floor(totalXP / XP_PER_LVL) + 1;
  const streak = state.day;

  RUNES_DATA.forEach(r => {
    const isUnlocked = level >= r.reqLevel && streak >= r.reqStreak;
    const card = document.createElement('div');
    card.className = `rune-card ${isUnlocked ? 'unlocked' : 'locked'}`;
    card.innerHTML = `
      <div class="rune-header">
        <span style="font-size:1.6rem;">${r.icon}</span>
        <span class="tag-badge ${isUnlocked ? 'tag-vit' : 'tag-per'}">${isUnlocked ? 'ACTIVE' : 'LOCKED'}</span>
      </div>
      <div class="rune-title">${r.name}</div>
      <div class="rune-desc">${r.desc}</div>
      <div style="margin-top:auto; font-size:0.72rem; color:${isUnlocked ? 'var(--emerald)' : 'var(--text-dim)'}; font-weight:700;">
        ${isUnlocked ? '✓ Milestone Achieved' : `Requires Level ${r.reqLevel} & ${r.reqStreak}-Day Streak`}
      </div>
    `;
    container.appendChild(card);
  });
}

// --------------------------------------------------------------------------
// 19. MILESTONE VAULT (Breakthroughs & Shadow Army)
// --------------------------------------------------------------------------
function extractNewShadow() {
  const role = document.getElementById('shadow-role-select').value;
  const chapter = document.getElementById('shadow-chapter-input').value.trim();
  if (!chapter) return alert("Enter the milestone or target you accomplished!");

  const isExec = state.theme === 'executive';
  const milestone = {
    id: 'shadow-' + Date.now(),
    role: role.split('•')[0].trim(),
    rank: role.split('•')[1] ? role.split('•')[1].trim() : (isExec ? 'Executive Milestone' : 'Elite Shadow'),
    chapter,
    date: new Date().toLocaleDateString()
  };

  state.shadowArmy.unshift(milestone);
  localStorage.setItem('arise_shadow_army', JSON.stringify(state.shadowArmy));
  document.getElementById('shadow-chapter-input').value = '';

  SoundEngine.playArise();
  launchSparks();
  renderShadowArmy();
  showToast(isExec ? `⭐ Milestone banked to your permanent vault!` : `👤 ARISE! Extracted into your Shadow Legion!`, "⭐");
}

function renderShadowArmy() {
  const container = document.getElementById('shadow-army-container');
  if (!container) return;
  container.innerHTML = '';

  if (state.shadowArmy.length === 0) {
    container.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:24px; color:var(--text-muted); font-size:0.86rem;">No milestones claimed yet. Celebrate an achievement above!</div>`;
    return;
  }

  state.shadowArmy.forEach(s => {
    const card = document.createElement('div');
    card.className = 'shadow-card';
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="tag-badge tag-int">${s.rank}</span>
        <span style="color:var(--text-dim); font-weight:700; font-size:0.75rem;">${s.date}</span>
      </div>
      <div class="shadow-title">${s.role}</div>
      <p style="font-size:0.84rem; color:var(--text-main); font-weight:600;">✓ ${s.chapter}</p>
    `;
    container.appendChild(card);
  });
}

// --------------------------------------------------------------------------
// 20. TASK ACTIONS & STATE ENGINE
// --------------------------------------------------------------------------
function toggleTask(id, event) {
  if (event) event.stopPropagation();
  const next = localStorage.getItem(id) !== 'true';
  localStorage.setItem(id, next ? 'true' : 'false');
  document.querySelectorAll(`input[id="${id}"]`).forEach(cb => cb.checked = next);

  if (next) {
    SoundEngine.playHit();
    launchSparks();
    drainMana(5);

    const bossDeck = document.getElementById('boss-deck-container');
    if (bossDeck) {
      bossDeck.style.transform = 'scale(0.98)';
      setTimeout(() => bossDeck.style.transform = 'scale(1)', 150);
    }
  }

  updateGameState();
  renderRadarChart();
  renderHeatmap();
  renderRunesSkillTree();
}

function clampCustomXPInput(el) {
  if (!el) return 50;
  let val = parseInt(el.value, 10);
  if (isNaN(val)) val = 50;
  if (val > 100) {
    val = 100;
    el.value = 100;
    showToast("⚖️ Custom tasks are capped at 100 XP max for fair progression.", "⚖️", 3500);
  } else if (val < 10) {
    val = 10;
    el.value = 10;
  }
  return val;
}

function addCustomBounty() {
  const day = document.getElementById('bounty-day-select').value;
  const tag = document.getElementById('bounty-tag-select').value;
  const time = document.getElementById('bounty-time-input').value.trim() || 'FLEX';
  const text = document.getElementById('bounty-task-input').value.trim();
  const xpInputEl = document.getElementById('bounty-xp-input');
  const rawXp = parseInt(xpInputEl ? xpInputEl.value : '50', 10) || 50;
  const xp = Math.min(100, Math.max(10, rawXp));

  if (rawXp > 100) {
    if (xpInputEl) xpInputEl.value = 100;
    showToast("⚖️ Custom task XP capped at 100 XP.", "⚖️", 3000);
  }

  if (!text) return alert("Enter task description or study chapter!");

  const id = 'task-' + Date.now();
  if (!state.schedule[day]) state.schedule[day] = [];
  state.schedule[day].push({ id, time, tag, text, xp, isCustom: true });
  localStorage.setItem('arise_schedule', JSON.stringify(state.schedule));

  document.getElementById('bounty-task-input').value = '';
  renderFullWeekSchedule();
  renderTodayView();
  updateGameState();
  renderRadarChart();
}

function deleteTaskItem(dayKey, taskId, event) {
  if (event) event.stopPropagation();
  state.schedule[dayKey] = state.schedule[dayKey].filter(t => t.id !== taskId);
  localStorage.setItem('arise_schedule', JSON.stringify(state.schedule));
  localStorage.removeItem(taskId);

  renderFullWeekSchedule();
  renderTodayView();
  updateGameState();
  renderRadarChart();
}

function updateGameState() {
  let done = 0;
  let activeXP = 0;

  Object.keys(state.schedule).forEach(d => {
    state.schedule[d].forEach(t => {
      if (localStorage.getItem(t.id) === 'true') {
        done++;
        const isUserCustom = t.isCustom === true || String(t.id || '').startsWith('task-');
        const taskXP = isUserCustom ? Math.min(100, Math.max(10, Number(t.xp) || 50)) : (Number(t.xp) || 50);
        activeXP += taskXP;
      }
    });
  });

  state.habits.forEach(h => {
    for (let i = 1; i <= 7; i++) {
      if (localStorage.getItem(`${h.id}-${i}`) === 'true') done++;
    }
  });

  let totalGoals = 0;
  Object.keys(state.schedule).forEach(d => totalGoals += state.schedule[d].length);
  totalGoals += (state.habits.length * 7);

  const raidActive = state.devRaidEvent && state.devRaidEvent.active && (!state.devRaidEvent.endsAt || Date.now() < state.devRaidEvent.endsAt);
  const xpMultiplier = raidActive ? (state.devRaidEvent.multiplier || 2) : 1;
  const effectiveActiveXP = activeXP * xpMultiplier;

  const pct = totalGoals > 0 ? Math.round((done / totalGoals) * 100) : 0;
  const totalXP = state.lifetimeXP + effectiveActiveXP;
  const level = Math.floor(totalXP / XP_PER_LVL) + 1;
  const currentXP = totalXP % XP_PER_LVL;

  if (level > state.lastLevel) {
    state.lastLevel = level;
    SoundEngine.playFanfare();
    launchSparks();
    showToast(`Level Up! You reached Level ${level}.`, "👑");
  }

  const isExec = state.theme === 'executive';
  const ranksList = isExec ? RANKS_EXECUTIVE : RANKS_ARCADE;
  let rank = ranksList[0];
  ranksList.forEach(r => { if (pct >= r.minPct) rank = r; });

  const rankEl = document.getElementById('rank-title');
  if (rankEl) rankEl.innerText = rank.title;
  const hudFloor = document.getElementById('hud-floor-num');
  if (hudFloor) hudFloor.innerText = state.floor.toString().padStart(2, '0');
  const arcTag = document.getElementById('arc-timeline-tag');
  if (arcTag) arcTag.innerText = `Day ${state.day}`;
  const lvlDisp = document.getElementById('lvl-display');
  if (lvlDisp) lvlDisp.innerText = isExec ? `Level ${level}` : `LVL ${level}`;
  const xpTxt = document.getElementById('xp-text');
  if (xpTxt) xpTxt.innerText = isExec ? `${currentXP} / ${XP_PER_LVL} pts` : `${currentXP} / ${XP_PER_LVL} XP`;
  const xpBar = document.getElementById('xp-bar');
  if (xpBar) xpBar.style.width = (currentXP / XP_PER_LVL * 100) + '%';
  const streakVal = document.getElementById('streak-val');
  if (streakVal) streakVal.innerText = state.day;
  const compVal = document.getElementById('completed-val');
  if (compVal) compVal.innerText = done;
  const lifeVal = document.getElementById('lifetime-val');
  if (lifeVal) lifeVal.innerText = totalXP;

  updateShieldUI();

  // Boss / Obstacle Health
  const bossHP = Math.max(0, 100 - pct);
  const bossBar = document.getElementById('boss-hp-bar');
  if (bossBar) bossBar.style.width = bossHP + '%';
  const bossLabel = document.getElementById('boss-hp-label');
  if (bossLabel) {
    bossLabel.innerText = bossHP === 0 
      ? (isExec ? "COMPLETED (100%)" : "SLAIN (0% HP)") 
      : (isExec ? `${bossHP}% Pending` : `${bossHP}% HP`);
  }

  const bossIdx = (state.floor - 1) % BOSS_ROSTER.length;
  const bossName = document.getElementById('boss-name-label');
  const bossDesc = document.getElementById('boss-desc-label');
  const bossObj = document.getElementById('boss-objective-text');

  if (isExec) {
    if (bossName) bossName.innerText = EXECUTIVE_TARGETS[bossIdx].name;
    if (bossDesc) bossDesc.innerText = EXECUTIVE_TARGETS[bossIdx].desc;
    if (bossObj) bossObj.innerText = "Complete 100% of weekly targets to bank +300 bonus points.";
  } else {
    if (bossName) bossName.innerText = `FLOOR ${state.floor}: ${BOSS_ROSTER[bossIdx].name}`;
    if (bossDesc) bossDesc.innerText = BOSS_ROSTER[bossIdx].desc;
    if (bossObj) bossObj.innerText = "Reduce Titan HP to 0% for +300 XP & Floor Clearance.";
  }

  updateManaBar();
  updateStudyHoursDisplay();
}

function updateManaBar() {
  const bar = document.getElementById('mana-bar');
  const text = document.getElementById('mana-text');
  const isExec = state.theme === 'executive';
  if (bar && text) {
    bar.style.width = state.mana + '%';
    text.innerText = isExec ? `${state.mana}% Energy` : `${state.mana} / 100 MP`;
    text.style.color = state.mana < 25 ? "var(--crimson)" : "var(--mana-blue)";
  }
}

function drainMana(amt) {
  state.mana = Math.max(0, state.mana - amt);
  localStorage.setItem('arise_mana', state.mana);
  updateManaBar();
}

function replenishMana(amt) {
  state.mana = Math.min(100, state.mana + amt);
  localStorage.setItem('arise_mana', state.mana);
  updateManaBar();
  SoundEngine.playFanfare();
}

// --------------------------------------------------------------------------
// 21. FULL WEEK SCHEDULE & TODAY'S TASKS
// --------------------------------------------------------------------------
function renderFullWeekSchedule() {
  const grid = document.getElementById('full-week-days-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const dayNames = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
  const dayIndices = { mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 0 };
  const isExec = state.theme === 'executive';

  Object.keys(dayNames).forEach(dKey => {
    const card = document.createElement('div');
    card.className = 'day-card';
    card.id = `card-day-${dayIndices[dKey]}`;

    let html = '';
    const tasks = state.schedule[dKey] || [];

    if (tasks.length === 0) {
      html = `<div style="color:var(--text-muted); font-size:0.8rem; padding:8px 0;">No targets planned yet. Add one above!</div>`;
    } else {
      tasks.forEach(t => {
        const checked = localStorage.getItem(t.id) === 'true';
        let displayTag = t.tag || 'INT';
        if (isExec) {
          if (displayTag === 'STR') displayTag = 'FITNESS';
          if (displayTag === 'INT') displayTag = 'DEEP WORK';
          if (displayTag === 'AGI') displayTag = 'TASKS';
          if (displayTag === 'VIT') displayTag = 'HEALTH';
          if (displayTag === 'PER') displayTag = 'REVIEW';
          if (displayTag === 'BOSS') displayTag = 'PRIORITY';
        }

        html += `
          <li class="task-item" onclick="toggleTask('${t.id}', event)">
            <input type="checkbox" id="${t.id}" ${checked ? 'checked' : ''}>
            <span class="task-label">
              <span class="tag-badge tag-${(t.tag || 'STR').toLowerCase()}">${displayTag}</span>
              <span class="time-badge">${t.time}</span>
              <span class="task-text">${t.text}</span>
            </span>
            <span class="xp-tag">+${t.xp} ${isExec ? 'pts' : 'XP'}</span>
            <button class="btn-del-task" onclick="deleteTaskItem('${dKey}', '${t.id}', event)">✕</button>
          </li>
        `;
      });
    }

    card.innerHTML = `
      <div class="day-header">
        <span>${dayNames[dKey]}</span>
        <span style="font-size:0.75rem; color:var(--text-dim); font-weight:700;">${tasks.length} Goals</span>
      </div>
      <ul class="task-list">${html}</ul>
    `;
    grid.appendChild(card);
  });
}

function renderTodayView() {
  const today = new Date().getDay();
  const dayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayKey = dayKeys[today];
  const container = document.getElementById('today-container');
  if (!container) return;

  const dayNames = { sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday' };
  const titleEl = document.getElementById('today-header-title');
  const isExec = state.theme === 'executive';
  if (titleEl) titleEl.innerText = `${dayNames[todayKey]}'s Priority Tasks`;

  const tasks = state.schedule[todayKey] || [];
  if (tasks.length === 0) {
    container.innerHTML = `<div class="card" style="padding:16px; text-align:center; color:var(--text-muted); font-size:0.9rem;">No goals scheduled for today. Add one above to start momentum!</div>`;
    return;
  }

  let html = '<ul class="task-list">';
  tasks.forEach(t => {
    const checked = localStorage.getItem(t.id) === 'true';
    let displayTag = t.tag || 'INT';
    if (isExec) {
      if (displayTag === 'STR') displayTag = 'FITNESS';
      if (displayTag === 'INT') displayTag = 'DEEP WORK';
      if (displayTag === 'AGI') displayTag = 'TASKS';
      if (displayTag === 'VIT') displayTag = 'HEALTH';
      if (displayTag === 'PER') displayTag = 'REVIEW';
      if (displayTag === 'BOSS') displayTag = 'PRIORITY';
    }

    html += `
      <li class="task-item" onclick="toggleTask('${t.id}', event)">
        <input type="checkbox" id="${t.id}" ${checked ? 'checked' : ''}>
        <span class="task-label">
          <span class="tag-badge tag-${(t.tag || 'STR').toLowerCase()}">${displayTag}</span>
          <span class="time-badge">${t.time}</span>
          <span class="task-text">${t.text}</span>
        </span>
        <span class="xp-tag">+${t.xp} ${isExec ? 'pts' : 'XP'}</span>
        <button class="btn-del-task" onclick="deleteTaskItem('${todayKey}', '${t.id}', event)">✕</button>
      </li>
    `;
  });
  html += '</ul>';
  container.innerHTML = html;
}

function checkDailyStudyReset() {
  const today = getLocalDateKey();
  const lastDate = localStorage.getItem('arise_study_hours_date');

  if (!state.studyHoursByDay || typeof state.studyHoursByDay !== 'object') {
    state.studyHoursByDay = {};
  }

  if (lastDate !== today) {
    state.studySecondsToday = state.studyHoursByDay[today] || 0;
    localStorage.setItem('arise_study_hours_date', today);
    localStorage.setItem('arise_study_seconds', state.studySecondsToday);

    // Prune entries older than 365 days using local date parsing
    const cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - 365);
    const cutoffMs = cutoff.getTime();
    Object.keys(state.studyHoursByDay).forEach(dateKey => {
      const parsed = new Date(dateKey + 'T00:00:00');
      if (!isNaN(parsed.getTime()) && parsed.getTime() < cutoffMs) {
        delete state.studyHoursByDay[dateKey];
      }
    });
    localStorage.setItem('arise_study_hours_by_day', JSON.stringify(state.studyHoursByDay));
  } else if (state.studySecondsToday > 0 && !state.studyHoursByDay[today]) {
    state.studyHoursByDay[today] = state.studySecondsToday;
    localStorage.setItem('arise_study_hours_by_day', JSON.stringify(state.studyHoursByDay));
  }
}

function renderStudyHoursStats() {
  const todayEl = document.getElementById('perf-study-today');
  const weekEl = document.getElementById('perf-study-week');
  const monthEl = document.getElementById('perf-study-month');
  const goalEl = document.getElementById('perf-study-goal');

  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const todayStart = new Date(todayKey + 'T00:00:00').getTime();

  // Start of current week (Monday) in local time
  const weekStartDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dayOfWeek = weekStartDate.getDay();
  const diffToMon = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  weekStartDate.setDate(weekStartDate.getDate() - diffToMon);
  const weekStart = weekStartDate.getTime();

  // Start of current month in local time
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const map = state.studyHoursByDay || {};
  let todaySecs = map[todayKey] != null ? map[todayKey] : (state.studySecondsToday || 0);
  let weekSecs = 0;
  let monthSecs = 0;

  Object.keys(map).forEach(dKey => {
    const secs = Number(map[dKey]) || 0;
    const dTime = new Date(dKey + 'T00:00:00').getTime();
    if (isNaN(dTime)) return;
    if (dTime === todayStart) todaySecs = Math.max(todaySecs, secs);
    if (dTime >= weekStart && dTime <= todayStart) weekSecs += secs;
    if (dTime >= monthStart && dTime <= todayStart) monthSecs += secs;
  });

  if (todayEl) todayEl.innerText = `${(todaySecs / 3600).toFixed(1)}h`;
  if (weekEl) weekEl.innerText = `${(weekSecs / 3600).toFixed(1)}h`;
  if (monthEl) monthEl.innerText = `${(monthSecs / 3600).toFixed(1)}h`;
  if (goalEl) goalEl.innerText = `${(state.studyGoalHours || 6.0).toFixed(1)}h`;
}

// --------------------------------------------------------------------------
// 22. RETROSPECTIVE JOURNAL (Per-Day Persistence)
// --------------------------------------------------------------------------
function loadJournalForDate(dateStr) {
  const targetDate = dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : getLocalDateKey();
  state.currentJournalDate = targetDate;

  const picker = document.getElementById('journal-date-picker');
  const label = document.getElementById('journal-day-label');
  const area = document.getElementById('combat-journal-area');

  if (picker) picker.value = targetDate;

  if (label) {
    const todayStr = getLocalDateKey();
    if (targetDate === todayStr) {
      label.innerText = `Today (${targetDate})`;
    } else {
      const parsed = new Date(targetDate + 'T00:00:00');
      label.innerText = isNaN(parsed.getTime())
        ? targetDate
        : parsed.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    }
  }

  if (area) {
    if (!state.journalByDay || typeof state.journalByDay !== 'object') {
      state.journalByDay = {};
    }
    area.value = state.journalByDay[targetDate] || '';
  }
}

function resetJournalToToday() {
  loadJournalForDate(getLocalDateKey());
}

function insertJournalTemplate(type) {
  const area = document.getElementById('combat-journal-area');
  if (!area) return;

  const templates = {
    targets: `### 🎯 TOP 3 PRIORITIES TODAY:\n1. \n2. \n3. \n\n`,
    wins: `### 🏆 DAILY WINS & BREAKTHROUGHS:\n- Completed: \n- Milestone conquered: \n\n`,
    friction: `### ⚠️ FRICTION, ERRORS & FIXES:\n- Bottleneck encountered: \n- Actionable adjustment for tomorrow: \n\n`,
    review: `### 📜 EVENING STRATEGIC REVIEW:\n1. Did I execute my highest-leverage study goal? \n2. Cognitive Energy rating (1-10): \n3. Key lesson learned today: \n\n`
  };

  const textToInsert = templates[type] || '';
  area.value = textToInsert + area.value;
  saveJournalNotes();
  SoundEngine.playCheck();
}

function saveJournalNotes() {
  const area = document.getElementById('combat-journal-area');
  if (!area) return;
  const dateKey = state.currentJournalDate || getLocalDateKey();
  if (!state.journalByDay || typeof state.journalByDay !== 'object') {
    state.journalByDay = {};
  }
  state.journalByDay[dateKey] = area.value;
  localStorage.setItem('arise_journal_by_day', JSON.stringify(state.journalByDay));
  if (dateKey === getLocalDateKey()) {
    localStorage.setItem('arise_journal', area.value);
  }
}

// --------------------------------------------------------------------------
// 23. 24-HOUR UNDO RESTORE SYSTEM
// --------------------------------------------------------------------------
function saveResetSnapshot() {
  const backup = {
    lifetimeXP: state.lifetimeXP,
    shadowArmy: state.shadowArmy,
    schedule: state.schedule,
    habits: state.habits,
    checks: {}
  };
  document.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    backup.checks[cb.id] = localStorage.getItem(cb.id);
  });
  localStorage.setItem('arise_undo_backup', JSON.stringify(backup));
  localStorage.setItem('arise_undo_timestamp', Date.now().toString());
  checkUndoResetAvailability();
}

function checkUndoResetAvailability() {
  const container = document.getElementById('undo-reset-container');
  if (!container) return;
  const resetTime = parseInt(localStorage.getItem('arise_undo_timestamp'));
  if (!resetTime) { container.innerHTML = ''; return; }

  const elapsed = Date.now() - resetTime;
  const twentyFourHours = 24 * 60 * 60 * 1000;

  if (elapsed < twentyFourHours) {
    const hoursLeft = Math.ceil((twentyFourHours - elapsed) / (1000 * 60 * 60));
    container.innerHTML = `
      <button class="btn-tactical undo-btn" onclick="executeUndoReset()" title="Restore wiped progress (${hoursLeft}h left)">
        ↩️ Undo Reset (${hoursLeft}h)
      </button>
    `;
  } else {
    container.innerHTML = '';
    localStorage.removeItem('arise_undo_backup');
    localStorage.removeItem('arise_undo_timestamp');
  }
}

function executeUndoReset() {
  const raw = localStorage.getItem('arise_undo_backup');
  if (!raw) return alert("No reset backup found within 24 hours.");

  if (confirm("Restore all previously reset data, schedule, and checks?")) {
    const backup = JSON.parse(raw);
    state.lifetimeXP = backup.lifetimeXP || 0;
    state.shadowArmy = backup.shadowArmy || [];
    state.schedule = backup.schedule || PRESETS.productivity;
    state.habits = backup.habits || DEFAULT_HABITS;

    localStorage.setItem('arise_lifetime_xp', state.lifetimeXP);
    localStorage.setItem('arise_shadow_army', JSON.stringify(state.shadowArmy));
    localStorage.setItem('arise_schedule', JSON.stringify(state.schedule));
    localStorage.setItem('arise_habits', JSON.stringify(state.habits));

    if (backup.checks) {
      Object.keys(backup.checks).forEach(id => {
        if (backup.checks[id] === 'true') localStorage.setItem(id, 'true');
      });
    }

    localStorage.removeItem('arise_undo_backup');
    localStorage.removeItem('arise_undo_timestamp');
    SoundEngine.playFanfare();
    alert("✅ Reset successfully reversed!");
    location.reload();
  }
}

function clearAllScheduleTasks() {
  if (confirm("Clear all scheduled goals for the entire week? (Undo available for 24h)")) {
    saveResetSnapshot();
    state.schedule = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
    localStorage.setItem('arise_schedule', JSON.stringify(state.schedule));
    renderFullWeekSchedule();
    renderTodayView();
    updateGameState();
    renderRadarChart();
  }
}

function resetXPBarOnly() {
  if (confirm("Reset current level progress bar to 0?")) {
    saveResetSnapshot();
    state.lifetimeXP = 0;
    localStorage.setItem('arise_lifetime_xp', '0');
    updateGameState();
    renderRadarChart();
  }
}

function resetTodayQuests() {
  const today = new Date().getDay();
  const dayKeys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayKey = dayKeys[today];

  if (confirm("Reset today's tasks?")) {
    saveResetSnapshot();
    if (state.schedule[todayKey]) {
      state.schedule[todayKey].forEach(t => localStorage.setItem(t.id, 'false'));
    }
    renderTodayView();
    renderFullWeekSchedule();
    updateGameState();
    renderRadarChart();
  }
}

// --------------------------------------------------------------------------
// 24. STREAK SHIELD FREEZE ENGINE
// --------------------------------------------------------------------------
function triggerShieldActivation() {
  if (state.guardedToday) {
    alert("🛡️ Your streak is already protected by an active shield today!");
    return;
  }
  if (state.shields <= 0) {
    alert("⚠️ No Streak Shields available. Earn more shields by maintaining consistency over 14-day intervals!");
    return;
  }
  if (confirm("Activate 1 Streak Shield for today? This freezes your streak safely in case of illness, travel, or emergencies.")) {
    state.shields--;
    state.guardedToday = true;
    localStorage.setItem('arise_shields', state.shields);
    localStorage.setItem('arise_guarded_today', 'true');
    updateShieldUI();
    SoundEngine.playFanfare();
    alert("🛡️ STREAK SHIELD ACTIVATED! Your continuous streak is fully guarded for today.");
  }
}

function updateShieldUI() {
  const countEl = document.getElementById('shield-count');
  const ind = document.getElementById('shield-indicator');
  const statusText = document.getElementById('shield-status-text');

  if (countEl) countEl.innerText = state.shields;
  if (ind) {
    if (state.guardedToday) {
      ind.classList.add('guarded');
      if (statusText) statusText.innerText = "(Active Shield Guarded)";
    } else {
      ind.classList.remove('guarded');
      if (statusText) statusText.innerText = "(Click to Guard)";
    }
  }
}

// --------------------------------------------------------------------------
// 25. HIGH-DPI VICTORY CERTIFICATE (Canvas Exporter)
// --------------------------------------------------------------------------
function openShareModal() {
  document.getElementById('modal-share-card').style.display = 'grid';
  drawVictoryCard();
}

function drawVictoryCard() {
  const canvas = document.getElementById('victory-card-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const isExec = state.theme === 'executive';

  const grad = ctx.createLinearGradient(0, 0, w, h);
  if (isExec) {
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.5, '#FBF9F5');
    grad.addColorStop(1, '#F1EDE6');
  } else {
    grad.addColorStop(0, '#090b10');
    grad.addColorStop(0.5, '#120f1e');
    grad.addColorStop(1, '#05070c');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = isExec ? '#CBAD8D' : '#a855f7';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.strokeStyle = isExec ? '#EBE3DB' : 'rgba(0, 240, 255, 0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, w - 48, h - 48);

  const corners = [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = isExec ? '#3A2D28' : '#00f0ff';
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  ctx.save();
  ctx.textAlign = "center";
  if (isExec) {
    ctx.shadowColor = "rgba(203, 173, 141, 0.6)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#3A2D28';
    ctx.font = "bold 26px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("✦ OFFICIAL CERTIFICATE OF MASTERY ✦", w / 2, 70);
  } else {
    ctx.shadowColor = "rgba(168, 85, 247, 0.9)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#00f0ff';
    ctx.font = "bold 28px 'Cinzel', serif";
    ctx.fillText("⚔️ MONARCH VICTORY CERTIFICATE ⚔️", w / 2, 70);
  }
  ctx.restore();

  ctx.fillStyle = isExec ? "#735D52" : "#a855f7";
  ctx.font = "600 12px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("VERIFIED PROOF OF RELENTLESS DISCIPLINE & EXECUTION", w / 2, 95);

  // Stamp Official ARISE Logo Crest
  try {
    if (!window._ariseLogoImg) {
      window._ariseLogoImg = new Image();
      window._ariseLogoImg.src = 'logo.jpg';
      window._ariseLogoImg.onload = () => {
        const modal = document.getElementById('modal-share-card');
        if (modal && modal.style.display === 'grid') drawVictoryCard();
      };
    }
    if (window._ariseLogoImg.complete && window._ariseLogoImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(54, 62, 20, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(window._ariseLogoImg, 34, 42, 40, 40);
      ctx.restore();
    }
  } catch (e) {}

  ctx.save();
  ctx.fillStyle = isExec ? '#EBE3DB' : 'rgba(18, 15, 30, 0.85)';
  ctx.fillRect(45, 120, w - 90, 85);
  ctx.strokeStyle = isExec ? '#CBAD8D' : 'rgba(168, 85, 247, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(45, 120, w - 90, 85);

  const level = Math.floor(state.lifetimeXP / XP_PER_LVL) + 1;
  ctx.fillStyle = isExec ? '#3A2D28' : '#ffffff';
  ctx.font = "bold 22px 'JetBrains Mono', monospace";
  ctx.fillText(`LVL ${level}`, 105, 160);
  ctx.fillText(`Day ${state.day}`, w / 2, 160);
  ctx.fillText(`${state.shields} 🛡️`, w - 105, 160);

  ctx.fillStyle = isExec ? "#735D52" : "#94a3b8";
  ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("PERFORMANCE TIER", 105, 185);
  ctx.fillText("CONSISTENCY CHAIN", w / 2, 185);
  ctx.fillText("REST SHIELDS", w - 105, 185);
  ctx.restore();

  // Glowing Spider Radar
  const metrics = getRadarMetrics();
  const cX = w / 2, cY = 360, r = 110;
  const angleStep = (Math.PI * 2) / metrics.length;

  ctx.save();
  for (let l = 1; l <= 4; l++) {
    const rad = (r / 4) * l;
    ctx.beginPath();
    for (let i = 0; i < metrics.length; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x = cX + Math.cos(angle) * rad;
      const y = cY + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = isExec ? "#D1C7BD" : "rgba(168, 85, 247, 0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.beginPath();
  for (let i = 0; i < metrics.length; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const rad = (r / 10) * metrics[i].val;
    const x = cX + Math.cos(angle) * rad;
    const y = cY + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (isExec) {
    ctx.shadowColor = "rgba(203, 173, 141, 0.9)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "rgba(203, 173, 141, 0.45)";
    ctx.strokeStyle = "#3A2D28";
  } else {
    ctx.shadowColor = "rgba(0, 240, 255, 0.9)";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "rgba(0, 240, 255, 0.35)";
    ctx.strokeStyle = "#00f0ff";
  }
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.font = "bold 13px 'Plus Jakarta Sans', sans-serif";
  ctx.fillStyle = isExec ? "#3A2D28" : "#cbd5e1";
  ctx.textAlign = "center";
  for (let i = 0; i < metrics.length; i++) {
    const angle = i * angleStep - Math.PI / 2;
    const x = cX + Math.cos(angle) * (r + 22);
    const y = cY + Math.sin(angle) * (r + 22);
    ctx.fillText(metrics[i].label, x, y);
  }

  // Milestone Banner
  ctx.save();
  ctx.textAlign = "left";
  ctx.fillStyle = isExec ? '#EBE3DB' : 'rgba(18, 15, 30, 0.85)';
  ctx.fillRect(45, 520, w - 90, 130);
  ctx.strokeStyle = isExec ? '#CBAD8D' : 'rgba(245, 158, 11, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(45, 520, w - 90, 130);

  ctx.fillStyle = isExec ? "#C2410C" : "#f59e0b";
  ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("🏆 LATEST PINNACLE MILESTONE CONQUERED:", 65, 555);

  const topShadow = state.shadowArmy[0] ? `${state.shadowArmy[0].role}: ${state.shadowArmy[0].chapter}` : "Sustaining high-intensity daily consistency & momentum";
  ctx.fillStyle = isExec ? '#3A2D28' : '#ffffff';
  ctx.font = "600 16px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(topShadow.slice(0, 48), 65, 590);

  ctx.fillStyle = isExec ? "#735D52" : "#94a3b8";
  ctx.font = "600 12px 'JetBrains Mono', monospace";
  ctx.fillText(`HUNTER: ${state.hunterId} • CYCLE ${state.floor} • STREAK ${state.day} DAYS`, 65, 625);
  ctx.restore();

  ctx.fillStyle = isExec ? "rgba(58, 45, 40, 0.45)" : "rgba(255, 255, 255, 0.35)";
  ctx.font = "700 11px 'Plus Jakarta Sans', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ARISE OS • CERTIFIED PERFORMANCE OPERATING SYSTEM", w / 2, 720);
}

function downloadVictoryCard() {
  const canvas = document.getElementById('victory-card-canvas');
  const a = document.createElement('a');
  a.download = `ARISE_VICTORY_CERTIFICATE_${state.hunterId}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
}

// --------------------------------------------------------------------------
// 26. 48-HOUR SUDDEN QUESTS & SIREN
// --------------------------------------------------------------------------
function scheduleAutonomousEmergency() {
  let last = parseInt(localStorage.getItem('arise_last_emergency_time'));
  const FORTY_EIGHT_HOURS = 48 * 60 * 60 * 1000;

  if (!last || isNaN(last)) {
    last = Date.now();
    localStorage.setItem('arise_last_emergency_time', last.toString());
  }

  const elapsed = Date.now() - last;
  if (elapsed >= FORTY_EIGHT_HOURS) {
    triggerSirenAndQuest();
  } else {
    setTimeout(triggerSirenAndQuest, FORTY_EIGHT_HOURS - elapsed);
  }
}

let sirenInterval = null;
let emergencyTimerInterval = null;

function triggerSirenAndQuest() {
  localStorage.setItem('arise_last_emergency_time', Date.now().toString());
  const overlay = document.getElementById('siren-alert-overlay');
  const digits = document.getElementById('siren-countdown-digits');
  let countdown = 20;
  digits.innerText = countdown;
  overlay.style.display = 'flex';

  clearInterval(sirenInterval);
  sirenInterval = setInterval(() => {
    SoundEngine.playSirenTick();
    countdown--;
    digits.innerText = countdown;
    if (countdown <= 0) {
      clearInterval(sirenInterval);
      overlay.style.display = 'none';
      launchEmergencyQuest();
    }
  }, 1000);
}

function launchEmergencyQuest() {
  const pool = state.emergencyPool.length > 0 ? state.emergencyPool : DEFAULT_EMERGENCY_MISSIONS;
  const q = pool[Math.floor(Math.random() * pool.length)];
  document.getElementById('emergency-desc').innerText = q;
  document.getElementById('modal-emergency').style.display = 'grid';
  SoundEngine.playFanfare();

  let secs = 30 * 60;
  const display = document.getElementById('emergency-timer');
  clearInterval(emergencyTimerInterval);
  emergencyTimerInterval = setInterval(() => {
    if (secs > 0) {
      secs--;
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      display.innerText = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    } else {
      clearInterval(emergencyTimerInterval);
      closeModal('modal-emergency');
    }
  }, 1000);
}

function completeEmergencyQuest() {
  clearInterval(emergencyTimerInterval);
  state.lifetimeXP += 100;
  localStorage.setItem('arise_lifetime_xp', state.lifetimeXP);
  closeModal('modal-emergency');
  SoundEngine.playFanfare();
  launchSparks();
  updateGameState();
  renderRadarChart();
  alert("🎉 48-HR FOCUS CHALLENGE CLEARED!\n+100 Banked XP Awarded.");
}

function openSuddenQuestManager() {
  renderCustomQuestPool();
  document.getElementById('modal-quest-pool').style.display = 'grid';
}

function renderCustomQuestPool() {
  const list = document.getElementById('custom-quest-list');
  if (!list) return;
  list.innerHTML = '';
  state.emergencyPool.forEach((q, i) => {
    const item = document.createElement('div');
    item.style.cssText = "display:flex; justify-content:space-between; align-items:center; padding:6px 0; border-bottom:1px solid var(--border-subtle); font-size:0.84rem;";
    item.innerHTML = `
      <span>⚡ ${q}</span>
      <button class="btn-del-task" onclick="removeCustomPoolQuest(${i})">✕</button>
    `;
    list.appendChild(item);
  });
}

function addCustomPoolQuest() {
  const input = document.getElementById('new-custom-quest-input');
  const val = input.value.trim();
  if (!val) return;
  state.emergencyPool.push(val);
  localStorage.setItem('arise_emergency_pool', JSON.stringify(state.emergencyPool));
  input.value = '';
  renderCustomQuestPool();
}

function removeCustomPoolQuest(i) {
  state.emergencyPool.splice(i, 1);
  localStorage.setItem('arise_emergency_pool', JSON.stringify(state.emergencyPool));
  renderCustomQuestPool();
}

function resetQuestPoolToDefault() {
  state.emergencyPool = JSON.parse(JSON.stringify(DEFAULT_EMERGENCY_MISSIONS));
  localStorage.setItem('arise_emergency_pool', JSON.stringify(state.emergencyPool));
  renderCustomQuestPool();
}

// --------------------------------------------------------------------------
// 27. PROFILE SWITCHING & CLOUD MODAL
// --------------------------------------------------------------------------
function openAuthModal() {
  document.getElementById('auth-name-input').value = state.userName || '';
  document.getElementById('auth-role-select').value = state.userRole || 'student';
  const handleInput = document.getElementById('auth-handle-input');
  const pinInput = document.getElementById('auth-pin-input');
  const roId = document.getElementById('auth-readonly-id');
  const roHandle = document.getElementById('auth-readonly-handle');

  if (roId) roId.innerText = state.hunterId || 'UNSET';
  if (roHandle) roHandle.innerText = state.userHandle ? `@${state.userHandle}` : 'UNSET';
  if (handleInput) {
    handleInput.value = state.userHandle || '';
    handleInput.readOnly = !!state.userHandle;
    handleInput.title = state.userHandle ? 'Your unique handle is permanently locked to your ID' : 'Set a unique handle';
  }
  if (pinInput) pinInput.value = '';
  switchAuthModalTab('edit');
  toggleTeacherKeyInput('auth');
  openModal('modal-auth');
}

async function handleAuthSubmit(e) {
  if (e) e.preventDefault();
  const name = document.getElementById('auth-name-input').value.trim();
  const role = document.getElementById('auth-role-select').value;
  const rawHandle = document.getElementById('auth-handle-input')?.value || '';
  const newPin = document.getElementById('auth-pin-input')?.value.trim() || '';

  if (!name) return alert("Please enter your name!");
  if (newPin && !/^\d{4}$/.test(newPin)) {
    return alert("PIN must be exactly 4 digits (e.g. 4821) or leave blank to keep your current PIN.");
  }

  // Strict Gated Teacher Validation (Async Cloud + Local)
  if (role === 'teacher' && state.userRole !== 'teacher') {
    const keyInput = document.getElementById('auth-teacher-key');
    const enteredKey = keyInput ? keyInput.value.trim().toUpperCase() : '';
    const isValid = await isTeacherKeyValid(enteredKey);
    if (!isValid) {
      SoundEngine.playHit();
      alert("❌ ACCESS DENIED: Teacher accounts are strictly gated.\n\nYou must enter an authorized Teacher License Key generated by the Developer (Atharva Mare).\n\nPlease obtain a license key or remain as a Student.");
      return;
    }
  }

  // Claim handle if user had a legacy profile without a handle yet
  if (!state.userHandle && rawHandle.trim()) {
    const cleanHandle = normalizeHandleInput(rawHandle);
    if (cleanHandle.length < 3) return alert("Handle must be at least 3 characters (letters, numbers, underscore).");
    if (typeof AriseCloud !== 'undefined') {
      const avail = await AriseCloud.checkHandleAvailability(cleanHandle);
      if (!avail.available) return alert(`❌ ${avail.reason}`);
    }
    state.userHandle = cleanHandle;
    localStorage.setItem('arise_user_handle', state.userHandle);
  }

  if (newPin) {
    state.userPinHash = await computeSha256Hex(`ARISE_PIN:${newPin}`);
    localStorage.setItem('arise_user_pin_hash', state.userPinHash);
  }

  state.userName = name;
  state.userRole = role;

  // NEVER regenerate an existing hunterId on profile edit! Only generate if missing.
  const cleanPrefix = (state.userHandle || name).toUpperCase().replace(/[^A-Z0-9_]/g, '').substring(0, 10) || 'HUNTER';
  if (!state.hunterId) {
    state.hunterId = await generateUniqueHunterIdForHandle(cleanPrefix);
  }

  if (role === 'teacher' && !state.teacherBatch) {
    state.teacherBatch = {
      name: `${name}'s Class Batch`,
      code: `BATCH-${cleanPrefix.substring(0, 4)}${Math.floor(10 + Math.random() * 90)}`,
      createdAt: new Date().toLocaleDateString()
    };
    localStorage.setItem('arise_teacher_batch', JSON.stringify(state.teacherBatch));
  }

  localStorage.setItem('arise_user_name', state.userName);
  localStorage.setItem('arise_user_role', state.userRole);
  localStorage.setItem('arise_hunter_id', state.hunterId);
  localStorage.setItem('arise_profile_initialized', 'true');

  updateUserCardUI();
  closeModal('modal-auth');
  renderCommunityView();
  renderAnnouncementsView();
  updateAnnouncementsBadge();
  if (state.userRole === 'teacher') renderTeacherPortal();

  SoundEngine.playFanfare();
  showToast(`Profile updated! ${state.userName} (${state.hunterId})`, "✓");
  syncSelfToDirectory();
  const todayKey = getLocalDateKey();
  AriseNetwork.broadcast('PROFILE_ANNOUNCE', {
    hunterId: state.hunterId,
    handle: state.userHandle || '',
    userName: state.userName,
    userRole: state.userRole,
    avatar: state.customAvatar || '',
    studySeconds: state.studySecondsToday || 0,
    verifiedFocusSeconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
    dayStreak: state.day || 1,
    floor: state.floor || 1,
    lifetimeXP: state.lifetimeXP || 0,
    habitsRate: typeof calculateHabitCompletionRate === 'function' ? calculateHabitCompletionRate() : 0,
    targetExam: state.targetExam ? state.targetExam.name : 'Target Examination',
    studyHoursByHourToday: (state.studyHoursByHour && state.studyHoursByHour[todayKey]) ? state.studyHoursByHour[todayKey] : {}
  });
  AriseNetwork.trackSelfPresence();
  if (typeof AriseCloud !== 'undefined') {
    await AriseCloud.saveProfile();
  }
}

function resetIdentityProfile() {
  if (confirm("Sign out / reset local identity profile to switch or create an account?")) {
    localStorage.removeItem('arise_profile_initialized');
    localStorage.removeItem('arise_user_name');
    localStorage.removeItem('arise_hunter_id');
    localStorage.removeItem('arise_user_handle');
    localStorage.removeItem('arise_user_pin_hash');
    location.reload();
  }
}

// --------------------------------------------------------------------------
// 28. FOCUS VIEW / STEALTH MODE
// --------------------------------------------------------------------------
function toggleStealthMode() {
  document.body.classList.toggle('stealth-mode');
  const isStealth = document.body.classList.contains('stealth-mode');
  const topBtn = document.getElementById('btn-stealth-toggle');
  const sideBtn = document.getElementById('sidebar-stealth-btn');

  if (topBtn) topBtn.innerText = isStealth ? "👁️ Exit Focus" : "👁️ Focus View";
  if (sideBtn) {
    sideBtn.innerHTML = `<span>👁️</span> <span class="action-text">${isStealth ? 'Exit Focus' : 'Focus View'}</span>`;
  }
  if (isStealth) SoundEngine.playHit();
}

// --------------------------------------------------------------------------
// 29. AVATAR & TARGET CUSTOMIZATION
// --------------------------------------------------------------------------
const CREST_SVG_FALLBACK = `<img src="logo.jpg" class="brand-crest-img" alt="ARISE Logo" style="width:100%;height:100%;object-fit:cover;">`;

function syncAvatarAcrossSystem() {
  renderAvatars();
  syncSelfToDirectory();
  if (typeof renderLeaderboardUI === 'function') renderLeaderboardUI();
  if (typeof AriseNetwork !== 'undefined') {
    AriseNetwork.trackSelfPresence();
    AriseNetwork.broadcast('PROFILE_ANNOUNCE', {
      hunterId: state.hunterId,
      handle: state.userHandle || '',
      userName: state.userName,
      userRole: state.userRole,
      avatar: state.customAvatar || '',
      studySeconds: state.studySecondsToday || 0,
      verifiedFocusSeconds: state.verifiedFocusSeconds || state.studySecondsToday || 0,
      dayStreak: state.day || 1,
      floor: state.floor || 1,
      lifetimeXP: state.lifetimeXP || 0,
      habitsRate: typeof calculateHabitCompletionRate === 'function' ? calculateHabitCompletionRate() : 0,
      targetExam: state.targetExam ? state.targetExam.name : 'Target Examination'
    });
  }
  if (typeof AriseCloud !== 'undefined') {
    AriseCloud.saveProfile();
  }
}

function openAvatarChoice() {
  const isExec = state.theme === 'executive';
  const choice = prompt(`SET ${isExec ? 'BADGE' : 'SIGIL'}:\nType '1' to Upload Image\nType '2' to Paste Image URL\nType '3' to Reset`, "1");
  if (choice === "1") document.getElementById('avatar-file-picker').click();
  else if (choice === "2") {
    const url = prompt("Paste Direct Image URL:", state.customAvatar);
    if (url !== null) {
      state.customAvatar = url.trim();
      localStorage.setItem('arise_avatar', state.customAvatar);
      syncAvatarAcrossSystem();
    }
  } else if (choice === "3") {
    state.customAvatar = '';
    localStorage.removeItem('arise_avatar');
    syncAvatarAcrossSystem();
  }
}

async function handleAvatarFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const compressed = await compressAvatarDataUrl(file, 128, 0.8);
  state.customAvatar = compressed;
  localStorage.setItem('arise_avatar', state.customAvatar);
  syncAvatarAcrossSystem();
  SoundEngine.playCheck();
  showToast("🖼️ Profile Avatar updated & synced to all leaderboards!", "🖼️", 3500);
}

function openBossChoice() {
  const isExec = state.theme === 'executive';
  const choice = prompt(`SET ${isExec ? 'TARGET' : 'BOSS'} IMAGE:\nType '1' to Upload Image\nType '2' to Paste Image URL\nType '3' to Reset`, "1");
  if (choice === "1") document.getElementById('boss-file-picker').click();
  else if (choice === "2") {
    const url = prompt("Paste Direct Image URL:", state.customBoss);
    if (url !== null) {
      state.customBoss = url.trim();
      localStorage.setItem('arise_boss', state.customBoss);
      renderAvatars();
    }
  } else if (choice === "3") {
    state.customBoss = '';
    localStorage.removeItem('arise_boss');
    renderAvatars();
  }
}

function handleBossFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    state.customBoss = event.target.result;
    localStorage.setItem('arise_boss', state.customBoss);
    renderAvatars();
  };
  reader.readAsDataURL(file);
}

function renderAvatars() {
  const av = document.getElementById('avatar-display');
  const miniAv = document.getElementById('sidebar-avatar-img');

  if (state.customAvatar) {
    if (av) av.innerHTML = `<img src="${state.customAvatar}" alt="Badge">`;
    if (miniAv) miniAv.innerHTML = `<img src="${state.customAvatar}" alt="Badge">`;
  } else {
    if (av) av.innerHTML = CREST_SVG_FALLBACK;
    if (miniAv) miniAv.innerHTML = CREST_SVG_FALLBACK;
  }

  const bossAv = document.getElementById('boss-avatar-frame');
  const isExec = state.theme === 'executive';
  if (bossAv) {
    if (state.customBoss) {
      bossAv.innerHTML = `<img src="${state.customBoss}" alt="Target">`;
    } else {
      bossAv.innerHTML = `<span style="font-size:1.4rem; color:var(--crimson);">${isExec ? '🎯' : '👾'}</span>`;
    }
  }
}

// --------------------------------------------------------------------------
// 30. ARCHIVE INSPECTOR & DROPDOWNS
// --------------------------------------------------------------------------
function renderArchives() {
  const container = document.getElementById('archives-list-container');
  if (!container) return;
  container.innerHTML = '';

  if (state.archives.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted); font-size:0.85rem;">No past archives yet. Completed cycles populate here automatically.</p>`;
    return;
  }

  state.archives.forEach((a, idx) => {
    const card = document.createElement('div');
    card.className = 'archive-card';
    card.innerHTML = `
      <div class="archive-left">
        <strong>${a.week}</strong>
        <span>Archived on ${a.date} · ${a.tasksDone} tasks completed</span>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="archive-badge ${a.bossCleared ? 'won' : 'partial'}">
          ${a.bossCleared ? 'COMPLETED' : `${a.completionPct}% FINISHED`}
        </span>
        <button class="btn btn-secondary btn-sm" onclick="inspectArchivedWeek(${idx})">👁️ View Snapshot</button>
        <button class="btn btn-danger btn-sm" onclick="deleteArchivedWeek(${idx})" title="Delete Archive">🗑️ Delete</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function deleteArchivedWeek(idx) {
  const target = state.archives[idx];
  if (!target) return;
  if (confirm(`Permanently delete the archived snapshot for "${target.week}"?`)) {
    state.archives.splice(idx, 1);
    localStorage.setItem('arise_archives', JSON.stringify(state.archives));
    renderArchives();
    populateArchiveDropdown();
    SoundEngine.playHit();
  }
}

function inspectArchivedWeek(idx) {
  const arc = state.archives[idx];
  if (!arc) return;

  document.getElementById('archive-modal-badge').innerText = arc.bossCleared ? 'COMPLETED CYCLE' : `${arc.completionPct}% ACHIEVED`;
  document.getElementById('archive-modal-title').innerText = `${arc.week} Performance Snapshot`;
  document.getElementById('archive-modal-subtitle').innerText = `Archived on ${arc.date} · ${arc.tasksDone} total tasks completed · +${arc.earnedXP} points earned`;

  const contentBox = document.getElementById('archive-modal-content');
  const dayNames = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

  let html = '<div class="days-grid" style="grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap:10px;">';
  const sched = arc.scheduleSnapshot || {};

  Object.keys(dayNames).forEach(dKey => {
    const tasks = sched[dKey] || [];
    html += `
      <div class="day-card" style="padding:10px; background:var(--bg-surface-elevated);">
        <div class="day-header" style="font-size:0.88rem; margin-bottom:6px;">
          <span>${dayNames[dKey]}</span>
          <span style="font-size:0.7rem; color:var(--text-dim);">${tasks.length} Goals</span>
        </div>
        <ul class="task-list">
    `;
    if (tasks.length === 0) {
      html += `<li style="font-size:0.75rem; color:var(--text-muted);">No goals scheduled</li>`;
    } else {
      tasks.forEach(t => {
        html += `
          <li class="task-item" style="padding:6px; cursor:default;">
            <input type="checkbox" checked disabled>
            <span class="task-label" style="font-size:0.8rem;">
              <span class="tag-badge tag-${(t.tag || 'STR').toLowerCase()}">${t.tag}</span>
              <span class="time-badge">${t.time}</span>
              <span class="task-text">${t.text}</span>
            </span>
          </li>
        `;
      });
    }
    html += `</ul></div>`;
  });
  html += '</div>';

  contentBox.innerHTML = html;
  openModal('modal-archive-viewer');
}

function populateArchiveDropdown() {
  const sel = document.getElementById('archive-floor-select');
  if (!sel) return;
  const isExec = state.theme === 'executive';
  sel.innerHTML = `<option value="live">Live Cycle ${state.floor} (${isExec ? 'Active Execution' : 'Active Combat'})</option>`;
  state.archives.forEach(a => {
    sel.innerHTML += `<option value="${a.week}">${a.week} Record (${a.date})</option>`;
  });
}

function switchArchiveFloor(val) {
  const tag = document.getElementById('archive-status-tag');
  if (val === 'live') {
    tag.innerText = "⚡ LIVE EXECUTION SECTOR";
    tag.style.color = "var(--emerald)";
  } else {
    tag.innerText = `🔒 ARCHIVE RECORD (${val})`;
    tag.style.color = "var(--purple)";
  }
}

// --------------------------------------------------------------------------
// 31. FEEDBACK & WEB3FORMS INTEGRATION
// --------------------------------------------------------------------------
let currentRating = 5;

function setStarRating(stars) {
  currentRating = stars;
  const starEls = document.querySelectorAll('#star-rating-container .star');
  starEls.forEach((el, idx) => {
    if (idx < stars) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });
  document.getElementById('star-rating-label').innerText = "⭐".repeat(stars) + ` (${stars}/5 Stars)`;
  SoundEngine.playCheck();
}

function openFeedbackModal() {
  openModal('modal-feedback');
  setStarRating(currentRating);
}

function checkAutoFeedbackPrompt() {
  const submitted = localStorage.getItem('arise_feedback_submitted') === 'true';
  if (submitted) return;

  const startDateStr = localStorage.getItem('arise_start_date');
  if (!startDateStr) return;

  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const elapsed = Date.now() - new Date(startDateStr).getTime();

  if (elapsed >= ONE_DAY_MS && !localStorage.getItem('arise_auto_feedback_prompted')) {
    localStorage.setItem('arise_auto_feedback_prompted', 'true');
    setTimeout(() => {
      openFeedbackModal();
    }, 2500);
  }
}

async function handleFormSubmitStart(e) {
  if (e) e.preventDefault();
  const btn = document.getElementById('btn-submit-fb');
  btn.innerText = "TRANSMITTING...";
  btn.disabled = true;

  const payload = {
    access_key: "766b8a0e-0d2e-4d3b-999e-19cd03576bdf",
    "User Name": document.getElementById('fb-name').value.trim(),
    "User Email": document.getElementById('fb-email').value.trim(),
    "Rating": `${currentRating}/5 Stars`,
    "Feedback": document.getElementById('fb-message').value.trim(),
    "Floor": `Cycle ${state.floor}`,
    "Day": `Day ${state.day}`,
    "Hunter ID": state.hunterId,
    "Study Hours Today": (state.studySecondsToday / 3600).toFixed(1) + "h",
    "Timestamp": new Date().toLocaleString()
  };

  try {
    await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    });
  } catch(err) {}

  btn.innerText = "✓ TRANSMITTED";
  SoundEngine.playFanfare();
  localStorage.setItem('arise_feedback_submitted', 'true');

  setTimeout(() => {
    btn.innerText = "🚀 Submit Feedback";
    btn.disabled = false;
    document.getElementById('feedback-form').reset();
    setStarRating(5);
    closeModal('modal-feedback');
    alert("Thank you! Your feedback has been received and will directly shape the evolution of ARISE.");
  }, 1200);
}

// --------------------------------------------------------------------------
// 32. MODAL HELPERS, DEVELOPER DOSSIER & BACKUP
// --------------------------------------------------------------------------
function openModal(id) { document.getElementById(id).style.display = 'grid'; }
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
  if (id === 'modal-dev-console') {
    state.isDevAuthenticated = false;
  }
}
function openPresetModal() { openModal('modal-presets'); }
function openDeveloperDossier() { openModal('modal-developer'); SoundEngine.playHit(); }

function loadPresetSchedule(key) {
  if (confirm("Load this routine into your active schedule?")) {
    saveResetSnapshot();
    state.schedule = JSON.parse(JSON.stringify(PRESETS[key] || PRESETS.productivity));
    localStorage.setItem('arise_schedule', JSON.stringify(state.schedule));
    closeModal('modal-presets');
    renderFullWeekSchedule();
    renderTodayView();
    updateGameState();
    renderRadarChart();
  }
}

function exportSaveData() {
  const blob = new Blob([JSON.stringify({ ...localStorage }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.download = `ARISE_SAVE_${state.hunterId}_DAY_${state.day}.json`;
  a.href = URL.createObjectURL(blob);
  a.click();
}

function importSaveData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      Object.keys(data).forEach(k => localStorage.setItem(k, data[k]));
      alert("ARISE progress restored successfully!");
      location.reload();
    } catch(err) { alert("Invalid save file!"); }
  };
  reader.readAsText(file);
}

// --------------------------------------------------------------------------
// 33. APPLICATION BOOTSTRAPPER
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  checkDailyStudyReset();
  syncSelfToDirectory();
  AriseNetwork.init();
  AriseCloud.init();
  AriseCloud.syncAll();
  applyThemeUI();
  calculateTimeline();
  checkFirstTimeOnboarding();
  renderFullWeekSchedule();
  renderTodayView();
  renderAvatars();
  renderEditableMatrix();
  renderHeatmap();
  renderRadarChart();
  renderStudyHoursStats();
  renderRunesSkillTree();
  renderShadowArmy();
  renderArchives();
  renderSRQueue();
  renderMockHistory();
  renderCommunityView();
  renderAnnouncementsView();
  updateAnnouncementsBadge();

  const arcSelect = document.getElementById('arc-choice-select');
  if (arcSelect) arcSelect.value = state.arc;

  loadJournalForDate(state.currentJournalDate || getLocalDateKey());

  updateGameState();
  restorePomoTimerState();
  AriseNotifications.init();
  scheduleAutonomousEmergency();
  setStarRating(5);

  // Keep timer accurate when switching tabs / refreshing
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && pomoRunning) {
      restorePomoTimerState();
    }
  });
  window.addEventListener('beforeunload', () => {
    if (pomoRunning) savePomoTimerState();
  });
});
