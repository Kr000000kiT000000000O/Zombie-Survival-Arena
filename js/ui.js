import { clamp } from "./utils.js";

export class UI {
  constructor() {
    this.showDebug = false;
  }

  drawHud(ctx, game) {
    const { player, score, level, audio } = game;
    ctx.save();
    ctx.font = "16px system-ui";
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText(`Health: ${Math.ceil(player.health)}`, 16, 26);
    ctx.fillText(`Score: ${score}`, 16, 50);
    ctx.fillText(`Level: ${level}`, 16, 74);
    ctx.fillText(`Mute: ${audio.muted ? "ON" : "OFF"} (M)`, 16, 98);

    ctx.font = "12px system-ui";
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.fillText("WASD / Arrows to move, Shift to sprint, Click to shoot, Right-click for shockwave, ESC pause", 16, 122);
    ctx.restore();
  }

  drawCenterPanel(ctx, title, lines, w, h) {
    ctx.save();
    const pad = 18;
    const boxW = Math.min(520, w - 40);
    const boxH = Math.min(320, h - 40);
    const x = (w - boxW) / 2;
    const y = (h - boxH) / 2;

    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(x, y, boxW, boxH);

    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.strokeRect(x, y, boxW, boxH);

    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.font = "28px system-ui";
    ctx.fillText(title, x + pad, y + 50);

    ctx.font = "16px system-ui";
    let yy = y + 90;
    for (const line of lines) {
      ctx.fillStyle = "rgba(255,255,255,0.8)";
      ctx.fillText(line, x + pad, yy);
      yy += 26;
    }

    ctx.restore();
  }
}
