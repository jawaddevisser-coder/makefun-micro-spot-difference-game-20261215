// Everything around the pictures: the page backdrop, the header with its big
// "N LEFT" counter and draining timer bar, the footer (progress pips, buttons,
// key hints), the level map, and the pause / clear / time-up cards. buttonsFor()
// is the single source of truth for clickable rectangles — input.js hit-tests
// exactly what this file draws.

import { FOOTER_Y, LEVELS, VIEW } from './config.js';
import {
  SCREEN_CLEAR, SCREEN_FAIL, SCREEN_MAP, SCREEN_PAUSED, SCREEN_PLAY,
  foundCount, remaining,
} from './state.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';
const INK = '#f7ecd8';
const DIM = '#b8a8cc';

function rounded(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}

function text(ctx, value, x, y, size, colour = INK, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function lanternMark(ctx, x, y, s, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, s * 2.1);
  g.addColorStop(0, 'rgba(255,184,77,0.55)'); g.addColorStop(1, 'rgba(255,184,77,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, s * 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.72, s, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, s * 0.36, s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,240,200,0.55)'; ctx.fill();
  ctx.fillStyle = '#3a2c20';
  ctx.fillRect(x - s * 0.42, y - s * 1.14, s * 0.84, s * 0.2);
  ctx.fillRect(x - s * 0.42, y + s * 0.94, s * 0.84, s * 0.2);
}

/** The deep-indigo page behind the game, with drifting lantern motes. */
export function drawPage(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#1d1433');
  g.addColorStop(0.55, '#241843');
  g.addColorStop(1, '#170f2a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 42; i += 1) {
    const x = (i * 173.3) % VIEW.width;
    const y = (i * 97.7 + Math.sin(time * 0.4 + i) * 9 + VIEW.height) % VIEW.height;
    ctx.globalAlpha = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(time * 1.3 + i * 2.1));
    ctx.beginPath(); ctx.arc(x, y, 2.2 + (i % 3), 0, Math.PI * 2);
    ctx.fillStyle = '#ffb84d'; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function formatClock(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Header: title + level name, the huge remaining counter, timer and score. */
export function drawHeader(ctx, game, time) {
  lanternMark(ctx, 52, 46, 21, '#e2543e');
  lanternMark(ctx, 94, 52, 15, '#f2c14e');
  text(ctx, 'TWIN LANTERNS', 122, 36, 31, INK, 'left', 800);
  const levelLabel = game.endless
    ? game.level.name
    : `Level ${game.levelIndex + 1} · ${game.level.name}`;
  text(ctx, levelLabel, 124, 68, 19, game.level.accent, 'left', 700);

  // The counter the whole game is about: how many differences are still hiding.
  const left = remaining(game);
  const found = foundCount(game);
  const total = game.scene ? game.scene.differences.length : 0;
  const urgent = game.screen === SCREEN_PLAY && game.timeLeft <= 15;
  const pulse = urgent ? 1 + Math.sin(time * 8) * 0.02 : 1;
  ctx.save();
  ctx.translate(640, 50);
  ctx.scale(pulse, pulse);
  rounded(ctx, -198, -42, 396, 84, 42, urgent ? '#5c1e2e' : '#2e2150');
  ctx.lineWidth = 3;
  ctx.strokeStyle = urgent ? '#ff7a7a' : '#ffb84d';
  ctx.beginPath(); ctx.roundRect(-198, -42, 396, 84, 42); ctx.stroke();
  text(ctx, `${left} LEFT`, -14, -8, 54, urgent ? '#ffb0b0' : '#ffd27a', 'center', 800);
  text(ctx, `${found} of ${total} differences found`, 0, 27, 17, DIM, 'center', 700);
  ctx.restore();

  // Timer + score on the right.
  const clockColour = urgent ? '#ff8a8a' : INK;
  text(ctx, formatClock(game.timeLeft), 1252, 34, 40, clockColour, 'right', 800);
  text(ctx, 'TIME', 1252, 64, 14, DIM, 'right', 700);
  const score = game.totalScore + (game.screen === SCREEN_CLEAR ? 0 : game.levelScore);
  text(ctx, `SCORE ${score}`, 1046, 34, 24, INK, 'right', 800);
  if (game.combo >= 2 && game.screen === SCREEN_PLAY) {
    text(ctx, `COMBO ×${game.combo}`, 1046, 64, 19, '#7af2d8', 'right', 800);
  } else {
    text(ctx, `BEST ${Math.max(game.progress.bestScore, score)}`, 1046, 64, 15, DIM, 'right', 700);
  }

  // The draining time bar across the whole width: pressure you can feel in the frame.
  const fraction = Math.max(0, Math.min(1, game.timeLeft / game.timeTotal));
  rounded(ctx, 28, 98, VIEW.width - 56, 9, 4.5, 'rgba(255,255,255,0.13)');
  if (fraction > 0) {
    const colour = fraction > 0.45 ? '#7ad8a2' : fraction > 0.2 ? '#ffb84d' : '#ff5c5c';
    rounded(ctx, 28, 98, (VIEW.width - 56) * fraction, 9, 4.5, colour);
  }
}

/** Footer: progress pips, the toast line, buttons, and the key legend. */
export function drawFooter(ctx, game, muted) {
  const total = game.scene ? game.scene.differences.length : 0;
  for (let i = 0; i < total; i += 1) {
    const done = game.scene.differences[i].found;
    const x = 44 + i * 34;
    const y = FOOTER_Y + 34;
    ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#ffb84d' : 'rgba(255,255,255,0.14)';
    ctx.fill();
    if (done) {
      ctx.beginPath();
      ctx.moveTo(x - 5.4, y); ctx.lineTo(x - 1.6, y + 4.2); ctx.lineTo(x + 5.8, y - 4.6);
      ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#3a2410'; ctx.stroke();
    } else {
      text(ctx, '?', x, y + 1, 15, DIM, 'center', 800);
    }
  }
  if (game.toast && game.elapsed < game.toast.until) {
    // The toast takes the instruction line's place, clear of the buttons.
    ctx.font = `700 20px ${FONT}`;
    const w = Math.min(572, ctx.measureText(game.toast.text).width + 40);
    rounded(ctx, 28, FOOTER_Y + 54, w, 40, 20, 'rgba(24,16,44,0.95)');
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffb84d';
    ctx.beginPath(); ctx.roundRect(28, FOOTER_Y + 54, w, 40, 20); ctx.stroke();
    text(ctx, game.toast.text, 28 + w / 2, FOOTER_Y + 75, 20, '#ffe9c8', 'center', 700);
  } else {
    text(ctx, 'Click a difference in either picture. Wrong clicks cost 3s.',
      28, FOOTER_Y + 76, 16.5, DIM, 'left', 600);
  }
  text(ctx, `H hint · P pause · R restart · M ${muted ? 'unmute' : 'mute'} · Esc map`,
    28, FOOTER_Y + 102, 15, 'rgba(184,168,204,0.75)', 'left', 600);
  for (const button of buttonsFor(game)) drawButton(ctx, button, game);
}

function drawButton(ctx, button, game) {
  const disabled = button.disabled;
  rounded(ctx, button.x, button.y, button.w, button.h, 14,
    disabled ? 'rgba(255,255,255,0.07)' : button.primary ? '#e2703a' : '#372a5c');
  ctx.lineWidth = 2;
  ctx.strokeStyle = disabled ? 'rgba(255,255,255,0.14)'
    : button.primary ? '#ffb84d' : 'rgba(255,184,77,0.55)';
  ctx.beginPath(); ctx.roundRect(button.x, button.y, button.w, button.h, 14); ctx.stroke();
  const cx = button.x + button.w / 2;
  if (button.sub) {
    text(ctx, button.label, cx, button.y + button.h / 2 - 11, 20,
      disabled ? DIM : '#ffffff', 'center', 800);
    text(ctx, button.sub, cx, button.y + button.h / 2 + 15, 14.5,
      disabled ? 'rgba(184,168,204,0.6)' : '#ffd9a8', 'center', 700);
  } else {
    text(ctx, button.label, cx, button.y + button.h / 2 + 1, 21,
      disabled ? DIM : '#ffffff', 'center', 800);
  }
  if (button.id === 'hint' && game.hintsLeft > 0) {
    for (let i = 0; i < game.hintsLeft; i += 1) {
      ctx.beginPath();
      ctx.arc(button.x + button.w - 16 - i * 17, button.y + 15, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#7af2d8'; ctx.fill();
    }
  }
}

function star(ctx, x, y, r, filled) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rad = i % 2 ? r * 0.46 : r;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? '#ffd27a' : 'rgba(255,255,255,0.16)';
  ctx.fill();
  if (filled) { ctx.lineWidth = 2; ctx.strokeStyle = '#e2703a'; ctx.stroke(); }
}

function drawStars(ctx, cx, y, earned, r = 30, gap = 78) {
  for (let i = 0; i < 3; i += 1) star(ctx, cx + (i - 1) * gap, y, r, i < earned);
}

/** The level map: eight scene cards with stars and locks, plus Endless Mix. */
export function drawMap(ctx, game, time) {
  lanternMark(ctx, 414, 74, 26, '#e2543e');
  lanternMark(ctx, 866, 74, 26, '#f2c14e');
  text(ctx, 'TWIN LANTERNS', 640, 66, 56, INK, 'center', 800);
  text(ctx, 'Spot the difference — two near-identical pictures, a handful of lies between them.',
    640, 112, 20, DIM, 'center', 600);
  const totalStars = game.progress.stars.reduce((sum, s) => sum + s, 0);
  text(ctx, `★ ${totalStars} / ${LEVELS.length * 3} stars    ·    Best score ${game.progress.bestScore}`,
    640, 144, 19, '#ffd27a', 'center', 700);

  for (const button of buttonsFor(game)) {
    if (button.id.startsWith('level-')) drawLevelCard(ctx, game, button, time);
    else drawButton(ctx, button, game);
  }
  text(ctx, 'Click a difference in either picture · H hint · P pause · M mute · Arrow keys + Enter pick a level',
    640, 694, 16, 'rgba(184,168,204,0.8)', 'center', 600);
}

function drawLevelCard(ctx, game, button, time) {
  const level = LEVELS[button.levelIndex];
  const locked = button.levelIndex >= game.progress.unlocked;
  const selected = game.mapCursor === button.levelIndex;
  ctx.save();
  if (selected) { ctx.shadowColor = 'rgba(255,184,77,0.8)'; ctx.shadowBlur = 18; }
  const g = ctx.createLinearGradient(button.x, button.y, button.x, button.y + button.h);
  g.addColorStop(0, level.sky[0]);
  g.addColorStop(1, level.sky[2]);
  rounded(ctx, button.x, button.y, button.w, button.h, 18, '#2a1e3e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(button.x, button.y, button.w, button.h, 18); ctx.fill();
  ctx.restore();
  ctx.lineWidth = selected ? 3.4 : 2;
  ctx.strokeStyle = selected ? '#ffd27a' : 'rgba(255,255,255,0.28)';
  ctx.beginPath(); ctx.roundRect(button.x, button.y, button.w, button.h, 18); ctx.stroke();

  // A dark band behind the words so even the pale Tea Garden card stays readable.
  ctx.save();
  ctx.beginPath(); ctx.roundRect(button.x, button.y, button.w, button.h, 18); ctx.clip();
  ctx.fillStyle = 'rgba(20,12,34,0.42)';
  ctx.fillRect(button.x, button.y + 82, button.w, button.h - 82);
  ctx.restore();

  const cx = button.x + button.w / 2;
  lanternMark(ctx, cx, button.y + 52 + Math.sin(time * 1.6 + button.levelIndex) * 3, 17,
    locked ? '#6e6484' : level.accent);
  text(ctx, `${button.levelIndex + 1}. ${level.name}`, cx, button.y + 104, 21,
    locked ? 'rgba(247,236,216,0.55)' : '#ffffff', 'center', 800);
  text(ctx, locked ? 'Clear the level before to unlock'
    : `${level.differences} differences · ${formatClock(level.seconds)} · ${level.hints} hints`,
  cx, button.y + 132, 15.5, locked ? 'rgba(247,236,216,0.45)' : '#ffe9c8', 'center', 600);
  drawStars(ctx, cx, button.y + 166, game.progress.stars[button.levelIndex], 15, 40);
  if (locked) text(ctx, 'LOCKED', cx, button.y + 30, 14, 'rgba(255,255,255,0.6)', 'center', 800);
}

function overlayCard(ctx, title, titleColour) {
  ctx.fillStyle = 'rgba(14,8,28,0.62)';
  ctx.fillRect(0, 110, VIEW.width, VIEW.height - 110);
  rounded(ctx, 360, 138, 560, 466, 26, '#2a1e46');
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffb84d';
  ctx.beginPath(); ctx.roundRect(360, 138, 560, 466, 26); ctx.stroke();
  text(ctx, title, 640, 202, 44, titleColour, 'center', 800);
}

function statRow(ctx, label, value, y) {
  text(ctx, label, 470, y, 20, DIM, 'left', 600);
  text(ctx, value, 810, y, 22, INK, 'right', 800);
}

/** Pause / clear / time-up cards, drawn over the dimmed panels. */
export function drawOverlay(ctx, game) {
  if (game.screen === SCREEN_PAUSED) {
    overlayCard(ctx, 'Paused', INK);
    text(ctx, 'The pictures are covered. No peeking.', 640, 252, 20, DIM, 'center', 600);
    text(ctx, `${remaining(game)} differences still hiding · ${formatClock(game.timeLeft)} left`,
      640, 292, 21, '#ffd27a', 'center', 700);
  } else if (game.screen === SCREEN_CLEAR) {
    overlayCard(ctx, game.endless ? 'Round clear!' : 'Level clear!', '#7ad8a2');
    drawStars(ctx, 640, 272, game.starsEarned, 34, 88);
    const accuracy = Math.round(
      (foundCount(game) / Math.max(1, foundCount(game) + game.misses)) * 100,
    );
    statRow(ctx, 'Time left', `${formatClock(game.timeLeft)}  (+${game.timeBonus})`, 336);
    statRow(ctx, 'Accuracy', `${accuracy}% · combo ×${game.bestCombo}`, 372);
    statRow(ctx, 'Level score', `${game.levelScore}`, 408);
    statRow(ctx, 'Total score', `${game.totalScore}`, 444);
  } else if (game.screen === SCREEN_FAIL) {
    overlayCard(ctx, "Time's up!", '#ff8a8a');
    text(ctx, `${remaining(game)} differences were still hiding —`,
      640, 256, 21, INK, 'center', 700);
    text(ctx, 'they are ringed in red behind this card.', 640, 286, 19, DIM, 'center', 600);
    statRow(ctx, 'Found', `${foundCount(game)} of ${game.scene.differences.length}`, 344);
    statRow(ctx, 'Best combo', `×${game.bestCombo}`, 380);
    statRow(ctx, 'Score kept', `${game.levelScore}`, 416);
  } else {
    return;
  }
  for (const button of buttonsFor(game)) drawButton(ctx, button, game);
}

/**
 * Every clickable rectangle for the current screen. Ids: level-N, endless, hint,
 * pause, restart, map, next, replay, retry, resume.
 */
export function buttonsFor(game) {
  if (game.screen === SCREEN_MAP) {
    const buttons = LEVELS.map((_, i) => ({
      id: `level-${i}`,
      levelIndex: i,
      x: 44 + (i % 4) * 306,
      y: 172 + Math.floor(i / 4) * 216,
      w: 282,
      h: 196,
      disabled: i >= game.progress.unlocked,
    }));
    buttons.push({
      id: 'endless', x: 440, y: 612, w: 400, h: 58, primary: true,
      label: 'ENDLESS MIX', sub: 'a fresh scene every round',
    });
    return buttons;
  }
  if (game.screen === SCREEN_PLAY) {
    const y = FOOTER_Y + 22;
    return [
      { id: 'hint', x: 612, y, w: 168, h: 60, label: 'HINT (H)',
        sub: game.hintsLeft > 0 ? `${game.hintsLeft} left · −75 pts` : 'none left',
        disabled: game.hintsLeft <= 0 },
      { id: 'pause', x: 792, y, w: 140, h: 60, label: 'PAUSE', sub: 'P' },
      { id: 'restart', x: 944, y, w: 140, h: 60, label: 'RESTART', sub: 'R' },
      { id: 'map', x: 1096, y, w: 156, h: 60, label: 'LEVEL MAP', sub: 'Esc' },
    ];
  }
  if (game.screen === SCREEN_PAUSED) {
    return [
      { id: 'resume', x: 470, y: 350, w: 340, h: 62, label: 'RESUME', primary: true },
      { id: 'restart', x: 470, y: 426, w: 164, h: 56, label: 'RESTART' },
      { id: 'map', x: 646, y: 426, w: 164, h: 56, label: 'LEVEL MAP' },
    ];
  }
  if (game.screen === SCREEN_CLEAR) {
    const lastLevel = !game.endless && game.levelIndex >= LEVELS.length - 1;
    return [
      { id: 'next', x: 470, y: 462, w: 340, h: 58, primary: true,
        label: game.endless ? 'NEXT ROUND' : lastLevel ? 'LEVEL MAP' : 'NEXT LEVEL' },
      { id: 'replay', x: 470, y: 530, w: 164, h: 50, label: 'REPLAY' },
      { id: 'map', x: 646, y: 530, w: 164, h: 50, label: 'LEVEL MAP' },
    ];
  }
  if (game.screen === SCREEN_FAIL) {
    return [
      { id: 'retry', x: 470, y: 462, w: 340, h: 58, primary: true, label: 'TRY AGAIN' },
      { id: 'replay', x: 470, y: 530, w: 164, h: 50, label: 'SAME SCENE' },
      { id: 'map', x: 646, y: 530, w: 164, h: 50, label: 'LEVEL MAP' },
    ];
  }
  return [];
}
