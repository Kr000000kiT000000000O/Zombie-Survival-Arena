import { FSM } from "./fsm.js";
import { dist, rand, clamp } from "./utils.js";

export class Enemy {
  constructor(x, y, player, world) {
     this.image = new Image();
    this.image.src = './images/zombie2.png';
    this.x = x;
    this.y = y;
    this.player = player;
    this.world = world;

    this.size = rand(18, 26) * 2.5;
    this.image.style.zIndex = 100;
    this.speed = rand(70, 110); // px/s
    this.maxHealth = 100;
    this.health = this.maxHealth;

    this.patrolTarget = { x: rand(0, world.w), y: rand(0, world.h) };
    this.attackCooldown = 0;

    this.fsm = new FSM(this, "IDLE", {
      IDLE: {
        enter: (e) => { e._idleTime = rand(0.3, 1.0); },
        update: (e, dt) => {
          e._idleTime -= dt;
          if (e._idleTime <= 0) e.fsm.change("PATROL");
          e._checkAnyTransitions();
        }
      },

      PATROL: {
        enter: (e) => { e._pickPatrolPoint(); },
        update: (e, dt) => {
          e._moveToward(e.patrolTarget.x, e.patrolTarget.y, dt);
          if (dist(e.x, e.y, e.patrolTarget.x, e.patrolTarget.y) < 16) e._pickPatrolPoint();
          e._checkAnyTransitions();
        }
      },

      CHASE: {
        update: (e, dt) => {
          e._moveToward(e.player.x, e.player.y, dt);
          const d = dist(e.x, e.y, e.player.x, e.player.y);
          if (d < 42) e.fsm.change("ATTACK");
          if (d > 220) e.fsm.change("PATROL");
          e._checkAnyTransitions();
        }
      },

      ATTACK: {
        update: (e, dt) => {
          e.attackCooldown = Math.max(0, e.attackCooldown - dt);
          const d = dist(e.x, e.y, e.player.x, e.player.y);

          // Keep close
          if (d > 55) e.fsm.change("CHASE");

          if (e.attackCooldown <= 0 && d < 48) {
            e.attackCooldown = 0.6;
            window.dispatchEvent(new CustomEvent("enemyAttack", { detail: { enemy: e } }));
          }
          e._checkAnyTransitions();
        }
      },

      FLEE: {
        enter: (e) => { e._fleeTime = rand(1.2, 2.4); },
        update: (e, dt) => {
          e._fleeTime -= dt;
          // Run away from player
          const dx = e.x - e.player.x;
          const dy = e.y - e.player.y;
          const d = Math.hypot(dx, dy) || 1;
          const sp = e.speed * 1.25;
          e.x += (dx / d) * sp * dt;
          e.y += (dy / d) * sp * dt;
          e.x = clamp(e.x, 0, e.world.w);
          e.y = clamp(e.y, 0, e.world.h);
          if (e._fleeTime <= 0) e.fsm.change("PATROL");
          e._checkAnyTransitions();
        }
      },

      DEAD: { update: () => {} }
    });
  }

  _pickPatrolPoint() {
    this.patrolTarget.x = rand(0, this.world.w);
    this.patrolTarget.y = rand(0, this.world.h);
  }

  _moveToward(tx, ty, dt) {
    const dx = tx - this.x;
    const dy = ty - this.y;
    const d = Math.hypot(dx, dy) || 1;
    this.x += (dx / d) * this.speed * dt;
    this.y += (dy / d) * this.speed * dt;
    this.x = clamp(this.x, 0, this.world.w);
    this.y = clamp(this.y, 0, this.world.h);
  }

  _checkAnyTransitions() {
    // ANY -> DEAD
    if (this.health <= 0) {
      this.fsm.change("DEAD");
      window.dispatchEvent(new CustomEvent("enemyDead", { detail: { enemy: this } }));
      return;
    }

    const d = dist(this.x, this.y, this.player.x, this.player.y);

    // ANY -> CHASE if close enough (unless dead)
    if (this.fsm.current !== "CHASE" && this.fsm.current !== "ATTACK" && d < 120) {
      this.fsm.change("CHASE");
      return;
    }

    // ANY -> FLEE when low health
    if (this.health < 25 && this.fsm.current !== "FLEE" && this.fsm.current !== "DEAD") {
      this.fsm.change("FLEE");
    }
  }

  update(dt) {
    if (this.fsm.current !== "DEAD") this.fsm.update(dt);
  }

  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount);
    if (this.health <= 0) return true;
    return false;
  }

  draw(ctx, cam) {
    const sx = this.x - cam.x;
    const sy = this.y - cam.y;

    ctx.save();
    ctx.translate(sx, sy);

     ctx.drawImage(this.image, -this.size/2, -this.size/2, this.size, this.size);

    // // Body
    // ctx.fillStyle = this.fsm.current === "FLEE" ? "orange" : "red";
    // ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);

    // Small state tag
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = "10px system-ui";
    ctx.fillText(this.fsm.current, -this.size/2, -this.size/2 - 6);

    // Health bar
    const w = this.size;
    const hp = this.health / this.maxHealth;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(-w/2, this.size/2 + 4, w, 4);
    ctx.fillStyle = "lime";
    ctx.fillRect(-w/2, this.size/2 + 4, w * hp, 4);

    ctx.restore();
  }
}
