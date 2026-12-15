// Every drawable object in the eight scenes, painted from canvas primitives — no image
// files anywhere. A prop is { kind, x, y, size, color, tone, variant, flip }: (x, y) is
// its centre in scene coordinates, size its half-width, variant a small integer the
// painter reads as a detail switch (lit or dark, striped or plain, three dots or two),
// which is exactly what a "pattern changed" difference flips. Both panels paint the
// same prop list; differences.js mutates the right panel's copies.

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function box(ctx, x, y, w, h, fill, r = 3) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function stroke(ctx, points, width, colour) {
  ctx.beginPath(); ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.lineWidth = width; ctx.strokeStyle = colour; ctx.lineCap = 'round'; ctx.stroke();
}
function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

const PAINTERS = {
  lantern(ctx, p, s) {
    glow(ctx, 0, 0, s * 1.7, p.color, p.variant ? 0.55 : 0.22);
    stroke(ctx, [0, -s * 1.25, 0, -s * 0.78], 2, '#3a2c20');
    box(ctx, -s * 0.34, -s * 0.85, s * 0.68, s * 0.16, '#3a2c20', 2);
    ellipse(ctx, 0, 0, s * 0.62, s * 0.78, p.color);
    ellipse(ctx, 0, 0, s * 0.34, s * 0.78, p.tone);
    for (const k of [-0.45, 0, 0.45]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * s + 2, s * 0.78, 0, 0, Math.PI * 2);
      ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(60,30,10,0.45)'; ctx.stroke();
    }
    box(ctx, -s * 0.3, s * 0.72, s * 0.6, s * 0.14, '#3a2c20', 2);
    stroke(ctx, [0, s * 0.86, 0, s * 1.2], 3, p.tone);
    if (p.variant) circle(ctx, 0, -s * 0.1, s * 0.2, '#fff3c8');
  },
  bulb(ctx, p, s) {
    glow(ctx, 0, 0, s * 1.5, p.color, p.variant ? 0.6 : 0.15);
    stroke(ctx, [-s, -s * 0.9, 0, -s * 0.35, s, -s * 0.9], 2, 'rgba(20,14,30,0.8)');
    box(ctx, -s * 0.16, -s * 0.42, s * 0.32, s * 0.3, '#2c2438', 2);
    circle(ctx, 0, s * 0.25, s * 0.42, p.variant ? p.color : '#8a8496');
    circle(ctx, -s * 0.14, s * 0.1, s * 0.13, 'rgba(255,255,255,0.75)');
  },
  stall(ctx, p, s) {
    box(ctx, -s * 0.85, s * 0.05, s * 1.7, s * 0.75, '#6e4a2e', 3);
    box(ctx, -s * 0.85, s * 0.05, s * 1.7, s * 0.16, '#8a6238', 3);
    for (const dx of [-0.8, 0.8]) box(ctx, dx * s - 3, -s * 0.55, 6, s * 0.65, '#4e3420', 2);
    for (let i = 0; i < 5; i += 1) {
      const x = -s + i * s * 0.4;
      tri(ctx, x, -s * 0.55, x + s * 0.4, -s * 0.55, x + s * 0.2, -s * 1.0,
        (i + p.variant) % 2 ? p.color : p.tone);
    }
    for (let i = 0; i < 4; i += 1) circle(ctx, -s * 0.6 + i * s * 0.4, -s * 0.12, s * 0.14, i % 2 ? '#f2a65e' : '#c94f4f');
  },
  banner(ctx, p, s) {
    stroke(ctx, [-s, -s * 0.95, 0, -s * 0.55, s, -s * 0.95], 2, 'rgba(20,14,30,0.75)');
    for (let i = 0; i < 4; i += 1) {
      const x = -s * 0.78 + i * s * 0.52;
      const y = -s * 0.72 + Math.abs(i - 1.5) * s * 0.1;
      tri(ctx, x, y, x + s * 0.44, y, x + s * 0.22, y + s * 0.62,
        (i + p.variant) % 2 ? p.color : p.tone);
    }
  },
  crate(ctx, p, s) {
    box(ctx, -s * 0.8, -s * 0.55, s * 1.6, s * 1.15, p.color, 3);
    ctx.lineWidth = 3; ctx.strokeStyle = p.tone;
    ctx.strokeRect(-s * 0.8, -s * 0.55, s * 1.6, s * 1.15);
    stroke(ctx, [-s * 0.8, -s * 0.55, s * 0.8, s * 0.6], 3, p.tone);
    stroke(ctx, [s * 0.8, -s * 0.55, -s * 0.8, s * 0.6], 3, p.tone);
    if (p.variant) for (let i = 0; i < 3; i += 1) circle(ctx, -s * 0.4 + i * s * 0.4, -s * 0.68, s * 0.17, '#e2703a');
  },
  sign(ctx, p, s) {
    box(ctx, -3, -s * 0.1, 6, s * 0.95, '#4e3420', 2);
    box(ctx, -s * 0.85, -s * 0.95, s * 1.7, s * 0.9, p.color, 5);
    box(ctx, -s * 0.72, -s * 0.82, s * 1.44, s * 0.64, p.tone, 4);
    const dots = p.variant ? 3 : 2;
    for (let i = 0; i < dots; i += 1) circle(ctx, (i - (dots - 1) / 2) * s * 0.42, -s * 0.5, s * 0.13, p.color);
  },
  cat(ctx, p, s) {
    ellipse(ctx, 0, s * 0.35, s * 0.72, s * 0.5, p.color);
    circle(ctx, -s * 0.42, -s * 0.25, s * 0.42, p.color);
    tri(ctx, -s * 0.78, -s * 0.5, -s * 0.62, -s * 0.95, -s * 0.36, -s * 0.58, p.color);
    tri(ctx, -s * 0.34, -s * 0.6, -s * 0.12, -s * 0.95, -s * 0.02, -s * 0.45, p.color);
    ctx.beginPath(); ctx.arc(s * 0.72, s * 0.1, s * 0.42, -0.4, 1.9);
    ctx.lineWidth = s * 0.18; ctx.strokeStyle = p.color; ctx.lineCap = 'round'; ctx.stroke();
    if (p.variant) { // stripes
      for (let i = 0; i < 3; i += 1) stroke(ctx, [-s * 0.1 + i * s * 0.3, -s * 0.05, -s * 0.16 + i * s * 0.3, s * 0.35], 3.5, p.tone);
    }
    circle(ctx, -s * 0.56, -s * 0.3, 3, '#1c1626'); circle(ctx, -s * 0.3, -s * 0.3, 3, '#1c1626');
    tri(ctx, -s * 0.47, -s * 0.14, -s * 0.38, -s * 0.14, -s * 0.425, -s * 0.05, '#e88aa0');
  },
  jar(ctx, p, s) {
    box(ctx, -s * 0.5, -s * 0.55, s, s * 1.25, p.color, s * 0.22);
    box(ctx, -s * 0.36, -s * 0.78, s * 0.72, s * 0.26, p.tone, 4);
    box(ctx, -s * 0.34, -s * 0.3, s * 0.2, s * 0.8, 'rgba(255,255,255,0.35)', 6);
    if (p.variant) circle(ctx, s * 0.12, s * 0.18, s * 0.2, p.tone);
  },
  boat(ctx, p, s) {
    tri(ctx, -s, s * 0.25, s, s * 0.25, s * 0.66, s * 0.78, p.color);
    tri(ctx, -s, s * 0.25, -s * 0.66, s * 0.78, s * 0.66, s * 0.78, p.tone);
    stroke(ctx, [0, s * 0.25, 0, -s * 0.95], 4, '#4e3420');
    tri(ctx, s * 0.08, -s * 0.92, s * 0.08, s * 0.12, s * 0.72, s * 0.12, '#fdf6e8');
    tri(ctx, -s * 0.08, -s * 0.78, -s * 0.08, s * 0.12, -s * 0.58, s * 0.12, p.variant ? p.color : '#e8dcc2');
    tri(ctx, 0, -s * 0.95, s * 0.42, -s * 0.82, 0, -s * 0.68, '#c94f4f');
    ellipse(ctx, 0, s * 0.92, s * 0.95, s * 0.13, 'rgba(255,255,255,0.35)');
  },
  sail(ctx, p, s) {
    stroke(ctx, [0, s * 0.8, 0, -s], 4, '#4e3420');
    tri(ctx, s * 0.06, -s * 0.96, s * 0.06, s * 0.55, s * 0.85, s * 0.55, p.color);
    tri(ctx, -s * 0.06, -s * 0.8, -s * 0.06, s * 0.55, -s * 0.62, s * 0.55, p.tone);
    if (p.variant) circle(ctx, s * 0.3, -s * 0.15, s * 0.16, p.tone);
    box(ctx, -s * 0.7, s * 0.6, s * 1.4, s * 0.3, '#6e4a2e', 4);
  },
  buoy(ctx, p, s) {
    ellipse(ctx, 0, s * 0.62, s * 0.8, s * 0.16, 'rgba(255,255,255,0.4)');
    tri(ctx, -s * 0.55, s * 0.6, s * 0.55, s * 0.6, 0, -s * 0.75, p.color);
    box(ctx, -s * 0.34, -s * 0.08, s * 0.68, s * 0.3, p.variant ? '#fdf6e8' : p.tone, 2);
    circle(ctx, 0, -s * 0.82, s * 0.17, '#ffd27a');
    glow(ctx, 0, -s * 0.82, s * 0.8, '#ffd27a', 0.4);
  },
  gull(ctx, p, s) {
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineWidth = 4; ctx.strokeStyle = p.color; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.45, 0, s * 0.5, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ellipse(ctx, 0, s * 0.18, s * 0.3, s * 0.18, '#fdf6e8');
    circle(ctx, s * 0.34, s * 0.05, s * 0.16, '#fdf6e8');
    tri(ctx, s * 0.46, s * 0.05, s * 0.72, s * 0.12, s * 0.46, s * 0.18, '#f2a65e');
    if (p.variant) stroke(ctx, [-s * 0.3, s * 0.3, -s * 0.62, s * 0.48], 4, p.tone);
  },
  bird(ctx, p, s) {
    ellipse(ctx, 0, s * 0.1, s * 0.62, s * 0.45, p.color);
    circle(ctx, s * 0.5, -s * 0.32, s * 0.34, p.color);
    ellipse(ctx, -s * 0.08, s * 0.05, s * 0.4, s * 0.26, p.tone);
    tri(ctx, s * 0.8, -s * 0.34, s * 1.15, -s * 0.22, s * 0.8, -s * 0.14, '#f2a65e');
    tri(ctx, -s * 0.55, s * 0.05, -s * 1.05, -s * 0.3, -s * 0.95, s * 0.35, p.tone);
    circle(ctx, s * 0.58, -s * 0.4, 3.2, '#1c1626');
    if (p.variant) circle(ctx, s * 0.34, -s * 0.05, s * 0.15, '#fdf6e8');
    stroke(ctx, [-s * 0.1, s * 0.55, -s * 0.1, s * 0.85], 3, '#8a6238');
    stroke(ctx, [s * 0.2, s * 0.55, s * 0.2, s * 0.85], 3, '#8a6238');
  },
  barrel(ctx, p, s) {
    box(ctx, -s * 0.58, -s * 0.8, s * 1.16, s * 1.6, p.color, s * 0.3);
    for (const y of [-0.45, 0, 0.45]) box(ctx, -s * 0.6, y * s - 3, s * 1.2, 6, p.tone, 3);
    ellipse(ctx, 0, -s * 0.8, s * 0.58, s * 0.16, p.tone);
    if (p.variant) circle(ctx, 0, 0, s * 0.18, '#fdf6e8');
  },
  flag(ctx, p, s) {
    stroke(ctx, [-s * 0.5, s * 0.95, -s * 0.5, -s * 0.95], 4, '#5c4632');
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, -s * 0.95);
    ctx.quadraticCurveTo(s * 0.25, -s * 1.1, s * 0.9, -s * 0.72);
    ctx.quadraticCurveTo(s * 0.25, -s * 0.45, -s * 0.5, -s * 0.3);
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    if (p.variant) circle(ctx, s * 0.12, -s * 0.66, s * 0.17, p.tone);
    circle(ctx, -s * 0.5, -s * 0.98, 4, '#f2c14e');
  },
  tree(ctx, p, s) {
    box(ctx, -s * 0.11, s * 0.15, s * 0.22, s * 0.8, '#5c4030', 4);
    circle(ctx, 0, -s * 0.42, s * 0.72, p.color);
    circle(ctx, -s * 0.52, -s * 0.05, s * 0.48, p.tone);
    circle(ctx, s * 0.52, -s * 0.05, s * 0.48, p.tone);
    circle(ctx, 0, -s * 0.62, s * 0.42, p.tone);
    const fruit = p.variant ? 5 : 3;
    const spots = [[-0.4, -0.5], [0.3, -0.7], [0.55, -0.15], [-0.15, -0.2], [0.05, -0.95]];
    for (let i = 0; i < fruit; i += 1) circle(ctx, spots[i][0] * s, spots[i][1] * s, s * 0.11, '#e2703a');
  },
  pine(ctx, p, s) {
    box(ctx, -s * 0.1, s * 0.55, s * 0.2, s * 0.45, '#4e3420', 3);
    tri(ctx, -s * 0.85, s * 0.65, s * 0.85, s * 0.65, 0, -s * 0.25, p.tone);
    tri(ctx, -s * 0.68, s * 0.15, s * 0.68, s * 0.15, 0, -s * 0.7, p.color);
    tri(ctx, -s * 0.48, -s * 0.3, s * 0.48, -s * 0.3, 0, -s * 1.1, p.tone);
    if (p.variant) { // snow caps
      tri(ctx, -s * 0.24, -s * 0.72, s * 0.24, -s * 0.72, 0, -s * 1.1, '#fdfdff');
      ellipse(ctx, -s * 0.4, s * 0.6, s * 0.3, s * 0.1, '#fdfdff');
      ellipse(ctx, s * 0.42, s * 0.12, s * 0.26, s * 0.09, '#fdfdff');
    }
  },
  bush(ctx, p, s) {
    circle(ctx, -s * 0.45, s * 0.2, s * 0.5, p.tone);
    circle(ctx, s * 0.45, s * 0.2, s * 0.5, p.tone);
    circle(ctx, 0, -s * 0.15, s * 0.62, p.color);
    const blooms = p.variant ? 6 : 3;
    const spots = [[-0.5, 0], [0.45, -0.1], [0, -0.45], [-0.2, 0.25], [0.25, 0.3], [0.05, -0.05]];
    for (let i = 0; i < blooms; i += 1) circle(ctx, spots[i][0] * s, spots[i][1] * s, s * 0.12, '#f2a7c2');
  },
  stoneLantern(ctx, p, s) {
    box(ctx, -s * 0.45, s * 0.68, s * 0.9, s * 0.24, p.tone, 3);
    box(ctx, -s * 0.14, s * 0.05, s * 0.28, s * 0.65, p.color, 3);
    box(ctx, -s * 0.42, -s * 0.42, s * 0.84, s * 0.5, p.color, 4);
    box(ctx, -s * 0.24, -s * 0.32, s * 0.48, s * 0.3, p.variant ? '#ffd27a' : '#4a4238', 3);
    if (p.variant) glow(ctx, 0, -s * 0.17, s * 0.95, '#ffd27a', 0.4);
    tri(ctx, -s * 0.72, -s * 0.42, s * 0.72, -s * 0.42, 0, -s * 0.92, p.tone);
    circle(ctx, 0, -s * 0.98, s * 0.13, p.color);
  },
  bench(ctx, p, s) {
    for (let i = 0; i < 3; i += 1) box(ctx, -s * 0.9, -s * 0.62 + i * s * 0.3, s * 1.8, s * 0.18, i === 1 ? p.tone : p.color, 3);
    box(ctx, -s * 0.9, s * 0.28, s * 1.8, s * 0.2, p.color, 3);
    for (const dx of [-0.75, 0.75]) box(ctx, dx * s - 3, s * 0.48, 6, s * 0.45, '#3a2c20', 2);
    if (p.variant) circle(ctx, s * 0.45, s * 0.05, s * 0.2, '#c94f4f');
  },
  flower(ctx, p, s) {
    stroke(ctx, [0, s * 0.95, 0, -s * 0.1], 4, '#3e6e34');
    ellipse(ctx, -s * 0.3, s * 0.45, s * 0.34, s * 0.15, '#4e8a42');
    ellipse(ctx, s * 0.3, s * 0.65, s * 0.34, s * 0.15, '#4e8a42');
    const petals = p.variant ? 6 : 5;
    for (let i = 0; i < petals; i += 1) {
      const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, Math.cos(a) * s * 0.38, -s * 0.42 + Math.sin(a) * s * 0.38, s * 0.3, s * 0.2, p.color);
    }
    circle(ctx, 0, -s * 0.42, s * 0.24, p.tone);
  },
  umbrella(ctx, p, s) {
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.95, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill();
    for (let i = 0; i < 4; i += 1) {
      const x = -s * 0.95 + i * s * 0.475;
      if ((i + p.variant) % 2 === 0) {
        ctx.beginPath(); ctx.moveTo(x, s * 0.05);
        ctx.quadraticCurveTo(x + s * 0.24, -s * 0.75, 0, -s * 0.9);
        ctx.quadraticCurveTo(x + s * 0.47, -s * 0.4, x + s * 0.475, s * 0.05);
        ctx.closePath(); ctx.fillStyle = p.tone; ctx.fill();
      }
    }
    stroke(ctx, [0, -s * 0.9, 0, s * 0.85], 4, '#3a2c20');
    ctx.beginPath(); ctx.arc(s * 0.16, s * 0.85, s * 0.16, 0, Math.PI);
    ctx.lineWidth = 4; ctx.strokeStyle = '#3a2c20'; ctx.stroke();
  },
  teapot(ctx, p, s) {
    ellipse(ctx, 0, s * 0.25, s * 0.72, s * 0.55, p.color);
    tri(ctx, -s * 0.62, s * 0.1, -s * 1.05, -s * 0.35, -s * 0.45, -s * 0.28, p.color);
    ctx.beginPath(); ctx.arc(s * 0.78, s * 0.2, s * 0.34, -1.2, 1.2);
    ctx.lineWidth = s * 0.14; ctx.strokeStyle = p.tone; ctx.stroke();
    ellipse(ctx, 0, -s * 0.3, s * 0.4, s * 0.16, p.tone);
    circle(ctx, 0, -s * 0.48, s * 0.13, p.tone);
    if (p.variant) for (let i = 0; i < 3; i += 1) circle(ctx, -s * 0.35 + i * s * 0.35, s * 0.3, s * 0.1, '#fdf6e8');
    ellipse(ctx, 0, s * 0.85, s * 0.8, s * 0.12, p.tone);
  },
  clock(ctx, p, s) {
    circle(ctx, 0, 0, s * 0.85, p.tone);
    circle(ctx, 0, 0, s * 0.7, '#fdf6e8');
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.58, Math.sin(a) * s * 0.58, i % 3 === 0 ? 3.4 : 2, '#5c4632');
    }
    const hourA = p.variant ? -0.6 : 2.2; // the hands themselves are the detail
    stroke(ctx, [0, 0, Math.cos(hourA) * s * 0.4, Math.sin(hourA) * s * 0.4], 5, '#2c2018');
    stroke(ctx, [0, 0, Math.cos(-1.1) * s * 0.58, Math.sin(-1.1) * s * 0.58], 3.5, p.color);
    circle(ctx, 0, 0, 4, p.color);
    box(ctx, -s * 0.12, -s * 1.05, s * 0.24, s * 0.24, p.tone, 3);
  },
  gear(ctx, p, s, time) {
    const teeth = p.variant ? 9 : 7;
    const spin = (time * 0.25) % (Math.PI * 2);
    for (let i = 0; i < teeth; i += 1) {
      const a = spin + (i / teeth) * Math.PI * 2;
      box(ctx, Math.cos(a) * s * 0.78 - s * 0.13, Math.sin(a) * s * 0.78 - s * 0.13, s * 0.26, s * 0.26, p.color, 3);
    }
    circle(ctx, 0, 0, s * 0.72, p.color);
    circle(ctx, 0, 0, s * 0.44, p.tone);
    circle(ctx, 0, 0, s * 0.2, '#2c2018');
    for (let i = 0; i < 4; i += 1) {
      const a = spin + (i / 4) * Math.PI * 2 + 0.4;
      circle(ctx, Math.cos(a) * s * 0.57, Math.sin(a) * s * 0.57, s * 0.09, '#2c2018');
    }
  },
  lamp(ctx, p, s) {
    glow(ctx, 0, -s * 0.35, s * 1.6, '#ffd27a', p.variant ? 0.55 : 0.12);
    tri(ctx, -s * 0.62, -s * 0.05, s * 0.62, -s * 0.05, s * 0.34, -s * 0.85, p.color);
    tri(ctx, -s * 0.62, -s * 0.05, s * 0.62, -s * 0.05, 0, -s * 0.3, p.tone);
    stroke(ctx, [0, -s * 0.05, 0, s * 0.7], 5, '#3a2c20');
    ellipse(ctx, 0, s * 0.8, s * 0.5, s * 0.14, '#3a2c20');
    if (p.variant) circle(ctx, 0, -s * 0.28, s * 0.17, '#fff3c8');
  },
  streetLamp(ctx, p, s) {
    glow(ctx, 0, -s * 0.72, s * 1.35, '#ffd27a', p.variant ? 0.6 : 0.1);
    stroke(ctx, [0, s * 0.95, 0, -s * 0.45], 6, '#1e2735');
    box(ctx, -s * 0.3, -s * 0.98, s * 0.6, s * 0.58, '#1e2735', 5);
    box(ctx, -s * 0.2, -s * 0.9, s * 0.4, s * 0.42, p.variant ? '#ffe9a8' : '#5c6a80', 4);
    tri(ctx, -s * 0.42, -s * 0.98, s * 0.42, -s * 0.98, 0, -s * 1.22, '#1e2735');
    box(ctx, -s * 0.22, s * 0.82, s * 0.44, s * 0.16, '#1e2735', 3);
  },
  bookStack(ctx, p, s) {
    const cols = [p.color, p.tone, '#7a4a6e', '#3e6e7a'];
    const books = p.variant ? 4 : 3;
    for (let i = 0; i < books; i += 1) {
      const w = s * (1.5 - i * 0.14);
      const y = s * 0.72 - i * s * 0.36;
      box(ctx, -w / 2 + (i % 2 ? s * 0.06 : -s * 0.04), y - s * 0.34, w, s * 0.34, cols[i % 4], 3);
      box(ctx, -w / 2 + (i % 2 ? s * 0.06 : -s * 0.04) + s * 0.12, y - s * 0.34, 4, s * 0.34, 'rgba(253,246,232,0.8)', 1);
    }
  },
  key(ctx, p, s) {
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.42, 0, Math.PI * 2);
    ctx.lineWidth = s * 0.18; ctx.strokeStyle = p.color; ctx.stroke();
    stroke(ctx, [-s * 0.08, 0, s * 0.9, 0], s * 0.17, p.color);
    box(ctx, s * 0.55, 0, s * 0.16, s * 0.42, p.color, 2);
    if (p.variant) box(ctx, s * 0.82, 0, s * 0.16, s * 0.6, p.color, 2);
    circle(ctx, -s * 0.45, 0, s * 0.12, p.tone);
  },
  hourglass(ctx, p, s) {
    box(ctx, -s * 0.55, -s * 0.95, s * 1.1, s * 0.18, p.tone, 3);
    box(ctx, -s * 0.55, s * 0.77, s * 1.1, s * 0.18, p.tone, 3);
    tri(ctx, -s * 0.45, -s * 0.77, s * 0.45, -s * 0.77, 0, 0, 'rgba(220,235,245,0.55)');
    tri(ctx, -s * 0.45, s * 0.77, s * 0.45, s * 0.77, 0, 0, 'rgba(220,235,245,0.55)');
    tri(ctx, -s * (p.variant ? 0.2 : 0.38), -s * (p.variant ? 0.35 : 0.7),
      s * (p.variant ? 0.2 : 0.38), -s * (p.variant ? 0.35 : 0.7), 0, 0, p.color);
    tri(ctx, -s * (p.variant ? 0.4 : 0.18), s * 0.77, s * (p.variant ? 0.4 : 0.18), s * 0.77,
      0, s * (p.variant ? 0.25 : 0.55), p.color);
    for (const dx of [-0.52, 0.52]) stroke(ctx, [dx * s, -s * 0.8, dx * s, s * 0.8], 4, p.tone);
  },
  candle(ctx, p, s, time) {
    glow(ctx, 0, -s * 0.55, s * 1.25, '#ffb84d', p.variant ? 0.55 : 0.08);
    box(ctx, -s * 0.3, -s * 0.15, s * 0.6, s * 1.0, p.color, 5);
    box(ctx, -s * 0.3, -s * 0.15, s * 0.18, s * 1.0, 'rgba(255,255,255,0.45)', 5);
    ellipse(ctx, 0, s * 0.9, s * 0.62, s * 0.13, p.tone);
    if (p.variant) {
      const flicker = Math.sin(time * 9 + p.x) * s * 0.04;
      ellipse(ctx, flicker, -s * 0.52, s * 0.17, s * 0.34, '#ffb84d');
      ellipse(ctx, flicker, -s * 0.46, s * 0.08, s * 0.18, '#fff3c8');
    }
    stroke(ctx, [0, -s * 0.15, 0, -s * 0.28], 3, '#3a2c20');
  },
  fish(ctx, p, s, time) {
    const bob = Math.sin(time * 2 + p.x * 0.05) * s * 0.06;
    ctx.save(); ctx.translate(0, bob);
    ellipse(ctx, 0, 0, s * 0.72, s * 0.42, p.color);
    tri(ctx, -s * 0.62, 0, -s * 1.1, -s * 0.48, -s * 1.1, s * 0.48, p.tone);
    tri(ctx, -s * 0.1, -s * 0.36, s * 0.25, -s * 0.36, s * 0.05, -s * 0.72, p.tone);
    if (p.variant) for (let i = 0; i < 3; i += 1) {
      ctx.beginPath(); ctx.ellipse(-s * 0.25 + i * s * 0.3, 0, s * 0.09, s * 0.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = p.tone; ctx.fill();
    }
    circle(ctx, s * 0.42, -s * 0.1, s * 0.11, '#fdf6e8');
    circle(ctx, s * 0.45, -s * 0.1, s * 0.055, '#12303e');
    ctx.restore();
  },
  coral(ctx, p, s) {
    const branch = (x, y, len, angle, w) => {
      const x2 = x + Math.cos(angle) * len;
      const y2 = y + Math.sin(angle) * len;
      stroke(ctx, [x, y, x2, y2], w, p.color);
      circle(ctx, x2, y2, w * 0.55, p.tone);
      return [x2, y2];
    };
    const [ax, ay] = branch(0, s * 0.85, s * 0.9, -Math.PI / 2, s * 0.2);
    branch(ax, ay, s * 0.62, -Math.PI / 2 - 0.55, s * 0.14);
    branch(ax, ay, s * 0.68, -Math.PI / 2 + 0.5, s * 0.14);
    branch(-s * 0.15, s * 0.4, s * 0.5, -Math.PI / 2 - 0.9, s * 0.11);
    if (p.variant) branch(s * 0.18, s * 0.45, s * 0.52, -Math.PI / 2 + 0.95, s * 0.11);
    ellipse(ctx, 0, s * 0.9, s * 0.55, s * 0.14, p.tone);
  },
  shell(ctx, p, s) {
    ctx.beginPath(); ctx.arc(0, s * 0.45, s * 0.8, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill();
    const ribs = p.variant ? 7 : 5;
    for (let i = 0; i < ribs; i += 1) {
      const a = Math.PI + (i / (ribs - 1)) * Math.PI;
      stroke(ctx, [0, s * 0.45, Math.cos(a) * s * 0.8, s * 0.45 + Math.sin(a) * s * 0.8], 2.5, p.tone);
    }
    ellipse(ctx, 0, s * 0.48, s * 0.34, s * 0.16, p.tone);
  },
  starfish(ctx, p, s) {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? s * 0.42 : s * 0.88;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    const dots = p.variant ? 5 : 3;
    for (let i = 0; i < dots; i += 1) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.48, Math.sin(a) * s * 0.48, s * 0.09, p.tone);
    }
    circle(ctx, 0, 0, s * 0.13, p.tone);
  },
  bubbles(ctx, p, s, time) {
    const spots = [[-0.4, 0.55, 0.3], [0.15, 0.1, 0.42], [-0.25, -0.45, 0.26], [0.5, -0.55, 0.2], [0.45, 0.6, 0.22]];
    const count = p.variant ? 5 : 3;
    for (let i = 0; i < count; i += 1) {
      const [x, y, r] = spots[i];
      const rise = Math.sin(time * 1.6 + i * 1.7 + p.x) * s * 0.05;
      ctx.beginPath(); ctx.arc(x * s, y * s + rise, r * s, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(200,235,250,0.28)'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(230,250,255,0.85)'; ctx.stroke();
      circle(ctx, x * s - r * s * 0.35, y * s + rise - r * s * 0.35, r * s * 0.22, 'rgba(255,255,255,0.9)');
    }
  },
  seaweed(ctx, p, s, time) {
    const blades = p.variant ? 4 : 3;
    for (let i = 0; i < blades; i += 1) {
      const x = (i - (blades - 1) / 2) * s * 0.34;
      const sway = Math.sin(time * 1.4 + i + p.x * 0.03) * s * 0.14;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.11, s * 0.9);
      ctx.quadraticCurveTo(x - s * 0.2 + sway, 0, x + sway, -s * (0.75 + (i % 2) * 0.25));
      ctx.quadraticCurveTo(x + s * 0.2 + sway, 0, x + s * 0.11, s * 0.9);
      ctx.closePath(); ctx.fillStyle = i % 2 ? p.tone : p.color; ctx.fill();
    }
  },
  crab(ctx, p, s) {
    ellipse(ctx, 0, s * 0.1, s * 0.62, s * 0.44, p.color);
    for (const side of [-1, 1]) {
      circle(ctx, side * s * 0.82, -s * 0.38, s * 0.3, p.color);
      tri(ctx, side * s * 0.82, -s * 0.38, side * s * 1.18, -s * 0.72, side * s * 0.98, -s * 0.2, p.tone);
      for (let i = 0; i < 3; i += 1) {
        stroke(ctx, [side * s * 0.5, s * (0.3 + i * 0.16), side * s * 0.95, s * (0.55 + i * 0.2)], 4, p.tone);
      }
      stroke(ctx, [side * s * 0.2, -s * 0.28, side * s * 0.26, -s * 0.58], 3.5, p.tone);
      circle(ctx, side * s * 0.27, -s * 0.64, s * 0.11, '#fdf6e8');
      circle(ctx, side * s * 0.27, -s * 0.64, s * 0.05, '#12303e');
    }
    if (p.variant) for (let i = 0; i < 3; i += 1) circle(ctx, -s * 0.3 + i * s * 0.3, s * 0.12, s * 0.09, p.tone);
  },
  pearl(ctx, p, s) {
    ctx.beginPath(); ctx.arc(0, s * 0.5, s * 0.85, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = p.tone; ctx.fill();
    ellipse(ctx, 0, s * 0.52, s * 0.88, s * 0.3, p.color);
    if (p.variant) {
      glow(ctx, 0, s * 0.05, s * 0.9, '#fff3e0', 0.5);
      circle(ctx, 0, s * 0.08, s * 0.34, '#fdf8ee');
      circle(ctx, -s * 0.12, -s * 0.04, s * 0.11, '#ffffff');
    }
  },
  tent(ctx, p, s) {
    tri(ctx, -s * 0.95, s * 0.75, s * 0.95, s * 0.75, 0, -s * 0.8, p.color);
    tri(ctx, 0, -s * 0.8, s * 0.95, s * 0.75, s * 0.3, s * 0.75, p.tone);
    tri(ctx, -s * 0.34, s * 0.75, s * 0.34, s * 0.75, 0, -s * 0.28, p.variant ? '#ffd27a' : '#2c2438');
    if (p.variant) glow(ctx, 0, s * 0.35, s * 0.8, '#ffd27a', 0.35);
    stroke(ctx, [-s * 0.95, s * 0.75, -s * 1.15, s * 0.95], 2.5, '#8a94a8');
    stroke(ctx, [s * 0.95, s * 0.75, s * 1.15, s * 0.95], 2.5, '#8a94a8');
    ellipse(ctx, 0, s * 0.82, s * 1.05, s * 0.12, 'rgba(255,255,255,0.55)');
  },
  snowman(ctx, p, s) {
    circle(ctx, 0, s * 0.48, s * 0.55, '#fdfdff');
    circle(ctx, 0, -s * 0.32, s * 0.4, '#fdfdff');
    box(ctx, -s * 0.42, -s * 0.78, s * 0.84, s * 0.14, '#2c3448', 3);
    box(ctx, -s * 0.28, -s * 1.12, s * 0.56, s * 0.38, '#2c3448', 3);
    box(ctx, -s * 0.28, -s * 0.86, s * 0.56, s * 0.12, p.color, 2);
    tri(ctx, s * 0.08, -s * 0.3, s * 0.62, -s * 0.22, s * 0.08, -s * 0.18, '#e2703a');
    circle(ctx, -s * 0.14, -s * 0.44, 3.2, '#2c3448');
    const buttons = p.variant ? 3 : 2;
    for (let i = 0; i < buttons; i += 1) circle(ctx, 0, s * (0.22 + i * 0.26), s * 0.07, '#2c3448');
    stroke(ctx, [-s * 0.42, s * 0.25, -s * 0.95, -s * 0.15], 4, '#5c4030');
    stroke(ctx, [s * 0.42, s * 0.25, s * 0.92, s * 0.02], 4, '#5c4030');
    box(ctx, -s * 0.34, -s * 0.02, s * 0.68, s * 0.18, p.color, 4);
  },
  sled(ctx, p, s) {
    for (let i = 0; i < 4; i += 1) box(ctx, -s * 0.85 + i * s * 0.44, -s * 0.1, s * 0.34, s * 0.16, i % 2 ? p.tone : p.color, 3);
    for (const dx of [-0.6, 0.55]) stroke(ctx, [dx * s, s * 0.06, dx * s, s * 0.5], 5, '#5c4030');
    ctx.beginPath(); ctx.moveTo(-s * 0.95, s * 0.62); ctx.lineTo(s * 0.85, s * 0.62);
    ctx.quadraticCurveTo(s * 1.2, s * 0.62, s * 1.15, s * 0.2);
    ctx.lineWidth = 5; ctx.strokeStyle = '#8a94a8'; ctx.lineCap = 'round'; ctx.stroke();
    if (p.variant) { box(ctx, -s * 0.4, -s * 0.62, s * 0.75, s * 0.52, '#c94f4f', 4);
      stroke(ctx, [-s * 0.02, -s * 0.62, -s * 0.02, -s * 0.1], 4, '#f2c14e'); }
  },
  campfire(ctx, p, s, time) {
    glow(ctx, 0, -s * 0.1, s * 1.5, '#ff9a5c', 0.45);
    for (const a of [-0.5, 0, 0.5]) {
      ctx.save(); ctx.translate(0, s * 0.55); ctx.rotate(a);
      box(ctx, -s * 0.55, -s * 0.09, s * 1.1, s * 0.18, '#5c4030', 5); ctx.restore();
    }
    const flames = p.variant ? 3 : 2;
    const cols = ['#e2703a', '#f2a65e', '#ffd27a'];
    for (let i = 0; i < flames; i += 1) {
      const w = s * (0.62 - i * 0.16);
      const h = s * (1.05 - i * 0.22) + Math.sin(time * 7 + i * 2 + p.x) * s * 0.07;
      ctx.beginPath();
      ctx.moveTo(-w / 2, s * 0.5);
      ctx.quadraticCurveTo(-w / 2, -h * 0.3, 0, -h);
      ctx.quadraticCurveTo(w / 2, -h * 0.3, w / 2, s * 0.5);
      ctx.closePath(); ctx.fillStyle = cols[i]; ctx.fill();
    }
    for (let i = 0; i < 5; i += 1) circle(ctx, Math.cos(i * 1.26) * s * 0.78, s * 0.68 + Math.sin(i * 1.26) * s * 0.1, s * 0.14, '#8a94a8');
  },
  mug(ctx, p, s) {
    box(ctx, -s * 0.55, -s * 0.5, s * 1.05, s * 1.15, p.color, 6);
    ctx.beginPath(); ctx.arc(s * 0.68, s * 0.05, s * 0.34, -1.25, 1.25);
    ctx.lineWidth = s * 0.15; ctx.strokeStyle = p.color; ctx.stroke();
    ellipse(ctx, -s * 0.02, -s * 0.5, s * 0.52, s * 0.13, '#6e4a2e');
    if (p.variant) { // steam curls
      for (const dx of [-0.25, 0.15]) {
        ctx.beginPath(); ctx.moveTo(dx * s, -s * 0.72);
        ctx.quadraticCurveTo(dx * s + s * 0.22, -s * 0.95, dx * s, -s * 1.18);
        ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
    circle(ctx, -s * 0.02, s * 0.12, s * 0.2, p.tone);
  },
  globe(ctx, p, s) {
    circle(ctx, 0, -s * 0.18, s * 0.72, p.color);
    ellipse(ctx, -s * 0.3, -s * 0.42, s * 0.3, s * 0.2, p.tone);
    ellipse(ctx, s * 0.34, s * 0.02, s * 0.26, s * 0.34, p.tone);
    ellipse(ctx, -s * 0.12, s * 0.28, s * 0.2, s * 0.14, p.tone);
    if (p.variant) ellipse(ctx, s * 0.05, -s * 0.72, s * 0.2, s * 0.12, p.tone);
    ctx.beginPath(); ctx.arc(0, -s * 0.18, s * 0.8, -0.5, 2.2);
    ctx.lineWidth = 4; ctx.strokeStyle = '#c9a24d'; ctx.stroke();
    stroke(ctx, [0, s * 0.58, 0, s * 0.82], 5, '#5c4030');
    ellipse(ctx, 0, s * 0.9, s * 0.55, s * 0.13, '#5c4030');
  },
  plant(ctx, p, s) {
    tri(ctx, -s * 0.5, s * 0.25, s * 0.5, s * 0.25, s * 0.36, s * 0.9, p.color);
    tri(ctx, -s * 0.5, s * 0.25, -s * 0.36, s * 0.9, s * 0.36, s * 0.9, p.tone);
    box(ctx, -s * 0.56, s * 0.08, s * 1.12, s * 0.2, p.tone, 3);
    const leaves = p.variant ? 6 : 4;
    for (let i = 0; i < leaves; i += 1) {
      const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.42;
      ellipse(ctx, Math.cos(a) * s * 0.52, s * 0.05 + Math.sin(a) * s * 0.52, s * 0.34, s * 0.15, i % 2 ? '#3e7a4e' : '#55a05e');
    }
  },
  scroll(ctx, p, s) {
    box(ctx, -s * 0.72, -s * 0.62, s * 1.44, s * 1.24, '#f2e4c2', 6);
    ellipse(ctx, -s * 0.72, 0, s * 0.16, s * 0.62, p.tone);
    ellipse(ctx, s * 0.72, 0, s * 0.16, s * 0.62, p.tone);
    const lines = p.variant ? 4 : 3;
    for (let i = 0; i < lines; i += 1) {
      box(ctx, -s * 0.45, -s * 0.4 + i * s * 0.26, s * (0.9 - (i % 2) * 0.25), 4, '#8a7a5c', 2);
    }
    circle(ctx, s * 0.38, s * 0.42, s * 0.15, p.color);
  },
  puddle(ctx, p, s, time) {
    ellipse(ctx, 0, s * 0.25, s * 0.95, s * 0.34, p.color);
    ellipse(ctx, -s * 0.2, s * 0.18, s * 0.5, s * 0.18, p.tone);
    const rings = p.variant ? 3 : 2;
    for (let i = 0; i < rings; i += 1) {
      const phase = (time * 0.7 + i / rings + p.x * 0.01) % 1;
      ctx.beginPath();
      ctx.ellipse(-s * 0.35 + i * s * 0.38, s * 0.22, s * 0.1 + phase * s * 0.24, s * 0.04 + phase * s * 0.09, 0, 0, Math.PI * 2);
      ctx.lineWidth = 2; ctx.strokeStyle = `rgba(220,235,250,${0.75 * (1 - phase)})`; ctx.stroke();
    }
    ellipse(ctx, s * 0.3, s * 0.32, s * 0.22, s * 0.07, 'rgba(255,210,122,0.55)');
  },
  windowBlock(ctx, p, s) {
    box(ctx, -s * 0.8, -s * 0.95, s * 1.6, s * 1.9, p.color, 4);
    box(ctx, -s * 0.8, -s * 0.95, s * 1.6, s * 0.18, p.tone, 4);
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        const lit = ((row * 3 + col + (p.variant ? 1 : 0)) % 3) !== 0;
        box(ctx, -s * 0.58 + col * s * 0.44, -s * 0.6 + row * s * 0.52, s * 0.3, s * 0.38,
          lit ? '#ffd27a' : '#2c3648', 2);
      }
    }
  },
  tram(ctx, p, s) {
    box(ctx, -s * 0.95, -s * 0.62, s * 1.9, s * 1.15, p.color, 8);
    box(ctx, -s * 0.95, s * 0.12, s * 1.9, s * 0.16, p.tone, 3);
    const windows = p.variant ? 4 : 3;
    for (let i = 0; i < windows; i += 1) {
      box(ctx, -s * 0.78 + i * (s * 1.56 / windows), -s * 0.44, s * 1.56 / windows - 7, s * 0.44, '#ffe9a8', 3);
    }
    stroke(ctx, [0, -s * 0.62, -s * 0.4, -s * 0.98], 3.5, '#1e2735');
    stroke(ctx, [0, -s * 0.62, s * 0.4, -s * 0.98], 3.5, '#1e2735');
    circle(ctx, -s * 0.55, s * 0.66, s * 0.17, '#1e2735');
    circle(ctx, s * 0.55, s * 0.66, s * 0.17, '#1e2735');
    glow(ctx, s * 0.95, s * 0.28, s * 0.55, '#ffe9a8', 0.5);
    circle(ctx, s * 0.92, s * 0.28, s * 0.1, '#fff3c8');
  },
};

/** Paint one prop centred on (prop.x, prop.y). `time` drives only gentle life (flames, sway). */
export function drawProp(ctx, prop, time) {
  const painter = PAINTERS[prop.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.flip) ctx.scale(-1, 1);
  // A soft contact shadow grounds every object in its scene.
  ellipse(ctx, 0, prop.size * 0.92, prop.size * 0.72, prop.size * 0.14, 'rgba(10,6,20,0.22)');
  painter(ctx, prop, prop.size, time);
  ctx.restore();
}

/** The kinds props.js can paint — differences.js checks a level only asks for these. */
export const PROP_KINDS = Object.keys(PAINTERS);
