/* ================================================================
   ENGINE.JS — Dialogue Engine, Demo System, Zone Transitions
================================================================ */

'use strict';

/* ── DOM REFS ─────────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const dom = {
  gameUI:        $('game-ui'),
  portrait:      $('dialogue-portrait'),
  speaker:       $('dialogue-speaker'),
  text:          $('dialogue-text'),
  choiceArea:    $('choice-area'),
  choiceQ:       $('choice-question'),
  choiceButtons: $('choice-buttons'),
  choiceFb:      $('choice-feedback'),
  continueHint:  $('dialogue-continue'),
  skipBtn:       $('skip-btn'),
  nextPanel:     $('next-zone-panel'),
  nextBtn:       $('next-zone-btn'),
  nextLabel:     $('next-zone-label'),
  hudDepth:      $('hud-depth'),
  hudZone:       $('hud-zone'),
  charLeft:      $('char-left'),
  charRight:     $('char-right'),
  charLeftArt:   $('char-left-art'),
  charRightArt:  $('char-right-art'),
  charLeftName:  $('char-left-name'),
  charRightName: $('char-right-name'),
  demoOverlay:   $('demo-overlay'),
  demoTitle:     $('demo-title'),
  demoBody:      $('demo-body'),
  demoClose:     $('demo-close'),
  creatureLog:   $('creature-log'),
};

/* ── DIALOGUE ENGINE ──────────────────────────────────────────── */
const Engine = (() => {
  let scene        = [];
  let lineIndex    = 0;
  let isTyping     = false;
  let typingTimer  = null;
  let waitingChoice= false;
  let onSceneDone  = null;
  const SPEED      = 28; // ms per character

  /* Characters currently on stage */
  let leftChar  = null;
  let rightChar = null;

  function start(sceneId, callback) {
    scene       = SCENES[sceneId] || [];
    lineIndex   = 0;
    waitingChoice = false;
    onSceneDone = callback || null;
    dom.nextPanel.classList.add('hidden');
    dom.continueHint.style.display = 'none';
    dom.choiceArea.classList.add('hidden');
    clearStage();
    showLine();
  }

  function showLine() {
    if (lineIndex >= scene.length) {
      sceneDone();
      return;
    }
    const line = scene[lineIndex];

    /* Handle demo trigger: pause dialogue, show demo, resume */
    if (line.demo) {
      showDemo(line.demo, () => {
        lineIndex++;
        showLine();
      });
      return;
    }

    /* Handle badge unlock */
    if (line.badge) unlockCreatureBadge(line.badge);

    const char = CHARACTERS[line.c] || CHARACTERS.narrator;
    const isNarrator = line.c === 'narrator';

    /* Update portrait */
    dom.portrait.textContent = char.emoji;
    dom.portrait.className = isNarrator ? 'narrator-style' : '';
    dom.portrait.style.borderColor = char.color;

    /* Update speaker name */
    dom.speaker.textContent = isNarrator ? '' : char.name;
    dom.speaker.style.color = char.color;

    /* Update stage */
    updateStage(line);

    /* Update dialogue text with typewriter */
    dom.continueHint.style.display = 'none';
    dom.choiceArea.classList.add('hidden');
    dom.choiceFb.classList.add('hidden');
    dom.text.className = isNarrator ? 'narrator-text' : '';

    typeText(line.t, () => {
      if (line.q) {
        showChoice(line.q);
      } else if (line.next) {
        /* Last line of scene with explicit next label */
        dom.nextLabel.textContent = line.next;
        dom.nextPanel.classList.remove('hidden');
        dom.continueHint.style.display = 'none';
      } else {
        dom.continueHint.style.display = 'block';
      }
    });
  }

  function typeText(html, onDone) {
    isTyping = true;
    dom.text.innerHTML = '';
    /* Strip HTML tags to get plain text for typewriter, then reveal HTML at end */
    const plain = html.replace(/<[^>]+>/g, '');
    let i = 0;
    const type = () => {
      if (i < plain.length) {
        /* Show plain text while typing + cursor */
        dom.text.innerHTML = escapeHTML(plain.substring(0, i + 1)) + '<span class="tw-cursor"></span>';
        i++;
        typingTimer = setTimeout(type, SPEED);
      } else {
        /* Reveal full HTML */
        dom.text.innerHTML = html;
        isTyping = false;
        if (onDone) onDone();
      }
    };
    type();
  }

  function skipTyping() {
    if (!isTyping) return false;
    clearTimeout(typingTimer);
    const line = scene[lineIndex];
    dom.text.innerHTML = line ? line.t : '';
    isTyping = false;
    if (line && line.q) {
      showChoice(line.q);
    } else if (line && line.next) {
      dom.nextLabel.textContent = line.next;
      dom.nextPanel.classList.remove('hidden');
    } else {
      dom.continueHint.style.display = 'block';
    }
    return true;
  }

  function advance() {
    if (waitingChoice) return;
    if (skipTyping()) return; /* First click: finish typing */
    lineIndex++;
    showLine();
  }

  function showChoice(quiz) {
    waitingChoice = true;
    dom.choiceArea.classList.remove('hidden');
    dom.continueHint.style.display = 'none';
    dom.choiceQ.textContent = quiz.q;
    dom.choiceButtons.innerHTML = '';
    dom.choiceFb.classList.add('hidden');

    quiz.opts.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = opt;
      btn.addEventListener('click', e => {
        e.stopPropagation();
        handleChoice(i, quiz);
      });
      dom.choiceButtons.appendChild(btn);
    });
  }

  function handleChoice(idx, quiz) {
    const correct = idx === quiz.ans;
    const btns = dom.choiceButtons.querySelectorAll('.choice-btn');
    btns.forEach(b => b.disabled = true);
    btns[idx].classList.add(correct ? 'correct' : 'wrong');
    if (!correct) btns[quiz.ans].classList.add('correct');

    dom.choiceFb.textContent = quiz.fb[idx] || '';
    dom.choiceFb.className = correct ? 'correct' : 'wrong';
    dom.choiceFb.classList.remove('hidden');

    setTimeout(() => {
      waitingChoice = false;
      dom.choiceArea.classList.add('hidden');
      lineIndex++;
      showLine();
    }, 2200);
  }

  function sceneDone() {
    if (onSceneDone) onSceneDone();
  }

  /* ── STAGE ────────────────────────────────────────────────── */
  function clearStage() {
    leftChar  = null;
    rightChar = null;
    [dom.charLeft, dom.charRight].forEach(el => {
      el.classList.remove('visible','speaking','inactive');
    });
    dom.charLeftArt.textContent  = '';
    dom.charRightArt.textContent = '';
    dom.charLeftName.textContent  = '';
    dom.charRightName.textContent = '';
  }

  function updateStage(line) {
    if (!line.side) return; /* narrator — no stage change */
    const char = CHARACTERS[line.c];
    if (!char) return;

    if (line.side === 'left') {
      /* Place/update left character */
      if (leftChar !== line.c) {
        leftChar = line.c;
        dom.charLeftArt.textContent = char.emoji;
        dom.charLeftArt.style.setProperty('--char-color', char.color);
        dom.charLeftName.textContent = char.name;
        /* Swap in real image if provided */
        loadCharImg('left', char);
        dom.charLeft.classList.add('visible');
      }
      setSpeaking('left');
    } else if (line.side === 'right') {
      /* Place/update right character */
      if (rightChar !== line.c) {
        rightChar = line.c;
        dom.charRightArt.textContent = char.emoji;
        dom.charRightArt.style.setProperty('--char-color', char.color);
        dom.charRightName.textContent = char.name;
        loadCharImg('right', char);
        dom.charRight.classList.add('visible');
      }
      setSpeaking('right');
    }
  }

  function setSpeaking(side) {
    if (side === 'left') {
      dom.charLeft.classList.add('speaking');
      dom.charLeft.classList.remove('inactive');
      if (rightChar) {
        dom.charRight.classList.add('inactive');
        dom.charRight.classList.remove('speaking');
      }
    } else {
      dom.charRight.classList.add('speaking');
      dom.charRight.classList.remove('inactive');
      if (leftChar) {
        dom.charLeft.classList.add('inactive');
        dom.charLeft.classList.remove('speaking');
      }
    }
  }

  function loadCharImg(side, char) {
    /* If the user has provided art, load the image */
    if (!char.img) return;
    const img = new Image();
    img.onload = () => {
      const artEl = side === 'left' ? dom.charLeftArt : dom.charRightArt;
      artEl.innerHTML = `<img class="char-img" src="${char.img}" alt="${char.name}">`;
    };
    img.src = char.img;
  }

  /* ── CREATURE BADGES ──────────────────────────────────────── */
  function unlockCreatureBadge(key) {
    const badge = dom.creatureLog.querySelector(`[data-c="${key}"]`);
    if (badge && !badge.classList.contains('discovered')) {
      badge.classList.add('discovered');
    }
  }

  /* ── INPUT ────────────────────────────────────────────────── */
  function attachInput() {
    dom.skipBtn.addEventListener('click', e => {
      e.stopPropagation();
      /* Skip straight to end of scene */
      lineIndex = scene.length - 1;
      showLine();
    });

    document.addEventListener('click', e => {
      if (
        dom.demoOverlay.contains(e.target) ||
        dom.nextPanel.contains(e.target) ||
        dom.skipBtn === e.target ||
        dom.choiceButtons.contains(e.target)
      ) return;
      advance();
    });

    document.addEventListener('keydown', e => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        advance();
      }
    });
  }

  return { start, attachInput };
})();

/* ── ZONE TRANSITIONS ─────────────────────────────────────────── */
const ZoneManager = (() => {
  let currentZoneIdx = 0;

  function goTo(zoneId) {
    const meta = ZONE_ORDER.find(z => z.id === zoneId);
    if (!meta) return;

    /* Fade backgrounds */
    document.querySelectorAll('.zone-bg').forEach(el => el.classList.remove('active'));
    const bgEl = $(meta.bg);
    if (bgEl) bgEl.classList.add('active');

    /* Update HUD */
    if (dom.hudDepth) {
      gsap.to({val: parseInt(dom.hudDepth.textContent) || 0}, {
        val: meta.depth,
        duration: 1.2,
        ease: 'power2.out',
        onUpdate: function() { dom.hudDepth.textContent = Math.round(this.targets()[0].val).toLocaleString(); }
      });
    }
    if (dom.hudZone) dom.hudZone.textContent = meta.name;

    /* Generate bioluminescent particles once */
    if (zoneId === 'bioluminescent') generateBiolumParticles();

    currentZoneIdx = ZONE_ORDER.findIndex(z => z.id === zoneId);
  }

  function nextZone() {
    const current = ZONE_ORDER[currentZoneIdx];
    if (!current || !current.next) {
      /* End of story — restart */
      setTimeout(() => location.reload(), 500);
      return;
    }
    const nextId = current.next;
    dom.nextPanel.classList.add('hidden');
    goTo(nextId);
    /* Small delay so background fades before dialogue starts */
    setTimeout(() => {
      Engine.start(nextId, () => {
        const nextMeta = ZONE_ORDER.find(z => z.id === nextId);
        if (nextMeta) {
          dom.nextLabel.textContent = nextMeta.nextLabel;
          dom.nextPanel.classList.remove('hidden');
        }
      });
    }, 400);
  }

  return { goTo, nextZone };
})();

/* ── DEMO SYSTEM ──────────────────────────────────────────────── */
function showDemo(demoId, onClose) {
  dom.demoOverlay.classList.remove('hidden');
  dom.demoTitle.innerHTML = getDemoTitle(demoId);
  dom.demoBody.innerHTML  = buildDemoHTML(demoId);
  dom.demoClose.onclick = () => {
    dom.demoOverlay.classList.add('hidden');
    if (onClose) onClose();
  };
  /* Init demo interactivity */
  setTimeout(() => initDemoLogic(demoId), 50);
}

function getDemoTitle(id) {
  const titles = {
    'gcd':             '⚓ Euclid\'s Algorithm vs. Consecutive Checker',
    'hanoi':           '🏛️ Tower of Hanoi',
    'max-element':     '🐢 Max Element Scan',
    'factorial':       '6️⃣ Factorial (Recursive)',
    'selection-sort':  '🦈 Selection Sort',
    'bubble-sort':     '🫧 Bubble Sort',
    'insertion-sort':  '🐟 Insertion Sort',
    'merge-sort':      '🐋 Mergesort',
    'quick-sort':      '🐳 Quicksort',
    'sequential-search':'🦑 Sequential Search',
    'string-match':    '📜 Brute-Force String Matching',
    'binary-search':   '📖 Binary Search',
    'dfs':             '🐙 Depth-First Search',
    'bfs':             '🦑 Breadth-First Search',
    'graph-basics':    '🕸️ Graph Representation',
  };
  return titles[id] || demoId;
}

function buildDemoHTML(id) {
  switch (id) {
    case 'gcd':             return buildGCDDemo();
    case 'hanoi':           return buildHanoiDemo();
    case 'max-element':     return buildMaxElemDemo();
    case 'factorial':       return buildFactorialDemo();
    case 'selection-sort':  return buildSortDemo('sel');
    case 'bubble-sort':     return buildSortDemo('bub');
    case 'insertion-sort':  return buildSortDemo('ins');
    case 'merge-sort':      return buildSortDemo('mrg');
    case 'quick-sort':      return buildSortDemo('qck');
    case 'sequential-search': return buildSearchDemo('seq');
    case 'binary-search':   return buildSearchDemo('bin');
    case 'string-match':    return buildStringDemo();
    case 'dfs':             return buildGraphDemo('dfs');
    case 'bfs':             return buildGraphDemo('bfs');
    case 'graph-basics':    return buildGraphBasicsDemo();
    default:                return '<p style="color:rgba(255,255,255,.4)">Demo coming soon.</p>';
  }
}

/* ── DEMO BUILDERS ────────────────────────────────────────────── */

/* GCD — side-by-side comparison */
function buildGCDDemo() {
  return `
  <p style="color:rgba(255,255,255,.6);font-size:.9rem;margin-bottom:16px;">
    Enter two numbers and compare both methods step by step.
  </p>
  <div class="gcd-inputs">
    <div class="gcd-inp-group"><label>Number A</label><input type="number" id="g-a" value="24" min="1" max="999"></div>
    <div style="font-size:1.5rem;color:rgba(255,255,255,.3);align-self:flex-end;padding-bottom:8px;">,</div>
    <div class="gcd-inp-group"><label>Number B</label><input type="number" id="g-b" value="18" min="1" max="999"></div>
  </div>
  <div class="demo-controls">
    <button class="demo-ctrl primary" onclick="runGCD(false)">▶ Euclid (Algorithm 1)</button>
    <button class="demo-ctrl" onclick="runGCD(true)">▶ Consecutive (Algorithm 2)</button>
    <button class="demo-ctrl" onclick="document.getElementById('gcd-log').innerHTML=''">↺ Clear</button>
  </div>
  <div class="demo-log" id="gcd-log"></div>`;
}

window.runGCD = function(consecutive) {
  const a = parseInt(document.getElementById('g-a').value) || 24;
  const b = parseInt(document.getElementById('g-b').value) || 18;
  const log = document.getElementById('gcd-log');
  log.innerHTML = '';
  const add = (txt, res) => {
    const d = document.createElement('div');
    d.className = 'demo-log-line' + (res ? ' result' : '');
    d.textContent = txt; log.appendChild(d); log.scrollTop = log.scrollHeight;
  };
  if (consecutive) {
    add(`Consecutive Checker: GCD(${a}, ${b})`);
    let steps = 0;
    for (let t = Math.min(a,b); t >= 1; t--) {
      steps++;
      if (a % t === 0 && b % t === 0) { add(`✓ ${t} divides both! Steps taken: ${steps}`, true); break; }
      else add(`✗ ${t} — skip`);
    }
  } else {
    add(`Euclid's Algorithm: GCD(${a}, ${b})`);
    let m = a, n = b, steps = 0;
    while (n !== 0) { const r = m % n; add(`GCD(${m}, ${n}) → remainder = ${r}`); m = n; n = r; steps++; }
    add(`✓ GCD = ${m}  Steps taken: ${steps}`, true);
  }
};

/* Hanoi */
function buildHanoiDemo() {
  return `
  <div class="hanoi-range">
    <label>Disks:</label>
    <input type="range" id="hn" min="1" max="6" value="3" oninput="updateHanoiN(this.value)">
    <strong id="hn-val" style="color:#00e5ff;font-family:'Courier New',monospace">3</strong>
    <span style="margin-left:auto;font-family:'Courier New',monospace;font-size:.85rem;color:#69ff47" id="hn-moves">Moves needed: 7</span>
  </div>
  <div class="hanoi-pegs" id="h-pegs">
    <div class="hanoi-peg"><div class="hanoi-peg-lbl">A (Source)</div><div class="hanoi-disks" id="h-a"></div><div class="hanoi-rod"></div></div>
    <div class="hanoi-peg"><div class="hanoi-peg-lbl">B (Aux)</div><div class="hanoi-disks" id="h-b"></div><div class="hanoi-rod"></div></div>
    <div class="hanoi-peg"><div class="hanoi-peg-lbl">C (Dest)</div><div class="hanoi-disks" id="h-c"></div><div class="hanoi-rod"></div></div>
  </div>
  <div class="demo-controls">
    <button class="demo-ctrl primary" onclick="solveHanoi()">▶ Solve</button>
    <button class="demo-ctrl" onclick="resetHanoi()">↺ Reset</button>
    <span class="demo-status" id="h-status">Ready.</span>
  </div>
  <div class="demo-log" id="h-log"></div>`;
}

let hState = {a:[],b:[],c:[]}, hMoves=[], hRunning=false;
window.updateHanoiN = function(n) {
  document.getElementById('hn-val').textContent = n;
  document.getElementById('hn-moves').textContent = `Moves needed: ${Math.pow(2,parseInt(n))-1}`;
  resetHanoi();
};
window.resetHanoi = function() {
  hRunning = false;
  const n = parseInt(document.getElementById('hn').value)||3;
  hState = {a:[],b:[],c:[]};
  for (let i=n; i>=1; i--) hState.a.push(i);
  document.getElementById('h-log').innerHTML = '';
  document.getElementById('h-status').textContent = 'Ready.';
  renderHanoi(n);
};
function renderHanoi(n) {
  const colors = ['#ea80fc','#00e5ff','#69ff47','#f4a832','#e85d04','#ff6b9d'];
  ['a','b','c'].forEach(p => {
    const el = document.getElementById(`h-${p}`); if (!el) return;
    el.innerHTML = '';
    hState[p].forEach(disk => {
      const d = document.createElement('div');
      d.className = 'hanoi-disk';
      d.style.width = `${(disk/n)*90+16}px`;
      d.style.background = colors[(disk-1)%colors.length];
      d.textContent = disk;
      el.prepend(d);
    });
  });
}
window.solveHanoi = function() {
  if (hRunning) return;
  resetHanoi();
  const n = parseInt(document.getElementById('hn').value)||3;
  hMoves = [];
  function gen(k,f,t,x) { if(!k) return; gen(k-1,f,x,t); hMoves.push({d:k,f,t}); gen(k-1,x,t,f); }
  gen(n,'a','c','b');
  hRunning = true;
  const log = document.getElementById('h-log'), st = document.getElementById('h-status');
  let i = 0;
  function next() {
    if (!hRunning || i >= hMoves.length) { if(hRunning) { st.textContent=`Done! ${hMoves.length} moves = 2^${n}−1 ✓`; hRunning=false; } return; }
    const {d,f,t} = hMoves[i];
    hState[t].push(hState[f].pop());
    renderHanoi(n);
    st.textContent = `Move disk ${d}: ${f.toUpperCase()} → ${t.toUpperCase()}`;
    const ln = document.createElement('div'); ln.className='demo-log-line';
    ln.textContent=`${i+1}. Disk ${d}: ${f.toUpperCase()} → ${t.toUpperCase()}`;
    log.appendChild(ln); log.scrollTop=log.scrollHeight;
    i++; setTimeout(next, 550);
  }
  next();
};

/* Max Element */
function buildMaxElemDemo() {
  const vals = randArr(8,1,99);
  return `
  <p style="color:rgba(255,255,255,.6);font-size:.85rem;margin-bottom:12px">
    Watch the scan: the current element is orange, the running maximum turns green.
  </p>
  <div class="demo-array" id="me-arr">
    ${vals.map((v,i)=>`<div class="demo-bar" id="me-${i}"><div class="demo-bar-fill" style="height:${v*2}px"></div><div class="demo-bar-label">${v}</div></div>`).join('')}
  </div>
  <div class="demo-controls">
    <button class="demo-ctrl primary" onclick="runMaxElem(${JSON.stringify(vals)})">▶ Run</button>
    <button class="demo-ctrl" onclick="resetMaxElem(${JSON.stringify(vals)})">↺ Reset</button>
    <span class="demo-status" id="me-status">n−1 = ${vals.length-1} comparisons.</span>
  </div>`;
}
window.runMaxElem = function(vals) {
  let mx = vals[0], step = 0;
  const st = document.getElementById('me-status');
  function next() {
    if (step >= vals.length) {
      document.querySelectorAll('[id^="me-"]').forEach(b=>b.classList.remove('comparing'));
      document.getElementById(`me-${vals.indexOf(mx)}`).classList.add('sorted');
      st.textContent = `Max = ${mx}. Checked all ${vals.length} values in ${vals.length-1} comparisons.`;
      return;
    }
    document.querySelectorAll('[id^="me-"]').forEach(b=>b.classList.remove('comparing','sorted'));
    document.getElementById(`me-${step}`)?.classList.add('comparing');
    if (vals[step] > mx) { mx = vals[step]; st.textContent = `Updated maxval → ${mx}`; }
    else st.textContent = `${vals[step]} ≤ maxval (${mx}) — no update`;
    step++; setTimeout(next, 480);
  }
  next();
};
window.resetMaxElem = function(vals) {
  document.querySelectorAll('[id^="me-"]').forEach(b=>b.classList.remove('comparing','sorted'));
  document.getElementById('me-status').textContent = `n−1 = ${vals.length-1} comparisons.`;
};

/* Factorial */
function buildFactorialDemo() {
  return `
  <div class="demo-controls">
    <div class="gcd-inp-group"><label>Compute n!</label>
      <input type="number" id="fn" value="6" min="0" max="12" style="width:70px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);border-radius:8px;padding:8px;color:#fff;font-family:'Courier New',monospace;font-size:1.1rem;text-align:center;"></div>
    <button class="demo-ctrl primary" onclick="runFactorial()">▶ Compute</button>
  </div>
  <div class="demo-log" id="fact-log"></div>`;
}
window.runFactorial = function() {
  const n = parseInt(document.getElementById('fn').value)||6;
  const log = document.getElementById('fact-log'); log.innerHTML='';
  const steps=[];
  function f(k) { if(k===0){steps.push('0! = 1  (base case)'); return 1;} const s=f(k-1),r=k*s; steps.push(`${k}! = ${k} × ${k-1}! = ${k} × ${s} = ${r}`); return r; }
  f(n);
  steps.forEach((s,i)=>setTimeout(()=>{
    const d=document.createElement('div'); d.className='demo-log-line'+(i===steps.length-1?' result':'');
    d.textContent=s; log.appendChild(d); log.scrollTop=log.scrollHeight;
  },i*280));
};

/* Sorting demos */
function buildSortDemo(type) {
  const vals = randArr(8,1,9);
  return `
  <div class="demo-array" id="${type}-arr">
    ${vals.map((v,i)=>`<div class="demo-bar" id="${type}-b-${i}" data-v="${v}"><div class="demo-bar-fill" style="height:${v*22}px"></div><div class="demo-bar-label">${v}</div></div>`).join('')}
  </div>
  <div class="demo-controls">
    <button class="demo-ctrl primary" onclick="runSort('${type}',${JSON.stringify(vals)})">▶ Sort</button>
    <button class="demo-ctrl" onclick="resetSort('${type}',${JSON.stringify(vals)})">↺ Reset</button>
    <span class="demo-status" id="${type}-st">Press Sort.</span>
  </div>
  <div class="demo-log" id="${type}-log"></div>`;
}

let sortTimer = null;
window.runSort = function(type, origVals) {
  if(sortTimer) clearTimeout(sortTimer);
  resetSort(type, origVals);
  const arr = [...origVals];
  const steps = [];
  const log = document.getElementById(`${type}-log`);
  const st  = document.getElementById(`${type}-st`);
  log.innerHTML='';

  const upd = (arr,cmp=[],srt=[],msg)=>{
    steps.push({arr:[...arr],cmp,srt,msg});
  };

  if (type==='sel') {
    for(let i=0;i<arr.length-1;i++){
      let mi=i;
      for(let j=i+1;j<arr.length;j++){upd(arr,[mi,j],rng(0,i));if(arr[j]<arr[mi])mi=j;}
      if(mi!==i){[arr[i],arr[mi]]=[arr[mi],arr[i]]; upd(arr,[],rng(0,i+1),`Swap pos ${i}↔${mi}`);}
      else upd(arr,[],rng(0,i+1),`No swap at pos ${i}`);
    }
    steps.push({arr:[...arr],cmp:[],srt:rng(0,arr.length),msg:'Done!'});
  } else if (type==='bub') {
    let swapped=true,end=arr.length;
    while(swapped){swapped=false;for(let i=0;i<end-1;i++){upd(arr,[i,i+1],rng(end,arr.length));if(arr[i]>arr[i+1]){[arr[i],arr[i+1]]=[arr[i+1],arr[i]];swapped=true;upd(arr,[i,i+1],rng(end,arr.length),`Swap ${arr[i+1]}↔${arr[i]}`);}};end--;}
    steps.push({arr:[...arr],cmp:[],srt:rng(0,arr.length),msg:'Done!'});
  } else if (type==='ins') {
    for(let i=1;i<arr.length;i++){const k=arr[i];let j=i-1;upd(arr,[i],rng(0,i),`Inserting ${k}`);while(j>=0&&arr[j]>k){arr[j+1]=arr[j];upd(arr,[j,j+1],rng(0,i));j--;}arr[j+1]=k;upd(arr,[],rng(0,i+1),`${k} placed`);}
    steps.push({arr:[...arr],cmp:[],srt:rng(0,arr.length),msg:'Done!'});
  } else if (type==='mrg') {
    function ms(a,l,r){if(r-l<=1)return;const m=Math.floor((l+r)/2);ms(a,l,m);ms(a,m,r);const tmp=[];let i=l,j=m;while(i<m&&j<r){upd(arr,[i,j],[],`Compare ${a[i]} vs ${a[j]}`);tmp.push(a[i]<=a[j]?a[i++]:a[j++]);}while(i<m)tmp.push(a[i++]);while(j<r)tmp.push(a[j++]);for(let k=0;k<tmp.length;k++){a[l+k]=tmp[k];arr[l+k]=tmp[k];}upd(arr,[],rng(l,r),`Merged [${l}..${r-1}]`);}
    ms(arr,0,arr.length);
    steps.push({arr:[...arr],cmp:[],srt:rng(0,arr.length),msg:'Done!'});
  } else if (type==='qck') {
    function qs(a,lo,hi){if(lo>=hi)return;const pv=a[hi];let i=lo-1;upd(arr,[hi],[],`Pivot=${pv}`);for(let j=lo;j<hi;j++){upd(arr,[j,hi],[]);if(a[j]<=pv){i++;[a[i],a[j]]=[a[j],a[i]];for(let k=0;k<a.length;k++)arr[k]=a[k];if(i!==j)upd(arr,[i,j],[],`Swap`);}}[a[i+1],a[hi]]=[a[hi],a[i+1]];for(let k=0;k<a.length;k++)arr[k]=a[k];upd(arr,[],[i+1],`Pivot ${pv} at pos ${i+1}`);qs(a,lo,i);qs(a,i+2,hi);}
    qs(arr,0,arr.length-1);
    steps.push({arr:[...arr],cmp:[],srt:rng(0,arr.length),msg:'Done!'});
  }

  let si=0;
  function play(){
    if(si>=steps.length)return;
    const s=steps[si];
    s.arr.forEach((v,i)=>{
      const bar=document.getElementById(`${type}-b-${i}`);if(!bar)return;
      bar.querySelector('.demo-bar-fill').style.height=`${v*22}px`;
      bar.querySelector('.demo-bar-label').textContent=v;
      bar.className='demo-bar';
      if(s.cmp.includes(i))bar.classList.add('comparing');
      if(s.srt.includes(i))bar.classList.add('sorted');
    });
    if(s.msg){st.textContent=s.msg;const ln=document.createElement('div');ln.className='demo-log-line';ln.textContent=s.msg;log.appendChild(ln);log.scrollTop=log.scrollHeight;}
    si++;sortTimer=setTimeout(play,300);
  }
  play();
};
window.resetSort = function(type,vals){
  if(sortTimer)clearTimeout(sortTimer);
  vals.forEach((v,i)=>{const b=document.getElementById(`${type}-b-${i}`);if(!b)return;b.querySelector('.demo-bar-fill').style.height=`${v*22}px`;b.querySelector('.demo-bar-label').textContent=v;b.className='demo-bar';});
  const st=document.getElementById(`${type}-st`);if(st)st.textContent='Press Sort.';
  const lg=document.getElementById(`${type}-log`);if(lg)lg.innerHTML='';
};

/* Search demos */
function buildSearchDemo(type) {
  const sorted=[4,9,15,22,31,40,53,67,78,91];
  const unsorted=[42,17,73,5,88,31,60,24,95,11];
  const vals = type==='bin' ? sorted : unsorted;
  const defTarget = vals[Math.floor(Math.random()*vals.length)];
  return `
  <div class="search-inp">
    <input type="number" id="${type}-tgt" value="${defTarget}" placeholder="Search for...">
    <button class="demo-ctrl primary" onclick="runSearch('${type}',${JSON.stringify(vals)})">▶ Search</button>
    <button class="demo-ctrl" onclick="resetSearch('${type}',${vals.length})">↺ Reset</button>
  </div>
  ${type==='bin'?`<div style="font-size:.75rem;color:rgba(0,229,255,.6);font-family:'Courier New',monospace;margin-bottom:8px;" id="bin-range">Array is sorted. Range: [0, ${vals.length-1}]</div>`:''}
  <div class="search-cells" id="${type}-cells">
    ${vals.map((v,i)=>`<div class="s-cell" id="${type}-c-${i}">${v}</div>`).join('')}
  </div>
  <div class="demo-status" id="${type}-st">Enter a number and press Search.</div>`;
}

window.runSearch = function(type,vals) {
  const tgt=parseInt(document.getElementById(`${type}-tgt`).value);
  const st=document.getElementById(`${type}-st`);
  if(isNaN(tgt)){st.textContent='Enter a valid number.';return;}
  resetSearch(type,vals.length);
  const steps=[];
  if(type==='seq'){
    for(let i=0;i<vals.length;i++){
      steps.push({cur:i,msg:`Checking [${i}] = ${vals[i]}`});
      if(vals[i]===tgt){steps.push({found:i,msg:`Found ${tgt} at index ${i}!`});break;}
    }
    if(steps[steps.length-1].found===undefined)steps.push({none:true,msg:`${tgt} not in array.`});
  } else {
    let lo=0,hi=vals.length-1,found=-1;
    while(lo<=hi){const mid=Math.floor((lo+hi)/2);steps.push({cur:mid,lo,hi,msg:`mid=${mid}, val=${vals[mid]}`});
      if(vals[mid]===tgt){found=mid;steps.push({found:mid,lo,hi,msg:`Found ${tgt} at index ${mid}!`});break;}
      else if(vals[mid]<tgt)lo=mid+1;else hi=mid-1;}
    if(found<0)steps.push({none:true,msg:`${tgt} not found.`});
  }
  let i=0;
  function play(){
    if(i>=steps.length)return;
    const s=steps[i];
    for(let j=0;j<vals.length;j++){
      const c=document.getElementById(`${type}-c-${j}`);if(!c)continue;
      c.className='s-cell';
      if(type==='bin'&&s.lo!==undefined){if(j<s.lo||j>s.hi)c.classList.add('elim');else c.classList.add('inrange');}
    }
    if(s.cur!==undefined)document.getElementById(`${type}-c-${s.cur}`)?.classList.add('current');
    if(s.found!==undefined){document.querySelectorAll(`[id^="${type}-c-"]`).forEach(c=>c.classList.remove('current','elim','inrange'));document.getElementById(`${type}-c-${s.found}`)?.classList.add('found');}
    if(s.none)document.querySelectorAll(`[id^="${type}-c-"]`).forEach(c=>c.classList.add('elim'));
    st.textContent=s.msg;
    if(type==='bin'){const rEl=document.getElementById('bin-range');if(rEl&&s.lo!==undefined)rEl.textContent=`Range: [${s.lo}, ${s.hi}]`;}
    i++;setTimeout(play,500);
  }
  play();
};
window.resetSearch=function(type,len){
  for(let i=0;i<len;i++)document.getElementById(`${type}-c-${i}`)?.setAttribute('class','s-cell');
  const st=document.getElementById(`${type}-st`);if(st)st.textContent='Enter a number and press Search.';
};

/* String matching */
function buildStringDemo(){
  return `
  <div class="str-inp">
    <div class="gcd-inp-group"><label>Text</label><input type="text" id="str-txt" value="AABRACADABRAA" maxlength="30" style="width:200px"></div>
    <div class="gcd-inp-group"><label>Pattern</label><input type="text" id="str-pat" value="ABRA" maxlength="10" style="width:100px"></div>
    <button class="demo-ctrl primary" style="align-self:flex-end" onclick="runStringMatch()">▶ Match</button>
  </div>
  <div class="str-chars" id="str-chars"></div>
  <div class="demo-status" id="str-st">Press Match to start.</div>
  <div class="demo-log" id="str-log"></div>`;
}
window.runStringMatch=function(){
  const text=(document.getElementById('str-txt').value||'AABRACADABRAA').toUpperCase();
  const pat=(document.getElementById('str-pat').value||'ABRA').toUpperCase();
  const chars=document.getElementById('str-chars'),st=document.getElementById('str-st'),log=document.getElementById('str-log');
  log.innerHTML='';
  chars.innerHTML=text.split('').map((c,i)=>`<div class="str-char" id="sc-${i}">${c}</div>`).join('');
  const steps=[]; let matchPos=-1;
  for(let i=0;i<=text.length-pat.length;i++){
    let j;
    for(j=0;j<pat.length;j++){steps.push({pos:i,ci:i+j,msg:`pos ${i}: text[${i+j}]='${text[i+j]}' vs pat[${j}]='${pat[j]}'`});if(text[i+j]!==pat[j])break;}
    if(j===pat.length){matchPos=i;steps.push({match:i,len:pat.length,msg:`✓ Match found at index ${i}!`});break;}
    else steps.push({fail:i,msg:`✗ Mismatch — slide right`});
  }
  if(matchPos<0)steps.push({none:true,msg:'Pattern not found.'});
  let si=0;
  function play(){
    if(si>=steps.length)return;
    const s=steps[si];
    document.querySelectorAll('[id^="sc-"]').forEach(c=>c.className='str-char');
    if(s.ci!==undefined)document.getElementById(`sc-${s.ci}`)?.classList.add('hl');
    if(s.match!==undefined)for(let k=s.match;k<s.match+s.len;k++)document.getElementById(`sc-${k}`)?.classList.add('match');
    st.textContent=s.msg;
    const ln=document.createElement('div');ln.className='demo-log-line'+(s.match!==undefined?' result':'');ln.textContent=s.msg;log.appendChild(ln);log.scrollTop=log.scrollHeight;
    si++;setTimeout(play,350);
  }
  play();
};

/* Graph demos */
const G_NODES=[{id:0,x:180,y:20,l:'A'},{id:1,x:70,y:80,l:'B'},{id:2,x:290,y:80,l:'C'},{id:3,x:20,y:160,l:'D'},{id:4,x:130,y:160,l:'E'},{id:5,x:250,y:160,l:'F'},{id:6,x:340,y:160,l:'G'}];
const G_EDGES=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]];

function buildGraphDemo(type){
  return `
  <div class="graph-svg-wrap"><svg id="${type}-svg" viewBox="0 0 370 190"></svg></div>
  <p style="font-size:.82rem;color:rgba(255,255,255,.5);margin-bottom:12px">
    ${type==='dfs'?'DFS: goes as deep as possible before backtracking.':'BFS: explores level by level, guaranteeing shortest path.'}
  </p>
  <div class="demo-controls">
    <button class="demo-ctrl primary" onclick="runGraph('${type}')">▶ ${type.toUpperCase()}</button>
    <button class="demo-ctrl" onclick="drawGraph('${type}')">↺ Reset</button>
    <span class="demo-status" id="${type}-g-st">Press ${type.toUpperCase()} to begin.</span>
  </div>
  <div class="demo-log" id="${type}-g-log"></div>`;
}

window.drawGraph=function(type){
  const svg=document.getElementById(`${type}-svg`);if(!svg)return;svg.innerHTML='';
  const defs=document.createElementNS('http://www.w3.org/2000/svg','defs');
  const filter=document.createElementNS('http://www.w3.org/2000/svg','filter');filter.id='glow';
  const blur=document.createElementNS('http://www.w3.org/2000/svg','feGaussianBlur');blur.setAttribute('stdDeviation','3');blur.setAttribute('result','blur');
  filter.appendChild(blur);defs.appendChild(filter);svg.appendChild(defs);
  G_EDGES.forEach(([a,b])=>{const l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('x1',G_NODES[a].x);l.setAttribute('y1',G_NODES[a].y);l.setAttribute('x2',G_NODES[b].x);l.setAttribute('y2',G_NODES[b].y);l.setAttribute('stroke','rgba(255,255,255,.2)');l.setAttribute('stroke-width','2');svg.appendChild(l);});
  G_NODES.forEach(n=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',n.x);c.setAttribute('cy',n.y);c.setAttribute('r','16');c.setAttribute('fill','rgba(255,255,255,.08)');c.setAttribute('stroke','rgba(255,255,255,.3)');c.setAttribute('stroke-width','2');c.id=`${type}-n-${n.id}`;const t=document.createElementNS('http://www.w3.org/2000/svg','text');t.setAttribute('x',n.x);t.setAttribute('y',n.y+5);t.setAttribute('text-anchor','middle');t.setAttribute('fill','#fff');t.setAttribute('font-size','13');t.setAttribute('font-family','Fredoka One,sans-serif');t.textContent=n.l;g.appendChild(c);g.appendChild(t);svg.appendChild(g);});
};

window.runGraph=function(type){
  drawGraph(type);
  const log=document.getElementById(`${type}-g-log`),st=document.getElementById(`${type}-g-st`);
  if(log)log.innerHTML='';
  const adj=Array.from({length:G_NODES.length},()=>[]);
  G_EDGES.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});
  const visited=[],steps=[];
  if(type==='dfs'){function dfs(v){visited.push(v);steps.push({n:v,msg:`Visit ${G_NODES[v].l}`});for(const u of adj[v])if(!visited.includes(u))dfs(u);}dfs(0);}
  else{const q=[0];visited.push(0);while(q.length){const v=q.shift();steps.push({n:v,msg:`Visit ${G_NODES[v].l}`});for(const u of adj[v])if(!visited.includes(u)){visited.push(u);q.push(u);}}}
  let i=0;
  function play(){
    if(i>=steps.length){if(st)st.textContent='All nodes visited!';return;}
    const s=steps[i];
    const nc=document.getElementById(`${type}-n-${s.n}`);
    if(nc){nc.setAttribute('fill',type==='dfs'?'#00e5ff':'#69ff47');nc.setAttribute('filter','url(#glow)');}
    if(st)st.textContent=s.msg;
    if(log){const ln=document.createElement('div');ln.className='demo-log-line';ln.textContent=`Step ${i+1}: ${s.msg}`;log.appendChild(ln);log.scrollTop=log.scrollHeight;}
    i++;setTimeout(play,700);
  }
  play();
};

/* Graph basics explanation */
function buildGraphBasicsDemo(){
  return `
  <p style="font-size:.9rem;color:rgba(255,255,255,.7);line-height:1.65;margin-bottom:16px">
    A <strong>graph</strong> is a set of <span style="color:#00e5ff">nodes (vertices)</span> connected by <span style="color:#f4a832">edges</span>. Think of it as a map of chambers and tunnels.
  </p>
  <div style="display:flex;gap:20px;flex-wrap:wrap;margin-bottom:16px">
    <div style="flex:1;min-width:200px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:16px">
      <div style="font-family:'Fredoka One',cursive;color:#00e5ff;margin-bottom:8px">Adjacency Matrix</div>
      <table class="cplx-table">
        <tr><th></th><th>A</th><th>B</th><th>C</th></tr>
        <tr><td>A</td><td>0</td><td>1</td><td>1</td></tr>
        <tr><td>B</td><td>1</td><td>0</td><td>0</td></tr>
        <tr><td>C</td><td>1</td><td>0</td><td>0</td></tr>
      </table>
      <p style="font-size:.75rem;color:rgba(255,255,255,.4);margin-top:8px">O(V²) space. Fast single-edge lookup.</p>
    </div>
    <div style="flex:1;min-width:200px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:16px">
      <div style="font-family:'Fredoka One',cursive;color:#69ff47;margin-bottom:8px">Adjacency List</div>
      <div style="font-family:'Courier New',monospace;font-size:.85rem;color:rgba(255,255,255,.7);line-height:2">
        A → [B, C]<br>B → [A]<br>C → [A]
      </div>
      <p style="font-size:.75rem;color:rgba(255,255,255,.4);margin-top:8px">O(V+E) space. Efficient for sparse graphs.</p>
    </div>
  </div>
  <p style="font-size:.82rem;color:rgba(255,255,255,.5)">Use adjacency matrix for <strong>dense graphs</strong> (many edges). Use adjacency list for <strong>sparse graphs</strong> (few edges — like most real cave systems).</p>`;
}

/* Bioluminescent particles */
function generateBiolumParticles() {
  const container = document.getElementById('biolume-particles');
  if (!container || container.children.length > 0) return;
  const colors = ['#00e5ff','#69ff47','#ea80fc','#f4a832','#ff6b9d'];
  for (let i = 0; i < 60; i++) {
    const dot = document.createElement('div');
    dot.className = 'biolume-dot';
    const size = Math.random() * 4 + 2;
    const color = colors[Math.floor(Math.random() * colors.length)];
    dot.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;width:${size}px;height:${size}px;background:${color};box-shadow:0 0 ${size*3}px ${color};--dur:${2+Math.random()*3}s;--del:${Math.random()*3}s;`;
    container.appendChild(dot);
  }
}

/* ── HELPERS ──────────────────────────────────────────────────── */
function randArr(len, min, max) {
  const a = [];
  while (a.length < len) { const v = Math.floor(Math.random()*(max-min+1))+min; if (!a.includes(v)) a.push(v); }
  return a;
}
function rng(s,e){ return Array.from({length:e-s},(_,i)=>s+i); }
function escapeHTML(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
