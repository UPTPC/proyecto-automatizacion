/* ==========================================================================
   UPTPC OLIMPIADAS — CYBERPUNK AUDIO, CANVAS (3 MODOS) & 3D TILT ENGINE
   ========================================================================== */
(function () {
  /* 1. WEB AUDIO API SYNTHESIZER */
  class CyberAudioEngine {
    constructor() {
      this.ctx = null;
      this.enabled = localStorage.getItem('nexus_sound') !== 'false';
      this.updateUI();
    }

    initContext() {
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) this.ctx = new AudioContext();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem('nexus_sound', this.enabled);
      this.updateUI();
      if (this.enabled) this.playConfirm();
    }

    updateUI() {
      const btn = document.getElementById('btn-sound-toggle');
      const label = document.getElementById('sound-label');
      if (btn && label) {
        if (this.enabled) {
          btn.classList.remove('audio-muted');
          label.textContent = 'Audio ON';
        } else {
          btn.classList.add('audio-muted');
          label.textContent = 'Muted';
        }
      }
    }

    playHover() {
      if (!this.enabled) return;
      this.initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const now = this.ctx.currentTime;
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    }

    playConfirm() {
      if (!this.enabled) return;
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(523.25, now);
      osc1.frequency.setValueAtTime(659.25, now + 0.08);
      osc2.frequency.setValueAtTime(1046.50, now);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.25);
      osc2.stop(now + 0.25);
    }

    playLaunch() {
      if (!this.enabled) return;
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(1500, now + 0.3);

      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    }
  }

  const sound = new CyberAudioEngine();
  const soundBtn = document.getElementById('btn-sound-toggle');
  if (soundBtn) soundBtn.addEventListener('click', () => sound.toggle());

  /* 2. CANVAS ANIMATION ENGINE: 3 MODOS (Partículas, Matrix, Warp) */
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const modes = ['particles', 'matrix', 'warp'];
  let currentModeIndex = 0;

  const mouse = { x: width / 2, y: height / 2, radius: 170 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    const glow = document.getElementById('cursor-glow');
    if (glow) {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
    }
  });

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initCurrentMode();
  });

  let particles = [];
  function initParticles() {
    particles = [];
    const count = Math.min(Math.floor((width * height) / 10000), 120);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 1.1,
        vy: (Math.random() - 0.5) * 1.1,
        size: Math.random() * 2 + 1,
        color: Math.random() > 0.5 ? '#00f5a0' : '#00f2fe'
      });
    }
  }

  function drawParticles() {
    ctx.fillStyle = 'rgba(5, 7, 17, 0.3)';
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;

      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0 && dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius;
        p.x -= (dx / dist) * force * 5;
        p.y -= (dy / dist) * force * 5;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fill();
      ctx.shadowBlur = 0;

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist2 = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist2 < 110) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(0, 245, 160, ${1 - (dist2 / 110) * 0.7})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  const matrixChars = '01UPTPCOLIMPIADASGITCOMMITPUSHMERGEBRANCHTURSO';
  let matrixColumns = [];
  function initMatrix() {
    const colWidth = 20;
    matrixColumns = Array(Math.floor(width / colWidth)).fill(1);
  }

  function drawMatrix() {
    ctx.fillStyle = 'rgba(5, 7, 17, 0.1)';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#00f5a0';
    ctx.font = '14px monospace';

    for (let i = 0; i < matrixColumns.length; i++) {
      const char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
      const x = i * 20;
      const y = matrixColumns[i] * 20;
      ctx.fillText(char, x, y);
      if (y > height && Math.random() > 0.975) {
        matrixColumns[i] = 0;
      }
      matrixColumns[i]++;
    }
  }

  let stars = [];
  function initWarp() {
    stars = [];
    for (let i = 0; i < 400; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width,
        y: (Math.random() - 0.5) * height,
        z: Math.random() * width
      });
    }
  }

  function drawWarp() {
    ctx.fillStyle = 'rgba(5, 7, 17, 0.25)';
    ctx.fillRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.z -= 12;
      if (s.z <= 0) {
        s.z = width;
        s.x = (Math.random() - 0.5) * width;
        s.y = (Math.random() - 0.5) * height;
      }

      const k = 250 / s.z;
      const px = s.x * k + cx;
      const py = s.y * k + cy;

      if (px >= 0 && px <= width && py >= 0 && py <= height) {
        const size = (1 - s.z / width) * 3;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fillStyle = '#00f2fe';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00f2fe';
        ctx.fill();
      }
    }
    ctx.shadowBlur = 0;
  }

  function initCurrentMode() {
    if (modes[currentModeIndex] === 'particles') initParticles();
    else if (modes[currentModeIndex] === 'matrix') initMatrix();
    else if (modes[currentModeIndex] === 'warp') initWarp();
  }

  function renderLoop() {
    if (modes[currentModeIndex] === 'particles') drawParticles();
    else if (modes[currentModeIndex] === 'matrix') drawMatrix();
    else if (modes[currentModeIndex] === 'warp') drawWarp();
    requestAnimationFrame(renderLoop);
  }

  initParticles();
  renderLoop();

  const btnFx = document.getElementById('btn-theme-effect');
  const fxName = document.getElementById('fx-name');
  const fxIcon = document.getElementById('fx-icon');
  const fxMeta = [
    { name: 'Partículas', icon: '✨' },
    { name: 'Matrix Rain', icon: '💻' },
    { name: 'Hyper Warp', icon: '🚀' }
  ];

  if (btnFx) {
    btnFx.addEventListener('click', () => {
      currentModeIndex = (currentModeIndex + 1) % modes.length;
      fxName.textContent = fxMeta[currentModeIndex].name;
      fxIcon.textContent = fxMeta[currentModeIndex].icon;
      initCurrentMode();
      sound.playConfirm();
    });
  }

  /* 3. FÍSICAS 3D TILT + GLOW ESPECULAR (DELEGADO) */
  const tiltSelector = '.card-tilt, .feature-mini-card, .member-contrib-card, .branch-card, .kpi-card';
  const specularSelector = '.uptpc-card, .cyber-portal-card';
  let activeTiltCard = null;
  let activeHoverKey = null;

  document.addEventListener('mousemove', (e) => {
    const tiltCard = e.target.closest(tiltSelector);
    if (activeTiltCard && activeTiltCard !== tiltCard) {
      activeTiltCard.style.transform = '';
      activeTiltCard = null;
    }

    const specCard = e.target.closest(specularSelector);
    const target = tiltCard || specCard;
    if (!target) return;

    if (!tiltCard && specCard && !specCard.classList.contains('cyber-portal-card')) {
      specCard.classList.add('card-specular');
    }

    const rect = target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    target.style.setProperty('--mouse-x', `${x}px`);
    target.style.setProperty('--mouse-y', `${y}px`);

    if (tiltCard) {
      activeTiltCard = tiltCard;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const maxAngle = tiltCard.classList.contains('login-gate-card') ? 4 : 6;
      const rx = ((y - cy) / cy) * -maxAngle;
      const ry = ((x - cx) / cx) * maxAngle;
      tiltCard.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    }
  });

  document.addEventListener('mouseover', (e) => {
    const card = e.target.closest('.cyber-portal-card, .feature-mini-card, .member-contrib-card, .branch-card');
    if (card && card !== activeHoverKey) {
      activeHoverKey = card;
      sound.playHover();
    } else if (!card) {
      activeHoverKey = null;
    }
  });

  document.addEventListener('mouseleave', () => {
    if (activeTiltCard) {
      activeTiltCard.style.transform = '';
      activeTiltCard = null;
    }
  });

  const oauthBtn = document.getElementById('btn-github-oauth-login');
  if (oauthBtn) oauthBtn.addEventListener('click', () => sound.playLaunch());
})();
