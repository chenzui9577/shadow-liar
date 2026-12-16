// paint.js — every picture in THE SHADOW LIAR is painted here in code:
// twelve scene backdrops, forty actor kinds, and the shadow painter that
// tells the truth on the left panel and lies twelve ways on the right.
import { PANEL_W, PANEL_H, SWAP_TO } from './scenes.js';

export const SHADOW_INK = '#1c1440';
// A lying shadow is inked violet — a whisper of wrongness you can learn to see.
export const LIE_INK = '#4a1e6e';

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

function ell(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function circ(ctx, x, y, r, color) { ell(ctx, x, y, r, r, color); }
function tri(ctx, x1, y1, x2, y2, x3, y3, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fill();
}
function box(ctx, x, y, w, h, color, r = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  if (r > 0 && ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  ctx.fill();
}
function line(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function arc(ctx, x, y, r, a0, a1, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, a0, a1); ctx.stroke();
}

// ---------------------------------------------------------------- backdrop
export function paintBackdrop(ctx, scene, seed, t = 0) {
  const rnd = mulberry(seed * 7919 + 13);
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, scene.sky[0]); sky.addColorStop(1, scene.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, PANEL_W, 520);

  const night = !!scene.sun.moon;
  if (night) {
    for (let i = 0; i < 90; i++) {
      const x = rnd() * PANEL_W, y = rnd() * 260, r = rnd() * 1.7 + 0.4;
      ctx.globalAlpha = 0.35 + rnd() * 0.65;
      circ(ctx, x, y, r, '#ffffff');
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 5; i++) {
      const cx = ((rnd() * 620 + t * 4) % 640) - 40, cy = 34 + rnd() * 90;
      ell(ctx, cx, cy, 42, 13, '#ffffff'); ell(ctx, cx + 26, cy + 4, 30, 10, '#ffffff');
      ell(ctx, cx - 28, cy + 5, 26, 9, '#ffffff');
    }
    ctx.globalAlpha = 1;
  }

  // sun or moon with a soft halo
  const s = scene.sun;
  const halo = ctx.createRadialGradient(s.x, s.y, s.r * 0.4, s.x, s.y, s.r * 3.1);
  halo.addColorStop(0, night ? 'rgba(246,236,215,0.5)' : 'rgba(255,240,180,0.75)');
  halo.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = halo; ctx.fillRect(s.x - s.r * 3.2, s.y - s.r * 3.2, s.r * 6.4, s.r * 6.4);
  circ(ctx, s.x, s.y, s.r, s.color);
  if (night) {
    circ(ctx, s.x - s.r * 0.35, s.y - s.r * 0.2, s.r * 0.16, 'rgba(180,170,150,0.55)');
    circ(ctx, s.x + s.r * 0.3, s.y + s.r * 0.35, s.r * 0.12, 'rgba(180,170,150,0.5)');
    circ(ctx, s.x + s.r * 0.45, s.y - s.r * 0.45, s.r * 0.1, 'rgba(180,170,150,0.45)');
  }

  paintBackdropKind(ctx, scene, rnd, t);

  // rolling hill band then the ground the actors stand on
  ctx.fillStyle = scene.hill;
  ctx.beginPath(); ctx.moveTo(0, 332);
  for (let x = 0; x <= PANEL_W; x += 40) ctx.lineTo(x, 316 + Math.sin(x * 0.021 + seed) * 12);
  ctx.lineTo(PANEL_W, 352); ctx.lineTo(0, 352); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, 336, 0, 520);
  g.addColorStop(0, scene.ground); g.addColorStop(1, scene.groundDark);
  ctx.fillStyle = g; ctx.fillRect(0, 338, PANEL_W, 520 - 338);
  // ground speckle so shadows have something to fall across
  for (let i = 0; i < 130; i++) {
    const x = rnd() * PANEL_W, y = 344 + rnd() * 168;
    ctx.globalAlpha = 0.1 + rnd() * 0.16;
    ell(ctx, x, y, 3 + rnd() * 9, 1.4 + rnd() * 2.4, night ? '#0a0f2a' : '#7a5a2e');
  }
  ctx.globalAlpha = 1;
}

function paintBackdropKind(ctx, scene, rnd, t) {
  const kind = scene.backdrop;
  const far = shade(scene.hill.startsWith('#') ? scene.hill : '#888888', -26);
  if (kind === 'dunes') {
    ctx.fillStyle = far;
    for (const [y, a] of [[300, 26], [322, 18]]) {
      ctx.beginPath(); ctx.moveTo(0, y + a);
      ctx.quadraticCurveTo(150, y - a, 320, y + 6);
      ctx.quadraticCurveTo(460, y + a, 560, y - 8);
      ctx.lineTo(560, 352); ctx.lineTo(0, 352); ctx.closePath(); ctx.fill();
    }
    ell(ctx, 300, 344, 120, 12, '#5ec8d8'); ell(ctx, 300, 342, 96, 8, '#8fe0ea');
  } else if (kind === 'pines' || kind === 'peaks') {
    if (kind === 'peaks') {
      for (const [x, h] of [[70, 190], [210, 240], [360, 205], [500, 225]]) {
        tri(ctx, x - 110, 336, x, 336 - h, x + 110, 336, far);
        tri(ctx, x - 30, 336 - h + 58, x, 336 - h, x + 30, 336 - h + 58, '#ffffff');
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = 26 + i * 64 + rnd() * 18, h = 74 + rnd() * 46;
      tri(ctx, x - 20, 338, x, 338 - h, x + 20, 338, shade('#2f6d4f', -18));
      tri(ctx, x - 14, 338 - h * 0.45, x, 338 - h * 1.08, x + 14, 338 - h * 0.45, shade('#2f6d4f', -6));
    }
  } else if (kind === 'ruins') {
    for (const x of [52, 150, 402, 500]) {
      box(ctx, x - 13, 196, 26, 142, '#b8bfae');
      box(ctx, x - 19, 182, 38, 16, '#9aa58e');
      box(ctx, x - 19, 330, 38, 12, '#9aa58e');
      line(ctx, x - 5, 206, x - 5, 326, 3, 'rgba(90,100,80,0.5)');
      line(ctx, x + 6, 206, x + 6, 326, 3, 'rgba(90,100,80,0.5)');
    }
    box(ctx, 36, 168, 140, 16, '#a8b29a'); box(ctx, 386, 168, 140, 16, '#a8b29a');
    for (let i = 0; i < 26; i++) {
      const x = rnd() * PANEL_W, y = 60 + rnd() * 150;
      ell(ctx, x, y, 16 + rnd() * 22, 9 + rnd() * 10, 'rgba(46,125,79,0.5)');
    }
  } else if (kind === 'sea') {
    ctx.fillStyle = '#3aa8c8'; ctx.fillRect(0, 238, PANEL_W, 104);
    ctx.fillStyle = '#5ec8d8'; ctx.fillRect(0, 238, PANEL_W, 10);
    for (let i = 0; i < 22; i++) {
      const x = rnd() * PANEL_W, y = 256 + rnd() * 72;
      arc(ctx, x, y, 9 + rnd() * 8, Math.PI * 1.08, Math.PI * 1.92, 2.4, 'rgba(255,255,255,0.75)');
    }
    ell(ctx, 120, 96, 30, 8, 'rgba(255,255,255,0.9)');
    tri(ctx, 96, 92, 120, 76, 120, 96, '#ffffff'); tri(ctx, 122, 96, 122, 80, 142, 96, '#f2f2f2');
  } else if (kind === 'hills') {
    ctx.fillStyle = far;
    ctx.beginPath(); ctx.moveTo(0, 336);
    ctx.quadraticCurveTo(140, 236, 300, 308);
    ctx.quadraticCurveTo(430, 248, 560, 316);
    ctx.lineTo(560, 352); ctx.lineTo(0, 352); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) {
      const x = 40 + i * 80 + rnd() * 24;
      circ(ctx, x, 296 + rnd() * 22, 17 + rnd() * 9, shade(scene.hill, 14));
      box(ctx, x - 3, 306, 6, 30, '#6e4a26');
    }
  } else if (kind === 'fair') {
    // ferris wheel silhouette
    const cx = 448, cy = 168, r = 104;
    arc(ctx, cx, cy, r, 0, Math.PI * 2, 6, 'rgba(120,60,90,0.65)');
    arc(ctx, cx, cy, r * 0.62, 0, Math.PI * 2, 4, 'rgba(120,60,90,0.5)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.05;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      line(ctx, cx, cy, x, y, 3, 'rgba(120,60,90,0.55)');
      box(ctx, x - 11, y - 2, 22, 17, ['#e23e57', '#f2b33d', '#4361ee', '#3fe0a8'][i % 4], 5);
    }
    line(ctx, cx, cy, cx - 52, 340, 7, 'rgba(120,60,90,0.7)');
    line(ctx, cx, cy, cx + 52, 340, 7, 'rgba(120,60,90,0.7)');
    // bunting
    for (const [y0, sag] of [[54, 34], [96, 26]]) {
      ctx.strokeStyle = 'rgba(90,50,80,0.7)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-6, y0);
      ctx.quadraticCurveTo(280, y0 + sag * 2, 566, y0 - 8); ctx.stroke();
      for (let i = 0; i < 13; i++) {
        const u = i / 12, x = -6 + u * 572;
        const y = y0 + Math.sin(u * Math.PI) * sag * 1.55 - u * 8;
        tri(ctx, x - 9, y, x + 9, y, x, y + 20,
          ['#e23e57', '#f2b33d', '#4361ee', '#3fe0a8', '#ff7fa5'][i % 5]);
      }
    }
  } else if (kind === 'volcano') {
    tri(ctx, 150, 340, 300, 96, 450, 340, '#7a5a48');
    tri(ctx, 262, 150, 300, 96, 338, 150, '#5e4638');
    ell(ctx, 300, 104, 26, 8, '#ff7a2e');
    ctx.beginPath();
    ctx.moveTo(292, 110); ctx.quadraticCurveTo(278, 190, 296, 262);
    ctx.quadraticCurveTo(306, 306, 300, 340); ctx.lineTo(322, 340);
    ctx.quadraticCurveTo(316, 240, 312, 112); ctx.closePath();
    ctx.fillStyle = '#ff8a3d'; ctx.fill();
    for (let i = 0; i < 16; i++) {
      const x = 268 + rnd() * 64, y = 60 + rnd() * 46;
      circ(ctx, x, y, 7 + rnd() * 13, 'rgba(120,110,120,0.4)');
    }
    ctx.fillStyle = '#3aa8c8'; ctx.fillRect(0, 322, PANEL_W, 20);
  } else if (kind === 'alley') {
    const neon = ['#ff5d7a', '#3fe0a8', '#f2b33d', '#5ec8ff', '#c77dff'];
    let x = -8;
    for (let i = 0; x < PANEL_W; i++) {
      const w = 66 + rnd() * 54, h = 190 + rnd() * 120;
      box(ctx, x, 342 - h, w, h, i % 2 ? '#1a2145' : '#141a38');
      for (let wy = 342 - h + 18; wy < 318; wy += 30) {
        for (let wx = x + 10; wx < x + w - 14; wx += 24) {
          if (rnd() > 0.45) box(ctx, wx, wy, 13, 17, rnd() > 0.3 ? '#ffd97a' : neon[i % 5]);
        }
      }
      if (i % 2 === 0) {
        ctx.save();
        ctx.shadowColor = neon[i % 5]; ctx.shadowBlur = 16;
        box(ctx, x + 8, 342 - h + 8, w - 16, 15, neon[i % 5], 7);
        ctx.restore();
      }
      x += w + 5;
    }
    ctx.strokeStyle = 'rgba(160,200,255,0.4)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 70; i++) {
      const rx = rnd() * PANEL_W, ry = rnd() * 520;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13); ctx.stroke();
    }
  } else if (kind === 'manor') {
    box(ctx, 196, 150, 168, 192, '#171f42');
    tri(ctx, 182, 152, 280, 84, 378, 152, '#10162f');
    box(ctx, 262, 96, 36, 60, '#171f42'); tri(ctx, 256, 98, 280, 62, 304, 98, '#10162f');
    for (const [x, y] of [[222, 190], [262, 190], [302, 190], [222, 244], [302, 244], [272, 116]]) {
      box(ctx, x, y, 20, 30, '#ffd97a');
      line(ctx, x + 10, y, x + 10, y + 30, 2.4, '#171f42');
    }
    box(ctx, 266, 282, 30, 60, '#0d1230');
    for (let x = 8; x < PANEL_W; x += 26) {
      box(ctx, x, 312, 5, 30, '#10162f');
      tri(ctx, x - 2, 312, x + 2.5, 300, x + 7, 312, '#10162f');
    }
    box(ctx, 0, 322, PANEL_W, 5, '#10162f');
  } else if (kind === 'aurora') {
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= PANEL_W; x += 16) {
        const y = 52 + band * 34 + Math.sin(x * 0.012 + band * 1.7 + t * 0.24) * 22;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let x = PANEL_W; x >= 0; x -= 16) {
        const y = 96 + band * 34 + Math.sin(x * 0.012 + band * 1.7 + t * 0.24) * 22;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = ['rgba(63,224,168,0.30)', 'rgba(94,200,255,0.24)', 'rgba(199,125,255,0.20)'][band];
      ctx.fill();
    }
    for (const [x, h] of [[60, 150], [500, 170]]) {
      tri(ctx, x - 90, 340, x, 340 - h, x + 90, 340, far);
      tri(ctx, x - 24, 340 - h + 44, x, 340 - h, x + 24, 340 - h + 44, '#eef6fd');
    }
  }
}

// ------------------------------------------------------------------ actors
// Each painter draws in local space: feet at (0,0), body rising to about
// y=-100. In silhouette mode every paint becomes the shadow ink, so the same
// drawing serves as the actor and as its shadow.
export function paintActor(ctx, kind, color, sil = false, t = 0, shadowInk = SHADOW_INK) {
  const C = (c) => (sil ? shadowInk : c);
  const main = C(color), dark = C(shade(color, -42)), light = C(shade(color, 38));
  const ink = C('#2b2440'), white = C('#ffffff'), cream = C('#fff3d6');
  const P = ACTOR_PAINTERS[kind] || ACTOR_PAINTERS.cat;
  P(ctx, { C, main, dark, light, ink, white, cream, sil, t });
}

const ACTOR_PAINTERS = {
  tree(ctx, p) {
    box(ctx, -6, -52, 12, 52, p.C('#7a4a2b'), 4);
    line(ctx, -2, -44, -24, -66, 7, p.C('#7a4a2b'));
    line(ctx, 2, -48, 24, -70, 7, p.C('#7a4a2b'));
    circ(ctx, 0, -82, 34, p.main); circ(ctx, -27, -64, 24, p.dark);
    circ(ctx, 27, -64, 24, p.main); circ(ctx, -8, -94, 20, p.light);
    if (!p.sil) for (const [x, y] of [[-18, -78], [12, -88], [22, -60], [-4, -66]]) circ(ctx, x, y, 4.5, '#e23e57');
  },
  pine(ctx, p) {
    box(ctx, -5, -26, 10, 26, p.C('#6e4a26'), 3);
    tri(ctx, -30, -18, 0, -64, 30, -18, p.dark);
    tri(ctx, -24, -44, 0, -86, 24, -44, p.main);
    tri(ctx, -16, -68, 0, -104, 16, -68, p.light);
    if (!p.sil) circ(ctx, 0, -104, 4, '#f2b33d');
  },
  palm(ctx, p) {
    ctx.strokeStyle = p.C('#8a5a33'); ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -48, 18, -84); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      ctx.strokeStyle = i % 2 ? p.dark : p.main; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(18, -84);
      ctx.quadraticCurveTo(18 + Math.cos(a) * 34, -84 - Math.sin(a) * 30 - 8,
        18 + Math.cos(a) * 52, -84 - Math.sin(a) * 22 + 16);
      ctx.stroke();
    }
    circ(ctx, 12, -80, 6, p.C('#6e4a26')); circ(ctx, 24, -78, 6, p.C('#6e4a26'));
  },
  cactus(ctx, p) {
    box(ctx, -13, -92, 26, 92, p.main, 13);
    box(ctx, -34, -66, 13, 34, p.main, 7); box(ctx, -34, -40, 24, 12, p.main, 6);
    box(ctx, 21, -78, 13, 40, p.dark, 7); box(ctx, 10, -50, 24, 12, p.dark, 6);
    if (!p.sil) {
      circ(ctx, 0, -96, 7, '#ff7fa5'); circ(ctx, 0, -96, 3, '#ffd97a');
      for (const y of [-76, -56, -36]) { circ(ctx, -6, y, 2, '#dff5e6'); circ(ctx, 7, y - 8, 2, '#dff5e6'); }
    }
  },
  lamp(ctx, p) {
    box(ctx, -4, -86, 8, 86, p.ink, 3);
    box(ctx, -16, -6, 32, 7, p.ink, 3);
    tri(ctx, -17, -86, 0, -106, 17, -86, p.ink);
    box(ctx, -12, -88, 24, 26, p.C('#ffd97a'), 5);
    if (!p.sil) { circ(ctx, 0, -75, 6, '#fff3c4'); }
    line(ctx, 0, -88, 0, -62, 3, p.ink);
  },
  cat(ctx, p) {
    ell(ctx, 0, -24, 24, 22, p.main);                       // sitting body
    circ(ctx, 0, -56, 17, p.main);                          // head
    tri(ctx, -15, -66, -13, -84, -3, -70, p.main);
    tri(ctx, 15, -66, 13, -84, 3, -70, p.main);
    ctx.strokeStyle = p.dark; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(20, -8); ctx.quadraticCurveTo(44, -10, 42, -38); ctx.stroke();
    ell(ctx, -12, -4, 10, 5, p.dark); ell(ctx, 12, -4, 10, 5, p.dark);
    if (!p.sil) {
      circ(ctx, -6, -58, 2.6, '#2b2440'); circ(ctx, 6, -58, 2.6, '#2b2440');
      tri(ctx, -3, -50, 3, -50, 0, -46, '#ff7fa5');
      line(ctx, -16, -50, -26, -52, 1.6, 'rgba(43,36,64,0.6)');
      line(ctx, 16, -50, 26, -52, 1.6, 'rgba(43,36,64,0.6)');
    }
  },
  dog(ctx, p) {
    ell(ctx, -2, -34, 30, 19, p.main);
    circ(ctx, 28, -52, 15, p.main);
    ell(ctx, 40, -46, 10, 7, p.light);
    ell(ctx, 20, -58, 7, 14, p.dark);
    for (const x of [-22, -8, 12, 24]) box(ctx, x - 4, -22, 8, 22, p.dark, 3);
    ctx.strokeStyle = p.dark; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, -42); ctx.quadraticCurveTo(-46, -56, -40, -70); ctx.stroke();
    if (!p.sil) { circ(ctx, 32, -56, 2.6, '#2b2440'); circ(ctx, 48, -48, 3.4, '#2b2440'); }
  },
  fox(ctx, p) {
    ell(ctx, -2, -32, 29, 18, p.main);
    circ(ctx, 27, -50, 14, p.main);
    tri(ctx, 16, -60, 18, -78, 26, -62, p.main);
    tri(ctx, 32, -62, 38, -78, 40, -58, p.main);
    tri(ctx, 34, -52, 52, -44, 34, -38, p.cream);
    ctx.strokeStyle = p.main; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-28, -38); ctx.quadraticCurveTo(-52, -34, -54, -12); ctx.stroke();
    circ(ctx, -54, -10, 8, p.cream);
    for (const x of [-20, -6, 12, 22]) box(ctx, x - 3.5, -20, 7, 20, p.dark, 3);
    if (!p.sil) { circ(ctx, 30, -53, 2.4, '#2b2440'); circ(ctx, 50, -44, 3, '#2b2440'); }
  },
  rabbit(ctx, p) {
    ell(ctx, 0, -22, 22, 20, p.main);
    circ(ctx, 6, -50, 15, p.main);
    ell(ctx, -2, -80, 6, 20, p.main); ell(ctx, 14, -80, 6, 20, p.dark);
    if (!p.sil) { ell(ctx, -2, -80, 3, 14, '#ffb3c8'); ell(ctx, 14, -80, 3, 14, '#ffb3c8'); }
    circ(ctx, -22, -16, 8, p.white);
    ell(ctx, 10, -4, 13, 5, p.dark);
    if (!p.sil) { circ(ctx, 11, -53, 2.4, '#2b2440'); circ(ctx, 20, -47, 2.6, '#ff7fa5'); }
  },
  owl(ctx, p) {
    box(ctx, -4, -34, 8, 34, p.C('#6e4a26'), 3);
    line(ctx, -20, -34, 20, -34, 7, p.C('#6e4a26'));
    ell(ctx, 0, -62, 21, 27, p.main);
    tri(ctx, -18, -82, -14, -98, -4, -86, p.dark);
    tri(ctx, 18, -82, 14, -98, 4, -86, p.dark);
    ell(ctx, 0, -54, 13, 16, p.cream);
    ell(ctx, -20, -62, 7, 16, p.dark); ell(ctx, 20, -62, 7, 16, p.dark);
    if (!p.sil) {
      circ(ctx, -8, -74, 6.5, '#ffffff'); circ(ctx, 8, -74, 6.5, '#ffffff');
      circ(ctx, -8, -74, 3, '#2b2440'); circ(ctx, 8, -74, 3, '#2b2440');
      tri(ctx, -4, -66, 4, -66, 0, -60, '#f2b33d');
    }
  },
  mushroom(ctx, p) {
    box(ctx, -11, -42, 22, 42, p.cream, 8);
    ctx.fillStyle = p.main;
    ctx.beginPath(); ctx.arc(0, -40, 36, Math.PI, 0); ctx.closePath(); ctx.fill();
    ell(ctx, 0, -40, 36, 8, p.dark);
    if (!p.sil) for (const [x, y, r] of [[-18, -58, 6], [8, -68, 7], [22, -52, 5], [-4, -50, 4]]) circ(ctx, x, y, r, '#ffffff');
    circ(ctx, -30, -6, 9, p.main); box(ctx, -34, -10, 8, 10, p.cream, 3);
  },
  umbrella(ctx, p) {
    line(ctx, 0, 0, 0, -72, 5, p.C('#6e4a26'));
    ctx.fillStyle = p.main;
    ctx.beginPath(); ctx.arc(0, -70, 46, Math.PI, 0); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const x = -46 + i * 23;
      ctx.fillStyle = i % 2 ? p.light : p.main;
      ctx.beginPath(); ctx.arc(x + 11.5, -70, 11.5, Math.PI, 0); ctx.closePath(); ctx.fill();
    }
    line(ctx, 0, -116, 0, -104, 4, p.C('#6e4a26'));
    circ(ctx, 0, -118, 4, p.dark);
  },
  house(ctx, p) {
    box(ctx, -38, -58, 76, 58, p.cream, 3);
    tri(ctx, -46, -56, 0, -96, 46, -56, p.main);
    box(ctx, 20, -92, 12, 24, p.dark, 2);
    box(ctx, -10, -38, 20, 38, p.C('#7a4a2b'), 8);
    if (!p.sil) circ(ctx, 5, -19, 2.6, '#f2b33d');
    box(ctx, -30, -48, 15, 15, p.C('#ffd97a'), 2);
    box(ctx, 16, -48, 15, 15, p.C('#ffd97a'), 2);
    line(ctx, -22.5, -48, -22.5, -33, 2.4, p.C('#7a4a2b'));
    line(ctx, 23.5, -48, 23.5, -33, 2.4, p.C('#7a4a2b'));
  },
  tent(ctx, p) {
    tri(ctx, -46, 0, 0, -78, 46, 0, p.main);
    tri(ctx, -46, 0, 0, -78, 0, 0, p.light);
    tri(ctx, -15, 0, 0, -44, 15, 0, p.ink);
    line(ctx, 0, -78, 0, -94, 3.4, p.C('#6e4a26'));
    tri(ctx, 0, -94, 20, -88, 0, -82, p.C('#f2b33d'));
    line(ctx, -46, 0, -58, 2, 2.6, p.dark); line(ctx, 46, 0, 58, 2, 2.6, p.dark);
  },
  snowman(ctx, p) {
    circ(ctx, 0, -20, 24, p.white); circ(ctx, 0, -56, 17, p.white); circ(ctx, 0, -84, 13, p.white);
    box(ctx, -14, -96, 28, 6, p.ink, 3); box(ctx, -9, -112, 18, 17, p.ink, 3);
    line(ctx, -16, -58, -38, -76, 5, p.C('#7a4a2b'));
    line(ctx, 16, -58, 38, -70, 5, p.C('#7a4a2b'));
    if (!p.sil) {
      circ(ctx, -4.5, -87, 2, '#2b2440'); circ(ctx, 4.5, -87, 2, '#2b2440');
      tri(ctx, 0, -83, 15, -80, 0, -78, '#e8720c');
      circ(ctx, 0, -60, 2.6, '#2b2440'); circ(ctx, 0, -50, 2.6, '#2b2440');
      box(ctx, -11, -74, 22, 7, '#e23e57', 3);
    }
  },
  pumpkin(ctx, p) {
    ell(ctx, 0, -28, 34, 27, p.main);
    ell(ctx, 0, -28, 20, 27, p.light); ell(ctx, 0, -28, 9, 26, p.main);
    box(ctx, -4, -62, 9, 13, p.C('#3d7a3a'), 3);
    if (!p.sil) {
      tri(ctx, -16, -36, -6, -36, -11, -26, '#3a2410');
      tri(ctx, 16, -36, 6, -36, 11, -26, '#3a2410');
      ctx.fillStyle = '#3a2410';
      ctx.beginPath(); ctx.arc(0, -20, 15, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineTo(8, -14); ctx.lineTo(2, -19); ctx.lineTo(-4, -13); ctx.lineTo(-10, -18);
      ctx.closePath(); ctx.fill();
      circ(ctx, 0, -24, 4, '#ffd97a');
    }
  },
  signpost(ctx, p) {
    box(ctx, -4, -92, 8, 92, p.C('#7a4a2b'), 3);
    ctx.fillStyle = p.main;
    ctx.beginPath();
    ctx.moveTo(-34, -92); ctx.lineTo(22, -92); ctx.lineTo(36, -82); ctx.lineTo(22, -72); ctx.lineTo(-34, -72);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.dark;
    ctx.beginPath();
    ctx.moveTo(30, -66); ctx.lineTo(-20, -66); ctx.lineTo(-34, -57); ctx.lineTo(-20, -48); ctx.lineTo(30, -48);
    ctx.closePath(); ctx.fill();
    if (!p.sil) {
      line(ctx, -26, -82, 14, -82, 4, '#fff3d6');
      line(ctx, -12, -57, 22, -57, 4, '#fff3d6');
    }
    circ(ctx, 0, -96, 5, p.dark);
  },
  statue(ctx, p) {
    box(ctx, -22, -16, 44, 16, p.dark, 3);
    box(ctx, -15, -30, 30, 15, p.main, 3);
    box(ctx, -10, -72, 20, 44, p.main, 8);                 // robe
    circ(ctx, 0, -84, 11, p.main);
    tri(ctx, -11, -90, 0, -106, 11, -90, p.dark);          // helmet crest base
    arc(ctx, 0, -94, 13, Math.PI, Math.PI * 2, 6, p.dark);
    line(ctx, 12, -66, 30, -44, 8, p.main);                // arm
    line(ctx, 30, -44, 30, -12, 5, p.dark);                // sword
    tri(ctx, 26, -12, 34, -12, 30, -2, p.dark);
    line(ctx, -12, -66, -26, -48, 8, p.main);
    if (!p.sil) { circ(ctx, -4, -85, 1.8, '#4a4a5e'); circ(ctx, 4, -85, 1.8, '#4a4a5e'); }
  },
  lighthouse(ctx, p) {
    ctx.fillStyle = p.white;
    ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-12, -88); ctx.lineTo(12, -88); ctx.lineTo(17, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.main;
    ctx.beginPath(); ctx.moveTo(-15.6, -24); ctx.lineTo(-14, -48); ctx.lineTo(14, -48); ctx.lineTo(15.6, -24);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-13.2, -66); ctx.lineTo(-12.4, -84); ctx.lineTo(12.4, -84); ctx.lineTo(13.2, -66);
    ctx.closePath(); ctx.fill();
    box(ctx, -14, -100, 28, 14, p.C('#ffd97a'), 3);
    tri(ctx, -17, -100, 0, -116, 17, -100, p.ink);
    box(ctx, -6, -20, 12, 20, p.ink, 5);
  },
  windmill(ctx, p) {
    ctx.fillStyle = p.cream;
    ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-12, -72); ctx.lineTo(12, -72); ctx.lineTo(20, 0);
    ctx.closePath(); ctx.fill();
    tri(ctx, -15, -70, 0, -88, 15, -70, p.main);
    box(ctx, -7, -26, 14, 26, p.C('#7a4a2b'), 6);
    box(ctx, -6, -58, 12, 12, p.C('#ffd97a'), 2);
    ctx.save(); ctx.translate(0, -80); ctx.rotate(p.sil ? 0.6 : 0.6 + p.t * 0.35);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate((i * Math.PI) / 2);
      box(ctx, 4, -7, 40, 13, p.main, 4);
      ctx.restore();
    }
    ctx.restore();
    circ(ctx, 0, -80, 6, p.dark);
  },
  fountain(ctx, p) {
    ell(ctx, 0, -8, 42, 12, p.dark);
    ell(ctx, 0, -13, 38, 10, p.C('#8fe0ea'));
    box(ctx, -6, -52, 12, 42, p.main, 4);
    ell(ctx, 0, -54, 22, 7, p.main);
    box(ctx, -4, -78, 8, 26, p.main, 3);
    circ(ctx, 0, -84, 7, p.light);
    ctx.strokeStyle = p.C('#bfeaff'); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dx of [-30, -16, 16, 30]) {
      ctx.beginPath(); ctx.moveTo(0, -82);
      ctx.quadraticCurveTo(dx * 0.7, -96, dx, -16); ctx.stroke();
    }
  },
  bench(ctx, p) {
    box(ctx, -40, -52, 80, 9, p.main, 4);
    box(ctx, -40, -38, 80, 9, p.dark, 4);
    box(ctx, -42, -24, 84, 9, p.main, 4);
    box(ctx, -36, -16, 8, 16, p.ink, 2); box(ctx, 28, -16, 8, 16, p.ink, 2);
    box(ctx, -40, -52, 7, 36, p.ink, 2); box(ctx, 33, -52, 7, 36, p.ink, 2);
  },
  bicycle(ctx, p) {
    arc(ctx, -30, -18, 18, 0, Math.PI * 2, 4.5, p.ink);
    arc(ctx, 32, -18, 18, 0, Math.PI * 2, 4.5, p.ink);
    line(ctx, -30, -18, -6, -46, 4.5, p.main);
    line(ctx, -6, -46, 24, -48, 4.5, p.main);
    line(ctx, 24, -48, 32, -18, 4.5, p.main);
    line(ctx, -6, -46, 4, -18, 4.5, p.main);
    line(ctx, 4, -18, -30, -18, 4, p.dark);
    line(ctx, 24, -48, 28, -60, 4.5, p.ink);
    line(ctx, 20, -62, 36, -60, 5, p.ink);
    box(ctx, -16, -54, 20, 6, p.C('#7a4a2b'), 3);
    circ(ctx, 4, -18, 6, p.dark);
  },
  kid(ctx, p) {
    line(ctx, -4, -34, -10, 0, 8, p.C('#33415e'));        // legs
    line(ctx, 5, -34, 13, 0, 8, p.C('#33415e'));
    box(ctx, -13, -68, 26, 38, p.main, 9);                 // coat
    circ(ctx, 0, -82, 13, p.C('#f2c49b'));                 // head
    arc(ctx, 0, -86, 13.5, Math.PI, Math.PI * 2, 8, p.dark); // cap
    line(ctx, 10, -60, 30, -84, 7.5, p.main);              // raised arm
    line(ctx, -11, -58, -24, -40, 7.5, p.main);
    if (!p.sil) {
      ctx.strokeStyle = 'rgba(43,36,64,0.65)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(30, -84);
      ctx.quadraticCurveTo(52, -110, 66, -140); ctx.stroke();
      tri(ctx, 66, -156, 84, -136, 66, -124, '#e23e57');
      tri(ctx, 66, -156, 48, -136, 66, -124, '#f2b33d');
      circ(ctx, -4, -83, 2, '#2b2440'); circ(ctx, 5, -83, 2, '#2b2440');
    } else {
      tri(ctx, 66, -156, 84, -136, 66, -124, p.main);
      tri(ctx, 66, -156, 48, -136, 66, -124, p.main);
    }
  },
  boat(ctx, p) {
    ctx.fillStyle = p.main;
    ctx.beginPath();
    ctx.moveTo(-44, -22); ctx.lineTo(44, -22); ctx.lineTo(30, 0); ctx.lineTo(-30, 0);
    ctx.closePath(); ctx.fill();
    box(ctx, -44, -28, 88, 8, p.dark, 3);
    line(ctx, 0, -24, 0, -96, 5, p.C('#7a4a2b'));
    tri(ctx, 3, -94, 3, -34, 36, -34, p.white);
    tri(ctx, -3, -88, -3, -36, -28, -36, p.light);
    tri(ctx, 0, -96, 18, -90, 0, -84, p.C('#e23e57'));
  },
  elephant(ctx, p) {
    ell(ctx, -4, -48, 36, 27, p.main);
    circ(ctx, 30, -62, 20, p.main);
    ell(ctx, 18, -60, 13, 17, p.dark);                     // ear
    ctx.strokeStyle = p.main; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(46, -56); ctx.quadraticCurveTo(58, -34, 50, -12); ctx.stroke();
    for (const x of [-28, -12, 10, 24]) box(ctx, x - 6, -30, 12, 30, p.dark, 4);
    line(ctx, -38, -56, -46, -30, 5, p.dark);
    if (!p.sil) {
      circ(ctx, 36, -66, 2.8, '#2b2440');
      arc(ctx, 42, -48, 9, 0.2, 1.5, 4, '#ffffff');
      box(ctx, -24, -82, 34, 12, '#e23e57', 5);
    }
  },
  giraffe(ctx, p) {
    ell(ctx, -6, -46, 32, 21, p.main);
    line(ctx, 20, -58, 38, -104, 15, p.main);
    ell(ctx, 44, -108, 13, 9, p.main);
    line(ctx, 36, -114, 34, -126, 4, p.dark); circ(ctx, 34, -128, 4, p.dark);
    line(ctx, 46, -115, 46, -127, 4, p.dark); circ(ctx, 46, -129, 4, p.dark);
    for (const x of [-28, -14, 8, 20]) box(ctx, x - 4, -32, 8, 32, p.dark, 3);
    line(ctx, -36, -52, -44, -26, 5, p.dark);
    if (!p.sil) for (const [x, y] of [[-18, -52], [2, -42], [-2, -60], [28, -84], [34, -96]]) circ(ctx, x, y, 5, '#a9713f');
  },
  camel(ctx, p) {
    ell(ctx, -2, -52, 34, 20, p.main);
    circ(ctx, -16, -74, 13, p.main); circ(ctx, 12, -76, 13, p.main);
    line(ctx, 26, -58, 42, -92, 13, p.main);
    ell(ctx, 48, -96, 12, 8, p.main);
    tri(ctx, 38, -102, 42, -112, 46, -102, p.dark);
    for (const x of [-26, -12, 10, 22]) box(ctx, x - 4, -38, 8, 38, p.dark, 3);
    line(ctx, -34, -56, -42, -32, 5, p.dark);
    if (!p.sil) { circ(ctx, 50, -99, 2.4, '#2b2440'); box(ctx, -14, -84, 30, 10, '#e23e57', 4); }
  },
  flamingo(ctx, p) {
    ell(ctx, -4, -52, 26, 17, p.main);
    ctx.strokeStyle = p.main; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(18, -58); ctx.quadraticCurveTo(34, -84, 26, -102); ctx.stroke();
    circ(ctx, 26, -104, 9, p.main);
    tri(ctx, 32, -108, 48, -100, 32, -96, p.ink);
    line(ctx, -8, -38, -8, 0, 4.5, p.dark);
    line(ctx, 6, -38, 16, -18, 4.5, p.dark); line(ctx, 16, -18, 8, -2, 4.5, p.dark);
    ell(ctx, -10, -54, 17, 11, p.dark);
    if (!p.sil) circ(ctx, 28, -106, 2.2, '#2b2440');
  },
  penguin(ctx, p) {
    ell(ctx, 0, -40, 24, 40, p.main);
    ell(ctx, 0, -34, 15, 30, p.white);
    ell(ctx, -24, -48, 7, 20, p.dark); ell(ctx, 24, -48, 7, 20, p.dark);
    ell(ctx, -10, -2, 10, 4.5, p.C('#f2a33d')); ell(ctx, 10, -2, 10, 4.5, p.C('#f2a33d'));
    if (!p.sil) {
      circ(ctx, -7, -68, 3, '#2b2440'); circ(ctx, 7, -68, 3, '#2b2440');
      tri(ctx, -5, -62, 5, -62, 0, -55, '#f2a33d');
      box(ctx, -13, -52, 26, 7, '#e23e57', 3);
    }
  },
  scarecrow(ctx, p) {
    line(ctx, 0, 0, 0, -70, 7, p.C('#7a4a2b'));
    line(ctx, -38, -62, 38, -62, 6, p.C('#7a4a2b'));
    box(ctx, -16, -74, 32, 40, p.main, 6);
    circ(ctx, 0, -88, 14, p.C('#f2d38a'));
    ell(ctx, 0, -98, 24, 6, p.C('#d9a05b'));
    box(ctx, -11, -112, 22, 15, p.C('#d9a05b'), 4);
    for (const x of [-38, 38]) for (let i = 0; i < 3; i++)
      line(ctx, x, -62, x + (x < 0 ? -8 : 8), -52 + i * 6, 3, p.C('#f2d38a'));
    if (!p.sil) {
      circ(ctx, -5, -90, 2.2, '#2b2440'); circ(ctx, 5, -90, 2.2, '#2b2440');
      arc(ctx, 0, -84, 6, 0.2, Math.PI - 0.2, 2.2, '#2b2440');
    }
  },
  teapot(ctx, p) {
    box(ctx, -34, -34, 68, 34, p.C('#8a5a33'), 4);        // stall counter
    box(ctx, -38, -40, 76, 9, p.dark, 4);
    ell(ctx, 0, -58, 24, 18, p.main);                      // giant teapot
    tri(ctx, -22, -64, -40, -76, -24, -50, p.main);
    arc(ctx, 26, -58, 11, -1.2, 1.2, 6, p.dark);
    circ(ctx, 0, -78, 6, p.dark);
    box(ctx, -8, -80, 16, 7, p.dark, 3);
    if (!p.sil) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (const dx of [-6, 5]) {
        ctx.beginPath(); ctx.moveTo(dx, -86);
        ctx.quadraticCurveTo(dx - 5, -96, dx, -106); ctx.stroke();
      }
      circ(ctx, -18, -20, 5, '#ffd97a'); circ(ctx, 16, -20, 5, '#ffd97a');
    }
  },
  balloon(ctx, p) {
    circ(ctx, 0, -52, 14, p.C('#f2c49b'));
    box(ctx, -13, -42, 26, 42, p.main, 8);
    line(ctx, 10, -36, 26, -58, 7, p.main);
    const cols = ['#e23e57', '#f2b33d', '#4361ee', '#3fe0a8', '#ff7fa5'];
    for (let i = 0; i < 5; i++) {
      const x = 26 + (i - 2) * 15, y = -104 - (i % 2) * 14;
      if (!p.sil) {
        ctx.strokeStyle = 'rgba(43,36,64,0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(26, -58); ctx.lineTo(x, y + 16); ctx.stroke();
      }
      ell(ctx, x, y, 13, 16, p.C(cols[i]));
    }
    if (!p.sil) { circ(ctx, -4, -54, 2, '#2b2440'); circ(ctx, 5, -54, 2, '#2b2440'); }
  },
  torii(ctx, p) {
    box(ctx, -30, -78, 11, 78, p.main, 3);
    box(ctx, 19, -78, 11, 78, p.main, 3);
    ctx.fillStyle = p.dark;
    ctx.beginPath();
    ctx.moveTo(-52, -96); ctx.quadraticCurveTo(0, -84, 52, -96);
    ctx.lineTo(52, -84); ctx.quadraticCurveTo(0, -73, -52, -84);
    ctx.closePath(); ctx.fill();
    box(ctx, -40, -72, 80, 9, p.main, 3);
    box(ctx, -5, -84, 10, 20, p.dark, 2);
  },
  witch(ctx, p) {
    ctx.fillStyle = p.main;
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-9, -62); ctx.lineTo(9, -62); ctx.lineTo(24, 0);
    ctx.closePath(); ctx.fill();
    circ(ctx, 0, -74, 13, p.C('#b8e0b0'));
    ell(ctx, 0, -84, 26, 6, p.ink);
    tri(ctx, -13, -84, 8, -124, 15, -84, p.ink);
    line(ctx, 12, -52, 34, -66, 7, p.main);
    line(ctx, 34, -66, 52, -78, 4, p.C('#7a4a2b'));
    circ(ctx, 54, -79, 5, p.C('#ffd97a'));
    if (!p.sil) { circ(ctx, -4, -76, 2, '#2b2440'); circ(ctx, 5, -76, 2, '#2b2440'); }
  },
  robot(ctx, p) {
    box(ctx, -20, -66, 40, 44, p.main, 9);
    box(ctx, -16, -96, 32, 30, p.light, 8);
    line(ctx, 0, -96, 0, -110, 4, p.dark); circ(ctx, 0, -114, 5, p.C('#e23e57'));
    box(ctx, -30, -62, 10, 34, p.dark, 5); box(ctx, 20, -62, 10, 34, p.dark, 5);
    box(ctx, -15, -24, 11, 24, p.dark, 4); box(ctx, 4, -24, 11, 24, p.dark, 4);
    if (!p.sil) {
      circ(ctx, -7, -82, 4, '#3fe0a8'); circ(ctx, 7, -82, 4, '#3fe0a8');
      box(ctx, -8, -72, 16, 4, '#2b2440', 2);
      circ(ctx, 0, -50, 7, '#ffd97a'); circ(ctx, 0, -50, 3.4, '#e23e57');
    }
  },
  rocket(ctx, p) {
    ctx.fillStyle = p.white;
    ctx.beginPath();
    ctx.moveTo(0, -118); ctx.quadraticCurveTo(20, -88, 17, -34);
    ctx.lineTo(-17, -34); ctx.quadraticCurveTo(-20, -88, 0, -118);
    ctx.closePath(); ctx.fill();
    tri(ctx, -16, -52, -34, -12, -15, -16, p.main);
    tri(ctx, 16, -52, 34, -12, 15, -16, p.main);
    box(ctx, -13, -34, 26, 12, p.dark, 3);
    circ(ctx, 0, -78, 9, p.C('#5ec8ff'));
    arc(ctx, 0, -78, 9, 0, Math.PI * 2, 3.4, p.dark);
    if (!p.sil) {
      tri(ctx, -9, -20, 0, 4, 9, -20, '#f2a33d');
      tri(ctx, -5, -20, 0, -4, 5, -20, '#ffd97a');
    }
  },
  igloo(ctx, p) {
    ctx.fillStyle = p.white;
    ctx.beginPath(); ctx.arc(0, 0, 44, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = p.C('#bcd6ee'); ctx.lineWidth = 3;
    for (const r of [32, 20]) { ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.stroke(); }
    for (const a of [0.35, 0.8, 1.25, 1.9, 2.35, 2.8]) {
      line(ctx, Math.cos(a) * 20, -Math.sin(a) * 20, Math.cos(a) * 44, -Math.sin(a) * 44, 3, p.C('#bcd6ee'));
    }
    ctx.fillStyle = p.ink;
    ctx.beginPath(); ctx.arc(14, 0, 13, Math.PI, 0); ctx.closePath(); ctx.fill();
  },
  bridge(ctx, p) {
    // the troll who lives under it, mostly bridge
    arc(ctx, 0, 6, 46, Math.PI, Math.PI * 2, 15, p.main);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      line(ctx, Math.cos(a) * 38, 6 + Math.sin(a) * 38, Math.cos(a) * 54, 6 + Math.sin(a) * 54, 5, p.dark);
    }
    circ(ctx, 0, -34, 15, p.C('#7ab86b'));
    tri(ctx, -13, -44, -18, -60, -5, -48, p.C('#7ab86b'));
    tri(ctx, 13, -44, 18, -60, 5, -48, p.C('#7ab86b'));
    if (!p.sil) { circ(ctx, -5, -36, 2.4, '#2b2440'); circ(ctx, 5, -36, 2.4, '#2b2440'); }
  },
  sunflower(ctx, p) {
    line(ctx, 0, 0, 0, -72, 6, p.C('#3d7a3a'));
    ell(ctx, -14, -34, 15, 7, p.C('#4a9e4a'));
    ell(ctx, 14, -48, 15, 7, p.C('#3d7a3a'));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ell(ctx, Math.cos(a) * 21, -84 + Math.sin(a) * 21, 10, 6, p.main);
    }
    circ(ctx, 0, -84, 16, p.C('#7a4a2b'));
    if (!p.sil) for (const [x, y] of [[-6, -88], [5, -80], [0, -92], [8, -90]]) circ(ctx, x, y, 2, '#4a2e14');
  },
  beehive(ctx, p) {
    line(ctx, 0, -104, 0, -82, 5, p.C('#7a4a2b'));
    ell(ctx, 0, -48, 27, 34, p.main);
    ctx.strokeStyle = p.dark; ctx.lineWidth = 5;
    for (const y of [-70, -54, -38, -24]) {
      ctx.beginPath(); ctx.ellipse(0, y, 26 - Math.abs(y + 48) * 0.28, 7, 0, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    ell(ctx, 0, -30, 8, 10, p.ink);
    if (!p.sil) for (const [x, y] of [[-38, -66], [36, -80], [42, -44]]) {
      ell(ctx, x, y, 6, 4.5, '#f2b33d'); ell(ctx, x, y - 5, 5, 3, 'rgba(255,255,255,0.85)');
    }
  },
  gramophone(ctx, p) {
    box(ctx, -26, -30, 52, 30, p.C('#7a4a2b'), 4);
    ell(ctx, -4, -33, 24, 6, p.ink);
    ctx.fillStyle = p.main;
    ctx.beginPath();
    ctx.moveTo(8, -44); ctx.quadraticCurveTo(16, -84, 44, -100);
    ctx.lineTo(50, -66); ctx.quadraticCurveTo(28, -52, 16, -36);
    ctx.closePath(); ctx.fill();
    ell(ctx, 47, -83, 9, 19, p.light);
    line(ctx, 26, -16, 40, -16, 4, p.dark);
    circ(ctx, 43, -16, 5, p.dark);
    if (!p.sil) circ(ctx, -4, -34, 4, '#e23e57');
  },
};

// ----------------------------------------------------------------- shadows
// An honest shadow is the actor's silhouette laid on the ground, leaning away
// from the sun: point (0,-100) lands near (+55,+28). A lying shadow breaks
// one rule of that projection — that break is the difference to spot.
function shadowTransform(ctx, x, y, s, lean, squash) {
  ctx.translate(x, y);
  ctx.transform(1, 0, -lean, -squash, 0, 0);
  ctx.scale(s, s);
}

export function paintShadow(ctx, actor, lieId, night, t = 0) {
  const [kind, x, y, s, color] = actor;
  const ink = lieId ? LIE_INK : SHADOW_INK;
  ctx.save();
  ctx.globalAlpha = night ? 0.55 : 0.44;
  const ground = (lean, squash, dx = 0, scale = s, drawKind = kind, mirror = false) => {
    ctx.save();
    shadowTransform(ctx, x + dx, y + 5, scale, lean, squash);
    if (mirror) ctx.scale(-1, 1);
    paintActor(ctx, drawKind, color, true, t, ink);
    ctx.restore();
  };
  switch (lieId) {
    case 'missing':
      break;
    case 'flip':
      ground(-0.55, 0.28);
      break;
    case 'stretch':
      ground(1.3, 0.36);
      break;
    case 'shrink':
      ground(0.3, 0.16, 6, s * 0.38);
      break;
    case 'double':
      ground(0.55, 0.28);
      ground(-0.5, 0.25, 0, s * 0.85);
      break;
    case 'detached':
      ground(0.55, 0.28, 62);
      break;
    case 'twin':
      ground(0.55, 0.28, 0, s, kind, true);
      break;
    case 'swap':
      ground(0.55, 0.28, 0, s, SWAP_TO[kind] || 'cat');
      break;
    case 'upright': {
      ctx.globalAlpha = night ? 0.6 : 0.46;
      ctx.save();
      ctx.translate(x + 40 * s, y + 3);
      ctx.scale(s * 0.94, s * 0.94);
      paintActor(ctx, kind, color, true, t, ink);
      ctx.restore();
      ell(ctx, x + 40 * s, y + 5, 26 * s, 6, ink);
      break;
    }
    case 'horns':
      ctx.save();
      shadowTransform(ctx, x, y + 5, s, 0.55, 0.28);
      paintActor(ctx, kind, color, true, t, ink);
      tri(ctx, -16, -92, -26, -122, -4, -100, ink);
      tri(ctx, 16, -92, 26, -122, 4, -100, ink);
      ctx.restore();
      break;
    case 'prop':
      ctx.save();
      shadowTransform(ctx, x, y + 5, s, 0.55, 0.28);
      paintActor(ctx, kind, color, true, t, ink);
      ctx.translate(30, 0);
      paintActor(ctx, 'umbrella', color, true, t, ink);
      ctx.restore();
      break;
    case 'wave':
      ctx.save();
      shadowTransform(ctx, x, y + 5, s, 0.55, 0.28);
      paintActor(ctx, kind, color, true, t, ink);
      const sway = Math.sin(t * 5) * 10;
      line(ctx, 12, -58, 40 + sway, -96, 10, ink);
      circ(ctx, 42 + sway, -99, 8, ink);
      ctx.restore();
      break;
    default: // honest
      ground(0.55, 0.28);
  }
  ctx.restore();
}

// Paint one whole panel. `lies` maps actor index -> lie id (right panel);
// pass null for the honest left panel. Actors paint back row first.
export function paintPanel(ctx, scene, sceneIndex, lies, t = 0) {
  ctx.save();
  ctx.translate(0, -60); // scene space is 520 tall; the panel crops the empty sky
  paintBackdrop(ctx, scene, sceneIndex + 1, t);
  const night = !!scene.sun.moon;
  const order = scene.actors.map((a, i) => i)
    .sort((a, b) => scene.actors[a][2] - scene.actors[b][2]);
  for (const i of order) {
    const actor = scene.actors[i];
    paintShadow(ctx, actor, lies ? lies[i] : null, night, t);
  }
  for (const i of order) {
    const [kind, x, y, s, color] = scene.actors[i];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    paintActor(ctx, kind, color, false, t);
    ctx.restore();
  }
  // soft vignette so the panel reads as a picture, not a diagram
  ctx.restore();
  const v = ctx.createRadialGradient(280, 220, 220, 280, 230, 440);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(16,10,40,0.20)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

// Where a lie's shadow sits on the panel — the click target centre.
// Honest-shadow centre is near the feet, offset toward the lean; the special
// lies move it (detached, upright, flipped, stretched, missing stays at feet).
export function lieCentre(actor, lieId) {
  const [, x, y0, s] = actor;
  const y = y0 - 60; // panel space (see paintPanel's sky crop)
  switch (lieId) {
    case 'flip': return [x - 30 * s, y + 16];
    case 'stretch': return [x + 66 * s, y + 20];
    case 'detached': return [x + 62 + 30 * s, y + 16];
    case 'upright': return [x + 40 * s, y - 44 * s];
    case 'missing': return [x + 16 * s, y + 10];
    case 'shrink': return [x + 14 * s, y + 10];
    case 'double': return [x, y + 16];
    default: return [x + 30 * s, y + 16];
  }
}
