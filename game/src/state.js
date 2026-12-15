// Game state and rules: screens (level map, play, pause, clear, time-up), the clock,
// combo scoring, wrong-click penalties, the limited hint, stars, and saved progress.
// Rendering reads this state; input calls these functions; neither keeps its own copy.

import { ENDLESS, LEVELS, SCORE, STORAGE_KEY } from './config.js';
import { buildScene } from './differences.js';
import { hashSeed } from './rng.js';

export const SCREEN_MAP = 'map';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CLEAR = 'clear';
export const SCREEN_FAIL = 'fail';

function loadProgress() {
  const fresh = { stars: LEVELS.map(() => 0), unlocked: 1, bestScore: 0 };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (saved && Array.isArray(saved.stars)) {
      fresh.stars = LEVELS.map((_, i) => saved.stars[i] ?? 0);
      fresh.unlocked = Math.min(LEVELS.length, Math.max(1, saved.unlocked ?? 1));
      fresh.bestScore = saved.bestScore ?? 0;
    }
  } catch { /* private mode or no storage: play without saving */ }
  return fresh;
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch { /* saving is a nicety, never a requirement */ }
}

export function createGame() {
  return {
    screen: SCREEN_MAP,
    progress: loadProgress(),
    totalScore: 0,
    levelIndex: 0,
    endless: false,
    endlessRound: 0,
    level: LEVELS[0],
    seed: 1,
    scene: null,
    timeLeft: 0,
    timeTotal: 1,
    elapsed: 0,
    levelScore: 0,
    combo: 0,
    bestCombo: 0,
    misses: 0,
    hintsLeft: 0,
    hintsUsed: 0,
    hint: null,          // { difference, until } — the pulsing ring a hint bought
    toast: null,         // { text, until } — "The lantern changed colour  +150"
    shakeUntil: 0,
    wrongMark: null,     // { x, y, panel, until } — the red cross of a miss
    particles: [],       // sparkle bursts, in scene coordinates
    starsEarned: 0,
    timeBonus: 0,
    frozen: false,       // screenshot staging: clock and timers hold still
    lastTickSecond: -1,
  };
}

export function remaining(game) {
  return game.scene ? game.scene.differences.filter((d) => !d.found).length : 0;
}

export function foundCount(game) {
  return game.scene ? game.scene.differences.filter((d) => d.found).length : 0;
}

/** Start level `index` (0-based). Same level + same seed = same scene, every time. */
export function startLevel(game, index, seedOverride = null) {
  game.endless = false;
  game.levelIndex = index;
  game.level = LEVELS[index];
  game.seed = seedOverride ?? hashSeed(`twin-lanterns-level-${index + 1}`);
  beginScene(game, game.level.differences, game.level.seconds, game.level.hints);
}

/** Endless Mix: a random theme at rising difficulty, a new seed every round. */
export function startEndless(game, seedOverride = null) {
  game.endless = true;
  game.endlessRound += 1;
  const pickFrom = Math.floor(Math.random() * LEVELS.length);
  game.levelIndex = pickFrom;
  game.level = { ...LEVELS[pickFrom], name: `Endless Mix · ${LEVELS[pickFrom].name}` };
  game.seed = seedOverride ?? Math.floor(Math.random() * 2 ** 31);
  const differences = Math.min(
    ENDLESS.maxDifferences,
    ENDLESS.baseDifferences + Math.floor((game.endlessRound - 1) / 2),
  );
  beginScene(game, differences, ENDLESS.seconds, ENDLESS.hints);
}

function beginScene(game, differenceCount, seconds, hints) {
  game.scene = buildScene(game.level, game.seed, differenceCount);
  game.screen = SCREEN_PLAY;
  game.timeLeft = seconds;
  game.timeTotal = seconds;
  game.elapsed = 0;
  game.levelScore = 0;
  game.combo = 0;
  game.bestCombo = 0;
  game.misses = 0;
  game.hintsLeft = hints;
  game.hintsUsed = 0;
  game.hint = null;
  game.toast = null;
  game.wrongMark = null;
  game.particles = [];
  game.starsEarned = 0;
  game.timeBonus = 0;
  game.lastTickSecond = -1;
}

export function restartLevel(game) {
  if (game.endless) {
    const round = game.endlessRound;
    startEndless(game, game.seed);
    game.endlessRound = round;
  } else {
    startLevel(game, game.levelIndex, game.seed);
  }
}

function burst(game, x, y, colour) {
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const speed = 46 + (i % 5) * 17;
    game.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 26,
      born: game.elapsed,
      colour,
    });
  }
}

/**
 * A click inside a panel at scene coordinates (x, y). Returns 'find', 'wrong',
 * 'already' (clicked a ring already found — no penalty) or null when not playing.
 */
export function clickScene(game, x, y, panel) {
  if (game.screen !== SCREEN_PLAY || !game.scene) return null;
  const hit = game.scene.differences.find(
    (d) => Math.hypot(d.x - x, d.y - y) <= d.radius,
  );
  if (hit && hit.found) return 'already';
  if (hit) {
    hit.found = true;
    hit.foundAt = game.elapsed;
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const points = SCORE.find + (game.combo - 1) * SCORE.comboStep;
    game.levelScore += points;
    game.toast = { text: `${hit.label}  +${points}`, until: game.elapsed + 2.4 };
    if (game.hint && game.hint.difference === hit) game.hint = null;
    burst(game, hit.x, hit.y, '#ffd27a');
    if (remaining(game) === 0) finishLevel(game);
    return 'find';
  }
  game.misses += 1;
  game.combo = 0;
  game.levelScore = Math.max(0, game.levelScore - SCORE.wrongPenalty);
  game.timeLeft = Math.max(0, game.timeLeft - SCORE.wrongSeconds);
  game.shakeUntil = game.elapsed + 0.32;
  game.wrongMark = { x, y, panel, until: game.elapsed + 0.7 };
  game.toast = {
    text: `Not there — −${SCORE.wrongSeconds}s, −${SCORE.wrongPenalty} pts`,
    until: game.elapsed + 1.6,
  };
  if (game.timeLeft <= 0) failLevel(game);
  return 'wrong';
}

/** Spend a hint: ring one unfound difference for a few seconds. Returns it, or null. */
export function useHint(game) {
  if (game.screen !== SCREEN_PLAY || !game.scene || game.hintsLeft <= 0) return null;
  const unfound = game.scene.differences.filter((d) => !d.found);
  if (unfound.length === 0) return null;
  // The hint points at the difference nearest the middle of the hunt, not a random
  // corner: it should restart the eye, not finish the level for you.
  const target = unfound.reduce((best, d) => {
    const score = Math.abs(d.x - 295) + Math.abs(d.y - 236);
    return score < best.score ? { d, score } : best;
  }, { d: unfound[0], score: Infinity }).d;
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.combo = 0;
  game.levelScore = Math.max(0, game.levelScore - SCORE.hintCost);
  game.hint = { difference: target, until: game.elapsed + 4.5 };
  game.toast = { text: `Hint — look inside the pulsing ring  (−${SCORE.hintCost} pts)`, until: game.elapsed + 2.4 };
  return target;
}

function finishLevel(game) {
  game.timeBonus = Math.round(game.timeLeft) * SCORE.secondBonus;
  game.levelScore += game.timeBonus;
  game.totalScore += game.levelScore;
  const finds = foundCount(game);
  const accuracy = finds / Math.max(1, finds + game.misses);
  game.starsEarned = accuracy >= 0.85 && game.timeLeft >= game.timeTotal * 0.22 && game.hintsUsed === 0
    ? 3
    : accuracy >= 0.6 ? 2 : 1;
  game.screen = SCREEN_CLEAR;
  if (!game.endless) {
    game.progress.stars[game.levelIndex] = Math.max(
      game.progress.stars[game.levelIndex], game.starsEarned,
    );
    game.progress.unlocked = Math.max(
      game.progress.unlocked, Math.min(LEVELS.length, game.levelIndex + 2),
    );
  }
  game.progress.bestScore = Math.max(game.progress.bestScore, game.totalScore);
  saveProgress(game.progress);
}

function failLevel(game) {
  game.timeLeft = 0;
  game.screen = SCREEN_FAIL;
  game.toast = null;
  game.hint = null;
}

/** Advance the clock. Returns 'tick' in the last ten seconds, 'fail' on time-up. */
export function tick(game, dt) {
  if (game.screen !== SCREEN_PLAY || game.frozen) return null;
  game.elapsed += dt;
  game.timeLeft -= dt;
  game.particles = game.particles.filter((p) => game.elapsed - p.born < 0.85);
  if (game.timeLeft <= 0) {
    failLevel(game);
    return 'fail';
  }
  const second = Math.ceil(game.timeLeft);
  if (second <= 10 && second !== game.lastTickSecond) {
    game.lastTickSecond = second;
    return 'tick';
  }
  return null;
}

export function togglePause(game) {
  if (game.screen === SCREEN_PLAY) game.screen = SCREEN_PAUSED;
  else if (game.screen === SCREEN_PAUSED) game.screen = SCREEN_PLAY;
  return game.screen;
}

export function goToMap(game) {
  game.screen = SCREEN_MAP;
  game.hint = null;
  game.toast = null;
}
