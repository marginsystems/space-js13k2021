import bus from './bus.js';
import audio from './audio.js';
import persist from './persist.js';
import * as utils from './utils.js';

const ui = {
  sceneNum: 0,
  titleLayer: null,
  hudEl: null,
  sectorEl: null,
  scoreEl: null,
  muteHudBtn: null,
  muteTitleBtn: null,
  statsEl: null,
  modalBackdrop: null,
  modalOpen: false,

  init() {
    if (this.titleLayer) return;

    // 1. Title screen overlay
    const titleLayer = document.createElement('div');
    titleLayer.className = 'sd-ui-layer';
    titleLayer.id = 'sd-title-layer';
    titleLayer.innerHTML =
      '<div class="sd-title-box">' +
        '<p class="sd-kicker">Deep-Space Courier Deckbuilder · 14 Sectors</p>' +
        '<h1 class="sd-title">SHUTTLE<span>DECK</span></h1>' +
        '<p class="sd-lead">Deliver the Xenotransponder to Korva-6. Play tactical cards with regenerating Energy to switch lanes, blast asteroids, scoop minerals, and upgrade your deck at every starport.</p>' +
        '<div class="sd-quick-keys">' +
          '<span class="sd-qk"><span class="sd-keycap">1–6</span> or <span class="sd-keycap">Click</span> Play card</span>' +
          '<span class="sd-qk"><span class="sd-keycap">Space</span> Liftoff / Retry</span>' +
          '<span class="sd-qk"><span class="sd-keycap">M</span> Sound</span>' +
          '<span class="sd-qk"><span class="sd-keycap">H</span> Guide</span>' +
        '</div>' +
        '<div class="sd-stats-line" id="sd-stats-line" hidden></div>' +
        '<div class="sd-actions">' +
          '<button type="button" class="sd-btn is-primary" id="sd-btn-launch">Launch Mission</button>' +
          '<button type="button" class="sd-btn" id="sd-btn-guide">How to Play</button>' +
          '<button type="button" class="sd-btn" id="sd-btn-title-mute">Audio: ON</button>' +
        '</div>' +
        '<p class="sd-credit">Original game by Ariel Wexler (ISC) · Open Web Arcade Edition</p>' +
      '</div>';
    document.body.appendChild(titleLayer);
    this.titleLayer = titleLayer;
    this.statsEl = document.getElementById('sd-stats-line');
    this.muteTitleBtn = document.getElementById('sd-btn-title-mute');

    document.getElementById('sd-btn-launch').addEventListener('click', () => {
      audio.init();
      bus.emit('menu-launch');
    });
    document.getElementById('sd-btn-guide').addEventListener('click', () => {
      this.openModal();
    });
    this.muteTitleBtn.addEventListener('click', () => {
      audio.toggleMute();
      this.syncHud();
    });

    // 2. Compact telemetry HUD (flight / station / intro)
    const hud = document.createElement('div');
    hud.className = 'sd-hud';
    hud.id = 'sd-hud';
    hud.hidden = true;
    hud.innerHTML =
      '<div class="sd-chip is-cyan"><span>SECTOR</span><strong id="sd-hud-sector">1/14</strong></div>' +
      '<div class="sd-chip"><span>SCORE</span><strong id="sd-hud-score">0</strong></div>' +
      '<button type="button" class="sd-btn sm" id="sd-hud-help" aria-label="How to Play">?</button>' +
      '<button type="button" class="sd-btn sm" id="sd-hud-mute" aria-label="Toggle Audio">SFX ON</button>';
    document.body.appendChild(hud);
    this.hudEl = hud;
    this.sectorEl = document.getElementById('sd-hud-sector');
    this.scoreEl = document.getElementById('sd-hud-score');
    this.muteHudBtn = document.getElementById('sd-hud-mute');

    document.getElementById('sd-hud-help').addEventListener('click', () => this.openModal());
    this.muteHudBtn.addEventListener('click', () => {
      audio.toggleMute();
      this.syncHud();
    });

    // 3. How to Play modal
    const modal = document.createElement('div');
    modal.className = 'sd-modal-backdrop';
    modal.id = 'sd-modal-backdrop';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="sd-modal" role="dialog" aria-modal="true">' +
        '<div class="sd-modal-head">' +
          '<h2 class="sd-modal-title">HOW TO PLAY SHUTTLEDECK</h2>' +
          '<button type="button" class="sd-btn sm" id="sd-modal-close">Close (Esc)</button>' +
        '</div>' +
        '<div class="sd-guide-steps">' +
          '<div class="sd-guide-step">' +
            '<span class="sd-keycap">1–6</span>' +
            '<div><strong>Play Cards in Real Time</strong><p>Click any card in your hand (or press keys 1–6) to spend Energy. Red, Green, and Blue cards shift your shuttle into matching flight lanes.</p></div>' +
          '</div>' +
          '<div class="sd-guide-step is-cyan">' +
            '<span class="sd-keycap">ENERGY</span>' +
            '<div><strong>Manage Regenerating Energy &amp; Shields</strong><p>Energy refills automatically. Dodge incoming asteroids or blast them with Missiles, Lasers, Pulse Breakers, and Phase-Dash before your Shields hit zero.</p></div>' +
          '</div>' +
          '<div class="sd-guide-step is-green">' +
            '<span class="sd-keycap">SHOP</span>' +
            '<div><strong>Collect Pink Minerals &amp; Upgrade at Starports</strong><p>Fly into pink mineral clusters during each sector. Between planets, spend minerals on weapons, extra Energy, Shield capacity, and larger hands — then press Space or click Liftoff!</p></div>' +
          '</div>' +
        '</div>' +
        '<div class="sd-modal-foot">' +
          '<span class="sd-credit" style="margin:0">Deliver to Korva-6 (Sector 14) for +2,500 victory bonus</span>' +
          '<button type="button" class="sd-btn is-primary" id="sd-modal-go">Got It</button>' +
        '</div>' +
      '</div>';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeModal();
    });
    document.body.appendChild(modal);
    this.modalBackdrop = modal;

    document.getElementById('sd-modal-close').addEventListener('click', () => this.closeModal());
    document.getElementById('sd-modal-go').addEventListener('click', () => this.closeModal());

    window.__SD_UI = this;
    this.syncHud();
  },

  openModal() {
    this.modalOpen = true;
    window.__SD_MODAL_OPEN = true;
    if (this.modalBackdrop) this.modalBackdrop.hidden = false;
  },

  closeModal() {
    this.modalOpen = false;
    window.__SD_MODAL_OPEN = false;
    if (this.modalBackdrop) this.modalBackdrop.hidden = true;
  },

  onScene(sceneNum) {
    this.sceneNum = sceneNum;
    if (this.titleLayer) this.titleLayer.hidden = sceneNum !== 0;
    if (this.hudEl) {
      this.hudEl.hidden = sceneNum === 0;
      // Put HUD at bottom-right during Intro/PlanetEvent/Win so top-right Liftoff button is 100% clear
      this.hudEl.classList.toggle('is-bottom', sceneNum === 1 || sceneNum === 3 || sceneNum === 5);
    }
    this.syncHud();
  },

  syncHud() {
    const active = audio.isActive();
    if (this.muteTitleBtn) {
      this.muteTitleBtn.textContent = 'Audio: ' + (active ? 'ON' : 'OFF');
      this.muteTitleBtn.classList.toggle('is-muted', !active);
    }
    if (this.muteHudBtn) {
      this.muteHudBtn.textContent = active ? 'SFX ON' : 'MUTED';
      this.muteHudBtn.classList.toggle('is-muted', !active);
    }
    const lvl = persist.getLevel();
    const planet = utils.planets[lvl] || 'Korva-6';
    if (this.sectorEl) {
      this.sectorEl.textContent = `${Math.min(14, lvl + 1)}/14 · ${planet}`;
    }
    if (this.scoreEl) {
      this.scoreEl.textContent = persist.getScore().toLocaleString();
    }
    if (this.statsEl) {
      const s = persist.getStats();
      if (s.bestScore > 0) {
        this.statsEl.hidden = false;
        this.statsEl.textContent = `BEST SCORE ${s.bestScore.toLocaleString()}   ·   FURTHEST SECTOR ${s.bestSector}/14` +
          (s.deliveries > 0 ? `   ·   DELIVERIES ${s.deliveries}` : '');
      } else {
        this.statsEl.hidden = true;
      }
    }
  },
};

export default ui;
