/* ==================== 1. KONFIGURASI UTAMA ==================== */
const CONFIG = {
  coupleTitle: "jess & chihaya's love quiz",

  quizQuestions: [
    {
      question: "who made the first move?",
      options: ["jess, obviously", "chihaya, surprisingly", "both, but neither would admit it"],
      correctIndex: 0
    },
    {
      question: "who’s more likely to ask for a call?",
      options: ["jess", "chihaya", "whoever misses the other first"],
      correctIndex: 0
    },
    {
      question: "who’s more obsessed with the other?",
      options: ["jess", "chihaya", "both, respectfully"],
      correctIndex: 2
    },
    {
      question: "what does jess love most about chihaya?",
      options: ["her pretty little face", "her terribly amusing personality", "the whole damn woman"],
      correctIndex: 2
    },
    {
      question: "what’s jess’s favourite title?",
      options: ["sir", "handsome", "chihaya sei’s bf" ],
      correctIndex: 2
    }
  ],

  memories: [
    {
      num: "01",
      title: "strictly casual, allegedly",
      image: "assets/image/1.jpg",
      description: "our first picture together. an awful lot of chemistry for two people who weren’t dating."
    },
    {
      num: "02",
      title: "signed, sealed, official",
      image: "assets/image/2.jpg",
      description: "got u flowers, got myself a girlfriend. rather good deal on my end."
    },
    {
      num: "03",
      title: "staying the night",
      image: "assets/image/3.jpg",
      description: "turns out saying gn is a hell of a lot nicer with u beside me."
    },
    {
      num: "04",
      title: "a very sei xmas",
      image: "assets/image/4.jpg",
      description: "first christmas with my girl. could get used to spending every dec like this."
    }
  ],

  letter: {
    salutation: "to the girl who got me,",
    body: `happy first month, my baby.

      took us a bloody while to get here, didn’t it? all that messing ab just to end up being each other’s anyway hahaha. can’t complain tho, being ur man suits me quite well.

      reckon u’ve got me a little softer than intended. got a grown man smiling at his phone and staying up late just to hear you yap ab whatever’s on ur mind. damn shame, really.

      on a serious note, it’s been lovely having u around sayang. wouldn’t trade what we’ve got for anything. there’s still plenty of u to get to know, plenty of things to do together, and hopefully a hell of a lot more months to celebrate.

      love u, baby. more than my ego would ordinarily allow me to admit.

      yours, officially this time,
      jv.`
  }
};

/* ==================== 2. AUDIO ENGINE (Web Audio API) ==================== */
class ArcadeAudio {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('arcade_muted') === 'true';
    this.updateIcon();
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

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('arcade_muted', String(this.muted));
    this.updateIcon();

    const bgm = document.getElementById('bg-music');
    if (bgm) {
      if (this.muted) {
        bgm.pause();
      } else if (bgm.currentTime > 0) {
        bgm.play().catch(() => {});
      }
    }
  }

  updateIcon() {
    const icon = document.getElementById('audio-icon');
    if (icon) icon.textContent = this.muted ? '🔇' : '🔊';
  }

  playTone(freq, duration, type = 'square', startTimeOffset = 0, volume = 0.08) {
    if (this.muted) return;
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTimeOffset);

    gain.gain.setValueAtTime(volume, this.ctx.currentTime + startTimeOffset);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startTimeOffset + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(this.ctx.currentTime + startTimeOffset);
    osc.stop(this.ctx.currentTime + startTimeOffset + duration);
  }

  playClick() {
    this.playTone(520, 0.08, 'triangle', 0, 0.09);
  }

  playCoin() {
    this.playTone(987.77, 0.09, 'square', 0, 0.07);
    this.playTone(1318.51, 0.28, 'square', 0.08, 0.07);
  }

  playCorrect() {
    this.playTone(523.25, 0.09, 'triangle', 0, 0.1);
    this.playTone(659.25, 0.09, 'triangle', 0.08, 0.1);
    this.playTone(783.99, 0.18, 'triangle', 0.16, 0.1);
  }

  playWrong() {
    this.playTone(220, 0.14, 'sawtooth', 0, 0.06);
    this.playTone(185, 0.22, 'sawtooth', 0.12, 0.06);
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.playTone(n, 0.16, 'triangle', idx * 0.1, 0.09));
  }

  playGiftOpen() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((n, idx) => this.playTone(n, 0.22, 'triangle', idx * 0.09, 0.09));
  }

  startBgMusic() {
    const bgm = document.getElementById('bg-music');
    if (!bgm || this.muted) return;
    bgm.volume = 0.3;
    bgm.play().catch(() => {});
  }

  stopBgMusic() {
    const bgm = document.getElementById('bg-music');
    if (!bgm) return;
    bgm.pause();
  }
}

const audio = new ArcadeAudio();

/* ==================== 3. DEKORASI & EFEK PARTIKEL ==================== */
function spawnBackgroundParticles() {
  const container = document.getElementById('bg-decor');
  if (!container) return;

  const symbols = ['♥', '★', '✦', '·'];
  const colors = ['#FFB7CE', '#FF8FAB', '#E63950', '#F4C95D'];

  for (let i = 0; i < 16; i++) {
    const el = document.createElement('span');
    el.className = 'floating-particle';
    el.textContent = symbols[i % symbols.length];
    el.style.left = `${Math.random() * 100}%`;
    el.style.fontSize = `${10 + Math.random() * 14}px`;
    el.style.color = colors[i % colors.length];
    el.style.animationDuration = `${10 + Math.random() * 14}s`;
    el.style.animationDelay = `${Math.random() * 8}s`;
    container.appendChild(el);
  }
}

function spawnHeartBurst(originEl, count = 8) {
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'burst-heart';
    heart.textContent = '♥';
    heart.style.left = `${cx}px`;
    heart.style.top = `${cy}px`;

    const angle = (Math.PI * 2 * i) / count;
    const dist = 48 + Math.random() * 44;
    heart.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    heart.style.setProperty('--ty', `${Math.sin(angle) * dist - 20}px`);

    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 950);
  }
}

/* ==================== 4. SCENE MANAGEMENT ==================== */
function goToScene(targetId) {
  const current = document.querySelector('.scene.active');
  const next = document.getElementById(targetId);
  if (!next || current === next) return;

  const activateNext = () => {
    next.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (targetId === 'scene-03' || targetId === 'scene-04') {
      audio.startBgMusic();
    }
  };

  if (current) {
    current.classList.add('exiting');
    setTimeout(() => {
      current.classList.remove('active', 'exiting');
      activateNext();
    }, 380);
  } else {
    activateNext();
  }
}

/* ==================== 5. LOGIKA SCENE 02: THE LOVE QUIZ ==================== */
const quizState = {
  currentIndex: 0,
  score: 0,
  answeredCorrectly: false
};

function initQuiz() {
  quizState.currentIndex = 0;
  quizState.score = 0;
  quizState.answeredCorrectly = false;

  document.getElementById('quiz-score').textContent = '0';
  document.getElementById('quiz-card').classList.remove('hidden');
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('ticket-printer').classList.remove('printing');
  renderQuestion();
}

function renderQuestion() {
  const total = CONFIG.quizQuestions.length;
  const q = CONFIG.quizQuestions[quizState.currentIndex];
  quizState.answeredCorrectly = false;

  document.getElementById('question-num').textContent = quizState.currentIndex + 1;
  document.getElementById('question-text').textContent = q.question;
  document.getElementById('guide-speech').textContent = "Pick the right answer to earn 100 ♥ points!";

  const progressPct = (quizState.currentIndex / total) * 100;
  document.getElementById('quiz-progress').style.width = `${progressPct}%`;

  const feedbackEl = document.getElementById('quiz-feedback');
  feedbackEl.textContent = '';
  feedbackEl.className = 'quiz-feedback';

  document.getElementById('btn-next-question').classList.add('hidden');

  const optionsList = document.getElementById('options-list');
  optionsList.innerHTML = '';

  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = optText;
    btn.addEventListener('click', () => handleAnswer(idx, btn));
    optionsList.appendChild(btn);
  });
}

function handleAnswer(selectedIndex, btnEl) {
  if (quizState.answeredCorrectly) return;

  const q = CONFIG.quizQuestions[quizState.currentIndex];
  const feedbackEl = document.getElementById('quiz-feedback');
  const guideSpeech = document.getElementById('guide-speech');

  if (selectedIndex === q.correctIndex) {
    quizState.answeredCorrectly = true;
    quizState.score += 100;
    document.getElementById('quiz-score').textContent = quizState.score;

    btnEl.classList.add('correct');
    document.querySelectorAll('.option-btn').forEach(b => (b.disabled = true));

    feedbackEl.textContent = 'CORRECT! +100 ♥';
    feedbackEl.className = 'quiz-feedback is-correct';
    guideSpeech.textContent = 'Yay! You know us so well!';
    audio.playCorrect();
    spawnHeartBurst(btnEl, 10);

    const progressPct = ((quizState.currentIndex + 1) / CONFIG.quizQuestions.length) * 100;
    document.getElementById('quiz-progress').style.width = `${progressPct}%`;

    setTimeout(() => {
      if (quizState.currentIndex < CONFIG.quizQuestions.length - 1) {
        quizState.currentIndex += 1;
        renderQuestion();
      } else {
        showQuizResult();
      }
    }, 1200);
  } else {
    btnEl.classList.remove('wrong');
    void btnEl.offsetWidth;
    btnEl.classList.add('wrong');

    feedbackEl.textContent = 'OOPS! TRY AGAIN!';
    feedbackEl.className = 'quiz-feedback is-wrong';
    guideSpeech.textContent = 'Hmm, not quite—give it another try!';
    audio.playWrong();
  }
}

function showQuizResult() {
  document.getElementById('quiz-card').classList.add('hidden');
  document.getElementById('quiz-result').classList.remove('hidden');
  document.getElementById('final-score').textContent = quizState.score;
  audio.playLevelComplete();
  spawnHeartBurst(document.getElementById('quiz-result'), 14);
}

/* ==================== 5B. LOGIKA SCENE 03: MEMORY COLLECTION ==================== */
function renderMemoryCards() {
  const grid = document.getElementById('memory-grid');
  if (!grid) return;

  grid.innerHTML = '';
  CONFIG.memories.forEach((mem) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'memory-card';

    const thumbContent = mem.image
      ? `<img src="${mem.image}" alt="${mem.title}">`
      : `<span>${mem.emoji || '♥'}</span>`;

    card.innerHTML = `
      <div class="card-thumb">${thumbContent}</div>
      <div class="card-num">${mem.num}</div>
      <div class="card-title">${mem.title}</div>
    `;

    card.addEventListener('click', () => openMemoryModal(mem));
    grid.appendChild(card);
  });
}

function openMemoryModal(mem) {
  audio.playClick();
  const modal = document.getElementById('memory-modal');
  const img = document.getElementById('modal-img');
  const placeholder = document.getElementById('modal-placeholder');

  document.getElementById('modal-num').textContent = mem.num;
  document.getElementById('modal-title').textContent = mem.title;
  document.getElementById('modal-desc').textContent = mem.description;

  if (mem.image) {
    img.src = mem.image;
    img.classList.remove('hidden');
    placeholder.classList.add('hidden');
  } else {
    img.classList.add('hidden');
    placeholder.textContent = mem.emoji || '♥';
    placeholder.classList.remove('hidden');
  }

  modal.classList.remove('hidden');
}

function closeMemoryModal() {
  audio.playClick();
  document.getElementById('memory-modal').classList.add('hidden');
}

/* ==================== 5C. LOGIKA SCENE 04: THE FINAL GIFT ==================== */
function renderLetterContent() {
  const salEl = document.getElementById('letter-salutation');
  const bodyEl = document.getElementById('letter-body');
  if (salEl) salEl.textContent = CONFIG.letter.salutation;
  if (bodyEl) bodyEl.textContent = CONFIG.letter.body;
}

function spawnHeartConfetti(count = 36) {
  const layer = document.getElementById('confetti-layer');
  if (!layer) return;

  const symbols = ['♥', '★', '✦', '♡'];
  const colors = ['#E63950', '#FF8FAB', '#FFB7CE', '#F4C95D'];

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.textContent = symbols[i % symbols.length];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.fontSize = `${12 + Math.random() * 14}px`;
    piece.style.color = colors[i % colors.length];
    piece.style.animationDuration = `${2.8 + Math.random() * 2.4}s`;
    piece.style.animationDelay = `${Math.random() * 0.9}s`;
    layer.appendChild(piece);

    setTimeout(() => piece.remove(), 6000);
  }
}

function resetGiftScene() {
  const stage = document.getElementById('gift-stage');
  const boxArea = document.getElementById('gift-box-area');
  const box = document.getElementById('gift-box');
  const letter = document.getElementById('letter-container');
  const confetti = document.getElementById('confetti-layer');

  if (stage) stage.classList.remove('hidden');
  if (letter) letter.classList.add('hidden');
  if (boxArea) boxArea.classList.remove('ribbon-off', 'lid-open', 'opening', 'env-rise', 'env-open');
  if (box) box.classList.remove('shake');
  if (confetti) confetti.innerHTML = '';
}

/* ==================== 6. INISIALISASI EVENT ==================== */
document.addEventListener('DOMContentLoaded', () => {
  spawnBackgroundParticles();
  renderMemoryCards();
  renderLetterContent();

  // Audio toggle
  const audioToggle = document.getElementById('audio-toggle');
  if (audioToggle) {
    audioToggle.addEventListener('click', () => {
      audio.toggleMute();
      if (!audio.muted) audio.playClick();
    });
  }

  // Scene 01 -> Scene 02
  const startBtn = document.getElementById('btn-start-game');
  const coinAnim = document.getElementById('coin-anim');
  let isStarting = false;

  if (startBtn) {
    startBtn.addEventListener('click', () => {
      if (isStarting) return;
      isStarting = true;

      audio.playCoin();
      coinAnim.classList.remove('inserting');
      void coinAnim.offsetWidth;
      coinAnim.classList.add('inserting');

      setTimeout(() => {
        initQuiz();
        goToScene('scene-02');
        isStarting = false;
      }, 900);
    });
  }

  // Scene 02 -> Scene 03 (Animasi Tiket)
  const unlockBtn = document.getElementById('btn-unlock-memories');
  let isPrinting = false;
  if (unlockBtn) {
    unlockBtn.addEventListener('click', () => {
      if (isPrinting) return;
      isPrinting = true;
      audio.playCoin();

      const printer = document.getElementById('ticket-printer');
      printer.classList.add('printing');

      setTimeout(() => {
        goToScene('scene-03');
        isPrinting = false;
      }, 1250);
    });
  }

  // Tutup modal album Scene 03
  const closeModalBtn = document.getElementById('btn-close-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeMemoryModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeMemoryModal);

  // Scene 03 -> Scene 04 (Animasi Pintu Arcade)
  const nextLevelBtn = document.getElementById('btn-next-level');
  let isOpeningDoor = false;
  if (nextLevelBtn) {
    nextLevelBtn.addEventListener('click', () => {
      if (isOpeningDoor) return;
      isOpeningDoor = true;
      audio.playLevelComplete();

      const doors = document.getElementById('arcade-doors');
      doors.classList.remove('hidden', 'open');
      void doors.offsetWidth;

      setTimeout(() => {
        goToScene('scene-04');
        doors.classList.add('open');
      }, 900);

      setTimeout(() => {
        doors.classList.add('hidden');
        doors.classList.remove('open');
        isOpeningDoor = false;
      }, 1750);
    });
  }

  // Buka hadiah Scene 04
  const openGiftBtn = document.getElementById('btn-open-gift');
  let isOpeningGift = false;
  if (openGiftBtn) {
    openGiftBtn.addEventListener('click', () => {
      if (isOpeningGift) return;
      isOpeningGift = true;
      audio.playGiftOpen();

      const boxArea = document.getElementById('gift-box-area');
      const box = document.getElementById('gift-box');
      const stage = document.getElementById('gift-stage');
      const letter = document.getElementById('letter-container');

      box.classList.add('shake');

      setTimeout(() => boxArea.classList.add('ribbon-off'), 650);
      setTimeout(() => boxArea.classList.add('lid-open', 'opening'), 1150);
      setTimeout(() => boxArea.classList.add('env-rise'), 1600);
      setTimeout(() => boxArea.classList.add('env-open'), 2250);

      setTimeout(() => {
        stage.classList.add('hidden');
        letter.classList.remove('hidden');
        audio.playLevelComplete();
        spawnHeartConfetti(40);
        isOpeningGift = false;
      }, 2900);
    });
  }

  // Tombol PLAY AGAIN
  const playAgainBtn = document.getElementById('btn-play-again');
  if (playAgainBtn) {
    playAgainBtn.addEventListener('click', () => {
      audio.playClick();
      const bgm = document.getElementById('bg-music');
      if (bgm) {
        bgm.pause();
        bgm.currentTime = 0;
      }
      resetGiftScene();
      goToScene('scene-01');
    });
  }
});