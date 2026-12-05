/* ==========================================================================
   ZULFA — FIVE-STAR CELEBRATION INTERACTIVE ENGINE
   Handles: Mystery Door Transition, Golden Particles, Web Audio Lounge Music,
            Letter Unfold, Bangladesh->Indonesia Flight Arc, & Final Overlay.
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. ORIGINAL WEB AUDIO ENGINE (Royalty-Free, Synthesized In-Browser)
     ------------------------------------------------------------------------ */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.isEnabled = false;
      this.userMutedExplicitly = false;
      this.loopTimer = null;
      this.stepIndex = 0;

      // Warm D Major 9 / Lydian luxury hotel lobby chord progression
      this.chords = [
        [146.83, 220.0, 277.18, 329.63, 369.99], // Dmaj9
        [123.47, 185.0, 246.94, 293.66, 369.99], // Bm7
        [98.0, 146.83, 220.0, 246.94, 329.63],   // Gmaj9
        [110.0, 164.81, 220.0, 277.18, 329.63],  // A6/9
      ];

      // Gentle pentatonic celesta arpeggio notes
      this.melodyNotes = [
        587.33, 659.25, 739.99, 880.0, 739.99, 659.25,
        554.37, 659.25, 739.99, 987.77, 880.0, 739.99,
      ];
    }

    ensureContext() {
      if (this.ctx) return true;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.42;

        // Warm low-pass filter so ambient lounge chords sound velvety
        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 1400;
        this.filter.Q.value = 0.6;

        this.musicGain.connect(this.filter);
        this.filter.connect(this.masterGain);
        return true;
      } catch {
        return false;
      }
    }

    async setEnabled(enable, { explicit = false } = {}) {
      if (explicit) {
        this.userMutedExplicitly = !enable;
      }

      if (!enable) {
        this.isEnabled = false;
        this.stopAmbientLoop();
        if (this.ctx && this.masterGain) {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
        }
        return false;
      }

      if (!this.ensureContext()) {
        this.isEnabled = false;
        return false;
      }

      try {
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume();
        }
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.55, now, 0.35);
        this.isEnabled = true;
        this.startAmbientLoop();
        return true;
      } catch {
        this.isEnabled = false;
        return false;
      }
    }

    startAmbientLoop() {
      if (this.loopTimer || !this.ctx || !this.isEnabled) return;

      const tick = () => {
        if (!this.isEnabled || !this.ctx) return;

        // Play warm pad chord every 4 steps (~3.6s)
        if (this.stepIndex % 4 === 0) {
          const chordIdx = Math.floor(this.stepIndex / 4) % this.chords.length;
          this.playWarmChord(this.chords[chordIdx], 3.4);
        }

        // Play delicate celesta sparkle note
        const note = this.melodyNotes[this.stepIndex % this.melodyNotes.length];
        if (this.stepIndex % 2 === 0) {
          this.playSoftBell(note, 1.5, 0.055);
        }

        this.stepIndex += 1;
      };

      tick();
      this.loopTimer = window.setInterval(tick, 900);
    }

    stopAmbientLoop() {
      if (this.loopTimer) {
        window.clearInterval(this.loopTimer);
        this.loopTimer = null;
      }
    }

    playWarmChord(frequencies, duration) {
      if (!this.ctx || !this.isEnabled) return;
      const now = this.ctx.currentTime;

      frequencies.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        const peak = 0.032 / (1 + idx * 0.12);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.65);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.musicGain);

        osc.start(now);
        osc.stop(now + duration + 0.05);
      });
    }

    playSoftBell(freq, duration = 1.2, volume = 0.08) {
      if (!this.ctx || !this.isEnabled) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    }

    playDoorReveal() {
      if (!this.isEnabled || !this.ctx) return;
      const shimmer = [293.66, 369.99, 440.0, 554.37, 659.25, 880.0, 1174.66];
      shimmer.forEach((freq, i) => {
        window.setTimeout(() => {
          this.playSoftBell(freq, 1.8, 0.075);
        }, i * 85);
      });
    }

    playLetterChime() {
      if (!this.isEnabled || !this.ctx) return;
      const notes = [587.33, 739.99, 880.0];
      notes.forEach((freq, i) => {
        window.setTimeout(() => {
          this.playSoftBell(freq, 1.1, 0.065);
        }, i * 95);
      });
    }

    playFinaleBloom() {
      if (!this.isEnabled || !this.ctx) return;
      const bloom = [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51];
      bloom.forEach((freq, i) => {
        window.setTimeout(() => {
          this.playSoftBell(freq, 2.0, 0.08);
        }, i * 70);
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. GOLDEN PARTICLES & CONFETTI CANVAS ENGINE
     ------------------------------------------------------------------------ */
  class ParticleCanvas {
    constructor(canvas, { ambientCount = 38 } = {}) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.ambientCount = ambientCount;
      this.ambient = [];
      this.bursts = [];
      this.rafId = null;
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      this.colors = ['#fae7a5', '#f2d680', '#d4af37', '#fff6dc', '#c59b27'];

      if (this.canvas && this.ctx) {
        this.resize();
        this.seedAmbient();
        window.addEventListener('resize', () => this.resize());
      }
    }

    resize() {
      if (!this.canvas) return;
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    seedAmbient() {
      this.ambient = [];
      const count = this.width < 640 ? Math.round(this.ambientCount * 0.65) : this.ambientCount;
      for (let i = 0; i < count; i += 1) {
        this.ambient.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 0.9 + Math.random() * 2.1,
          vy: -(0.12 + Math.random() * 0.34),
          vx: (Math.random() - 0.5) * 0.22,
          alpha: 0.25 + Math.random() * 0.55,
          twinkleSpeed: 0.015 + Math.random() * 0.025,
          phase: Math.random() * Math.PI * 2,
          isStar: Math.random() > 0.72,
        });
      }
    }

    burst(count = 75, originX = this.width * 0.5, originY = this.height * 0.45) {
      if (!this.ctx || prefersReducedMotion()) return;
      const safeCount = this.width < 640 ? Math.round(count * 0.75) : count;

      for (let i = 0; i < safeCount; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.6 + Math.random() * 8.5;
        this.bursts.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.2,
          gravity: 0.14 + Math.random() * 0.08,
          drag: 0.982,
          size: 4 + Math.random() * 6,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.18,
          tilt: Math.random() * Math.PI,
          tiltSpeed: 0.06 + Math.random() * 0.08,
          color: this.colors[i % this.colors.length],
          alpha: 1,
          decay: 0.007 + Math.random() * 0.007,
          shape: Math.random() > 0.35 ? 'ribbon' : 'star',
        });
      }
      this.start();
    }

    drawStar(cx, cy, outerR, color, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.translate(cx, cy);
      ctx.beginPath();
      for (let i = 0; i < 4; i += 1) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * outerR * 2.2, Math.sin(angle) * outerR * 2.2);
        const midAngle = angle + Math.PI / 4;
        ctx.lineTo(Math.cos(midAngle) * outerR * 0.65, Math.sin(midAngle) * outerR * 0.65);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    renderFrame() {
      if (!this.ctx) return;
      this.ctx.clearRect(0, 0, this.width, this.height);

      // Ambient floating gold dust
      for (const p of this.ambient) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.twinkleSpeed;

        if (p.y < -12) p.y = this.height + 12;
        if (p.x < -12) p.x = this.width + 12;
        if (p.x > this.width + 12) p.x = -12;

        const twinkleAlpha = p.alpha * (0.55 + 0.45 * Math.sin(p.phase));
        if (p.isStar) {
          this.drawStar(p.x, p.y, p.r, '#f2d680', twinkleAlpha);
        } else {
          this.ctx.save();
          this.ctx.globalAlpha = twinkleAlpha;
          this.ctx.fillStyle = '#f2d680';
          this.ctx.beginPath();
          this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.restore();
        }
      }

      // Celebratory confetti & gold stars
      for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
        const b = this.bursts[i];
        b.vx *= b.drag;
        b.vy = b.vy * b.drag + b.gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.rotation += b.rotSpeed;
        b.tilt += b.tiltSpeed;
        b.alpha -= b.decay;

        if (b.alpha <= 0.02 || b.y > this.height + 30) {
          this.bursts.splice(i, 1);
          continue;
        }

        if (b.shape === 'star') {
          this.drawStar(b.x, b.y, b.size * 0.35, b.color, b.alpha);
        } else {
          this.ctx.save();
          this.ctx.globalAlpha = b.alpha;
          this.ctx.translate(b.x, b.y);
          this.ctx.rotate(b.rotation);
          this.ctx.scale(1, Math.cos(b.tilt));
          this.ctx.fillStyle = b.color;
          this.ctx.fillRect(-b.size * 0.55, -b.size * 0.25, b.size * 1.1, b.size * 0.5);
          this.ctx.restore();
        }
      }
    }

    start() {
      if (this.rafId || !this.ctx) return;
      if (prefersReducedMotion()) {
        this.renderFrame();
        return;
      }

      const loop = () => {
        this.renderFrame();
        this.rafId = window.requestAnimationFrame(loop);
      };
      this.rafId = window.requestAnimationFrame(loop);
    }

    stop() {
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }
  }

  /* ------------------------------------------------------------------------
     3. BANGLADESH -> MADIUN FLIGHT PATH ANIMATION
     ------------------------------------------------------------------------ */
  class FlightAnimator {
    constructor(pathEl, planeEl) {
      this.pathEl = pathEl;
      this.planeEl = planeEl;
      this.rafId = null;
      this.startTime = null;
      this.duration = 4600; // 4.6s smooth flight + pause
      this.pauseMs = 1100;
    }

    placeAt(progress) {
      if (!this.pathEl || !this.planeEl) return;
      const total = this.pathEl.getTotalLength();
      const dist = Math.max(0, Math.min(1, progress)) * total;
      const pt = this.pathEl.getPointAtLength(dist);
      const ahead = this.pathEl.getPointAtLength(Math.min(total, dist + 2));
      const behind = this.pathEl.getPointAtLength(Math.max(0, dist - 2));
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;

      this.planeEl.setAttribute(
        'transform',
        `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angle.toFixed(2)})`
      );
    }

    start() {
      if (!this.pathEl || !this.planeEl) return;
      if (prefersReducedMotion()) {
        this.placeAt(0.5);
        return;
      }
      if (this.rafId) return;

      const cycle = this.duration + this.pauseMs;
      const tick = (ts) => {
        if (!this.startTime) this.startTime = ts;
        const elapsed = (ts - this.startTime) % cycle;

        if (elapsed <= this.duration) {
          const t = elapsed / this.duration;
          // Smooth easeInOutSine
          const eased = -(Math.cos(Math.PI * t) - 1) / 2;
          this.placeAt(eased);
        } else {
          this.placeAt(1);
        }

        this.rafId = window.requestAnimationFrame(tick);
      };

      this.rafId = window.requestAnimationFrame(tick);
    }

    stop() {
      if (this.rafId) {
        window.cancelAnimationFrame(this.rafId);
        this.rafId = null;
        this.startTime = null;
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. APPLICATION CONTROLLER
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const soundToggle = document.getElementById('sound-toggle');
    const soundText = soundToggle ? soundToggle.querySelector('.sound-text') : null;

    const mysteryScreen = document.getElementById('mystery-screen');
    const doorFrame = document.getElementById('hotel-door-frame');
    const openSurpriseBtn = document.getElementById('open-surprise-btn');

    const celebrationMain = document.getElementById('celebration-main');
    const revealLetterBtn = document.getElementById('reveal-letter-btn');
    const envelopeTriggerWrap = document.getElementById('envelope-trigger-wrap');
    const letterCard = document.getElementById('letter-card');

    const flightPath = document.getElementById('flight-arc-path');
    const flightPlane = document.getElementById('flight-plane');

    const finalSurpriseBtn = document.getElementById('final-surprise-btn');
    const finalOverlay = document.getElementById('final-overlay');
    const closeFinalBtn = document.getElementById('close-final-btn');
    const backToPageBtn = document.getElementById('back-to-page-btn');
    const replaySparklesBtn = document.getElementById('replay-sparkles-btn');
    const replayEntranceBtn = document.getElementById('replay-entrance-btn');

    const sound = new SoundEngine();
    const bgParticles = new ParticleCanvas(document.getElementById('particle-canvas'), {
      ambientCount: 40,
    });
    const finaleParticles = new ParticleCanvas(document.getElementById('finale-canvas'), {
      ambientCount: 28,
    });
    const flightAnimator = new FlightAnimator(flightPath, flightPlane);

    bgParticles.start();

    let isOpeningDoor = false;
    let letterOpened = false;
    let lastFocusedBeforeOverlay = null;

    const updateSoundUI = (enabled) => {
      if (!soundToggle) return;
      soundToggle.setAttribute('aria-pressed', String(enabled));
      if (soundText) {
        soundText.textContent = enabled ? 'Sound On' : 'Sound Off';
      }
    };

    // Sound Toggle Control
    if (soundToggle) {
      soundToggle.addEventListener('click', async () => {
        const nextState = !sound.isEnabled;
        const active = await sound.setEnabled(nextState, { explicit: true });
        updateSoundUI(active);
      });
    }

    // IntersectionObserver for Smooth Scroll Reveals
    let scrollObserver = null;
    const setupScrollReveals = () => {
      const revealEls = document.querySelectorAll('.scroll-reveal');
      if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
        revealEls.forEach((el) => el.classList.add('in-view'));
        return;
      }

      if (scrollObserver) scrollObserver.disconnect();
      scrollObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              scrollObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -32px 0px' }
      );

      revealEls.forEach((el) => scrollObserver.observe(el));
    };

    // Stage 1 -> Stage 2: Open Hotel Door & Grand Celebration
    const triggerDoorReveal = async () => {
      if (isOpeningDoor) return;
      isOpeningDoor = true;

      if (openSurpriseBtn) openSurpriseBtn.disabled = true;

      // Start gentle audio on first user interaction unless explicitly muted
      if (!sound.userMutedExplicitly && !sound.isEnabled) {
        const active = await sound.setEnabled(true);
        updateSoundUI(active);
      }

      sound.playDoorReveal();

      if (doorFrame) {
        doorFrame.classList.add('is-opening');
      }

      const waitDoorMs = prefersReducedMotion() ? 60 : 820;

      window.setTimeout(() => {
        // Celebratory golden burst as doors swing wide
        bgParticles.burst(95, window.innerWidth * 0.5, window.innerHeight * 0.42);
        if (mysteryScreen) mysteryScreen.classList.add('is-exiting');
      }, waitDoorMs);

      const enterMainMs = prefersReducedMotion() ? 100 : 1450;

      window.setTimeout(() => {
        if (mysteryScreen) mysteryScreen.hidden = true;
        body.classList.remove('state-mystery');
        body.classList.add('state-celebration');

        if (celebrationMain) {
          celebrationMain.hidden = false;
          window.scrollTo({ top: 0, behavior: 'auto' });
          window.requestAnimationFrame(() => {
            celebrationMain.classList.add('is-visible');
            setupScrollReveals();
          });
        }

        // Gentle second sparkle burst over the portrait & headline
        window.setTimeout(() => {
          bgParticles.burst(65, window.innerWidth * 0.5, window.innerHeight * 0.34);
        }, 380);
      }, enterMainMs);
    };

    if (openSurpriseBtn) {
      openSurpriseBtn.addEventListener('click', triggerDoorReveal);
    }

    if (doorFrame) {
      doorFrame.addEventListener('click', triggerDoorReveal);
      doorFrame.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerDoorReveal();
        }
      });
    }

    // Stage 3: Unfold Personal Congratulatory Letter
    if (revealLetterBtn && letterCard) {
      revealLetterBtn.addEventListener('click', () => {
        letterOpened = !letterOpened;

        if (letterOpened) {
          sound.playLetterChime();
          letterCard.hidden = false;
          letterCard.setAttribute('aria-hidden', 'false');
          revealLetterBtn.setAttribute('aria-expanded', 'true');

          const labelEl = revealLetterBtn.querySelector('.btn-label');
          if (labelEl) labelEl.textContent = 'Close Letter 💌';

          if (envelopeTriggerWrap) envelopeTriggerWrap.classList.add('is-opened');

          window.requestAnimationFrame(() => {
            letterCard.classList.add('is-unfolded');
            flightAnimator.start();
          });

          window.setTimeout(() => {
            letterCard.scrollIntoView({
              behavior: prefersReducedMotion() ? 'auto' : 'smooth',
              block: 'start',
            });
          }, 240);
        } else {
          letterCard.classList.remove('is-unfolded');
          letterCard.setAttribute('aria-hidden', 'true');
          revealLetterBtn.setAttribute('aria-expanded', 'false');

          const labelEl = revealLetterBtn.querySelector('.btn-label');
          if (labelEl) labelEl.textContent = 'A Message for You 💌';

          if (envelopeTriggerWrap) envelopeTriggerWrap.classList.remove('is-opened');
          flightAnimator.stop();

          window.setTimeout(() => {
            if (!letterOpened) letterCard.hidden = true;
          }, prefersReducedMotion() ? 20 : 480);
        }
      });
    }

    // Stage 5: Final Full-Screen Surprise Overlay
    const openFinalOverlay = () => {
      if (!finalOverlay) return;
      lastFocusedBeforeOverlay = document.activeElement;

      sound.playFinaleBloom();
      finalOverlay.hidden = false;
      body.classList.add('overlay-open');
      finaleParticles.resize();
      finaleParticles.start();

      window.requestAnimationFrame(() => {
        finalOverlay.classList.add('is-open');
        finaleParticles.burst(110, window.innerWidth * 0.5, window.innerHeight * 0.45);
        window.setTimeout(() => {
          finaleParticles.burst(75, window.innerWidth * 0.28, window.innerHeight * 0.35);
          finaleParticles.burst(75, window.innerWidth * 0.72, window.innerHeight * 0.35);
        }, 320);

        if (closeFinalBtn) closeFinalBtn.focus();
      });
    };

    const closeFinalOverlay = () => {
      if (!finalOverlay || finalOverlay.hidden) return;
      finalOverlay.classList.remove('is-open');
      body.classList.remove('overlay-open');

      window.setTimeout(() => {
        finalOverlay.hidden = true;
        finaleParticles.stop();
        if (lastFocusedBeforeOverlay && typeof lastFocusedBeforeOverlay.focus === 'function') {
          lastFocusedBeforeOverlay.focus();
        }
      }, prefersReducedMotion() ? 20 : 450);
    };

    if (finalSurpriseBtn) {
      finalSurpriseBtn.addEventListener('click', openFinalOverlay);
    }

    if (closeFinalBtn) {
      closeFinalBtn.addEventListener('click', closeFinalOverlay);
    }

    if (backToPageBtn) {
      backToPageBtn.addEventListener('click', closeFinalOverlay);
    }

    if (finalOverlay) {
      finalOverlay.addEventListener('click', (e) => {
        if (e.target === finalOverlay || e.target.classList.contains('final-overlay-backdrop')) {
          closeFinalOverlay();
        }
      });
    }

    if (replaySparklesBtn) {
      replaySparklesBtn.addEventListener('click', () => {
        sound.playFinaleBloom();
        finaleParticles.burst(100, window.innerWidth * 0.5, window.innerHeight * 0.45);
      });
    }

    // Keyboard Escape closes Final Overlay
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && finalOverlay && !finalOverlay.hidden) {
        closeFinalOverlay();
      }
    });

    // Replay Entrance (from Footer)
    if (replayEntranceBtn) {
      replayEntranceBtn.addEventListener('click', () => {
        isOpeningDoor = false;
        if (openSurpriseBtn) openSurpriseBtn.disabled = false;

        if (celebrationMain) {
          celebrationMain.classList.remove('is-visible');
          celebrationMain.hidden = true;
        }

        if (doorFrame) doorFrame.classList.remove('is-opening');

        if (mysteryScreen) {
          mysteryScreen.hidden = false;
          mysteryScreen.classList.remove('is-exiting');
        }

        body.classList.remove('state-celebration');
        body.classList.add('state-mystery');
        window.scrollTo({ top: 0, behavior: 'auto' });

        if (openSurpriseBtn) openSurpriseBtn.focus();
      });
    }
  });
})();
