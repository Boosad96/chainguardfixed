import { BirdFlock } from './birds.js';
// CSS loaded via index.html

// --- 1. Audio System (Web Audio API - Rain Synth) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let rainSource = null;
let gainNode = null;
let lastOut = 0;

function createRainNoise() {
  const bufferSize = 2 * audioCtx.sampleRate;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    output[i] = (lastOut + (0.02 * white)) / 1.02;
    lastOut = output[i];
    output[i] *= 3.5; // Gain compensation
  }
  return buffer;
}
const rainBuffer = createRainNoise();

function toggleRain(play) {
  if (play) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    rainSource = audioCtx.createBufferSource();
    rainSource.buffer = rainBuffer;
    rainSource.loop = true;

    // Lowpass filter for "muffled rain" sound
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;

    gainNode = audioCtx.createGain();
    gainNode.gain.value = 0.15; // Volume

    rainSource.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    rainSource.start();
  } else {
    if (rainSource) rainSource.stop();
    rainSource = null;
  }
}

// Audio UI
const playBtn = document.querySelector('.play-btn');
const playIcon = playBtn.querySelector('i');
const progressBar = document.querySelector('.progress-fill');
const albumArt = document.querySelector('.album-art i');
let isPlaying = false;
let audioProgress = 35;

playBtn.addEventListener('click', () => {
  isPlaying = !isPlaying;
  toggleRain(isPlaying);

  if (isPlaying) {
    playIcon.classList.replace('ph-play-fill', 'ph-pause-fill');
    playBtn.style.transform = "scale(1.1)";
    animateAudio();
    albumArt.classList.replace('ph-waves', 'ph-music-notes');
  } else {
    playIcon.classList.replace('ph-pause-fill', 'ph-play-fill');
    playBtn.style.transform = "scale(1)";
    albumArt.classList.replace('ph-music-notes', 'ph-waves');
  }
});

function animateAudio() {
  if (!isPlaying) return;
  audioProgress += 0.05;
  if (audioProgress > 100) audioProgress = 0;
  progressBar.style.width = `${audioProgress}%`;
  requestAnimationFrame(animateAudio);
}


// --- 2. Focus Timer ---
const timerDisplay = document.querySelector('.timer');
const startBtn = document.querySelector('.action-btn');
const progressCircle = document.querySelector('.progress-ring__circle');
const radius = 54;
const circumference = 2 * Math.PI * radius;
progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
progressCircle.style.strokeDashoffset = 0;

let timeLeft = 25 * 60;
let isTimerRunning = false;
let timerInterval;

function setProgress(percent) {
  const offset = circumference - (percent / 100) * circumference;
  progressCircle.style.strokeDashoffset = offset;
}

function updateTimerDisplay() {
  const totalSeconds = 25 * 60;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerDisplay.textContent = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  const percentRemaining = (timeLeft / totalSeconds) * 100;
  setProgress(100 - percentRemaining);
}

startBtn.addEventListener('click', () => {
  if (isTimerRunning) {
    clearInterval(timerInterval);
    isTimerRunning = false;
    startBtn.textContent = "Resume Session";
  } else {
    isTimerRunning = true;
    startBtn.textContent = "Pause Session";
    timerInterval = setInterval(() => {
      if (timeLeft > 0) {
        timeLeft--;
        updateTimerDisplay();
      } else {
        clearInterval(timerInterval);
        isTimerRunning = false;
        startBtn.textContent = "Session Complete";
      }
    }, 1000);
  }
});


// --- 3. Navigation & Toasts ---

function showToast(message) {
  let toast = document.createElement('div');
  toast.className = 'glass toast';
  toast.style.cssText = `
        position: fixed; bottom: 30px; right: 30px; 
        padding: 12px 24px; border-radius: 12px;
        background: rgba(255,255,255,0.8);
        border: 1px solid white;
        box-shadow: 0 8px 20px rgba(0,0,0,0.1);
        transform: translateY(100px); opacity: 0;
        transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        display: flex; align-items: center; gap: 8px; font-weight: 500;
        z-index: 100;
        color: var(--text-primary);
    `;
  toast.innerHTML = `<i class="ph ph-check-circle" style="color: var(--accent-color)"></i> ${message}`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';
  }, 10);

  setTimeout(() => {
    toast.style.transform = 'translateY(100px)';
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

const navLinks = document.querySelectorAll('.nav-links li');
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navLinks.forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    const text = link.querySelector('span').textContent;
    showToast(`Navigated to ${text}`);
  });
});

const bellBtn = document.querySelector('.ph-bell').parentElement;
bellBtn.addEventListener('click', () => {
  showToast("No new notifications");
});

const searchBtn = document.querySelector('.ph-magnifying-glass').parentElement;
searchBtn.addEventListener('click', () => {
  showToast("Search is not connected yet");
});


// --- 4. Journal Persistence ---
const journalInput = document.querySelector('.entry-box input');
const saveBtn = document.querySelector('.save-btn');
const savedEntry = localStorage.getItem('zen_journal_last');
if (savedEntry) journalInput.placeholder = "Last: " + savedEntry;

saveBtn.addEventListener('click', () => {
  const text = journalInput.value.trim();
  if (text) {
    saveBtn.innerHTML = '<i class="ph ph-check"></i>';
    saveBtn.style.color = "var(--accent-color)";
    localStorage.setItem('zen_journal_last', text);
    showToast("Intention saved to mind");
    setTimeout(() => {
      journalInput.value = "";
      journalInput.placeholder = "Saved: " + text;
      saveBtn.innerHTML = '<i class="ph ph-arrow-right"></i>';
      saveBtn.style.color = "";
    }, 1500);
  }
});
journalInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') saveBtn.click();
});


// --- 5. Dark Mode Logic ---
const themeToggleBtn = document.querySelector('.theme-toggle');
const themeIcon = themeToggleBtn.querySelector('i');
const body = document.body;

// Check stored
const savedTheme = localStorage.getItem('zen_theme');
if (savedTheme === 'dark') {
  enableDarkMode();
}

function enableDarkMode() {
  body.classList.add('dark-mode');
  themeIcon.classList.replace('ph-moon', 'ph-sun');
  localStorage.setItem('zen_theme', 'dark');
}

function disableDarkMode() {
  body.classList.remove('dark-mode');
  themeIcon.classList.replace('ph-sun', 'ph-moon');
  localStorage.setItem('zen_theme', 'light');
}

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    if (body.classList.contains('dark-mode')) {
      disableDarkMode();
      showToast("Switched to Light Mode");
    } else {
      enableDarkMode();
      showToast("Switched to Dark Mode");
    }
  });
}


// --- 6. Bird Animation Loop ---
if (document.getElementById('bird-canvas')) {
  const flock = new BirdFlock(12);
  flock.animate();
}
