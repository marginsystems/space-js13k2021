import * as canvas from './canvas.js';
import bus from './bus.js';

// a finger has no keys
const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;

function StartButton(txt = 'Liftoff', sub = 'SPACE') {
  if (touch) sub = '';
  const fn = ({ x, y }) => {
    const w = canvas.width();
    const h = canvas.height();
    const bw = Math.min(220, Math.max(150, w * 0.17));
    const bh = Math.min(62, Math.max(46, h * 0.085));
    const bx = w - bw - 22;
    const by = 18;
    if (x >= bx && x <= bx + bw && y >= by && y <= by + bh) {
      bus.emit('start');
      bus.off('tap', fn);
    }
  };

  bus.on('tap', fn);

  this.render = (ctx) => {
    const w = canvas.width();
    const h = canvas.height();
    const bw = Math.min(220, Math.max(150, w * 0.17));
    const bh = Math.min(62, Math.max(46, h * 0.085));
    const bx = w - bw - 22;
    const by = 18;
    const cx = bx + bw / 2;
    const cy = by + bh / 2;

    // Subtle pulsing outer frame
    ctx.save();
    ctx.translate(cx, cy);
    const p = (Date.now() % 1100) / 1100;
    const s = 1 + (1 - (1 - p) * (1 - p)) * 0.12;
    ctx.scale(s, s);
    ctx.strokeStyle = `rgba(245, 166, 35, ${(0.55 * (1 - p)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    ctx.restore();

    // Solid amber launch button
    ctx.fillStyle = '#f5a623';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#ffcb6b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, bw, bh);

    // Primary label
    ctx.fillStyle = '#100c05';
    ctx.font = `700 ${Math.round(bh * 0.36)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt.toUpperCase(), cx, sub ? cy - bh * 0.13 : cy);

    if (sub) {
      ctx.fillStyle = 'rgba(16, 12, 5, 0.72)';
      ctx.font = `700 ${Math.max(10, Math.round(bh * 0.19))}px "JetBrains Mono", monospace`;
      ctx.fillText(`[ ${sub} ]`, cx, cy + bh * 0.24);
    }
  };
}
export default StartButton;
