const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const overlay = document.getElementById('overlay');
const titleEl = document.getElementById('title');
const subtitleEl = document.getElementById('subtitle');
const startBtn = document.getElementById('startBtn');

// Safe storage wrapper for sandboxed iframes
let highScore = 0;
try {
  highScore = parseInt(localStorage.getItem('neonDodgerBest')) || 0;
} catch (e) {
  highScore = 0;
}
bestEl.textContent = highScore;

// ResizeObserver ensures canvas scales properly even if iframe starts hidden
let width = window.innerWidth;
let height = window.innerHeight;
function resize() {
  width = canvas.width = document.body.clientWidth || window.innerWidth;
  height = canvas.height = document.body.clientHeight || window.innerHeight;
}
new ResizeObserver(resize).observe(document.body);
resize();

let isPlaying = false;
let score = 0;
let speedMultiplier = 1;
let enemies = [];
const keys = { left: false, right: false };

const player = {
  w: 36,
  h: 36,
  x: width / 2 - 18,
  y: height - 70,
  speed: 7
};

// Focus & Keyboard controls
window.addEventListener('pointerdown', () => window.focus());
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
});
window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});

// Pointer / Touch controls
let isPointerDown = false;
canvas.addEventListener('pointerdown', (e) => {
  isPointerDown = true;
  player.x = e.clientX - player.w / 2;
});
window.addEventListener('pointermove', (e) => {
  if (isPointerDown && isPlaying) {
    player.x = e.clientX - player.w / 2;
  }
});
window.addEventListener('pointerup', () => {
  isPointerDown = false;
});

function startGame() {
  window.focus();
  resize();
  isPlaying = true;
  score = 0;
  speedMultiplier = 1;
  enemies = [];
  player.x = width / 2 - player.w / 2;
  player.y = height - 70;
  scoreEl.textContent = '0';
  overlay.style.display = 'none';
  requestAnimationFrame(loop);
}

function gameOver() {
  isPlaying = false;
  if (score > highScore) {
    highScore = score;
    bestEl.textContent = highScore;
    try {
      localStorage.setItem('neonDodgerBest', highScore);
    } catch (e) {}
  }
  titleEl.textContent = 'GAME OVER';
  subtitleEl.textContent = `Final Score: ${score}`;
  startBtn.textContent = 'PLAY AGAIN';
  overlay.style.display = 'flex';
}

function spawnEnemy() {
  const size = Math.random() * 25 + 20;
  enemies.push({
    x: Math.random() * (width - size),
    y: -size,
    w: size,
    h: size,
    speed: (Math.random() * 2.5 + 3) * speedMultiplier
  });
}

function update() {
  player.y = height - 70;
  if (keys.left) player.x -= player.speed;
  if (keys.right) player.x += player.speed;

  if (player.x < 0) player.x = 0;
  if (player.x + player.w > width) player.x = width - player.w;

  if (Math.random() < 0.045 * speedMultiplier) {
    spawnEnemy();
  }

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.y += e.speed;

    if (
      player.x < e.x + e.w &&
      player.x + player.w > e.x &&
      player.y < e.y + e.h &&
      player.y + player.h > e.y
    ) {
      gameOver();
      return;
    }

    if (e.y > height) {
      enemies.splice(i, 1);
      score += 10;
      scoreEl.textContent = score;
      speedMultiplier += 0.005;
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = '#00f0ff';
  ctx.shadowColor = '#00f0ff';
  ctx.shadowBlur = 15;
  ctx.fillRect(player.x, player.y, player.w, player.h);

  ctx.fillStyle = '#ff2a6d';
  ctx.shadowColor = '#ff2a6d';
  ctx.shadowBlur = 12;
  for (const e of enemies) {
    ctx.fillRect(e.x, e.y, e.w, e.h);
  }
  ctx.shadowBlur = 0;
}

function loop() {
  if (!isPlaying) return;
  update();
  draw();
  if (isPlaying) requestAnimationFrame(loop);
}

startBtn.addEventListener('click', startGame);
