import { GameLoop } from './engine/GameLoop.js';
import { GameManager } from './engine/GameManager.js';
import { InputManager } from './engine/InputManager.js';
import { SoundManager } from './engine/SoundManager.js';
import { Player } from './entities/Player.js';
import { AlignmentIndicators } from './ui/AlignmentIndicators.js';
import { GameOverOverlay } from './ui/GameOverOverlay.js';
import { LevelCompleteOverlay } from './ui/LevelCompleteOverlay.js';
import { MenuOverlay } from './ui/MenuOverlay.js';
import { TutorialOverlay } from './ui/TutorialOverlay.js';
import { AtmosphericFog } from './world/AtmosphericFog.js';
import { Checkpoint } from './world/Checkpoint.js';
import { CryoPipe } from './world/CryoPipe.js';
import { EmpPulse } from './world/EmpPulse.js';
import { EnergyReactor } from './world/EnergyReactor.js';
import { FrostFracture } from './world/FrostFracture.js';
import { IndustrialMachinery } from './world/IndustrialMachinery.js';
import { Metronome } from './world/Metronome.js';
import { MovingPlatform } from './world/MovingPlatform.js';
import { PendulumTrack } from './world/PendulumTrack.js';
import { Platform } from './world/Platform.js';
import { TimedSwitch } from './world/TimedSwitch.js';
import { VaultEnvironment } from './world/VaultEnvironment.js';
import { VaultPassage } from './world/VaultPassage.js';

const canvas = document.getElementById('game-canvas');
const input = new InputManager(canvas);
const sound = new SoundManager();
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

// Player character
const player = gameManager.addObject(new Player({ x: 100, y: 364, floorY: 412 }));

// Atmospheric fog & ice-mist motes
gameManager.addObject(new AtmosphericFog());

let currentLevel = 1;
let selectedTrackIndex = 0;
let tracks = [];
let vaultPassage = null;
let levelObjects = [];
let timedSwitches = [];
let lowerMetronome = null;
let respawnPoint = { x: 64, y: 364 };
let lives = 3;

const setRespawn = (x, y) => {
  respawnPoint = { x, y };
};

const gameOverOverlay = gameManager.addObject(
  new GameOverOverlay({
    onRetry: () => {
      gameOverOverlay.hide();
      loadLevel(currentLevel);
    },
  })
);

const respawnPlayer = () => {
  lives -= 1;
  if (lives <= 0) {
    player.active = false;
    gameOverOverlay.show();
    return;
  }
  player.x = respawnPoint.x;
  player.y = respawnPoint.y;
  player.vx = 0;
  player.vy = 0;
};

const resetTimedSwitches = () => {
  for (const sw of timedSwitches) {
    sw.reset();
  }
};

const tutorialOverlay = gameManager.addObject(new TutorialOverlay({ passage: null }));
const alignmentIndicators = gameManager.addObject(new AlignmentIndicators({ x: 480, y: 72 }));

const menuOverlay = gameManager.addObject(
  new MenuOverlay({
    onStartLevel: (lvl) => {
      gameManager.elapsedTime = 0;
      loadLevel(lvl);
    },
    onResume: () => {
      player.active = true;
    },
    onRestart: () => {
      loadLevel(currentLevel);
    },
  })
);

const levelCompleteOverlay = gameManager.addObject(
  new LevelCompleteOverlay({
    onContinue: () => {
      levelCompleteOverlay.hide();
      loadLevel(currentLevel + 1);
    },
    onRestart: () => {
      levelCompleteOverlay.hide();
      gameManager.elapsedTime = 0;
      loadLevel(1);
    },
  })
);

function loadLevel(levelNumber) {
  currentLevel = levelNumber;
  for (const obj of levelObjects) {
    obj.destroy();
  }
  levelObjects = [];
  tracks = [];
  timedSwitches = [];
  lowerMetronome = null;
  metronome.x = 480;
  metronome.label = '';
  selectedTrackIndex = 0;

  player.active = true;
  lives = 3;
  respawnPoint = { x: 64, y: 364 };
  player.x = respawnPoint.x;
  player.y = respawnPoint.y;
  player.vx = 0;
  player.vy = 0;

  if (levelNumber === 1) {
    tracks = [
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

    levelObjects.push(
      ...tracks,
      gameManager.addObject(new MovingPlatform({ x: 180, y: 330, width: 150, rangeY: 36, track: tracks[0], metronome })),
      gameManager.addObject(new MovingPlatform({ x: 405, y: 265, width: 150, rangeY: 42, track: tracks[1], metronome })),
      gameManager.addObject(new MovingPlatform({ x: 630, y: 330, width: 150, rangeY: 36, track: tracks[2], metronome }))
    );
  } else {
    // Level 2 & 3: Frozen industrial vault with 3 pendulum weights, timed switches, checkpoints & 3 sections
    levelObjects.push(gameManager.addObject(new IndustrialMachinery()));

    const isLevel3 = levelNumber >= 3;
    const trackTolerance = isLevel3 ? 5 : 10;
    tracks = [
      gameManager.addObject(
        new PendulumTrack({ x: 110, y: 140, length: 210, targetX: isLevel3 ? 165 : 235, initialWeightX: 140, tolerance: trackTolerance, selected: true })
      ),
      gameManager.addObject(
        new PendulumTrack({ x: 375, y: 175, length: 210, targetX: isLevel3 ? 520 : 455, initialWeightX: 540, tolerance: trackTolerance })
      ),
      gameManager.addObject(
        new PendulumTrack({ x: 640, y: 140, length: 210, targetX: isLevel3 ? 795 : 725, initialWeightX: 675, tolerance: trackTolerance })
      ),
    ];

    levelObjects.push(
      ...tracks,
      // Section 1: Left elevated platforms + Checkpoint 1
      gameManager.addObject(new Platform({ x: 60, y: 345, width: 120 })),
      gameManager.addObject(new MovingPlatform({ x: 200, y: 295, width: 115, rangeY: 40, pattern: 'sine', speedMultiplier: 0.9, track: tracks[0], metronome })),
      gameManager.addObject(new Checkpoint({ x: 108, y: 305, player, onActivate: setRespawn })),
      // Section 2: Center industrial platforms + Checkpoint 2
      gameManager.addObject(new MovingPlatform({ x: 350, y: 245, width: 120, rangeX: 32, rangeY: 24, pattern: 'circular', speedMultiplier: 1.1, track: tracks[1], metronome })),
      gameManager.addObject(new Platform({ x: 495, y: 265, width: 115 })),
      gameManager.addObject(new Checkpoint({ x: 540, y: 225, player, onActivate: setRespawn })),
      // Section 3: Right elevated platforms to exit
      gameManager.addObject(new MovingPlatform({ x: 635, y: 310, width: 115, rangeY: 44, pattern: 'linear', speedMultiplier: 1.25, phaseOffset: Math.PI * 0.5, track: tracks[2], metronome })),
      gameManager.addObject(new MovingPlatform({ x: 770, y: 270, width: 110, rangeX: 22, rangeY: 32, pattern: 'sine', speedMultiplier: 1.0, phaseOffset: Math.PI, track: tracks[2], metronome }))
    );

    timedSwitches = [
      gameManager.addObject(new TimedSwitch({ x: 145, y: 315, metronome, player, onMistimed: resetTimedSwitches })),
      gameManager.addObject(new TimedSwitch({ x: 575, y: 235, metronome, player, onMistimed: resetTimedSwitches })),
    ];
    levelObjects.push(
      ...timedSwitches,
      gameManager.addObject(
        new FrostFracture({
          x: 240,
          width: 110,
          stableDuration: 2.2,
          warningDuration: 1.3,
          dangerDuration: 1.2,
          phaseOffset: 0,
          player,
          metronome,
          onHazardHit: respawnPlayer,
        })
      ),
      gameManager.addObject(
        new FrostFracture({
          x: 460,
          width: 110,
          stableDuration: 2.8,
          warningDuration: 1.4,
          dangerDuration: 1.5,
          phaseOffset: 1.6,
          player,
          metronome,
          onHazardHit: respawnPlayer,
        })
      ),
      gameManager.addObject(
        new FrostFracture({
          x: 690,
          width: 110,
          stableDuration: 1.9,
          warningDuration: 1.2,
          dangerDuration: 1.3,
          phaseOffset: 3.1,
          player,
          metronome,
          onHazardHit: respawnPlayer,
        })
      )
    );
  }

  if (levelNumber >= 4) {
    // Level 4: Split-lane cryogenic storage vault (Upper Lane, Lower Lane, Central Control Area)
    for (const obj of levelObjects) {
      obj.destroy();
    }
    levelObjects = [];
    tracks = [];
    timedSwitches = [];

    levelObjects.push(gameManager.addObject(new IndustrialMachinery()));

    metronome.x = 320;
    metronome.label = 'UPPER';
    metronome.baseBpm = 84;
    lowerMetronome = gameManager.addObject(new Metronome({ x: 640, y: 36, label: 'LOWER', baseBpm: 96 }));
    levelObjects.push(lowerMetronome);

    tracks = [
      gameManager.addObject(new PendulumTrack({ x: 90, y: 125, length: 200, targetX: 220, initialWeightX: 130, tolerance: 6, selected: true })),
      gameManager.addObject(new PendulumTrack({ x: 380, y: 155, length: 200, targetX: 480, initialWeightX: 420, tolerance: 6 })),
      gameManager.addObject(new PendulumTrack({ x: 670, y: 125, length: 200, targetX: 740, initialWeightX: 820, tolerance: 6 })),
    ];

    levelObjects.push(
      ...tracks,
      // Upper Lane (driven by Upper Metronome)
      gameManager.addObject(new Platform({ x: 60, y: 225, width: 120 })),
      gameManager.addObject(new MovingPlatform({ x: 210, y: 220, width: 120, rangeX: 35, rangeY: 16, pattern: 'sine', track: tracks[0], metronome })),
      // Lower Lane (driven by Lower Metronome)
      gameManager.addObject(new Platform({ x: 60, y: 350, width: 120 })),
      gameManager.addObject(new MovingPlatform({ x: 210, y: 345, width: 120, rangeX: 35, rangeY: 18, pattern: 'linear', track: tracks[1], metronome: lowerMetronome })),
      // Central Control Area connecting both lanes
      gameManager.addObject(new Platform({ x: 405, y: 280, width: 150 })),
      gameManager.addObject(new Checkpoint({ x: 468, y: 240, player, onActivate: setRespawn })),
      // Right Split-Lane Exit
      gameManager.addObject(new MovingPlatform({ x: 590, y: 235, width: 115, rangeY: 36, pattern: 'circular', track: tracks[1], metronome: lowerMetronome })),
      gameManager.addObject(new MovingPlatform({ x: 740, y: 300, width: 120, rangeY: 40, pattern: 'sine', track: tracks[2], metronome: lowerMetronome })),
      gameManager.addObject(new FrostFracture({ x: 230, width: 120, player, metronome: lowerMetronome, onHazardHit: respawnPlayer })),
      gameManager.addObject(new FrostFracture({ x: 610, width: 120, phaseOffset: 1.5, player, metronome: lowerMetronome, onHazardHit: respawnPlayer }))
    );

    timedSwitches = [
      gameManager.addObject(new TimedSwitch({ x: 120, y: 195, metronome, player, onMistimed: resetTimedSwitches })),
      gameManager.addObject(new TimedSwitch({ x: 120, y: 320, metronome: lowerMetronome, player, onMistimed: resetTimedSwitches })),
    ];
    levelObjects.push(
      ...timedSwitches,
      gameManager.addObject(
        new EmpPulse({
          interval: 8.5,
          warningWindow: 1.8,
          lockDuration: 2.5,
          onPulse: (duration) => {
            const recent = timedSwitches
              .filter((sw) => sw.lastActivatedAt >= 0)
              .sort((a, b) => b.lastActivatedAt - a.lastActivatedAt)[0];
            if (recent) {
              recent.lockByEmp(duration);
            }
          },
        })
      )
    );
  }

  if (levelNumber >= 5) {
    // Level 5: Final Cryogenic Vault with Central Energy Reactor & multi-layer pathways
    for (const obj of levelObjects) {
      obj.destroy();
    }
    levelObjects = [];
    tracks = [];
    timedSwitches = [];

    levelObjects.push(
      gameManager.addObject(new IndustrialMachinery()),
      gameManager.addObject(new EnergyReactor())
    );

    tracks = [
      gameManager.addObject(new PendulumTrack({ x: 90, y: 125, length: 200, targetX: 175, initialWeightX: 240, tolerance: 5, selected: true })),
      gameManager.addObject(new PendulumTrack({ x: 380, y: 155, length: 200, targetX: 515, initialWeightX: 410, tolerance: 5 })),
      gameManager.addObject(new PendulumTrack({ x: 670, y: 125, length: 200, targetX: 785, initialWeightX: 700, tolerance: 5 })),
    ];

    timedSwitches = [
      gameManager.addObject(new TimedSwitch({ x: 105, y: 315, metronome, player, onMistimed: resetTimedSwitches })),
      gameManager.addObject(new TimedSwitch({ x: 530, y: 225, metronome: lowerMetronome, player, onMistimed: resetTimedSwitches })),
    ];

    levelObjects.push(
      ...tracks,
      ...timedSwitches,
      gameManager.addObject(new Platform({ x: 50, y: 345, width: 110 })),
      gameManager.addObject(new MovingPlatform({ x: 185, y: 295, width: 110, rangeY: 42, pattern: 'sine', track: tracks[0], metronome })),
      gameManager.addObject(new MovingPlatform({ x: 330, y: 235, width: 115, rangeX: 30, rangeY: 24, pattern: 'circular', track: tracks[1], metronome: lowerMetronome, requiresSwitch: timedSwitches[0] })),
      gameManager.addObject(new Platform({ x: 475, y: 255, width: 110 })),
      gameManager.addObject(new Checkpoint({ x: 518, y: 215, player, onActivate: setRespawn })),
      gameManager.addObject(new MovingPlatform({ x: 620, y: 295, width: 115, rangeY: 44, pattern: 'linear', track: tracks[2], metronome: lowerMetronome, requiresSwitch: timedSwitches[1] })),
      gameManager.addObject(new MovingPlatform({ x: 760, y: 270, width: 110, rangeY: 36, pattern: 'sine', track: tracks[2], metronome: lowerMetronome, requiresSwitch: timedSwitches[1] })),
      gameManager.addObject(new FrostFracture({ x: 200, width: 120, player, metronome: lowerMetronome, onHazardHit: respawnPlayer })),
      gameManager.addObject(new FrostFracture({ x: 420, width: 120, phaseOffset: 1.2, player, metronome: lowerMetronome, onHazardHit: respawnPlayer })),
      gameManager.addObject(new FrostFracture({ x: 650, width: 120, phaseOffset: 2.4, player, metronome: lowerMetronome, onHazardHit: respawnPlayer })),
      gameManager.addObject(
        new EmpPulse({
          interval: 9.0,
          warningWindow: 2.0,
          lockDuration: 2.5,
          onPulse: (duration) => {
            const recent = timedSwitches
              .filter((sw) => sw.lastActivatedAt >= 0)
              .sort((a, b) => b.lastActivatedAt - a.lastActivatedAt)[0];
            if (recent) {
              recent.lockByEmp(duration);
            }
          },
        })
      )
    );
  }

  const passageX = levelNumber === 4 ? 456 : 900;
  const passageY = levelNumber === 4 ? 160 : 292;
  vaultPassage = gameManager.addObject(new VaultPassage({ x: passageX, y: passageY, tracks, switches: timedSwitches }));
  levelObjects.push(vaultPassage);
  tutorialOverlay.passage = vaultPassage;
  alignmentIndicators.tracks = tracks;
}

loadLevel(1);
player.active = false;

const gameLoop = new GameLoop({
  onUpdate: (dt) => {
    if (input.wasKeyJustPressed('Escape') || input.wasKeyJustPressed('KeyP')) {
      if (menuOverlay.mode === 'hidden' && !levelCompleteOverlay.visible && !gameOverOverlay.visible) {
        player.active = false;
        menuOverlay.showPause();
      } else if (menuOverlay.mode === 'pause') {
        menuOverlay.hide();
        player.active = true;
      }
    }

    if (input.wasKeyJustPressed('Tab')) {
      tracks[selectedTrackIndex].selected = false;
      selectedTrackIndex = (selectedTrackIndex + 1) % tracks.length;
      tracks[selectedTrackIndex].selected = true;
    }
    if (lowerMetronome) {
      metronome.isSynchronized = tracks[0]?.isAligned ?? false;
      lowerMetronome.isSynchronized = (tracks[1]?.isAligned ?? false) && (tracks[2]?.isAligned ?? false);
    } else {
      metronome.isSynchronized = tracks.every((t) => t.isAligned);
    }

    // Check if player reached the unlocked VaultPassage
    if (
      !levelCompleteOverlay.visible &&
      vaultPassage.isUnlocked &&
      player.x + player.width > vaultPassage.x + 8 &&
      player.y + player.height > vaultPassage.y
    ) {
      player.active = false;
      sound.playLevelComplete();
      levelCompleteOverlay.show(currentLevel, {
        time: gameManager.elapsedTime,
        lives,
      });
    }

    gameManager.update(dt);
  },
  onRender: () => gameManager.render(),
});

gameLoop.start();
