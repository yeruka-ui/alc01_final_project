/* ================================================================
   OVERWORLD.TS — Canvas-based submarine level-selection map
================================================================ */

import type { LevelNode, LevelPath } from './types';

/* ── Callbacks set by story.ts ─────────────────────────────── */
let _scrollToZone: ((id: string) => void) | null = null;
let _startStory: (() => void) | null = null;

export function setOverworldCallbacks(
  scrollFn: (id: string) => void,
  startFn: () => void
): void {
  _scrollToZone = scrollFn;
  _startStory   = startFn;
}

/* ── World dimensions ────────────────────────────────────────── */
const W = 2400, H = 980;

const NODES: LevelNode[] = [
  { id:'dock',           x:180,  y:130,  name:'The Dock',            depth:'0m',    emoji:'⚓', color:'#f4a832' },
  { id:'shallows',       x:440,  y:225,  name:'The Shallows',        depth:'10m',   emoji:'🦀', color:'#29b6d9' },
  { id:'reef',           x:715,  y:365,  name:'The Reef',            depth:'50m',   emoji:'🦈', color:'#ff7043' },
  { id:'kelp',           x:550,  y:540,  name:'Kelp Forest',         depth:'200m',  emoji:'🦈', color:'#66bb6a' },
  { id:'openwater',      x:885,  y:620,  name:'The Open Water',      depth:'350m',  emoji:'🦑', color:'#1e88e5' },
  { id:'twilight',       x:1185, y:488,  name:'Twilight Zone',       depth:'500m',  emoji:'🐙', color:'#7c4dff' },
  { id:'bioluminescent', x:1490, y:668,  name:'Bioluminescent Deep', depth:'800m',  emoji:'🐟', color:'#ea80fc' },
  { id:'trench',         x:1795, y:535,  name:'Hadal Trench',        depth:'2000m', emoji:'🐋', color:'#546e7a' },
  { id:'seafloor',       x:2085, y:828,  name:'The Seafloor',        depth:'3000m', emoji:'🌊', color:'#90a4ae' },
];

const PATHS: LevelPath[] = [
  { from:'dock',          to:'shallows',       wpts:[] },
  { from:'shallows',      to:'reef',           wpts:[{x:595, y:290}] },
  { from:'reef',          to:'kelp',           wpts:[{x:628, y:450}] },
  { from:'kelp',          to:'openwater',      wpts:[{x:722, y:578}] },
  { from:'openwater',     to:'twilight',       wpts:[{x:1032, y:552}] },
  { from:'twilight',      to:'bioluminescent', wpts:[{x:1338, y:582}] },
  { from:'bioluminescent',to:'trench',         wpts:[{x:1642, y:600}] },
  { from:'trench',        to:'seafloor',       wpts:[{x:1940, y:684}] },
];

/* ── Persistent state ─────────────────────────────────────────── */
function getNodeState(id: string): string {
  return localStorage.getItem('ow-node-' + id) || (id === 'dock' ? 'unlocked' : 'locked');
}
function setNodeState(id: string, s: string): void { localStorage.setItem('ow-node-' + id, s); }
function getScore(id: string): string { return localStorage.getItem('ow-score-' + id) || '—'; }
function getLastNode(): string { return localStorage.getItem('ow-curnode') || 'dock'; }
function saveLastNode(id: string): void { localStorage.setItem('ow-curnode', id); }

function unlockNext(nodeId: string): void {
  const idx = NODES.findIndex(n => n.id === nodeId);
  if (idx >= 0 && idx < NODES.length - 1) {
    const next = NODES[idx + 1];
    if (getNodeState(next.id) === 'locked') setNodeState(next.id, 'unlocked');
  }
}

/* ── Module-level flags ──────────────────────────────────────── */
let initialized = false;
let isOverlay   = false;

/* ── Runtime state ────────────────────────────────────────────── */
let canvas: HTMLCanvasElement;
let ctx: CanvasRenderingContext2D;
let raf = 0;
let ts = 0, lastTs = 0;

const sub = { x: 180, y: 130, angle: 0.12 };
const cam = { x: 0,   y: 0 };

let curNode  = 'dock';
let moving   = false;
let travDest: string | null = null;
let travPts: {x:number;y:number}[] | null = null;
let travT    = 0;
let travLen  = 1;

interface Particle { x: number; y: number; r: number; vy: number; wx: number; phase: number; }
const PARTICLES: Particle[] = Array.from({ length: 90 }, () => ({
  x:     Math.random() * W,
  y:     Math.random() * H,
  r:     Math.random() * 2.2 + 0.5,
  vy:    -(Math.random() * 0.22 + 0.07),
  wx:    Math.random() * 0.0006 + 0.0003,
  phase: Math.random() * Math.PI * 2,
}));

/* ── One-time setup ──────────────────────────────────────────── */
function _setup(): void {
  canvas = document.getElementById('ow-canvas') as HTMLCanvasElement;
  ctx    = canvas.getContext('2d')!;
  resize();
  window.addEventListener('resize', resize);
  document.addEventListener('keydown', onKey);
  document.getElementById('lp-close-btn')?.addEventListener('click', hidePreview);
  document.getElementById('lp-start-btn')?.addEventListener('click', onPressStart);
  document.getElementById('ow-close-btn')?.addEventListener('click', hide);
  initialized = true;
}

/* ── Public API ──────────────────────────────────────────────── */
export const Overworld = {
  init(): void { show(false); },

  show(overlay: boolean): void { show(overlay); },

  hide(): void { hide(); },
};

function show(overlay: boolean): void {
  isOverlay = !!overlay;
  if (!initialized) _setup();

  curNode = getLastNode();
  const n = nodeById(curNode);
  if (n) { sub.x = n.x; sub.y = n.y; }
  moving = false; travPts = null;
  unlockNext(curNode);

  if (canvas) {
    cam.x = Math.max(0, Math.min(W - canvas.width,  sub.x - canvas.width  * 0.5));
    cam.y = Math.max(0, Math.min(H - canvas.height, sub.y - canvas.height * 0.5));
  }

  const screen = document.getElementById('overworld-screen')!;
  screen.classList.remove('ow-out');
  screen.style.display = '';

  const backBtn = document.getElementById('ow-close-btn');
  if (backBtn) backBtn.style.display = isOverlay ? '' : 'none';

  if (!raf) raf = requestAnimationFrame(loop);
}

function hide(): void {
  hidePreview();
  const screen = document.getElementById('overworld-screen');
  if (screen) screen.style.display = 'none';
  cancelAnimationFrame(raf);
  raf = 0;
  isOverlay = false;
}

function resize(): void {
  if (!canvas) return;
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}

function onKey(e: KeyboardEvent): void {
  const screen = document.getElementById('overworld-screen');
  if (!screen || screen.style.display === 'none') return;

  const panel     = document.getElementById('lp-panel');
  const panelOpen = panel && panel.style.display !== 'none';

  if (e.code === 'Escape') {
    e.preventDefault();
    if (panelOpen) { hidePreview(); return; }
    if (isOverlay) { hide(); }
    return;
  }

  if (panelOpen) {
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); onPressStart(); }
    return;
  }

  const DIRS: Record<string, string> = {
    ArrowUp:'n', KeyW:'n', ArrowDown:'s', KeyS:'s',
    ArrowLeft:'w', KeyA:'w', ArrowRight:'e', KeyD:'e',
  };
  const d = DIRS[e.code];
  if (d) {
    e.preventDefault();
    if (!moving) navigate(d);
    return;
  }
  if ((e.code === 'Space' || e.code === 'Enter') && !moving) {
    e.preventDefault();
    tryEnter();
  }
}

function navigate(dir: string): void {
  const cur = nodeById(curNode)!;
  const v = ({ n:{dx:0,dy:-1}, s:{dx:0,dy:1}, w:{dx:-1,dy:0}, e:{dx:1,dy:0} } as Record<string,{dx:number;dy:number}>)[dir];
  let best: LevelNode | null = null, bestDot = 0.28;

  NODES.forEach(n => {
    if (n.id === curNode || !pathExists(curNode, n.id)) return;
    if (getNodeState(n.id) === 'locked') return;
    const dx = n.x - cur.x, dy = n.y - cur.y;
    const len = Math.hypot(dx, dy);
    const dot = (dx / len) * v.dx + (dy / len) * v.dy;
    if (dot > bestDot) { bestDot = dot; best = n; }
  });

  if (best) beginTravel((best as LevelNode).id);
}

function pathExists(a: string, b: string): boolean {
  return PATHS.some(p => (p.from === a && p.to === b) || (p.from === b && p.to === a));
}

function nodeById(id: string): LevelNode | undefined {
  return NODES.find(n => n.id === id);
}

function beginTravel(destId: string): void {
  const src = nodeById(curNode)!;
  const dst = nodeById(destId)!;
  const p   = PATHS.find(p => (p.from === curNode && p.to === destId) || (p.from === destId && p.to === curNode));
  if (!p) return;

  const fwd = p.from === curNode;
  travPts = [
    { x: src.x, y: src.y },
    ...(fwd ? p.wpts : [...p.wpts].reverse()),
    { x: dst.x, y: dst.y },
  ];
  travLen  = calcPathLen(travPts);
  travT    = 0;
  travDest = destId;
  moving   = true;
}

function calcPathLen(pts: {x:number;y:number}[]): number {
  let l = 0;
  for (let i = 1; i < pts.length; i++) {
    l += Math.hypot(pts[i].x - pts[i-1].x, pts[i].y - pts[i-1].y);
  }
  return l || 1;
}

function samplePath(pts: {x:number;y:number}[], t: number): {x:number;y:number} {
  let rem = t * calcPathLen(pts);
  for (let i = 1; i < pts.length; i++) {
    const dx = pts[i].x - pts[i-1].x, dy = pts[i].y - pts[i-1].y;
    const s = Math.hypot(dx, dy);
    if (rem <= s || i === pts.length - 1) {
      const a = s > 0 ? Math.min(rem / s, 1) : 1;
      return { x: pts[i-1].x + dx * a, y: pts[i-1].y + dy * a };
    }
    rem -= s;
  }
  return { ...pts[pts.length - 1] };
}

function tryEnter(): void {
  if (getNodeState(curNode) === 'locked') return;
  const n = nodeById(curNode);
  if (n) showPreview(n);
}

function showPreview(node: LevelNode): void {
  const state = getNodeState(node.id);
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
  if (panel) {
    panel.style.setProperty('--node-color', node.color);
    panel.style.display = 'flex';
  }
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
    if (_scrollToZone) _scrollToZone(curNode);
  } else {
    const screen = document.getElementById('overworld-screen');
    if (screen) screen.classList.add('ow-out');
    setTimeout(() => {
      if (screen) screen.style.display = 'none';
      cancelAnimationFrame(raf);
      raf = 0;
      if (_startStory) _startStory();
    }, 520);
  }
}

/* ── Update ───────────────────────────────────────────────────── */
const TRAVEL_SPEED = 200;

function update(now: number): void {
  const dt = Math.min((now - lastTs) / 1000, 0.05);
  lastTs = now;
  ts = now;

  PARTICLES.forEach(p => {
    p.y += p.vy;
    if (p.y < -4) p.y = H + 4;
  });

  if (moving && travPts) {
    const prev = samplePath(travPts, travT);
    travT += (TRAVEL_SPEED * dt) / travLen;

    if (travT >= 1) {
      travT = 1;
      curNode = travDest!;
      moving = false; travPts = null; travDest = null;
      unlockNext(curNode);
      saveLastNode(curNode);
    }

    const pos = samplePath(travPts || [{ x: sub.x, y: sub.y }], Math.min(travT, 1));
    sub.angle = Math.atan2(pos.y - prev.y, pos.x - prev.x);
    sub.x = pos.x;
    sub.y = pos.y;
  }

  const tx = Math.max(0, Math.min(W - canvas.width,  sub.x - canvas.width  * 0.5));
  const ty = Math.max(0, Math.min(H - canvas.height, sub.y - canvas.height * 0.5));
  cam.x += (tx - cam.x) * 0.05;
  cam.y += (ty - cam.y) * 0.05;
}

/* ── Draw ─────────────────────────────────────────────────────── */
function draw(): void {
  const cw = canvas.width, ch = canvas.height;
  ctx.clearRect(0, 0, cw, ch);

  const bg = ctx.createLinearGradient(0, 0, 0, ch);
  bg.addColorStop(0,   '#020818');
  bg.addColorStop(0.5, '#041028');
  bg.addColorStop(1,   '#020c1e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, cw, ch);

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
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 160, H * 0.7);
    ctx.lineTo(x - 40, H * 0.7);
    ctx.closePath();
    ctx.fill();
  }
}

function drawParticles(): void {
  PARTICLES.forEach(p => {
    const wobble = Math.sin(ts * p.wx + p.phase) * 14;
    ctx.globalAlpha = 0.28 + 0.12 * Math.sin(ts * 0.0008 + p.phase);
    ctx.fillStyle   = 'rgba(140,210,255,0.6)';
    ctx.beginPath();
    ctx.arc(p.x + wobble, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawPaths(): void {
  PATHS.forEach(path => {
    const src = nodeById(path.from);
    const dst = nodeById(path.to);
    if (!src || !dst) return;

    const srcLocked = getNodeState(path.from) === 'locked';
    const dstLocked = getNodeState(path.to)   === 'locked';

    ctx.strokeStyle = srcLocked || dstLocked
      ? 'rgba(100,140,180,0.18)'
      : 'rgba(100,200,255,0.35)';
    ctx.lineWidth   = 2.5;
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.moveTo(src.x, src.y);
    if (path.wpts.length > 0) {
      path.wpts.forEach(w => ctx.lineTo(w.x, w.y));
    }
    ctx.lineTo(dst.x, dst.y);
    ctx.stroke();
    ctx.setLineDash([]);
  });
}

function drawNodes(): void {
  NODES.forEach(n => {
    const state = getNodeState(n.id);
    const isCur = n.id === curNode;
    const locked = state === 'locked';

    if (isCur) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, 36 + Math.sin(ts * 0.003) * 4, 0, Math.PI * 2);
      ctx.fillStyle = `${n.color}22`;
      ctx.fill();
      ctx.strokeStyle = `${n.color}88`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(n.x, n.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = locked
      ? 'rgba(30,40,60,0.85)'
      : isCur
        ? `${n.color}dd`
        : `${n.color}88`;
    ctx.fill();
    ctx.strokeStyle = locked
      ? 'rgba(80,120,160,0.4)'
      : `${n.color}cc`;
    ctx.lineWidth   = locked ? 1.5 : 2.5;
    ctx.stroke();

    ctx.font          = '18px sans-serif';
    ctx.textAlign     = 'center';
    ctx.textBaseline  = 'middle';
    ctx.globalAlpha   = locked ? 0.3 : 1;
    ctx.fillText(n.emoji, n.x, n.y);
    ctx.globalAlpha   = 1;

    ctx.font          = '11px Nunito, sans-serif';
    ctx.textAlign     = 'center';
    ctx.textBaseline  = 'top';
    ctx.fillStyle     = locked ? 'rgba(100,140,180,0.4)' : 'rgba(200,230,255,0.75)';
    ctx.shadowColor   = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur    = 4;
    ctx.fillText(n.name, n.x, n.y + 32);
    ctx.fillStyle     = locked ? 'rgba(80,120,160,0.35)' : 'rgba(120,190,230,0.55)';
    ctx.font          = '10px Nunito, sans-serif';
    ctx.fillText(n.depth, n.x, n.y + 46);
    ctx.shadowBlur    = 0;

    if (state === 'completed') {
      ctx.font      = '11px sans-serif';
      ctx.fillStyle = '#ffd740';
      ctx.textBaseline = 'bottom';
      ctx.fillText('★', n.x + 18, n.y - 18);
    }
  });
}

function drawSubmarine(): void {
  ctx.save();
  ctx.translate(sub.x, sub.y);
  ctx.rotate(sub.angle);

  ctx.fillStyle   = '#d4cfc4';
  ctx.strokeStyle = '#a09c8e';
  ctx.lineWidth   = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 28, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle   = '#c4bfb4';
  ctx.beginPath();
  ctx.ellipse(-12, 0, 10, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle   = '#b8b3a8';
  ctx.strokeStyle = '#a09c8e';
  ctx.lineWidth   = 1.4;
  ctx.beginPath();
  ctx.roundRect(-4, -14, 16, 8, 3);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#a09c8e';
  ctx.lineWidth   = 1.8;
  ctx.lineCap     = 'round';
  ctx.beginPath();
  ctx.moveTo(3, -20);
  ctx.lineTo(3, -28);
  ctx.lineTo(10, -28);
  ctx.stroke();

  ctx.shadowBlur  = 9;
  ctx.shadowColor = 'rgba(100,228,255,1)';
  ctx.fillStyle   = 'rgba(108,228,255,0.90)';
  [[-5, 0], [4, 0]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 3.6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.shadowBlur = 0;
  const pRot = ts * 0.013;
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(-24, 0);
    ctx.rotate(pRot + (i * Math.PI * 2) / 3);
    ctx.fillStyle = '#a8a49a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.5, 2.6, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (moving) {
    for (let i = 0; i < 3; i++) {
      const ph = ts * 0.006 + i * 2.15;
      const bx = -28 - i * 8 + Math.sin(ph) * 4;
      const by = Math.sin(ph + i) * 5;
      ctx.globalAlpha = 0.32;
      ctx.beginPath();
      ctx.arc(bx, by, 2.8 - i * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(180,235,255,0.75)';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore();
}

function drawHUD(): void {
  const cw = canvas.width, ch = canvas.height;

  [[0, 80, 1, 0], [cw - 80, cw, 0, 1]].forEach(([x0, x1, s0, s1]) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(s0, 'rgba(0,0,0,0)');
    g.addColorStop(s1, 'rgba(0,4,14,0.42)');
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, x1 - x0, ch);
  });

  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.fillRect(0, ch - 48, cw, 48);
  ctx.font          = '13px Nunito, sans-serif';
  ctx.textAlign     = 'center';
  ctx.textBaseline  = 'middle';
  const hy          = ch - 24;
  ctx.fillStyle     = 'rgba(175,205,225,0.50)';
  ctx.fillText('WASD / Arrow Keys — Navigate', cw * 0.28, hy);
  if (!moving && getNodeState(curNode) !== 'locked') {
    ctx.fillStyle = 'rgba(0,232,255,0.90)';
    ctx.fillText('Space / Enter — Enter Level', cw * 0.72, hy);
  }

  ctx.textAlign    = 'left';
  ctx.textBaseline = 'top';
  ctx.shadowColor  = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur   = 6;
  ctx.fillStyle    = 'rgba(240,250,255,0.68)';
  ctx.font         = 'bold 16px Fredoka One, cursive';
  ctx.fillText('The Paper Submarine', 20, 16);
  ctx.font         = '11px Nunito, sans-serif';
  ctx.fillStyle    = 'rgba(135,200,232,0.52)';
  const subHint = isOverlay
    ? 'Navigate to a zone — press Space/Enter to dive there'
    : 'Choose a depth to explore';
  ctx.fillText(subHint, 20, 38);
  ctx.shadowBlur = 0;
}

/* ── Game loop ────────────────────────────────────────────────── */
function loop(t: number): void {
  update(t);
  draw();
  raf = requestAnimationFrame(loop);
}
