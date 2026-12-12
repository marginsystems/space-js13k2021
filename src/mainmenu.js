import * as canvas from './canvas.js';
import * as gfx from './gfx.js';
import * as scene from './scene.js';
import bus from './bus.js';
import audio from './audio.js';

export default function MainMenu() {
  let anim = 0;

  this.update = (dT) => {
    anim += dT;
  };

  this.render = (ctx) => {
    const w = canvas.width();
    const h = canvas.height();

    // Deep obsidian space gradient
    const bg = ctx.createRadialGradient(w * 0.72, h * 0.25, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
    bg.addColorStop(0, '#131824');
    bg.addColorStop(0.5, '#090b10');
    bg.addColorStop(1, '#050609');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle planet limb on far right
    const pr = Math.min(w, h) * 0.55;
    ctx.save();
    const pg = ctx.createRadialGradient(w * 0.96, h * 0.84, pr * 0.2, w * 0.96, h * 0.84, pr);
    pg.addColorStop(0, 'rgba(245, 166, 35, 0.16)');
    pg.addColorStop(0.72, 'rgba(78, 226, 232, 0.08)');
    pg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(w * 0.96, h * 0.84, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Parallax starfield
    gfx.drawStars(ctx, -Date.now() * 0.032, 0, 4.5, 0);

    // Ambient cruising courier shuttle silhouette in upper-left/mid space
    ctx.save();
    const sx = w * 0.14 + Math.sin(anim * 0.9) * 14;
    const sy = h * 0.22 + Math.cos(anim * 1.4) * 10;
    const s = Math.min(w, h) * 0.036;
    ctx.translate(sx, sy);
    ctx.rotate(Math.sin(anim * 1.4) * 0.06);

    for (let i = 5; i >= 0; i--) {
      ctx.fillStyle = i < 1 ? '#ffd870' : (i < 3 ? '#f5a623' : '#9c3d16');
      ctx.beginPath();
      const spot = Math.sin(anim * (i + 1) * 18) * 0.2 + 0.55;
      ctx.arc(-s - s * i * 0.14, Math.sin(-anim * 35 + i) * i * s / 26, (s * spot) / (1.4 + i * 0.3), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#eef3f8';
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.lineTo(-s * 0.65, -s * 0.8);
    ctx.lineTo(-s * 0.65, -s * 0.3);
    ctx.lineTo(-s, -s * 0.5);
    ctx.lineTo(-s, s * 0.5);
    ctx.lineTo(-s * 0.65, s * 0.3);
    ctx.lineTo(-s * 0.65, s * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f5a623';
    ctx.fillRect(-s * 0.4, s * 0.4, s, s * 0.14);
    ctx.fillRect(-s * 0.4, -s * 0.4, s, -s * 0.14);
    ctx.restore();
  };

  let launched = false;
  const go = () => {
    if (launched || window.__SD_MODAL_OPEN) return;
    launched = true;
    audio.init();
    scene.transition(1);
    bus.off('menu-launch', go);
    bus.off('confirm', go);
  };
  bus.on('menu-launch', go);
  bus.on('confirm', go);
}
