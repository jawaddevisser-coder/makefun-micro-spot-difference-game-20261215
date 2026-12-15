// Mouse and keyboard. Pointer positions are converted from page pixels into the
// 1280x720 view (the canvas letterboxes to fit), then hit-tested against the same
// button rectangles render-ui.js draws, then against the two picture panels.
// Keys: H hint, P pause, R restart, M mute, Esc map, arrows + Enter on the map,
// digits 1-8 jump straight to an unlocked level.

import { LEVELS, PANEL, VIEW } from './config.js';
import { buttonsFor } from './render-ui.js';
import { SCREEN_MAP, SCREEN_PLAY } from './state.js';

/** The letterboxed view rectangle inside a canvas of the given pixel size. */
export function viewRect(canvasWidth, canvasHeight) {
  const scale = Math.min(canvasWidth / VIEW.width, canvasHeight / VIEW.height);
  return {
    scale,
    offsetX: (canvasWidth - VIEW.width * scale) / 2,
    offsetY: (canvasHeight - VIEW.height * scale) / 2,
  };
}

function toView(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const { scale, offsetX, offsetY } = viewRect(rect.width, rect.height);
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

/** Which panel a view point is in, and where in scene coordinates — or null. */
export function panelAt(point) {
  const { y, width, height, leftX, rightX } = PANEL;
  if (point.y < y || point.y > y + height) return null;
  if (point.x >= leftX && point.x <= leftX + width) {
    return { panel: 'left', x: point.x - leftX, y: point.y - y };
  }
  if (point.x >= rightX && point.x <= rightX + width) {
    return { panel: 'right', x: point.x - rightX, y: point.y - y };
  }
  return null;
}

function buttonAt(game, point) {
  return buttonsFor(game).find(
    (b) => !b.disabled
      && point.x >= b.x && point.x <= b.x + b.w
      && point.y >= b.y && point.y <= b.y + b.h,
  ) ?? null;
}

/**
 * Wire input to the game. `actions` supplies the verbs (onButton, onPanelClick,
 * onHint, onPause, onRestart, onMute, onMap, onLevel) so this file never imports
 * the audio or state mutators directly.
 */
export function attachInput(canvas, game, actions) {
  canvas.addEventListener('pointermove', (event) => {
    game.hover = panelAt(toView(canvas, event));
  });
  canvas.addEventListener('pointerleave', () => {
    game.hover = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    actions.onGesture();
    const point = toView(canvas, event);
    const button = buttonAt(game, point);
    if (button) {
      actions.onButton(button);
      return;
    }
    const hit = panelAt(point);
    if (hit && game.screen === SCREEN_PLAY) actions.onPanelClick(hit);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    actions.onGesture();
    if (game.screen === SCREEN_MAP) {
      const cursor = game.mapCursor ?? 0;
      if (key === 'arrowright') game.mapCursor = Math.min(LEVELS.length - 1, cursor + 1);
      else if (key === 'arrowleft') game.mapCursor = Math.max(0, cursor - 1);
      else if (key === 'arrowdown') game.mapCursor = Math.min(LEVELS.length - 1, cursor + 4);
      else if (key === 'arrowup') game.mapCursor = Math.max(0, cursor - 4);
      else if (key === 'enter' || key === ' ') {
        if (cursor < game.progress.unlocked) actions.onLevel(cursor);
      } else if (/^[1-8]$/.test(key)) {
        const index = Number(key) - 1;
        if (index < game.progress.unlocked) actions.onLevel(index);
      }
      return;
    }
    if (key === 'h') actions.onHint();
    else if (key === 'p') actions.onPause();
    else if (key === 'r') actions.onRestart();
    else if (key === 'm') actions.onMute();
    else if (key === 'escape') actions.onMap();
    else if (/^[1-8]$/.test(key) && game.screen === SCREEN_PLAY) {
      const index = Number(key) - 1;
      if (index < game.progress.unlocked) actions.onLevel(index);
    }
  });
}
