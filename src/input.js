import bus from './bus.js';

const isMobile = () => /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

function isUiTarget(evt) {
  const t = evt && evt.target;
  if (!t || !t.closest) return false;
  return Boolean(t.closest('.sd-ui-layer, .sd-hud, .sd-modal-backdrop'));
}

// Safari follows a finger with a mouse press of its own. A press without a finger is a real one,
// also on a phone: a mouse, a trackpad, or a computer that mirrors the phone.
let touchedAt = -Infinity;

window.addEventListener('touchstart', (evt) => {
  touchedAt = evt.timeStamp;
  if (isUiTarget(evt)) return;
  evt.stopPropagation();
  bus.emit('tap', { x: evt.touches[0].clientX, y: evt.touches[0].clientY });
}, { passive: true });

window.addEventListener('touchend', (evt) => {
  touchedAt = evt.timeStamp;
}, { passive: true });

window.addEventListener('mousedown', (evt) => {
  if (isUiTarget(evt)) return;
  evt.preventDefault();
  evt.stopPropagation();
  if (evt.timeStamp - touchedAt > 1000) {
    bus.emit('tap', { x: evt.clientX, y: evt.clientY });
  }
});

window.addEventListener('mousemove', (evt) => {
  if (isUiTarget(evt)) return;
  if (isMobile()) {
    bus.emit('move', { x: -1, y: -1 });
  } else {
    bus.emit('move', { x: evt.clientX, y: evt.clientY });
  }
});

window.addEventListener('keydown', (evt) => {
  if (evt.repeat) return;
  const code = evt.code;
  if (code === 'KeyM') {
    bus.emit('toggle-mute');
    return;
  }
  if (code === 'KeyH') {
    bus.emit('toggle-help');
    return;
  }
  if (code === 'Escape') {
    bus.emit('escape');
    return;
  }
  if (window.__SD_MODAL_OPEN) return;

  if (code === 'Space' || code === 'Enter') {
    evt.preventDefault();
    bus.emit('confirm');
    return;
  }
  if (code >= 'Digit1' && code <= 'Digit6') {
    const slot = parseInt(code.slice(5), 10) - 1;
    bus.emit('hotkey', slot);
  }
});
