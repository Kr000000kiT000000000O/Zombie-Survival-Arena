import { dist } from "./utils.js";

export class Bullet {
  constructor(x, y, vx, vy) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.r = 4;
    this.life = 0.9; // seconds
    this.damage = 30;
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }

  dead(world) {
    return this.life <= 0 || this.x < 0 || this.y < 0 || this.x > world.w || this.y > world.h;
  }

  draw(ctx, cam) {
    ctx.beginPath();
    ctx.arc(this.x - cam.x, this.y - cam.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
  }

  hitsEnemy(enemy) {
    const d = dist(this.x, this.y, enemy.x, enemy.y);
    return d < this.r + enemy.size * 0.5;
  }
}
