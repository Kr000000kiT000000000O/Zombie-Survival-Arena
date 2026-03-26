import { clamp, dist } from "./utils.js";

export class Player {
  constructor(x, y) {
    this.image = new Image();
    this.image.src = './images/steve2.png'; 
    this.x = x;
    this.y = y;
    this.size = 80;
    this.speed = 260; 
    this.maxHealth = 100;
    this.health = this.maxHealth;

    this.aim = { x, y };
    this.shootCooldown = 0;
    this.invuln = 0;
  }

  update(dt, input, world) {
  
    let vx = 0, vy = 0;
    if (input.isDown("w") || input.isDown("arrowup")) vy -= 1;
    if (input.isDown("s") || input.isDown("arrowdown")) vy += 1;
    if (input.isDown("a") || input.isDown("arrowleft")) vx -= 1;
    if (input.isDown("d") || input.isDown("arrowright")) vx += 1;

    const len = Math.hypot(vx, vy) || 1;
    vx /= len; vy /= len;

    const sprint = input.isDown("shift") ? 1.25 : 1.0;
    this.x += vx * this.speed * sprint * dt;
    this.y += vy * this.speed * sprint * dt;

   
    this.x = clamp(this.x, 0, world.w);
    this.y = clamp(this.y, 0, world.h);

   
    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    this.invuln = Math.max(0, this.invuln - dt);
  }

  canShoot() { return this.shootCooldown <= 0; }
  onShoot() { this.shootCooldown = 0.12; }

  takeDamage(amount) {
    if (this.invuln > 0) return false;
    this.health = Math.max(0, this.health - amount);
    this.invuln = 0.35;
    return true;
  }

  isDead() { return this.health <= 0; }

  draw(ctx, cam) {
    const sx = this.x - cam.x;
    const sy = this.y - cam.y;

    ctx.save();
    ctx.translate(sx, sy);

    // Body
    // ctx.fillStyle = this.invuln > 0 ? "rgba(0, 255, 255, 0.55)" : "cyan";
    // ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
    if (this.image.complete) { // Check image is loaded
  ctx.drawImage(this.image, -this.size/2, -this.size/2, this.size, this.size);
} else {
  
  ctx.fillStyle = this.invuln > 0 ? "rgba(0, 255, 255, 0.55)" : "cyan";
  ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
}

   
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(this.aim.x - cam.x - sx, this.aim.y - cam.y - sy);
    ctx.stroke();

    ctx.restore();
  }
}
