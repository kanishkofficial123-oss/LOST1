import { GameLoop } from './engine/GameLoop.js';
import { GameManager } from './engine/GameManager.js';
import { AtmosphericFog } from './world/AtmosphericFog.js';
import { CryoPipe } from './world/CryoPipe.js';
import { VaultEnvironment } from './world/VaultEnvironment.js';

const canvas = document.getElementById('game-canvas');
const gameManager = new GameManager(canvas);

// Build frozen cryogenic vault scene
gameManager.addObject(new VaultEnvironment());

// Overhead and wall-mounted glowing cryo pipes
gameManager.addObject(
  new CryoPipe({ x: 0, y: 54, length: 960, thickness: 18, orientation: 'horizontal', pulseOffset: 0 })
);
gameManager.addObject(
  new CryoPipe({ x: 0, y: 84, length: 960, thickness: 12, orientation: 'horizontal', pulseOffset: 1.2 })
);
gameManager.addObject(
  new CryoPipe({ x: 112, y: 96, length: 316, thickness: 16, orientation: 'vertical', pulseOffset: 0.6 })
);
gameManager.addObject(
  new CryoPipe({ x: 832, y: 96, length: 316, thickness: 16, orientation: 'vertical', pulseOffset: 1.8 })
);

// Atmospheric fog & ice-mist motes
gameManager.addObject(new AtmosphericFog());

const gameLoop = new GameLoop({
  onUpdate: (dt) => gameManager.update(dt),
  onRender: () => gameManager.render(),
});

gameLoop.start();
