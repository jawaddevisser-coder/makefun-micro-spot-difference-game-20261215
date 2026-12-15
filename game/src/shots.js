// Deterministic screenshot staging behind ?shot=1..4. Each shot starts a real level
// with a fixed seed and marks real differences found through the same fields a click
// sets, so the frame is exactly what playing looks like — rings on both panels,
// several differences still hiding, and the big remaining counter. The clock is
// frozen so the same URL always renders the same frame.

import { hashSeed } from './rng.js';
import { SCREEN_CLEAR, startLevel } from './state.js';

function markFound(game, indexes) {
  for (const index of indexes) {
    const difference = game.scene.differences[index];
    if (difference) {
      difference.found = true;
      difference.foundAt = game.elapsed - 2; // ring settled, not mid-pop
    }
  }
}

const STAGES = {
  // Cover: Lantern Market mid-hunt — 2 ringed, 3 still hiding, counter front and centre.
  1(game) {
    startLevel(game, 0, hashSeed('twin-lanterns-shot-1'));
    game.elapsed = 34;
    game.timeLeft = 66;
    markFound(game, [0, 2]);
    game.combo = 2;
    game.bestCombo = 2;
    game.levelScore = 225;
    game.toast = { text: `${game.scene.differences[2].label}  +125`, until: game.elapsed + 5 };
  },
  // Coral Aquarium, deeper in: 4 of 9 found, combo building.
  2(game) {
    startLevel(game, 4, hashSeed('twin-lanterns-shot-2'));
    game.elapsed = 58;
    game.timeLeft = 67;
    markFound(game, [0, 2, 4, 6]);
    game.combo = 3;
    game.bestCombo = 3;
    game.levelScore = 575;
    game.totalScore = 1840;
    game.toast = { text: `${game.scene.differences[6].label}  +150`, until: game.elapsed + 5 };
  },
  // Rainy City with a hint live: the pulsing ring, one hint spent, combo ×4.
  3(game) {
    startLevel(game, 7, hashSeed('twin-lanterns-shot-3'));
    game.elapsed = 71;
    game.timeLeft = 79;
    markFound(game, [0, 2, 4, 6, 8]);
    game.combo = 4;
    game.bestCombo = 4;
    game.levelScore = 925;
    game.totalScore = 4120;
    game.hintsLeft = 1;
    game.hintsUsed = 1;
    const target = game.scene.differences.find((d) => !d.found);
    game.hint = { difference: target, until: game.elapsed + 30 };
    game.toast = { text: 'Hint — look inside the pulsing ring  (−75 pts)', until: game.elapsed + 5 };
  },
  // Tea Garden cleared: every ring landed, three stars, the score card.
  4(game) {
    startLevel(game, 2, hashSeed('twin-lanterns-shot-4'));
    game.elapsed = 64;
    game.timeLeft = 51;
    markFound(game, game.scene.differences.map((_, i) => i));
    game.combo = 7;
    game.bestCombo = 7;
    game.timeBonus = 255;
    game.levelScore = 1230;
    game.totalScore = 3070;
    game.starsEarned = 3;
    game.screen = SCREEN_CLEAR;
  },
};

/** Stage shot `name` ('1'..'4') on `game`; returns false for an unknown name. */
export function stageShot(game, name) {
  const stage = STAGES[name];
  if (!stage) return false;
  game.progress.unlocked = 8;
  game.progress.stars = [3, 3, 2, 2, 1, 0, 0, 0];
  game.progress.bestScore = 4120;
  stage(game);
  game.frozen = true;
  game.hover = null;
  return true;
}
