// Painting the two picture panels: framed scenes, the satisfying double ring that
// lands on both panels at once when a difference is found, the pulsing hint ring,
// the red cross of a miss, sparkle bursts, and the reveal of what was missed when
// time runs out. All coordinates here are scene coordinates inside one panel.

import { PANEL } from './config.js';
import { drawBackdrop } from './scene-backdrops.js';
import { drawProp } from './props.js';
import { SCREEN_FAIL } from './state.js';

function roundedPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function foundRing(ctx, difference, elapsed, accent) {
  const age = Math.min(1, Math.max(0, (elapsed - difference.foundAt) / 0.38));
  const pop = 1 + Math.sin(age * Math.PI) * 0.35; // overshoot, then settle
  const radius = (difference.radius * 0.82) * (0.4 + 0.6 * age) * pop;
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.75 * age;
  ctx.beginPath(); ctx.arc(difference.x, difference.y, radius + 5, 0, Math.PI * 2);
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(20,12,34,0.55)'; ctx.stroke();
  ctx.beginPath(); ctx.arc(difference.x, difference.y, radius, 0, Math.PI * 2);
  ctx.lineWidth = 5; ctx.strokeStyle = accent; ctx.stroke();
  ctx.beginPath(); ctx.arc(difference.x, difference.y, radius - 6, 0, Math.PI * 2);
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  // A small tick badge at the ring's shoulder.
  const bx = difference.x + radius * 0.72;
  const by = difference.y - radius * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = accent; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.4, by + 4); ctx.lineTo(bx + 5.4, by - 4.4);
  ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

function hintRing(ctx, difference, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 5.2);
  const radius = difference.radius * (1.55 + pulse * 0.35);
  ctx.save();
  ctx.beginPath(); ctx.arc(difference.x, difference.y, radius, 0, Math.PI * 2);
  ctx.lineWidth = 4.5;
  ctx.setLineDash([13, 9]);
  ctx.lineDashOffset = -time * 46;
  ctx.strokeStyle = '#7af2d8';
  ctx.shadowColor = 'rgba(122,242,216,0.9)';
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(difference.x, difference.y, radius * 0.62, 0, Math.PI * 2);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = `rgba(122,242,216,${0.35 + pulse * 0.45})`;
  ctx.stroke();
  ctx.restore();
}

function missedRing(ctx, difference, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 4);
  ctx.save();
  ctx.beginPath();
  ctx.arc(difference.x, difference.y, difference.radius * 0.85, 0, Math.PI * 2);
  ctx.lineWidth = 4;
  ctx.setLineDash([9, 7]);
  ctx.strokeStyle = `rgba(255,96,96,${0.65 + pulse * 0.35})`;
  ctx.stroke();
  ctx.restore();
}

function wrongCross(ctx, mark, elapsed) {
  const age = Math.min(1, (mark.until - elapsed) / 0.7);
  const r = 17;
  ctx.save();
  ctx.globalAlpha = Math.max(0, age);
  ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.strokeStyle = '#ff5c5c';
  ctx.shadowColor = 'rgba(255,60,60,0.8)'; ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
  ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
  ctx.stroke();
  ctx.restore();
}

function sparkles(ctx, game) {
  for (const p of game.particles) {
    const age = game.elapsed - p.born;
    if (age < 0 || age > 0.85) continue;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 130 * age * age;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.85;
    ctx.translate(x, y);
    ctx.rotate(age * 6);
    const r = 6.5 * (1 - age / 0.85) + 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.lineTo(r * 0.32, -r * 0.32); ctx.lineTo(r, 0);
    ctx.lineTo(r * 0.32, r * 0.32); ctx.lineTo(0, r); ctx.lineTo(-r * 0.32, r * 0.32);
    ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.32, -r * 0.32);
    ctx.closePath();
    ctx.fillStyle = p.colour;
    ctx.fill();
    ctx.restore();
  }
}

function drawPanel(ctx, game, time, panelX, props, isRight) {
  const { y, width, height } = PANEL;
  // Frame: dark wood edge, accent inner line, soft drop shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  roundedPath(ctx, panelX - 7, y - 7, width + 14, height + 14, 20);
  ctx.fillStyle = '#2a1e3e';
  ctx.fill();
  ctx.restore();
  roundedPath(ctx, panelX - 7, y - 7, width + 14, height + 14, 20);
  ctx.lineWidth = 2.4; ctx.strokeStyle = game.level.accent; ctx.stroke();

  ctx.save();
  roundedPath(ctx, panelX, y, width, height, 14);
  ctx.clip();
  ctx.translate(panelX, y);
  drawBackdrop(ctx, game.level, game.seed, time);
  for (const prop of props) drawProp(ctx, prop, time);

  const { differences } = game.scene;
  for (const difference of differences) {
    if (difference.found) foundRing(ctx, difference, game.elapsed, '#ffb84d');
    else if (game.screen === SCREEN_FAIL) missedRing(ctx, difference, time);
  }
  if (game.hint && game.elapsed < game.hint.until) {
    hintRing(ctx, game.hint.difference, time);
  }
  if (game.wrongMark && game.wrongMark.panel === (isRight ? 'right' : 'left')
      && game.elapsed < game.wrongMark.until) {
    wrongCross(ctx, game.wrongMark, game.elapsed);
  }
  sparkles(ctx, game);

  // Hover reticle: a quiet ring following the mouse inside either panel.
  if (game.hover && game.hover.panel === (isRight ? 'right' : 'left')
      && game.screen === 'play') {
    ctx.beginPath();
    ctx.arc(game.hover.x, game.hover.y, 21, 0, Math.PI * 2);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(game.hover.x, game.hover.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fill();
  }
  ctx.restore();

  // Corner label so a screenshot always says which picture is which.
  ctx.save();
  const label = isRight ? 'PICTURE B' : 'PICTURE A';
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  const w = ctx.measureText(label).width + 22;
  roundedPath(ctx, panelX + 12, y + 12, w, 27, 13);
  ctx.fillStyle = 'rgba(18,10,32,0.72)';
  ctx.fill();
  ctx.fillStyle = '#ffe9c8';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, panelX + 12 + w / 2, y + 26);
  ctx.restore();
}

/** Both panels, with the wrong-click shake applied to the pair together. */
export function drawPanels(ctx, game, time) {
  if (!game.scene) return;
  ctx.save();
  if (game.elapsed < game.shakeUntil) {
    const left = game.shakeUntil - game.elapsed;
    ctx.translate(Math.sin(time * 90) * 7 * Math.min(1, left / 0.32), 0);
  }
  drawPanel(ctx, game, time, PANEL.leftX, game.scene.props, false);
  drawPanel(ctx, game, time, PANEL.rightX, game.scene.rightProps, true);
  // The "vs" medallion between the twins.
  const cx = 640;
  const cy = PANEL.y + PANEL.height / 2;
  ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#2a1e3e'; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = game.level.accent; ctx.stroke();
  ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#ffe9c8';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('VS', cx, cy + 1);
  ctx.restore();
}
