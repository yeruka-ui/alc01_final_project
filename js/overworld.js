/* ================================================================
   OVERWORLD.JS — Overcooked-style submarine level-selection map
   Canvas-based. Two modes:
     • Initial load  — Overworld.init()  (called by story.js on Start)
     • Mid-story map — Overworld.show(true)  (called by HUD map button)

   In overlay mode the map sits on top of the story. Pressing Start
   scrolls the story to that zone; Back/Esc returns without changing
   the scroll position.
================================================================ */
'use strict';

const Overworld = (() => {

  /* ── World dimensions ────────────────────────────────────── */
  const W = 2400, H = 980;

  /* ── Level nodes (matched to story zones) ────────────────── */
  const NODES = [
    { id:'dock',           x:180,  y:130,  name:'The Dock',            depth:'0m',    emoji:'⚓', color:'#f4a832' },
    { id:'shallows',       x:440,  y:225,  name:'The Shallows',        depth:'10m',   emoji:'🦀', color:'#29b6d9' },
    { id:'reef',           x:715,  y:365,  name:'The Reef',            depth:'50m',   emoji:'🐢', color:'#ff7043' },
    { id:'kelp',           x:550,  y:540,  name:'Kelp Forest',         depth:'200m',  emoji:'🦈', color:'#66bb6a' },
    { id:'openwater',      x:885,  y:620,  name:'The Open Water',      depth:'350m',  emoji:'🦑', color:'#1e88e5' },
    { id:'twilight',       x:1185, y:488,  name:'Twilight Zone',       depth:'500m',  emoji:'🐙', color:'#7c4dff' },
    { id:'bioluminescent', x:1490, y:668,  name:'Bioluminescent Deep', depth:'800m',  emoji:'🐟', color:'#ea80fc' },
    { id:'trench',         x:1795, y:535,  name:'Hadal Trench',        depth:'2000m', emoji:'🐋', color:'#546e7a' },
    { id:'seafloor',       x:2085, y:828,  name:'The Seafloor',        depth:'3000m', emoji:'🌊', color:'#90a4ae' },
  ];

  /* ── Paths (optional curved waypoints) ───────────────────── */
  const PATHS = [
    { from:'dock',          to:'shallows',       wpts:[] },
    { from:'shallows',      to:'reef',           wpts:[{x:595, y:290}] },
    { from:'reef',          to:'kelp',           wpts:[{x:628, y:450}] },
    { from:'kelp',          to:'openwater',      wpts:[{x:722, y:578}] },
    { from:'openwater',     to:'twilight',       wpts:[{x:1032, y:552}] },
    { from:'twilight',      to:'bioluminescent', wpts:[{x:1338, y:582}] },
    { from:'bioluminescent',to:'trench',         wpts:[{x:1642, y:600}] },
    { from:'trench',        to:'seafloor',       wpts:[{x:1940, y:684}] },
  ];

  /* ── Persistent state (localStorage) ─────────────────────── */
  function getNodeState(id) {
    return localStorage.getItem('ow-node-' + id) || (id === 'dock' ? 'unlocked' : 'locked');
  }
  function setNodeState(id, s) { localStorage.setItem('ow-node-' + id, s); }
  function getScore(id)        { return localStorage.getItem('ow-score-' + id) || '—'; }

  /* Remember last submarine position across map open/close */
  function getLastNode() { return localStorage.getItem('ow-curnode') || 'dock'; }
  function saveLastNode(id) { localStorage.setItem('ow-curnode', id); }

  function unlockNext(nodeId) {
    const idx = NODES.findIndex(n => n.id === nodeId);
    if (idx >= 0 && idx < NODES.length - 1) {
      const next = NODES[idx + 1];
      if (getNodeState(next.id) === 'locked') setNodeState(next.id, 'unlocked');
    }
  }

  /* ── Module-level flags ───────────────────────────────────── */
  let initialized = false;  /* whether _setup() has run */
  let isOverlay   = false;  /* true = shown over story via map button */

  /* ── Runtime state ────────────────────────────────────────── */
  let canvas, ctx, raf, ts = 0, lastTs = 0;

  const sub = { x: 180, y: 130, angle: 0.12 };
  const cam = { x: 0,   y: 0 };

  let curNode  = 'dock';
  let moving   = false;
  let travDest = null;
  let travPts  = null;
  let travT    = 0;
  let travLen  = 1;

  const PARTICLES = Array.from({ length: 90 }, () => ({
    x:     Math.random() * W,
    y:     Math.random() * H,
    r:     Math.random() * 2.2 + 0.5,
    vy:    -(Math.random() * 0.22 + 0.07),
    wx:    Math.random() * 0.0006 + 0.0003,
    phase: Math.random() * Math.PI * 2,
  }));

  /* ── One-time setup (attaches listeners, grabs canvas) ───── */
  function _setup() {
    canvas = document.getElementById('ow-canvas');
    ctx    = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('keydown', onKey);
    document.getElementById('lp-close-btn')?.addEventListener('click', hidePreview);
    document.getElementById('lp-start-btn')?.addEventListener('click', onPressStart);
    document.getElementById('ow-close-btn')?.addEventListener('click', hide);
    initialized = true;
  }

  /* ── Public: initial load (called from story.js start btn) ── */
  function init() {
    show(false);
  }

  /* ── Public: show map (overlay or initial) ────────────────── */
  function show(overlay) {
    isOverlay = !!overlay;

    if (!initialized) _setup();

    /* Restore submarine to last known position */
    curNode = getLastNode();
    const n = nodeById(curNode);
    if (n) { sub.x = n.x; sub.y = n.y; }
    moving = false; travPts = null;
    unlockNext(curNode);

    /* Jump camera immediately — no lerp on first frame */
    if (canvas) {
      cam.x = Math.max(0, Math.min(W - canvas.width,  sub.x - canvas.width  * 0.5));
      cam.y = Math.max(0, Math.min(H - canvas.height, sub.y - canvas.height * 0.5));
    }

    const screen = document.getElementById('overworld-screen');
    screen.classList.remove('ow-out');
    screen.style.display = '';

    /* Back button only visible in overlay mode */
    const backBtn = document.getElementById('ow-close-btn');
    if (backBtn) backBtn.style.display = isOverlay ? '' : 'none';

    if (!raf) raf = requestAnimationFrame(loop);
  }

  /* ── Public: hide map (overlay mode only) ─────────────────── */
  function hide() {
    hidePreview();
    document.getElementById('overworld-screen').style.display = 'none';
    cancelAnimationFrame(raf);
    raf = null;
    isOverlay = false;
  }

  /* ── Resize ───────────────────────────────────────────────── */
  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  /* ── Input ────────────────────────────────────────────────── */
  function onKey(e) {
    /* Don't handle keys when the screen itself is hidden */
    const screen = document.getElementById('overworld-screen');
    if (!screen || screen.style.display === 'none') return;

    const panel     = document.getElementById('lp-panel');
    const panelOpen = panel && panel.style.display !== 'none';

    /* Esc: close preview → then close map (overlay only) */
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

    const DIRS = {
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

  /* ── Navigation ───────────────────────────────────────────── */
  function navigate(dir) {
    const cur = nodeById(curNode);
    const v = { n:{dx:0,dy:-1}, s:{dx:0,dy:1}, w:{dx:-1,dy:0}, e:{dx:1,dy:0} }[dir];
    let best = null, bestDot = 0.28;

    NODES.forEach(n => {
      if (n.id === curNode || !pathExists(curNode, n.id)) return;
      if (getNodeState(n.id) === 'locked') return;
      const dx = n.x - cur.x, dy = n.y - cur.y;
      const len = Math.hypot(dx, dy);
      const dot = (dx / len) * v.dx + (dy / len) * v.dy;
      if (dot > bestDot) { bestDot = dot; best = n; }
    });

    if (best) beginTravel(best.id);
  }

  function pathExists(a, b) {
    return PATHS.some(p => (p.from === a && p.to === b) || (p.from === b && p.to === a));
  }

  function nodeById(id) { return NODES.find(n => n.id === id); }

  function beginTravel(destId) {
    const src = nodeById(curNode);
    const dst = nodeById(destId);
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

  /* ── Path math ────────────────────────────────────────────── */
  function calcPathLen(pts) {
    let l = 0;
    for (let i = 1; i < pts.length; i++) {
      l += Math.hypot(pts[i].x - pts[i-1].x, pts[i].y - pts[i-1].y);
    }
    return l || 1;
  }

  function samplePath(pts, t) {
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

  /* ── Level preview ────────────────────────────────────────── */
  function tryEnter() {
    if (getNodeState(curNode) === 'locked') return;
    showPreview(nodeById(curNode));
  }

  function showPreview(node) {
    const state = getNodeState(node.id);
    document.getElementById('lp-name').textContent   = node.name;
    document.getElementById('lp-depth').textContent  = node.depth;
    document.getElementById('lp-score').textContent  = getScore(node.id);
    document.getElementById('lp-status').textContent = state === 'completed' ? '★  Completed' : 'Not yet started';

    /* Change the Start button label depending on mode */
    const startBtn = document.getElementById('lp-start-btn');
    if (startBtn) startBtn.textContent = isOverlay ? '▶ Dive to Zone' : '▶ Start';

    const panel = document.getElementById('lp-panel');
    panel.style.setProperty('--node-color', node.color);
    panel.style.display = 'flex';
  }

  function hidePreview() {
    document.getElementById('lp-panel').style.display = 'none';
  }

  function onPressStart() {
    hidePreview();
    saveLastNode(curNode);

    if (isOverlay) {
      /* Overlay mode: close map and scroll story to selected zone */
      hide();
      if (typeof scrollToZone === 'function') scrollToZone(curNode);
    } else {
      /* Initial mode: fade out overworld, then start the story */
      const screen = document.getElementById('overworld-screen');
      screen.classList.add('ow-out');
      setTimeout(() => {
        screen.style.display = 'none';
        cancelAnimationFrame(raf);
        raf = null;
        if (typeof startStory === 'function') startStory();
      }, 520);
    }
  }

  /* ── Update ───────────────────────────────────────────────── */
  const TRAVEL_SPEED = 200; /* world px / sec */

  function update(now) {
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
        const dst = nodeById(travDest);
        sub.x = dst.x; sub.y = dst.y;
        curNode  = travDest;
        travDest = null; travPts = null;
        moving   = false;
        saveLastNode(curNode);

        /* Auto-unlock next sequential node */
        unlockNext(curNode);
      } else {
        const pos = samplePath(travPts, travT);
        const dx = pos.x - prev.x, dy = pos.y - prev.y;
        if (Math.abs(dx) + Math.abs(dy) > 0.001) {
          let target = Math.atan2(dy, dx);
          let diff = target - sub.angle;
          while (diff >  Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          sub.angle += diff * 0.18;
        }
        sub.x = pos.x; sub.y = pos.y;
      }
    }

    const tx = Math.max(0, Math.min(W - canvas.width,  sub.x - canvas.width  * 0.5));
    const ty = Math.max(0, Math.min(H - canvas.height, sub.y - canvas.height * 0.5));
    cam.x += (tx - cam.x) * 0.07;
    cam.y += (ty - cam.y) * 0.07;
  }

  /* ── Draw helpers ─────────────────────────────────────────── */
  function rrect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y,     x + w, y + r,     r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x,     y + h, x,     y + h - r, r);
    ctx.lineTo(x,     y + r);
    ctx.arcTo(x,     y,     x + r, y,         r);
    ctx.closePath();
  }

  /* ── Draw ─────────────────────────────────────────────────── */
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    drawOcean();
    drawParticles();
    drawLightRays();
    drawPaths();
    drawNodes();
    drawSub();
    ctx.restore();
    drawHUD();
  }

  function drawOcean() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0,    '#0a4a7c');
    g.addColorStop(0.18, '#082e5a');
    g.addColorStop(0.38, '#040e2e');
    g.addColorStop(0.60, '#020818');
    g.addColorStop(0.80, '#010510');
    g.addColorStop(1,    '#000005');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const bg = ctx.createLinearGradient(0, H - 90, 0, H);
    bg.addColorStop(0, 'rgba(18,7,2,0)');
    bg.addColorStop(1, 'rgba(18,7,2,0.85)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, H - 90, W, 90);
  }

  function drawParticles() {
    PARTICLES.forEach(p => {
      const a = 0.025 + Math.sin(p.phase + ts * 0.001) * 0.015;
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(p.phase + ts * p.wx) * 14, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(160,220,255,${Math.max(0, a)})`;
      ctx.fill();
    });
  }

  function drawLightRays() {
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const bx    = 240 + i * 440;
      const shift = Math.sin(ts * 0.0003 + i * 1.3) * 35;
      const a     = 0.016 + Math.sin(ts * 0.0004 + i * 1.1) * 0.007;
      const g = ctx.createLinearGradient(bx + shift, 0, bx + shift + 70, 300);
      g.addColorStop(0, `rgba(160,230,255,${a})`);
      g.addColorStop(1, `rgba(160,230,255,0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx + shift, 0);
      ctx.lineTo(bx + shift + 70, 0);
      ctx.lineTo(bx + shift + 145, 292);
      ctx.lineTo(bx + shift - 52, 292);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPaths() {
    const dashOff = (ts * 0.045) % 20;
    PATHS.forEach(p => {
      const fn = nodeById(p.from), tn = nodeById(p.to);
      const open = getNodeState(p.from) !== 'locked' && getNodeState(p.to) !== 'locked';

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fn.x, fn.y);
      p.wpts.forEach(w => ctx.lineTo(w.x, w.y));
      ctx.lineTo(tn.x, tn.y);

      if (open) {
        ctx.strokeStyle = 'rgba(0,200,255,0.09)';
        ctx.lineWidth   = 11;
        ctx.setLineDash([]);
        ctx.stroke();
      }

      ctx.strokeStyle    = open ? 'rgba(0,215,255,0.42)' : 'rgba(50,80,130,0.2)';
      ctx.lineWidth      = open ? 3.5 : 2;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -dashOff;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawNodes() {
    NODES.forEach(n => {
      const state  = getNodeState(n.id);
      const active = n.id === curNode;
      const locked = state === 'locked';
      const done   = state === 'completed';

      if (active && !moving) {
        const pulse = Math.sin(ts * 0.004) * 0.5 + 0.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(n.x, n.y, 30 + pulse * 8, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0,230,255,${0.10 + pulse * 0.20})`;
        ctx.lineWidth   = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      if (!locked) {
        ctx.shadowBlur  = active ? 30 : 10;
        ctx.shadowColor = done ? '#69ff47' : active ? '#00e5ff' : 'rgba(0,190,255,0.5)';
      }
      ctx.beginPath();
      ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
      ctx.fillStyle = locked ? 'rgba(18,32,55,0.88)'
                    : done   ? 'rgba(30,90,30,0.55)'
                    : active ? 'rgba(0,170,215,0.48)'
                    :          'rgba(0,58,118,0.48)';
      ctx.fill();
      ctx.strokeStyle = locked ? 'rgba(58,88,138,0.30)'
                      : done   ? '#69ff47'
                      : active ? '#00e5ff'
                      :          'rgba(0,175,255,0.62)';
      ctx.lineWidth   = locked ? 1.5 : 2.5;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.font          = '16px serif';
      ctx.textAlign     = 'center';
      ctx.textBaseline  = 'middle';
      ctx.globalAlpha   = locked ? 0.28 : 1;
      ctx.fillText(locked ? '🔒' : done ? '⭐' : n.emoji, n.x, n.y);
      ctx.restore();

      ctx.save();
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'top';
      ctx.shadowColor  = 'rgba(0,0,0,0.95)';
      ctx.shadowBlur   = 5;
      ctx.globalAlpha  = locked ? 0.38 : 1;
      ctx.font         = 'bold 12px Fredoka One, cursive';
      ctx.fillStyle    = locked ? 'rgba(100,130,182,0.6)' : '#e8f4ff';
      ctx.fillText(n.name, n.x, n.y + 28);
      ctx.font         = '10px Nunito, sans-serif';
      ctx.fillStyle    = locked ? 'rgba(68,98,148,0.42)' : 'rgba(100,215,255,0.80)';
      ctx.fillText(n.depth, n.x, n.y + 43);
      ctx.restore();
    });
  }

  function drawSub() {
    ctx.save();
    ctx.translate(sub.x, sub.y);
    ctx.rotate(sub.angle);

    ctx.shadowBlur  = 22;
    ctx.shadowColor = 'rgba(75,200,255,0.82)';

    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f5f2e8';
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.ellipse(2, 4, 18, 7, 0, 0, Math.PI);
    ctx.fillStyle = 'rgba(0,0,0,0.11)';
    ctx.fill();

    ctx.fillStyle = '#d5d1c2';
    ctx.fillRect(-5, -20, 10, 12);
    ctx.beginPath();
    ctx.arc(0, -20, 5, Math.PI, 0);
    ctx.fill();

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

  function drawHUD() {
    const cw = canvas.width, ch = canvas.height;

    /* Edge vignette */
    [[0, 80, 1, 0], [cw - 80, cw, 0, 1]].forEach(([x0, x1, s0, s1]) => {
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(s0, 'rgba(0,0,0,0)');
      g.addColorStop(s1, 'rgba(0,4,14,0.42)');
      ctx.fillStyle = g;
      ctx.fillRect(x0, 0, x1 - x0, ch);
    });

    /* Bottom hint bar */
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

    /* Title top-left */
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'top';
    ctx.shadowColor  = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur   = 6;
    ctx.fillStyle    = 'rgba(240,250,255,0.68)';
    ctx.font         = 'bold 16px Fredoka One, cursive';
    ctx.fillText('The Paper Submarine', 20, 16);
    ctx.font         = '11px Nunito, sans-serif';
    ctx.fillStyle    = 'rgba(135,200,232,0.52)';
    /* Hint changes based on mode */
    const subHint = isOverlay
      ? 'Navigate to a zone — press Space/Enter to dive there'
      : 'Choose a depth to explore';
    ctx.fillText(subHint, 20, 38);
    ctx.shadowBlur = 0;
  }

  /* ── Game loop ────────────────────────────────────────────── */
  function loop(t) {
    update(t);
    draw();
    raf = requestAnimationFrame(loop);
  }

  /* ── Public API ───────────────────────────────────────────── */
  return { init, show, hide };
})();
