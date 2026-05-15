/* ================================================================
   DEMOS.TS — Interactive algorithm demonstrations
================================================================ */

import type { DemosAPI } from './types';

/* ── Public API ─────────────────────────────────────────────── */
export function showDemo(id: string, onClose?: () => void): void {
  const overlay = document.getElementById('demo-overlay');
  const titleBar = document.getElementById('demo-title-bar');
  const content  = document.getElementById('demo-content');
  const closeBtn = document.getElementById('demo-close');
  if (!overlay || !titleBar || !content || !closeBtn) return;

  titleBar.textContent = DEMO_TITLES[id] || id;
  content.innerHTML    = buildDemoHTML(id);
  overlay.classList.remove('hidden');

  closeBtn.onclick = () => {
    overlay.classList.add('hidden');
    if (onClose) onClose();
  };

  setTimeout(() => initDemo(id), 60);
}

/* ── Titles ─────────────────────────────────────────────────── */
const DEMO_TITLES: Record<string, string> = {
  'gcd':              "⚓ GCD: Euclid's vs Consecutive Checker",
  'hanoi':            '🏛️ Tower of Hanoi',
  'max-element':      '🐢 Max Element Scan',
  'factorial':        '6️⃣ Factorial (Recursive)',
  'selection-sort':   '🦈 Selection Sort',
  'bubble-sort':      '🫧 Bubble Sort',
  'insertion-sort':   '🐟 Insertion Sort',
  'merge-sort':       '🐋 Mergesort',
  'quick-sort':       '🐳 Quicksort',
  'sequential-search':'🦑 Sequential Search',
  'binary-search':    '📖 Binary Search',
  'string-match':     '📜 Brute-Force String Matching',
  'dfs':              '🐙 Depth-First Search',
  'bfs':              '🦑 Breadth-First Search',
  'graph-basics':     '🕸️ Graph Representation',
  'topo-sort':        '🔗 Topological Sort',
  'interpolation':    '📐 Interpolation Search',
};

/* ── HTML Builders ──────────────────────────────────────────── */
function buildDemoHTML(id: string): string {
  switch (id) {
    case 'gcd':               return buildGCD();
    case 'hanoi':             return buildHanoi();
    case 'max-element':       return buildMaxElem();
    case 'factorial':         return buildFactorial();
    case 'selection-sort':    return buildSort('sel', 'Selection Sort');
    case 'bubble-sort':       return buildSort('bub', 'Bubble Sort');
    case 'insertion-sort':    return buildSort('ins', 'Insertion Sort');
    case 'merge-sort':        return buildSort('mrg', 'Mergesort');
    case 'quick-sort':        return buildSort('qck', 'Quicksort');
    case 'sequential-search': return buildSearch('seq');
    case 'binary-search':     return buildSearch('bin');
    case 'string-match':      return buildStringMatch();
    case 'dfs':               return buildGraph('dfs');
    case 'bfs':               return buildGraph('bfs');
    case 'graph-basics':      return buildGraphBasics();
    case 'topo-sort':         return buildTopoSort();
    case 'interpolation':     return buildInterpolation();
    default: return '<p class="demo-intro">Demo coming soon!</p>';
  }
}

function initDemo(id: string): void {
  switch (id) {
    case 'hanoi':     window.Demos.resetHanoi();      break;
    case 'dfs':       window.Demos.drawGraph('dfs');  break;
    case 'bfs':       window.Demos.drawGraph('bfs');  break;
    case 'topo-sort': window.Demos.drawTopoGraph();   break;
  }
}

/* ================================================================
   DEMO: GCD
================================================================ */
function buildGCD(): string {
  return `
<p class="demo-intro">Enter two numbers and compare both GCD methods step by step.</p>
<div style="display:flex;gap:16px;align-items:flex-end;flex-wrap:wrap;margin-bottom:14px;">
  <div>
    <label style="display:block;font-size:.75rem;color:rgba(255,255,255,.5);margin-bottom:4px;">Number A</label>
    <input id="g-a" type="number" value="24" min="1" max="9999"
      style="width:80px;padding:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);
             border-radius:8px;color:#fff;font-size:1rem;text-align:center;">
  </div>
  <div style="font-size:1.4rem;color:rgba(255,255,255,.3);padding-bottom:6px;">,</div>
  <div>
    <label style="display:block;font-size:.75rem;color:rgba(255,255,255,.5);margin-bottom:4px;">Number B</label>
    <input id="g-b" type="number" value="18" min="1" max="9999"
      style="width:80px;padding:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);
             border-radius:8px;color:#fff;font-size:1rem;text-align:center;">
  </div>
</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runGCD(false)">▶ Euclid (Algo 1)</button>
  <button class="demo-btn"         onclick="Demos.runGCD(true)">▶ Consecutive (Algo 2)</button>
  <button class="demo-btn"         onclick="document.getElementById('gcd-log').innerHTML=''">↺ Clear</button>
</div>
<div class="demo-log" id="gcd-log"></div>`;
}

/* ================================================================
   DEMO: HANOI
================================================================ */
let _hState: Record<string, number[]> = {A:[],B:[],C:[]};
let _hRunning = false;

function buildHanoi(): string {
  return `
<div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;flex-wrap:wrap;">
  <label style="font-size:.9rem;color:rgba(255,255,255,.6);">Disks:</label>
  <input id="hn" type="range" min="1" max="6" value="3"
    style="accent-color:#ffd740;width:120px;" oninput="Demos.updateHanoiN(this.value)">
  <strong id="hn-val" style="color:#ffd740;font-size:1.1rem;">3</strong>
  <span id="hn-moves" style="margin-left:auto;font-size:.85rem;color:#66bb6a;">Moves: 7</span>
</div>
<div class="hanoi-stage" id="h-pegs">
  <div class="hanoi-peg" id="h-A" data-label="A — Source"></div>
  <div class="hanoi-peg" id="h-B" data-label="B — Aux"></div>
  <div class="hanoi-peg" id="h-C" data-label="C — Dest"></div>
</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.solveHanoi()">▶ Solve</button>
  <button class="demo-btn"         onclick="Demos.resetHanoi()">↺ Reset</button>
  <span id="h-status" style="font-size:.85rem;color:rgba(255,255,255,.5);">Ready.</span>
</div>
<div class="demo-log" id="h-log"></div>`;
}

function renderHanoi(n: number): void {
  const colors = ['#ea80fc','#00e5ff','#69ff47','#ffd740','#ff7043','#ff6b9d'];
  ['A','B','C'].forEach(p => {
    const el = document.getElementById(`h-${p}`); if (!el) return;
    el.innerHTML = '';
    _hState[p].forEach(disk => {
      const d = document.createElement('div');
      d.className = 'hanoi-disk';
      d.style.width      = `${(disk / n) * 80 + 20}%`;
      d.style.background = colors[(disk - 1) % colors.length];
      d.style.boxShadow  = `0 0 8px ${colors[(disk-1)%colors.length]}80`;
      d.textContent      = String(disk);
      d.style.color      = 'rgba(0,0,0,.7)';
      d.style.fontFamily = 'Fredoka One,cursive';
      d.style.fontSize   = '.75rem';
      d.style.display    = 'flex';
      d.style.alignItems = 'center';
      d.style.justifyContent = 'center';
      el.prepend(d);
    });
  });
}

/* ================================================================
   DEMO: MAX ELEMENT
================================================================ */
function buildMaxElem(): string {
  const vals = randArr(8, 5, 95);
  const max  = Math.max(...vals);
  const barH = (v: number) => `${Math.round((v / max) * 130)}px`;
  return `
<p class="demo-intro">Orange = currently checking. Green = running maximum so far.</p>
<div class="sort-bars" id="me-bars">
  ${vals.map((v, i) => `
    <div class="sort-bar" id="me-${i}" style="height:${barH(v)}">
      <div class="bar-val">${v}</div>
    </div>`).join('')}
</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runMaxElem(${JSON.stringify(vals)})">▶ Run</button>
  <button class="demo-btn"         onclick="Demos.resetMaxElem(${JSON.stringify(vals)})">↺ Reset</button>
  <span id="me-st" style="font-size:.85rem;color:rgba(255,255,255,.5);">${vals.length - 1} comparisons needed.</span>
</div>`;
}

/* ================================================================
   DEMO: FACTORIAL
================================================================ */
function buildFactorial(): string {
  return `
<p class="demo-intro">Each call waits for the smaller problem to resolve — classic recursion.</p>
<div class="demo-controls">
  <div>
    <label style="display:block;font-size:.75rem;color:rgba(255,255,255,.5);margin-bottom:4px;">Compute n!</label>
    <input id="fn" type="number" value="6" min="0" max="12"
      style="width:70px;padding:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);
             border-radius:8px;color:#fff;font-size:1rem;text-align:center;">
  </div>
  <button class="demo-btn primary" onclick="Demos.runFactorial()" style="align-self:flex-end">▶ Compute</button>
</div>
<div class="demo-log" id="fact-log"></div>`;
}

/* ================================================================
   DEMO: SORTING
================================================================ */
function buildSort(type: string, label: string): string {
  const vals = randArr(9, 1, 9);
  const max  = Math.max(...vals);
  const barH = (v: number) => `${Math.round((v / max) * 130)}px`;
  return `
<p class="demo-intro"><strong>${label}</strong> — watch the comparisons and swaps.</p>
<div class="sort-bars" id="${type}-bars">
  ${vals.map((v, i) => `
    <div class="sort-bar" id="${type}-${i}" data-v="${v}" style="height:${barH(v)}">
      <div class="bar-val">${v}</div>
    </div>`).join('')}
</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runSort('${type}',${JSON.stringify(vals)},${max})">▶ Sort</button>
  <button class="demo-btn"         onclick="Demos.resetSort('${type}',${JSON.stringify(vals)},${max})">↺ Reset</button>
  <span id="${type}-st" style="font-size:.85rem;color:rgba(255,255,255,.5);">Press Sort.</span>
</div>
<div class="demo-log" id="${type}-log"></div>`;
}

/* ================================================================
   DEMO: SEARCH
================================================================ */
function buildSearch(type: string): string {
  const sorted   = [4, 9, 15, 22, 31, 40, 53, 67, 78, 91];
  const unsorted = [42, 17, 73, 5, 88, 31, 60, 24, 95, 11];
  const vals     = type === 'bin' ? sorted : unsorted;
  const defTgt   = vals[Math.floor(Math.random() * vals.length)];
  return `
<p class="demo-intro">${type === 'bin'
    ? 'Binary Search: works only on sorted arrays. Halves the search space each step — O(log n).'
    : 'Sequential Search: checks every element in order — O(n) worst case.'}</p>
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
  <input id="${type}-tgt" type="number" value="${defTgt}" placeholder="Target..."
    style="width:80px;padding:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);
           border-radius:8px;color:#fff;font-size:1rem;text-align:center;">
  <button class="demo-btn primary" onclick="Demos.runSearch('${type}',${JSON.stringify(vals)})">▶ Search</button>
  <button class="demo-btn"         onclick="Demos.resetSearch('${type}',${vals.length})">↺ Reset</button>
</div>
${type === 'bin' ? `<div id="bin-range" style="font-size:.75rem;color:#80d8ff;font-family:'Courier New',monospace;margin-bottom:8px;">Range: [0, ${vals.length - 1}]</div>` : ''}
<div class="search-array" id="${type}-cells">
  ${vals.map((v, i) => `<div class="s-cell" id="${type}-c-${i}">${v}</div>`).join('')}
</div>
<div id="${type}-st" style="font-size:.85rem;color:rgba(255,255,255,.5);margin-top:12px;">Enter a number and press Search.</div>`;
}

/* ================================================================
   DEMO: STRING MATCH
================================================================ */
function buildStringMatch(): string {
  return `
<p class="demo-intro">Brute-force: slide the pattern across the text one position at a time.</p>
<div style="display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;margin-bottom:14px;">
  <div>
    <label style="display:block;font-size:.75rem;color:rgba(255,255,255,.5);margin-bottom:4px;">Text</label>
    <input id="str-txt" type="text" value="AABRACADABRAA" maxlength="28"
      style="width:200px;padding:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);
             border-radius:8px;color:#fff;font-size:.9rem;letter-spacing:.05em;">
  </div>
  <div>
    <label style="display:block;font-size:.75rem;color:rgba(255,255,255,.5);margin-bottom:4px;">Pattern</label>
    <input id="str-pat" type="text" value="ABRA" maxlength="10"
      style="width:100px;padding:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);
             border-radius:8px;color:#fff;font-size:.9rem;letter-spacing:.05em;">
  </div>
  <button class="demo-btn primary" onclick="Demos.runStringMatch()">▶ Match</button>
</div>
<div class="str-match" id="str-chars"></div>
<div id="str-st" style="font-size:.85rem;color:rgba(255,255,255,.5);margin-top:8px;">Press Match to start.</div>
<div class="demo-log" id="str-log"></div>`;
}

/* ================================================================
   DEMO: GRAPH (DFS / BFS)
================================================================ */
const G_NODES = [
  {id:0,x:185,y:24, l:'A'},{id:1,x:80, y:85, l:'B'},{id:2,x:290,y:85, l:'C'},
  {id:3,x:24, y:165,l:'D'},{id:4,x:136,y:165,l:'E'},{id:5,x:244,y:165,l:'F'},{id:6,x:346,y:165,l:'G'}
];
const G_EDGES: [number, number][] = [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]];

function buildGraph(type: string): string {
  const isD = type === 'dfs';
  return `
<p class="demo-intro">${isD
    ? 'DFS: dive as deep as possible before backtracking — like exploring one tunnel to its end.'
    : 'BFS: explore all neighbors before going deeper — guarantees shortest path.'}</p>
<svg id="${type}-svg" viewBox="0 0 370 195" style="width:100%;height:195px;border-radius:10px;background:rgba(0,0,0,.25);margin-bottom:12px;"></svg>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runGraph('${type}')">▶ ${type.toUpperCase()}</button>
  <button class="demo-btn"         onclick="Demos.drawGraph('${type}')">↺ Reset</button>
  <span id="${type}-g-st" style="font-size:.85rem;color:rgba(255,255,255,.5);">Press ${type.toUpperCase()}.</span>
</div>
<div class="demo-log" id="${type}-g-log"></div>`;
}

/* ================================================================
   DEMO: GRAPH BASICS
================================================================ */
function buildGraphBasics(): string {
  return `
<p class="demo-intro">A <strong>graph</strong> is a set of <span style="color:#80d8ff">vertices (nodes)</span> connected by <span style="color:#ffd740">edges</span>. Every map, network, and relationship can be modeled as a graph.</p>
<div style="display:flex;gap:16px;flex-wrap:wrap;margin:16px 0;">
  <div style="flex:1;min-width:180px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:16px;">
    <div style="font-family:'Fredoka One',cursive;color:#80d8ff;margin-bottom:10px;">Adjacency Matrix</div>
    <table style="border-collapse:collapse;font-family:'Courier New',monospace;font-size:.8rem;color:rgba(255,255,255,.7);">
      <tr><th style="padding:4px 8px;color:rgba(255,255,255,.4)"> </th><th style="padding:4px 8px">A</th><th style="padding:4px 8px">B</th><th style="padding:4px 8px">C</th></tr>
      <tr><td style="padding:4px 8px;color:rgba(255,255,255,.4)">A</td><td style="padding:4px 8px">0</td><td style="padding:4px 8px;color:#66bb6a">1</td><td style="padding:4px 8px;color:#66bb6a">1</td></tr>
      <tr><td style="padding:4px 8px;color:rgba(255,255,255,.4)">B</td><td style="padding:4px 8px;color:#66bb6a">1</td><td style="padding:4px 8px">0</td><td style="padding:4px 8px">0</td></tr>
      <tr><td style="padding:4px 8px;color:rgba(255,255,255,.4)">C</td><td style="padding:4px 8px;color:#66bb6a">1</td><td style="padding:4px 8px">0</td><td style="padding:4px 8px">0</td></tr>
    </table>
    <p style="font-size:.72rem;color:rgba(255,255,255,.35);margin-top:8px;">O(V²) space — fast single-edge lookup.</p>
  </div>
  <div style="flex:1;min-width:180px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:16px;">
    <div style="font-family:'Fredoka One',cursive;color:#66bb6a;margin-bottom:10px;">Adjacency List</div>
    <div style="font-family:'Courier New',monospace;font-size:.85rem;color:rgba(255,255,255,.7);line-height:2.1;">
      A → [B, C]<br>B → [A]<br>C → [A]
    </div>
    <p style="font-size:.72rem;color:rgba(255,255,255,.35);margin-top:8px;">O(V+E) space — efficient for sparse graphs.</p>
  </div>
</div>
<p style="font-size:.82rem;color:rgba(255,255,255,.45);line-height:1.5;">Use <strong>adjacency matrix</strong> for dense graphs. Use <strong>adjacency list</strong> for sparse graphs (most real-world ones).</p>`;
}

/* ================================================================
   DEMO: TOPO SORT
================================================================ */
const TOPO_NODES = [{id:0,l:'A'},{id:1,l:'B'},{id:2,l:'C'},{id:3,l:'D'},{id:4,l:'E'},{id:5,l:'F'}];
const TOPO_EDGES: [number, number][] = [[0,2],[0,3],[1,3],[1,4],[2,5],[3,5],[4,5]];

function buildTopoSort(): string {
  return `
<p class="demo-intro">Topological sort orders vertices so every edge goes left → right. Useful for scheduling tasks with dependencies.</p>
<svg id="topo-svg" viewBox="0 0 400 140" style="width:100%;height:140px;border-radius:10px;background:rgba(0,0,0,.25);margin-bottom:12px;"></svg>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runTopo()">▶ Sort (Kahn's)</button>
  <button class="demo-btn"         onclick="Demos.drawTopoGraph()">↺ Reset</button>
  <span id="topo-st" style="font-size:.85rem;color:rgba(255,255,255,.5);">Press Sort.</span>
</div>
<div id="topo-order" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;min-height:36px;"></div>
<div class="demo-log" id="topo-log"></div>`;
}

/* ================================================================
   DEMO: INTERPOLATION SEARCH
================================================================ */
function buildInterpolation(): string {
  const vals = [2, 7, 14, 21, 29, 38, 45, 52, 60, 70, 81, 93];
  const defTgt = vals[Math.floor(Math.random() * vals.length)];
  return `
<p class="demo-intro">Interpolation Search: estimates where the target might be using the array's value distribution. Better than Binary Search for uniformly distributed data — O(log log n) best case.</p>
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
  <input id="interp-tgt" type="number" value="${defTgt}" placeholder="Target..."
    style="width:80px;padding:8px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);
           border-radius:8px;color:#fff;font-size:1rem;text-align:center;">
  <button class="demo-btn primary" onclick="Demos.runInterpolation(${JSON.stringify(vals)})">▶ Search</button>
  <button class="demo-btn"         onclick="Demos.resetSearch('interp',${vals.length})">↺ Reset</button>
</div>
<div id="interp-range" style="font-size:.75rem;color:#80d8ff;font-family:'Courier New',monospace;margin-bottom:8px;">Range: [0, ${vals.length-1}]</div>
<div class="search-array" id="interp-cells">
  ${vals.map((v, i) => `<div class="s-cell" id="interp-c-${i}">${v}</div>`).join('')}
</div>
<div id="interp-st" style="font-size:.85rem;color:rgba(255,255,255,.5);margin-top:12px;">Enter a number and press Search.</div>`;
}

/* ================================================================
   HELPER
================================================================ */
function randArr(len: number, min: number, max: number): number[] {
  const pool: number[] = [];
  for (let i = min; i <= max; i++) pool.push(i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, len);
}

/* ================================================================
   WINDOW.DEMOS — called from onclick= attributes in demo HTML
================================================================ */
window.Demos = {

  runGCD(consecutive: boolean): void {
    const aEl = document.getElementById('g-a') as HTMLInputElement;
    const bEl = document.getElementById('g-b') as HTMLInputElement;
    const a = parseInt(aEl?.value) || 24;
    const b = parseInt(bEl?.value) || 18;
    const log = document.getElementById('gcd-log');
    if (!log) return;
    log.innerHTML = '';
    const add = (txt: string, ok = false) => {
      const d = document.createElement('div');
      d.className = 'log-line' + (ok ? ' log-ok' : '');
      d.textContent = txt;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
    };
    if (consecutive) {
      add(`Consecutive Integer Checker — GCD(${a}, ${b})`);
      let steps = 0;
      for (let t = Math.min(a, b); t >= 1; t--) {
        steps++;
        if (a % t === 0 && b % t === 0) { add(`✓ GCD = ${t}  (${steps} steps checked)`, true); break; }
        else add(`  ${t} → skip`);
      }
    } else {
      add(`Euclid's Algorithm — GCD(${a}, ${b})`);
      let m = a, n = b, steps = 0;
      while (n !== 0) {
        const r = m % n;
        add(`  GCD(${m}, ${n}) → r = ${m} % ${n} = ${r}`);
        m = n; n = r; steps++;
      }
      add(`✓ GCD = ${m}  (${steps} steps)`, true);
    }
  },

  updateHanoiN(n: string | number): void {
    const nNum = parseInt(String(n));
    const valEl  = document.getElementById('hn-val');
    const movEl  = document.getElementById('hn-moves');
    if (valEl)  valEl.textContent  = String(nNum);
    if (movEl)  movEl.textContent  = `Moves: ${Math.pow(2, nNum) - 1}`;
    this.resetHanoi();
  },

  resetHanoi(): void {
    _hRunning = false;
    const hnEl = document.getElementById('hn') as HTMLInputElement | null;
    const n = parseInt(hnEl?.value || '3');
    _hState = {A: [], B: [], C: []};
    for (let i = n; i >= 1; i--) _hState['A'].push(i);
    const log = document.getElementById('h-log');
    const st  = document.getElementById('h-status');
    if (log) log.innerHTML = '';
    if (st)  st.textContent = 'Ready.';
    renderHanoi(n);
  },

  solveHanoi(): void {
    if (_hRunning) return;
    this.resetHanoi();
    const hnEl = document.getElementById('hn') as HTMLInputElement | null;
    const n = parseInt(hnEl?.value || '3');
    const moves: {d: number; f: string; t: string}[] = [];
    const gen = (k: number, f: string, t: string, x: string) => {
      if (!k) return;
      gen(k-1, f, x, t);
      moves.push({d:k, f, t});
      gen(k-1, x, t, f);
    };
    gen(n, 'A', 'C', 'B');
    _hRunning = true;
    const log = document.getElementById('h-log');
    const st  = document.getElementById('h-status');
    let i = 0;
    const next = () => {
      if (!_hRunning || i >= moves.length) {
        if (_hRunning) { if (st) st.textContent = `Done! ${moves.length} moves = 2^${n}−1 ✓`; _hRunning = false; }
        return;
      }
      const {d, f, t} = moves[i];
      _hState[t].push(_hState[f].pop()!);
      renderHanoi(n);
      if (st) st.textContent = `Move disk ${d}: ${f} → ${t}`;
      if (log) {
        const ln = document.createElement('div');
        ln.className = 'log-line';
        ln.textContent = `${i+1}. Disk ${d}: ${f} → ${t}`;
        log.appendChild(ln);
        log.scrollTop = log.scrollHeight;
      }
      i++;
      setTimeout(next, 520);
    };
    next();
  },

  runMaxElem(vals: number[]): void {
    const max  = Math.max(...vals);
    let mx = vals[0], step = 0;
    const st = document.getElementById('me-st');
    const tick = () => {
      if (step >= vals.length) {
        vals.forEach((_, i) => { const b = document.getElementById(`me-${i}`); if (b) b.classList.remove('comparing'); });
        const mi = vals.indexOf(mx);
        document.getElementById(`me-${mi}`)?.classList.add('sorted');
        if (st) st.textContent = `Max = ${mx}. Checked all ${vals.length} values in ${vals.length-1} comparisons.`;
        return;
      }
      vals.forEach((_, i) => {
        const b = document.getElementById(`me-${i}`);
        if (b) { b.classList.remove('comparing','sorted'); }
      });
      document.getElementById(`me-${step}`)?.classList.add('comparing');
      if (vals[step] > mx) { mx = vals[step]; if (st) st.textContent = `Updated max → ${mx}`; }
      else { if (st) st.textContent = `${vals[step]} ≤ max (${mx}) — no update`; }
      step++;
      setTimeout(tick, 500);
    };
    tick();
  },

  resetMaxElem(vals: number[]): void {
    const max = Math.max(...vals);
    vals.forEach((v, i) => {
      const b = document.getElementById(`me-${i}`);
      if (!b) return;
      b.classList.remove('comparing','sorted');
      b.style.height = `${Math.round((v / max) * 130)}px`;
    });
    const st = document.getElementById('me-st');
    if (st) st.textContent = `${vals.length - 1} comparisons needed.`;
  },

  runFactorial(): void {
    const fnEl = document.getElementById('fn') as HTMLInputElement | null;
    const n = parseInt(fnEl?.value || '6');
    const log = document.getElementById('fact-log');
    if (!log) return;
    log.innerHTML = '';
    const steps: string[] = [];
    const compute = (k: number): number => {
      if (!k) { steps.push('0! = 1  (base case)'); return 1; }
      const s = compute(k-1);
      const r = k * s;
      steps.push(`${k}! = ${k} × ${k-1}! = ${k} × ${s} = ${r}`);
      return r;
    };
    compute(n);
    steps.forEach((s, i) => setTimeout(() => {
      const d = document.createElement('div');
      d.className = 'log-line' + (i === steps.length - 1 ? ' log-ok' : '');
      d.textContent = s;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
    }, i * 260));
  },

  _sortTimer: null,

  runSort(type: string, origVals: number[], maxV: number): void {
    if (this._sortTimer) clearTimeout(this._sortTimer);
    this.resetSort(type, origVals, maxV);
    const arr = [...origVals];
    const steps: {arr: number[]; cmp: number[]; srt: number[]; msg: string}[] = [];
    const log = document.getElementById(`${type}-log`);
    const st  = document.getElementById(`${type}-st`);
    if (log) log.innerHTML = '';

    const barH = (v: number) => `${Math.round((v / maxV) * 130)}px`;
    const upd  = (a: number[], cmp: number[] = [], srt: number[] = [], msg = '') =>
      steps.push({arr:[...a], cmp, srt, msg});
    const rng  = (s: number, e: number) => Array.from({length:e-s}, (_, i) => s+i);

    if (type === 'sel') {
      for (let i = 0; i < arr.length-1; i++) {
        let mi = i;
        for (let j = i+1; j < arr.length; j++) { upd(arr,[mi,j],rng(0,i)); if(arr[j]<arr[mi]) mi=j; }
        if (mi !== i) { [arr[i],arr[mi]] = [arr[mi],arr[i]]; upd(arr,[],rng(0,i+1),`Swap pos ${i}↔${mi}`); }
        else upd(arr,[],rng(0,i+1),`No swap at pos ${i}`);
      }
    } else if (type === 'bub') {
      let swapped=true, end=arr.length;
      while (swapped) {
        swapped = false;
        for (let i=0; i<end-1; i++) {
          upd(arr,[i,i+1],rng(end,arr.length));
          if (arr[i]>arr[i+1]) { [arr[i],arr[i+1]]=[arr[i+1],arr[i]]; swapped=true; upd(arr,[i,i+1],rng(end,arr.length),'Swap'); }
        }
        end--;
      }
    } else if (type === 'ins') {
      for (let i=1; i<arr.length; i++) {
        const k=arr[i]; let j=i-1;
        upd(arr,[i],rng(0,i),`Inserting ${k}`);
        while (j>=0 && arr[j]>k) { arr[j+1]=arr[j]; upd(arr,[j,j+1],rng(0,i)); j--; }
        arr[j+1]=k; upd(arr,[],rng(0,i+1),`${k} placed`);
      }
    } else if (type === 'mrg') {
      const ms = (a: number[], l: number, r: number) => {
        if (r-l<=1) return;
        const m=Math.floor((l+r)/2); ms(a,l,m); ms(a,m,r);
        const tmp: number[]=[]; let i=l,j=m;
        while(i<m&&j<r){upd(arr,[i,j],[],`Compare ${a[i]} vs ${a[j]}`);tmp.push(a[i]<=a[j]?a[i++]:a[j++]);}
        while(i<m)tmp.push(a[i++]); while(j<r)tmp.push(a[j++]);
        for(let k=0;k<tmp.length;k++){a[l+k]=tmp[k];arr[l+k]=tmp[k];}
        upd(arr,[],rng(l,r),`Merged [${l}..${r-1}]`);
      };
      ms(arr,0,arr.length);
    } else if (type === 'qck') {
      const qs = (a: number[], lo: number, hi: number) => {
        if(lo>=hi)return;
        const pv=a[hi]; let i=lo-1;
        upd(arr,[hi],[],`Pivot=${pv}`);
        for(let j=lo;j<hi;j++){upd(arr,[j,hi],[]);if(a[j]<=pv){i++;[a[i],a[j]]=[a[j],a[i]];for(let k=0;k<a.length;k++)arr[k]=a[k];if(i!==j)upd(arr,[i,j],[],'Swap');}}
        [a[i+1],a[hi]]=[a[hi],a[i+1]];for(let k=0;k<a.length;k++)arr[k]=a[k];
        upd(arr,[],[i+1],`Pivot ${pv} placed`);qs(a,lo,i);qs(a,i+2,hi);
      };
      qs(arr,0,arr.length-1);
    }
    steps.push({arr:[...arr],cmp:[],srt:Array.from({length:arr.length},(_,i)=>i),msg:'Done! ✓'});

    let si = 0;
    const play = () => {
      if (si >= steps.length) return;
      const s = steps[si];
      s.arr.forEach((v, i) => {
        const bar = document.getElementById(`${type}-${i}`); if (!bar) return;
        bar.style.height = barH(v);
        const bv = bar.querySelector('.bar-val'); if (bv) bv.textContent = String(v);
        bar.className = 'sort-bar';
        if (s.cmp.includes(i)) bar.classList.add('comparing');
        if (s.srt.includes(i)) bar.classList.add('sorted');
      });
      if (s.msg && log) {
        if (st) st.textContent = s.msg;
        const ln = document.createElement('div');
        ln.className = 'log-line';
        ln.textContent = s.msg;
        log.appendChild(ln);
        log.scrollTop = log.scrollHeight;
      }
      si++;
      this._sortTimer = setTimeout(play, 280);
    };
    play();
  },

  resetSort(type: string, vals: number[], maxV: number): void {
    if (this._sortTimer) clearTimeout(this._sortTimer);
    const barH = (v: number) => `${Math.round((v / maxV) * 130)}px`;
    vals.forEach((v, i) => {
      const bar = document.getElementById(`${type}-${i}`); if (!bar) return;
      bar.style.height = barH(v);
      const bv = bar.querySelector('.bar-val'); if (bv) bv.textContent = String(v);
      bar.className = 'sort-bar';
    });
    const st  = document.getElementById(`${type}-st`);  if (st)  st.textContent  = 'Press Sort.';
    const log = document.getElementById(`${type}-log`); if (log) log.innerHTML = '';
  },

  runSearch(type: string, vals: number[]): void {
    const tgtEl = document.getElementById(`${type}-tgt`) as HTMLInputElement | null;
    const tgt = parseInt(tgtEl?.value || '');
    const st  = document.getElementById(`${type}-st`);
    if (isNaN(tgt)) { if (st) st.textContent = 'Enter a valid number.'; return; }
    this.resetSearch(type, vals.length);
    const steps: {cur?: number; lo?: number; hi?: number; found?: number; none?: boolean; msg: string}[] = [];
    if (type === 'seq') {
      for (let i=0; i<vals.length; i++) {
        steps.push({cur:i, msg:`Checking [${i}] = ${vals[i]}`});
        if (vals[i]===tgt) { steps.push({found:i, msg:`✓ Found ${tgt} at index ${i}!`}); break; }
      }
      if (!steps.some(s=>s.found!==undefined)) steps.push({none:true, msg:`${tgt} not in array.`});
    } else {
      let lo=0, hi=vals.length-1, found=-1;
      while(lo<=hi){
        const mid=Math.floor((lo+hi)/2);
        steps.push({cur:mid,lo,hi,msg:`mid=${mid}, val=${vals[mid]}`});
        if(vals[mid]===tgt){found=mid;steps.push({found:mid,lo,hi,msg:`✓ Found ${tgt} at index ${mid}!`});break;}
        else if(vals[mid]<tgt) lo=mid+1; else hi=mid-1;
      }
      if(found<0) steps.push({none:true,msg:`${tgt} not found.`});
    }
    let i = 0;
    const play = () => {
      if (i >= steps.length) return;
      const s = steps[i];
      for (let j=0; j<vals.length; j++) {
        const c = document.getElementById(`${type}-c-${j}`); if (!c) continue;
        c.className = 's-cell';
        if (type==='bin' && s.lo!==undefined) {
          if (j<s.lo || j>s.hi!) c.classList.add('discarded');
        }
      }
      if (s.cur!==undefined) document.getElementById(`${type}-c-${s.cur}`)?.classList.add('active');
      if (s.found!==undefined) {
        document.querySelectorAll(`[id^="${type}-c-"]`).forEach(c => (c as HTMLElement).className='s-cell');
        document.getElementById(`${type}-c-${s.found}`)?.classList.add('found');
      }
      if (s.none) document.querySelectorAll(`[id^="${type}-c-"]`).forEach(c => (c as HTMLElement).classList.add('discarded'));
      if (st) st.textContent = s.msg;
      if (type==='bin') {
        const rEl = document.getElementById('bin-range');
        if (rEl && s.lo!==undefined) rEl.textContent = `Range: [${s.lo}, ${s.hi}]`;
      }
      i++;
      setTimeout(play, 520);
    };
    play();
  },

  resetSearch(type: string, len: number): void {
    for (let i=0; i<len; i++) {
      const c = document.getElementById(`${type}-c-${i}`);
      if (c) c.className = 's-cell';
    }
    const st = document.getElementById(`${type}-st`);
    if (st) st.textContent = 'Enter a number and press Search.';
  },

  runStringMatch(): void {
    const txtEl  = document.getElementById('str-txt') as HTMLInputElement | null;
    const patEl  = document.getElementById('str-pat') as HTMLInputElement | null;
    const text   = (txtEl?.value || 'AABRACADABRAA').toUpperCase();
    const pat    = (patEl?.value || 'ABRA').toUpperCase();
    const chars  = document.getElementById('str-chars');
    const st     = document.getElementById('str-st');
    const log    = document.getElementById('str-log');
    if (log) log.innerHTML = '';
    if (!chars) return;
    chars.innerHTML = text.split('').map((c,i)=>`<span class="str-char" id="sc-${i}">${c}</span>`).join('');
    const steps: {pos?: number; ci?: number; match?: number; len?: number; fail?: number; none?: boolean; msg: string}[] = [];
    let matchPos = -1;
    for (let i=0; i<=text.length-pat.length; i++) {
      let j: number;
      for (j=0; j<pat.length; j++) {
        steps.push({pos:i, ci:i+j, msg:`pos ${i}: text[${i+j}]='${text[i+j]}' vs pat[${j}]='${pat[j]}'`});
        if (text[i+j] !== pat[j]) break;
      }
      if (j===pat.length) { matchPos=i; steps.push({match:i, len:pat.length, msg:`✓ Match at index ${i}!`}); break; }
      else steps.push({fail:i, msg:'✗ Mismatch — slide right'});
    }
    if (matchPos<0) steps.push({none:true, msg:'Pattern not found.'});
    let si=0;
    const play = () => {
      if (si>=steps.length) return;
      const s=steps[si];
      document.querySelectorAll('[id^="sc-"]').forEach(c=>(c as HTMLElement).className='str-char');
      if (s.ci!==undefined) document.getElementById(`sc-${s.ci}`)?.classList.add('hi');
      if (s.match!==undefined) for(let k=s.match;k<s.match+s.len!;k++) document.getElementById(`sc-${k}`)?.classList.add('match');
      if (st) st.textContent=s.msg;
      if (log) {
        const ln=document.createElement('div');
        ln.className='log-line'+(s.match!==undefined?' log-ok':'');
        ln.textContent=s.msg;
        log.appendChild(ln);
        log.scrollTop=log.scrollHeight;
      }
      si++;
      setTimeout(play, 340);
    };
    play();
  },

  drawGraph(type: string): void {
    const svg = document.getElementById(`${type}-svg`); if (!svg) return;
    svg.innerHTML='';
    const ns='http://www.w3.org/2000/svg';
    G_EDGES.forEach(([a,b])=>{
      const l=document.createElementNS(ns,'line');
      l.setAttribute('x1',String(G_NODES[a].x));l.setAttribute('y1',String(G_NODES[a].y));
      l.setAttribute('x2',String(G_NODES[b].x));l.setAttribute('y2',String(G_NODES[b].y));
      l.setAttribute('stroke','rgba(255,255,255,.2)');l.setAttribute('stroke-width','2');
      svg.appendChild(l);
    });
    G_NODES.forEach(n=>{
      const g=document.createElementNS(ns,'g');
      const c=document.createElementNS(ns,'circle');
      c.setAttribute('cx',String(n.x));c.setAttribute('cy',String(n.y));c.setAttribute('r','16');
      c.setAttribute('fill','rgba(255,255,255,.08)');c.setAttribute('stroke','rgba(255,255,255,.3)');
      c.setAttribute('stroke-width','2');c.id=`${type}-n-${n.id}`;
      const t=document.createElementNS(ns,'text');
      t.setAttribute('x',String(n.x));t.setAttribute('y',String(n.y+5));t.setAttribute('text-anchor','middle');
      t.setAttribute('fill','#fff');t.setAttribute('font-size','13');t.setAttribute('font-family','Fredoka One,sans-serif');
      t.textContent=n.l;g.appendChild(c);g.appendChild(t);svg.appendChild(g);
    });
    const log=document.getElementById(`${type}-g-log`); if(log) log.innerHTML='';
    const st=document.getElementById(`${type}-g-st`); if(st) st.textContent=`Press ${type.toUpperCase()}.`;
  },

  runGraph(type: string): void {
    this.drawGraph(type);
    const log=document.getElementById(`${type}-g-log`),st=document.getElementById(`${type}-g-st`);
    const adj: number[][] = Array.from({length:G_NODES.length},()=>[]);
    G_EDGES.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});
    const visited: number[]=[],steps: {n:number;msg:string}[]=[];
    if (type==='dfs') {
      const dfs=(v: number)=>{visited.push(v);steps.push({n:v,msg:`Visit ${G_NODES[v].l}`});for(const u of adj[v])if(!visited.includes(u))dfs(u);};
      dfs(0);
    } else {
      const q=[0];visited.push(0);
      while(q.length){const v=q.shift()!;steps.push({n:v,msg:`Visit ${G_NODES[v].l}`});for(const u of adj[v])if(!visited.includes(u)){visited.push(u);q.push(u);}}
    }
    let i=0;
    const play=()=>{
      if(i>=steps.length){if(st)st.textContent='All nodes visited!';return;}
      const s=steps[i];
      const nc=document.getElementById(`${type}-n-${s.n}`);
      if(nc){nc.setAttribute('fill',type==='dfs'?'#80d8ff':'#66bb6a');}
      if(st)st.textContent=s.msg;
      if(log){const ln=document.createElement('div');ln.className='log-line';ln.textContent=`Step ${i+1}: ${s.msg}`;log.appendChild(ln);log.scrollTop=log.scrollHeight;}
      i++;setTimeout(play,700);
    };
    play();
  },

  drawTopoGraph(): void {
    const svg=document.getElementById('topo-svg'); if(!svg) return; svg.innerHTML='';
    const ns='http://www.w3.org/2000/svg';
    const pos=[{x:40,y:70},{x:40,y:110},{x:140,y:70},{x:140,y:110},{x:240,y:110},{x:340,y:90}];
    const defs=document.createElementNS(ns,'defs');
    const marker=document.createElementNS(ns,'marker');
    marker.setAttribute('id','arr');marker.setAttribute('markerWidth','8');marker.setAttribute('markerHeight','8');
    marker.setAttribute('refX','6');marker.setAttribute('refY','3');marker.setAttribute('orient','auto');
    const poly=document.createElementNS(ns,'polygon');poly.setAttribute('points','0 0, 6 3, 0 6');poly.setAttribute('fill','rgba(255,255,255,.4)');
    marker.appendChild(poly);defs.appendChild(marker);svg.appendChild(defs);
    TOPO_EDGES.forEach(([a,b])=>{
      const l=document.createElementNS(ns,'line');
      l.setAttribute('x1',String(pos[a].x+16));l.setAttribute('y1',String(pos[a].y));
      l.setAttribute('x2',String(pos[b].x-16));l.setAttribute('y2',String(pos[b].y));
      l.setAttribute('stroke','rgba(255,255,255,.3)');l.setAttribute('stroke-width','2');
      l.setAttribute('marker-end','url(#arr)');svg.appendChild(l);
    });
    TOPO_NODES.forEach((n,i)=>{
      const g=document.createElementNS(ns,'g');
      const c=document.createElementNS(ns,'circle');
      c.setAttribute('cx',String(pos[i].x));c.setAttribute('cy',String(pos[i].y));c.setAttribute('r','14');
      c.setAttribute('fill','rgba(255,255,255,.08)');c.setAttribute('stroke','rgba(255,255,255,.3)');c.setAttribute('stroke-width','2');
      c.id=`topo-n-${n.id}`;
      const t=document.createElementNS(ns,'text');
      t.setAttribute('x',String(pos[i].x));t.setAttribute('y',String(pos[i].y+5));t.setAttribute('text-anchor','middle');
      t.setAttribute('fill','#fff');t.setAttribute('font-size','12');t.setAttribute('font-family','Fredoka One,sans-serif');
      t.textContent=n.l;g.appendChild(c);g.appendChild(t);svg.appendChild(g);
    });
    const order=document.getElementById('topo-order');if(order)order.innerHTML='';
    const log=document.getElementById('topo-log');if(log)log.innerHTML='';
    const st=document.getElementById('topo-st');if(st)st.textContent='Press Sort.';
  },

  runTopo(): void {
    this.drawTopoGraph();
    const n=TOPO_NODES.length;
    const indeg=Array(n).fill(0) as number[];
    TOPO_EDGES.forEach(([,b])=>indeg[b]++);
    const q: number[]=[];
    indeg.forEach((d,i)=>{if(d===0)q.push(i);});
    const result: number[]=[],steps: {n?: number; enqueue?: number; msg: string}[]=[];
    while(q.length){
      const v=q.shift()!;result.push(v);
      steps.push({n:v,msg:`Process ${TOPO_NODES[v].l} (in-degree 0)`});
      TOPO_EDGES.forEach(([a,b])=>{if(a===v){indeg[b]--;if(indeg[b]===0){q.push(b);steps.push({enqueue:b,msg:`${TOPO_NODES[b].l} ready (in-degree→0)`});}}});
    }
    const log=document.getElementById('topo-log');const st=document.getElementById('topo-st');
    const orderEl=document.getElementById('topo-order');
    let i=0;
    const play=()=>{
      if(i>=steps.length){if(st)st.textContent='Topological order complete!';return;}
      const s=steps[i];
      if(s.n!==undefined){
        const nc=document.getElementById(`topo-n-${s.n}`);
        if(nc){nc.setAttribute('fill','#ffd740');}
        if(orderEl){const span=document.createElement('div');span.style.cssText='padding:4px 12px;background:rgba(255,215,64,.15);border:1px solid rgba(255,215,64,.3);border-radius:8px;font-family:Fredoka One,cursive;color:#ffd740;';span.textContent=TOPO_NODES[s.n].l;orderEl.appendChild(span);}
      }
      if(s.enqueue!==undefined){const nc=document.getElementById(`topo-n-${s.enqueue}`);if(nc)nc.setAttribute('fill','rgba(128,216,255,.3)');}
      if(st)st.textContent=s.msg;
      if(log){const ln=document.createElement('div');ln.className='log-line';ln.textContent=s.msg;log.appendChild(ln);log.scrollTop=log.scrollHeight;}
      i++;setTimeout(play,650);
    };
    play();
    void result;
  },

  runInterpolation(vals: number[]): void {
    const tgtEl = document.getElementById('interp-tgt') as HTMLInputElement | null;
    const tgt=parseInt(tgtEl?.value || '');
    const st=document.getElementById('interp-st');
    if(isNaN(tgt)){if(st)st.textContent='Enter a valid number.';return;}
    this.resetSearch('interp',vals.length);
    const steps: {cur?: number; lo?: number; hi?: number; found?: number; none?: boolean; msg: string}[]=[];
    let lo=0,hi=vals.length-1,found=-1;
    while(lo<=hi&&tgt>=vals[lo]&&tgt<=vals[hi]){
      const pos=lo+Math.floor((hi-lo)*(tgt-vals[lo])/(vals[hi]-vals[lo]));
      steps.push({cur:pos,lo,hi,msg:`Probe at [${pos}] = ${vals[pos]} (interpolated)`});
      if(vals[pos]===tgt){found=pos;steps.push({found:pos,lo,hi,msg:`✓ Found ${tgt} at index ${pos}!`});break;}
      else if(vals[pos]<tgt)lo=pos+1;else hi=pos-1;
    }
    if(found<0)steps.push({none:true,msg:`${tgt} not found.`});
    let i=0;
    const play=()=>{
      if(i>=steps.length)return;
      const s=steps[i];
      for(let j=0;j<vals.length;j++){
        const c=document.getElementById(`interp-c-${j}`);if(!c)continue;
        c.className='s-cell';
        if(s.lo!==undefined&&(j<s.lo||j>s.hi!))c.classList.add('discarded');
      }
      if(s.cur!==undefined)document.getElementById(`interp-c-${s.cur}`)?.classList.add('active');
      if(s.found!==undefined){document.querySelectorAll('[id^="interp-c-"]').forEach(c=>(c as HTMLElement).className='s-cell');document.getElementById(`interp-c-${s.found}`)?.classList.add('found');}
      if(s.none)document.querySelectorAll('[id^="interp-c-"]').forEach(c=>(c as HTMLElement).classList.add('discarded'));
      if(st)st.textContent=s.msg;
      const rEl=document.getElementById('interp-range');if(rEl&&s.lo!==undefined)rEl.textContent=`Range: [${s.lo}, ${s.hi}]`;
      i++;setTimeout(play,560);
    };
    play();
  },
} satisfies DemosAPI;
