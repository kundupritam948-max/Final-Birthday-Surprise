const scenes = [...document.querySelectorAll('.scene')];
let currentScene = 0;

const state = {
  scene1Ready: false,
  scene2CanAdvance: false,
  scene3Scale: 1,
  scene4Phase: 0,
  scene4CanAdvance: false,
  scene5Mode: null,
  scene5CanAdvance: false,
  scene6Step: 0,
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sound = {
  ctx: null,
  started: false,
  musicTimer: null,
  ensure() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  beep(freq = 520, duration = 0.08, type = 'sine', gain = 0.08) {
    this.ensure();
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    o.connect(g);
    g.connect(this.ctx.destination);
    const now = this.ctx.currentTime;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    o.start(now);
    o.stop(now + duration);
  },
  click() {
    this.beep(640, 0.05, 'triangle', 0.05);
  },
  success() {
    this.beep(680, 0.08, 'sine', 0.07);
    setTimeout(() => this.beep(880, 0.11, 'triangle', 0.06), 70);
  },
  sad() {
    this.beep(250, 0.15, 'sawtooth', 0.06);
  },
  celebration() {
    [720, 820, 930, 1120].forEach((f, i) => {
      setTimeout(() => this.beep(f, 0.09, 'square', 0.05), i * 60);
    });
  },
  startMusic() {
    if (this.started) return;
    this.started = true;
    this.ensure();

    const notes = [261.63, 293.66, 329.63, 392.0, 349.23, 293.66];
    let i = 0;
    this.musicTimer = setInterval(() => {
      const base = notes[i % notes.length];
      this.beep(base, 0.45, 'sine', 0.018);
      this.beep(base / 2, 0.5, 'triangle', 0.01);
      i += 1;
    }, 520);
  },
};

function showScene(index) {
  scenes.forEach((s, i) => s.classList.toggle('active', i === index));
  currentScene = index;
  sound.click();

  if (index === 2) {
    startFloatingYes();
  }
  if (index === 3) {
    setupScene3Grow();
  }
}

function nextScene() {
  if (currentScene < scenes.length - 1) {
    showScene(currentScene + 1);
  }
}

function spawnConfetti(x = window.innerWidth / 2, y = window.innerHeight / 2) {
  const zone = document.getElementById('confetti-zone');
  const emojis = ['🎉', '🎊', '🥳', '✨', '💖', '🎂'];
  for (let i = 0; i < 40; i += 1) {
    const conf = document.createElement('div');
    conf.className = 'confetti';
    conf.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    conf.style.left = `${x}px`;
    conf.style.top = `${y}px`;
    conf.style.setProperty('--dx', `${Math.random() * 600 - 300}px`);
    conf.style.setProperty('--dy', `${Math.random() * 480 - 240}px`);
    zone.appendChild(conf);
    setTimeout(() => conf.remove(), 1500);
  }
}

const countdownBtn = document.getElementById('start-countdown');
const countdownEl = document.getElementById('countdown');
const burstMessage = document.getElementById('burst-message');
countdownBtn.addEventListener('click', async (e) => {
  e.stopPropagation();
  sound.success();
  countdownBtn.disabled = true;
  countdownBtn.style.opacity = 0.65;

  for (let n = 3; n >= 1; n -= 1) {
    countdownEl.textContent = String(n);
    sound.beep(360 + n * 80, 0.12, 'triangle', 0.07);
    await sleep(1000);
  }

  countdownEl.textContent = '0';
  await sleep(180);
  countdownEl.textContent = '';
  burstMessage.classList.remove('hidden');
  spawnConfetti();
  sound.celebration();
  state.scene1Ready = true;
});

let floatTimer = null;
function startFloatingYes() {
  const floatingYes = document.getElementById('floating-yes');
  if (floatTimer) clearInterval(floatTimer);

  floatTimer = setInterval(() => {
    const x = Math.random() * 80 + 10;
    const y = Math.random() * 62 + 12;
    floatingYes.style.left = `${x}%`;
    floatingYes.style.top = `${y}%`;
  }, 750);
}

const floatingYesBtn = document.getElementById('floating-yes');
const fixedNoBtn = document.getElementById('fixed-no');
const pleaseState = document.getElementById('please-state');
const controls2 = document.getElementById('scene2-controls');
const pleaseCloud = document.getElementById('please-cloud');
const rescueYes = document.getElementById('rescue-yes');
const longMessage = document.getElementById('long-message');

floatingYesBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  sound.success();
  controls2.classList.add('hidden');
  longMessage.classList.remove('hidden');
  state.scene2CanAdvance = true;
});

fixedNoBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  sound.sad();
  controls2.classList.add('hidden');
  pleaseState.classList.remove('hidden');

  pleaseCloud.innerHTML = '';
  for (let i = 0; i < 26; i += 1) {
    const p = document.createElement('span');
    p.className = 'please-word';
    p.textContent = 'Please';
    p.style.left = `${Math.random() * 90}%`;
    p.style.top = `${Math.random() * 88}%`;
    p.style.transform = `rotate(${Math.random() * 34 - 17}deg)`;
    pleaseCloud.appendChild(p);
  }
});

rescueYes.addEventListener('click', (e) => {
  e.stopPropagation();
  sound.success();
  nextScene();
});

let scene3Timer = null;
function setupScene3Grow() {
  const y = document.getElementById('special-yes');
  state.scene3Scale = 1;
  y.style.transform = 'scale(1)';
  if (scene3Timer) clearInterval(scene3Timer);

  scene3Timer = setInterval(() => {
    state.scene3Scale *= 2;
    y.style.transform = `scale(${Math.min(state.scene3Scale, 4)})`;
    if (state.scene3Scale >= 4) clearInterval(scene3Timer);
  }, 1000);
}

document.getElementById('special-no').addEventListener('click', (e) => {
  e.stopPropagation();
  sound.sad();
});

document.getElementById('special-yes').addEventListener('click', (e) => {
  e.stopPropagation();
  sound.success();
  nextScene();
});

const galleryStage = document.getElementById('gallery-stage');
const heartWrap = document.getElementById('heart-photo-wrap');
const newPhotoPop = document.getElementById('new-photo-pop');
const nazarZone = document.getElementById('nazar-zone');

const externalPhotoFolder = 'file:///C:/Users/PRITAM/Desktop/Priyanki/';
const externalPhotoNames = [
  'IMG_20250502_003156.jpg',
  'IMG-20250913-WA0022.jpg',
  '20250226212407198.jpeg',
  '20250501184627041.jpeg',
  '20250501210736530.jpeg',
  'IMG_20250220_152848.jpg',
  'IMG_20250220_153755_253.webp',
  'IMG_20250322_141355.jpg',
  'IMG_20250502_225449.jpg',
  'IMG_20250502_230626.jpg',
  'IMG_20250517_183518.jpg',
  'IMG_20250920_161127.jpg',
  'IMG_20250920_173654.jpg',
  'IMG_20251122_141846_753.webp',
  'IMG_20251222_154455.jpg',
  'IMG_20251222_181217.jpg',
  'IMG_20260115_153103_612.jpg',
  'IMG_20260201_003424_768.jpg',
  'IMG_20260328_000819_257.jpg',
  'IMG-20241212-WA0006.jpg',
  'IMG-20260323-WA0015.jpg',
  'Screenshot_2025-06-05-12-11-29-247_com.google.android.apps.photos.jpg',
  'IMG-20251229-WA0202.jpg',
  'IMG-20250220-WA0002.jpg',
];

const fallbackPhotoSources = [
  'assets/photos/photo1.jpg',
  'assets/photos/photo2.jpg',
  'assets/photos/photo3.jpg',
  'assets/photos/photo4.jpg',
  'assets/photos/photo5.jpg',
  'assets/photos/photo6.jpg',
  'assets/photos/photo7.jpg',
  'assets/photos/photo8.jpg',
  'assets/photos/photo9.jpg',
  'assets/photos/photo10.jpg',
  'assets/photos/photo11.jpg',
  'assets/photos/photo12.jpg',
];

const photoSources = externalPhotoNames.map(
  (name) => `${externalPhotoFolder}${encodeURIComponent(name)}`,
);

function buildHeartGallery() {
  heartWrap.innerHTML = '';
  nazarZone.innerHTML = '';

  const count = 18;
  const cx = 50;
  const cy = 48;
  const size = Math.min(window.innerWidth, window.innerHeight) * 0.015;

  for (let i = 0; i < count; i += 1) {
    const t = (Math.PI * 2 * i) / count;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

    const card = document.createElement('div');
    card.className = 'photo-card';
    card.style.left = `${cx + x * size * 0.28}%`;
    card.style.top = `${cy + y * size * 0.35}%`;

    const src = photoSources[i % photoSources.length];
    const fallbackSrc = fallbackPhotoSources[i % fallbackPhotoSources.length];
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Memory photo';
    img.onerror = () => {
      if (img.dataset.fallbackTried === '1') {
        img.remove();
        const fallback = document.createElement('div');
        fallback.className = 'photo-fallback';
        fallback.textContent = '📸';
        card.appendChild(fallback);
        return;
      }
      img.dataset.fallbackTried = '1';
      img.src = fallbackSrc;
    };
    card.appendChild(img);
    heartWrap.appendChild(card);
  }

  for (let i = 0; i < 45; i += 1) {
    const n = document.createElement('span');
    n.className = 'nazar';
    n.textContent = '🧿';
    n.style.left = `${Math.random() * 95}%`;
    n.style.top = `${Math.random() * 95}%`;
    n.style.animationDelay = `${Math.random() * 2}s`;
    nazarZone.appendChild(n);
  }
}

async function breakHeartAndPop() {
  const cards = [...heartWrap.querySelectorAll('.photo-card')];
  cards.forEach((c, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    c.style.transform = `translate(${side * (90 + Math.random() * 120)}px, ${Math.random() * 200 - 100}px) rotate(${side * (10 + Math.random() * 24)}deg)`;
    c.style.opacity = '0';
  });

  await sleep(700);
  const img = document.createElement('img');
  img.src = photoSources[0];
  img.alt = 'Special photo';
  img.onerror = () => {
    if (img.dataset.fallbackTried === '1') {
      img.remove();
      const fallback = document.createElement('div');
      fallback.className = 'photo-fallback';
      fallback.textContent = '💖';
      newPhotoPop.appendChild(fallback);
      return;
    }
    img.dataset.fallbackTried = '1';
    img.src = fallbackPhotoSources[0];
  };

  newPhotoPop.innerHTML = '';
  newPhotoPop.appendChild(img);
  newPhotoPop.classList.remove('hidden');
  newPhotoPop.classList.add('show');
  sound.celebration();
  state.scene4CanAdvance = true;
}

const bondNo = document.getElementById('bond-no');
const bondYes = document.getElementById('bond-yes');
const bondBtns = document.getElementById('bond-buttons');
const bondNoState = document.getElementById('bond-no-state');
const bondYesState = document.getElementById('bond-yes-state');
const bondFace = document.getElementById('bond-face');
const loveMsg = document.getElementById('love-msg');
const glossyCongrats = document.getElementById('glossy-congrats');
const spawnLayer = document.getElementById('spawn-yes-layer');

bondNo.addEventListener('click', (e) => {
  e.stopPropagation();
  sound.sad();
  state.scene5Mode = 'no';
  bondBtns.classList.add('hidden');
  bondNoState.classList.remove('hidden');
});

bondYes.addEventListener('click', (e) => {
  e.stopPropagation();
  sound.success();
  state.scene5Mode = 'yes';
  bondBtns.classList.add('hidden');
  bondYesState.classList.remove('hidden');
  rainCelebration();
  state.scene5CanAdvance = true;
});

function rainCelebration() {
  const holder = document.getElementById('falling-celebration');
  holder.innerHTML = '';
  const em = ['🎉', '😃', '🥳'];
  for (let i = 0; i < 24; i += 1) {
    const p = document.createElement('span');
    p.className = 'fall';
    p.textContent = em[i % em.length];
    p.style.left = `${Math.random() * 96}%`;
    p.style.animationDelay = `${Math.random() * 0.8}s`;
    holder.appendChild(p);
    setTimeout(() => p.remove(), 2200);
  }
}

function spawnYesAt(x, y) {
  const btn = document.createElement('button');
  btn.className = 'btn yes spawned-yes';
  btn.textContent = 'Yes';
  btn.style.left = `${x - 40}px`;
  btn.style.top = `${y - 22}px`;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.success();
    state.scene5CanAdvance = true;
    nextScene();
  });
  spawnLayer.appendChild(btn);
}

document.addEventListener('click', async (e) => {
  if (!sound.started) sound.startMusic();

  const active = scenes[currentScene];

  if (currentScene === 0) {
    nextScene();
    return;
  }

  if (currentScene === 1) {
    if (state.scene1Ready) nextScene();
    return;
  }

  if (currentScene === 2) {
    if (state.scene2CanAdvance) nextScene();
    return;
  }

  if (currentScene === 4) {
    if (state.scene4Phase === 0) {
      document.getElementById('gallery-tap-hint').classList.add('hidden');
      galleryStage.classList.remove('hidden');
      buildHeartGallery();
      state.scene4Phase = 1;
      await sleep(1800);
      breakHeartAndPop();
      return;
    }
    if (state.scene4CanAdvance) {
      nextScene();
    }
    return;
  }

  if (currentScene === 5 && state.scene5Mode === 'no') {
    if (state.scene5CanAdvance) {
      nextScene();
      return;
    }

    const rect = active.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const inTopLeft = localX < rect.width * 0.24 && localY < rect.height * 0.22;

    if (inTopLeft) {
      loveMsg.classList.remove('hidden');
      sound.beep(760, 0.18, 'triangle', 0.06);
      return;
    }

    bondFace.textContent = '😃';
    if (!glossyCongrats.classList.contains('show')) {
      glossyCongrats.classList.remove('hidden');
      glossyCongrats.classList.add('show');
      sound.success();
    }
    spawnYesAt(localX, localY);
    state.scene5CanAdvance = true;
    return;
  }

  if (currentScene === 5) {
    if (state.scene5CanAdvance) nextScene();
    return;
  }

  if (currentScene === 6) {
    const finalText = document.getElementById('final-text');
    state.scene6Step += 1;
    if (state.scene6Step === 1) {
      finalText.textContent = 'See you soon';
    } else if (state.scene6Step === 2) {
      finalText.textContent = 'Tata';
    }
    sound.success();
  }
});

window.addEventListener('resize', () => {
  if (currentScene === 4 && state.scene4Phase > 0) {
    buildHeartGallery();
  }
});
