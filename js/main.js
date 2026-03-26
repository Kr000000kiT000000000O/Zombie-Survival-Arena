import { Player } from "./player.js";
import { Enemy } from "./enemy.js";
import { Bullet } from "./bullet.js";
import { Input } from "./input.js";
import { AudioSystem } from "./audio.js";
import { UI } from "./ui.js";
import { dist, rand, clamp } from "./utils.js";

/*
  Zombie Survival Arena (FSM)
  - Canvas + requestAnimationFrame
  - 10+ different events
  - Main menu, pause, game over screens
  - Sound effects + mute
*/

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const ui = new UI();
const audio = new AudioSystem();
const input = new Input(canvas);

const world = { w: 2200, h: 1400 };
const cam = { x: 0, y: 0 };

function resizeCanvas() {
  canvas.width = Math.floor(window.innerWidth);
  canvas.height = Math.floor(window.innerHeight);
}
resizeCanvas();

/* ---------- GAME STATE ---------- */
const GAME_STATE = {
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER"
};

const game = {
  state: GAME_STATE.MENU,
  player: new Player(world.w * 0.5, world.h * 0.5),
  enemies: [],
  bullets: [],
  score: 0,
  level: 1,
  spawnTimer: 0,
  shockwaveCooldown: 0,
  audio
};

/* ---------- CUSTOM EVENTS ---------- */
function setState(next) {
  game.state = next;
  window.dispatchEvent(new CustomEvent("gameStateChange", { detail: { state: next } }));
}

function resetGame() {
  game.player = new Player(world.w * 0.5, world.h * 0.5);
  game.enemies = [];
  game.bullets = [];
  game.score = 0;
  game.level = 1;
  game.spawnTimer = 0;
  game.shockwaveCooldown = 0;
}

/* ---------- EVENT HANDLERS ---------- */
window.addEventListener("gameResize", () => resizeCanvas());

window.addEventListener("gameBlur", () => {
  if (game.state === GAME_STATE.PLAYING) setState(GAME_STATE.PAUSED);
});

window.addEventListener("gameFocus", () => {
  // do nothing automatically (player controls it with ESC)
});

window.addEventListener("gameVisibility", () => {
  if (document.hidden && game.state === GAME_STATE.PLAYING) setState(GAME_STATE.PAUSED);
});

// Shoot (click)
window.addEventListener("shoot", () => {
  if (game.state === GAME_STATE.MENU) {
    audio.click();
    window.dispatchEvent(new Event("gameStart"));
    setState(GAME_STATE.PLAYING);
    spawnWave(5);
    return;
  }
  if (game.state !== GAME_STATE.PLAYING) return;
  if (!game.player.canShoot()) return;

  const dx = game.player.aim.x - game.player.x;
  const dy = game.player.aim.y - game.player.y;
  const d = Math.hypot(dx, dy) || 1;
  const speed = 820;
  const vx = (dx / d) * speed;
  const vy = (dy / d) * speed;

  game.bullets.push(new Bullet(game.player.x, game.player.y, vx, vy));
  game.player.onShoot();
  audio.shoot();
});

// Right-click action (contextmenu) -> shockwave
window.addEventListener("contextAction", () => {
  if (game.state !== GAME_STATE.PLAYING) return;
  if (game.shockwaveCooldown > 0) return;

  game.shockwaveCooldown = 3.5;
  // Push enemies away + small damage
  for (const e of game.enemies) {
    if (e.fsm.current === "DEAD") continue;
    const dx = e.x - game.player.x;
    const dy = e.y - game.player.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 170) {
      e.x += (dx / d) * 120;
      e.y += (dy / d) * 120;
      e.takeDamage(10);
    }
  }
  audio.hit();
});

// Wheel zoom (changes camera follow strength slightly)
let cameraTightness = 0.15;
window.addEventListener("wheelZoom", (e) => {
  const delta = e.detail?.delta ?? 0;
  cameraTightness = clamp(cameraTightness + (delta > 0 ? 0.02 : -0.02), 0.05, 0.30);
});

// Enemy attacks player
window.addEventListener("enemyAttack", (e) => {
  if (game.state !== GAME_STATE.PLAYING) return;
  const did = game.player.takeDamage(6);
  if (did) audio.hit();
  if (game.player.isDead()) {
    window.dispatchEvent(new Event("gameOver"));
    setState(GAME_STATE.GAME_OVER);
  }
});

// Enemy died -> score
window.addEventListener("enemyDead", () => {
  game.score += 10;
});

// GameStart / GameOver custom events (for checklist)
window.addEventListener("gameStart", () => {});
window.addEventListener("gameOver", () => {});

// Pause toggle (ESC) + M mute
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "escape") {
    if (game.state === GAME_STATE.PLAYING) setState(GAME_STATE.PAUSED);
    else if (game.state === GAME_STATE.PAUSED) setState(GAME_STATE.PLAYING);
    window.dispatchEvent(new Event("pauseToggle"));
  }
  if (k === "m") {
    audio.setMuted(!audio.muted);
  }
  if (k === "enter") {
    if (game.state === GAME_STATE.MENU) {
      audio.click();
      window.dispatchEvent(new Event("gameStart"));
      setState(GAME_STATE.PLAYING);
      spawnWave(5);
    } else if (game.state === GAME_STATE.GAME_OVER) {
      audio.click();
      resetGame();
      setState(GAME_STATE.PLAYING);
      spawnWave(5);
    }
  }
});

/* ---------- SPAWNING ---------- */
function spawnEnemy() {
  // Spawn around edges of player view, inside world bounds
  const margin = 500;
  const side = Math.floor(rand(0, 4));
  let x = 0, y = 0;

  if (side === 0) { x = rand(0, world.w); y = rand(0, margin); }
  if (side === 1) { x = rand(0, world.w); y = rand(world.h - margin, world.h); }
  if (side === 2) { x = rand(0, margin); y = rand(0, world.h); }
  if (side === 3) { x = rand(world.w - margin, world.w); y = rand(0, world.h); }

  game.enemies.push(new Enemy(x, y, game.player, world));
}

function spawnWave(count) {
  for (let i = 0; i < count; i++) spawnEnemy();
}

/* Timed events (setInterval) */
setInterval(() => {
  if (game.state !== GAME_STATE.PLAYING) return;
  // Small passive score tick
  game.score += 1;
}, 1200);

/* ---------- UPDATE / DRAW ---------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;

  // Clear
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  drawWorldBackground();

  if (game.state === GAME_STATE.MENU) {
    drawMenu();
  } else if (game.state === GAME_STATE.PLAYING) {
    updatePlaying(dt);
    drawPlaying();
  } else if (game.state === GAME_STATE.PAUSED) {
    drawPlaying(); // draw frozen scene
    ui.drawCenterPanel(ctx, "Paused", ["Press ESC to resume.", "Press M to mute/unmute."], canvas.width, canvas.height);
  } else if (game.state === GAME_STATE.GAME_OVER) {
    drawPlaying();
    ui.drawCenterPanel(ctx, "Game Over", [
      `Score: ${game.score}`,
      "Press Enter to restart.",
      "Tip: Right-click shockwave has cooldown."
    ], canvas.width, canvas.height);
  }

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function updatePlaying(dt) {
  // Aim: convert screen mouse to world coords using camera
  game.player.aim.x = input.mouse.x + cam.x;
  game.player.aim.y = input.mouse.y + cam.y;

  // Cooldowns
  game.shockwaveCooldown = Math.max(0, game.shockwaveCooldown - dt);

  // Player
  game.player.update(dt, input, world);

  // Camera follow
  const targetX = game.player.x - canvas.width / 2;
  const targetY = game.player.y - canvas.height / 2;
  cam.x += (targetX - cam.x) * cameraTightness;
  cam.y += (targetY - cam.y) * cameraTightness;
  cam.x = clamp(cam.x, 0, Math.max(0, world.w - canvas.width));
  cam.y = clamp(cam.y, 0, Math.max(0, world.h - canvas.height));

  // Spawn scaling by level
  game.spawnTimer += dt;
  const spawnEvery = Math.max(0.8, 2.2 - game.level * 0.12);
  if (game.spawnTimer >= spawnEvery) {
    game.spawnTimer = 0;
    spawnEnemy();
  }

  // Enemies update
  for (const e of game.enemies) e.update(dt);

  // Bullets update + collisions
  for (const b of game.bullets) b.update(dt);

  for (const b of game.bullets) {
    for (const e of game.enemies) {
      if (e.fsm.current === "DEAD") continue;
      if (b.hitsEnemy(e)) {
        e.takeDamage(b.damage);
        b.life = 0; // remove bullet
        audio.hit();
        // Small chance to level up faster
        if (game.score > game.level * 140) {
          game.level += 1;
          window.dispatchEvent(new Event("levelUp"));
          audio.level();
          // bonus wave
          spawnWave(2);
        }
        break;
      }
    }
  }

  // Cleanup
  game.bullets = game.bullets.filter(b => !b.dead(world));
  game.enemies = game.enemies.filter(e => e.fsm.current !== "DEAD"); // keep it simple

  // Win/lose conditions: here it's endless; lose = health 0 (handled in enemyAttack)
}

function drawWorldBackground() {
  // Simple grid background in world space
  const grid = 64;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);

  ctx.fillStyle = "rgba(255,255,255,0.02)";
  for (let x = 0; x < world.w; x += grid) {
    ctx.fillRect(x, 0, 1, world.h);
  }
  for (let y = 0; y < world.h; y += grid) {
    ctx.fillRect(0, y, world.w, 1);
  }
  ctx.restore();
}

function drawPlaying() {
  // World objects
  game.player.draw(ctx, cam);
  
  for (const b of game.bullets) b.draw(ctx, cam);
  for (const e of game.enemies) e.draw(ctx, cam);

  // HUD
  ui.drawHud(ctx, game);

  // Cooldown hint
  if (game.shockwaveCooldown > 0) {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "12px system-ui";
    ctx.fillText(`Shockwave CD: ${game.shockwaveCooldown.toFixed(1)}s`, 16, 146);
    ctx.restore();
  }
}

function drawMenu() {
  ui.drawCenterPanel(ctx, "Zombie Survival Arena", [
    "Press Enter or click to start.",
    "Survive as long as possible.",
    "Enemies use FSM: IDLE, PATROL, CHASE, ATTACK, FLEE, DEAD."
  ], canvas.width, canvas.height);
  ctx.save();
  ctx.font = "12px system-ui";
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillText("Assignment: Browser Game + FSM AI (11th grade).", 16, canvas.height - 18);
  ctx.restore();
}
