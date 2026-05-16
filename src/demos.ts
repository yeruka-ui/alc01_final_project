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
  'heap-sort':        '🌿 Heapsort',
  'prim':             "🌿 Prim's Algorithm — Minimum Spanning Tree",
  'kruskal':          "🦐 Kruskal's Algorithm — Minimum Spanning Tree",
  'dijkstra':         "🐟 Dijkstra's Algorithm — Shortest Path",
  'huffman':          '🐡 Huffman Coding — Optimal Prefix Codes',
  'backtracking':     '🦞 Backtracking — N-Queens Problem',
  'branch-bound':     '🦐 Branch and Bound — 0/1 Knapsack',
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
    case 'heap-sort':         return buildHeapSort();
    case 'prim':              return buildMST('prim');
    case 'kruskal':           return buildMST('kruskal');
    case 'dijkstra':          return buildDijkstra();
    case 'huffman':           return buildHuffman();
    case 'backtracking':      return buildNQueens();
    case 'branch-bound':      return buildBranchBound();
    default: return '<p class="demo-intro">Demo coming soon!</p>';
  }
}

function initDemo(id: string): void {
  switch (id) {
    case 'hanoi':        window.Demos.resetHanoi();          break;
    case 'dfs':          window.Demos.drawGraph('dfs');      break;
    case 'bfs':          window.Demos.drawGraph('bfs');      break;
    case 'topo-sort':    window.Demos.drawTopoGraph();       break;
    case 'prim':         window.Demos.initMSTGraph('prim');  break;
    case 'kruskal':      window.Demos.initMSTGraph('krl');   break;
    case 'dijkstra':     window.Demos.initDijkstra();        break;
    case 'backtracking': window.Demos.resetNQueens();        break;
    case 'branch-bound': window.Demos.resetBnB();            break;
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
      el.appendChild(d);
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
<p class="demo-intro">A <strong>graph</strong> is a set of <span style="color:#0a4a58">vertices (nodes)</span> connected by <span style="color:#7a3500">edges</span>. Every map, network, and relationship can be modeled as a graph.</p>
<div style="display:flex;gap:16px;flex-wrap:wrap;margin:16px 0;">
  <div style="flex:1;min-width:180px;background:rgba(30,15,0,.04);border:1px solid rgba(30,15,0,.15);border-radius:12px;padding:16px;">
    <div style="font-family:'Fredoka One',cursive;color:#0a4a58;margin-bottom:10px;">Adjacency Matrix</div>
    <table style="border-collapse:collapse;font-family:'Courier New',monospace;font-size:.8rem;color:rgba(30,15,0,.8);">
      <tr><th style="padding:4px 8px;color:rgba(30,15,0,.45)"> </th><th style="padding:4px 8px">A</th><th style="padding:4px 8px">B</th><th style="padding:4px 8px">C</th></tr>
      <tr><td style="padding:4px 8px;color:rgba(30,15,0,.45)">A</td><td style="padding:4px 8px">0</td><td style="padding:4px 8px;color:#1a5c2a">1</td><td style="padding:4px 8px;color:#1a5c2a">1</td></tr>
      <tr><td style="padding:4px 8px;color:rgba(30,15,0,.45)">B</td><td style="padding:4px 8px;color:#1a5c2a">1</td><td style="padding:4px 8px">0</td><td style="padding:4px 8px">0</td></tr>
      <tr><td style="padding:4px 8px;color:rgba(30,15,0,.45)">C</td><td style="padding:4px 8px;color:#1a5c2a">1</td><td style="padding:4px 8px">0</td><td style="padding:4px 8px">0</td></tr>
    </table>
    <p style="font-size:.72rem;color:rgba(30,15,0,.4);margin-top:8px;">O(V²) space — fast single-edge lookup.</p>
  </div>
  <div style="flex:1;min-width:180px;background:rgba(30,15,0,.04);border:1px solid rgba(30,15,0,.15);border-radius:12px;padding:16px;">
    <div style="font-family:'Fredoka One',cursive;color:#1a5c2a;margin-bottom:10px;">Adjacency List</div>
    <div style="font-family:'Courier New',monospace;font-size:.85rem;color:rgba(30,15,0,.8);line-height:2.1;">
      A → [B, C]<br>B → [A]<br>C → [A]
    </div>
    <p style="font-size:.72rem;color:rgba(30,15,0,.4);margin-top:8px;">O(V+E) space — efficient for sparse graphs.</p>
  </div>
</div>
<p style="font-size:.82rem;color:rgba(30,15,0,.55);line-height:1.5;">Use <strong>adjacency matrix</strong> for dense graphs. Use <strong>adjacency list</strong> for sparse graphs (most real-world ones).</p>`;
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
   DEMO: HEAP SORT
================================================================ */
/* ─── Heapsort: tree node layout for n=8 ─── */
const HS_VALS = [38, 14, 52, 27, 9, 43, 31, 7];
const HS_POS: [number,number][] = [
  [230, 32], [115, 95], [345, 95],
  [57, 158], [173, 158], [289, 158], [403, 158],
  [30, 218]
];
const HS_EDGES: [number,number][] = [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6],[3,7]];
const HS_R = 21; // node radius

function hsTreeSVG(vals: number[]): string {
  const lines = HS_EDGES.map(([p, c]) => {
    const [x1,y1] = HS_POS[p], [x2,y2] = HS_POS[c];
    return `<line id="hse-${p}-${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
      stroke="rgba(255,255,255,.22)" stroke-width="2"/>`;
  }).join('');
  const nodes = vals.map((v, i) => {
    const [cx, cy] = HS_POS[i];
    return `<g id="hsn-${i}">
      <circle cx="${cx}" cy="${cy}" r="${HS_R}" fill="#0d47a1"
        stroke="rgba(100,180,255,.5)" stroke-width="1.5"
        style="transition:fill .22s,stroke .22s"/>
      <text id="hsv-${i}" x="${cx}" y="${cy+5}" text-anchor="middle"
        fill="white" font-size="13" font-weight="700"
        font-family="monospace">${v}</text>
    </g>`;
  }).join('');
  return `<svg id="hs-tree" viewBox="0 0 460 246" width="100%" height="246"
    style="background:rgba(255,255,255,.04);border-radius:12px;display:block;">
    ${lines}${nodes}
  </svg>`;
}

function buildHeapSort(): string {
  const maxV = Math.max(...HS_VALS);
  const bars = HS_VALS.map((v, i) =>
    `<div class="sort-bar" id="hs-${i}" style="height:${Math.round((v/maxV)*120)}px">
      <div class="bar-val">${v}</div>
    </div>`).join('');
  return `
<p class="demo-intro">Phase 1 heapifies into a max-heap in <strong>O(n)</strong>. Phase 2 extracts the root n−1 times at <strong>O(log n)</strong> each — the tree view shows every compare and swap live.</p>
<div class="hs-viz">
  <div class="hs-panel">
    <div class="hs-panel-lbl">Binary Heap Tree</div>
    ${hsTreeSVG(HS_VALS)}
  </div>
  <div class="hs-panel">
    <div class="hs-panel-lbl">Array View</div>
    <div class="sort-bars" id="hs-bars" style="height:130px;">${bars}</div>
    <div class="hs-index-row">${HS_VALS.map((_,i)=>`<span>${i}</span>`).join('')}</div>
  </div>
</div>
<div class="hs-status-row">
  <span id="hs-phase" class="hs-badge">Ready</span>
  <span id="hs-st" class="demo-status" style="margin:0;flex:1;">Press Run to start.</span>
</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runHeapSort(${JSON.stringify(HS_VALS)})">▶ Run Heapsort</button>
  <button class="demo-btn" onclick="Demos.resetHeapSort(${JSON.stringify(HS_VALS)})">↺ Reset</button>
</div>
<div class="demo-log" id="hs-log"></div>`;
}

/* ================================================================
   DEMO: PRIM'S / KRUSKAL'S MST
================================================================ */
const MST_NODES = [
  { id:0, l:'A', x:80,  y:60  },
  { id:1, l:'B', x:200, y:30  },
  { id:2, l:'C', x:320, y:80  },
  { id:3, l:'D', x:80,  y:160 },
  { id:4, l:'E', x:200, y:140 },
  { id:5, l:'F', x:320, y:180 },
];
const MST_EDGES: [number,number,number][] = [
  [0,1,4],[0,3,2],[1,2,5],[1,4,6],[2,5,8],[3,4,3],[4,5,7],[1,3,9],[2,4,1],
];

function buildMST(variant: string): string {
  const id = variant === 'prim' ? 'prim' : 'krl';
  const label = variant === 'prim' ? "Prim's" : "Kruskal's";
  const btn = variant === 'prim' ? 'prim' : 'krl';
  return `
<p class="demo-intro">${label} Algorithm finds the Minimum Spanning Tree — connecting all nodes with minimum total edge weight (n−1 edges, no cycles).</p>
<svg id="${id}-svg" width="400" height="220" style="background:rgba(255,255,255,.06);border-radius:12px;display:block;margin-bottom:10px;"></svg>
<div id="${id}-cost" style="font-size:.9rem;color:#ffd740;margin-bottom:6px;">Total MST cost: —</div>
<div id="${id}-st" class="demo-status">Press Run to watch ${label} build the MST step by step.</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runMST('${btn}')">▶ Run ${label}</button>
  <button class="demo-btn" onclick="Demos.initMSTGraph('${btn}')">↺ Reset</button>
</div>
<div class="demo-log" id="${id}-log"></div>`;
}

/* ================================================================
   DEMO: DIJKSTRA
================================================================ */
const DIJK_NODES = [
  { id:0, l:'S', x:60,  y:110 },
  { id:1, l:'A', x:170, y:50  },
  { id:2, l:'B', x:170, y:170 },
  { id:3, l:'C', x:280, y:50  },
  { id:4, l:'D', x:280, y:170 },
  { id:5, l:'T', x:380, y:110 },
];
const DIJK_EDGES: [number,number,number][] = [
  [0,1,7],[0,2,9],[1,2,4],[1,3,15],[2,4,11],[3,5,6],[4,5,13],[3,4,5],[2,3,3],
];

function buildDijkstra(): string {
  return `
<p class="demo-intro">Dijkstra's finds the cheapest path from S to every other node. Non-negative weights only.</p>
<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;">
  <svg id="dijk-svg" width="420" height="220" style="background:rgba(255,255,255,.06);border-radius:12px;flex-shrink:0;"></svg>
  <div id="dijk-table" style="font-family:monospace;font-size:.78rem;line-height:1.6;background:rgba(255,255,255,.06);border-radius:10px;padding:10px 14px;min-width:140px;"></div>
</div>
<div id="dijk-st" class="demo-status" style="margin-top:8px;">Press Run to find shortest paths from S.</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runDijkstra()">▶ Run Dijkstra's</button>
  <button class="demo-btn" onclick="Demos.initDijkstra()">↺ Reset</button>
</div>
<div class="demo-log" id="dijk-log"></div>`;
}

/* ================================================================
   DEMO: HUFFMAN CODING
================================================================ */
function buildHuffman(): string {
  return `
<p class="demo-intro">Enter text to see Huffman coding build an optimal prefix-free code. Frequent characters get shorter codes.</p>
<div style="display:flex;gap:10px;align-items:flex-end;margin-bottom:10px;flex-wrap:wrap;">
  <input id="huff-input" type="text" value="AABRACADABRA" maxlength="30"
    style="flex:1;min-width:160px;padding:8px 12px;background:rgba(42,20,0,.06);border:1px solid rgba(42,20,0,.2);
           border-radius:8px;color:rgba(42,20,0,.9);font-size:.95rem;font-family:monospace;">
  <button class="demo-btn primary" onclick="Demos.runHuffman(document.getElementById('huff-input').value)">▶ Encode</button>
</div>
<div id="huff-freq" style="margin-bottom:10px;"></div>
<div id="huff-codes" style="margin-bottom:10px;"></div>
<div id="huff-result" style="font-size:.82rem;color:rgba(42,20,0,.75);line-height:1.6;"></div>`;
}

/* ================================================================
   DEMO: N-QUEENS (BACKTRACKING)
================================================================ */
function buildNQueens(): string {
  return `
<p class="demo-intro">Backtracking places N queens on an N×N board so none attack each other. Branches are pruned when a conflict is detected.</p>
<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;flex-wrap:wrap;">
  <label style="font-size:.85rem;color:rgba(255,255,255,.6);">Board size N =</label>
  <select id="nq-n" style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:8px;color:#fff;padding:4px 8px;font-size:.9rem;">
    <option value="4">4</option><option value="5">5</option><option value="6">6</option>
  </select>
  <span id="nq-count" style="font-size:.82rem;color:#66bb6a;margin-left:8px;"></span>
</div>
<div id="nq-board" style="margin-bottom:10px;display:inline-block;"></div>
<div id="nq-st" class="demo-status">Press Run to watch backtracking place the queens.</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runNQueens(parseInt(document.getElementById('nq-n').value))">▶ Run Backtracking</button>
  <button class="demo-btn" onclick="Demos.resetNQueens()">↺ Reset</button>
</div>
<div class="demo-log" id="nq-log" style="max-height:120px;"></div>`;
}

/* ================================================================
   DEMO: BRANCH AND BOUND (0/1 KNAPSACK)
================================================================ */
function buildBranchBound(): string {
  return `
<p class="demo-intro">Branch and Bound solves 0/1 Knapsack optimally. At each node it computes an optimistic bound — if the bound can't beat the best found, the branch is pruned.</p>
<p style="font-size:.82rem;color:rgba(255,255,255,.6);margin-bottom:10px;">Capacity = 15. Items: (value/weight) — A:10/5, B:6/4, C:12/6, D:8/3, E:5/2</p>
<div id="bnb-best" style="font-size:.9rem;color:#ffd740;margin-bottom:8px;">Best value found: 0</div>
<div id="bnb-st" class="demo-status">Press Run to watch Branch and Bound explore the solution tree.</div>
<div class="demo-controls">
  <button class="demo-btn primary" onclick="Demos.runBnB()">▶ Run Branch &amp; Bound</button>
  <button class="demo-btn" onclick="Demos.resetBnB()">↺ Reset</button>
</div>
<div class="demo-log" id="bnb-log" style="max-height:200px;"></div>`;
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
      l.setAttribute('stroke','rgba(30,15,0,.2)');l.setAttribute('stroke-width','2');
      svg.appendChild(l);
    });
    G_NODES.forEach(n=>{
      const g=document.createElementNS(ns,'g');
      const c=document.createElementNS(ns,'circle');
      c.setAttribute('cx',String(n.x));c.setAttribute('cy',String(n.y));c.setAttribute('r','16');
      c.setAttribute('fill','rgba(30,15,0,.07)');c.setAttribute('stroke','rgba(255,255,255,.3)');
      c.setAttribute('stroke-width','2');c.id=`${type}-n-${n.id}`;
      const t=document.createElementNS(ns,'text');
      t.setAttribute('x',String(n.x));t.setAttribute('y',String(n.y+5));t.setAttribute('text-anchor','middle');
      t.setAttribute('fill','#1e0f00');t.setAttribute('font-size','13');t.setAttribute('font-family','Fredoka One,sans-serif');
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
      if(nc){nc.setAttribute('fill',type==='dfs'?'#2979b0':'#2d7a3a');}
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
    const poly=document.createElementNS(ns,'polygon');poly.setAttribute('points','0 0, 6 3, 0 6');poly.setAttribute('fill','rgba(30,15,0,.35)');
    marker.appendChild(poly);defs.appendChild(marker);svg.appendChild(defs);
    TOPO_EDGES.forEach(([a,b])=>{
      const l=document.createElementNS(ns,'line');
      l.setAttribute('x1',String(pos[a].x+16));l.setAttribute('y1',String(pos[a].y));
      l.setAttribute('x2',String(pos[b].x-16));l.setAttribute('y2',String(pos[b].y));
      l.setAttribute('stroke','rgba(30,15,0,.25)');l.setAttribute('stroke-width','2');
      l.setAttribute('marker-end','url(#arr)');svg.appendChild(l);
    });
    TOPO_NODES.forEach((n,i)=>{
      const g=document.createElementNS(ns,'g');
      const c=document.createElementNS(ns,'circle');
      c.setAttribute('cx',String(pos[i].x));c.setAttribute('cy',String(pos[i].y));c.setAttribute('r','14');
      c.setAttribute('fill','rgba(30,15,0,.07)');c.setAttribute('stroke','rgba(30,15,0,.3)');c.setAttribute('stroke-width','2');
      c.id=`topo-n-${n.id}`;
      const t=document.createElementNS(ns,'text');
      t.setAttribute('x',String(pos[i].x));t.setAttribute('y',String(pos[i].y+5));t.setAttribute('text-anchor','middle');
      t.setAttribute('fill','#1e0f00');t.setAttribute('font-size','12');t.setAttribute('font-family','Fredoka One,sans-serif');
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
        if(nc){nc.setAttribute('fill','#c07000');}
        if(orderEl){const span=document.createElement('div');span.style.cssText='padding:4px 12px;background:rgba(180,90,0,.12);border:1px solid rgba(180,90,0,.3);border-radius:8px;font-family:Fredoka One,cursive;color:#7a3500;';span.textContent=TOPO_NODES[s.n].l;orderEl.appendChild(span);}
      }
      if(s.enqueue!==undefined){const nc=document.getElementById(`topo-n-${s.enqueue}`);if(nc)nc.setAttribute('fill','rgba(10,74,88,.2)');}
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

  /* ── Heapsort ─────────────────────────────────────────────── */
  resetHeapSort(vals: number[]): void {
    const maxV = Math.max(...vals);
    vals.forEach((v, i) => {
      const bar = document.getElementById(`hs-${i}`);
      if (bar) {
        bar.style.height = `${Math.round((v / maxV) * 120)}px`;
        const bv = bar.querySelector('.bar-val'); if (bv) bv.textContent = String(v);
        bar.className = 'sort-bar';
      }
      const txt = document.getElementById(`hsv-${i}`); if (txt) txt.textContent = String(v);
      const circ = document.querySelector(`#hsn-${i} circle`) as SVGCircleElement | null;
      if (circ) {
        circ.setAttribute('fill', '#0d47a1');
        circ.setAttribute('stroke', 'rgba(100,180,255,.5)');
      }
    });
    const st = document.getElementById('hs-st'); if (st) st.textContent = 'Press Run Heapsort.';
    const ph = document.getElementById('hs-phase'); if (ph) ph.textContent = 'Ready';
    const log = document.getElementById('hs-log'); if (log) log.innerHTML = '';
  },

  runHeapSort(origVals: number[]): void {
    this.resetHeapSort(origVals);
    const arr = [...origVals];
    const n = arr.length;
    const maxV = Math.max(...arr);
    const barH = (v: number) => `${Math.round((v / maxV) * 120)}px`;

    type HStep = { arr: number[]; cmp: number[]; srt: number[]; swap: boolean; phase: string; msg: string };
    const steps: HStep[] = [];
    const upd = (cmp: number[], srt: number[], phase: string, msg: string, swap = false) =>
      steps.push({ arr: [...arr], cmp, srt, swap, phase, msg });

    const sorted = (size: number) => Array.from({ length: n - size }, (_, i) => n - 1 - i);

    const heapify = (size: number, root: number) => {
      let largest = root;
      const l = 2 * root + 1, r = 2 * root + 2;
      const cmpSet = [root, l, r].filter(x => x < size);
      upd(cmpSet, sorted(size), 'Build Heap', `Heapify node ${root}: comparing with children`);
      if (l < size && arr[l] > arr[largest]) largest = l;
      if (r < size && arr[r] > arr[largest]) largest = r;
      if (largest !== root) {
        upd([root, largest], sorted(size), 'Build Heap', `Swap ${arr[root]} ↔ ${arr[largest]}`, true);
        [arr[root], arr[largest]] = [arr[largest], arr[root]];
        upd([root, largest], sorted(size), 'Build Heap', `→ ${arr[root]} now at node ${root}`, false);
        heapify(size, largest);
      }
    };

    upd([], sorted(n), 'Build Heap', 'Heapifying from last non-leaf node downward...');
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
    upd([], sorted(n), 'Extract Max', '✓ Max-heap ready — root is always the largest!');

    for (let size = n - 1; size > 0; size--) {
      upd([0, size], sorted(size), 'Extract Max', `Extract root (${arr[0]}) → place at index ${size}`, true);
      [arr[0], arr[size]] = [arr[size], arr[0]];
      upd([0], sorted(size - 1 + 1), 'Extract Max', `${arr[size]} locked in place. Re-heapify...`);
      heapify(size, 0);
    }
    steps.push({ arr: [...arr], cmp: [], srt: Array.from({ length: n }, (_, i) => i), swap: false, phase: 'Done ✓', msg: 'Array fully sorted!' });

    // Color palette
    const C = {
      idle:    ['#0d47a1', 'rgba(100,180,255,.5)'],
      cmp:     ['#e65100', '#ffcc02'],
      swap:    ['#b71c1c', '#ff8a80'],
      srt:     ['#1b5e20', 'rgba(100,200,100,.4)'],
    };
    const applyNode = (i: number, col: string[]) => {
      const circ = document.querySelector(`#hsn-${i} circle`) as SVGCircleElement | null;
      if (circ) { circ.setAttribute('fill', col[0]); circ.setAttribute('stroke', col[1]); }
    };

    let si = 0;
    const play = () => {
      if (si >= steps.length) return;
      const s = steps[si++];

      s.arr.forEach((v, i) => {
        // Update bar
        const bar = document.getElementById(`hs-${i}`);
        if (bar) {
          bar.style.height = barH(v);
          const bv = bar.querySelector('.bar-val'); if (bv) bv.textContent = String(v);
          bar.className = 'sort-bar';
          if (s.srt.includes(i))                      bar.classList.add('sorted');
          else if (s.swap && s.cmp.includes(i))        bar.classList.add('swapping');
          else if (s.cmp.includes(i))                  bar.classList.add('comparing');
        }
        // Update tree node label
        const txt = document.getElementById(`hsv-${i}`); if (txt) txt.textContent = String(v);
        // Update tree node color
        if (s.srt.includes(i))                         applyNode(i, C.srt);
        else if (s.swap && s.cmp.includes(i))           applyNode(i, C.swap);
        else if (s.cmp.includes(i))                     applyNode(i, C.cmp);
        else                                             applyNode(i, C.idle);
      });

      const ph = document.getElementById('hs-phase'); if (ph) ph.textContent = s.phase;
      const st = document.getElementById('hs-st');   if (st) st.textContent  = s.msg;
      const log = document.getElementById('hs-log');
      if (log && s.msg) {
        const ln = document.createElement('div');
        ln.className = 'log-line' + (s.swap ? ' log-hi' : s.phase === 'Done ✓' ? ' log-ok' : '');
        ln.textContent = s.msg;
        log.appendChild(ln);
        log.scrollTop = log.scrollHeight;
      }
      setTimeout(play, 340);
    };
    play();
  },

  /* ── MST (Prim's / Kruskal's) ─────────────────────────────── */
  initMSTGraph(type: string): void {
    const svgId = type === 'prim' ? 'prim-svg' : 'krl-svg';
    const svg = document.getElementById(svgId); if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    const W = 400, H = 220;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

    MST_EDGES.forEach(([a, b, w]) => {
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', String(MST_NODES[a].x)); line.setAttribute('y1', String(MST_NODES[a].y));
      line.setAttribute('x2', String(MST_NODES[b].x)); line.setAttribute('y2', String(MST_NODES[b].y));
      line.setAttribute('stroke', 'rgba(255,255,255,.2)'); line.setAttribute('stroke-width', '2');
      line.id = `${type}-e-${a}-${b}`;
      svg.appendChild(line);
      const mx = (MST_NODES[a].x + MST_NODES[b].x) / 2, my = (MST_NODES[a].y + MST_NODES[b].y) / 2;
      const wt = document.createElementNS(ns, 'text');
      wt.setAttribute('x', String(mx)); wt.setAttribute('y', String(my - 4));
      wt.setAttribute('text-anchor', 'middle'); wt.setAttribute('fill', 'rgba(255,255,255,.5)');
      wt.setAttribute('font-size', '11'); wt.textContent = String(w);
      svg.appendChild(wt);
      void w;
    });

    MST_NODES.forEach(n => {
      const g = document.createElementNS(ns, 'g');
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', String(n.x)); c.setAttribute('cy', String(n.y)); c.setAttribute('r', '18');
      c.setAttribute('fill', 'rgba(255,255,255,.08)'); c.setAttribute('stroke', 'rgba(255,255,255,.3)'); c.setAttribute('stroke-width', '2');
      c.id = `${type}-n-${n.id}`;
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', String(n.x)); t.setAttribute('y', String(n.y + 5)); t.setAttribute('text-anchor', 'middle');
      t.setAttribute('fill', '#fff'); t.setAttribute('font-size', '13'); t.setAttribute('font-family', 'Fredoka One,sans-serif');
      t.textContent = n.l; g.appendChild(c); g.appendChild(t); svg.appendChild(g);
    });

    const cost = document.getElementById(`${type === 'prim' ? 'prim' : 'krl'}-cost`);
    if (cost) cost.textContent = 'Total MST cost: —';
    const st = document.getElementById(`${type === 'prim' ? 'prim' : 'krl'}-st`);
    if (st) st.textContent = 'Press Run.';
    const log = document.getElementById(`${type === 'prim' ? 'prim' : 'krl'}-log`);
    if (log) log.innerHTML = '';
  },

  runMST(type: string): void {
    this.initMSTGraph(type);
    const pid = type === 'prim' ? 'prim' : 'krl';
    const steps: {edge: [number,number]; cost: number; msg: string; total: number}[] = [];
    const mst: [number,number][] = [];
    let totalCost = 0;

    if (type === 'prim') {
      const inTree = new Set<number>([0]);
      while (inTree.size < MST_NODES.length) {
        let best: [number,number,number] | null = null;
        MST_EDGES.forEach(([a,b,w]) => {
          if ((inTree.has(a) && !inTree.has(b)) || (inTree.has(b) && !inTree.has(a))) {
            if (!best || w < best[2]) best = [a,b,w];
          }
        });
        if (!best) break;
        const [a,b,w] = best as [number,number,number];
        inTree.add(inTree.has(a) ? b : a);
        mst.push([a,b]); totalCost += w;
        steps.push({ edge:[a,b], cost:w, msg:`Add edge ${MST_NODES[a].l}–${MST_NODES[b].l} (cost ${w}) — cheapest connection to tree`, total:totalCost });
      }
    } else {
      const parent = MST_NODES.map((_,i) => i);
      const find = (x: number): number => parent[x] === x ? x : (parent[x] = find(parent[x]));
      const union = (a: number, b: number) => { parent[find(a)] = find(b); };
      const sorted = [...MST_EDGES].sort((a,b) => a[2]-b[2]);
      sorted.forEach(([a,b,w]) => {
        if (find(a) !== find(b)) {
          union(a,b); mst.push([a,b]); totalCost += w;
          steps.push({ edge:[a,b], cost:w, msg:`Edge ${MST_NODES[a].l}–${MST_NODES[b].l} (cost ${w}) — connects different components`, total:totalCost });
        } else {
          steps.push({ edge:[-1,-1], cost:0, msg:`Skip ${MST_NODES[a].l}–${MST_NODES[b].l} (cost ${w}) — would create a cycle`, total:totalCost });
        }
      });
    }

    const log = document.getElementById(`${pid}-log`);
    const st  = document.getElementById(`${pid}-st`);
    const cEl = document.getElementById(`${pid}-cost`);
    let i = 0;
    const play = () => {
      if (i >= steps.length) { if (st) st.textContent = 'MST complete!'; return; }
      const s = steps[i];
      if (s.edge[0] >= 0) {
        const [a,b] = s.edge;
        const edgeEl = document.getElementById(`${type}-e-${a}-${b}`) || document.getElementById(`${type}-e-${b}-${a}`);
        if (edgeEl) edgeEl.setAttribute('stroke', '#66bb6a'), edgeEl.setAttribute('stroke-width', '4');
        document.getElementById(`${type}-n-${a}`)?.setAttribute('fill', '#1b5e20');
        document.getElementById(`${type}-n-${b}`)?.setAttribute('fill', '#1b5e20');
      }
      if (cEl) cEl.textContent = `Total MST cost: ${s.total}`;
      if (st) st.textContent = s.msg;
      if (log) { const ln=document.createElement('div'); ln.className='log-line'+(s.edge[0]>=0?' log-ok':''); ln.textContent=s.msg; log.appendChild(ln); log.scrollTop=log.scrollHeight; }
      i++; setTimeout(play, 900);
    };
    play();
    void mst;
  },

  /* ── Dijkstra ─────────────────────────────────────────────── */
  initDijkstra(): void {
    const svg = document.getElementById('dijk-svg'); if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 420 220');

    const defs = document.createElementNS(ns, 'defs');
    const marker = document.createElementNS(ns, 'marker');
    marker.setAttribute('id','dijk-arr');marker.setAttribute('markerWidth','8');marker.setAttribute('markerHeight','8');
    marker.setAttribute('refX','6');marker.setAttribute('refY','3');marker.setAttribute('orient','auto');
    const poly = document.createElementNS(ns,'polygon'); poly.setAttribute('points','0 0,6 3,0 6'); poly.setAttribute('fill','rgba(255,255,255,.3)');
    marker.appendChild(poly); defs.appendChild(marker); svg.appendChild(defs);

    DIJK_EDGES.forEach(([a,b,w]) => {
      const line = document.createElementNS(ns,'line');
      line.setAttribute('x1',String(DIJK_NODES[a].x)); line.setAttribute('y1',String(DIJK_NODES[a].y));
      line.setAttribute('x2',String(DIJK_NODES[b].x)); line.setAttribute('y2',String(DIJK_NODES[b].y));
      line.setAttribute('stroke','rgba(255,255,255,.2)'); line.setAttribute('stroke-width','1.5');
      line.setAttribute('marker-end','url(#dijk-arr)');
      line.id = `dijk-e-${a}-${b}`; svg.appendChild(line);
      const mx=(DIJK_NODES[a].x+DIJK_NODES[b].x)/2, my=(DIJK_NODES[a].y+DIJK_NODES[b].y)/2;
      const wt=document.createElementNS(ns,'text');
      wt.setAttribute('x',String(mx)); wt.setAttribute('y',String(my-4));
      wt.setAttribute('text-anchor','middle'); wt.setAttribute('fill','rgba(255,255,255,.5)');
      wt.setAttribute('font-size','10'); wt.textContent=String(w); svg.appendChild(wt);
      void w;
    });

    DIJK_NODES.forEach(n => {
      const g=document.createElementNS(ns,'g');
      const c=document.createElementNS(ns,'circle');
      c.setAttribute('cx',String(n.x)); c.setAttribute('cy',String(n.y)); c.setAttribute('r','16');
      c.setAttribute('fill','rgba(255,255,255,.08)'); c.setAttribute('stroke','rgba(255,255,255,.3)'); c.setAttribute('stroke-width','2');
      c.id=`dijk-n-${n.id}`;
      const t=document.createElementNS(ns,'text');
      t.setAttribute('x',String(n.x)); t.setAttribute('y',String(n.y+5)); t.setAttribute('text-anchor','middle');
      t.setAttribute('fill','#fff'); t.setAttribute('font-size','12'); t.setAttribute('font-family','Fredoka One,sans-serif');
      t.textContent=n.l; g.appendChild(c); g.appendChild(t); svg.appendChild(g);
    });

    const tbl = document.getElementById('dijk-table');
    if (tbl) tbl.innerHTML = '<div style="color:rgba(255,255,255,.5);margin-bottom:4px;">Distance table</div>' +
      DIJK_NODES.map(n=>`<div id="dijk-d-${n.id}">${n.l}: ∞</div>`).join('');
    const st = document.getElementById('dijk-st'); if (st) st.textContent = 'Press Run.';
    const log = document.getElementById('dijk-log'); if (log) log.innerHTML = '';
  },

  runDijkstra(): void {
    this.initDijkstra();
    const INF = 1e9;
    const dist: number[] = DIJK_NODES.map((_,i) => i===0 ? 0 : INF);
    const settled = new Set<number>();
    const adj: {to:number;w:number}[][] = DIJK_NODES.map(()=>[]);
    DIJK_EDGES.forEach(([a,b,w]) => { adj[a].push({to:b,w}); adj[b].push({to:a,w}); });
    const steps: {settle:number; updates:{node:number;newDist:number}[]; msg:string}[] = [];

    while (settled.size < DIJK_NODES.length) {
      let u = -1, minD = INF;
      DIJK_NODES.forEach((_,i) => { if (!settled.has(i) && dist[i] < minD) { minD=dist[i]; u=i; } });
      if (u < 0) break;
      settled.add(u);
      const updates: {node:number;newDist:number}[] = [];
      adj[u].forEach(({to,w}) => {
        if (!settled.has(to) && dist[u]+w < dist[to]) { dist[to]=dist[u]+w; updates.push({node:to,newDist:dist[to]}); }
      });
      steps.push({ settle:u, updates, msg:`Settle ${DIJK_NODES[u].l} (dist=${dist[u]})` });
    }

    const log = document.getElementById('dijk-log'), st = document.getElementById('dijk-st');
    let i = 0;
    const play = () => {
      if (i >= steps.length) { if(st) st.textContent='All shortest paths found!'; return; }
      const s = steps[i];
      document.getElementById(`dijk-n-${s.settle}`)?.setAttribute('fill','#29b6f6');
      const dEl = document.getElementById(`dijk-d-${s.settle}`);
      if (dEl) dEl.style.color = '#29b6f6';
      s.updates.forEach(({node,newDist}) => {
        const d=document.getElementById(`dijk-d-${node}`);
        if(d){ d.textContent=`${DIJK_NODES[node].l}: ${newDist}`; d.style.color='#ffd740'; }
      });
      if (st) st.textContent = s.msg;
      if (log) { const ln=document.createElement('div'); ln.className='log-line'; ln.textContent=s.msg + (s.updates.length?' → updated '+s.updates.map(u=>`${DIJK_NODES[u.node].l}=${u.newDist}`).join(', '):''); log.appendChild(ln); log.scrollTop=log.scrollHeight; }
      i++; setTimeout(play, 800);
    };
    play();
  },

  /* ── Huffman Coding ───────────────────────────────────────── */
  runHuffman(text: string): void {
    if (!text) return;
    const freqMap = new Map<string,number>();
    for (const ch of text.toUpperCase()) freqMap.set(ch, (freqMap.get(ch)||0)+1);
    const freq = [...freqMap.entries()].sort((a,b)=>b[1]-a[1]);

    const freqEl = document.getElementById('huff-freq');
    if (freqEl) {
      freqEl.innerHTML = '<div style="font-size:.78rem;color:rgba(42,20,0,.5);margin-bottom:4px;">Frequencies:</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        freq.map(([ch,f])=>`<span style="background:rgba(42,20,0,.08);border:1px solid rgba(42,20,0,.15);border-radius:6px;padding:3px 8px;font-family:monospace;font-size:.85rem;color:rgba(42,20,0,.85);">${ch}:${f}</span>`).join('') +
        '</div>';
    }

    interface HNode { ch:string; f:number; l?:HNode; r?:HNode; }
    let heap: HNode[] = freq.map(([ch,f])=>({ch,f}));
    while (heap.length > 1) {
      heap.sort((a,b)=>a.f-b.f);
      const l=heap.shift()!, r=heap.shift()!;
      heap.push({ch:'',f:l.f+r.f,l,r});
    }
    const root = heap[0];
    const codes = new Map<string,string>();
    const walk = (node: HNode, code: string) => {
      if (!node.l && !node.r) { codes.set(node.ch, code||'0'); return; }
      if (node.l) walk(node.l, code+'0');
      if (node.r) walk(node.r, code+'1');
    };
    walk(root, '');

    const sorted = [...codes.entries()].sort((a,b)=>a[1].length-b[1].length);
    const codesEl = document.getElementById('huff-codes');
    if (codesEl) {
      codesEl.innerHTML = '<div style="font-size:.78rem;color:rgba(42,20,0,.5);margin-bottom:4px;">Huffman codes:</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        sorted.map(([ch,code])=>`<span style="background:rgba(42,20,0,.08);border:1px solid rgba(42,20,0,.15);border-radius:6px;padding:3px 8px;font-family:monospace;font-size:.85rem;color:rgba(42,20,0,.85);">${ch}: <strong style="color:#7a5a00">${code}</strong></span>`).join('') +
        '</div>';
    }

    const fixed = 8 * text.length;
    let huffBits = 0;
    for (const ch of text.toUpperCase()) huffBits += (codes.get(ch)||'').length;
    const pct = Math.round((1 - huffBits/fixed)*100);

    const resEl = document.getElementById('huff-result');
    if (resEl) {
      resEl.innerHTML =
        `<div>Fixed-length encoding: <strong>${fixed} bits</strong> (8 bits × ${text.length} chars)</div>` +
        `<div>Huffman encoding:      <strong style="color:#1a5c2a">${huffBits} bits</strong></div>` +
        `<div>Compression:           <strong style="color:#7a5a00">${pct}% smaller</strong></div>`;
    }
  },

  /* ── N-Queens (Backtracking) ──────────────────────────────── */
  resetNQueens(): void {
    const nEl = document.getElementById('nq-n') as HTMLSelectElement | null;
    const n = parseInt(nEl?.value || '4');
    const board = document.getElementById('nq-board');
    if (board) {
      const cell = 36;
      board.innerHTML = `<table style="border-collapse:collapse;">` +
        Array.from({length:n}, (_,r) =>
          `<tr>${Array.from({length:n}, (_,c) =>
            `<td id="nq-${r}-${c}" style="width:${cell}px;height:${cell}px;background:${(r+c)%2?'rgba(255,255,255,.08)':'rgba(255,255,255,.03)'};border:1px solid rgba(255,255,255,.1);text-align:center;font-size:1.1rem;line-height:${cell}px;"></td>`
          ).join('')}</tr>`
        ).join('') + `</table>`;
    }
    const cnt = document.getElementById('nq-count'); if (cnt) cnt.textContent = '';
    const st = document.getElementById('nq-st'); if (st) st.textContent = 'Press Run Backtracking.';
    const log = document.getElementById('nq-log'); if (log) log.innerHTML = '';
  },

  runNQueens(n: number): void {
    this.resetNQueens();
    const steps: {row:number; col:number; action:'place'|'remove'|'prune'; msg:string; solutions:number}[] = [];
    let solutions = 0;
    const cols = new Set<number>(), diag1 = new Set<number>(), diag2 = new Set<number>();
    const board: number[] = [];

    const solve = (row: number) => {
      if (row === n) { solutions++; steps.push({row:-1,col:-1,action:'place',msg:`✓ Solution #${solutions} found!`,solutions}); return; }
      for (let col = 0; col < n; col++) {
        if (cols.has(col)||diag1.has(row-col)||diag2.has(row+col)) {
          steps.push({row,col,action:'prune',msg:`Prune (${row},${col}) — conflict detected`,solutions});
          continue;
        }
        cols.add(col); diag1.add(row-col); diag2.add(row+col); board[row]=col;
        steps.push({row,col,action:'place',msg:`Place queen at (${row},${col})`,solutions});
        solve(row+1);
        cols.delete(col); diag1.delete(row-col); diag2.delete(row+col);
        steps.push({row,col,action:'remove',msg:`Remove queen at (${row},${col}) — backtrack`,solutions});
      }
    };
    solve(0);

    const cnt = document.getElementById('nq-count');
    const st = document.getElementById('nq-st');
    const log = document.getElementById('nq-log');
    const queenState: (number|null)[] = Array(n).fill(null);
    let i = 0, shown = 0;
    const LIMIT = 120;
    const play = () => {
      if (i >= steps.length || shown >= LIMIT) {
        if (cnt) cnt.textContent = `${solutions} solution(s) found`;
        if (st) st.textContent = `Complete! ${solutions} solution(s) for N=${n}.`;
        return;
      }
      const s = steps[i];
      if (s.action === 'place' && s.row >= 0) {
        queenState[s.row] = s.col;
        const cell = document.getElementById(`nq-${s.row}-${s.col}`); if (cell) cell.textContent = '♛';
      } else if (s.action === 'remove') {
        if (queenState[s.row] === s.col) { queenState[s.row] = null; const cell = document.getElementById(`nq-${s.row}-${s.col}`); if (cell) cell.textContent = ''; }
      }
      if (st) st.textContent = s.msg;
      if (log && s.action !== 'prune') {
        const ln = document.createElement('div'); ln.className='log-line'+(s.msg.startsWith('✓')?' log-ok':'');
        ln.textContent = s.msg; log.appendChild(ln); log.scrollTop = log.scrollHeight;
      }
      i++; shown++;
      setTimeout(play, s.action==='prune'?60:260);
    };
    play();
    void board;
  },

  /* ── Branch and Bound (0/1 Knapsack) ─────────────────────── */
  resetBnB(): void {
    const best = document.getElementById('bnb-best'); if (best) best.textContent = 'Best value found: 0';
    const st = document.getElementById('bnb-st'); if (st) st.textContent = 'Press Run Branch & Bound.';
    const log = document.getElementById('bnb-log'); if (log) log.innerHTML = '';
  },

  runBnB(): void {
    this.resetBnB();
    const items = [{name:'A',v:10,w:5},{name:'B',v:6,w:4},{name:'C',v:12,w:6},{name:'D',v:8,w:3},{name:'E',v:5,w:2}];
    const CAP = 15;
    items.sort((a,b)=>(b.v/b.w)-(a.v/a.w));

    const bound = (idx:number, curW:number, curV:number): number => {
      let remW=CAP-curW, b=curV;
      for (let i=idx; i<items.length&&remW>0; i++) {
        if (items[i].w<=remW){b+=items[i].v;remW-=items[i].w;}
        else{b+=items[i].v*(remW/items[i].w);remW=0;}
      }
      return b;
    };

    let bestVal = 0;
    const steps: {msg:string; bestVal:number; pruned?:boolean}[] = [];

    const bnb = (idx:number, curW:number, curV:number, taken:string[]) => {
      if (curW > CAP) { steps.push({msg:`✗ Weight ${curW} > cap (${CAP}) — prune`,bestVal,pruned:true}); return; }
      if (curV > bestVal) { bestVal=curV; steps.push({msg:`★ New best: ${bestVal} (items: [${taken.join(',')||'none'}])`,bestVal}); }
      if (idx >= items.length) return;
      const b = bound(idx, curW, curV);
      if (b <= bestVal) { steps.push({msg:`⊘ Bound ${b.toFixed(1)} ≤ best ${bestVal} — prune branch at item ${items[idx].name}`,bestVal,pruned:true}); return; }
      const it=items[idx];
      steps.push({msg:`Include ${it.name} (v=${it.v},w=${it.w}) → weight=${curW+it.w}`,bestVal});
      bnb(idx+1, curW+it.w, curV+it.v, [...taken,it.name]);
      steps.push({msg:`Exclude ${it.name} → try without`,bestVal});
      bnb(idx+1, curW, curV, taken);
    };
    bnb(0, 0, 0, []);

    const bestEl = document.getElementById('bnb-best');
    const st = document.getElementById('bnb-st');
    const log = document.getElementById('bnb-log');
    let i = 0;
    const play = () => {
      if (i >= steps.length) { if(st) st.textContent=`Optimal value: ${bestVal} ✓`; return; }
      const s = steps[i];
      if (bestEl) bestEl.textContent = `Best value found: ${s.bestVal}`;
      if (st) st.textContent = s.msg;
      if (log) {
        const ln=document.createElement('div');
        ln.className='log-line'+(s.msg.startsWith('★')?' log-ok':s.pruned?' log-hi':'');
        ln.textContent=s.msg; log.appendChild(ln); log.scrollTop=log.scrollHeight;
      }
      i++; setTimeout(play, s.pruned?150:400);
    };
    play();
  },

} satisfies DemosAPI;
