/* ================================================================
   STORY.TS — Page-driven narrative engine
================================================================ */

import gsap from 'gsap';

import { CHARACTERS, SCENES, ZONE_ORDER } from './data/scenes';
import { ALGORITHMS } from './data/algorithms';
import { showTutorial } from './data/tutorials';
import { showDemo } from './demos';
import { Overworld, setOverworldCallbacks } from './overworld';
import { playTransition, isTransitionActive, startBgMusic } from './transition';

/* ── DOM helpers ─────────────────────────────────────────────── */
const $id  = (id: string) => document.getElementById(id);
const $q   = (sel: string, ctx: ParentNode = document) => ctx.querySelector(sel);

/* ── State ───────────────────────────────────────────────────── */
let currentZone  = '';
let lineIndex    = 0;
let scene: typeof SCENES[string] = [];
let isTyping     = false;
let typingTimer: ReturnType<typeof setTimeout> | null = null;
let waitingInput = false;
const SPEED = 26;

/* ── Bootstrap ───────────────────────────────────────────────── */
function Story_init(): void {
  buildKelp();
  buildBiolumParticles();
  buildSeafloorSummary();
  setupReplay();
  setupMapButton();
}

/* ── Submarine track ─────────────────────────────────────────── */
function updateSubmarineProgress(zoneId: string): void {
  const sub   = $id('submarine');
  const track = $id('sub-track');
  if (!sub || !track) return;
  const idx = ZONE_ORDER.findIndex(z => z.id === zoneId);
  const total = ZONE_ORDER.length - 1;
  const progress = total > 0 ? idx / total : 0;
  const trackH = track.offsetHeight - 50;
  gsap.to(sub, { y: progress * trackH, duration: 1.2, ease: 'power2.out' });
}

/* ── Kelp strips ─────────────────────────────────────────────── */
function buildKelp(): void {
  const container = $id('kelp-strips');
  if (!container) return;
  const positions = [5,12,20,28,36,42,50,58,65,72,80,88,94];
  positions.forEach((left, i) => {
    const el = document.createElement('div');
    el.className = 'kelp-blade';
    const h = 80 + Math.random() * 120;
    el.style.cssText = `left:${left}%;height:${h}px;--kd:${3+Math.random()*2.5}s;--kdelay:${Math.random()*2}s;--kr:${(Math.random()-0.5)*14}deg;`;
    container.appendChild(el);
    void i;
  });
}

/* ── Bioluminescent particles ────────────────────────────────── */
function buildBiolumParticles(): void {
  const container = $id('biolume-particles');
  if (!container) return;
  const colors = ['#00e5ff','#69ff47','#ea80fc','#ffd740','#ff6b9d','#80d8ff'];
  for (let i = 0; i < 65; i++) {
    const el = document.createElement('div');
    el.className = 'blume-dot';
    const size  = Math.random() * 5 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];
    el.style.cssText = `
      left:${Math.random()*100}%;top:${Math.random()*100}%;
      width:${size}px;height:${size}px;
      background:${color};
      box-shadow:0 0 ${size*3}px ${color};
      --bd:${2+Math.random()*3.5}s;
      --bdelay:${Math.random()*4}s;
      --bx:${(Math.random()-0.5)*10}px;
      --by:${(Math.random()-0.5)*10}px;
    `;
    container.appendChild(el);
  }
}

/* ── Seafloor summary ────────────────────────────────────────── */
function buildSeafloorSummary(): void {
  const el = $id('seafloor-ui');
  if (!el) return;

  // Single floating tooltip appended to body so it escapes the scroll container
  let tt = document.getElementById('algo-tooltip') as HTMLDivElement | null;
  if (!tt) {
    tt = document.createElement('div');
    tt.id = 'algo-tooltip';
    document.body.appendChild(tt);
  }
  const tooltip = tt;

  const scroll = document.createElement('div');
  scroll.className = 'seafloor-scroll';

  const grid = document.createElement('div');
  grid.className = 'algo-grid';

  Object.values(ALGORITHMS).forEach(algo => {
    const bullets = (algo.what || []).slice(0, 2).map(w => `<li>${w}</li>`).join('');
    const card = document.createElement('div');
    card.className = 'algo-card';
    card.innerHTML = `
      <span class="ac-emoji">${algo.emoji || '📌'}</span>
      <div class="ac-name">${algo.name}</div>
      <div class="ac-zone">${algo.zone || ''}</div>
    `;

    card.addEventListener('mouseenter', () => {
      tooltip.innerHTML = `
        <div class="at-title">${algo.emoji || ''} ${algo.name}</div>
        <div class="at-tag">${algo.tagline || ''}</div>
        ${bullets ? `<ul class="at-bullets">${bullets}</ul>` : ''}
        <div class="at-complexity">⏱ ${algo.complexity?.time || '—'} &nbsp; 💾 ${algo.complexity?.space || '—'}</div>
      `;
      tooltip.style.display = 'block';
    });

    card.addEventListener('mousemove', (e: MouseEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const tipW = tooltip.offsetWidth;
      const tipH = tooltip.offsetHeight;
      const margin = 12;
      // Prefer above cursor; fall back to below if near top
      const top = y - tipH - margin < margin ? y + margin : y - tipH - margin;
      // Keep horizontally within viewport
      const left = Math.max(margin, Math.min(x - tipW / 2, window.innerWidth - tipW - margin));
      tooltip.style.left = left + 'px';
      tooltip.style.top = top + 'px';
    });

    card.addEventListener('mouseleave', () => {
      tooltip.style.display = 'none';
    });

    grid.appendChild(card);
  });

  scroll.appendChild(grid);
  el.appendChild(scroll);
}

/* ── Replay ──────────────────────────────────────────────────── */
function setupReplay(): void {
  const btn = $id('replay-btn');
  if (btn) btn.addEventListener('click', () => location.reload());
}

/* ── Input listeners ─────────────────────────────────────────── */
function setupInputListeners(): void {
  document.addEventListener('click', e => {
    if (isTransitionActive()) return;
    if (isOverworldOpen()) return;
    if (waitingInput) return;
    if ((e.target as Element).closest('#demo-overlay, .quiz-opt, .quiz-continue, .algo-demo-btn, #replay-btn, #map-btn')) return;
    advance();
  });

  document.addEventListener('keydown', e => {
    if (isTransitionActive()) return;
    if (isOverworldOpen()) return;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (!waitingInput) advance();
    }
  });
}

/* ── Overworld helpers ───────────────────────────────────────── */
function isOverworldOpen(): boolean {
  const s = document.getElementById('overworld-screen');
  return !!s && s.style.display !== 'none';
}

export function scrollToZone(zoneId: string): void {
  transitionToZone(zoneId);
}

function transitionToZone(zoneId: string): void {
  const nextEl = $id('zone-' + zoneId);
  const meta   = ZONE_ORDER.find(z => z.id === zoneId);
  if (!nextEl || !meta) return;

  waitingInput = true;

  const currentEl = currentZone ? $id('zone-' + currentZone) : null;
  const tl = gsap.timeline({
    onComplete: () => {
      waitingInput = false;
      const slotL  = $id(`${zoneId}-L`);
      const slotR  = $id(`${zoneId}-R`);
      const bubble = $id(`${zoneId}-bubble`);
      const bgEl   = nextEl.querySelector('.zone-bg') as HTMLElement | null;
      enterZone(zoneId, meta, nextEl, slotL, slotR, bubble, bgEl);
      updateSubmarineProgress(zoneId);
    },
  });

  if (currentEl) {
    tl.to(currentEl, {
      opacity: 0,
      y: -60,
      duration: 0.55,
      ease: 'power2.in',
      onComplete: () => {
        currentEl.classList.remove('active-page');
        gsap.set(currentEl, { y: 0 });
      },
    });
  }

  nextEl.classList.add('active-page');
  gsap.set(nextEl, { opacity: 0, y: 80 });
  tl.to(nextEl, {
    opacity: 1,
    y: 0,
    duration: 0.65,
    ease: 'power2.out',
  }, currentEl ? '-=0.1' : 0);
}

function setupMapButton(): void {
  const btn = $id('map-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    playTransition(() => Overworld.show(true));
  });
}

/* ── Enter a zone ────────────────────────────────────────────── */
function enterZone(
  zoneId: string,
  meta: typeof ZONE_ORDER[0],
  zoneEl: HTMLElement,
  slotL: HTMLElement | null,
  slotR: HTMLElement | null,
  bubble: HTMLElement | null,
  bgEl: HTMLElement | null
): void {
  void zoneEl;
  currentZone = zoneId;
  lineIndex   = 0;
  scene       = SCENES[zoneId] || [];
  // Hide the seafloor tooltip whenever we enter any zone
  const tt = document.getElementById('algo-tooltip');
  if (tt) tt.style.display = 'none';

  document.querySelectorAll('.zone-dialog-wrap').forEach(w => w.classList.remove('active-zone'));
  const activeWrap = document.querySelector(`.zone-dialog-wrap[data-zone="${zoneId}"]`);
  if (activeWrap) activeWrap.classList.add('active-zone');

  updateHUD(meta);
  showZoneTitle(meta.name);

  if (slotL) slotL.innerHTML = '';
  if (slotR) slotR.innerHTML = '';
  _activeChars[zoneId] = { left: null, right: null };

  if (bubble) {
    bubble.classList.remove('visible');
    gsap.delayedCall(0.4, () => { bubble.classList.add('visible'); showLine(); });
  } else {
    showLine();
  }

  if (zoneId === 'bioluminescent') {
    gsap.delayedCall(0.2, () => gsap.from('#biolume-particles', {opacity:0, duration:2}));
  }

  void bgEl;
}

/* ── HUD update ──────────────────────────────────────────────── */
function updateHUD(meta: typeof ZONE_ORDER[0]): void {
  const depthEl = $id('hud-depth');
  const zoneEl  = $id('hud-zone');

  if (depthEl) {
    const from = parseFloat(depthEl.textContent?.replace(/,/g,'') || '0') || 0;
    gsap.to({val: from}, {
      val:      meta.depth,
      duration: 1.4,
      ease:     'power2.out',
      onUpdate: function(this: gsap.core.Tween) {
        const v = Math.round((this.targets()[0] as {val: number}).val);
        depthEl.textContent = v.toLocaleString();
      },
    });
  }
  if (zoneEl) {
    gsap.fromTo(zoneEl, {opacity:0}, {opacity:1, duration:.6});
    zoneEl.textContent = meta.name;
  }
}

/* ── Scene asset panel (image + optional sound) ──────────────── */
let _sceneAudio: HTMLAudioElement | null = null;

function showSceneImg(src: string, sound?: string, large?: boolean): void {
  const wrap  = document.getElementById('scene-asset-wrap');
  const img   = document.getElementById('scene-asset-img') as HTMLImageElement | null;
  const close = document.getElementById('scene-asset-close');
  if (!wrap || !img) return;
  if (close) close.onclick = hideSceneImg;
  img.classList.toggle('large', !!large);

  const load = () => {
    img.src = src;
    // Force animation restart so the wiggle replays on every new image
    img.style.animation = 'none';
    void img.offsetWidth;
    img.style.animation = '';
    if (sound) {
      if (_sceneAudio) _sceneAudio.pause();
      _sceneAudio = new Audio(sound);
      _sceneAudio.play().catch(() => {});
    }
  };

  if (wrap.classList.contains('hidden')) {
    wrap.classList.remove('hidden', 'fading-out');
    load();
  } else {
    // Crossfade: briefly dim current image, swap, replay animation
    img.style.transition = 'opacity 0.3s ease';
    img.style.opacity    = '0';
    setTimeout(() => {
      img.style.transition = '';
      img.style.opacity    = '';
      load();
    }, 300);
  }
}

function hideSceneImg(): void {
  const wrap = document.getElementById('scene-asset-wrap');
  const img  = document.getElementById('scene-asset-img') as HTMLImageElement | null;
  if (!wrap || wrap.classList.contains('hidden')) return;
  wrap.classList.add('fading-out');
  setTimeout(() => {
    wrap.classList.add('hidden');
    wrap.classList.remove('fading-out');
    if (img) img.src = '';
    if (_sceneAudio) { _sceneAudio.pause(); _sceneAudio = null; }
  }, 400);
}

/* ── Zone title card ─────────────────────────────────────────── */
let _zoneTitleTimer: ReturnType<typeof setTimeout> | null = null;

function showZoneTitle(name: string): void {
  const card = document.getElementById('zone-title-card');
  const text = document.getElementById('zone-title-text');
  if (!card || !text) return;

  if (_zoneTitleTimer !== null) { clearTimeout(_zoneTitleTimer); _zoneTitleTimer = null; }

  text.textContent = name;
  card.classList.remove('hidden');
  // Restart the CSS animation by forcing a reflow
  card.style.animation = 'none';
  void card.offsetWidth;
  card.style.animation = '';

  _zoneTitleTimer = setTimeout(() => {
    card.classList.add('hidden');
    _zoneTitleTimer = null;
  }, 2900);
}

/* ── Background animations ───────────────────────────────────── */
let _bgAnimFrame: number | null = null;
let _bgAnimT0    = 0;

function showBgAnim(name: string): void {
  const wrap = document.getElementById('bg-anim-wrap');
  if (!wrap) return;
  wrap.classList.remove('hidden');
  if (name === 'slab-stack' && _bgAnimFrame === null) _startSlabAnim();
}

function hideBgAnim(): void {
  if (_bgAnimFrame !== null) { cancelAnimationFrame(_bgAnimFrame); _bgAnimFrame = null; }
  document.getElementById('bg-anim-wrap')?.classList.add('hidden');
}

// Tower of Hanoi for 3 disks: [fromPeg, toPeg], pegs 0=left 1=mid 2=right
const _HMOVES: [number,number][] = [[0,2],[0,1],[2,1],[0,2],[1,0],[1,2],[0,2]];
const _HMOVE_MS  = 1500;
const _HPAUSE_MS = 2200;
const _HTOTAL_MS = _HMOVES.length * _HMOVE_MS + _HPAUSE_MS;

function _hStateAt(n: number): number[][] {
  const s: number[][] = [[0,1,2],[],[]];
  for (let i = 0; i < n; i++) { const [f,t] = _HMOVES[i]; s[t].push(s[f].pop()!); }
  return s;
}

function _ease(x: number): number {
  return x < 0.5 ? 4*x*x*x : 1 - Math.pow(-2*x+2,3)/2;
}

function _startSlabAnim(): void {
  const canvas = document.getElementById('slab-anim-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;

  // Fit canvas pixels to CSS display size (called once, not every frame)
  canvas.width  = canvas.offsetWidth  || 520;
  canvas.height = canvas.offsetHeight || 300;

  // Disk visual widths as fraction of canvas width, colour stops [light,mid,dark]
  const DW = [0.30, 0.21, 0.13];
  const DH = 22, DGAP = 6;
  const DC: [string,string,string][] = [
    ['#c4a87a','#9a7a52','#5e4428'],
    ['#b89868','#907048','#5a3e20'],
    ['#a88858','#7e6040','#4e3418'],
  ];
  const PEG_W = 11;

  _bgAnimT0 = 0;

  const frame = (ts: number) => {
    if (_bgAnimFrame === null) return;
    if (!_bgAnimT0) _bgAnimT0 = ts;

    const W = canvas.width, H = canvas.height;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);

    const groundY = H * 0.84;
    const pegTop  = H * 0.10;
    const pegX    = [W*0.22, W*0.50, W*0.78];

    // Ground stone
    const gg = ctx.createLinearGradient(0, groundY, 0, groundY + 18);
    gg.addColorStop(0, '#9a7a52'); gg.addColorStop(1, '#4a3018');
    ctx.fillStyle = gg;
    ctx.fillRect(W*0.04, groundY, W*0.92, 18);
    ctx.fillStyle = 'rgba(255,210,150,.2)';
    ctx.fillRect(W*0.04, groundY, W*0.92, 3);

    // Pegs
    for (const px of pegX) {
      const pg = ctx.createLinearGradient(px - PEG_W/2, 0, px + PEG_W/2, 0);
      pg.addColorStop(0,'#2e2214'); pg.addColorStop(0.4,'#7a5c38'); pg.addColorStop(1,'#2e2214');
      ctx.fillStyle = pg;
      ctx.fillRect(px - PEG_W/2, pegTop, PEG_W, groundY - pegTop);
    }

    // Animation timing
    const elapsed   = ts - _bgAnimT0;
    const inLoop    = elapsed % _HTOTAL_MS;
    const inPause   = inLoop >= _HMOVES.length * _HMOVE_MS;
    const moveIdx   = Math.min(Math.floor(inLoop / _HMOVE_MS), _HMOVES.length - 1);
    const moveT     = (inLoop % _HMOVE_MS) / _HMOVE_MS;

    const before    = _hStateAt(inPause ? _HMOVES.length : moveIdx);
    const [fp, tp]  = inPause ? [-1,-1] : _HMOVES[moveIdx];
    const movingD   = (!inPause && fp >= 0 && before[fp].length > 0) ? before[fp][before[fp].length - 1] : -1;

    const diskY = (si: number) => groundY - si * (DH + DGAP) - DH/2;
    const arcY  = pegTop - 20;

    // Flying disk position
    let flyX = 0, flyY = 0;
    if (movingD >= 0) {
      const fx   = pegX[fp], tx = pegX[tp];
      const fromY = diskY(before[fp].length - 1);
      const toY   = diskY(_hStateAt(moveIdx + 1)[tp].length - 1);
      if (moveT < 0.28) {
        const p = _ease(moveT / 0.28);
        flyX = fx; flyY = fromY + (arcY - fromY) * p;
      } else if (moveT < 0.72) {
        const p = _ease((moveT - 0.28) / 0.44);
        flyX = fx + (tx - fx) * p; flyY = arcY;
      } else {
        const p = _ease((moveT - 0.72) / 0.28);
        flyX = tx; flyY = arcY + (toY - arcY) * p;
      }
    }

    // Draw a disk
    const drawDisk = (di: number, cx: number, cy: number) => {
      const dw = DW[di] * W;
      const [lt, md, dk] = DC[di];
      const grad = ctx.createLinearGradient(cx, cy - DH/2, cx, cy + DH/2);
      grad.addColorStop(0, lt); grad.addColorStop(0.45, md); grad.addColorStop(1, dk);
      ctx.fillStyle = grad;
      ctx.fillRect(cx - dw/2, cy - DH/2, dw, DH);
      // top highlight bevel
      ctx.fillStyle = 'rgba(255,210,150,.28)';
      ctx.fillRect(cx - dw/2, cy - DH/2, dw, 4);
      // crack lines for stone texture
      ctx.strokeStyle = `rgba(40,24,8,.35)`; ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const lx = cx - dw/2 + dw * i/4;
        ctx.beginPath(); ctx.moveTo(lx-2, cy-DH/2+5); ctx.lineTo(lx+3, cy+DH/2-5); ctx.stroke();
      }
    };

    // Stationary disks
    for (let p = 0; p < 3; p++) {
      before[p].forEach((di, si) => {
        if (!inPause && di === movingD && p === fp) return;
        drawDisk(di, pegX[p], diskY(si));
      });
    }
    // Flying disk on top
    if (movingD >= 0) drawDisk(movingD, flyX, flyY);

    _bgAnimFrame = requestAnimationFrame(frame);
  };

  _bgAnimFrame = requestAnimationFrame(frame);
}

/* ── Show current line ───────────────────────────────────────── */
function showLine(): void {
  if (!currentZone) return;
  if (lineIndex >= scene.length) { sceneEnd(); return; }

  const line = scene[lineIndex];

  // Always clear any scene image at line start — characters and text must be fully visible while typing
  hideSceneImg();

  // Start or stop background animation
  if (line.bgAnim) showBgAnim(line.bgAnim);
  else hideBgAnim();

  if (line.demo) {
    waitingInput = true;
    showDemo(line.demo, () => {
      waitingInput = false;
      lineIndex++;
      showLine();
    });
    return;
  }

  if (line.badge) unlockBadge(line.badge);

  const char   = CHARACTERS[line.c] || CHARACTERS['narrator'];
  const isNarr = line.c === 'narrator';
  const zoneId = currentZone;

  const portraitEl = $id(`${zoneId}-portrait`);
  const speakerEl  = $id(`${zoneId}-speaker`);
  const textEl     = $id(`${zoneId}-text`);
  if (!textEl) return;

  const bubbleEl = $id(`${zoneId}-bubble`);
  if (bubbleEl) bubbleEl.style.setProperty('--char-color', char.color);

  const wrapEl = document.querySelector(`.zone-dialog-wrap[data-zone="${zoneId}"]`) as HTMLElement | null;
  if (wrapEl) {
    wrapEl.classList.add('active-zone');
    wrapEl.classList.remove('char-left', 'char-right');
    if (!isNarr && line.side) {
      wrapEl.classList.add(`char-${line.side}`);
    }
  }

  if (!isNarr && portraitEl) setPortrait(portraitEl, char);
  if (speakerEl) {
    speakerEl.textContent = isNarr ? '' : char.name;
  }

  if (!isNarr && line.side) {
    updateStage(line, zoneId);
  }

  typeText(textEl, line.t, () => {
    if (line.q) {
      showQuiz(line.q, zoneId);
    } else {
      textEl.classList.add('awaiting-click');
    }
  });
}

/* ── Typewriter ──────────────────────────────────────────────── */
function typeText(el: HTMLElement, html: string, onDone: () => void): void {
  if (typingTimer) clearTimeout(typingTimer);
  el.classList.remove('awaiting-click');
  isTyping = true;
  const plain = html.replace(/<[^>]+>/g, '');
  let i = 0;
  const tick = () => {
    if (i < plain.length) {
      el.innerHTML = esc(plain.slice(0, i+1)) + '<span class="cursor">▍</span>';
      i++;
      typingTimer = setTimeout(tick, SPEED);
    } else {
      el.innerHTML = html;
      isTyping = false;
      if (onDone) onDone();
    }
  };
  el.innerHTML = '';
  tick();
}

function finishTyping(line: typeof scene[0]): void {
  if (typingTimer) clearTimeout(typingTimer);
  const textEl = $id(`${currentZone}-text`);
  if (textEl) {
    textEl.classList.remove('awaiting-click');
    textEl.innerHTML = line.t;
  }
  isTyping = false;
  if (line.q) {
    showQuiz(line.q, currentZone);
  } else if (textEl) {
    textEl.classList.add('awaiting-click');
  }
}

/* ── Advance ─────────────────────────────────────────────────── */
function advance(): void {
  if (!currentZone || waitingInput) return;
  const line = scene[lineIndex] || null;
  if (isTyping) { if (line) finishTyping(line); return; }

  // If this line has a scene image and it hasn't been shown yet, show it
  // on this click instead of advancing — next click will advance.
  if (line?.sceneImg) {
    const wrap = document.getElementById('scene-asset-wrap');
    if (wrap?.classList.contains('hidden')) {
      showSceneImg(line.sceneImg.src, line.sceneImg.sound, line.sceneImg.large);
      return;
    }
  }

  $id(`${currentZone}-text`)?.classList.remove('awaiting-click');
  lineIndex++;
  showLine();
}

/* ── Stage management ────────────────────────────────────────── */
const _activeChars: Record<string, {left: string|null; right: string|null}> = {};

function updateStage(line: typeof scene[0], zoneId: string): void {
  if (!_activeChars[zoneId]) _activeChars[zoneId] = {left: null, right: null};
  const slot = $id(`${zoneId}-${line.side === 'left' ? 'L' : 'R'}`);
  const opp  = $id(`${zoneId}-${line.side === 'left' ? 'R' : 'L'}`);
  if (!slot) return;

  const char    = CHARACTERS[line.c];
  const sideKey = line.side === 'left' ? 'left' : 'right';

  if (_activeChars[zoneId][sideKey] !== line.c) {
    _activeChars[zoneId][sideKey] = line.c;
    slot.innerHTML = '';

    if (char.img) {
      const img = document.createElement('img') as HTMLImageElement;
      img.className = char.img?.includes('/crew/') ? 'char-img crew-char' : 'char-img';
      img.alt = char.name;
      img.onerror = () => {
        slot.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'char-emoji';
        span.textContent = char.emoji;
        slot.appendChild(span);
      };
      slot.appendChild(img);
      img.src = char.img;
    } else {
      const span = document.createElement('span');
      span.className = 'char-emoji';
      span.textContent = char.emoji;
      slot.appendChild(span);
    }

    gsap.fromTo(slot,
      { x: line.side === 'left' ? -60 : 60, opacity: 0 },
      { x: 0, opacity: 1, duration: .5, ease: 'back.out(1.5)', overwrite: true }
    );
  }

  slot.classList.remove('inactive');
  if (opp && opp.children.length > 0) opp.classList.add('inactive');
}

/* ── Portrait ─────────────────────────────────────────────────── */
function setPortrait(el: HTMLElement, char: typeof CHARACTERS[string]): void {
  if (char.img) {
    const img = new Image();
    img.onload = () => {
      el.innerHTML = `<img src="${char.img}" alt="${char.name}">`;
    };
    img.onerror = () => { el.textContent = char.emoji; };
    img.src = char.img!;
  } else {
    el.textContent = char.emoji;
  }
}

/* ── Creature badges ─────────────────────────────────────────── */
function unlockBadge(key: string): void {
  const badge = document.querySelector(`#creature-log [data-c="${key}"]`);
  if (badge && !badge.classList.contains('unlocked')) {
    badge.classList.add('unlocked');
    gsap.from(badge, {scale:0, duration:.5, ease:'back.out(2)'});
  }
}

/* ── Quiz ─────────────────────────────────────────────────────── */
function showQuiz(quiz: NonNullable<typeof scene[0]['q']>, zoneId: string): void {
  waitingInput = true;

  const panelEl = $id(`${zoneId}-quiz`);
  if (!panelEl) { waitingInput = false; return; }

  panelEl.classList.remove('hidden');
  panelEl.innerHTML = `
    <div class="quiz-q">${quiz.q}</div>
    <div class="quiz-opts" id="quiz-opts-${zoneId}">
      ${quiz.opts.map((opt, i) => `
        <button class="quiz-opt" data-idx="${i}">${opt}</button>
      `).join('')}
    </div>
  `;

  gsap.from(panelEl, {y:20, opacity:0, duration:.4, ease:'power2.out'});

  panelEl.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.addEventListener('click', () => handleQuiz(parseInt((btn as HTMLElement).dataset.idx || '0'), quiz, panelEl, zoneId));
  });

  // Update dialogue bar text to direct the user to the quiz panel
  const textEl = $id(`${zoneId}-text`);
  if (textEl) textEl.innerHTML = '<span class="quiz-prompt-hint">☝ Pick an answer above to continue</span>';
}

function handleQuiz(idx: number, quiz: NonNullable<typeof scene[0]['q']>, panelEl: HTMLElement, _zoneId: string): void {
  const correct = idx === quiz.ans;
  const opts = panelEl.querySelectorAll('.quiz-opt');
  opts.forEach(b => b.classList.add('disabled'));
  opts[idx].classList.add(correct ? 'correct' : 'wrong');
  if (!correct) opts[quiz.ans].classList.add('correct');

  // Continue button goes first (above feedback) so it's never behind the dialogue bar
  const contBtn = document.createElement('button');
  contBtn.className = 'quiz-continue';
  contBtn.textContent = correct ? 'Continue ▶' : 'Got it ▶';
  contBtn.addEventListener('click', () => {
    gsap.to(panelEl, {
      y: 20, opacity: 0, duration: .3, onComplete: () => {
        panelEl.classList.add('hidden');
        panelEl.innerHTML = '';
        waitingInput = false;
        lineIndex++;
        showLine();
      },
    });
  });
  panelEl.appendChild(contBtn);

  const fb = document.createElement('div');
  fb.className = `quiz-feedback ${correct ? 'ok' : 'bad'}`;
  fb.textContent = (quiz.fb && quiz.fb[idx]) || (correct ? 'Correct!' : 'Not quite — try to remember!');
  panelEl.appendChild(fb);

  // Update dialogue bar hint
  const textEl = $id(`${currentZone}-text`);
  if (textEl) textEl.innerHTML = `<span class="quiz-prompt-hint">${correct ? '✓ Correct! Press Continue ▶ above.' : 'Not quite — Press Got it ▶ above.'}</span>`;
}

/* ── Scene end ────────────────────────────────────────────────── */
function sceneEnd(): void {
  const zoneId = currentZone;
  const meta   = ZONE_ORDER.find(z => z.id === zoneId);
  if (!meta) return;

  if (zoneId === 'victory') {
    $id('replay-wrap')?.classList.remove('hidden');
    return;
  }

  const textEl = $id(`${zoneId}-text`);
  if (textEl) {
    textEl.innerHTML = `<div class="ab-choice-prompt zone-advance-msg">${meta.nextLabel || '↓ Diving deeper…'}</div>`;
  }

  if (meta.next) {
    gsap.delayedCall(1.4, () => playTransition(() => transitionToZone(meta.next!)));
  }
}

/* ── Helpers ─────────────────────────────────────────────────── */
function esc(s: string): string {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ── Called by Overworld when player starts ──────────────────── */
export function startStory(startZone: string = 'dock'): void {
  const hudEl    = $id('hud');
  const trackEl  = $id('sub-track');
  if (hudEl)   hudEl.style.display = '';
  if (trackEl) trackEl.style.display = '';

  Story_init();
  setupInputListeners();

  const dockEl   = $id('zone-dock');
  const dockMeta = ZONE_ORDER.find(z => z.id === 'dock');
  if (!dockEl || !dockMeta) return;

  // Always anchor currentZone at dock so transitionToZone has a valid "from"
  dockEl.classList.add('active-page');
  gsap.set(dockEl, { opacity: 0, y: 0 });
  currentZone = 'dock';
  lineIndex   = 0;
  scene       = SCENES['dock'] || [];
  updateSubmarineProgress('dock');
  document.querySelectorAll('.zone-dialog-wrap').forEach(w => w.classList.remove('active-zone'));

  if (startZone === 'dock') {
    gsap.to(dockEl, { opacity: 1, duration: 0.8, ease: 'power2.out' });
    updateHUD(dockMeta);
    const dockWrap = document.querySelector('.zone-dialog-wrap[data-zone="dock"]');
    if (dockWrap) dockWrap.classList.add('active-zone');
    const bubble = $id('dock-bubble');
    if (bubble) {
      bubble.classList.add('visible');
      setTimeout(showLine, 300);
    }
  } else {
    // Skip dock — transition directly to the selected zone
    transitionToZone(startZone);
  }
}

/* ── Wire overworld callbacks (called from main.ts) ──────────── */
export function initOverworldCallbacks(): void {
  setOverworldCallbacks(scrollToZone, startStory);
}

/* ── Start button (loading screen) ──────────────────────────── */
export function setupStartButton(): void {
  $id('start-btn')?.addEventListener('click', () => {
    const loadScreen = $id('loading-screen');
    loadScreen?.classList.add('out');

    setTimeout(() => {
      if (loadScreen) loadScreen.style.display = 'none';

      playTransition(() => {
        startBgMusic();
        const owScreen = $id('overworld-screen');
        if (owScreen) {
          owScreen.style.display = '';
          Overworld.init();
        } else {
          startStory();
        }
      });
    }, 700);
  });
}

/* ── showTutorial proxy (for story-triggered tutorials) ──────── */
export { showTutorial };
