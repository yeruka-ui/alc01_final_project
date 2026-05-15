/* ================================================================
   STORY.TS — Scroll-driven narrative engine
================================================================ */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { CHARACTERS, SCENES, ZONE_ORDER } from './data/scenes';
import { ALGORITHMS } from './data/algorithms';
import { showTutorial } from './data/tutorials';
import { showDemo } from './demos';
import { Overworld, setOverworldCallbacks } from './overworld';

gsap.registerPlugin(ScrollTrigger);

/* ── DOM helpers ─────────────────────────────────────────────── */
const $id  = (id: string) => document.getElementById(id);
const $q   = (sel: string, ctx: ParentNode = document) => ctx.querySelector(sel);

/* ── State ───────────────────────────────────────────────────── */
let lenis: Lenis | null = null;
let currentZone  = '';
let lineIndex    = 0;
let scene: typeof SCENES[string] = [];
let isTyping     = false;
let typingTimer: ReturnType<typeof setTimeout> | null = null;
let waitingInput = false;
const SPEED = 26;

/* ── Bootstrap ───────────────────────────────────────────────── */
function Story_init(): void {
  initLenis();
  buildKelp();
  buildBiolumParticles();
  buildSeafloorSummary();
  setupSubmarineTrack();
  setupScrollHint();
  setupReplay();
  setupMapButton();
}

/* ── Lenis ───────────────────────────────────────────────────── */
function initLenis(): void {
  lenis = new Lenis({
    wrapper:      $id('smooth-wrapper') as HTMLElement,
    content:      $id('smooth-content') as HTMLElement,
    lerp:         0.08,
    smoothWheel:  true,
    touchMultiplier: 1.8,
  });

  gsap.ticker.add(time => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  lenis.on('scroll', ScrollTrigger.update);
  ScrollTrigger.scrollerProxy($id('smooth-wrapper')!, {
    scrollTop(val?: number) {
      if (val !== undefined) { lenis!.scrollTo(val, {immediate: true}); return val; }
      return lenis!.animatedScroll;
    },
    getBoundingClientRect() {
      return {top:0, left:0, width:window.innerWidth, height:window.innerHeight};
    },
    pinType: 'transform',
  });
  ScrollTrigger.defaults({ scroller: $id('smooth-wrapper')! });
}

/* ── Submarine track ─────────────────────────────────────────── */
function setupSubmarineTrack(): void {
  const sub   = $id('submarine');
  const track = $id('sub-track');
  if (!sub || !track) return;

  ScrollTrigger.create({
    trigger: $id('smooth-content')!,
    start:   'top top',
    end:     'bottom bottom',
    onUpdate(self) {
      const trackH = track.offsetHeight - 50;
      const y = self.progress * trackH;
      gsap.set(sub, { y });
    },
  });
}

/* ── Scroll hint ─────────────────────────────────────────────── */
function setupScrollHint(): void {
  const hint = $id('scroll-hint');
  if (!hint) return;
  lenis!.on('scroll', ({ progress }: { progress: number }) => {
    if (progress > 0.005) hint.classList.add('gone');
  });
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

  const grid = document.createElement('div');
  grid.className = 'algo-grid';

  Object.values(ALGORITHMS).forEach(algo => {
    const card = document.createElement('div');
    card.className = 'algo-card';
    card.innerHTML = `
      <span class="ac-emoji">${algo.emoji || '📌'}</span>
      <div class="ac-name">${algo.name}</div>
      <div class="ac-zone">${algo.zone || ''}</div>
    `;
    grid.appendChild(card);
  });

  el.appendChild(grid);
}

/* ── Replay ──────────────────────────────────────────────────── */
function setupReplay(): void {
  const btn = $id('replay-btn');
  if (btn) btn.addEventListener('click', () => location.reload());
}

/* ── Zone pin system ─────────────────────────────────────────── */
const PIN_PER_LINE = 520;
const MIN_PIN      = 1400;

function setupZonePins(): void {
  const zones = document.querySelectorAll('.zone');
  zones.forEach(zoneEl => {
    const el     = zoneEl as HTMLElement;
    const zoneId = el.dataset.zone;
    const meta   = ZONE_ORDER.find(z => z.id === zoneId);
    if (!zoneId || !meta) return;

    const lineCount = (SCENES[zoneId] || []).length;
    const pinLen    = Math.max(MIN_PIN, lineCount * PIN_PER_LINE);

    const bgEl   = el.querySelector('.zone-bg')   as HTMLElement | null;
    const slotL  = $id(`${zoneId}-L`);
    const slotR  = $id(`${zoneId}-R`);
    const bubble = $id(`${zoneId}-bubble`);

    ScrollTrigger.create({
      trigger: el,
      pin:     true,
      start:   'top top',
      end:     `+=${pinLen}`,
      scrub:   false,

      onEnter() {
        enterZone(zoneId, meta, el, slotL, slotR, bubble, bgEl);
      },
      onEnterBack() {
        if (currentZone !== zoneId) {
          enterZone(zoneId, meta, el, slotL, slotR, bubble, bgEl);
        }
      },
    });

    if (slotL && slotR) {
      gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start:   'top top',
          end:     `+=${pinLen}`,
          scrub:   1.4,
        },
      })
      .to(slotL, { y: -55, ease: 'none' }, 0)
      .to(slotR, { y:  55, ease: 'none' }, 0);
    }

    if (bgEl) {
      gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start:   'top top',
          end:     `+=${pinLen}`,
          scrub:   2,
        },
      })
      .to(bgEl, { scale: 1.08, ease: 'none' }, 0);
    }
  });

  document.addEventListener('click', e => {
    if (isOverworldOpen()) return;
    if (waitingInput) return;
    if ((e.target as Element).closest('#demo-overlay, .quiz-opt, .quiz-continue, .algo-demo-btn, #replay-btn, #map-btn')) return;
    advance();
  });

  document.addEventListener('keydown', e => {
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
  const el = $id('zone-' + zoneId);
  if (!el || !lenis) return;
  lenis.scrollTo(el, { duration: 1.3, easing: (t: number) => 1 - Math.pow(1 - t, 3) });
}

function setupMapButton(): void {
  const btn = $id('map-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    Overworld.show(true);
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

  document.querySelectorAll('.zone-dialog-wrap').forEach(w => w.classList.remove('active-zone'));
  const activeWrap = document.querySelector(`.zone-dialog-wrap[data-zone="${zoneId}"]`);
  if (activeWrap) activeWrap.classList.add('active-zone');

  updateHUD(meta);

  if (slotL) { slotL.innerHTML = ''; gsap.from(slotL, {x:-120, opacity:0, duration:.8, ease:'back.out(1.2)'}); }
  if (slotR) { slotR.innerHTML = ''; gsap.from(slotR, {x: 120, opacity:0, duration:.8, ease:'back.out(1.2)'}); }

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

/* ── Show current line ───────────────────────────────────────── */
function showLine(): void {
  if (!currentZone) return;
  if (lineIndex >= scene.length) { sceneEnd(); return; }

  const line = scene[lineIndex];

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
    } else {
      wrapEl.style.top        = '';
      wrapEl.style.left       = '';
      wrapEl.style.transform  = '';
      wrapEl.style.marginLeft = '';
    }
  }

  if (!isNarr && portraitEl) setPortrait(portraitEl, char);
  if (speakerEl) {
    speakerEl.textContent = isNarr ? 'Narrator' : char.name;
  }

  if (!isNarr && line.side) {
    updateStage(line, zoneId);
    if (wrapEl) positionBubble(wrapEl, char, zoneId, line.side);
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
  $id(`${currentZone}-text`)?.classList.remove('awaiting-click');
  lineIndex++;
  showLine();
}

/* ── Bubble positioning ──────────────────────────────────────── */
function positionBubble(wrapEl: HTMLElement, char: typeof CHARACTERS[string], zoneId: string, side: string): void {
  const run = () => requestAnimationFrame(() => {
    const slot = $id(`${zoneId}-${side === 'left' ? 'L' : 'R'}`);
    if (!wrapEl) return;

    let headVY: number | undefined;
    let slotMidX: number | undefined;

    if (slot) {
      const sr  = slot.getBoundingClientRect();
      slotMidX  = sr.left + sr.width * 0.5;

      const emoji = slot.querySelector('.char-emoji') as HTMLElement | null;
      const img   = slot.querySelector('img.char-img') as HTMLImageElement | null;
      if (emoji) {
        const er = emoji.getBoundingClientRect();
        headVY = er.top + er.height * 0.2;
      } else if (img && img.naturalHeight > 0) {
        const nat = img.naturalWidth / img.naturalHeight;
        const slt = sr.width / sr.height;
        let imgH: number, imgTop: number;
        if (nat <= slt) {
          imgH = sr.height; imgTop = sr.top;
        } else {
          imgH = sr.width / nat;
          imgTop = sr.bottom - imgH;
        }
        headVY = imgTop + imgH * 0.15;
      }
    }
    if (headVY === undefined || isNaN(headVY)) {
      headVY = window.innerHeight * (char.headY ?? 0.35);
    }

    const bubbleH  = wrapEl.offsetHeight || 120;
    const targetVY = headVY - bubbleH - 18;
    wrapEl.style.top = `${Math.max(targetVY, 56)}px`;

    if (slotMidX !== undefined && !isNaN(slotMidX)) {
      const halfW    = (wrapEl.offsetWidth || 540) * 0.5;
      const clampedX = Math.max(halfW + 8, Math.min(window.innerWidth - halfW - 8, slotMidX));
      wrapEl.style.left      = `${clampedX}px`;
      wrapEl.style.transform = 'translateX(-50%)';
      wrapEl.style.marginLeft = '0';
    }
  });

  run();
  const slot = $id(`${zoneId}-${side === 'left' ? 'L' : 'R'}`);
  const img  = slot?.querySelector('img.char-img') as HTMLImageElement | null;
  if (img && !img.complete) img.addEventListener('load', run, { once: true });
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
      img.className = 'char-img';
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

    gsap.from(slot, {
      x: line.side === 'left' ? -60 : 60,
      opacity: 0,
      duration: .5,
      ease: 'back.out(1.5)',
    });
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
  if (lenis) lenis.stop();

  const panelEl = $id(`${zoneId}-quiz`);
  if (!panelEl) { waitingInput = false; if (lenis) lenis.start(); return; }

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
}

function handleQuiz(idx: number, quiz: NonNullable<typeof scene[0]['q']>, panelEl: HTMLElement, zoneId: string): void {
  const correct = idx === quiz.ans;
  const opts = panelEl.querySelectorAll('.quiz-opt');
  opts.forEach(b => b.classList.add('disabled'));
  opts[idx].classList.add(correct ? 'correct' : 'wrong');
  if (!correct) opts[quiz.ans].classList.add('correct');

  const fb = document.createElement('div');
  fb.className = `quiz-feedback ${correct ? 'ok' : 'bad'}`;
  fb.textContent = (quiz.fb && quiz.fb[idx]) || (correct ? 'Correct!' : 'Not quite — try to remember!');
  panelEl.appendChild(fb);

  const contBtn = document.createElement('button');
  contBtn.className = 'quiz-continue';
  contBtn.textContent = 'Continue ▶';
  contBtn.addEventListener('click', () => {
    gsap.to(panelEl, {
      y: 20, opacity: 0, duration: .3, onComplete: () => {
        panelEl.classList.add('hidden');
        panelEl.innerHTML = '';
        waitingInput = false;
        if (lenis) lenis.start();
        lineIndex++;
        showLine();
      },
    });
  });
  panelEl.appendChild(contBtn);
  void zoneId;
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

  if (meta.next && lenis) {
    const nextZoneEl = $id(`zone-${meta.next}`);
    if (nextZoneEl) {
      waitingInput = true;
      gsap.delayedCall(1.4, () => {
        lenis!.scrollTo(nextZoneEl, {
          duration: 2.0,
          easing: (t: number) => 1 - Math.pow(1 - t, 3),
          onComplete: () => { waitingInput = false; },
        });
      });
    }
  }
}

/* ── Helpers ─────────────────────────────────────────────────── */
function esc(s: string): string {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ── Called by Overworld when player starts ──────────────────── */
export function startStory(): void {
  const hudEl    = $id('hud');
  const trackEl  = $id('sub-track');
  const hintEl   = $id('scroll-hint');
  if (hudEl)   hudEl.style.display   = '';
  if (trackEl) trackEl.style.display = '';
  if (hintEl)  hintEl.style.display  = '';

  Story_init();

  const dockMeta = ZONE_ORDER.find(z => z.id === 'dock');
  if (dockMeta) {
    currentZone = 'dock';
    lineIndex   = 0;
    scene       = SCENES['dock'] || [];
    updateHUD(dockMeta);
    const bubble = $id('dock-bubble');
    if (bubble) {
      bubble.classList.add('visible');
      setTimeout(showLine, 300);
    }
  }

  /* Show this zone's dialog wrap */
  document.querySelectorAll('.zone-dialog-wrap').forEach(w => w.classList.remove('active-zone'));
  const dockWrap = document.querySelector('.zone-dialog-wrap[data-zone="dock"]');
  if (dockWrap) dockWrap.classList.add('active-zone');

  setupZonePins();
  ScrollTrigger.refresh();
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

      const owScreen = $id('overworld-screen');
      if (owScreen) {
        owScreen.style.display = '';
        Overworld.init();
      } else {
        startStory();
      }
    }, 700);
  });
}

/* ── showTutorial proxy (for story-triggered tutorials) ──────── */
export { showTutorial };
