// Twin Lanterns — entry point. Owns the canvas, the animation loop and the wiring
// between input, state, rendering and sound. The rules live in state.js, the scenes
// in differences.js/props.js/scene-backdrops.js, the painting in render-*.js.

import { VIEW } from './config.js';
import { attachInput, viewRect } from './input.js';
import { drawPanels } from './render-panels.js';
import { drawFooter, drawHeader, drawMap, drawOverlay, drawPage } from './render-ui.js';
import { stageShot } from './shots.js';
import {
  SCREEN_CLEAR, SCREEN_MAP, SCREEN_PAUSED, SCREEN_PLAY,
  clickScene, createGame, goToMap, remaining, restartLevel, startEndless,
  startLevel, tick, togglePause, useHint,
} from './state.js';
import {
  isMuted, playClear, playClick, playFail, playFind, playHint, playTick,
  playWrong, startAmbience, stopAmbience, toggleMute, unlockAudio,
} from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const game = createGame();
game.mapCursor = 0;
game.hover = null;

// ?shot=1..4 stages a frozen, reproducible frame for screenshots (shots.js).
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const staged = shot !== null && stageShot(game, shot);
if (!staged && params.get('level')) {
  const index = Math.min(7, Math.max(0, Number(params.get('level')) - 1 || 0));
  game.progress.unlocked = 8;
  startLevel(game, index);
}

function announce() {
  if (game.screen === SCREEN_MAP) {
    status.textContent = 'Twin Lanterns level map. Pick a level to start spotting differences.';
  } else if (game.scene) {
    status.textContent = `${game.level.name}: ${remaining(game)} differences left, `
      + `${Math.ceil(game.timeLeft)} seconds on the clock, score ${game.totalScore + game.levelScore}.`;
  }
}

function beginLevel(index) {
  startLevel(game, index);
  game.mapCursor = index;
  startAmbience();
  announce();
}

const actions = {
  onGesture: unlockAudio,
  onLevel: beginLevel,
  onPanelClick(hit) {
    const result = clickScene(game, hit.x, hit.y, hit.panel);
    if (result === 'find') {
      playFind(game.combo);
      if (game.screen === SCREEN_CLEAR) {
        playClear(game.starsEarned);
        stopAmbience();
      }
    } else if (result === 'wrong') {
      playWrong();
      if (game.screen !== SCREEN_PLAY) { playFail(); stopAmbience(); }
    }
    announce();
  },
  onHint() {
    if (useHint(game)) playHint();
    announce();
  },
  onPause() {
    togglePause(game);
    playClick();
    announce();
  },
  onRestart() {
    restartLevel(game);
    startAmbience();
    playClick();
    announce();
  },
  onMute() {
    toggleMute();
    announce();
  },
  onMap() {
    goToMap(game);
    stopAmbience();
    playClick();
    announce();
  },
  onButton(button) {
    playClick();
    if (button.id.startsWith('level-')) beginLevel(button.levelIndex);
    else if (button.id === 'endless') { startEndless(game); startAmbience(); }
    else if (button.id === 'hint') actions.onHint();
    else if (button.id === 'pause' || button.id === 'resume') actions.onPause();
    else if (button.id === 'restart' || button.id === 'replay' || button.id === 'retry') {
      actions.onRestart();
    } else if (button.id === 'map') actions.onMap();
    else if (button.id === 'next') {
      if (game.endless) { startEndless(game); startAmbience(); }
      else if (game.levelIndex >= 7) actions.onMap();
      else beginLevel(game.levelIndex + 1);
    }
    announce();
  },
};

attachInput(canvas, game, actions);
announce();

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
}
window.addEventListener('resize', resize);
resize();

let lastNow = performance.now();
let renderTime = staged ? 12.5 : 0;

function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (!game.frozen) {
    renderTime += dt;
    const event = tick(game, dt);
    if (event === 'tick') playTick();
    else if (event === 'fail') { playFail(); stopAmbience(); announce(); }
  }

  const { scale, offsetX, offsetY } = viewRect(canvas.width, canvas.height);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);

  drawPage(ctx, renderTime);
  if (game.screen === SCREEN_MAP) {
    drawMap(ctx, game, renderTime);
  } else {
    drawPanels(ctx, game, renderTime);
    drawHeader(ctx, game, renderTime);
    drawFooter(ctx, game, isMuted());
    if (game.screen === SCREEN_PAUSED) {
      // Cover the pictures while paused so the clock cannot be gamed.
      ctx.fillStyle = 'rgba(20,14,38,0.88)';
      ctx.beginPath(); ctx.roundRect(21, 111, 1238, 486, 20); ctx.fill();
    }
    drawOverlay(ctx, game);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
