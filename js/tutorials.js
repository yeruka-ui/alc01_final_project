/* ================================================================
   TUTORIALS.JS — Step-by-step algorithm walkthroughs
   Shown directly on the background, no popup box.
   Each algorithm has 4-6 baby-friendly steps.
================================================================ */

'use strict';

/* ── Visual helpers ─────────────────────────────────────────── */
const box  = (n, cls='') => `<div class="tut-box ${cls}">${n}</div>`;
const bar  = (h, n, cls='') => `<div class="tut-bar ${cls}" style="height:${h}px">${n}</div>`;
const node = (l, cls='') => `<div class="tut-node ${cls}">${l}</div>`;
const edge = () => `<div class="tut-edge"></div>`;
const arr  = (dir='→') => `<div class="tut-arrow">${dir}</div>`;
const row  = (...items) => `<div class="tut-row">${items.join('')}</div>`;
const lbl  = t => `<div class="tut-label">${t}</div>`;

/* ================================================================
   TUTORIAL DATA
   Each entry: { icon, caption, visual }
================================================================ */
const TUTORIALS = {

  /* ── GCD ─────────────────────────────────────────────────── */
  'gcd': [
    {
      icon: '#',
      caption: 'We have <strong>two numbers</strong>. We want to find the <strong>biggest number</strong> that divides both of them evenly. That\'s called the <hi>Greatest Common Divisor</hi>!',
      visual: row(box(24,'big'), lbl('and'), box(18,'big')),
    },
    {
      icon: '÷',
      caption: '<strong>Euclid\'s trick:</strong> Divide the bigger number by the smaller one. Keep the <hi>remainder</hi>!',
      visual: row(box(24), arr(), box('24 ÷ 18 = 1 r <strong>6</strong>','active big')),
    },
    {
      icon: '↻',
      caption: 'Now make the old smaller number the <strong>new big</strong>, and the remainder the <strong>new small</strong>. Do it again!',
      visual: row(box(18), arr(), box('18 ÷ 6 = 3 r <strong>0</strong>','active big')),
    },
    {
      icon: '✓',
      caption: 'When the remainder is <ok>zero</ok>... stop! The last number we divided by is the <strong>GCD</strong>!',
      visual: row(box('GCD', 'found big'), arr('='), box(6, 'found big')),
    },
    {
      icon: '≤',
      caption: '<strong>Consecutive Checker</strong> does it differently — it tries every number from the smallest downward until one divides both evenly. Slower, but simpler!',
      visual: row(box(6,'active'), box(5,'dim'), box(4,'dim'), box(3,'dim'), box(2,'dim'), box(1,'dim')),
    },
  ],

  /* ── MAX ELEMENT ─────────────────────────────────────────── */
  'max-element': [
    {
      icon: '◉',
      caption: 'We have a list of numbers. We want to find the <strong>biggest one</strong>!',
      visual: row(box(3), box(7), box(1), box(9), box(4)),
    },
    {
      icon: '▸',
      caption: 'Start by saying the <strong>first number</strong> is the biggest. We\'ll call it <hi>MaxVal</hi>.',
      visual: row(box(3,'active'), box(7), box(1), box(9), box(4)) + lbl('MaxVal = 3'),
    },
    {
      icon: '→',
      caption: 'Look at the <strong>next number</strong>. Is it bigger than MaxVal? YES! So update MaxVal!',
      visual: row(box(3,'sorted'), box(7,'active'), box(1), box(9), box(4)) + lbl('MaxVal = 7  ↑ updated!'),
    },
    {
      icon: '⟳',
      caption: 'Keep going through every number. If it\'s bigger — <ok>update</ok>! If not — <warn>skip</warn>!',
      visual: row(box(3,'sorted'), box(7,'sorted'), box(1,'sorted'), box(9,'active'), box(4)) + lbl('MaxVal = 9  ↑ updated!'),
    },
    {
      icon: '★',
      caption: 'After checking ALL numbers, <hi>MaxVal</hi> holds the biggest one. Done in just <strong>n−1 comparisons</strong>!',
      visual: row(box(3,'sorted'), box(7,'sorted'), box(1,'sorted'), box(9,'found'), box(4,'sorted')) + lbl('Max = 9 ✓'),
    },
  ],

  /* ── FACTORIAL ───────────────────────────────────────────── */
  'factorial': [
    {
      icon: 'n!',
      caption: '<strong>Factorial</strong> means multiply a number by every smaller number down to 1. Like 4! = 4 × 3 × 2 × 1!',
      visual: row(box('4!','big active')),
    },
    {
      icon: '↳',
      caption: 'To solve 4!, we ask: <hi>"what is 3!"</hi> first. Then multiply! This is called <strong>recursion</strong> — a function calling itself!',
      visual: row(box('4!','active'), arr(), box('4 × 3!','active')),
    },
    {
      icon: '⊃',
      caption: 'Each call asks the one below it. Like nesting dolls! Eventually we reach <strong>0! = 1</strong> — that\'s the base case that stops it!',
      visual: row(box('4!'), arr(), box('3!'), arr(), box('2!'), arr(), box('1!'), arr(), box('0!=1','found')),
    },
    {
      icon: '↩',
      caption: 'Now the answers travel <strong>back up</strong>! 1×1=1, 2×1=2, 3×2=6, 4×6=<ok>24</ok>!',
      visual: row(box('4!','active'), arr('='), box(24,'found big')),
    },
    {
      icon: '!',
      caption: 'Factorial grows <warn>very fast</warn>! 10! = 3,628,800. 20! has 19 digits! Each new number multiplies everything before it.',
      visual: row(box('5!'), arr('='), box(120), arr(), box('10!'), arr('='), box('3.6M','warn')),
    },
  ],

  /* ── TOWER OF HANOI ──────────────────────────────────────── */
  'hanoi': [
    {
      icon: 'Π',
      caption: 'Three pegs. A stack of disks on the left peg. Goal: move <strong>all disks</strong> to the right peg!',
      visual: `<div class="tut-row" style="align-items:flex-end;gap:24px;">
        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
          <div class="tut-box sorted" style="width:80px">3</div>
          <div class="tut-box sorted" style="width:60px">2</div>
          <div class="tut-box sorted" style="width:40px">1</div>
          ${lbl('A')}
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;">${lbl('B')}</div>
        <div style="display:flex;flex-direction:column;align-items:center;">${lbl('C')}</div>
      </div>`,
    },
    {
      icon: '⊢',
      caption: '<strong>Rule 1:</strong> Only move <hi>one disk at a time</hi>.',
      visual: row(box('TOP disk','active'), arr('→'), box('any peg','')),
    },
    {
      icon: '✗',
      caption: '<strong>Rule 2:</strong> You can <warn>NEVER</warn> place a bigger disk on top of a smaller one!',
      visual: row(box('BIG','swap'), arr('→'), box('small','active')) + lbl('❌ NOT ALLOWED!'),
    },
    {
      icon: '∴',
      caption: 'The trick: to move N disks, first move N−1 disks to the <hi>middle peg</hi>, move the big disk over, then move the N−1 disks again!',
      visual: row(box('N-1','active'), arr('→'), box('mid',''), box('',''), arr('→'), box('N-1','found')),
    },
    {
      icon: '↑',
      caption: 'It takes <strong>2ⁿ − 1 moves</strong> total. 3 disks = 7 moves. 10 disks = 1,023 moves. 64 disks = <warn>18 quintillion</warn> moves!',
      visual: row(box('3 disks'), arr('='), box('7 moves','active'), box('10 disks'), arr('='), box('1023','warn')),
    },
  ],

  /* ── SELECTION SORT ──────────────────────────────────────── */
  'selection-sort': [
    {
      icon: '⊙',
      caption: '<strong>Selection Sort:</strong> Find the <hi>smallest</hi> number in the whole list. Put it first!',
      visual: row(box(5), box(3,'active'), box(8), box(1,'found'), box(6)) + lbl('Found minimum: 1'),
    },
    {
      icon: '↻',
      caption: 'Swap the smallest with whatever is at the front!',
      visual: row(box(1,'found'), box(3), box(8), box(5,'swap'), box(6)) + lbl('1 swapped to front ✓'),
    },
    {
      icon: '→',
      caption: 'Now ignore the sorted front. Find the <hi>next smallest</hi> in the rest!',
      visual: row(box(1,'sorted'), box(3,'found'), box(8), box(5), box(6)) + lbl('Next smallest: 3'),
    },
    {
      icon: '⟳',
      caption: 'Keep repeating — find minimum, swap to front, move the sorted boundary forward!',
      visual: row(box(1,'sorted'), box(3,'sorted'), box(5,'sorted'), box(6,'active'), box(8)) + lbl('Almost there...'),
    },
    {
      icon: '✓',
      caption: 'After n−1 rounds, everything is sorted! Selection Sort always does <strong>the same number of steps</strong> no matter what.',
      visual: row(box(1,'sorted'), box(3,'sorted'), box(5,'sorted'), box(6,'sorted'), box(8,'sorted')),
    },
  ],

  /* ── BUBBLE SORT ─────────────────────────────────────────── */
  'bubble-sort': [
    {
      icon: '○',
      caption: '<strong>Bubble Sort:</strong> Compare two neighbors at a time. If the left is bigger — <hi>swap them</hi>!',
      visual: row(box(5,'active'), box(3,'active'), box(8), box(1), box(6)) + lbl('5 > 3 → SWAP!'),
    },
    {
      icon: '→',
      caption: 'After swapping, move one step right and compare the next pair!',
      visual: row(box(3,'sorted'), box(5,'active'), box(8,'active'), box(1), box(6)) + lbl('5 < 8 → no swap'),
    },
    {
      icon: '⇒',
      caption: 'After one full pass, the <strong>biggest number</strong> has bubbled all the way to the end!',
      visual: row(box(3), box(5), box(1), box(6), box(8,'found')) + lbl('8 bubbled to the end ✓'),
    },
    {
      icon: '⟳',
      caption: 'Do another pass on the rest! Each pass <hi>guarantees one more</hi> number is in its final spot.',
      visual: row(box(1), box(3), box(5), box(6,'found'), box(8,'sorted')),
    },
    {
      icon: '✓',
      caption: 'Keep going until no swaps happen in a whole pass. That means it\'s <ok>sorted</ok>!',
      visual: row(box(1,'sorted'), box(3,'sorted'), box(5,'sorted'), box(6,'sorted'), box(8,'sorted')),
    },
  ],

  /* ── INSERTION SORT ──────────────────────────────────────── */
  'insertion-sort': [
    {
      icon: '▷',
      caption: '<strong>Insertion Sort</strong> works like sorting playing cards in your hand. Pick up one card at a time and slide it into the right place!',
      visual: row(box(3,'sorted'), box('|',''), box(7,'active'), box(1), box(5), box(4)),
    },
    {
      icon: '←',
      caption: 'Take the next card (<hi>7</hi>). Compare with the sorted part. Is the card to the left bigger? NO — leave it!',
      visual: row(box(3,'sorted'), box(7,'found'), box(1), box(5), box(4)) + lbl('3 < 7 → stays here ✓'),
    },
    {
      icon: '↔',
      caption: 'Take <hi>1</hi>. Compare leftward. 7 > 1? Move 7 right. 3 > 1? Move 3 right. Insert 1 at the front!',
      visual: row(box(1,'found'), box(3,'swap'), box(7,'swap'), box(5), box(4)) + lbl('1 slid all the way left!'),
    },
    {
      icon: '⟳',
      caption: 'Repeat for every card. Each time, slide it left until you find its correct spot!',
      visual: row(box(1,'sorted'), box(3,'sorted'), box(4,'active'), box(5,'sorted'), box(7,'sorted')),
    },
    {
      icon: '✓',
      caption: 'Insertion Sort is <ok>great for small lists</ok> or lists that are nearly sorted already!',
      visual: row(box(1,'sorted'), box(3,'sorted'), box(4,'sorted'), box(5,'sorted'), box(7,'sorted')),
    },
  ],

  /* ── SEQUENTIAL SEARCH ───────────────────────────────────── */
  'sequential-search': [
    {
      icon: '⋯',
      caption: '<strong>Sequential Search:</strong> Looking for a number in a list? Check every single one, from left to right!',
      visual: row(box(42), box(17), box(73), box(5), box(88)) + lbl('Looking for: 73'),
    },
    {
      icon: '▲',
      caption: 'Is the first one <hi>42</hi> equal to 73? Nope! Move on.',
      visual: row(box(42,'swap'), box(17), box(73), box(5), box(88)) + lbl('42 ≠ 73 → skip'),
    },
    {
      icon: '▲',
      caption: 'Is <hi>17</hi> equal to 73? Nope! Keep going.',
      visual: row(box(42,'dim'), box(17,'swap'), box(73), box(5), box(88)) + lbl('17 ≠ 73 → skip'),
    },
    {
      icon: '★',
      caption: 'Is <hi>73</hi> equal to 73? <ok>YES!</ok> Found it at index 2!',
      visual: row(box(42,'dim'), box(17,'dim'), box(73,'found'), box(5), box(88)) + lbl('Found at index 2 ✓'),
    },
    {
      icon: '⚠',
      caption: 'In the <warn>worst case</warn>, the number is at the very end — or not there at all! We had to check everything. That\'s <strong>O(n)</strong>.',
      visual: row(box(42,'dim'), box(17,'dim'), box(73,'dim'), box(5,'dim'), box('?','swap')) + lbl('Worst case: check all n items'),
    },
  ],

  /* ── BINARY SEARCH ───────────────────────────────────────── */
  'binary-search': [
    {
      icon: '≡',
      caption: '<strong>Binary Search</strong> only works on a <hi>sorted list</hi>. It\'s like finding a word in a dictionary — open to the middle first!',
      visual: row(box(4,'num'), box(9,'num'), box(15,'num'), box(22,'num'), box(31,'num'), box(40,'num'), box(53,'num')) + lbl('Sorted list — looking for 31'),
    },
    {
      icon: '◎',
      caption: 'Check the <hi>middle</hi> element. Is it our number? Is it bigger or smaller?',
      visual: row(box(4,'num'), box(9,'num'), box(15,'num'), box(22,'active num'), box(31,'num'), box(40,'num'), box(53,'num')) + lbl('Middle = 22. Our target 31 > 22'),
    },
    {
      icon: '÷',
      caption: '31 is bigger than 22, so we <warn>throw away</warn> everything on the left! Half the work — gone!',
      visual: row(box(4,'dim num'), box(9,'dim num'), box(15,'dim num'), box(22,'dim num'), box(31,'num'), box(40,'num'), box(53,'num')) + lbl('Left half eliminated!'),
    },
    {
      icon: '◎',
      caption: 'Check the middle of the <hi>remaining</hi> half. Is it 31?',
      visual: row(box(31,'num'), box(40,'active num'), box(53,'num')) + lbl('Middle = 40. 31 < 40'),
    },
    {
      icon: '★',
      caption: 'Eliminate the right half. One item left — <ok>that\'s it!</ok> Found 31 in just 3 steps instead of 7!',
      visual: row(box(31,'found num')) + lbl('Found in 3 steps! O(log n) ✓'),
    },
  ],

  /* ── STRING MATCHING ─────────────────────────────────────── */
  'string-match': [
    {
      icon: '📜',
      caption: '<strong>String Matching:</strong> We have a long text and a short pattern. Find <hi>where the pattern appears</hi> in the text!',
      visual: `<div style="font-family:'Courier New',monospace;font-size:1.3rem;letter-spacing:.15em;color:#1a2a5e;">
        Text: <span style="color:#0277bd">ABRACADABRA</span><br>
        Find: <span style="color:#b45309">ABRA</span>
      </div>`,
    },
    {
      icon: '🔎',
      caption: 'Start at position 0. Line up the pattern and compare <strong>character by character</strong>.',
      visual: `<div style="font-family:'Courier New',monospace;font-size:1.4rem;letter-spacing:.2em;">
        <div style="color:#0277bd">A B R A C A D A B R A</div>
        <div style="color:#b45309">A B R A</div>
        <div style="color:#2e7d32;font-size:.9rem;margin-top:4px;">✓ ✓ ✓ ✓ — Match at position 0!</div>
      </div>`,
    },
    {
      icon: '→',
      caption: 'If any character <warn>doesn\'t match</warn>, slide the pattern one step right and try again!',
      visual: `<div style="font-family:'Courier New',monospace;font-size:1.4rem;letter-spacing:.2em;">
        <div style="color:#0277bd">A B R A C A D A B R A</div>
        <div style="color:rgba(0,0,0,.3);display:inline">_ </div><div style="color:#b45309;display:inline">A B R A</div>
        <div style="color:#c62828;font-size:.9rem;margin-top:4px;">✓ ✗ — Mismatch! Slide right.</div>
      </div>`,
    },
    {
      icon: '★',
      caption: 'Keep sliding until you find a <ok>full match</ok> or run out of text. Simple but reliable!',
      visual: `<div style="font-family:'Courier New',monospace;font-size:1.4rem;letter-spacing:.2em;">
        <div><span style="color:rgba(0,0,0,.28)">A B R A C A D </span><span style="color:#2e7d32">A B R A</span></div>
        <div style="color:rgba(0,0,0,.28)">_ _ _ _ _ _ _ </div><span style="color:#b45309">A B R A</span>
        <div style="color:#2e7d32;font-size:.9rem;margin-top:4px;">✓ ✓ ✓ ✓ — Match at position 7!</div>
      </div>`,
    },
  ],

  /* ── GRAPH BASICS ────────────────────────────────────────── */
  'graph-basics': [
    {
      icon: '⊛',
      caption: 'A <strong>Graph</strong> is a collection of <hi>nodes</hi> (circles) connected by <hi>edges</hi> (lines). Like a map of places and roads!',
      visual: row(node('A'), edge(), node('B'), edge(), node('C')) + '<br>' + row('', node('D')),
    },
    {
      icon: '≡',
      caption: 'We can write a graph as an <strong>Adjacency List</strong> — each node lists its neighbors. Great for sparse graphs!',
      visual: `<div style="font-family:'Courier New',monospace;font-size:1.1rem;text-align:left;color:#0c47a1;line-height:2.2;">
        A → [B, C]<br>B → [A, D]<br>C → [A]<br>D → [B]
      </div>`,
    },
    {
      icon: '▦',
      caption: 'Or as an <strong>Adjacency Matrix</strong> — a grid where 1 means connected, 0 means not. Fast lookups!',
      visual: `<table style="border-collapse:collapse;font-family:'Courier New',monospace;font-size:1rem;">
        <tr><td style="padding:6px 10px;color:rgba(0,0,0,.3)"> </td><td style="padding:6px 10px;color:#b45309;font-weight:700">A</td><td style="padding:6px 10px;color:#b45309;font-weight:700">B</td><td style="padding:6px 10px;color:#b45309;font-weight:700">C</td></tr>
        <tr><td style="padding:6px 10px;color:#b45309;font-weight:700">A</td><td style="padding:6px 10px;color:#1a2a5e">0</td><td style="padding:6px 10px;color:#2e7d32;font-weight:700">1</td><td style="padding:6px 10px;color:#2e7d32;font-weight:700">1</td></tr>
        <tr><td style="padding:6px 10px;color:#b45309;font-weight:700">B</td><td style="padding:6px 10px;color:#2e7d32;font-weight:700">1</td><td style="padding:6px 10px;color:#1a2a5e">0</td><td style="padding:6px 10px;color:#1a2a5e">0</td></tr>
        <tr><td style="padding:6px 10px;color:#b45309;font-weight:700">C</td><td style="padding:6px 10px;color:#2e7d32;font-weight:700">1</td><td style="padding:6px 10px;color:#1a2a5e">0</td><td style="padding:6px 10px;color:#1a2a5e">0</td></tr>
      </table>`,
    },
    {
      icon: '⊕',
      caption: 'Graphs are everywhere: <hi>social networks</hi>, <hi>GPS maps</hi>, <hi>the internet</hi>, <hi>game worlds</hi>. If things connect to other things — it\'s a graph!',
      visual: row(node('You'), edge(), node('Friend'), edge(), node('Their friend')) + '<br>' + row(node('Map A'), edge(), node('Map B')),
    },
  ],

  /* ── DFS ─────────────────────────────────────────────────── */
  'dfs': [
    {
      icon: '↙',
      caption: '<strong>Depth-First Search (DFS):</strong> Explore a graph by going as <hi>deep as possible</hi> before backtracking. Like solving a maze by always turning left!',
      visual: row(node('A','visited'), edge(), node('B'), edge(), node('C')) + '<br>' + row(node('D'), '', node('E')),
    },
    {
      icon: '↓',
      caption: 'Start at A. Go to the first neighbor — B. Then go to B\'s first neighbor — D. Keep diving!',
      visual: row(node('A','done'), edge(), node('B','done'), edge(), node('C')) + '<br>' + row(node('D','visited'), '', node('E')),
    },
    {
      icon: '↩',
      caption: 'D has no more unvisited neighbors. <hi>Backtrack</hi> to B, then visit E!',
      visual: row(node('A','done'), edge(), node('B','done'), edge(), node('C')) + '<br>' + row(node('D','done'), '', node('E','visited')),
    },
    {
      icon: '⟳',
      caption: 'Backtrack to A, then visit C. Done! DFS uses a <strong>stack</strong> (or recursion) to remember where to backtrack.',
      visual: row(node('A','done'), edge(), node('B','done'), edge(), node('C','visited')) + '<br>' + row(node('D','done'), '', node('E','done')),
    },
    {
      icon: '◇',
      caption: 'DFS is great for: finding connected components, solving mazes, detecting cycles, and topological sorting!',
      visual: row(node('A','done'), edge(), node('B','done'), edge(), node('C','done')) + '<br>' + row(node('D','done'), '', node('E','done')),
    },
  ],

  /* ── BFS ─────────────────────────────────────────────────── */
  'bfs': [
    {
      icon: '≈',
      caption: '<strong>Breadth-First Search (BFS):</strong> Explore a graph <hi>level by level</hi> — visit all neighbors first before going deeper. Like ripples in water!',
      visual: row(node('A','visited'), edge(), node('B'), edge(), node('C')) + '<br>' + row(node('D'), '', node('E')),
    },
    {
      icon: '●',
      caption: 'Visit A. Add all its neighbors (B, C) to a <strong>queue</strong>. Queue = waiting list!',
      visual: row(node('A','done'), edge(), node('B','visited'), edge(), node('C','visited')) + lbl('Queue: [B, C]'),
    },
    {
      icon: '→',
      caption: 'Process B (first in queue). Add B\'s unvisited neighbors (D, E) to the queue!',
      visual: row(node('A','done'), edge(), node('B','done'), edge(), node('C','visited')) + '<br>' + row(node('D','visited'), '', node('E','visited')) + lbl('Queue: [C, D, E]'),
    },
    {
      icon: '✓',
      caption: 'Process C, D, E in order. All visited! BFS guarantees the <ok>shortest path</ok> between two nodes.',
      visual: row(node('A','done'), edge(), node('B','done'), edge(), node('C','done')) + '<br>' + row(node('D','done'), '', node('E','done')),
    },
    {
      icon: '⊢',
      caption: 'BFS is perfect for: <hi>shortest paths</hi>, level-order traversal, and finding the nearest thing in a graph!',
      visual: row(node('A','done'), arr('1 step'), node('B','done'), arr('2 steps'), node('D','done')),
    },
  ],

  /* ── TOPO SORT ───────────────────────────────────────────── */
  'topo-sort': [
    {
      icon: '⊃',
      caption: '<strong>Topological Sort</strong> orders tasks so that every dependency comes <hi>before</hi> what needs it. Like getting dressed in the right order!',
      visual: row(box('Socks','active'), arr('→'), box('Shoes',''), box('Shirt','active'), arr('→'), box('Jacket','')),
    },
    {
      icon: '▤',
      caption: 'Each node has an <strong>in-degree</strong> — the number of arrows pointing INTO it. Nodes with in-degree 0 have no dependencies!',
      visual: row(box('A'), box('B'), arr('→'), box('C'), arr('→'), box('D')) + lbl('A and B have in-degree 0 → start here!'),
    },
    {
      icon: '▶',
      caption: 'Pick any node with in-degree 0. Output it! Then remove its outgoing edges (reduce neighbors\' in-degrees).',
      visual: row(box('A','found'), arr('→'), box('C','active')) + lbl('A is done! C\'s in-degree drops by 1'),
    },
    {
      icon: '⟳',
      caption: 'Any neighbor whose in-degree drops to 0 is now <hi>ready</hi>! Add it to the queue and repeat.',
      visual: row(box('A','sorted'), box('B','sorted'), arr('→'), box('C','found'), arr('→'), box('D','active')),
    },
    {
      icon: '✓',
      caption: 'The final order guarantees all dependencies come first. Used in <ok>build systems</ok>, <ok>course scheduling</ok>, and <ok>package managers</ok>!',
      visual: row(box('A','sorted'), arr('→'), box('B','sorted'), arr('→'), box('C','sorted'), arr('→'), box('D','sorted')),
    },
  ],

  /* ── MERGE SORT ──────────────────────────────────────────── */
  'merge-sort': [
    {
      icon: '÷',
      caption: '<strong>Mergesort:</strong> Split the list in half. Then split again. Keep splitting until every piece has just <hi>one item</hi>!',
      visual: row(box(5), box(3), box(8), box(1), box(6), box(4)),
    },
    {
      icon: '🔪',
      caption: 'A list of one item is already sorted! Now we <strong>merge</strong> pairs back together in the right order.',
      visual: row(box(3,'sorted'), box(5,'sorted'), box('|',''), box(1,'sorted'), box(8,'sorted'), box('|',''), box(4,'sorted'), box(6,'sorted')),
    },
    {
      icon: '+',
      caption: 'To merge two sorted halves: compare the fronts, take the smaller one, repeat!',
      visual: row(box(3,'active'), box(5), arr('vs'), box(1,'found'), box(8)) + lbl('1 < 3 → 1 goes first!'),
    },
    {
      icon: '□',
      caption: 'Keep merging bigger and bigger chunks until the whole list is one sorted piece!',
      visual: row(box(1,'sorted'), box(3,'sorted'), box(4,'active'), box(5,'sorted'), box(6,'active'), box(8,'sorted')),
    },
    {
      icon: '◎',
      caption: 'Mergesort always takes <strong>O(n log n)</strong> time — even in the worst case. Reliable and predictable!',
      visual: row(box(1,'sorted'), box(3,'sorted'), box(4,'sorted'), box(5,'sorted'), box(6,'sorted'), box(8,'sorted')),
    },
  ],

  /* ── QUICK SORT ──────────────────────────────────────────── */
  'quick-sort': [
    {
      icon: '▶',
      caption: '<strong>Quicksort:</strong> Pick a <hi>pivot</hi> number. Put everything <strong>smaller</strong> on the left, everything <strong>bigger</strong> on the right!',
      visual: row(box(3), box(8), box(1), box(5,'pivot'), box(6), box(2)) + lbl('Pivot = 5'),
    },
    {
      icon: '□',
      caption: 'After partitioning: everything left of 5 is less than 5. Everything right is greater!',
      visual: row(box(3,'sorted'), box(1,'sorted'), box(2,'sorted'), box(5,'pivot'), box(8,'active'), box(6,'active')) + lbl('Left < 5 | Pivot | Right > 5'),
    },
    {
      icon: '⟳',
      caption: 'Now <hi>recursively</hi> Quicksort the left half and the right half. Divide and conquer!',
      visual: row(box(1,'found'), box(2,'sorted'), box(3,'sorted'), box(5,'pivot'), box(6,'found'), box(8,'sorted')),
    },
    {
      icon: '✓',
      caption: 'When all sub-lists have one item, everything is sorted! No merging needed — it\'s sorted <ok>in place</ok>!',
      visual: row(box(1,'sorted'), box(2,'sorted'), box(3,'sorted'), box(5,'sorted'), box(6,'sorted'), box(8,'sorted')),
    },
    {
      icon: '!',
      caption: 'Quicksort is fast on average — <strong>O(n log n)</strong>. But choosing a bad pivot (like always the smallest) makes it slow: <warn>O(n²)</warn>!',
      visual: row(box('Good pivot','found'), box('Bad pivot','swap')),
    },
  ],

  /* ── INTERPOLATION SEARCH ────────────────────────────────── */
  'interpolation': [
    {
      icon: '△',
      caption: '<strong>Interpolation Search</strong> is smarter than Binary Search. Instead of always checking the middle, it <hi>guesses where</hi> the target probably is!',
      visual: row(box(2,'num'), box(14,'num'), box(29,'num'), box(45,'num'), box(60,'num'), box(81,'num')) + lbl('Looking for 60...'),
    },
    {
      icon: '∑',
      caption: 'Use a formula: <hi>position ≈ low + (target − arr[low]) × (high − low) / (arr[high] − arr[low])</hi>',
      visual: `<div style="font-family:'Courier New',monospace;font-size:1.05rem;color:#0c47a1;line-height:2;">
        pos = 0 + (60−2) × (5−0) / (81−2)<br>
        pos = 58 × 5 / 79 ≈ <span style="color:#b45309;font-weight:700">3.7 → index 3</span>
      </div>`,
    },
    {
      icon: '⊙',
      caption: 'We guessed index 3 (value 45). 60 > 45, so search the right half only!',
      visual: row(box(2,'dim num'), box(14,'dim num'), box(29,'dim num'), box(45,'active num'), box(60,'num'), box(81,'num')) + lbl('45 < 60 → look right'),
    },
    {
      icon: '★',
      caption: 'Next probe lands right on <ok>60</ok>! Found in 2 steps instead of 3. For <strong>uniformly distributed data</strong>, this is O(log log n)!',
      visual: row(box(60,'found num')) + lbl('Found in 2 steps! ✓'),
    },
  ],
};

/* ================================================================
   TUTORIAL ENGINE
================================================================ */
let _tutSteps   = [];
let _tutIndex   = 0;
let _tutOnDone  = null;
let _tutBound   = null;

function showTutorial(id, side, onDone) {
  if (typeof side === 'function') { onDone = side; }
  const overlaySide = side === 'left' || side === 'right' ? side : 'center';
  _tutSteps  = TUTORIALS[id] || [];
  _tutIndex  = 0;
  _tutOnDone = onDone;

  if (!_tutSteps.length) { if (onDone) onDone(); return; }

  const overlay = document.getElementById('tutorial-overlay');
  overlay.classList.remove('hidden');
  overlay.classList.remove('tutorial-left', 'tutorial-right', 'tutorial-center');
  overlay.classList.add(`tutorial-${overlaySide}`);

  renderTutStep();

  /* Bind click to advance */
  _tutBound = e => {
    /* Ignore clicks on interactive elements */
    if (e.target.closest('table, button, input')) return;
    advanceTutorial();
  };
  overlay.addEventListener('click', _tutBound);
}

function renderTutStep() {
  const step      = _tutSteps[_tutIndex];
  const total     = _tutSteps.length;
  const indicator = document.getElementById('tut-step-indicator');
  const icon      = document.getElementById('tut-icon');
  const visual    = document.getElementById('tut-visual');
  const caption   = document.getElementById('tut-caption');
  const hint      = document.getElementById('tut-hint');

  indicator.textContent = `Step ${_tutIndex + 1} of ${total}`;
  icon.textContent      = step.icon || '';
  visual.innerHTML      = step.visual || '';
  caption.innerHTML     = step.caption || '';
  hint.textContent      = _tutIndex < total - 1 ? 'Tap anywhere to continue →' : 'Tap to finish ✓';

  /* Animate board content in */
  gsap.fromTo([visual, caption],
    { opacity: 0, y: 14 },
    { opacity: 1, y: 0, duration: .4, stagger: .07, ease: 'power2.out' }
  );
}

function advanceTutorial() {
  _tutIndex++;
  if (_tutIndex >= _tutSteps.length) {
    closeTutorial();
    return;
  }
  renderTutStep();
}

function closeTutorial() {
  const overlay = document.getElementById('tutorial-overlay');
  overlay.removeEventListener('click', _tutBound);
  gsap.to(overlay, {
    opacity: 0, duration: .4, onComplete: () => {
      overlay.classList.add('hidden');
      overlay.style.opacity = '';
      if (_tutOnDone) _tutOnDone();
    }
  });
}
