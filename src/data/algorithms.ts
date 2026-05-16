/* ================================================================
   ALGORITHMS.TS — Algorithm content data for The Paper Submarine
================================================================ */

import type { Algorithm, ZoneData, ZoneTheme } from '../types';

export const ZONES: ZoneData[] = [
  { id: 'dock',           depth: 0,    name: 'The Dock',                creature: null,                  algos: [] },
  { id: 'shallows',       depth: 10,   name: 'The Shallows',            creature: 'Two Arguing Crabs',   algos: [1, 2] },
  { id: 'reef',           depth: 50,   name: 'The Reef',                creature: 'The Shell-Stacking Turtle', algos: [3, 4, 18, 19, 20] },
  { id: 'kelp',           depth: 200,  name: 'The Kelp Forest',         creature: 'Three Sorting Sharks', algos: [5, 6, 27] },
  { id: 'openwater',      depth: 350,  name: 'The Open Water',          creature: 'A Searching Squid',   algos: [7, 8] },
  { id: 'twilight',       depth: 500,  name: 'The Twilight Zone',       creature: 'Octopus & Cuttlefish',algos: [9, 10, 11] },
  { id: 'bioluminescent', depth: 800,  name: 'The Bioluminescent Deep', creature: 'A Parade of Glowing Fish', algos: [12, 13, 14, 15] },
  { id: 'trench',         depth: 2000,  name: 'The Hadal Trench',        creature: 'Two Deep-Sea Whales',        algos: [16, 17] },
  { id: 'abyss',          depth: 4000,  name: 'The Abyss',               creature: 'Eel & Amphipod',             algos: [27, 28] },
  { id: 'vents',          depth: 7000,  name: 'The Hydrothermal Vents',  creature: 'Pilotfish & Dragonfish',      algos: [29, 30, 31] },
  { id: 'caverns',        depth: 10000, name: 'The Crystal Caverns',     creature: 'Isopod & Mantis Shrimp',     algos: [32, 33] },
  { id: 'seafloor',       depth: 11000, name: 'The Seafloor',            creature: 'All Creatures',              algos: [] },
];

export const ALGORITHMS: Record<number, Algorithm> = {
  1: {
    id: 1,
    name: "Euclid's Algorithm",
    zone: 'shallows',
    emoji: '⚓',
    tagline: 'The Patrol Boat Problem',
    difficulty: 1,
    category: 'Math & Number Theory',
    what: [
      'Finds the <strong>Greatest Common Divisor (GCD)</strong> of two numbers — the largest number that divides both evenly.',
      'Uses the rule: <code>gcd(m, n) = gcd(n, remainder of m ÷ n)</code>',
      'Keeps replacing the pair with smaller and smaller numbers until the remainder hits zero.',
      'Whatever is left at that point <em>is</em> the GCD.',
      'One of the oldest known algorithms (~300 BC). Still used in modern encryption today.'
    ],
    story: `Boat <strong>Amihan</strong> makes a full patrol loop every <strong>24 hours</strong>. Boat <strong>Habagat</strong> makes one every <strong>18 hours</strong>. The grumpy harbor master at Zambales port needs to know when <em>both</em> boats dock at the same time — so he can collect both logbooks in one trip.

Euclid's algorithm gives him the answer: every <strong>6 hours</strong>. He brews one cup of coffee, waits, and collects both logs without leaving his chair.`,
    complexity: { time: 'O(log min(m,n))', space: 'O(1)', note: 'Shrinks the problem logarithmically every step.' },
    demo: 'gcd',
    demoLabel: "Try Euclid's Algorithm",
  },

  2: {
    id: 2,
    name: 'Consecutive Integer Checker',
    zone: 'shallows',
    emoji: '🔢',
    tagline: 'The Long Road to the Same Answer',
    difficulty: 1,
    category: 'Math & Number Theory',
    what: [
      'Solves the same GCD problem as Euclid — but takes the <strong>long road</strong>.',
      'Starts at the smaller of the two numbers and checks downward <em>one by one</em>.',
      'Tests each candidate: does it divide both numbers evenly?',
      'Stops the moment it finds the first one that does.',
      'Always gets the right answer — just <em>slowly</em>, and with a lot of unnecessary checking.'
    ],
    story: `Marine researcher <strong>Ate Cora</strong> has two reef transect ropes — one 60m long, one 24m long. She needs equal segments for a synchronized coral survey.

She starts checking at 24m: nope. 23m: nope. 22, 21, 20, 19... still nope. She finally hits <strong>12m</strong> and both ropes divide evenly.

Meanwhile, the intern who used Euclid's algorithm finished before Ate Cora reached 20m — and has already gone for <em>merienda</em>.`,
    complexity: { time: 'O(min(m,n))', space: 'O(1)', note: 'Same answer as Euclid. Dramatically more steps.' },
    demo: 'consecutive',
    demoLabel: 'Compare Both Algorithms',
  },

  3: {
    id: 3,
    name: 'Nonrecursive Algorithm Analysis',
    zone: 'reef',
    emoji: '📋',
    tagline: "The Chief Engineer's Clipboard",
    difficulty: 2,
    category: 'Algorithm Analysis',
    what: [
      'Not a problem-solver — a <strong>measuring method</strong> for loop-based algorithms.',
      '① Identify <code>n</code> — the input size.',
      '② Find the <strong>basic operation</strong> — the step inside the innermost loop.',
      '③ Count how many times it runs as a function of <code>n</code>.',
      '④ Simplify to an order of growth: <code>O(n)</code>, <code>O(n²)</code>, <code>O(log n)</code>...',
      'Three scenarios: <strong>best case</strong> (luckiest input), <strong>worst case</strong> (cruelest input), <strong>average case</strong> (needs proper probability math — NOT just averaging best and worst).'
    ],
    story: `Before the crew dives, the chief engineer times every procedure in the submarine's manual with a stopwatch and a clipboard.

Nonrecursive analysis <em>is</em> that clipboard — it counts the steps in every loop, produces the formula, and tells the crew exactly how long each maneuver will take before they are 200 meters underwater with no way to double-check.`,
    complexity: { time: 'Varies by algorithm', space: 'Varies', note: 'This is the tool you use to measure other algorithms.' },
    demo: null,
  },

  4: {
    id: 4,
    name: 'Recursive Algorithm Analysis',
    zone: 'reef',
    emoji: '🌀',
    tagline: "Unrolling the Turtle's Maneuver",
    difficulty: 2,
    category: 'Algorithm Analysis',
    what: [
      'The measuring method for algorithms that <strong>call themselves</strong> on a smaller version of the same problem.',
      'Cannot be measured with a simple loop count — needs a <strong>recurrence relation</strong>.',
      'A recurrence relation says: "cost for size n = cost for smaller size + work this step adds."',
      'Solved by <strong>backward substitution</strong> — keep unrolling the equation until a pattern appears.',
    ],
    story: `The turtle's shell-stacking maneuver calls itself. You cannot time it with a stopwatch on the first move alone.

You write down the recurrence — <em>"this maneuver for n shells costs twice the maneuver for n−1 shells, plus one move"</em> — and then unroll it step by step until you see the full cost hiding inside the recursion.

That unrolling is <strong>backward substitution</strong>. The crew does this before deciding whether the turtle's plan is feasible before the tide comes in.`,
    complexity: { time: 'Varies by recurrence', space: 'Varies', note: 'Backward substitution reveals the closed-form solution.' },
    demo: null,
  },

  5: {
    id: 5,
    name: 'Selection Sort',
    zone: 'kelp',
    emoji: '🦈',
    tagline: "Kuya Noel's Methodical Approach",
    difficulty: 2,
    category: 'Sorting',
    what: [
      'Sorts by finding the <strong>minimum</strong> of the unsorted portion and placing it at the front.',
      'Each pass: scan everything remaining → find smallest → swap into correct position.',
      'After every pass, the sorted section grows by one.',
      'Always makes exactly <strong>n−1 swaps</strong> total — regardless of input order.',
      'Always makes <code>n(n−1)/2</code> comparisons — same in every case.',
      '<strong>Not stable</strong> — equal elements may reorder.',
    ],
    story: `The marine census team surfaces with 8 tagged grouper specimens. For the official report, they must be photographed <em>lightest to heaviest</em>.

<strong>Kuya Noel</strong> takes the methodical approach: scan every remaining fish, pick up the lightest one, place it at the front of the row, repeat. He does this exactly 7 times. Not once does he second-guess himself, not once does he move a fish unnecessarily.

The groupers are sorted. The report is filed. Kuya Noel has exactly <strong>n−1 fingerprints on exactly n−1 fish</strong>.`,
    complexity: { time: 'Θ(n²)', space: 'O(1)', note: 'n(n−1)/2 comparisons, exactly n−1 swaps.' },
    demo: 'selection',
    demoLabel: 'Watch Selection Sort',
  },

  6: {
    id: 6,
    name: 'Bubble Sort',
    zone: 'kelp',
    emoji: '🫧',
    tagline: "Ate Mika's Adjacent Pairs",
    difficulty: 2,
    category: 'Sorting',
    what: [
      'Sorts by comparing <strong>adjacent elements</strong> and swapping them if they\'re in the wrong order.',
      'After one full pass, the <em>largest</em> unsorted element has "bubbled" to the end.',
      'Makes <code>n(n−1)/2</code> comparisons in all cases.',
      'Makes up to <code>n(n−1)/2</code> swaps in the worst case (reverse-sorted), but <strong>0 swaps if already sorted</strong>.',
      'With an early-termination flag: if no swaps in a full pass → stop early → best case is <strong>O(n)</strong>.',
      '<strong>Stable</strong> — equal elements preserve their original order.',
    ],
    story: `<strong>Ate Mika</strong> has a different approach with the same 8 groupers. She walks down the row comparing each adjacent pair: "is this one heavier than the next?" If yes, she swaps them. After one full walk, the heaviest fish has bubbled all the way to the end.

On a completely reversed arrangement, she makes just as many swaps as comparisons. But if the fish were already <em>nearly sorted</em> from a previous partial attempt, she finishes much faster than Kuya Noel — because she noticed after one clean pass that nothing needed swapping and simply <strong>stopped</strong>.`,
    complexity: { time: 'O(n²) worst, O(n) best', space: 'O(1)', note: 'Best case requires early-termination flag.' },
    demo: 'bubble',
    demoLabel: 'Watch Bubble Sort',
  },

  7: {
    id: 7,
    name: 'Sequential Search',
    zone: 'openwater',
    emoji: '🦑',
    tagline: "Kapitana Abi's Logbook Panic",
    difficulty: 1,
    category: 'Searching',
    what: [
      'Scans an array from the beginning, <strong>one element at a time</strong>, until it finds the target.',
      'The <strong>sentinel variant</strong> places the search key at the end as a guaranteed stop — eliminates the bounds check inside the loop.',
      'Returns the index of the match, or signals failure if the key was never found.',
      '<strong>Worst case</strong>: target is absent or last — checks every element.',
      '<strong>Best case</strong>: target is first — done in one check.',
      '<strong>Average case</strong> for a successful search: roughly halfway. Requires proper probability math.',
    ],
    story: `<strong>Kapitana Abi</strong> surfaces from a night dive at Apo Island reef. She radios the boat in a panic: "Did anyone log a blue-ringed octopus in the specimen bucket? <em>Those things are deadly.</em>"

The boat's researcher, still half asleep, picks up the clipboard and reads the specimen log one line at a time from the top. Entry 1: grouper. Entry 2: sea cucumber. Entry 3: starfish...

Kapitana Abi waits. If the octopus is entry 1, everyone relaxes immediately. If it's entry 27, or if it was never logged at all — Kapitana Abi stands on that deck for a <em>very long time</em>.`,
    complexity: { time: 'O(n) worst, O(1) best', space: 'O(1)', note: 'Sentinel variant saves one comparison per iteration.' },
    demo: 'sequential',
    demoLabel: 'Watch Sequential Search',
  },

  8: {
    id: 8,
    name: 'Brute-Force String Matching',
    zone: 'openwater',
    emoji: '📜',
    tagline: "Ate Ligaya's 300-Page Nightmare",
    difficulty: 2,
    category: 'Searching',
    what: [
      'Searches for a <strong>pattern</strong> (short string) inside a <strong>text</strong> (longer string).',
      'Aligns the pattern at position 0 and compares character by character.',
      'If all characters match → found. If any mismatch → slide the pattern <strong>one position right</strong> and try again.',
      '<strong>Worst case</strong>: pattern nearly matches at every position before failing → O(n × m).',
      '<strong>Best case</strong>: match found at the very first position.',
      'In <em>real text</em>: most positions fail on the first character → practically close to O(n).',
    ],
    story: `<strong>Ate Ligaya</strong>, a marine biologist with extremely precise handwriting, has a 300-page expedition log from a three-month Sulu Sea survey. Somewhere in those pages she mentioned sighting a <em>"Dugong dugon"</em> — but she cannot remember which page.

She places her finger at the very first character and begins sliding the name "Dugong dugon" across the text, one position at a time. Most positions fail immediately.

In a nightmare scenario where the log is full of "Dugong dugoo... Dugong dugoo..." repeating endlessly, every single position forces her to read all 11 characters before finding the mismatch. <strong>Ate Ligaya has since invested in an index.</strong>`,
    complexity: { time: 'O(n×m) worst, O(n) typical', space: 'O(1)', note: 'n = text length, m = pattern length.' },
    demo: 'string',
    demoLabel: 'Try String Matching',
  },

  9: {
    id: 9,
    name: 'Graph Traversal Framework',
    zone: 'twilight',
    emoji: '🕸️',
    tagline: 'Mapping the Cave System',
    difficulty: 2,
    category: 'Graph Algorithms',
    what: [
      'Not a single algorithm — the general framework for <strong>systematically visiting every vertex</strong> in a graph.',
      'A graph: collection of <strong>nodes (vertices)</strong> connected by <strong>links (edges)</strong>.',
      'Two ways to store a graph: <strong>Adjacency Matrix</strong> (grid, fast lookups) or <strong>Adjacency List</strong> (list of neighbors, memory-efficient).',
      'Adjacency matrix is faster to check a single connection; adjacency list is better for sparse graphs.',
      'Measured in terms of both <strong>V (vertices)</strong> and <strong>E (edges)</strong>.',
    ],
    story: `Before the crew enters the underwater cave system, the submarine's sonar pings every chamber and every connecting tunnel, building a map.

The navigator must choose how to store this map — as a full grid (adjacency matrix, fast lookups but memory-heavy) or as a list of neighbors per chamber (adjacency list, lean and efficient for a mostly empty cave).

The choice made here affects every single operation the crew does inside the cave.`,
    complexity: { time: 'O(V + E)', space: 'O(V²) matrix, O(V+E) list', note: 'Matrix better for dense graphs; list for sparse.' },
    demo: null,
  },

  10: {
    id: 10,
    name: 'Depth-First Search (DFS)',
    zone: 'twilight',
    emoji: '🐙',
    tagline: "Goyo's Wandering Method",
    difficulty: 2,
    category: 'Graph Algorithms',
    what: [
      'Explores a graph by going as <strong>deep as possible</strong> along one path before backtracking.',
      'Uses a <strong>stack</strong> — explicit or via recursion.',
      'When it reaches a dead end, it backs up to the most recent junction and tries the next option.',
      'Produces a <strong>DFS tree</strong>: tree edges (first visit) and back edges (revisiting ancestors → reveals cycles).',
      'Does <em>not</em> guarantee shortest path.',
    ],
    story: `The paper submarine enters a sprawling underwater cave system off Batanes. The crew's guide is an octopus named <strong>Goyo</strong> who has lived in these caves his entire life.

Goyo always picks the first unexplored tunnel he sees and swims as far as he can until he hits a dead end — then backs up and tries the next tunnel at the last junction. He never visits the same chamber twice and never skips one.

It takes longer than it looks from the outside, and the younger crew members lose track of where they are twice. But Goyo maps every single chamber. <strong>Not one is missed.</strong>`,
    complexity: { time: 'O(V + E)', space: 'O(V)', note: 'Stack grows proportional to depth of graph.' },
    demo: 'dfs',
    demoLabel: 'Watch DFS Explore',
  },

  11: {
    id: 11,
    name: 'Breadth-First Search (BFS)',
    zone: 'twilight',
    emoji: '🦑',
    tagline: 'The Rescue Signal',
    difficulty: 2,
    category: 'Graph Algorithms',
    what: [
      'Explores a graph <strong>level by level</strong> — visits all immediate neighbors before going deeper.',
      'Uses a <strong>queue</strong>: vertices are added when discovered, removed when processed, in order.',
      '<strong>Guarantees the shortest path</strong> (by edge count) in an unweighted graph.',
      'Visits vertices in a unique, deterministic order.',
      'Also restarts at unvisited vertices if the graph is disconnected.',
    ],
    story: `A distress beacon activates somewhere in the same cave system. The rescue team needs the <em>fastest</em> route.

They use BFS: send a signal to all chambers immediately adjacent to the submarine (ring 1), then all chambers one step beyond those (ring 2), and so on outward in <strong>rippling rings</strong>. The very first time the signal reaches the distress beacon, it has arrived by the shortest possible route.

If Goyo the octopus had used this strategy instead of his usual depth-first wandering, he would have found the shortest path to any chamber — but he would have needed a clipboard and <em>considerably more patience</em>.`,
    complexity: { time: 'O(V + E)', space: 'O(V)', note: 'Queue grows proportional to graph width.' },
    demo: 'bfs',
    demoLabel: 'Watch BFS Explore',
  },

  12: {
    id: 12,
    name: 'Insertion Sort',
    zone: 'bioluminescent',
    emoji: '🐟',
    tagline: "Kidlat Joins the Parade",
    difficulty: 2,
    category: 'Sorting',
    what: [
      'Sorts by building the sorted result <strong>one element at a time</strong>.',
      'Takes the next unsorted element and <em>inserts</em> it into its correct position in the sorted portion.',
      'To insert: shift all sorted elements that are larger one position right, then place the new element in the gap.',
      '<strong>Best case</strong> (already sorted): linear time — just one comparison per element.',
      '<strong>Worst case</strong> (reverse-sorted): quadratic time.',
      '<strong>Stable</strong>. The best sort for nearly-sorted data.',
    ],
    story: `The bioluminescent fish parade at 800 meters has been moving in formation for three hours — ordered from dimmest to brightest. A new fish, a lanternfish named <strong>Kidlat</strong>, arrives late from even deeper water, blinking erratically.

Rather than breaking up the entire formation and re-sorting everyone, the parade marshall walks Kidlat backward through the line: <em>"too bright for here, keep moving, too bright, keep moving — there, right there, between the dragonfish and the hatchetfish."</em>

One insertion. The parade continues. Kidlat glows proudly in his correct position.`,
    complexity: { time: 'O(n²) worst, O(n) best', space: 'O(1)', note: 'Best sort for nearly-sorted arrays.' },
    demo: 'insertion',
    demoLabel: 'Watch Insertion Sort',
  },

  13: {
    id: 13,
    name: 'Topological Sorting',
    zone: 'bioluminescent',
    emoji: '📊',
    tagline: 'You Cannot Brief Before Planning',
    difficulty: 3,
    category: 'Graph Algorithms',
    what: [
      'Produces a linear ordering of vertices in a <strong>Directed Acyclic Graph (DAG)</strong>.',
      'For every directed edge A → B: <strong>A must appear before B</strong> in the ordering.',
      'A DAG is a graph with directed edges and <em>no cycles</em> — dependency chains are the classic form.',
      'Two methods: <strong>DFS-based</strong> (reverse the order vertices finish) or <strong>source removal</strong> (remove vertices with no incoming edges).',
      'If a cycle exists anywhere: <strong>topological sorting is impossible</strong>.',
    ],
    story: `Planning a 800-meter specimen collection dive requires tasks in strict order. You cannot brief the divers before planning the route. You cannot plan the route before calibrating the sonar. You cannot collect specimens before reaching depth.

These dependencies form a DAG. Topological sort produces the only valid schedule.

On one disastrous planning session, a nervous new crew member accidentally created a circular dependency: <em>"verify tanks requires running the pre-dive checklist, but the pre-dive checklist requires verifying tanks first."</em>

Topological sort immediately flagged this as <strong>impossible</strong>. The dive was postponed. Everyone went for lunch instead.`,
    complexity: { time: 'O(V + E)', space: 'O(V)', note: 'Impossible if graph contains a cycle.' },
    demo: null,
  },

  14: {
    id: 14,
    name: 'Binary Search',
    zone: 'bioluminescent',
    emoji: '📖',
    tagline: "Researcher Lauren's Catalog",
    difficulty: 2,
    category: 'Searching',
    what: [
      'Searches a <strong>sorted array</strong> by repeatedly cutting the search space in half.',
      'Compare target to the middle element: equal → found; smaller → search left half; larger → search right half.',
      'Each comparison eliminates <em>half</em> the remaining candidates.',
      '<strong>Requires the array to be sorted</strong> — forgetting this is a classic mistake.',
      '<strong>Worst case</strong>: ⌊log₂(n)⌋ + 1 comparisons.',
      '<strong>Best case</strong>: target is in the middle on the first check.',
    ],
    story: `<strong>Researcher Lauren</strong> maintains a sorted catalog of 1,024 marine species, organized alphabetically. She needs to find <em>"Vampyroteuthis infernalis"</em> — the vampire squid, just spotted outside the porthole.

Rather than reading from entry 1, she opens directly to entry 512. The name falls in the second half, so she discards the first 512 entries entirely. She opens to entry 768. Still adjusting. <strong>Ten comparisons later, she has her answer.</strong>

The previous navigator, who used Sequential Search, retired after the incident where it took him 47 minutes to confirm a sighting while the actual creature waited outside the porthole, increasingly unamused.`,
    complexity: { time: 'O(log n)', space: 'O(1)', note: '1024 items need at most 10 comparisons.' },
    demo: 'binary',
    demoLabel: 'Try Binary Search',
  },

  15: {
    id: 15,
    name: 'Interpolation Search',
    zone: 'bioluminescent',
    emoji: '🎯',
    tagline: "Open Near the End for Words Starting with Z",
    difficulty: 3,
    category: 'Searching',
    what: [
      'An improvement on Binary Search for sorted arrays with <strong>uniformly distributed</strong> values.',
      'Instead of jumping to the exact middle, it <em>predicts</em> where the target likely is based on its value.',
      'Like how a person opens a dictionary near the very end when looking for a word starting with Z.',
      'Uses a formula derived from the straight line between the current boundary values.',
      '<strong>Average case on uniform data</strong>: Θ(log log n) — dramatically faster than Binary Search.',
      '<strong>Worst case on non-uniform data</strong>: can degrade all the way to O(n).',
    ],
    story: `Researcher Lauren's upgraded catalog: 1,024 entries sorted by depth, fairly evenly spread between 600m and 1,000m. She's looking for a species known to live at around 950m.

Rather than opening to the middle at 800m, she calculates that 950m is about <strong>87.5% of the way through the depth range</strong> — and opens directly to entry 896. She lands far closer to the answer in one move.

When her replacement tried this on a catalog where 90% of entries were crowded between 600m and 620m, the formula sent him to the wrong part of the catalog repeatedly. <strong>The lesson: know your data before choosing your navigator.</strong>`,
    complexity: { time: 'Θ(log log n) avg uniform, O(n) worst', space: 'O(1)', note: 'Only better than binary search on uniform distributions.' },
    demo: null,
  },

  16: {
    id: 16,
    name: 'Mergesort',
    zone: 'trench',
    emoji: '🐋',
    tagline: 'Two Sorted Piles, One Clean Merge',
    difficulty: 3,
    category: 'Sorting',
    what: [
      'Sorts using <strong>divide-and-conquer</strong>: split in half → sort each half recursively → merge them back together.',
      'The <strong>merge step</strong>: compare smallest unplaced element from each half, take whichever is smaller, repeat.',
      'Guaranteed <strong>Θ(n log n)</strong> in every case — best, worst, and average are all identical.',
      'Requires <strong>extra memory</strong> equal to the input size (not in-place).',
      '<strong>Stable.</strong> Invented by John von Neumann in 1945.',
    ],
    story: `Two deep-sea research teams resurface simultaneously, each clutching perfectly sorted specimen records. <strong>Team Amihan</strong> has 500 records sorted by depth. <strong>Team Habagat</strong> also has 500, also sorted.

To produce one unified archive: compare the shallowest record from each pile, place the shallower one into the combined stack, advance the pointer. One comparison per placement. <strong>999 comparisons for 1,000 records.</strong>

Dr. Reyes and Dr. Santos stop arguing about whose team sorted faster and agree that the merge step is elegant. The logkeeper just wants to go home.`,
    complexity: { time: 'Θ(n log n) always', space: 'O(n) extra', note: 'Consistent performance. Requires extra memory.' },
    demo: 'merge',
    demoLabel: 'Watch Mergesort',
  },

  17: {
    id: 17,
    name: 'Quicksort',
    zone: 'trench',
    emoji: '🐳',
    tagline: "Balyena's Pivot Problem",
    difficulty: 3,
    category: 'Sorting',
    what: [
      'Sorts by choosing a <strong>pivot</strong>, partitioning everything around it, then recursively sorting both sides.',
      'Partition step: rearrange so all ≤ pivot go left, all > pivot go right — pivot is now in <em>its final position</em>.',
      '<strong>Best/Average case</strong>: Θ(n log n).',
      '<strong>Worst case</strong> (pivot is always min or max, e.g. already-sorted input): Θ(n²).',
      '<strong>In-place</strong> — no extra memory needed. Not stable.',
      'Usually faster than Mergesort in practice due to tight, cache-friendly inner loop.',
      'Invented by C.A.R. Hoare in 1960, at age 26.',
    ],
    story: `<strong>Balyena</strong>, a deep-sea sperm whale, grabs one specimen record at random — say, an anglerfish logged at 1,800m — and holds it up as the pivot. Every record shallower slides to her left. Every record deeper slides to her right. The anglerfish record is now permanently in its correct position.

When every pivot she picks happens to be near the median, the archive sorts in n log n time. <strong>When the archive was already sorted and she keeps picking the shallowest record as her pivot every single time</strong>, she ends up with one enormous pile on the right and one empty pile on the left, over and over — quadratic time, and a very embarrassed whale.

<em>Dr. Santos, watching from the observation deck, takes a note: "never use Quicksort on already-sorted data without a better pivot strategy."</em>`,
    complexity: { time: 'Θ(n log n) avg, Θ(n²) worst', space: 'O(log n) stack', note: 'Worst case triggered by poor pivot selection.' },
    demo: 'quick',
    demoLabel: 'Watch Quicksort',
  },

  18: {
    id: 18,
    name: 'Max Element',
    zone: 'reef',
    emoji: '🐢',
    tagline: "Navigator Yumi's Sticky Note",
    difficulty: 1,
    category: 'Algorithm Analysis — Nonrecursive Example',
    what: [
      'Scans an entire array once, from start to finish.',
      'Keeps a running record of the <strong>largest value</strong> seen so far (<code>maxval</code>).',
      'Updates the record whenever a new element beats the current maximum.',
      'Returns the maximum after one complete pass.',
      'Always runs exactly <strong>n−1 comparisons</strong> — no best case or worst case. Always the same.',
    ],
    story: `Every season, the research team photographs 80 sea turtles at Tubbataha Reef. <strong>Navigator Yumi</strong> needs to find the longest turtle ever measured this cycle.

She pulls out the logbook, points at entry 1, writes the length on a sticky note, then moves to entry 2. If it's longer, the sticky note gets updated. She goes through <em>all 80 entries</em> — whether the record-breaker was first or last.

That sticky note is <code>maxval</code>. Those 80 turtles are the array. <strong>Yumi's obsessive methodology is Max Element.</strong>`,
    complexity: { time: 'Θ(n)', space: 'O(1)', note: 'Exactly n−1 comparisons. No variation possible.' },
    demo: 'maxelement',
    demoLabel: 'Watch Max Element Run',
  },

  19: {
    id: 19,
    name: 'Factorial',
    zone: 'reef',
    emoji: '6️⃣',
    tagline: '720 Ways to Argue About Dive Order',
    difficulty: 1,
    category: 'Algorithm Analysis — Recursive Example',
    what: [
      'Computes <code>n!</code> — the product of every integer from 1 up to n.',
      'Calls a smaller version of itself: <code>n! = n × (n−1)!</code>',
      'Keeps calling until the base case: <code>0! = 1</code>',
      'Each recursive call adds exactly <strong>one multiplication</strong>.',
      'Recurrence: <code>M(n) = M(n−1) + 1</code>, which solves to simply <strong>n</strong>.',
    ],
    story: `The six divers aboard the paper submarine are locked in a petty argument about who enters the water first. Kapitana Abi announces they will vote on every possible rotation democratically.

How many rotations? That's <strong>6! = 720</strong> different orderings. The recursive computation figures this out in exactly 6 multiplications and returns the answer before Kapitana Abi finishes her coffee.

The democratic vote takes <em>four and a half hours</em>. Nobody is happy with the result. The algorithm, at least, behaved perfectly.`,
    complexity: { time: 'Θ(n)', space: 'O(n) stack', note: 'Linear multiplications, factorial result.' },
    demo: 'factorial',
    demoLabel: 'Compute Factorial',
  },

  20: {
    id: 20,
    name: 'Tower of Hanoi',
    zone: 'reef',
    emoji: '🏛️',
    tagline: "Lolo Pagong's 25-Billion-Year Warning",
    difficulty: 2,
    category: 'Algorithm Analysis — Recursive Example',
    what: [
      'Moves n disks from one peg to another using a third peg as a temporary holder.',
      'Rules: only one disk at a time, never place a larger disk on a smaller one.',
      'Strategy: move top n−1 to auxiliary → move largest to destination → move n−1 back on top.',
      'Each extra disk <strong>doubles</strong> the total moves, plus one.',
      'Recurrence: <code>M(n) = 2M(n−1) + 1</code>, which solves to <code>2ⁿ − 1</code>.',
      'For 64 disks: <strong>18.4 quintillion moves</strong>. At one move per 12 hours — over 25 billion years.',
    ],
    story: `<strong>Lolo Pagong</strong>, a 200-year-old sea turtle, has spent his life stacking three ancient coral slabs on a reef pillar. A storm is coming. The slabs must be moved to a safer pillar — heavier never on lighter, one at a time, using a third empty pillar as a temporary resting spot.

Lolo Pagong works through the algorithm without hesitation. <strong>7 moves</strong>, clean and perfect, done before the first wave arrives.

Then the chief engineer quietly asks: <em>"Lolo, what if there had been 10 slabs?"</em>

The intern pulls out the formula. The number is 1,023. Someone says "okay that's fine." Then the chief engineer asks about <em>64</em>.

Nobody speaks for a very long time. Someone makes coffee.`,
    complexity: { time: 'Θ(2ⁿ)', space: 'O(n) stack', note: '64 disks = 18.4 quintillion moves = 25 billion years.' },
    demo: 'hanoi',
    demoLabel: 'Simulate Tower of Hanoi',
  },

  27: {
    id: 27,
    name: 'Heapsort',
    zone: 'kelp',
    emoji: '🌿',
    tagline: "Ate Tala's Silent Sort",
    difficulty: 3,
    category: 'Sorting',
    what: [
      'Sorts using a <strong>max-heap</strong> — a complete binary tree where every parent ≥ its children.',
      '<strong>Phase 1 — Build heap</strong>: transform the entire array into a max-heap in <strong>O(n)</strong>.',
      '<strong>Phase 2 — Extract</strong>: repeatedly remove the maximum (root), place it at the end, restore the heap property. Each extraction costs <strong>O(log n)</strong>.',
      '<strong>n−1</strong> extractions total → total cost <strong>Θ(n log n)</strong>.',
      'Guaranteed Θ(n log n) in <em>every</em> case — best, worst, and average. No bad pivots, no degenerate input.',
      '<strong>In-place</strong>, <strong>not stable</strong>. Typically slower than Quicksort in practice due to poor cache behavior.',
    ],
    story: `While Kuya Noel and Ate Mika argued about adjacent swaps and minimum-scans, a third shark, <strong>Ate Tala</strong>, silently transformed all 8 groupers into a max-heap in the water around her — heaviest fish always surfacing first. Then she extracted them one by one into the sorted row.

She finished before the other two stopped arguing. She has never explained her method unprompted. She did not need to.`,
    complexity: { time: 'Θ(n log n) always', space: 'O(1)', note: 'Build heap O(n), then n−1 extractions at O(log n) each.' },
    demo: 'heap-sort',
    demoLabel: 'Watch Heapsort',
  },

  28: {
    id: 28,
    name: "Prim's Algorithm",
    zone: 'abyss',
    emoji: '🌿',
    tagline: 'Growing One Connected Tree',
    difficulty: 3,
    category: 'Graph Algorithms',
    what: [
      'Finds the <strong>Minimum Spanning Tree (MST)</strong> of a weighted undirected graph.',
      'An MST connects all n vertices with exactly <strong>n−1 edges</strong> at minimum total weight.',
      'Greedy: start at any vertex, always add the <strong>cheapest edge</strong> that connects a new vertex to the growing tree.',
      'Uses a <strong>priority queue</strong> to efficiently pick the cheapest available edge.',
      'Time: <strong>O(E log V)</strong> with a binary heap.',
      'Builds the tree one vertex at a time, never disconnecting the tree.',
    ],
    story: `<strong>Halik</strong> the eel connects isolated vent communities with thermal pipelines. He starts at one community, then always lays pipe to the nearest unconnected community he can reach. One community at a time, his network grows without ever leaving a gap.

The result: all communities connected, with the minimum total pipe length. Prim never backtracks, never creates a loop, and never chooses a longer pipe when a shorter one is available.`,
    complexity: { time: 'O(E log V)', space: 'O(V + E)', note: 'Grows the tree vertex by vertex; priority queue tracks cheapest edges.' },
    demo: 'prim',
    demoLabel: "Watch Prim's Algorithm",
  },

  29: {
    id: 29,
    name: "Kruskal's Algorithm",
    zone: 'abyss',
    emoji: '🦐',
    tagline: 'Sorting Edges, Avoiding Cycles',
    difficulty: 3,
    category: 'Graph Algorithms',
    what: [
      'Also finds the <strong>Minimum Spanning Tree</strong>, but works differently from Prim\'s.',
      'Sort <em>all edges</em> by weight, from cheapest to most expensive.',
      'Add each edge if it connects two currently <em>different components</em> — skip it if it would create a cycle.',
      'Uses <strong>Union-Find (Disjoint Set Union)</strong> to track which vertices are already connected.',
      'Time: <strong>O(E log E)</strong> dominated by sorting the edges.',
      'Produces the same MST as Prim\'s — just built from a global edge list rather than local expansion.',
    ],
    story: `<strong>Mando</strong> the amphipod spreads every possible pipeline on the ocean floor, sorted cheapest first. He then picks them up one by one: if this pipe would connect two separate communities — lay it. If both communities are already in the same network — skip it.

Mando\'s approach and Halik\'s approach always produce the same total pipeline. Different path, same destination.`,
    complexity: { time: 'O(E log E)', space: 'O(V)', note: 'Sort all edges first, then Union-Find determines cycle risk.' },
    demo: 'kruskal',
    demoLabel: "Watch Kruskal's Algorithm",
  },

  30: {
    id: 30,
    name: "Dijkstra's Algorithm",
    zone: 'vents',
    emoji: '🐟',
    tagline: 'Cheapest Paths Through the Vents',
    difficulty: 3,
    category: 'Graph Algorithms',
    what: [
      'Finds the <strong>shortest path from one source vertex to all others</strong> in a weighted graph.',
      'Requirement: <strong>all edge weights must be non-negative</strong>.',
      'Greedy: maintain a table of cheapest known distance to each vertex. Always process the unvisited vertex with the smallest known distance.',
      'When processing vertex v: for each neighbor, check if going <em>through v</em> gives a cheaper path — if so, update.',
      'Once a vertex is settled (visited), its shortest distance is final and never changes.',
      'Time: <strong>O(E log V)</strong> with a priority queue.',
    ],
    story: `<strong>Agos</strong> the pilotfish knows every tunnel pressure cost in the vent network. To guide the submarine to its destination, she maintains a distance table — initially all infinity except the start (cost 0).

She always picks the cheapest unsettled vent, locks in its cost, then tries to improve every neighbor's cost through it. Once she locks a vent, she never revisits it — its cost is final. The table converges to the true minimum cost to every destination.`,
    complexity: { time: 'O(E log V)', space: 'O(V)', note: 'Fails with negative-weight edges; use Bellman-Ford instead.' },
    demo: 'dijkstra',
    demoLabel: "Watch Dijkstra's Algorithm",
  },

  31: {
    id: 31,
    name: "Huffman Coding",
    zone: 'vents',
    emoji: '🐡',
    tagline: 'Frequent Signals, Short Codes',
    difficulty: 3,
    category: 'Data Compression',
    what: [
      'Builds an optimal <strong>prefix-free binary code</strong> — no codeword is a prefix of another.',
      'Characters that appear <em>more frequently</em> get shorter codes; rare ones get longer codes.',
      '<strong>Build a min-heap</strong> of all characters weighted by frequency.',
      '<strong>Repeatedly merge</strong> the two lowest-frequency nodes into a new parent node until one tree remains.',
      'Read codewords by tracing paths from root to leaf: left edge = 0, right edge = 1.',
      'Achieves <strong>optimal compression</strong> for fixed-symbol coding; typically 20–50% size reduction.',
    ],
    story: `<strong>Sinag</strong> the dragonfish communicates in light pulses. Her most common signal — "safe depth" — appears thousands of times per dive. Her rarest signal — "leaking core" — almost never. Fixed-length codes waste 8 bits on "safe depth" just like "leaking core."

Sinag builds a frequency tree: merge the two rarest signals first into a parent node. Repeat. The root emerges. Now "safe depth" needs only 2 pulses. "Leaking core" might use 9 — but it almost never fires. Total signal length: dramatically reduced.`,
    complexity: { time: 'O(n log n)', space: 'O(n)', note: 'n = number of distinct symbols; n−1 merge operations.' },
    demo: 'huffman',
    demoLabel: 'Watch Huffman Coding',
  },

  32: {
    id: 32,
    name: 'Backtracking',
    zone: 'caverns',
    emoji: '🦞',
    tagline: 'Try Every Path, Prune Dead Ends',
    difficulty: 3,
    category: 'Problem Solving Strategies',
    what: [
      'A general technique for solving constraint satisfaction problems by <strong>systematic trial and error</strong>.',
      'Builds a <strong>state-space tree</strong>: each node represents a partial solution.',
      'At each node, try each available option in turn.',
      '<strong>Prune</strong> a branch the moment a constraint is violated — no point exploring further.',
      'Backtrack to the parent and try the next option when a branch is fully exhausted or pruned.',
      'Classic applications: N-Queens, Sudoku, maze solving, graph coloring.',
    ],
    story: `<strong>Tao</strong> the isopod has lived in these crystal caverns for thirty years. He navigates mazes by trying every passage in order. When one passage dead-ends or loops back — he reverses exactly one step and tries the next passage. He never exits until every possible path from his current position has been explored.

"But how do you know when to stop?" asks Yumi.
"I stop when I have found the exit, or when I have proven it does not exist," says Tao, without turning around. "There is no other kind of stopping."`,
    complexity: { time: 'O(bᵈ) worst', space: 'O(d)', note: 'b = branching factor, d = depth. Pruning reduces the actual search dramatically.' },
    demo: 'backtracking',
    demoLabel: 'Watch Backtracking',
  },

  33: {
    id: 33,
    name: 'Branch and Bound',
    zone: 'caverns',
    emoji: '🦐',
    tagline: 'Prune with a Promise',
    difficulty: 4,
    category: 'Problem Solving Strategies',
    what: [
      'An enhancement of backtracking for <strong>optimization problems</strong> — finding the best solution, not just any valid one.',
      'Maintains the <strong>best solution found so far</strong> (current bound).',
      'Before exploring a branch, compute an <strong>optimistic bound</strong> — the best possible outcome reachable from here.',
      '<strong>Prune</strong> any branch whose optimistic bound cannot beat the current best — even without fully exploring it.',
      'Combines backtracking\'s completeness with a smarter pruning criterion.',
      'Applications: Traveling Salesman, 0/1 Knapsack, integer programming.',
    ],
    story: `<strong>Budhi</strong> the mantis shrimp does not just try every path — she estimates. Before entering a crystal passage, she calculates the best possible gems she could collect through it. If even her most optimistic estimate falls short of the gems she already has secured — she does not enter.

"Tao explores everything," she tells the crew. "I explore only what might be better than what I already have. We cover the same ground. I finish first."

The mathematician in the crew mutters that this is only true <em>on average</em>. Budhi does not appear to care.`,
    complexity: { time: 'O(bᵈ) worst, much better with tight bounds', space: 'O(d)', note: 'Quality of the bounding function determines how much pruning occurs.' },
    demo: 'branch-bound',
    demoLabel: 'Watch Branch and Bound',
  },
};

export const ZONE_THEMES: Record<string, ZoneTheme> = {
  dock:           { bg: 'linear-gradient(180deg, #ff9966 0%, #ff5e62 30%, #1a6b9a 70%, #0d3d5c 100%)', light: true },
  shallows:       { bg: 'linear-gradient(180deg, #87ceeb 0%, #48cae4 40%, #0096c7 80%, #00b4d8 100%)', light: true },
  reef:           { bg: 'linear-gradient(180deg, #0096c7 0%, #0077b6 40%, #023e8a 100%)', light: true },
  kelp:           { bg: 'linear-gradient(180deg, #1b4332 0%, #2d6a4f 30%, #1a3a2a 70%, #0f2417 100%)', light: false },
  openwater:      { bg: 'linear-gradient(180deg, #023e8a 0%, #03045e 60%, #020228 100%)', light: false },
  twilight:       { bg: 'linear-gradient(180deg, #03045e 0%, #1a0533 50%, #0a0a1a 100%)', light: false },
  bioluminescent: { bg: 'linear-gradient(180deg, #020014 0%, #050520 50%, #000008 100%)', light: false },
  trench:         { bg: 'linear-gradient(180deg, #000008 0%, #02000a 50%, #000000 100%)', light: false },
  abyss:          { bg: 'linear-gradient(180deg, #000000 0%, #001a0d 40%, #003322 70%, #001a0d 100%)', light: false },
  vents:          { bg: 'linear-gradient(180deg, #1a0000 0%, #3d0e00 30%, #220500 70%, #0d0000 100%)', light: false },
  caverns:        { bg: 'linear-gradient(180deg, #000010 0%, #090020 40%, #130030 70%, #050010 100%)', light: false },
  seafloor:       { bg: 'linear-gradient(180deg, #000000 0%, #0a0505 50%, #120800 100%)', light: false },
};
