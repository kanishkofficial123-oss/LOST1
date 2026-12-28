import { GameLoop } from './engine/GameLoop.js';
import { GameManager } from './engine/GameManager.js';
import { InputManager } from './engine/InputManager.js';
import { Player } from './entities/Player.js';
import { LevelCompleteOverlay } from './ui/LevelCompleteOverlay.js';
import { TutorialOverlay } from './ui/TutorialOverlay.js';
import { AtmosphericFog } from './world/AtmosphericFog.js';
import { CryoPipe } from './world/CryoPipe.js';
import { Metronome } from './world/Metronome.js';
import { MovingPlatform } from './world/MovingPlatform.js';
import { PendulumTrack } from './world/PendulumTrack.js';
import { PuzzleNode } from './world/PuzzleNode.js';
import { VaultEnvironment } from './world/VaultEnvironment.js';
import { VaultPassage } from './world/VaultPassage.js';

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

// Metronome timing indicator
const metronome = gameManager.addObject(new Metronome({ x: 480, y: 36 }));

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

// Moving platforms synchronized to pendulum tracks & metronome
gameManager.addObject(new MovingPlatform({ x: 180, y: 330, width: 150, rangeY: 36, track: tracks[0], metronome }));
gameManager.addObject(new MovingPlatform({ x: 405, y: 265, width: 150, rangeY: 42, track: tracks[1], metronome }));
gameManager.addObject(new MovingPlatform({ x: 630, y: 330, width: 150, rangeY: 36, track: tracks[2], metronome }));

// Locked vault passage that opens when all weights are aligned
const vaultPassage = gameManager.addObject(new VaultPassage({ x: 900, y: 292, tracks }));

let selectedTrackIndex = 0;

// Player character
const player = gameManager.addObject(new Player({ x: 100, y: 364, floorY: 412 }));

// Tutorial & Level Complete UI
gameManager.addObject(new TutorialOverlay({ passage: vaultPassage }));

let currentLevel = 1;
const levelCompleteOverlay = gameManager.addObject(
  new LevelCompleteOverlay({
    onContinue: () => {
      currentLevel += 1;
      levelCompleteOverlay.hide();
      player.active = true;
      player.x = 100;
      player.y = 364;
      player.vx = 0;
      player.vy = 0;

      // Reconfigure pendulum targets for Level 2
      tracks[0].targetX = 215;
      tracks[0].weightX = 320;
      tracks[1].targetX = 535;
      tracks[1].weightX = 410;
      tracks[2].targetX = 720;
      tracks[2].weightX = 620;
    },
  })
);

// Atmospheric fog & ice-mist motes
gameManager.addObject(new AtmosphericFog());

const gameLoop = new GameLoop({
  onUpdate: (dt) => {
    if (input.wasKeyJustPressed('Tab')) {
      tracks[selectedTrackIndex].selected = false;
      selectedTrackIndex = (selectedTrackIndex + 1) % tracks.length;
      tracks[selectedTrackIndex].selected = true;
    }
    metronome.isSynchronized = tracks.every((t) => t.isAligned);

    // Check if player reached the unlocked VaultPassage
    if (
      !levelCompleteOverlay.visible &&
      vaultPassage.isUnlocked &&
      player.x + player.width > vaultPassage.x + 8 &&
      player.y + player.height > vaultPassage.y
    ) {
      player.active = false;
      levelCompleteOverlay.show(currentLevel);
    }

    gameManager.update(dt);
  },
  onRender: () => gameManager.render(),
});

gameLoop.start();
