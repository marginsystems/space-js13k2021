import * as canvas from './canvas.js';
import * as gameobjects from './gameobjects.js';
import * as gfx from './gfx.js';
import * as scene from './scene.js';
import bus from './bus.js';
import StartButton from './startbutton.js';
import Text from './text.js';
import persist from './persist.js';

export default function Win() {
  persist.addScore(2500);
  persist.recordDelivery();
  persist.submitScore(true);
  const finalScore = persist.getScore();

  gameobjects.add(new Text('Planet Korva-6', () => canvas.width() * 0.03, () => canvas.width() * 0.05, '#fff', 0.5, 'left'));
  gameobjects.add(new Text('Package Delivered! (+2,500)', () => canvas.width() / 2, () => canvas.height() * 0.44, '#5ee68a', 0.56, 'center'));
  gameobjects.add(new Text(`FINAL SCORE ${finalScore.toLocaleString()}`, () => canvas.width() / 2, () => canvas.height() * 0.54, '#f5a623', 0.44, 'center'));
  gameobjects.add(new StartButton('Play Again'));
  const restart = () => {
    if (window.__SD_MODAL_OPEN) return;
    scene.transition(0);
  };
  bus.on('start', restart);
  bus.on('confirm', restart);

  this.render = (ctx) => {
    gfx.drawCharPlayer(ctx);
    gfx.drawCharZoren(ctx, '#f55');
    gfx.drawDialogBox(ctx,
      'Professor Quinn',
      'Is that a Xenotransponder?? My brother Zorn must have sent this. Thank you, Courier!'
    );
  };
}
