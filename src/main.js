import * as scene from './scene.js';
import './input.js';
import * as gameobjects from './gameobjects.js';
import * as canvas from './canvas.js';
import cards from './cards.js';

scene.init();

// Set up crisp vector favicon
(() => {
  try {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#07090d';
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = '#f5a623';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeRect(2, 2, 60, 60);
    ctx.translate(31, 29);
    cards[3].glyph(ctx, 82, 0.05);
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = c.toDataURL();
  } catch (_) {}
})();

(() => {
  let lastTime = performance.now();
  const removeQueue = [];
  const noop = () => {};

  const gameloop = (now) => {
    let dT = (now - lastTime) * 0.001;
    if (dT > 0.1) dT = 0.1;
    if (dT < 0) dT = 0;

    // Pause simulation gently when How to Play modal is open
    const simDt = window.__SD_MODAL_OPEN ? 0 : dT;

    canvas.ctx.fillStyle = '#07090d';
    canvas.ctx.fillRect(0, 0, canvas.width(), canvas.height());

    removeQueue.length = 0;
    const objs = gameobjects.get();
    for (let i = 0; i < objs.length; i++) {
      const g = objs[i];
      if (simDt > 0) {
        if (g.ecs) for (let j = 0; j < g.ecs.length; j++) g.ecs[j](simDt);
        (g.update || noop)(simDt);
      }
      (g.render || noop)(canvas.ctx);
      if (g.destroyed) removeQueue.push(g);
    }

    for (let i = 0; i < removeQueue.length; i++) {
      gameobjects.remove(removeQueue[i]);
    }

    lastTime = now;
    requestAnimationFrame(gameloop);
  };
  requestAnimationFrame(gameloop);
})();
