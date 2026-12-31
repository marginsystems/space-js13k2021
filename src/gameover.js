import * as canvas from './canvas.js';
import * as gameobjects from './gameobjects.js';
import * as gfx from './gfx.js';
import * as scene from './scene.js';
import * as utils from './utils.js';
import persist from './persist.js';
import bus from './bus.js';
import Text from './text.js';

export default function GameOver() {
  const currLevel = persist.getLevel();
  const finalScore = persist.getScore();
  persist.submitScore(true);
  const stats = persist.getStats();

  gameobjects.add(new Text('MISSION FAILED', () => canvas.width() / 2, () => canvas.height() * 0.22, '#ff5f5f', 0.9, 'center'));
  gameobjects.add(new Text(`Hull lost approaching ${utils.planets[currLevel] || 'Korva-6'} (Sector ${currLevel + 1}/14)`, () => canvas.width() / 2, () => canvas.height() * 0.34, '#d8dde6', 0.36, 'center'));
  gameobjects.add(new Text(`SCORE ${finalScore.toLocaleString()}   ·   BEST ${stats.bestScore.toLocaleString()}`, () => canvas.width() / 2, () => canvas.height() * 0.62, '#f5a623', 0.44, 'center'));
  gameobjects.add(new Text(matchMedia('(hover: none) and (pointer: coarse)').matches ? '[ Tap to Retry ]' : '[ Click or Press Space to Retry ]', () => canvas.width() / 2, () => canvas.height() * 0.78, '#4ee2e8', 0.42, 'center'));

  let retrying = false;
  const fn = () => {
    if (retrying || window.__SD_MODAL_OPEN) return;
    retrying = true;
    scene.transition(1);
    bus.off('tap', fn);
    bus.off('confirm', fn);
  };
  bus.on('tap', fn);
  bus.on('confirm', fn);

  this.render = (ctx) => {
    const w = canvas.width();
    const h = canvas.height();
    const uiScale = Math.min(h * 0.03, w * 0.03);
    gfx.drawStars(ctx, -Date.now() * 0.025, 0, 3, 0);

    // Progress meter
    ctx.lineWidth = uiScale * 0.2;
    ctx.strokeStyle = '#3c4554';
    ctx.beginPath();
    ctx.moveTo(w / 2 - w * 14 / 36, h * 0.49);
    ctx.lineTo(w / 2 + w * 14 / 36, h * 0.49);
    ctx.stroke();

    for (let i = 0; i < utils.planets.length + 1; i++) {
      const x = (i - 7) * w / 18 + w / 2;
      ctx.beginPath();
      if (i <= currLevel) {
        ctx.arc(x, h * 0.49, uiScale * 0.56, 0, Math.PI * 2);
        ctx.fillStyle = i === currLevel ? '#f5a623' : '#4ee2e8';
        ctx.fill();
      } else {
        ctx.arc(x, h * 0.49, uiScale * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = '#0c1016';
        ctx.strokeStyle = '#ff5f5f';
        ctx.fill();
        ctx.stroke();
      }
    }
  };
}
