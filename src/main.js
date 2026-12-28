import { GameLoop } from './engine/GameLoop.js';
import { GameManager } from './engine/GameManager.js';
import { InputManager } from './engine/InputManager.js';
import { Player } from './entities/Player.js';
import { AtmosphericFog } from './world/AtmosphericFog.js';
import { CryoPipe } from './world/CryoPipe.js';
import { Platform } from './world/Platform.js';
import { PendulumTrack } from './world/PendulumTrack.js';
import { PuzzleNode } from './world/PuzzleNode.js';
import { VaultEnvironment } from './world/VaultEnvironment.js';

const canvas = document.getElementById('game-canvas');
const input = new InputManager(canvas);
const gameManager = new GameManager(canvas, input);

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

// Platforms for traversal
gameManager.addObject(new Platform({ x: 180, y: 330, width: 150 }));
gameManager.addObject(new Platform({ x: 405, y: 265, width: 150 }));
gameManager.addObject(new Platform({ x: 630, y: 330, width: 150 }));

// Interactive puzzle nodes (mouse hover & click)
gameManager.addObject(new PuzzleNode({ x: 255, y: 292 }));
gameManager.addObject(new PuzzleNode({ x: 480, y: 227 }));
gameManager.addObject(new PuzzleNode({ x: 705, y: 292 }));

// Frost-valve metronome pendulum tracks
const tracks = [
  gameManager.addObject(
    new PendulumTrack({ x: 150, y: 155, length: 220, targetX: 295, initialWeightX: 190, selected: true })
  ),
  gameManager.addObject(
    new PendulumTrack({ x: 370, y: 195, length: 220, targetX: 480, initialWeightX: 410 })
  ),
  gameManager.addObject(
    new PendulumTrack({ x: 590, y: 155, length: 220, targetX: 665, initialWeightX: 760 })
  ),
];

let selectedTrackIndex = 0;

// Player character
gameManager.addObject(new Player({ x: 100, y: 364, floorY: 412 }));

// Atmospheric fog & ice-mist motes
gameManager.addObject(new AtmosphericFog());

const gameLoop = new GameLoop({
  onUpdate: (dt) => {
    if (input.wasKeyJustPressed('Tab')) {
      tracks[selectedTrackIndex].selected = false;
      selectedTrackIndex = (selectedTrackIndex + 1) % tracks.length;
      tracks[selectedTrackIndex].selected = true;
    }
    gameManager.update(dt);
  },
  onRender: () => gameManager.render(),
});

gameLoop.start();
