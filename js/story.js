/* ================================================================
   STORY.JS — Scroll-driven narrative engine
   Lenis smooth scroll + GSAP ScrollTrigger pins + dialogue system
================================================================ */

'use strict';

/* ── DOM helpers ─────────────────────────────────────────────── */
const $id = id => document.getElementById(id);
const $q  = (sel, ctx=document) => ctx.querySelector(sel);

/* ── State ───────────────────────────────────────────────────── */
let lenis       = null;
let currentZone = null;
let lineIndex   = 0;
let scene       = [];
let isTyping    = false;
let typingTimer = null;
let waitingInput= false;   /* true during quiz or demo — blocks advance */
const SPEED     = 26;      /* ms / character typewriter */

/* ── Bootstrap (called from loading screen start button) ─────── */
function Story_init() {
  initLenis();
  buildKelp();
  buildBiolumParticles();
  buildSeafloorSummary();
  setupSubmarineTrack();
  setupZonePins();
  setupScrollHint();
  setupReplay();
  setupMapButton();
}

/* ── Lenis ───────────────────────────────────────────────────── */
function initLenis() {
  lenis = new Lenis({
    wrapper:   $id('smooth-wrapper'),
    content:   $id('smooth-content'),
    lerp:      0.08,
    smoothWheel: true,
    touchMultiplier: 1.8,
  });

  /* Sync Lenis with GSAP ticker */
  gsap.ticker.add(time => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  /* Tell ScrollTrigger to use Lenis for scroll position */
  lenis.on('scroll', ScrollTrigger.update);
  ScrollTrigger.scrollerProxy($id('smooth-wrapper'), {
    scrollTop(val) {
      if (arguments.length) { lenis.scrollTo(val, {immediate: true}); }
      return lenis.animatedScroll;
    },
    getBoundingClientRect() {
      return {top:0, left:0, width:window.innerWidth, height:window.innerHeight};
    },
    pinType: 'transform',
  });
  ScrollTrigger.defaults({ scroller: $id('smooth-wrapper') });
}

/* ── Submarine vertical track ───────────────────────────────── */
function setupSubmarineTrack() {
  const sub   = $id('submarine');
  const track = $id('sub-track');
  if (!sub || !track) return;

  ScrollTrigger.create({
    trigger: $id('smooth-content'),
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
function setupScrollHint() {
  const hint = $id('scroll-hint');
  if (!hint) return;
  lenis.on('scroll', ({ progress }) => {
    if (progress > 0.005) hint.classList.add('gone');
  });
}

/* ── Kelp strips ─────────────────────────────────────────────── */
function buildKelp() {
  const container = $id('kelp-strips');
  if (!container) return;
  const positions = [5,12,20,28,36,42,50,58,65,72,80,88,94];
  positions.forEach((left, i) => {
    const el = document.createElement('div');
    el.className = 'kelp-blade';
    const h = 80 + Math.random() * 120;
    el.style.cssText = `left:${left}%;height:${h}px;--kd:${3+Math.random()*2.5}s;--kdelay:${Math.random()*2}s;--kr:${(Math.random()-0.5)*14}deg;`;
    container.appendChild(el);
  });
}

/* ── Bioluminescent particles ───────────────────────────────── */
function buildBiolumParticles() {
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

/* ── Seafloor algorithm summary ─────────────────────────────── */
function buildSeafloorSummary() {
  const el = $id('seafloor-ui');
  if (!el) return;

  const grid = document.createElement('div');
  grid.className = 'algo-grid';

  /* Pull from data.js ALGORITHMS */
  if (typeof ALGORITHMS !== 'undefined') {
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
  }

  el.appendChild(grid);
}

/* ── Replay ──────────────────────────────────────────────────── */
function setupReplay() {
  const btn = $id('replay-btn');
  if (btn) btn.addEventListener('click', () => location.reload());
}

/* ================================================================
   ZONE PIN SYSTEM
   Each zone section is pinned by GSAP ScrollTrigger.
   Pin length: 500px × dialogue line count (rough budget per zone).
   On pin enter: characters animate in, first dialogue line appears.
   Click anywhere in zone → advance dialogue.
================================================================ */

const PIN_PER_LINE = 520; /* px of scroll per dialogue line */
const MIN_PIN      = 1400; /* minimum pin length per zone */

function setupZonePins() {
  const zones = document.querySelectorAll('.zone');
  zones.forEach(zoneEl => {
    const zoneId = zoneEl.dataset.zone;
    const meta   = ZONE_ORDER.find(z => z.id === zoneId);
    if (!zoneId || !meta) return;

    const lineCount = (SCENES[zoneId] || []).length;
    const pinLen    = Math.max(MIN_PIN, lineCount * PIN_PER_LINE);

    /* ── Background parallax layer ── */
    const bgEl     = zoneEl.querySelector('.zone-bg');
    const stageEl  = zoneEl.querySelector('.zone-stage');
    const slotL    = $id(`${zoneId}-L`);
    const slotR    = $id(`${zoneId}-R`);
    const bubble   = $id(`${zoneId}-bubble`);

    /* ── ScrollTrigger pin ── */
    ScrollTrigger.create({
      trigger: zoneEl,
      pin:     true,
      start:   'top top',
      end:     `+=${pinLen}`,
      scrub:   false,

      onEnter() {
        enterZone(zoneId, meta, zoneEl, slotL, slotR, bubble, bgEl);
      },
      onEnterBack() {
        /* Coming back up: re-enter zone at last line */
        if (currentZone !== zoneId) {
          enterZone(zoneId, meta, zoneEl, slotL, slotR, bubble, bgEl);
        }
      },
    });

    /* ── Opposing character parallax (scrubbed) ── */
    if (slotL && slotR) {
      gsap.timeline({
        scrollTrigger: {
          trigger: zoneEl,
          start:   'top top',
          end:     `+=${pinLen}`,
          scrub:   1.4,
        },
      })
      .to(slotL, { y: -55, ease: 'none' }, 0)
      .to(slotR, { y:  55, ease: 'none' }, 0);
    }

    /* ── Background slow zoom ── */
    if (bgEl) {
      gsap.timeline({
        scrollTrigger: {
          trigger: zoneEl,
          start:   'top top',
          end:     `+=${pinLen}`,
          scrub:   2,
        },
      })
      .to(bgEl, { scale: 1.08, ease: 'none' }, 0);
    }
  });

  /* Click anywhere to advance */
  document.addEventListener('click', e => {
    if (isOverworldOpen()) return;
    if (waitingInput) return;
    /* Ignore clicks on quiz opts, demo overlay, buttons */
    if (e.target.closest('#demo-overlay, .quiz-opt, .quiz-continue, .algo-demo-btn, #replay-btn, #map-btn')) return;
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

/* ── Overworld helpers (used by map button + Overworld callbacks) ── */
function isOverworldOpen() {
  const s = document.getElementById('overworld-screen');
  return s && s.style.display !== 'none';
}

function scrollToZone(zoneId) {
  const el = $id('zone-' + zoneId);
  if (!el || !lenis) return;
  lenis.scrollTo(el, { duration: 1.3, easing: t => 1 - Math.pow(1 - t, 3) });
}

function setupMapButton() {
  const btn = $id('map-btn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    if (typeof Overworld !== 'undefined') Overworld.show(true);
  });
}

/* ── Enter a zone ────────────────────────────────────────────── */
function enterZone(zoneId, meta, zoneEl, slotL, slotR, bubble, bgEl) {
  currentZone = zoneId;
  lineIndex   = 0;
  scene       = SCENES[zoneId] || [];

  /* Show only this zone's dialog wrap */
  document.querySelectorAll('.zone-dialog-wrap').forEach(w => w.classList.remove('active-zone'));
  const activeWrap = document.querySelector(`.zone-dialog-wrap[data-zone="${zoneId}"]`);
  if (activeWrap) activeWrap.classList.add('active-zone');

  /* HUD */
  updateHUD(meta);

  /* Reset character slots — animate in from sides */
  if (slotL) { slotL.innerHTML = ''; gsap.from(slotL, {x:-120, opacity:0, duration:.8, ease:'back.out(1.2)'}); }
  if (slotR) { slotR.innerHTML = ''; gsap.from(slotR, {x: 120, opacity:0, duration:.8, ease:'back.out(1.2)'}); }

  /* Bubble appears */
  if (bubble) {
    bubble.classList.remove('visible');
    gsap.delayedCall(0.4, () => { bubble.classList.add('visible'); showLine(); });
  } else {
    showLine();
  }

  /* Zone-specific extras */
  if (zoneId === 'bioluminescent') {
    gsap.delayedCall(0.2, () =>
      gsap.from('#biolume-particles', {opacity:0, duration:2})
    );
  }
}

/* ── HUD update ──────────────────────────────────────────────── */
function updateHUD(meta) {
  const depthEl = $id('hud-depth');
  const zoneEl  = $id('hud-zone');

  if (depthEl) {
    const from = parseFloat(depthEl.textContent.replace(/,/g,'')) || 0;
    gsap.to({val: from}, {
      val:      meta.depth,
      duration: 1.4,
      ease:     'power2.out',
      onUpdate: function() {
        const v = Math.round(this.targets()[0].val);
        depthEl.textContent = v.toLocaleString();
      },
    });
  }
  if (zoneEl) {
    gsap.fromTo(zoneEl, {opacity:0}, {opacity:1, duration:.6});
    zoneEl.textContent = meta.name;
  }
}

/* ================================================================
   DIALOGUE ENGINE
================================================================ */

/* ── Show current line ───────────────────────────────────────── */
function showLine() {
  if (!currentZone) return;
  if (lineIndex >= scene.length) { sceneEnd(); return; }

  const line = scene[lineIndex];

  /* Tutorial trigger */
  if (line.demo) {
    waitingInput = true;
    showTutorial(line.demo, line.side || 'right', () => {
      waitingInput = false;
      lineIndex++;
      showLine();
    });
    return;
  }

  /* Badge unlock */
  if (line.badge) unlockBadge(line.badge);

  const char     = CHARACTERS[line.c] || CHARACTERS.narrator;
  const isNarr   = line.c === 'narrator';
  const zoneId   = currentZone;

  /* Portrait + speaker */
  const portraitEl = $id(`${zoneId}-portrait`);
  const speakerEl  = $id(`${zoneId}-speaker`);
  const textEl     = $id(`${zoneId}-text`);
  if (!textEl) return;

  /* Apply character color theme to the bubble */
  const bubbleEl = $id(`${zoneId}-bubble`);
  if (bubbleEl) bubbleEl.style.setProperty('--char-color', char.color);

  /* Find this zone's dialog wrap in #dialog-overlay */
  const wrapEl = document.querySelector(`.zone-dialog-wrap[data-zone="${zoneId}"]`);
  if (wrapEl) {
    wrapEl.classList.add('active-zone');
    wrapEl.classList.remove('char-left', 'char-right');
    if (!isNarr && line.side) {
      wrapEl.classList.add(`char-${line.side}`);
    } else {
      wrapEl.style.top = '';  /* let CSS bottom:40px take over for narrator */
    }
  }

  if (!isNarr && portraitEl) setPortrait(portraitEl, char);
  if (speakerEl) {
    speakerEl.textContent = isNarr ? 'Narrator' : char.name;
  }

  /* Stage characters */
  if (!isNarr && line.side) {
    updateStage(line, zoneId);
    if (wrapEl) positionBubble(wrapEl, char, zoneId, line.side);
  }

  /* Typewriter */
  typeText(textEl, line.t, () => {
    if (line.q) {
      showQuiz(line.q, zoneId);
    } else {
      textEl.classList.add('awaiting-click');
    }
  });
}

/* ── Typewriter ──────────────────────────────────────────────── */
function typeText(el, html, onDone) {
  clearTimeout(typingTimer);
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

function finishTyping(line) {
  clearTimeout(typingTimer);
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
function advance() {
  if (!currentZone || waitingInput) return;
  const line = scene[lineIndex] || null;
  if (isTyping) { if (line) finishTyping(line); return; }
  $id(`${currentZone}-text`)?.classList.remove('awaiting-click');
  lineIndex++;
  showLine();
}

/* ── Bubble positioning ─────────────────────────────────────── */
/*   #dialog-overlay is position:absolute inside #smooth-wrapper
 *   (position:fixed; inset:0), so style.top maps 1:1 to viewport Y.
 *   slot.getBoundingClientRect() is also in viewport Y because GSAP's
 *   pin transform counteracts Lenis's scroll transform on smooth-content.
 *   No coordinate conversion is needed — just set top = target viewport Y. */
function positionBubble(wrapEl, char, zoneId, side) {
  const run = () => requestAnimationFrame(() => {
    const slot = $id(`${zoneId}-${side === 'left' ? 'L' : 'R'}`);
    if (!wrapEl) return;

    /* Find where the character's head is in viewport Y */
    let headVY;
    if (slot) {
      const emoji = slot.querySelector('.char-emoji');
      const img   = slot.querySelector('img.char-img');
      if (emoji) {
        const er = emoji.getBoundingClientRect();
        headVY = er.top + er.height * 0.2;
      } else if (img && img.naturalHeight > 0) {
        const sr  = slot.getBoundingClientRect();
        const nat = img.naturalWidth / img.naturalHeight;
        const slt = sr.width / sr.height;
        let imgH, imgTop;
        if (nat <= slt) {
          imgH = sr.height; imgTop = sr.top;
        } else {
          imgH = sr.width / nat;
          imgTop = sr.bottom - imgH;       /* object-position: bottom */
        }
        headVY = imgTop + imgH * 0.15;     /* 15% down from top ≈ head */
      }
    }
    if (headVY === undefined || isNaN(headVY)) {
      headVY = window.innerHeight * (char.headY ?? 0.35);
    }

    const bubbleH  = wrapEl.offsetHeight || 120;
    const targetVY = headVY - bubbleH - 18;  /* place bubble above head */
    wrapEl.style.top = `${Math.max(targetVY, 56)}px`;
  });

  run();
  const slot = $id(`${zoneId}-${side === 'left' ? 'L' : 'R'}`);
  const img  = slot?.querySelector('img.char-img');
  if (img && !img.complete) img.addEventListener('load', run, { once: true });
}

/* ── Stage management ────────────────────────────────────────── */
const _activeChars = {}; /* zoneId → {left: charKey, right: charKey} */

function updateStage(line, zoneId) {
  if (!_activeChars[zoneId]) _activeChars[zoneId] = {left: null, right: null};
  const slot = $id(`${zoneId}-${line.side === 'left' ? 'L' : 'R'}`);
  const opp  = $id(`${zoneId}-${line.side === 'left' ? 'R' : 'L'}`);
  if (!slot) return;

  const char = CHARACTERS[line.c];
  const sideKey = line.side === 'left' ? 'left' : 'right';

  /* Only re-render if character changed */
  if (_activeChars[zoneId][sideKey] !== line.c) {
    _activeChars[zoneId][sideKey] = line.c;
    slot.innerHTML = '';

    if (char.img) {
      const img = document.createElement('img');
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

  /* Speaking = full brightness, other side dims */
  slot.classList.remove('inactive');
  if (opp && opp.children.length > 0) opp.classList.add('inactive');
}

/* ── Portrait ─────────────────────────────────────────────────── */
function setPortrait(el, char) {
  if (char.img) {
    const img = new Image();
    img.onload = () => {
      el.innerHTML = `<img src="${char.img}" alt="${char.name}">`;
    };
    img.onerror = () => { el.textContent = char.emoji; };
    img.src = char.img;
  } else {
    el.textContent = char.emoji;
  }
}

/* ── Creature badges ─────────────────────────────────────────── */
function unlockBadge(key) {
  const badge = document.querySelector(`#creature-log [data-c="${key}"]`);
  if (badge && !badge.classList.contains('unlocked')) {
    badge.classList.add('unlocked');
    gsap.from(badge, {scale:0, duration:.5, ease:'back.out(2)'});
  }
}

/* ── Quiz ─────────────────────────────────────────────────────── */
function showQuiz(quiz, zoneId) {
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
    btn.addEventListener('click', () => handleQuiz(parseInt(btn.dataset.idx), quiz, panelEl, zoneId));
  });
}

function handleQuiz(idx, quiz, panelEl, zoneId) {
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
}

/* ── Scene end ────────────────────────────────────────────────── */
function sceneEnd() {
  const zoneId = currentZone;
  const meta   = ZONE_ORDER.find(z => z.id === zoneId);
  if (!meta) return;

  const textEl = $id(`${zoneId}-text`);
  if (textEl) {
    textEl.innerHTML += `<div class="ab-choice-prompt">↓ Keep scrolling to dive deeper</div>`;
  }

  /* Unlock badge for seafloor zone (all algorithms seen) */
  if (zoneId === 'victory') {
    $id('replay-wrap')?.classList.remove('hidden');
  }
}

/* ── Helpers ─────────────────────────────────────────────────── */
function esc(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ================================================================
   LOADING SCREEN BOOTSTRAP
================================================================ */

/* Called by Overworld when the player presses Start on a level node */
function startStory() {
  $id('hud').style.display        = '';
  $id('sub-track').style.display  = '';
  $id('scroll-hint').style.display = '';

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
  ScrollTrigger.refresh();
}

document.getElementById('start-btn')?.addEventListener('click', () => {
  const loadScreen = $id('loading-screen');
  loadScreen.classList.add('out');

  setTimeout(() => {
    loadScreen.style.display = 'none';

    /* Show the overworld map — Overworld.onPressStart() calls startStory() */
    const owScreen = $id('overworld-screen');
    if (owScreen && typeof Overworld !== 'undefined') {
      owScreen.style.display = '';
      Overworld.init();
    } else {
      /* Fallback: skip straight to story */
      startStory();
    }
  }, 700);
});
