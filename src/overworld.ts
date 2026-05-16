/* ================================================================
   OVERWORLD.TS — Canvas-based submarine level-selection map
   Free-roam exploration with magnetic node snapping
================================================================ */

import type { LevelNode, LevelPath } from './types';
import { playTransition } from './transition';

/* ── Callbacks ─────────────────────────────────────────────── */
let _scrollToZone: ((id: string) => void) | null = null;
let _startStory:   ((zoneId: string) => void) | null = null;

export function setOverworldCallbacks(
  scrollFn: (id: string) => void,
  startFn:  (zoneId: string) => void,
): void {
  _scrollToZone = scrollFn;
  _startStory   = startFn;
}

/* ── World ─────────────────────────────────────────────────── */
const W = 2900, H = 980;

const NODES: LevelNode[] = [
  { id:'dock',           x:180,  y:130,  name:'The Dock',            depth:'0m',     emoji:'⚓', color:'#f4a832' },
  { id:'shallows',       x:440,  y:225,  name:'The Shallows',        depth:'10m',    emoji:'🦀', color:'#29b6d9' },
  { id:'reef',           x:715,  y:365,  name:'The Reef',            depth:'50m',    emoji:'🦈', color:'#ff7043' },
  { id:'kelp',           x:550,  y:540,  name:'Kelp Forest',         depth:'200m',   emoji:'🦈', color:'#66bb6a' },
  { id:'openwater',      x:885,  y:620,  name:'The Open Water',      depth:'350m',   emoji:'🦑', color:'#1e88e5' },
  { id:'twilight',       x:1185, y:488,  name:'Twilight Zone',       depth:'500m',   emoji:'🐙', color:'#7c4dff' },
  { id:'bioluminescent', x:1490, y:668,  name:'Bioluminescent Deep', depth:'800m',   emoji:'🐟', color:'#ea80fc' },
  { id:'trench',         x:1795, y:535,  name:'Hadal Trench',        depth:'2000m',  emoji:'🐋', color:'#546e7a' },
  { id:'abyss',          x:2060, y:740,  name:'The Abyss',           depth:'4000m',  emoji:'🐍', color:'#66bb6a' },
  { id:'vents',          x:2330, y:560,  name:'Hydrothermal Vents',  depth:'7000m',  emoji:'🐟', color:'#ff5722' },
  { id:'caverns',        x:2600, y:800,  name:'Crystal Caverns',     depth:'10000m', emoji:'🦞', color:'#8bc34a' },
  { id:'seafloor',       x:2810, y:620,  name:'The Seafloor',        depth:'11000m', emoji:'🌊', color:'#90a4ae' },
];

const PATHS: LevelPath[] = [
  { from:'dock',           to:'shallows',       wpts:[] },
  { from:'shallows',       to:'reef',           wpts:[{x:595, y:290}] },
  { from:'reef',           to:'kelp',           wpts:[{x:628, y:450}] },
  { from:'kelp',           to:'openwater',      wpts:[{x:722, y:578}] },
  { from:'openwater',      to:'twilight',       wpts:[{x:1032, y:552}] },
  { from:'twilight',       to:'bioluminescent', wpts:[{x:1338, y:582}] },
  { from:'bioluminescent', to:'trench',         wpts:[{x:1642, y:600}] },
  { from:'trench',         to:'abyss',          wpts:[{x:1928, y:638}] },
  { from:'abyss',          to:'vents',          wpts:[{x:2195, y:648}] },
  { from:'vents',          to:'caverns',        wpts:[{x:2465, y:680}] },
  { from:'caverns',        to:'seafloor',       wpts:[{x:2705, y:710}] },
];

/* ── Persistence ────────────────────────────────────────────── */
function getNodeState(id: string): string {
  return localStorage.getItem('ow-node-' + id) || (id === 'dock' ? 'unlocked' : 'locked');
}
function setNodeState(id: string, s: string): void { localStorage.setItem('ow-node-' + id, s); }
function getScore(id: string): string             { return localStorage.getItem('ow-score-' + id) || '—'; }
function getLastNode(): string                    { return localStorage.getItem('ow-curnode') || 'dock'; }
function saveLastNode(id: string): void           { localStorage.setItem('ow-curnode', id); }

function unlockNext(nodeId: string): void {
  const idx = NODES.findIndex(n => n.id === nodeId);
  if (idx >= 0 && idx < NODES.length - 1) {
    const next = NODES[idx + 1];
    if (getNodeState(next.id) === 'locked') setNodeState(next.id, 'unlocked');
  }
}

/* ── Module state ───────────────────────────────────────────── */
let initialized = false;
let isOverlay   = false;
let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;
let raf = 0;
let ts  = 0, lastTs = 0;

const sub = { x: 180, y: 130, vx: 0, vy: 0, angle: 0, targetAngle: 0 };
const cam = { x: 0, y: 0 };

let curNode = 'dock';
let snapped = true;

const KEYS = new Set<string>();
const MOVE_CODES = new Set(['ArrowUp','KeyW','ArrowDown','KeyS','ArrowLeft','KeyA','ArrowRight','KeyD']);

const SNAP_R    = 52;   // magnetic radius (px)
const SUB_ACCEL = 820;  // px/s²
const SUB_DRAG  = 4.2;  // exponential drag coefficient
const MAX_SPEED = 200;  // px/s cap
const A_LERP    = 0.10; // angle lerp per frame

let subImg: HTMLImageElement | null = null;
let subImgLoaded = false;

interface Particle { x: number; y: number; r: number; vy: number; wx: number; phase: number; }
const PARTICLES: Particle[] = Array.from({ length: 90 }, () => ({
  x: Math.random() * W, y: Math.random() * H,
  r: Math.random() * 2.2 + 0.5,
  vy: -(Math.random() * 0.22 + 0.07),
  wx: Math.random() * 0.0006 + 0.0003,
  phase: Math.random() * Math.PI * 2,
}));

/* ── Setup ──────────────────────────────────────────────────── */
function _setup(): void {
  canvas = document.getElementById('ow-canvas') as HTMLCanvasElement;
  ctx    = canvas.getContext('2d')!;
  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup',   onKeyUp);
  document.getElementById('lp-close-btn')?.addEventListener('click', hidePreview);
  document.getElementById('lp-start-btn')?.addEventListener('click', onPressStart);
  document.getElementById('ow-close-btn')?.addEventListener('click', hide);

  subImg = new Image();
  subImg.onload  = () => { subImgLoaded = true; };
  subImg.onerror = () => { subImgLoaded = false; };
  subImg.src = 'assets/images/submarine.png';

  initialized = true;
}

/* ── Public API ─────────────────────────────────────────────── */
export const Overworld = {
  init():           void { show(false); },
  show(o: boolean): void { show(o); },
  hide():           void { hide(); },
};

function show(overlay: boolean): void {
  isOverlay = !!overlay;
  if (!initialized) _setup();

  curNode = getLastNode();
  const n = nodeById(curNode);
  if (n) { sub.x = n.x; sub.y = n.y; }
  sub.vx = 0; sub.vy = 0;
  snapped = true;
  KEYS.clear();
  unlockNext(curNode);

  if (canvas) {
    cam.x = Math.max(0, Math.min(W - canvas.width,  sub.x - canvas.width  * 0.5));
    cam.y = Math.max(0, Math.min(H - canvas.height, sub.y - canvas.height * 0.5));
  }

  const screen  = document.getElementById('overworld-screen')!;
  screen.classList.remove('ow-out');
  screen.style.display = '';
  const backBtn = document.getElementById('ow-close-btn');
  if (backBtn) backBtn.style.display = isOverlay ? '' : 'none';

  if (!raf) raf = requestAnimationFrame(loop);
}

function hide(): void {
  hidePreview();
  KEYS.clear();
  const screen = document.getElementById('overworld-screen');
  if (screen) screen.style.display = 'none';
  cancelAnimationFrame(raf); raf = 0;
  isOverlay = false;
}

function resize(): void {
  if (!canvas) return;
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

/* ── Input ──────────────────────────────────────────────────── */
function onKeyDown(e: KeyboardEvent): void {
  const screen = document.getElementById('overworld-screen');
  if (!screen || screen.style.display === 'none') return;

  const panel     = document.getElementById('lp-panel');
  const panelOpen = panel && panel.style.display !== 'none';

  if (e.code === 'Escape') {
    e.preventDefault();
    if (panelOpen) { hidePreview(); return; }
    if (isOverlay) hide();
    return;
  }
  if (panelOpen) {
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); onPressStart(); }
    return;
  }
  if (MOVE_CODES.has(e.code)) { e.preventDefault(); KEYS.add(e.code); return; }
  if ((e.code === 'Space' || e.code === 'Enter') && snapped) { e.preventDefault(); tryEnter(); }
}

function onKeyUp(e: KeyboardEvent): void { KEYS.delete(e.code); }

/* ── Helpers ───────────────────────────────────────────────── */
function nodeById(id: string): LevelNode | undefined { return NODES.find(n => n.id === id); }

function tryEnter(): void {
  if (getNodeState(curNode) === 'locked') return;
  const n = nodeById(curNode);
  if (n) showPreview(n);
}

function showPreview(node: LevelNode): void {
  const state    = getNodeState(node.id);
  const nameEl   = document.getElementById('lp-name');
  const depthEl  = document.getElementById('lp-depth');
  const scoreEl  = document.getElementById('lp-score');
  const statusEl = document.getElementById('lp-status');
  if (nameEl)   nameEl.textContent   = node.name;
  if (depthEl)  depthEl.textContent  = node.depth;
  if (scoreEl)  scoreEl.textContent  = getScore(node.id);
  if (statusEl) statusEl.textContent = state === 'completed' ? '★  Completed' : 'Not yet started';

  const startBtn = document.getElementById('lp-start-btn');
  if (startBtn) startBtn.textContent = isOverlay ? '▶ Dive to Zone' : '▶ Start';

  const panel = document.getElementById('lp-panel');
  if (panel) { panel.style.setProperty('--node-color', node.color); panel.style.display = 'flex'; }
}

function hidePreview(): void {
  const panel = document.getElementById('lp-panel');
  if (panel) panel.style.display = 'none';
}

function onPressStart(): void {
  hidePreview();
  saveLastNode(curNode);
  if (isOverlay) {
    hide();
    playTransition(() => { if (_scrollToZone) _scrollToZone(curNode); });
  } else {
    cancelAnimationFrame(raf); raf = 0;
    playTransition(() => {
      const screen = document.getElementById('overworld-screen');
      if (screen) screen.style.display = 'none';
      if (_startStory) _startStory(curNode);
    });
  }
}

/* ── Update ─────────────────────────────────────────────────── */
function update(now: number): void {
  const dt = Math.min((now - lastTs) / 1000, 0.05);
  lastTs = now; ts = now;

  PARTICLES.forEach(p => { p.y += p.vy; if (p.y < -4) p.y = H + 4; });

  // Directional input
  let ax = 0, ay = 0;
  if (KEYS.has('ArrowLeft')  || KEYS.has('KeyA')) ax -= 1;
  if (KEYS.has('ArrowRight') || KEYS.has('KeyD')) ax += 1;
  if (KEYS.has('ArrowUp')    || KEYS.has('KeyW')) ay -= 1;
  if (KEYS.has('ArrowDown')  || KEYS.has('KeyS')) ay += 1;

  const anyKey = ax !== 0 || ay !== 0;

  if (anyKey) {
    const mag = Math.hypot(ax, ay) || 1;
    sub.vx += (ax / mag) * SUB_ACCEL * dt;
    sub.vy += (ay / mag) * SUB_ACCEL * dt;
  }

  // Exponential drag
  const drag = Math.exp(-SUB_DRAG * dt);
  sub.vx *= drag;
  sub.vy *= drag;

  // Speed cap
  const spd = Math.hypot(sub.vx, sub.vy);
  if (spd > MAX_SPEED) { sub.vx = (sub.vx / spd) * MAX_SPEED; sub.vy = (sub.vy / spd) * MAX_SPEED; }

  // Move + world clamp
  sub.x = Math.max(20, Math.min(W - 20, sub.x + sub.vx * dt));
  sub.y = Math.max(20, Math.min(H - 20, sub.y + sub.vy * dt));

  // Angle smoothly tracks velocity direction
  if (spd > 12) sub.targetAngle = Math.atan2(sub.vy, sub.vx);
  let da = sub.targetAngle - sub.angle;
  if (da >  Math.PI) da -= Math.PI * 2;
  if (da < -Math.PI) da += Math.PI * 2;
  sub.angle += da * A_LERP;

  // Magnetic node snap — only engages when no keys held
  if (!anyKey) {
    let best: LevelNode | null = null, bestD = SNAP_R;
    NODES.forEach(n => {
      if (getNodeState(n.id) === 'locked') return;
      const d = Math.hypot(sub.x - n.x, sub.y - n.y);
      if (d < bestD) { bestD = d; best = n; }
    });
    if (best) {
      const nd = best as LevelNode;
      const pull = (1 - bestD / SNAP_R) * 0.28;
      sub.x += (nd.x - sub.x) * pull;
      sub.y += (nd.y - sub.y) * pull;
      sub.vx *= 0.65; sub.vy *= 0.65;
      if (Math.hypot(sub.x - nd.x, sub.y - nd.y) < 3) {
        sub.x = nd.x; sub.y = nd.y; sub.vx = 0; sub.vy = 0;
        if (nd.id !== curNode) { curNode = nd.id; unlockNext(curNode); saveLastNode(curNode); }
        snapped = true;
      }
    } else {
      snapped = false;
    }
  } else {
    snapped = false;
  }

  // Camera smooth-follow
  const cx = Math.max(0, Math.min(W - canvas.width,  sub.x - canvas.width  * 0.5));
  const cy = Math.max(0, Math.min(H - canvas.height, sub.y - canvas.height * 0.5));
  cam.x += (cx - cam.x) * 0.07;
  cam.y += (cy - cam.y) * 0.07;
}

/* ── Draw ───────────────────────────────────────────────────── */
function draw(): void {
  const cw = canvas.width, ch = canvas.height;
  ctx.clearRect(0, 0, cw, ch);

  const bg = ctx.createLinearGradient(0, 0, 0, ch);
  bg.addColorStop(0,   '#020818');
  bg.addColorStop(0.5, '#041028');
  bg.addColorStop(1,   '#020c1e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);

  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawLightRays();
  drawParticles();
  drawPaths();
  drawNodes();
  drawSubmarine();
  ctx.restore();
  drawHUD();
}

function drawLightRays(): void {
  for (let i = 0; i < 5; i++) {
    const x = W * (0.1 + i * 0.2);
    const g = ctx.createLinearGradient(x, 0, x + 120, H * 0.7);
    g.addColorStop(0, 'rgba(100,180,255,0.03)');
    g.addColorStop(1, 'rgba(100,180,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 160, H * 0.7); ctx.lineTo(x - 40, H * 0.7);
    ctx.closePath(); ctx.fill();
  }
}

function drawParticles(): void {
  PARTICLES.forEach(p => {
    const wobble = Math.sin(ts * p.wx + p.phase) * 14;
    ctx.globalAlpha = 0.28 + 0.12 * Math.sin(ts * 0.0008 + p.phase);
    ctx.fillStyle   = 'rgba(140,210,255,0.6)';
    ctx.beginPath(); ctx.arc(p.x + wobble, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/* Catmull-Rom spline point */
function catmullPt(
  p0: {x:number;y:number}, p1: {x:number;y:number},
  p2: {x:number;y:number}, p3: {x:number;y:number},
  t: number,
): {x:number;y:number} {
  const t2 = t * t, t3 = t2 * t;
  return {
    x: 0.5*((2*p1.x)+(-p0.x+p2.x)*t+(2*p0.x-5*p1.x+4*p2.x-p3.x)*t2+(-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
    y: 0.5*((2*p1.y)+(-p0.y+p2.y)*t+(2*p0.y-5*p1.y+4*p2.y-p3.y)*t2+(-p0.y+3*p1.y-3*p2.y+p3.y)*t3),
  };
}

function drawPaths(): void {
  PATHS.forEach(path => {
    const src = nodeById(path.from), dst = nodeById(path.to);
    if (!src || !dst) return;
    const locked = getNodeState(path.from) === 'locked' || getNodeState(path.to) === 'locked';

    ctx.strokeStyle = locked ? 'rgba(100,140,180,0.18)' : 'rgba(100,200,255,0.38)';
    ctx.lineWidth   = 2.5;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();

    const pts: {x:number;y:number}[] = [src, ...path.wpts, dst];
    // Catmull-Rom: add phantom endpoints so the curve starts/ends at the actual nodes
    const g0 = { x: 2*pts[0].x - pts[1].x,                       y: 2*pts[0].y - pts[1].y };
    const gN = { x: 2*pts[pts.length-1].x - pts[pts.length-2].x,  y: 2*pts[pts.length-1].y - pts[pts.length-2].y };
    const chain = [g0, ...pts, gN];

    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < chain.length - 2; i++) {
      for (let s = 1; s <= 20; s++) {
        const p = catmullPt(chain[i-1], chain[i], chain[i+1], chain[i+2], s / 20);
        ctx.lineTo(p.x, p.y);
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

function drawNodes(): void {
  NODES.forEach(n => {
    const state  = getNodeState(n.id);
    const isCur  = n.id === curNode;
    const locked = state === 'locked';

    if (isCur) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, 36 + Math.sin(ts * 0.003) * 4, 0, Math.PI * 2);
      ctx.fillStyle = `${n.color}22`; ctx.fill();
      ctx.strokeStyle = `${n.color}88`; ctx.lineWidth = 2; ctx.stroke();
    }

    ctx.beginPath(); ctx.arc(n.x, n.y, 26, 0, Math.PI * 2);
    ctx.fillStyle   = locked ? 'rgba(30,40,60,0.85)' : isCur ? `${n.color}dd` : `${n.color}88`;
    ctx.fill();
    ctx.strokeStyle = locked ? 'rgba(80,120,160,0.4)' : `${n.color}cc`;
    ctx.lineWidth   = locked ? 1.5 : 2.5; ctx.stroke();

    ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = locked ? 0.3 : 1;
    ctx.fillText(n.emoji, n.x, n.y);
    ctx.globalAlpha = 1;

    ctx.font = '12px Nunito, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillStyle = locked ? 'rgba(100,140,180,0.45)' : 'rgba(220,240,255,0.90)';
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 5;
    ctx.fillText(n.name, n.x, n.y + 32);
    ctx.fillStyle = locked ? 'rgba(80,120,160,0.40)' : 'rgba(140,200,240,0.70)';
    ctx.font = '10px Nunito, sans-serif';
    ctx.fillText(n.depth, n.x, n.y + 47);
    ctx.shadowBlur = 0;

    if (locked) {
      ctx.font = '13px sans-serif'; ctx.fillStyle = 'rgba(140,160,200,0.55)';
      ctx.textBaseline = 'bottom'; ctx.fillText('🔒', n.x + 20, n.y - 16);
    }
    if (state === 'completed') {
      ctx.font = '13px sans-serif'; ctx.fillStyle = '#ffd740';
      ctx.textBaseline = 'bottom'; ctx.fillText('★', n.x + 20, n.y - 16);
    }
  });
}

function drawSubmarine(): void {
  const spd      = Math.hypot(sub.vx, sub.vy);
  const isMoving = spd > 12;

  ctx.save();
  ctx.translate(sub.x, sub.y);

  if (subImgLoaded && subImg) {
    const IW = 84, IH = 44;
    const facingLeft = Math.cos(sub.angle) < 0;
    if (facingLeft) {
      // Flip horizontally; use only the vertical pitch component for tilt
      ctx.scale(-1, 1);
      const pitch = Math.asin(Math.min(1, Math.max(-1, Math.sin(sub.angle))));
      ctx.rotate(pitch);
    } else {
      ctx.rotate(sub.angle);
    }
    ctx.drawImage(subImg, -IW / 2, -IH / 2, IW, IH);
  } else {
    // Procedural fallback
    ctx.rotate(sub.angle);
    ctx.fillStyle = '#d4cfc4'; ctx.strokeStyle = '#a09c8e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, 28, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c4bfb4';
    ctx.beginPath(); ctx.ellipse(-12, 0, 10, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8b3a8'; ctx.strokeStyle = '#a09c8e'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(-4, -14, 16, 8, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#a09c8e'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3, -20); ctx.lineTo(3, -28); ctx.lineTo(10, -28); ctx.stroke();
    ctx.shadowBlur = 9; ctx.shadowColor = 'rgba(100,228,255,1)';
    ctx.fillStyle  = 'rgba(108,228,255,0.90)';
    ([ [-5, 0], [4, 0] ] as [number, number][]).forEach(([px, py]) => {
      ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.shadowBlur = 0;
    const pRot = ts * 0.013;
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(-24, 0); ctx.rotate(pRot + (i * Math.PI * 2) / 3);
      ctx.fillStyle = '#a8a49a';
      ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 2.6, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // Bubble wake — drawn in local frame so it always trails behind
  if (isMoving) {
    for (let i = 0; i < 3; i++) {
      const ph = ts * 0.006 + i * 2.15;
      ctx.globalAlpha = 0.30 - i * 0.07;
      ctx.beginPath();
      ctx.arc(-44 - i * 9 + Math.sin(ph) * 5, Math.sin(ph + i) * 5, 2.8 - i * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(180,235,255,0.75)'; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

function drawHUD(): void {
  const cw = canvas.width, ch = canvas.height;

  // Side fade vignettes
  const edges: [number, number, number, number][] = [[0, 80, 1, 0], [cw - 80, cw, 0, 1]];
  edges.forEach(([x0, x1, s0, s1]) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(s0, 'rgba(0,0,0,0)'); g.addColorStop(s1, 'rgba(0,4,14,0.42)');
    ctx.fillStyle = g; ctx.fillRect(x0, 0, x1 - x0, ch);
  });

  // Bottom bar
  const barH = 76;
  ctx.fillStyle = 'rgba(0,2,14,0.82)'; ctx.fillRect(0, ch - barH, cw, barH);
  ctx.strokeStyle = 'rgba(0,180,255,0.18)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, ch - barH); ctx.lineTo(cw, ch - barH); ctx.stroke();

  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 6;
  ctx.textBaseline = 'middle';

  // Left — navigation controls
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Nunito, sans-serif';
  ctx.fillStyle = 'rgba(180,225,255,0.95)';
  ctx.fillText('🕹  WASD / Arrow Keys', 22, ch - barH + 24);
  ctx.font = '12px Nunito, sans-serif';
  ctx.fillStyle = 'rgba(120,180,220,0.70)';
  ctx.fillText('Explore the map freely', 22, ch - barH + 52);

  // Center — context-sensitive message
  const nodeState = getNodeState(curNode);
  const curNodeMeta = NODES.find(n => n.id === curNode);
  ctx.textAlign = 'center';

  if (snapped) {
    if (nodeState === 'locked') {
      ctx.font = 'bold 17px Fredoka One, cursive';
      ctx.fillStyle = 'rgba(255,110,70,1.0)';
      ctx.fillText('🔒  Zone Locked', cw * 0.5, ch - barH + 22);
      ctx.font = '13px Nunito, sans-serif';
      ctx.fillStyle = 'rgba(255,190,150,0.90)';
      ctx.fillText('Complete the previous zone first to unlock this one', cw * 0.5, ch - barH + 50);
    } else {
      ctx.font = 'bold 18px Fredoka One, cursive';
      ctx.fillStyle = 'rgba(0,235,255,1.0)';
      ctx.fillText(`⎵  Space / Enter — Dive into ${curNodeMeta?.name ?? 'this zone'}`, cw * 0.5, ch - barH + 22);
      ctx.font = '12px Nunito, sans-serif';
      ctx.fillStyle = 'rgba(100,215,255,0.75)';
      ctx.fillText('Docked · Press Space or Enter to begin', cw * 0.5, ch - barH + 50);
    }
  } else {
    ctx.font = 'bold 14px Nunito, sans-serif';
    ctx.fillStyle = 'rgba(160,215,255,0.80)';
    ctx.fillText('Approach a zone bubble to dock', cw * 0.5, ch - barH + 22);
    ctx.font = '12px Nunito, sans-serif';
    ctx.fillStyle = 'rgba(110,170,210,0.65)';
    ctx.fillText('Zones unlock in order — complete each level before diving deeper', cw * 0.5, ch - barH + 50);
  }

  ctx.shadowBlur = 0;

  // Top-left title
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 6;
  ctx.fillStyle = 'rgba(240,250,255,0.75)';
  ctx.font = 'bold 16px Fredoka One, cursive';
  ctx.fillText('The Paper Submarine', 20, 16);
  ctx.font = '11px Nunito, sans-serif'; ctx.fillStyle = 'rgba(135,200,232,0.55)';
  ctx.fillText('Navigate to a zone and press Space / Enter to dive in', 20, 38);
  ctx.shadowBlur = 0;
}

/* ── Loop ───────────────────────────────────────────────────── */
function loop(t: number): void { update(t); draw(); raf = requestAnimationFrame(loop); }
