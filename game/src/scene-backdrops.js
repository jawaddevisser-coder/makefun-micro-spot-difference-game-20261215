// The painted stage behind the props: sky gradient, a far silhouette layer, mid-ground
// detail and the floor, one painter per theme. Backdrops are seeded and identical in
// both panels — every difference lives on a prop, never in the wallpaper, so a player
// who studies the backdrop is never cheated by a shifting star.

import { PANEL } from './config.js';
import { makeRng, range } from './rng.js';

const W = PANEL.width;
const H = PANEL.height;

function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  stops.forEach((colour, i) => g.addColorStop(i / (stops.length - 1), colour));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function stars(ctx, rng, count, alpha = 0.85) {
  for (let i = 0; i < count; i += 1) {
    const x = rng() * W;
    const y = rng() * H * 0.55;
    const r = range(rng, 0.8, 2.1);
    ctx.globalAlpha = alpha * range(rng, 0.4, 1);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff8e0'; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r, colour = '#fdf3d0') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2);
  g.addColorStop(0, 'rgba(253,243,208,0.5)'); g.addColorStop(1, 'rgba(253,243,208,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = colour; ctx.fill();
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(200,180,140,0.5)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.35, y + r * 0.3, r * 0.12, 0, Math.PI * 2); ctx.fill();
}

function rooftops(ctx, rng, baseY, colour, litColour) {
  let x = -10;
  while (x < W + 10) {
    const w = range(rng, 55, 110);
    const h = range(rng, 60, 150);
    ctx.fillStyle = colour;
    ctx.fillRect(x, baseY - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 4, baseY - h); ctx.lineTo(x + w / 2, baseY - h - range(rng, 14, 34));
    ctx.lineTo(x + w + 4, baseY - h); ctx.closePath(); ctx.fill();
    for (let wy = baseY - h + 16; wy < baseY - 14; wy += 24) {
      for (let wx = x + 10; wx < x + w - 12; wx += 20) {
        if (rng() < 0.55) {
          ctx.fillStyle = litColour;
          ctx.globalAlpha = range(rng, 0.5, 1);
          ctx.fillRect(wx, wy, 8, 11);
          ctx.globalAlpha = 1;
        }
      }
    }
    x += w + range(rng, 2, 14);
  }
}

function hills(ctx, rng, baseY, colour, amp) {
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, baseY);
  for (let x = 0; x <= W; x += 40) {
    ctx.quadraticCurveTo(x + 20, baseY - amp * (0.4 + rng()), x + 40, baseY - amp * rng() * 0.5);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function floor(ctx, y, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(0, y, W, H - y);
}

const PAINTERS = {
  market(ctx, level, rng, time) {
    skyGradient(ctx, level.sky);
    stars(ctx, rng, 70);
    moon(ctx, W - 78, 64, 27);
    rooftops(ctx, rng, 330, '#1e1030', '#ffb84d');
    floor(ctx, 330, level.ground);
    // Cobble hints and two strings of festoon lights overhead.
    ctx.strokeStyle = 'rgba(255,200,140,0.14)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 356 + row * 32);
      ctx.quadraticCurveTo(W / 2, 366 + row * 32, W, 356 + row * 32);
      ctx.stroke();
    }
    for (const sag of [26, 58]) {
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.quadraticCurveTo(W / 2, sag * 2, W + 10, 6);
      ctx.strokeStyle = 'rgba(15,8,25,0.8)'; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 1; i < 12; i += 1) {
        const t = i / 12;
        const x = -10 + t * (W + 20);
        const y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * sag * 2 + t * t * 6;
        const twinkle = 0.65 + 0.35 * Math.sin(time * 2.4 + i * 1.9);
        ctx.globalAlpha = twinkle;
        ctx.beginPath(); ctx.arc(x, y + 7, 4, 0, Math.PI * 2);
        ctx.fillStyle = ['#ffb84d', '#ff8a7a', '#7ad8c2'][i % 3]; ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  },

  harbour(ctx, level, rng, time) {
    skyGradient(ctx, level.sky);
    // Low sun with a halo, thin dawn clouds.
    const g = ctx.createRadialGradient(120, 300, 0, 120, 300, 190);
    g.addColorStop(0, 'rgba(255,210,122,0.85)'); g.addColorStop(1, 'rgba(255,210,122,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 340);
    ctx.beginPath(); ctx.arc(120, 300, 34, 0, Math.PI * 2); ctx.fillStyle = '#ffd27a'; ctx.fill();
    for (let i = 0; i < 7; i += 1) {
      const y = 40 + rng() * 150;
      ctx.globalAlpha = range(rng, 0.16, 0.34);
      ctx.beginPath();
      ctx.ellipse(rng() * W, y, range(rng, 60, 130), range(rng, 7, 13), 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffe9d8'; ctx.fill();
      ctx.globalAlpha = 1;
    }
    hills(ctx, rng, 318, '#3a4a72', 46);
    // Lighthouse on the far headland.
    ctx.fillStyle = '#2c3a5c';
    ctx.beginPath(); ctx.moveTo(452, 330); ctx.lineTo(590, 330); ctx.lineTo(590, 262);
    ctx.quadraticCurveTo(510, 292, 452, 330); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8e0d0'; ctx.fillRect(528, 196, 22, 78);
    ctx.fillStyle = '#c94f4f'; ctx.fillRect(528, 216, 22, 13); ctx.fillRect(528, 244, 22, 13);
    ctx.fillStyle = '#2c3448'; ctx.fillRect(524, 184, 30, 13);
    ctx.beginPath(); ctx.arc(539, 190, 5, 0, Math.PI * 2); ctx.fillStyle = '#ffe9a8'; ctx.fill();
    floor(ctx, 330, level.ground);
    // Water sparkle, drifting gently with time (same phase in both panels).
    for (let i = 0; i < 46; i += 1) {
      const y = 342 + rng() * 118;
      const x = (rng() * W + Math.sin(time * 0.7 + i) * 5 + W) % W;
      ctx.globalAlpha = range(rng, 0.18, 0.55);
      ctx.fillStyle = y < 400 && x < 260 ? '#ffd27a' : '#bfe0f2';
      ctx.fillRect(x, y, range(rng, 12, 38), 2.4);
      ctx.globalAlpha = 1;
    }
  },

  garden(ctx, level, rng) {
    skyGradient(ctx, level.sky);
    ctx.beginPath(); ctx.arc(W - 84, 66, 30, 0, Math.PI * 2); ctx.fillStyle = '#fff3b8'; ctx.fill();
    for (let i = 0; i < 6; i += 1) {
      ctx.globalAlpha = range(rng, 0.5, 0.85);
      ctx.beginPath();
      ctx.ellipse(rng() * W, 36 + rng() * 110, range(rng, 44, 92), range(rng, 12, 20), 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.globalAlpha = 1;
    }
    hills(ctx, rng, 300, '#8ab87a', 64);
    hills(ctx, rng, 348, '#6e9a5c', 40);
    floor(ctx, 360, level.ground);
    // Tea rows curving away, and a pale gravel path.
    ctx.lineWidth = 7;
    for (let row = 0; row < 4; row += 1) {
      ctx.beginPath();
      ctx.moveTo(-10, 382 + row * 26);
      ctx.quadraticCurveTo(W / 2, 368 + row * 30, W + 10, 386 + row * 26);
      ctx.strokeStyle = row % 2 ? 'rgba(46,90,40,0.55)' : 'rgba(120,170,95,0.6)';
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(258, H); ctx.quadraticCurveTo(286, 400, 268, 352);
    ctx.lineTo(322, 352); ctx.quadraticCurveTo(322, 404, 352, H);
    ctx.closePath(); ctx.fillStyle = '#e4d8b8'; ctx.fill();
    for (let i = 0; i < 60; i += 1) { // fallen petals on the grass
      ctx.globalAlpha = range(rng, 0.35, 0.8);
      ctx.beginPath();
      ctx.ellipse(rng() * W, 366 + rng() * 100, 3.4, 2, rng() * 3, 0, Math.PI * 2);
      ctx.fillStyle = '#f2c2d4'; ctx.fill();
      ctx.globalAlpha = 1;
    }
  },

  workshop(ctx, level, rng) {
    skyGradient(ctx, level.sky);
    // Plank wall with seams and a round window of evening light.
    ctx.strokeStyle = 'rgba(20,12,6,0.35)'; ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 59) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 356); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(492, 92, 56, 0, Math.PI * 2); ctx.fillStyle = '#2c3a5c'; ctx.fill();
    stars(ctx, rng, 16, 0.9);
    moon(ctx, 512, 76, 15);
    ctx.lineWidth = 7; ctx.strokeStyle = '#4e3420';
    ctx.beginPath(); ctx.arc(492, 92, 56, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(436, 92); ctx.lineTo(548, 92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(492, 36); ctx.lineTo(492, 148); ctx.stroke();
    // Two shelves of silhouette jars and books.
    for (const shelfY of [150, 246]) {
      ctx.fillStyle = '#4e3420'; ctx.fillRect(18, shelfY, 330, 9);
      let x = 26;
      while (x < 330) {
        const w = range(rng, 14, 30);
        const h = range(rng, 30, 58);
        ctx.fillStyle = ['#6e4a3a', '#54683e', '#7a5638', '#5c4460'][Math.floor(rng() * 4)];
        ctx.fillRect(x, shelfY - h, w, h);
        x += w + range(rng, 3, 10);
      }
    }
    floor(ctx, 356, level.ground);
    ctx.fillStyle = '#3e2c1e'; ctx.fillRect(0, 356, W, 14); // workbench edge
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let x = 30; x < W; x += 74) { ctx.beginPath(); ctx.moveTo(x, 370); ctx.lineTo(x - 16, H); ctx.stroke(); }
  },

  aquarium(ctx, level, rng, time) {
    skyGradient(ctx, level.sky);
    // God rays slanting down through the water.
    for (let i = 0; i < 5; i += 1) {
      const x = 30 + i * 128 + rng() * 40;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 52, 0); ctx.lineTo(x + 150, 400); ctx.lineTo(x + 60, 400);
      ctx.closePath();
      ctx.fillStyle = `rgba(190,240,250,${0.05 + 0.02 * Math.sin(time * 0.6 + i)})`;
      ctx.fill();
    }
    hills(ctx, rng, 402, '#0d4a66', 58);
    floor(ctx, 408, level.ground);
    for (let i = 0; i < 70; i += 1) { // sand speckle and pebbles
      ctx.globalAlpha = range(rng, 0.25, 0.7);
      ctx.beginPath();
      ctx.ellipse(rng() * W, 414 + rng() * 52, range(rng, 2, 6), range(rng, 1.4, 3.4), 0, 0, Math.PI * 2);
      ctx.fillStyle = rng() < 0.5 ? '#a8895c' : '#e0c898'; ctx.fill();
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < 34; i += 1) { // marine snow
      ctx.globalAlpha = range(rng, 0.15, 0.5);
      ctx.beginPath();
      ctx.arc(rng() * W, (rng() * H + time * 7) % H, range(rng, 0.8, 2), 0, Math.PI * 2);
      ctx.fillStyle = '#dff4fa'; ctx.fill();
      ctx.globalAlpha = 1;
    }
  },

  snow(ctx, level, rng, time) {
    skyGradient(ctx, level.sky);
    stars(ctx, rng, 60);
    moon(ctx, 82, 66, 25);
    // Aurora ribbons.
    for (let band = 0; band < 2; band += 1) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 20) {
        const y = 52 + band * 34 + Math.sin(x * 0.012 + band * 2 + time * 0.25) * 20;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let x = W; x >= 0; x -= 20) {
        const y = 96 + band * 34 + Math.sin(x * 0.012 + band * 2 + time * 0.25) * 20;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = band ? 'rgba(90,220,190,0.13)' : 'rgba(120,240,200,0.2)';
      ctx.fill();
    }
    hills(ctx, rng, 330, '#5c7ca8', 84);
    // Far pine forest silhouette.
    for (let x = 4; x < W; x += range(rng, 16, 30)) {
      const h = range(rng, 34, 74);
      ctx.beginPath();
      ctx.moveTo(x, 352); ctx.lineTo(x + 11, 352 - h); ctx.lineTo(x + 22, 352);
      ctx.closePath(); ctx.fillStyle = '#2c4468'; ctx.fill();
    }
    floor(ctx, 352, level.ground);
    hills(ctx, rng, 420, '#f4f8fd', 26);
    for (let i = 0; i < 90; i += 1) { // falling snow, same phase both panels
      const x = (rng() * W + time * 14) % W;
      const y = (rng() * H + time * 30) % H;
      ctx.globalAlpha = range(rng, 0.35, 0.9);
      ctx.beginPath(); ctx.arc(x, y, range(rng, 1, 2.6), 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.globalAlpha = 1;
    }
  },

  library(ctx, level, rng) {
    skyGradient(ctx, level.sky);
    // Floor-to-ceiling shelves: rows of book spines in muted cloth colours.
    const spine = ['#7a3b3b', '#3e5c4e', '#54607e', '#8a6238', '#5c4460', '#74603a', '#44586e'];
    for (let shelf = 0; shelf < 3; shelf += 1) {
      const baseY = 128 + shelf * 108;
      let x = 8;
      while (x < W - 16) {
        const w = range(rng, 11, 24);
        const h = range(rng, 62, 92);
        ctx.fillStyle = spine[Math.floor(rng() * spine.length)];
        ctx.fillRect(x, baseY - h, w, h);
        ctx.fillStyle = 'rgba(232,184,77,0.65)';
        ctx.fillRect(x + 2, baseY - h + 9, w - 4, 2.4);
        ctx.fillRect(x + 2, baseY - 14, w - 4, 2.4);
        x += w + range(rng, 1, 5);
        if (rng() < 0.06) x += range(rng, 14, 34); // a gap on the shelf
      }
      ctx.fillStyle = '#3a281e';
      ctx.fillRect(0, baseY, W, 10);
    }
    floor(ctx, 366, level.ground);
    // A long reading rug.
    ctx.beginPath();
    ctx.moveTo(70, H); ctx.lineTo(150, 386); ctx.lineTo(440, 386); ctx.lineTo(520, H);
    ctx.closePath(); ctx.fillStyle = '#5c2e3e'; ctx.fill();
    ctx.strokeStyle = 'rgba(232,184,77,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    const g = ctx.createRadialGradient(W / 2, 60, 0, W / 2, 60, 330);
    g.addColorStop(0, 'rgba(255,205,120,0.16)'); g.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  },

  city(ctx, level, rng, time) {
    skyGradient(ctx, level.sky);
    rooftops(ctx, rng, 348, '#1c2436', '#ffd27a');
    rooftops(ctx, rng, 392, '#232e44', '#ffe9a8');
    floor(ctx, 392, level.ground);
    // Wet street: long reflections under the windows.
    for (let i = 0; i < 30; i += 1) {
      ctx.globalAlpha = range(rng, 0.1, 0.34);
      ctx.fillStyle = rng() < 0.6 ? '#ffd27a' : '#9fc4e8';
      ctx.fillRect(rng() * W, 400 + rng() * 62, range(rng, 4, 9), range(rng, 12, 44));
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = 'rgba(200,220,245,0.16)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 392); ctx.lineTo(W, 392); ctx.stroke();
    // Rain streaks, same phase in both panels.
    ctx.strokeStyle = 'rgba(205,228,250,0.4)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 110; i += 1) {
      const x = (rng() * (W + 80) + time * 130) % (W + 80) - 40;
      const y = (rng() * (H + 40) + time * 560) % (H + 40) - 20;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 15);
    }
    ctx.stroke();
  },
};

/** Paint the backdrop for `level` (panel coordinates; caller clips to the panel). */
export function drawBackdrop(ctx, level, seed, time) {
  const painter = PAINTERS[level.theme] ?? PAINTERS.market;
  painter(ctx, level, makeRng(seed ^ 0x9e3779b9), time);
}
