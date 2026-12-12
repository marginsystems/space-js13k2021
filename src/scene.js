import * as canvas from './canvas.js';
import * as gameobjects from './gameobjects.js';
import * as animations from './animations.js';
import bus from './bus.js';
import audio from './audio.js';
import Steam from './steam.js';
import ui from './owa-ui.js';

// Scenes
import MainMenu from './mainmenu.js';
import Intro from './intro.js';
import Engine from './engine.js';
import PlanetEvent from './planetevent.js';
import GameOver from './gameover.js';
import Win from './win.js';

export function init() {
  ui.init();
  bus.emit('scene', 0);
}

export function goto(s) { bus.emit('scene', s); }

export function transition(s) {
  bus.emit('txn');
  bus.on('txn-done', () => {
    bus.emit('scene', s);
    gameobjects.add(new animations.transition(0.9, false));
    for (let i = 0; i < canvas.width(); i += canvas.width() * 0.01) {
      gameobjects.add(new Steam(i, canvas.height() / 2));
    }
  });
  gameobjects.get().forEach((go) => { go.update = undefined; });
  gameobjects.add(new animations.transition(0.4, true));
}

(() => {
  let scene = 0;
  const sceneConfig = (sceneNum) => {
    scene = sceneNum;
    bus.clear();
    bus.on('scene', sceneConfig);
    bus.on('toggle-help', () => {
      if (ui.modalOpen) ui.closeModal();
      else ui.openModal();
    });
    bus.on('escape', () => {
      if (ui.modalOpen) ui.closeModal();
    });
    audio.stopMusic();
    audio.setup();
    gameobjects.clear();
    ui.onScene(scene);

    // [SCENE = 0] MAIN MENU
    if (scene == 0) { gameobjects.add(new MainMenu()); }

    // [SCENE = 1] INTRO
    if (scene == 1) { gameobjects.add(new Intro()); audio.music(); }

    // [SCENE = 2] GAME
    if (scene == 2) { gameobjects.add(new Engine()); audio.bgRocket(); }

    // [SCENE = 3] PLANET EVENT
    if (scene == 3) { gameobjects.add(new PlanetEvent()); audio.music(); }

    // [SCENE = 4] LOSE SCREEN
    if (scene == 4) { gameobjects.add(new GameOver()); }

    // [SCENE = 5] WIN SCREEN
    if (scene == 5) { gameobjects.add(new Win()); }
  };

  bus.on('scene', sceneConfig);
})();
