/**
 * Birthday Wish Page - Interactive Engine
 * Canvas Confetti, Web Audio Synthesizer, Balloon Simulator, and 5-Photo Slideshow
 */

// ============================================================================
// State Management
// ============================================================================
const state = {
  recipientName: 'Anamika',
  age: '',
  theme: 'party',
  message: 'Wishing you a year ahead filled with good health, boundless happiness, wild adventures, and dreams coming true. Thank you for bringing so much brightness into our lives! Keep shining! 🌟',
  sender: 'From all of us ❤️',
  photoUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=600&auto=format&fit=crop&q=80',
  candlesLit: true,
  isPlayingMusic: false,
  audioContext: null
};

// ============================================================================
// Web Audio Synthesizer (Zero external dependencies)
// ============================================================================
class SoundEffects {
  constructor() {
    this.ctx = null;
    this.musicTimeout = null;
    this.isMelodyPlaying = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play a single musical chime note with natural envelope
  playTone(freq, duration = 0.4, timeOffset = 0, type = 'sine') {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + timeOffset;
    
    // Main oscillator
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Warm overtone for a music-box / chime character
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(freq * 2, now);

    // Envelope
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.35, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + (duration * 0.7));

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + duration);
    subOsc.stop(now + duration);
  }

  // Happy Birthday Song Melody (Frequencies in Hz)
  playHappyBirthday(onComplete) {
    this.init();
    if (this.isMelodyPlaying) {
      this.stopHappyBirthday();
      return;
    }
    this.isMelodyPlaying = true;

    // Pitch dictionary (4th octave)
    const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23,
          G4 = 392.00, A4 = 440.00, B4 = 493.88, C5 = 523.25,
          Bb4 = 466.16;

    // Happy Birthday notes and note lengths (in seconds)
    const melody = [
      // "Happy Birthday to you"
      { f: C4, d: 0.35 }, { f: C4, d: 0.25 }, { f: D4, d: 0.6 }, { f: C4, d: 0.6 }, { f: F4, d: 0.6 }, { f: E4, d: 1.1 },
      // "Happy Birthday to you"
      { f: C4, d: 0.35 }, { f: C4, d: 0.25 }, { f: D4, d: 0.6 }, { f: C4, d: 0.6 }, { f: G4, d: 0.6 }, { f: F4, d: 1.1 },
      // "Happy Birthday dear [Name]"
      { f: C4, d: 0.35 }, { f: C4, d: 0.25 }, { f: C5, d: 0.6 }, { f: A4, d: 0.6 }, { f: F4, d: 0.6 }, { f: E4, d: 0.6 }, { f: D4, d: 1.0 },
      // "Happy Birthday to you!"
      { f: Bb4, d: 0.35 }, { f: Bb4, d: 0.25 }, { f: A4, d: 0.6 }, { f: F4, d: 0.6 }, { f: G4, d: 0.6 }, { f: F4, d: 1.3 }
    ];

    let currentOffset = 0.05;
    melody.forEach((note) => {
      this.playTone(note.f, note.d * 0.95, currentOffset);
      currentOffset += note.d * 0.65;
    });

    this.musicTimeout = setTimeout(() => {
      this.isMelodyPlaying = false;
      if (onComplete) onComplete();
    }, currentOffset * 1000);
  }

  stopHappyBirthday() {
    if (this.musicTimeout) {
      clearTimeout(this.musicTimeout);
      this.musicTimeout = null;
    }
    this.isMelodyPlaying = false;
  }

  // Sound: Whoosh / Blowing out candles
  playBlowSound() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Noise buffer for air sound
    const bufferSize = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(250, now + 0.55);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  // Sound: Balloon pop
  playPopSound() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  // Sound: Cheerful reaction chime
  playReactionSound() {
    this.init();
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C Major arpeggio
    const randomNote = notes[Math.floor(Math.random() * notes.length)];
    this.playTone(randomNote, 0.45, 0, 'sine');
  }

  // Sound: Fanfare celebration
  playFanfare() {
    this.init();
    const notes = [
      { f: 523.25, t: 0, d: 0.2 },
      { f: 659.25, t: 0.15, d: 0.2 },
      { f: 783.99, t: 0.3, d: 0.2 },
      { f: 1046.50, t: 0.45, d: 0.7 }
    ];
    notes.forEach(n => this.playTone(n.f, n.d, n.t, 'triangle'));
  }
}

const audio = new SoundEffects();

// ============================================================================
// High-Performance Canvas Confetti System
// ============================================================================
class ConfettiEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.animationFrame = null;
    this.colors = ['#ec4899', '#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#f43f5e', '#38bdf8'];
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  burst(x = window.innerWidth / 2, y = window.innerHeight / 2, count = 100) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 6;
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: Math.random() * 9 + 5,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 15,
        shape: Math.random() > 0.4 ? 'rect' : 'circle',
        gravity: 0.35,
        drag: 0.96,
        alpha: 1,
        fadeSpeed: Math.random() * 0.008 + 0.004
      });
    }

    if (!this.animationFrame) {
      this.loop();
    }
  }

  shower() {
    // Continuously add a few particles from top
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: -20,
        vx: (Math.random() - 0.5) * 3,
        vy: Math.random() * 3 + 2,
        size: Math.random() * 8 + 4,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        shape: Math.random() > 0.5 ? 'rect' : 'circle',
        gravity: 0.1,
        drag: 0.99,
        alpha: 1,
        fadeSpeed: 0.003
      });
    }
  }

  loop() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.alpha -= p.fadeSpeed;

      if (p.alpha <= 0 || p.y > this.canvas.height + 30) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.alpha);
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate((p.rotation * Math.PI) / 180);
      this.ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      } else {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.restore();
    }

    if (this.particles.length > 0) {
      this.animationFrame = requestAnimationFrame(() => this.loop());
    } else {
      this.animationFrame = null;
    }
  }
}

let confetti;

// ============================================================================
// Interactive Floating Balloons
// ============================================================================
function initBalloons() {
  const container = document.getElementById('balloon-container');
  const balloonColors = ['#f43f5e', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

  function createBalloon() {
    if (document.hidden) return;
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    
    const color = balloonColors[Math.floor(Math.random() * balloonColors.length)];
    balloon.style.backgroundColor = color;
    balloon.style.color = color;
    balloon.style.left = Math.random() * 85 + 5 + '%';
    
    const duration = Math.random() * 6 + 10;
    balloon.style.animationDuration = duration + 's';
    
    // Click / tap balloon to pop!
    balloon.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.playPopSound();
      const rect = balloon.getBoundingClientRect();
      confetti.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 30);
      balloon.remove();
    });

    container.appendChild(balloon);

    // Remove when animation completes
    setTimeout(() => {
      if (balloon.parentNode) {
        balloon.remove();
      }
    }, duration * 1000);
  }

  // Initial burst of balloons
  for (let i = 0; i < 6; i++) {
    setTimeout(createBalloon, i * 400);
  }

  // Periodic balloons
  setInterval(createBalloon, 2200);
}

// ============================================================================
// Emoji Reaction Particle Spawner
// ============================================================================
function spawnReactionParticle(emoji, startX, startY) {
  const particle = document.createElement('div');
  particle.className = 'floating-particle';
  particle.textContent = emoji;

  // Random drift on x-axis
  const randX = (Math.random() - 0.5) * 160;
  particle.style.setProperty('--rand-x', randX);
  
  particle.style.left = (startX || window.innerWidth / 2) + 'px';
  particle.style.top = (startY || window.innerHeight / 2) + 'px';

  document.body.appendChild(particle);

  setTimeout(() => {
    particle.remove();
  }, 2400);
}

// ============================================================================
// Candle Blow-Out & Relight
// ============================================================================
function blowOutCandles() {
  if (!state.candlesLit) return;
  state.candlesLit = false;

  audio.playBlowSound();

  const flames = document.querySelectorAll('.flame');
  const smokes = document.querySelectorAll('.smoke');

  flames.forEach(flame => flame.classList.add('blown-out'));
  smokes.forEach(smoke => {
    smoke.classList.add('active');
    setTimeout(() => smoke.classList.remove('active'), 1400);
  });

  // Confetti celebration & Fanfare sound
  setTimeout(() => {
    audio.playFanfare();
    confetti.burst(window.innerWidth / 2, window.innerHeight * 0.45, 120);
  }, 400);

  // Update instruction & buttons
  const instruction = document.getElementById('cake-instruction');
  instruction.innerHTML = '🎉 <span style="color:#10b981;font-weight:700">Wish Made!</span> May all your birthday wishes come true!';
  
  document.getElementById('blow-candles-btn').classList.add('hidden');
  document.getElementById('relight-candles-btn').classList.remove('hidden');

  // Automatically slide / scroll down to the personalized card & wishes section
  setTimeout(() => {
    const wishCard = document.querySelector('.wish-card-container');
    if (wishCard) {
      wishCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 1200);
}

function relightCandles() {
  state.candlesLit = true;
  const flames = document.querySelectorAll('.flame');
  flames.forEach(flame => flame.classList.remove('blown-out'));

  const instruction = document.getElementById('cake-instruction');
  instruction.innerHTML = '<span class="pulse-icon">🕯️</span> Click the candles or tap the button to blow them out & make a wish!';

  document.getElementById('blow-candles-btn').classList.remove('hidden');
  document.getElementById('relight-candles-btn').classList.add('hidden');

  // Smoothly slide back up to the cake
  const cakeStage = document.querySelector('.cake-stage');
  if (cakeStage) {
    cakeStage.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ============================================================================
// 5-Photo Slideshow Controller
// ============================================================================
function initPhotoSlideshow() {
  const container = document.getElementById('photo-slideshow');
  if (!container) return;

  // Auto-convert any Google Drive links into direct embeddable CDN image URLs
  container.querySelectorAll('img').forEach(img => {
    const src = img.getAttribute('src');
    if (src && src.includes('drive.google.com')) {
      const match = src.match(/\/d\/([a-zA-Z0-9_-]+)/) || src.match(/id=([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        img.referrerPolicy = 'no-referrer';
        img.src = `https://lh3.googleusercontent.com/d/${match[1]}`;
      }
    }
  });

  const slides = container.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.slide-dots .dot');
  const counter = document.getElementById('slide-counter');
  const caption = document.getElementById('display-photo-caption');
  const prevBtn = document.getElementById('prev-slide-btn');
  const nextBtn = document.getElementById('next-slide-btn');

  const captions = [
    "Cherished moments ✨",
    "Smiles & laughter 🎈",
    "Making beautiful memories 🌟",
    "Forever glowing & bright 💫",
    "Happy Birthday, Anamika! 🎂"
  ];

  let currentIndex = 0;
  let slideInterval = null;

  function showSlide(index) {
    if (index < 0) {
      currentIndex = slides.length - 1;
    } else if (index >= slides.length) {
      currentIndex = 0;
    } else {
      currentIndex = index;
    }

    slides.forEach((slide, idx) => {
      slide.classList.toggle('active', idx === currentIndex);
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentIndex);
    });

    if (counter) {
      counter.textContent = `${currentIndex + 1} / ${slides.length}`;
    }

    if (caption && captions[currentIndex]) {
      caption.style.opacity = '0';
      setTimeout(() => {
        caption.textContent = captions[currentIndex];
        caption.style.opacity = '1';
      }, 200);
    }
  }

  function nextSlide() {
    showSlide(currentIndex + 1);
  }

  function prevSlide() {
    showSlide(currentIndex - 1);
  }

  function startAutoSlide() {
    stopAutoSlide();
    slideInterval = setInterval(nextSlide, 1500);
  }

  function stopAutoSlide() {
    if (slideInterval) {
      clearInterval(slideInterval);
      slideInterval = null;
    }
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      nextSlide();
      startAutoSlide();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      prevSlide();
      startAutoSlide();
    });
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(dot.getAttribute('data-index'), 10);
      showSlide(idx);
      startAutoSlide();
    });
  });

  // Pause on hover
  container.addEventListener('mouseenter', stopAutoSlide);
  container.addEventListener('mouseleave', startAutoSlide);

  // Touch support for mobile swipe
  let startX = 0;
  container.addEventListener('touchstart', (e) => {
    stopAutoSlide();
    startX = e.touches[0].clientX;
  }, { passive: true });

  container.addEventListener('touchend', (e) => {
    const endX = e.changedTouches[0].clientX;
    const diff = startX - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    startAutoSlide();
  }, { passive: true });

  // Initialize
  showSlide(0);
  startAutoSlide();
}

// ============================================================================
// Initialization & Event Listeners
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Confetti
  const canvas = document.getElementById('confetti-canvas');
  confetti = new ConfettiEngine(canvas);

  // Initialize Photo Slideshow
  initPhotoSlideshow();

  // Floating balloons
  initBalloons();

  // --- Surprise Gift Box Interaction (Phase 1 -> Phase 2) ---
  const giftBox = document.getElementById('gift-box');
  const giftPhase = document.getElementById('gift-phase');
  const celebrationPhase = document.getElementById('celebration-phase');

  function openGift() {
    audio.init();
    giftBox.classList.add('wobble');
    
    setTimeout(() => {
      giftBox.classList.add('opening');
      audio.playFanfare();
      
      const boxRect = giftBox.getBoundingClientRect();
      confetti.burst(boxRect.left + boxRect.width / 2, boxRect.top + boxRect.height / 2, 140);

      setTimeout(() => {
        giftPhase.classList.add('hidden');
        celebrationPhase.classList.remove('hidden');
        
        // Massive celebratory confetti rain
        confetti.burst(window.innerWidth * 0.3, window.innerHeight * 0.3, 100);
        confetti.burst(window.innerWidth * 0.7, window.innerHeight * 0.3, 100);

        // Auto-play music if desired
        toggleMusic(true);
      }, 700);
    }, 450);
  }

  giftBox.addEventListener('click', openGift);
  giftBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openGift();
    }
  });

  // --- Candle Blowing Interactions ---
  document.getElementById('blow-candles-btn').addEventListener('click', blowOutCandles);
  document.getElementById('relight-candles-btn').addEventListener('click', relightCandles);
  document.getElementById('cake').addEventListener('click', () => {
    if (state.candlesLit) {
      blowOutCandles();
    } else {
      relightCandles();
    }
  });

  // --- Top Bar Sound Toggle ---
  const soundBtn = document.getElementById('sound-btn');
  const soundLabel = document.getElementById('sound-label');

  function toggleMusic(forcePlay = false) {
    audio.init();
    if (audio.isMelodyPlaying && !forcePlay) {
      audio.stopHappyBirthday();
      soundLabel.textContent = 'Play Music';
      soundBtn.style.background = 'rgba(255, 255, 255, 0.1)';
    } else {
      audio.playHappyBirthday(() => {
        soundLabel.textContent = 'Play Music';
        soundBtn.style.background = 'rgba(255, 255, 255, 0.1)';
      });
      soundLabel.textContent = 'Pause Music';
      soundBtn.style.background = 'rgba(236, 72, 153, 0.4)';
    }
  }

  soundBtn.addEventListener('click', () => toggleMusic());

  // --- Emoji Reactions Row ---
  document.querySelectorAll('.reaction-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const emoji = btn.getAttribute('data-emoji');
      audio.playReactionSound();
      
      const rect = btn.getBoundingClientRect();
      spawnReactionParticle(emoji, rect.left + rect.width / 2, rect.top);
      
      confetti.burst(rect.left + rect.width / 2, rect.top, 25);
    });
  });
});
