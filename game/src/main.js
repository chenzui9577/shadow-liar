// main.js — THE SHADOW LIAR game logic: atlas, three modes, the hunt itself
// (clicks, streaks, hints, magnifier, journal), stars, feats and screenshots.
// The pictures are painted by paint.js; this file owns state and input.
import { SCENES, LIE_TYPES, KIND_LABEL, PANEL_W, PANEL_H } from './scenes.js';
import { paintPanel, lieCentre } from './paint.js';
import {
  loadProgress, saveProgress, resetProgress, award, solvedCount, totalStars, FEATS,
} from './progress.js';
import {
  setSoundEnabled, soundEnabled, playFind, playMiss, playHint, playClick,
  playSolved, playTimeUp, startPad, stopPad,
} from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

let progress = loadProgress();
let mode = progress.mode || 'campaign';
setSoundEnabled(progress.sound !== false);

const game = {
  screen: 'atlas',
  sceneIndex: 0,
  lies: [],               // actor index -> lie id
  found: new Set(),
  hintsLeft: 3,
  hintsUsed: 0,
  streak: 0,
  streakUntil: 0,
  bestStreakRun: 0,
  score: 0,
  misses: 0,
  startedAt: 0,
  frozenElapsed: null,    // set for screenshot poses / solved
  rushBonus: 0,
  lastFindAt: 0,
  hintTarget: -1,
  hintUntil: 0,
  over: false,
  newFeats: [],
};

const fx = {
  particles: [],          // {panel, x, y, vx, vy, life, color}
  marks: [],              // misclick X marks {panel, x, y, until}
  rings: [],              // fresh find rings {x, y, born}
  popups: [],             // floating score text {x, y, text, born}
  mouse: { panel: null, x: 0, y: 0 },
  magOn: false,
  crosshair: null,        // {x, y} on the right panel, keyboard play
  toastTimer: 0,
};

const offLeft = document.createElement('canvas');
const offRight = document.createElement('canvas');
offLeft.width = offRight.width = PANEL_W;
offLeft.height = offRight.height = PANEL_H;

function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

function liesFor(sceneIndex) {
  return SCENES[sceneIndex].actors.map((_, i) => LIE_TYPES[(i + sceneIndex) % 12].id);
}

function lieSentence(sceneIndex, actorIndex) {
  const actor = SCENES[sceneIndex].actors[actorIndex];
  const lie = LIE_TYPES.find((l) => l.id === game.lies[actorIndex]);
  return {
    tag: lie.tag,
    text: `The ${KIND_LABEL[actor[0]]}'s shadow ${lie.say}.`,
  };
}

// ------------------------------------------------------------------- atlas
function paintMini(canvas, sceneIndex, lying) {
  const ctx = canvas.getContext('2d');
  const off = document.createElement('canvas');
  off.width = PANEL_W; off.height = PANEL_H;
  paintPanel(off.getContext('2d'), SCENES[sceneIndex], sceneIndex,
    lying ? liesFor(sceneIndex) : null, 1.2);
  ctx.drawImage(off, 0, 180, PANEL_W, 280, 0, 0, canvas.width, canvas.height);
}

function renderAtlas() {
  const grid = $('atlas-grid');
  grid.innerHTML = '';
  SCENES.forEach((scene, i) => {
    const card = document.createElement('button');
    card.className = 'scene-card';
    card.setAttribute('aria-label', `Play ${scene.name}`);
    const stars = progress.stars[i] || 0;
    const starHtml = [1, 2, 3].map((n) =>
      `<span class="${n <= stars ? '' : 'dim'}">★</span>`).join('');
    card.innerHTML = `
      <canvas width="280" height="140"></canvas>
      <div class="scene-meta">
        <div class="scene-num">SCENE ${i + 1} · TIER ${['I', 'II', 'III'][scene.tier - 1]}</div>
        <div class="scene-name">${scene.name}</div>
        <div class="scene-sub"><span>${progress.solved[i] ? '12/12 lies exposed' : '12 shadow-lies'} · par ${fmtTime(scene.par)}</span>
        <span class="scene-stars">${starHtml}</span></div>
      </div>`;
    card.addEventListener('click', () => { playClick(); startScene(i); });
    grid.appendChild(card);
    paintMini(card.querySelector('canvas'), i, true);
  });
  // hero: the manor garden, lying panel, cropped to the actors
  const hero = $('hero-canvas');
  const hctx = hero.getContext('2d');
  const off = document.createElement('canvas');
  off.width = PANEL_W; off.height = PANEL_H;
  paintPanel(off.getContext('2d'), SCENES[10], 10, liesFor(10), 1.2);
  hctx.drawImage(off, 0, 150, PANEL_W, 300, 0, 0, hero.width, hero.height);
  // ring two lies on the hero so the hook reads at a glance
  hctx.strokeStyle = '#3fe0a8'; hctx.lineWidth = 4;
  for (const ai of [2, 6]) {
    const [cx, cy] = lieCentre(SCENES[10].actors[ai], liesFor(10)[ai]);
    hctx.beginPath(); hctx.arc(cx, cy - 150, 34, 0, Math.PI * 2); hctx.stroke();
  }
  const solved = solvedCount(progress);
  $('progress-line').textContent = solved === 0
    ? 'No scenes solved yet — the shadows are waiting.'
    : `${solved} of 48 scenes solved · ${totalStars(progress)} of 144 stars · ${progress.totalLies} of 576 shadow-lies exposed.`;
  $('feats-count').textContent = `${Object.keys(progress.feats).length}/36`;
  document.querySelectorAll('.mode-card').forEach((c) =>
    c.classList.toggle('selected', c.dataset.mode === mode));
}

function showAtlas() {
  game.screen = 'atlas';
  $('screen-atlas').classList.remove('hidden');
  $('screen-play').classList.add('hidden');
  $('overlay').classList.add('hidden');
  $('btn-atlas').classList.add('hidden');
  stopPad();
  renderAtlas();
}

// -------------------------------------------------------------------- play
function startScene(sceneIndex, pose = null) {
  game.screen = 'play';
  game.sceneIndex = sceneIndex;
  game.lies = liesFor(sceneIndex);
  game.found = new Set(pose?.found || []);
  game.hintsLeft = mode === 'zen' ? Infinity : 3;
  game.hintsUsed = pose?.hintsUsed || 0;
  game.streak = pose?.streak || 0;
  game.bestStreakRun = game.streak;
  game.score = pose?.score || 0;
  game.misses = pose?.misses || 0;
  game.rushBonus = pose?.rushBonus || 0;
  game.over = false;
  game.newFeats = [];
  game.proofActor = null;
  game.hintTarget = pose?.hintTarget ?? -1;
  game.hintUntil = pose?.hintTarget != null ? performance.now() + 60000 : 0;
  game.startedAt = performance.now();
  game.frozenElapsed = pose?.elapsed ?? null;
  game.lastFindAt = 0;
  game.streakUntil = game.streak > 0 ? performance.now() + 7000 : 0;
  fx.particles = []; fx.marks = []; fx.rings = []; fx.popups = [];
  fx.crosshair = null;
  $('screen-atlas').classList.add('hidden');
  $('screen-play').classList.remove('hidden');
  $('overlay').classList.add('hidden');
  $('btn-atlas').classList.remove('hidden');
  $('journal').classList.add('hidden');
  const scene = SCENES[sceneIndex];
  $('hud-scene-name').textContent = `${sceneIndex + 1}. ${scene.name}`;
  $('hud-scene-sub').textContent =
    mode === 'campaign' ? `CAMPAIGN · par ${fmtTime(scene.par)} · tier ${['I', 'II', 'III'][scene.tier - 1]}`
    : mode === 'rush' ? 'SHADOW RUSH · 90s · +4s a lie · −3s a miss'
    : 'ZEN · no clock · endless hints';
  $('clock-label').textContent = mode === 'rush' ? 'LEFT' : 'TIME';
  buildPips();
  renderJournal();
  updateHud();
  if (!pose) startPad();
}

function buildPips() {
  const wrap = $('found-pips');
  wrap.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip';
    wrap.appendChild(pip);
  }
}

function elapsedSec(now) {
  if (game.frozenElapsed != null) return game.frozenElapsed;
  return (now - game.startedAt) / 1000;
}

function rushLeft(now) {
  return 90 - elapsedSec(now) + game.rushBonus;
}

function updateHud(now = performance.now()) {
  const found = game.found.size;
  [...$('found-pips').children].forEach((pip, i) => pip.classList.toggle('on', i < found));
  $('found-label').textContent = `${found} / 12 found`;
  $('left-count').textContent = String(12 - found);
  $('score-value').textContent = String(game.score);
  $('hint-count').textContent = game.hintsLeft === Infinity ? '∞' : String(game.hintsLeft);
  $('btn-hint').disabled = game.hintsLeft <= 0 || game.over;
  $('streak-count').textContent = `×${game.streak}`;
  $('hud-streak').classList.toggle('hot', game.streak >= 3);
  if (mode === 'rush') {
    const left = rushLeft(now);
    $('clock-value').textContent = fmtTime(left);
    $('hud-clock').classList.toggle('danger', left <= 15 && !game.over);
  } else {
    $('clock-value').textContent = mode === 'zen' && game.frozenElapsed == null
      ? '∞' : fmtTime(elapsedSec(now));
    $('hud-clock').classList.remove('danger');
  }
  const decay = game.streak > 0 && game.frozenElapsed == null
    ? Math.max(0, (game.streakUntil - now) / 9000) : (game.streak > 0 ? 0.72 : 0);
  $('streak-fill').style.width = `${Math.round(decay * 100)}%`;
}

function renderJournal() {
  const list = $('journal-list');
  list.innerHTML = '';
  const foundSorted = [...game.found].sort((a, b) => a - b);
  for (const ai of foundSorted) {
    const s = lieSentence(game.sceneIndex, ai);
    const li = document.createElement('li');
    li.innerHTML = `<span class="lie-kind">${s.tag}</span> — ${s.text}`;
    list.appendChild(li);
  }
  $('journal-empty').style.display = foundSorted.length ? 'none' : 'block';
}

function toast(html, ms = 2600) {
  const el = $('toast');
  el.innerHTML = html;
  el.classList.remove('hidden');
  clearTimeout(fx.toastTimer);
  fx.toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
}

function burst(panel, x, y) {
  const colors = ['#3fe0a8', '#ffd97a', '#ff7fa5', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
    fx.particles.push({
      panel, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
      life: 0.85, color: colors[i % colors.length], r: 2 + Math.random() * 3,
    });
  }
}

function earn(id) {
  const feat = award(progress, id);
  if (feat) {
    game.newFeats.push(feat);
    saveProgress(progress);
    $('feats-count').textContent = `${Object.keys(progress.feats).length}/36`;
  }
}

function markAt(panel, x, y) {
  if (game.over || game.screen !== 'play') return;
  const scene = SCENES[game.sceneIndex];
  let best = -1, bestDist = Infinity;
  scene.actors.forEach((actor, i) => {
    if (game.found.has(i)) return;
    const [cx, cy] = lieCentre(actor, game.lies[i]);
    const dShadow = Math.hypot(x - cx, y - cy);
    const dBody = Math.hypot(x - actor[1], y - (actor[2] - 60 - 46 * actor[3]));
    const d = Math.min(dShadow, dBody + 14);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  const now = performance.now();
  if (best >= 0 && bestDist <= 52) {
    game.found.add(best);
    const sinceLast = game.lastFindAt ? (now - game.lastFindAt) / 1000 : 99;
    game.lastFindAt = now;
    game.streak += 1;
    game.bestStreakRun = Math.max(game.bestStreakRun, game.streak);
    game.streakUntil = now + 9000;
    game.score += 100 + game.streak * 15;
    if (mode === 'rush') game.rushBonus += 4;
    progress.totalLies += 1;
    progress.bestStreak = Math.max(progress.bestStreak, game.streak);
    saveProgress(progress);
    earn('first-lie');
    if (game.streak >= 5) earn('streak-5');
    if (game.streak >= 8) earn('streak-8');
    if (game.streak >= 10) earn('streak-10');
    if (sinceLast <= 3 && game.found.size > 1) earn('swift-find');
    if (progress.totalLies >= 50) earn('lies-50');
    if (progress.totalLies >= 144) earn('lies-144');
    if (progress.totalLies >= 288) earn('lies-288');
    if (progress.totalLies >= 432) earn('lies-432');
    if (progress.totalLies >= 576) earn('lies-576');
    const [cx, cy] = lieCentre(scene.actors[best], game.lies[best]);
    burst('left', cx, cy); burst('right', cx, cy);
    fx.rings.push({ x: cx, y: cy, born: now });
    fx.popups.push({ x: cx, y: cy - 34, text: `+${100 + game.streak * 15}`, born: now });
    playFind(game.streak - 1);
    const s = lieSentence(game.sceneIndex, best);
    toast(`<b>${s.tag}</b> — ${s.text}`);
    renderJournal();
    updateHud(now);
    if (game.found.size === 12) solveScene(now);
  } else {
    game.misses += 1;
    game.streak = 0;
    game.score = Math.max(0, game.score - 25);
    if (mode === 'rush') game.rushBonus -= 3;
    fx.marks.push({ panel, x, y, until: now + 650 });
    const panels = $('panels');
    panels.classList.remove('shake');
    void panels.offsetWidth;
    panels.classList.add('shake');
    playMiss();
    updateHud(now);
  }
}

function useHint() {
  if (game.over || game.hintsLeft <= 0) return;
  const unfound = SCENES[game.sceneIndex].actors
    .map((_, i) => i).filter((i) => !game.found.has(i));
  if (!unfound.length) return;
  game.hintTarget = unfound[Math.floor(Math.random() * unfound.length)];
  game.hintUntil = performance.now() + 2800;
  if (game.hintsLeft !== Infinity) game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.score = Math.max(0, game.score - 40);
  playHint();
  updateHud();
}

function starsFor(elapsed) {
  const scene = SCENES[game.sceneIndex];
  if (mode === 'rush') return rushLeft(performance.now()) >= 25 ? 3 : rushLeft(performance.now()) >= 8 ? 2 : 1;
  if (mode === 'zen') return game.misses === 0 ? 3 : game.misses <= 3 ? 2 : 1;
  if (elapsed <= scene.par && game.misses <= 2) return 3;
  if (elapsed <= scene.par * 1.7) return 2;
  return 1;
}

function solveScene(now) {
  game.over = true;
  const elapsed = elapsedSec(now);
  const stars = starsFor(elapsed);
  const scene = SCENES[game.sceneIndex];
  progress.solved[game.sceneIndex] = true;
  progress.stars[game.sceneIndex] = Math.max(progress.stars[game.sceneIndex] || 0, stars);
  if (game.bestStreakRun >= 12) earn('streak-12');
  if (game.misses === 0) earn('no-miss');
  if (mode === 'campaign' && elapsed <= scene.par) earn('under-par');
  if (game.hintsUsed === 0) earn('hintless');
  if (mode === 'rush') { earn('rush-win'); if (game.misses === 0) earn('rush-clean'); }
  if (mode === 'zen') earn('zen-solve');
  if (scene.tier === 3) earn('night-solve');
  if (stars === 3) earn('three-star');
  const solved = solvedCount(progress);
  if (solved >= 3) earn('scenes-3');
  if (solved >= 6) earn('scenes-6');
  if (solved >= 12) earn('scenes-12');
  if (solved >= 18) earn('scenes-18');
  if (solved >= 24) earn('scenes-24');
  if (solved >= 36) earn('scenes-36');
  if (solved >= 48) earn('scenes-48');
  if (mode === 'rush' && rushLeft(now) >= 45) earn('rush-45');
  if (mode === 'zen' && elapsed <= scene.par) earn('zen-swift');
  if (mode === 'campaign' && game.misses === 0 && elapsed <= scene.par) earn('clean-par');
  if (scene.tier === 3 && game.misses === 0) earn('night-clean');
  if (mode === 'rush' && game.hintsUsed === 0) earn('rush-hintless');
  if (totalStars(progress) >= 72) earn('stars-72');
  if (totalStars(progress) >= 144) earn('stars-144');
  if (mode === 'rush' && rushLeft(now) >= 30) earn('rush-swift');
  if (mode === 'zen' && game.misses === 0) earn('zen-clean');
  if (mode === 'campaign' && elapsed <= scene.par / 2) earn('par-master');
  saveProgress(progress);
  playSolved(stars);
  setTimeout(() => showSolved(stars, elapsed), 650);
}

function showSolved(stars, elapsed) {
  $('overlay-kicker').textContent = 'SCENE SOLVED';
  $('overlay-title').textContent = 'Every shadow tells the truth again';
  $('overlay-stars').innerHTML = [1, 2, 3]
    .map((n) => `<span class="${n <= stars ? '' : 'dim'}">★</span>`).join('');
  $('overlay-stats').innerHTML = `
    <div class="stat-box"><div class="v">${fmtTime(elapsed)}</div><div class="k">TIME</div></div>
    <div class="stat-box"><div class="v">${game.score}</div><div class="k">SCORE</div></div>
    <div class="stat-box"><div class="v">×${game.bestStreakRun}</div><div class="k">BEST STREAK</div></div>
    <div class="stat-box"><div class="v">${game.misses}</div><div class="k">MISSES</div></div>`;
  $('overlay-journal').innerHTML =
    '<div class="oj-head">LIAR\'S JOURNAL — 12/12 LIES EXPOSED</div>' +
    SCENES[game.sceneIndex].actors.map((_, i) => {
      const s = lieSentence(game.sceneIndex, i);
      return `<span class="oj-item">✓ ${s.tag}</span>`;
    }).join('');
  $('overlay-feats').textContent = game.newFeats.length
    ? `★ Achievement${game.newFeats.length > 1 ? 's' : ''}: ${game.newFeats.map((f) => f.name).join(' · ')}`
    : '';
  $('btn-next').style.display = game.sceneIndex < 11 ? '' : 'none';
  $('overlay').classList.remove('hidden');
}

function timeUp() {
  game.over = true;
  playTimeUp();
  $('overlay-kicker').textContent = 'SHADOW RUSH';
  $('overlay-title').textContent = 'Dusk fell — the lies escaped';
  $('overlay-stars').innerHTML = '<span class="dim">★★★</span>';
  $('overlay-stats').innerHTML = `
    <div class="stat-box"><div class="v">${game.found.size}/12</div><div class="k">LIES FOUND</div></div>
    <div class="stat-box"><div class="v">${game.score}</div><div class="k">SCORE</div></div>
    <div class="stat-box"><div class="v">${12 - game.found.size}</div><div class="k">STILL LYING</div></div>`;
  $('overlay-feats').textContent = '';
  $('overlay-journal').innerHTML = '';
  $('btn-next').style.display = 'none';
  $('overlay').classList.remove('hidden');
}

// ------------------------------------------------------------------ render
function drawOverlays(ctx, panel, now, t, off) {
  const scene = SCENES[game.sceneIndex];
  // found markers: brass ring + mint check, pulsing gently
  for (const i of game.found) {
    const [cx, cy] = lieCentre(scene.actors[i], game.lies[i]);
    const r = 24 + Math.sin(t * 3 + i) * 2;
    ctx.strokeStyle = '#3fe0a8'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#3fe0a8';
    ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#123524'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + r * 0.72 - 5, cy - r * 0.72);
    ctx.lineTo(cx + r * 0.72 - 1, cy - r * 0.72 + 4);
    ctx.lineTo(cx + r * 0.72 + 6, cy - r * 0.72 - 5);
    ctx.stroke();
    // red LIAR! stamp under the ring — the shadow stands accused
    ctx.save();
    ctx.translate(cx, cy + r + 9);
    ctx.rotate(-0.09);
    ctx.fillStyle = '#e23e57';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-23, -9, 46, 18, 5); else ctx.rect(-23, -9, 46, 18);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 12px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('LIAR!', 0, 1);
    ctx.restore();
  }
  // floating score popups
  fx.popups = fx.popups.filter((pop) => now - pop.born < 1100);
  for (const pop of fx.popups) {
    const u = (now - pop.born) / 1100;
    ctx.globalAlpha = 1 - u;
    ctx.font = '900 21px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,15,48,0.85)';
    ctx.strokeText(pop.text, pop.x, pop.y - u * 38);
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(pop.text, pop.x, pop.y - u * 38);
  }
  ctx.globalAlpha = 1;
  // fresh find shockwave
  fx.rings = fx.rings.filter((ring) => now - ring.born < 550);
  for (const ring of fx.rings) {
    const u = (now - ring.born) / 550;
    ctx.strokeStyle = `rgba(63,224,168,${0.85 * (1 - u)})`;
    ctx.lineWidth = 5 - u * 3;
    ctx.beginPath(); ctx.arc(ring.x, ring.y, 26 + u * 52, 0, Math.PI * 2); ctx.stroke();
  }
  // cover proof annotation: red ring, zoom inset, one-line rule
  if (game.proofActor != null && panel === 'right') {
    const [cx, cy] = lieCentre(scene.actors[game.proofActor], game.lies[game.proofActor]);
    ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 52, 0, Math.PI * 2); ctx.stroke();
    const ix = 104, iy = 104, ir = 84;
    ctx.save();
    ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(off, cx - 62, cy - 62, 124, 124, ix - ir, iy - ir, ir * 2, ir * 2);
    ctx.restore();
    ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,51,85,0.75)'; ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(ix + ir * 0.72, iy + ir * 0.72);
    ctx.lineTo(cx - 38, cy - 38); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '900 25px system-ui, sans-serif';
    const label = 'Same objects. Different shadows.';
    const w = ctx.measureText(label).width + 36;
    ctx.fillStyle = 'rgba(18,12,44,0.88)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(PANEL_W - w - 14, 14, w, 42, 12);
    else ctx.rect(PANEL_W - w - 14, 14, w, 42);
    ctx.fill();
    ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, PANEL_W - w / 2 - 14, 36);
    ctx.textBaseline = 'alphabetic';
  }
  // hint ring on the lying panel
  if (panel === 'right' && game.hintTarget >= 0 && now < game.hintUntil
      && !game.found.has(game.hintTarget)) {
    const [cx, cy] = lieCentre(scene.actors[game.hintTarget], game.lies[game.hintTarget]);
    const r = 40 + Math.sin(t * 6) * 7;
    ctx.fillStyle = 'rgba(150,80,220,0.20)';
    ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 4.5;
    ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd97a';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', cx, cy - r - 8);
  }
  // misclick X marks
  fx.marks = fx.marks.filter((m) => now < m.until);
  for (const m of fx.marks) {
    if (m.panel !== panel) continue;
    ctx.strokeStyle = '#ff5d7a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
    ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
    ctx.stroke();
  }
  // particles
  for (const p of fx.particles) {
    if (p.panel !== panel) continue;
    ctx.globalAlpha = Math.max(0, p.life / 0.85);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // keyboard crosshair on the lying panel
  if (panel === 'right' && fx.crosshair) {
    const { x, y } = fx.crosshair;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#f2b33d';
    ctx.beginPath();
    ctx.moveTo(x - 28, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 28, y);
    ctx.moveTo(x, y - 28); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 28);
    ctx.stroke();
  }
}

function drawMagnifier(ctx, off, panel) {
  if (!fx.magOn || fx.mouse.panel !== panel) return;
  const { x, y } = fx.mouse;
  const R = 86, zoom = 1.85;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(off, x - R / zoom, y - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
    x - R, y - R, 2 * R, 2 * R);
  ctx.restore();
  ctx.strokeStyle = '#f2b33d'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + R * 0.72, y + R * 0.72);
  ctx.lineTo(x + R * 0.72 + 34, y + R * 0.72 + 34);
  ctx.stroke();
}

let lastFrame = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.screen !== 'play') return;
  const t = game.frozenElapsed != null ? 2.4 : now / 1000;
  const scene = SCENES[game.sceneIndex];
  paintPanel(offLeft.getContext('2d'), scene, game.sceneIndex, null, t);
  paintPanel(offRight.getContext('2d'), scene, game.sceneIndex, game.lies, t);
  for (const [panel, off, id] of [['left', offLeft, 'panel-left'], ['right', offRight, 'panel-right']]) {
    const ctx = $(id).getContext('2d');
    ctx.clearRect(0, 0, PANEL_W, PANEL_H);
    ctx.drawImage(off, 0, 0);
    drawOverlays(ctx, panel, now, t, off);
    drawMagnifier(ctx, off, panel);
  }
  // particle physics
  for (const p of fx.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
  }
  fx.particles = fx.particles.filter((p) => p.life > 0);
  if (!game.over && game.frozenElapsed == null) {
    if (game.streak > 0 && now > game.streakUntil) {
      game.streak = 0;
    }
    if (mode === 'rush' && rushLeft(now) <= 0) timeUp();
    updateHud(now);
  }
}

// ------------------------------------------------------------------- input
function panelCoords(canvas, ev) {
  const rect = canvas.getBoundingClientRect();
  return [
    ((ev.clientX - rect.left) / rect.width) * PANEL_W,
    ((ev.clientY - rect.top) / rect.height) * PANEL_H,
  ];
}

for (const [id, panel] of [['panel-left', 'left'], ['panel-right', 'right']]) {
  const canvas = $(id);
  canvas.addEventListener('click', (ev) => {
    startPad();
    const [x, y] = panelCoords(canvas, ev);
    markAt(panel, x, y);
  });
  canvas.addEventListener('mousemove', (ev) => {
    const [x, y] = panelCoords(canvas, ev);
    fx.mouse = { panel, x, y };
  });
  canvas.addEventListener('mouseleave', () => { fx.mouse.panel = null; });
}

document.querySelectorAll('.mode-card').forEach((card) => {
  card.addEventListener('click', () => {
    mode = card.dataset.mode;
    progress.mode = mode;
    saveProgress(progress);
    playClick();
    renderAtlas();
  });
});

$('btn-atlas').addEventListener('click', () => { playClick(); showAtlas(); });
$('btn-hint').addEventListener('click', useHint);
$('btn-mag').addEventListener('click', () => {
  fx.magOn = !fx.magOn;
  $('btn-mag').classList.toggle('active', fx.magOn);
  playClick();
});
$('btn-journal').addEventListener('click', () => {
  $('journal').classList.toggle('hidden');
  playClick();
});
$('btn-next').addEventListener('click', () => {
  playClick();
  startScene(Math.min(11, game.sceneIndex + 1));
});
$('btn-replay').addEventListener('click', () => { playClick(); startScene(game.sceneIndex); });
$('btn-to-atlas').addEventListener('click', () => { playClick(); showAtlas(); });
$('btn-sound').addEventListener('click', () => {
  const on = !soundEnabled();
  setSoundEnabled(on);
  progress.sound = on;
  saveProgress(progress);
  $('btn-sound').textContent = on ? '♪ On' : '♪ Off';
  if (on) playClick();
});
$('btn-reset').addEventListener('click', () => {
  progress = resetProgress();
  mode = 'campaign';
  renderAtlas();
  toast('Progress reset — the shadows forget nothing, but you may start again.');
});

function paintHow() {
  // close-up proof: the manor witch, honest shadow vs standing shadow
  const scene = SCENES[10];
  const lies = liesFor(10);
  for (const [id, useLies] of [['how-left', null], ['how-right', lies]]) {
    const off = document.createElement('canvas');
    off.width = PANEL_W; off.height = PANEL_H;
    paintPanel(off.getContext('2d'), scene, 10, useLies, 0);
    const canvas = $(id);
    const ctx = canvas.getContext('2d');
    // crop around the witch (x 80, base y 426 in panel space), 2x zoom
    ctx.drawImage(off, 0, 252, 260, 180, 0, 0, canvas.width, canvas.height);
    if (useLies) {
      const [cx, cy] = lieCentre(scene.actors[6], lies[6]);
      const mx = ((cx - 0) / 260) * canvas.width;
      const my = ((cy - 252) / 180) * canvas.height;
      ctx.strokeStyle = '#ff3355'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(mx, my, 74, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function renderFeats() {
  const grid = $('feats-grid');
  grid.innerHTML = '';
  for (const feat of FEATS) {
    const earned = !!progress.feats[feat.id];
    const div = document.createElement('div');
    div.className = `feat${earned ? ' earned' : ''}`;
    div.innerHTML = `<div class="feat-icon">${feat.icon}</div>
      <div class="feat-name">${feat.name}</div>
      <div class="feat-desc">${feat.desc}</div>`;
    grid.appendChild(div);
  }
  $('feats-head-count').textContent =
    `— ${Object.keys(progress.feats).length} of 36 earned`;
}
$('btn-how').addEventListener('click', () => {
  paintHow();
  $('how-modal').classList.remove('hidden');
  sfx.click();
});
$('btn-how-close').addEventListener('click', () => {
  $('how-modal').classList.add('hidden');
  sfx.click();
});
$('btn-feats').addEventListener('click', () => {
  renderFeats();
  $('feats-modal').classList.remove('hidden');
  playClick();
});
$('btn-feats-close').addEventListener('click', () => $('feats-modal').classList.add('hidden'));
$('feats-modal').addEventListener('click', (ev) => {
  if (ev.target === $('feats-modal')) $('feats-modal').classList.add('hidden');
});

document.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (key === 'escape') {
    if (!$('feats-modal').classList.contains('hidden')) $('feats-modal').classList.add('hidden');
    else if (game.screen === 'play') showAtlas();
    return;
  }
  if (game.screen !== 'play') {
    if (key === '1' || key === '2' || key === '3') {
      mode = ['campaign', 'rush', 'zen'][Number(key) - 1];
      progress.mode = mode; saveProgress(progress); renderAtlas();
    }
    if (key === 'f') $('btn-feats').click();
    return;
  }
  if (key === 'h') useHint();
  else if (key === 'm') $('btn-mag').click();
  else if (key === 'j') $('btn-journal').click();
  else if (key === 'f') $('btn-feats').click();
  else if (key.startsWith('arrow')) {
    ev.preventDefault();
    if (!fx.crosshair) fx.crosshair = { x: PANEL_W / 2, y: PANEL_H / 2 };
    const step = ev.shiftKey ? 34 : 14;
    if (key === 'arrowleft') fx.crosshair.x = Math.max(8, fx.crosshair.x - step);
    if (key === 'arrowright') fx.crosshair.x = Math.min(PANEL_W - 8, fx.crosshair.x + step);
    if (key === 'arrowup') fx.crosshair.y = Math.max(8, fx.crosshair.y - step);
    if (key === 'arrowdown') fx.crosshair.y = Math.min(PANEL_H - 8, fx.crosshair.y + step);
  } else if ((key === 'enter' || key === ' ') && fx.crosshair) {
    ev.preventDefault();
    startPad();
    markAt('right', fx.crosshair.x, fx.crosshair.y);
  }
});

// ------------------------------------------------------- screenshot poses
// ?shot=cover|atlas|night|solved poses the game deterministically for the
// entry screenshots: real renders of this code, frozen mid-hunt.
function applyShot(shot) {
  if (shot === 'atlas') {
    progress.stars = { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2 };
    progress.solved = { 0: true, 1: true, 2: true, 3: true, 4: true };
    progress.totalLies = 60;
    progress.feats = { 'first-lie': true, 'streak-5': true, 'scenes-3': true, 'lies-50': true };
    showAtlas();
  } else if (shot === 'cover') {
    mode = 'campaign';
    startScene(0, {
      found: [1, 3, 5, 7, 9], streak: 5, score: 875, elapsed: 67,
      hintsUsed: 1,
    });
    game.proofActor = 4;
    fx.popups.push({ x: 300, y: 392, text: '+175', born: performance.now() - 200 });
    toast('<b>Objects identical — only shadows lie.</b> One is standing upright, watching you.', 60000);
  } else if (shot === 'closeup') {
    renderAtlas();
    paintHow();
    $('how-modal').classList.remove('hidden');
  } else if (shot === 'night') {
    mode = 'campaign';
    startScene(11, {
      found: [0, 2, 5, 10], streak: 4, score: 640, elapsed: 96, hintsUsed: 0,
    });
    fx.magOn = true;
    fx.mouse = { panel: 'right', x: 326, y: 408 };
    $('btn-mag').classList.add('active');
    toast('<b>WRONG CREATURE</b> — the robot\'s shadow belongs to a statue.', 60000);
  } else if (shot === 'solved') {
    mode = 'campaign';
    startScene(10, {
      found: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      streak: 9, score: 2140, elapsed: 118, hintsUsed: 1,
    });
    game.bestStreakRun = 9;
    game.newFeats = [FEATS.find((f) => f.id === 'night-solve')];
    showSolved(3, 118);
  }
}

// --------------------------------------------------------------------- init
$('btn-sound').textContent = soundEnabled() ? '♪ On' : '♪ Off';
const shot = params.get('shot');
if (shot) applyShot(shot);
else if (params.has('scene')) startScene(Math.min(11, Math.max(0, Number(params.get('scene')) || 0)));
else showAtlas();
requestAnimationFrame(frame);

// Test hook: lets a local playtest read lie centres and click them for real.
window.__shadowLiar = {
  game,
  lieCentres: () => SCENES[game.sceneIndex].actors
    .map((actor, i) => ({ i, lie: game.lies[i], centre: lieCentre(actor, game.lies[i]) })),
  startScene,
  markAt,
};
