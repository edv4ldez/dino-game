// Simple Dino runner using your `my-face.jpeg` as the player sprite.
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = canvas.width;
const H = canvas.height;

// Config
const GROUND_Y = H - 40;
const GRAVITY = 0.9;
const SPAWN_INTERVAL_START = 1400; // ms

// Player
const player = {
  x: 60,
  y: GROUND_Y - 48,
  w: 48,
  h: 48,
  vy: 0,
  onGround: true,
  jumpStrength: -15,
  img: new Image(),
  imgLoaded: false,
};
player.img.src = "my-face.jpeg";
player.img.onload = () => {
  player.imgLoaded = true;
};
player.img.onerror = () => {
  console.warn("Failed to load my-face.jpeg — using fallback.");
};

let obstacles = [];
let lastSpawn = 0;
let spawnInterval = SPAWN_INTERVAL_START;
let lastTime = performance.now();
let running = true;
let score = 0;
let best = 0;

function reset() {
  obstacles = [];
  lastSpawn = 0;
  spawnInterval = SPAWN_INTERVAL_START;
  score = 0;
  player.y = GROUND_Y - player.h;
  player.vy = 0;
  player.onGround = true;
  running = true;
  lastTime = performance.now();
}

function spawnObstacle() {
  // Smaller obstacles: reduce height and width ranges to make them easier to avoid
  const h = 18 + Math.random() * 16; // 18..34 px height (previously up to ~60)
  const w = 14 + Math.random() * 12; // 14..26 px width (previously up to ~40)
  obstacles.push({ x: W + 10, y: GROUND_Y - h, w, h });
}

function update(dt) {
  if (!running) return;
  // player physics
  player.vy += GRAVITY * (dt / 16);
  player.y += player.vy * (dt / 16);
  if (player.y >= GROUND_Y - player.h) {
    player.y = GROUND_Y - player.h;
    player.vy = 0;
    player.onGround = true;
  } else {
    player.onGround = false;
  }

  // obstacles
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    o.x -= 200 * (dt / 1000); // 200 px/sec
    if (o.x + o.w < -50) obstacles.splice(i, 1);
  }

  // spawn
  lastSpawn += dt;
  if (lastSpawn > spawnInterval) {
    spawnObstacle();
    lastSpawn = 0;
    // slightly increase minimum spacing and reduce difficulty ramp a bit
    spawnInterval = Math.max(750, spawnInterval * 0.997);
  }

  // score
  score += dt * 0.01;
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

function checkCollisions() {
  const pBox = { x: player.x, y: player.y, w: player.w, h: player.h };
  for (const o of obstacles) {
    if (rectsOverlap(pBox, o)) {
      running = false;
      best = Math.max(best, Math.floor(score));
      break;
    }
  }
}

function draw() {
  // clear
  ctx.clearRect(0, 0, W, H);

  // sky
  ctx.fillStyle = "#f7f7f7";
  ctx.fillRect(0, 0, W, H);

  // ground
  ctx.fillStyle = "#666";
  ctx.fillRect(0, GROUND_Y, W, 2);

  // player (your face)
  if (player.imgLoaded) {
    ctx.drawImage(player.img, player.x, player.y, player.w, player.h);
  } else {
    // fallback: rounded square with eyes
    ctx.fillStyle = "#222";
    roundRect(ctx, player.x, player.y, player.w, player.h, 6, true, false);
    ctx.fillStyle = "#fff";
    ctx.fillRect(player.x + 10, player.y + 12, 6, 6);
    ctx.fillRect(player.x + 30, player.y + 12, 6, 6);
  }

  // obstacles
  ctx.fillStyle = "#2b2b2b";
  for (const o of obstacles) {
    roundRect(ctx, o.x, o.y, o.w, o.h, 4, true, false);
  }

  // score
  ctx.fillStyle = "#222";
  ctx.font = "16px Segoe UI, Arial";
  ctx.fillText("Score: " + Math.floor(score), W - 140, 30);
  ctx.fillText("Best: " + best, W - 140, 50);

  if (!running) {
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff";
    ctx.font = "20px Segoe UI, Arial";
    ctx.fillText("Game Over — press R to restart", W / 2 - 140, H / 2);
  }
}

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  if (typeof r === "undefined") r = 5;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

// main loop
function loop(ts) {
  const dt = ts - lastTime;
  lastTime = ts;
  update(dt);
  checkCollisions();
  draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// input
window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") {
    if (player.onGround) {
      player.vy = player.jumpStrength;
      player.onGround = false;
    }
    e.preventDefault();
  }
  if (e.key === "r" || e.key === "R") {
    reset();
  }
});

// touch support
let touchStartY = null;
window.addEventListener("touchstart", (e) => {
  touchStartY = e.touches[0].clientY;
});
window.addEventListener("touchend", (e) => {
  if (player.onGround) {
    player.vy = player.jumpStrength;
    player.onGround = false;
  }
});

// initial reset
reset();
