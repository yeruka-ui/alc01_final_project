/* ================================================================
   SCENES.JS — All character dialogue for The Paper Submarine
   Each scene is an array of dialogue entries.

   Entry fields:
     c      — character key (see CHARACTERS below)
     t      — text (HTML allowed: <strong>, <em>, <code>)
     side   — which slot this character appears in: 'left' | 'right'
     demo   — trigger a demo overlay (string key)
     q      — quiz object { q, opts, ans, fb }
     next   — label for the "next zone" button that appears after last line
     badge  — creature badge key to unlock (string)
     mood   — 'normal'|'happy'|'excited'|'worried'|'confused' (future art hook)
================================================================ */

/* headY = fallback head position as fraction of viewport height, used when image
   dimensions are unavailable. JS measures the actual rendered position first. */
const CHARACTERS = {
  narrator:   { name: '',               emoji: '📖', color: '#f4a832', headY: 0.42, img: null },
  romy:       { name: 'Kapitan Romy',   emoji: '🧑‍✈️', color: '#4fc3f7', headY: 0.38, img: 'assets/images/crew/kapitan-romy.png' },
  dodong:     { name: 'Dodong',         emoji: '🧑‍🎓', color: '#69ff47', headY: 0.40, img: 'assets/images/crew/dodong.png' },
  eng:        { name: 'Inhinyero',      emoji: '🔧',  color: '#ea80fc', headY: 0.38, img: 'assets/images/crew/engineer.png' },
  amihan:     { name: 'Crab Amihan',    emoji: '🦀',  color: '#ff7043', headY: 0.60, img: 'assets/images/creatures/crab-amihan.png' },
  habagat:    { name: 'Crab Habagat',   emoji: '🦀',  color: '#00b4d8', headY: 0.60, img: 'assets/images/creatures/crab-habagat.png' },
  pagong:     { name: 'Lolo Pagong',    emoji: '🐢',  color: '#69ff47', headY: 0.52, img: 'assets/images/creatures/turtle.png' },
  noel:       { name: 'Kuya Noel',      emoji: '🦈',  color: '#0096c7', headY: 0.22, img: 'assets/images/creatures/shark-noel.png' },
  mika:       { name: 'Ate Mika',       emoji: '🦈',  color: '#f4a832', headY: 0.22, img: 'assets/images/creatures/shark-mika.png' },
  squid:      { name: 'The Squid',      emoji: '🦑',  color: '#9c27b0', headY: 0.34, img: 'assets/images/creatures/squid.png' },
  goyo:       { name: 'Goyo',           emoji: '🐙',  color: '#00bcd4', headY: 0.38, img: 'assets/images/creatures/octopus.png' },
  cuttlefish: { name: 'Cuttlefish',     emoji: '🦑',  color: '#8bc34a', headY: 0.36, img: 'assets/images/creatures/cuttlefish.png' },
  kidlat:     { name: 'Kidlat',         emoji: '🐟',  color: '#00e5ff', headY: 0.48, img: 'assets/images/creatures/fish-lanternfish.png' },
  marshall:   { name: 'Parade Marshall',emoji: '🐡',  color: '#ea80fc', headY: 0.44, img: 'assets/images/creatures/fish-anglerfish.png' },
  puting:     { name: 'Ensign Puting',  emoji: '👩‍🔬', color: '#f4a832', headY: 0.38, img: 'assets/images/crew/puting.png' },
  reyes:      { name: 'Dr. Reyes',      emoji: '🐋',  color: '#42a5f5', headY: 0.18, img: 'assets/images/creatures/whale-mergesort.png' },
  balyena:    { name: 'Balyena',        emoji: '🐳',  color: '#1565c0', headY: 0.18, img: 'assets/images/creatures/whale-quicksort.png' },
};

const SCENES = {

  /* ============================================================
     SCENE: THE DOCK
     ============================================================ */
  dock: [
    { c:'narrator', t:'A plain sheet of paper sits quietly on a dock by the Philippine Sea. The sky is just turning orange.' },
    { c:'narrator', t:'Crease by crease, it folds. A bow here. A hull there. A sail. A paper boat bobs gently on the water.' },
    { c:'romy', side:'left', t:'Crew! Look alive! There\'s something washing up on the dock.' },
    { c:'dodong', side:'right', t:'Kapitan, it\'s a bottle! With a message inside!' },
    { c:'romy', side:'left', t:'<em>(opens the bottle, reads aloud)</em> "An unknown fleet is charting our sea and claiming it as their own. The only way to reclaim it is to explore it fully first —"' },
    { c:'dodong', side:'right', t:'— "to document every depth, every creature, every current before they do." <em>Ha! Scary.</em>' },
    { c:'romy', side:'left', t:'It\'s not just scary, Dodong. It\'s a challenge. If we know this sea better than anyone, no one can take it from us.' },
    { c:'dodong', side:'right', t:'But Kapitan... it\'s a whole ocean. How do we explore all of it?' },
    { c:'romy', side:'left', t:'<strong>One depth at a time.</strong> And the paper boat? It\'s already folding itself into something bigger.' },
    { c:'narrator', t:'Another crease. Another fold. The boat grows a hull. A periscope. A propeller. The paper submarine is ready.', next:'Dive into the Shallows ↓' },
  ],

  /* ============================================================
     SCENE: THE SHALLOWS — 10m
     Algorithms 1 (Euclid's GCD) and 2 (Consecutive Integer Checker)
     ============================================================ */
  shallows: [
    { c:'narrator', t:'10 meters. The water is clear and warm. Something is <em>very loudly</em> arguing at the reef entrance.', badge:'crabs' },
    { c:'amihan', side:'left', t:'HABAGAT! The harbor master needs to see us BOTH at the same time! When does that happen?!' },
    { c:'habagat', side:'right', t:'Oh, that\'s easy. Every 6 hours. You dock every 24 hours, I dock every 18 hours. The answer is 6. Next question.' },
    { c:'amihan', side:'left', t:'<strong>HOW</strong> did you get that so fast?! I\'ve been checking every number from 24 downward! 23... 22... 21...' },
    { c:'dodong', side:'right', t:'(whispering to Kapitan) Amihan\'s checking every candidate one by one. What\'s Habagat doing?' },
    { c:'romy', side:'left', t:'Habagat used something called <strong>Euclid\'s Algorithm</strong>. Algorithm 1. It\'s a smarter way to find the Greatest Common Divisor — the largest number that divides <em>both</em> numbers evenly.' },
    { c:'habagat', side:'right', t:'Watch. You take <code>GCD(24, 18)</code>. Divide 24 by 18 — the remainder is <strong>6</strong>. Now forget 24. You only need <code>GCD(18, 6)</code>.' },
    { c:'habagat', side:'right', t:'Divide 18 by 6 — the remainder is <strong>0</strong>. When the remainder hits zero, the last number you used is your answer. <strong>GCD = 6.</strong> Done.' },
    { c:'amihan', side:'left', t:'That... took you like two steps.' },
    { c:'habagat', side:'right', t:'Two steps. You were going to take 19 steps checking from 24 down to 6.', demo:'gcd' },
    { c:'amihan', side:'left', t:'Okay but my method STILL WORKS. I just check every number until I find one that divides both! That\'s also a real algorithm, right?!' },
    { c:'romy', side:'left', t:'Yes, Amihan. That\'s Algorithm 2 — the <strong>Consecutive Integer Checker</strong>. It starts at the smaller number and checks downward one by one until it finds a match.' },
    { c:'dodong', side:'right', t:'So both algorithms find the right answer?', q:{
        q:'Which algorithm finds GCD(24, 18) in fewer steps?',
        opts:["Euclid's (Algorithm 1)", "Consecutive Checker (Algorithm 2)", "They take the same steps"],
        ans:0,
        fb:["Exactly! Euclid shrinks the problem logarithmically — much faster.", "Nope! The Consecutive Checker checks every candidate from 24 down to 6.", "Not quite — Euclid needs just 2 steps here, while the Consecutive Checker needs up to 19."]
    }},
    { c:'habagat', side:'right', t:'Same answer. <em>Very</em> different journeys. Euclid takes the express boat. Amihan is swimming.' },
    { c:'amihan', side:'left', t:'I\'m not <em>swimming</em>, I\'m being <em>thorough</em>—' },
    { c:'romy', side:'left', t:'Both are valid algorithms, crew. But speed matters when the sea is deep and the fleet is approaching. Let\'s go.', next:'Dive to The Reef ↓' },
  ],

  /* ============================================================
     SCENE: THE REEF — 50m
     Algorithms 3 (Nonrecursive Analysis), 4 (Recursive Analysis),
     18 (Max Element), 19 (Factorial), 20 (Tower of Hanoi)
     ============================================================ */
  reef: [
    { c:'narrator', t:'50 meters. A coral reef in full color. And on a pillar of rock, a very old turtle is doing something very strange.', badge:'turtle' },
    { c:'pagong', side:'left', t:'...' },
    { c:'dodong', side:'right', t:'Kapitan, he\'s... stacking slabs? He\'s moving them from one pillar to another. One at a time. Never a bigger one on top of a smaller one.' },
    { c:'eng', side:'right', t:'That\'s the <strong>Tower of Hanoi</strong>. Algorithm 20. Watch him — he calls himself on a smaller version of the problem at every step.' },
    { c:'pagong', side:'left', t:'...<em>(places the last slab perfectly)</em>...' },
    { c:'romy', side:'left', t:'How many moves did that take, Inhinyero?' },
    { c:'eng', side:'right', t:'He had 3 slabs. The formula is <code>2ⁿ − 1</code>. So 2³ − 1 = <strong>7 moves</strong>. Exactly 7. Perfect.', demo:'hanoi' },
    { c:'dodong', side:'right', t:'Wait, so what if he had 10 slabs?' },
    { c:'eng', side:'right', t:'<code>2¹⁰ − 1 = 1,023 moves.</code> And for 64 slabs? <code>18.4 quintillion moves.</code> At one move every 12 hours, that\'s <em>25 billion years.</em>' },
    { c:'dodong', side:'right', t:'...I\'ll make coffee.' },
    { c:'romy', side:'left', t:'This is called <strong>Recursive Algorithm Analysis</strong> — Algorithm 4. Lolo Pagong\'s maneuver calls a smaller version of itself. To measure it, you write a <em>recurrence relation</em>.' },
    { c:'eng', side:'right', t:'The recurrence for Hanoi: <code>M(n) = 2 × M(n−1) + 1</code>. "Moving n slabs costs twice the work of moving n−1 slabs, plus one extra move." You unroll that equation until a pattern appears. That\'s <strong>backward substitution.</strong>' },
    { c:'dodong', side:'right', t:'Okay but what about loops that DON\'T call themselves? Like... just checking all the turtles in the sea for the biggest one?' },
    { c:'romy', side:'left', t:'Good question, Dodong. That\'s a nonrecursive problem. Different analysis method — Algorithm 3.' },
    { c:'pagong', side:'left', t:'...<em>(points one ancient flipper at a row of 8 sea turtles)</em>...' },
    { c:'eng', side:'right', t:'The <strong>Max Element</strong> algorithm — Algorithm 18. You scan every turtle, track the biggest one you\'ve seen so far in a variable called <code>maxval</code>, and update it whenever you find a bigger one.' },
    { c:'dodong', side:'right', t:'That\'s just a for-loop, right?', demo:'max-element' },
    { c:'eng', side:'right', t:'Exactly. And because it\'s a single loop, it\'s easy to analyze: it does exactly <code>n−1</code> comparisons, always. No best case, no worst case. Just <strong>Θ(n)</strong>.' },
    { c:'dodong', side:'right', t:'So nonrecursive = count the loop steps. Recursive = write a recurrence and solve it. Got it.', q:{
        q:'How many comparisons does Max Element always make on an array of 80 sea turtles?',
        opts:['80 comparisons', '79 comparisons', 'It depends on the order of the turtles'],
        ans:1,
        fb:['Close! It\'s n−1, not n. You compare each element to the current max, which starts at the first element. So 80 turtles = 79 comparisons.', 'Correct! Exactly n−1 comparisons, always. The first turtle becomes the initial maxval for free.', 'Nope! Max Element always does exactly n−1 comparisons regardless of order — that\'s the beauty of it.']
    }},
    { c:'romy', side:'left', t:'One more — the dive order. The crew has 6 divers. Everyone wants to go first. How many possible orderings are there?' },
    { c:'dodong', side:'right', t:'I... have no idea.' },
    { c:'eng', side:'right', t:'<strong>Factorial</strong>. Algorithm 19. <code>6! = 6 × 5 × 4 × 3 × 2 × 1 = 720</code>. That\'s 720 possible orderings. The algorithm computes it by calling a smaller version: <code>n! = n × (n−1)!</code>', demo:'factorial' },
    { c:'dodong', side:'right', t:'720 orderings... do we have to vote on all of them?' },
    { c:'romy', side:'left', t:'...Let\'s just dive.', next:'Descend to the Kelp Forest ↓' },
  ],

  /* ============================================================
     SCENE: THE KELP FOREST — 200m
     Algorithms 5 (Selection Sort), 6 (Bubble Sort)
     ============================================================ */
  kelp: [
    { c:'narrator', t:'200 meters. Kelp towers rise around the submarine like a green cathedral. Two sharks are arguing over a row of fish.', badge:'sharks' },
    { c:'noel', side:'left', t:'The specimens have to be sorted lightest to heaviest. I\'ve done this a hundred times. Let me handle it.' },
    { c:'mika', side:'right', t:'Oh, <em>let me handle it</em>? Kuya Noel, your method takes forever.' },
    { c:'noel', side:'left', t:'My method is <em>precise</em>. I scan every remaining fish, find the lightest one, place it at the front. Repeat.' },
    { c:'dodong', side:'right', t:'That sounds like what algorithms call <strong>Selection Sort</strong>.' },
    { c:'noel', side:'left', t:'Algorithm 5, yes. After each pass, the sorted section grows by one. I make exactly <strong>n−1 swaps total</strong> — one per pass. Never move a fish I don\'t have to.', demo:'selection-sort' },
    { c:'mika', side:'right', t:'I don\'t do <em>passes</em>. I walk down the row comparing <em>adjacent</em> fish — if the left one is heavier than the right one, I swap them. The heaviest fish <em>bubbles</em> to the end naturally.' },
    { c:'romy', side:'left', t:'<strong>Bubble Sort</strong>. Algorithm 6.' },
    { c:'mika', side:'right', t:'And if I walk the whole row and nothing needed swapping? I stop <em>immediately</em>. If the fish were already nearly sorted, I finish way faster than Kuya Noel.', demo:'bubble-sort' },
    { c:'noel', side:'left', t:'But in the worst case — reverse-sorted input — you make as many swaps as comparisons. I always make exactly n−1 swaps. <em>Predictable.</em>' },
    { c:'mika', side:'right', t:'<em>Predictably slow.</em>' },
    { c:'dodong', side:'right', t:'Which one is better?', q:{
        q:'Which sorting algorithm can be faster on nearly-sorted data?',
        opts:['Selection Sort', 'Bubble Sort (with early stop)', 'They are always equally fast'],
        ans:1,
        fb:['Nope! Selection Sort always does the same number of comparisons regardless of input order.', 'Exactly! Bubble Sort with an early-termination flag can detect a sorted array in one pass and stop.', 'Not quite — Bubble Sort with early termination can take far fewer passes on nearly-sorted input.']
    }},
    { c:'noel', side:'left', t:'Neither of us is "better" overall. Ate Mika is faster on almost-sorted input. I\'m more predictable on random input. <strong>Know your data.</strong>' },
    { c:'mika', side:'right', t:'And — this matters — I\'m <em>stable</em>. Equal fish keep their original order. Kuya Noel\'s method is not stable — equal fish can swap positions.' },
    { c:'romy', side:'left', t:'Log it, Dodong. Both methods. Both trade-offs. Move out.', next:'Descend to Open Water ↓' },
  ],

  /* ============================================================
     SCENE: OPEN WATER — 350m
     Algorithms 7 (Sequential Search), 8 (Brute-Force String Matching)
     ============================================================ */
  openwater: [
    { c:'narrator', t:'350 meters. The kelp is gone. Just open, dark ocean in every direction. And a very panicked squid.', badge:'squid' },
    { c:'squid', side:'right', t:'HEY! Paper submarine! Did you see a blue-ringed octopus out here?! IT IS <em>EXTREMELY</em> DANGEROUS AND I NEED TO KNOW IF IT\'S IN MY TERRITORY!' },
    { c:'romy', side:'left', t:'Check your logbook, Dodong — is it listed?' },
    { c:'dodong', side:'right', t:'On it! Entry 1: grouper. Entry 2: sea cucumber. Entry 3: starfish. Entry 4: clownfish. Entry 5...' },
    { c:'squid', side:'right', t:'...FASTER PLEASE.' },
    { c:'dodong', side:'right', t:'That\'s <strong>Sequential Search</strong>. Algorithm 7. I\'m scanning the list from the top, one entry at a time.' },
    { c:'romy', side:'left', t:'The <em>worst case</em>: the octopus is the very last entry, or it\'s not there at all — we check everything. The <em>best case</em>: it\'s entry one.', demo:'sequential-search' },
    { c:'squid', side:'right', t:'Entry 27: blue-ringed octopus. NOT IN MY TERRITORY. <em>Thank the reef.</em> Okay I\'m leaving.' },
    { c:'dodong', side:'right', t:'That took... a while. Is there no way to search faster?' },
    { c:'romy', side:'left', t:'For a sorted list — yes. But the logbook isn\'t sorted. So Sequential Search is what we have. And actually, there\'s a small trick: place the thing you\'re looking for <em>at the very end of the list as a sentinel</em>. Then you don\'t need a bounds check inside the loop on every single step.' },
    { c:'dodong', side:'right', t:'Save one comparison per step. Small but real.' },
    { c:'narrator', t:'Meanwhile, from a porthole, the crew spots a marine biologist reading a 300-page log looking for a specific phrase...' },
    { c:'romy', side:'left', t:'That\'s <strong>Brute-Force String Matching</strong>. Algorithm 8. She lines up the search phrase at position 0 of the text, compares character by character. Any mismatch — slide the phrase one position right. Repeat until found or out of text.', demo:'string-match' },
    { c:'dodong', side:'right', t:'And the worst case?' },
    { c:'romy', side:'left', t:'If the text is something like "AAAAAAB" and the pattern is "AAAB" — it nearly matches at every position before failing. That\'s <code>O(n × m)</code> comparisons. But in real text, most positions fail on the very first character, so it runs close to <code>O(n)</code>.', q:{
        q:'Why does Sequential Search on an unsorted list still work?',
        opts:['It guesses where the item probably is', 'It checks every single item, so it will always find it if it\'s there', 'It uses the sorted order to skip items'],
        ans:1,
        fb:['Nope! Sequential Search never guesses — it checks methodically.', 'Correct! It may be slow, but it will never miss an item by checking everything exactly once.', 'Incorrect — Sequential Search doesn\'t require sorted data at all.']
    }},
    { c:'romy', side:'left', t:'Searching is simple. Searching <em>well</em> depends on what you know about your data. Let\'s go deeper.', next:'Descend to the Twilight Zone ↓' },
  ],

  /* ============================================================
     SCENE: THE TWILIGHT ZONE — 500m
     Algorithms 9 (Graph Traversal), 10 (DFS), 11 (BFS)
     ============================================================ */
  twilight: [
    { c:'narrator', t:'500 meters. Barely any light. Ahead — the entrance to a sprawling underwater cave system.', badge:'octopus' },
    { c:'goyo', side:'left', t:'You came down here? Most boats turn back at 400 meters. I\'m Goyo. I\'ve lived in these caves my whole life.' },
    { c:'cuttlefish', side:'right', t:'And I\'m mapping them. Every chamber is a <em>node</em>. Every tunnel connecting chambers is an <em>edge</em>. Together they form a <strong>graph</strong>.' },
    { c:'dodong', side:'right', t:'How do you store a graph in memory?' },
    { c:'cuttlefish', side:'right', t:'Two ways. An <strong>Adjacency Matrix</strong>: a big grid where each cell records whether two chambers are connected — fast to look up any single connection. Or an <strong>Adjacency List</strong>: each chamber keeps a list of its neighbors — much more memory-efficient for sparse caves where most chambers don\'t connect to each other.', demo:'graph-basics' },
    { c:'romy', side:'left', t:'That\'s Algorithm 9 — the Graph Traversal framework. Choose your storage based on your graph. Now — how do you actually <em>visit</em> every chamber?' },
    { c:'goyo', side:'left', t:'My way: I pick the first unexplored tunnel I see and swim as far as I can until I hit a dead end. Then I back up to the last junction and try the next tunnel. I never visit the same chamber twice.' },
    { c:'cuttlefish', side:'right', t:'That\'s <strong>Depth-First Search</strong>. Algorithm 10. Goyo uses a <em>stack</em> — he always processes the most recently discovered tunnel first. Goes deep before going wide.', demo:'dfs' },
    { c:'dodong', side:'right', t:'Does DFS guarantee the shortest path to a chamber?' },
    { c:'goyo', side:'left', t:'...no. I definitely took the long way around chamber 7 once. I\'m still embarrassed about it.' },
    { c:'cuttlefish', side:'right', t:'A distress signal is coming from somewhere in the cave. We need the <em>fastest</em> route, not just <em>any</em> route. For that, Goyo\'s method won\'t do.' },
    { c:'cuttlefish', side:'right', t:'I use <strong>Breadth-First Search</strong>. Algorithm 11. I send a signal to every chamber <em>immediately adjacent</em> to us first, then every chamber one step beyond those, then the next ring out. Like ripples.' },
    { c:'cuttlefish', side:'right', t:'The very first time the signal reaches the distress beacon, it\'s arrived by the <strong>shortest possible path</strong>. I need a queue — process chambers in the order I discovered them.', demo:'bfs' },
    { c:'goyo', side:'left', t:'It found the beacon faster than I would have. I admit it.', q:{
        q:'A rescue team needs the shortest path through the cave. Which algorithm should they use?',
        opts:['DFS — it goes as deep as possible', 'BFS — it explores level by level', 'Either one finds the shortest path'],
        ans:1,
        fb:['DFS finds <em>a</em> path, but not necessarily the shortest one.', 'Correct! BFS guarantees the shortest path (by number of edges) because it explores in rings outward from the source.', 'Not quite — only BFS guarantees shortest path in unweighted graphs.']
    }},
    { c:'romy', side:'left', t:'Two traversal strategies. Goyo\'s depth-first is thorough. The cuttlefish\'s breadth-first finds shortest paths. Same graph, same time complexity — different behavior.', next:'Descend to the Bioluminescent Deep ↓' },
  ],

  /* ============================================================
     SCENE: BIOLUMINESCENT DEEP — 800m
     Algorithms 12 (Insertion Sort), 13 (Topological Sort),
     14 (Binary Search), 15 (Interpolation Search)
     ============================================================ */
  bioluminescent: [
    { c:'narrator', t:'800 meters. Absolute darkness — except for a long, glowing ribbon stretching into the deep. A parade of bioluminescent fish, ordered from dimmest to brightest.', badge:'fish' },
    { c:'marshall', side:'right', t:'HALT. Paper submarine. You are blocking the parade route. The parade has been in perfect formation for THREE HOURS.' },
    { c:'dodong', side:'right', t:'Sorry! We\'ll go around — wait, who\'s that arriving from deeper down?' },
    { c:'kidlat', side:'left', t:'I\'M HERE I\'M HERE I\'M SORRY I\'M LATE. I came from 900 meters and I don\'t know where I go in the line!' },
    { c:'marshall', side:'right', t:'Kidlat! Don\'t break the whole formation — we\'re not re-sorting everyone. I\'ll <em>insert</em> you.' },
    { c:'marshall', side:'right', t:'You\'re medium brightness. Start at the bright end of the line, walk backward: too bright for here, keep moving, too bright, keep moving — <em>there.</em> Between the dragonfish and the hatchetfish. In.' },
    { c:'kidlat', side:'left', t:'...That took like four steps.' },
    { c:'romy', side:'left', t:'That\'s <strong>Insertion Sort</strong>. Algorithm 12. Take the next unsorted element, shift everything larger to the right, drop it in the correct spot. The sorted section grows by one each time.', demo:'insertion-sort' },
    { c:'dodong', side:'right', t:'What\'s the best case for Insertion Sort?' },
    { c:'eng', side:'right', t:'If the parade was already sorted, every new fish only needs <em>one comparison</em> before settling in — linear time. If the parade is reverse-sorted, every fish has to shift past everything — quadratic. This is why Insertion Sort is the best algorithm for nearly-sorted data.' },
    { c:'marshall', side:'right', t:'The parade has 1,024 documented species in this catalog, sorted by scientific name. Ensign Puting needs to find "Vampyroteuthis infernalis" — the vampire squid spotted at porthole 7.' },
    { c:'puting', side:'left', t:'I don\'t start from the beginning of 1,024 entries. I open to the <em>middle</em>. The name falls in the second half alphabetically — so I discard the first 512 entries entirely. Open to the middle of the remainder. Repeat.' },
    { c:'puting', side:'left', t:'Ten comparisons. Found it.', demo:'binary-search' },
    { c:'romy', side:'left', t:'<strong>Binary Search</strong>. Algorithm 14. Works <em>only</em> on sorted data. Every comparison eliminates half the remaining candidates. Worst case: <code>⌊log₂(n)⌋ + 1</code> comparisons — for 1,024 entries, that\'s at most 10.', q:{
        q:'Binary Search requires sorted data. Why?',
        opts:['Because sorted data is prettier', 'Because it uses the comparison to eliminate half the remaining items — which only works if values are in order', 'Because it checks every item anyway'],
        ans:1,
        fb:['Ha! That\'s not the reason.', 'Exactly! If the data isn\'t sorted, the comparison tells you nothing about which half to discard.', 'Nope! Binary Search only checks O(log n) items — the whole point is it skips most of the list.']
    }},
    { c:'puting', side:'left', t:'If the catalog were sorted by depth — and the depths were <em>evenly distributed</em> — I could do even better. <strong>Interpolation Search</strong>. Algorithm 15. Instead of always jumping to the exact middle, I calculate where the target <em>probably</em> is based on its value.' },
    { c:'puting', side:'left', t:'Looking for a species at 950m in a catalog that goes 600m to 1000m? That\'s 87.5% of the way through. I open near entry 896, not entry 512.' },
    { c:'dodong', side:'right', t:'Faster than Binary Search?' },
    { c:'puting', side:'left', t:'On uniformly distributed data: yes — <code>Θ(log log n)</code> average case. But if the depths are <em>clustered</em> — 90% of entries between 600m and 620m — the formula gives terrible guesses and it degrades all the way to <code>O(n)</code>.' },
    { c:'romy', side:'left', t:'Know your data before choosing your navigator. Now — before we can go any deeper, we need to plan the deep dive. And the plan has dependencies.', next:'Descend to the Hadal Trench ↓' },
  ],

  /* ============================================================
     SCENE: THE HADAL TRENCH — 2000m
     Algorithms 16 (Mergesort), 17 (Quicksort)
     ============================================================ */
  trench: [
    { c:'narrator', t:'2,000 meters. Near-total darkness. The pressure is immense. Two enormous shapes materialize out of the black.', badge:'whales' },
    { c:'reyes', side:'left', t:'Dr. Reyes. I lead Team Amihan. We\'ve been sorting 500 specimen records by collection depth. They\'re done. Perfectly sorted.' },
    { c:'balyena', side:'right', t:'Balyena. Team Habagat. Also 500 records. Also perfectly sorted. Now we need to merge them into one archive.' },
    { c:'dodong', side:'right', t:'How long does that take?' },
    { c:'reyes', side:'left', t:'Exactly <strong>999 comparisons</strong> for 1,000 records. We stand across a table, each holding our sorted pile. We compare the top record from each pile — take whichever is shallower — place it in the combined stack. Repeat. One comparison per placement.' },
    { c:'eng', side:'right', t:'That\'s the <em>merge step</em> of <strong>Mergesort</strong>. Algorithm 16. The full algorithm splits any array in half, sorts each half recursively, then merges them. Guaranteed <strong>Θ(n log n)</strong> in every case — best, worst, and average are all identical.', demo:'merge-sort' },
    { c:'balyena', side:'right', t:'I sort differently. I grab one record at random — say, an anglerfish at 1,800m — and hold it up as the <em>pivot</em>. Every record shallower goes to my left. Every record deeper goes to my right. The anglerfish is now in its permanent position.' },
    { c:'balyena', side:'right', t:'Then I hand each pile to one of my flippers and repeat. <strong>Quicksort.</strong> Algorithm 17.', demo:'quick-sort' },
    { c:'reyes', side:'left', t:'And when every pivot you choose happens to be near the median, it\'s beautiful. <code>Θ(n log n)</code> average case.' },
    { c:'balyena', side:'right', t:'<em>(quietly)</em> ...but if my records were already sorted and I kept picking the shallowest one as pivot, I\'d end up with one enormous pile on the right and an empty pile on the left. Every. Single. Time.' },
    { c:'reyes', side:'left', t:'Quadratic time. An embarrassing worst case.', q:{
        q:'Which algorithm guarantees Θ(n log n) performance in ALL cases — best, worst, and average?',
        opts:['Quicksort', 'Mergesort', 'Both guarantee it'],
        ans:1,
        fb:['Quicksort\'s worst case (bad pivot choice) is Θ(n²). It\'s usually fast, but not guaranteed.', 'Correct! Mergesort always splits evenly and always merges in linear time per level — so every case is Θ(n log n).', 'Not quite — Quicksort\'s worst case is Θ(n²). Only Mergesort guarantees Θ(n log n) in all cases.']
    }},
    { c:'reyes', side:'left', t:'Mergesort needs extra memory — equal to the input size. Quicksort works in-place. In practice, Quicksort is often faster because its inner loop is cache-friendly. But it is <em>not</em> guaranteed.' },
    { c:'balyena', side:'right', t:'Never use me on already-sorted data without a smarter pivot strategy. That\'s my only weakness.' },
    { c:'romy', side:'left', t:'Noted. And logged. Let\'s reach the seafloor.', next:'Descend to the Seafloor ↓' },
  ],

  /* ============================================================
     SCENE: THE SEAFLOOR
     Summary — all creatures gathered
     ============================================================ */
  seafloor: [
    { c:'narrator', t:'The seafloor. Absolute silence. Absolute darkness. And then — one by one — they all begin to appear.' },
    { c:'narrator', t:'The crabs. The turtle. The sharks. The squid. The octopus. The cuttlefish. The glowing fish parade. The whales. All of them, gathered.' },
    { c:'amihan', side:'left', t:'You made it. You actually made it to the bottom.' },
    { c:'romy', side:'right', t:'We documented all of it. Every creature, every algorithm, every depth.' },
    { c:'pagong', side:'left', t:'The sea has been known. That means something.' },
    { c:'dodong', side:'right', t:'Kapitan... look. The sonar. There are ships on the surface.' },
    { c:'romy', side:'right', t:'The fleet. They\'re still there. Let\'s surface.' },
    { c:'narrator', t:'The paper submarine rises back up through the Hadal Trench. The whales wave a fin. Through the Bioluminescent Deep — the parade glows one final time. Through the Twilight Zone — Goyo watches from a cave entrance.' },
    { c:'narrator', t:'Through the Open Water. Through the Kelp Forest. Through the Reef — Lolo Pagong is already asleep again. Through the Shallows — the crabs are still arguing about something.', next:'Surface ↑' },
  ],

  /* ============================================================
     SCENE: VICTORY
     ============================================================ */
  victory: [
    { c:'narrator', t:'The paper submarine breaks the surface. The Philippine Sea spreads out in every direction, catching the dawn light.' },
    { c:'dodong', side:'right', t:'Kapitan... the fleet. They\'re turning around.' },
    { c:'romy', side:'left', t:'Of course they are. You can\'t claim a sea that\'s already been fully known.' },
    { c:'narrator', t:'On the horizon, the ships grow smaller. Then smaller still. Then gone.' },
    { c:'romy', side:'left', t:'The sea is ours. Not because we fought for it. Because we understood it.' },
    { c:'narrator', t:'The submarine unfolds itself, crease by crease, back into a paper boat. It bobs gently on the waves. The Philippine Sea is home.' },
    { c:'dodong', side:'right', t:'...So, Kapitan. Those 20 algorithms. You think we\'ll need them again?' },
    { c:'romy', side:'left', t:'Every time someone needs to find something efficiently. Every time someone needs to sort, or search, or traverse a graph, or measure how fast a solution is... yes. We\'ll need them.' },
    { c:'dodong', side:'right', t:'Good. I like having the right tools.' },
    { c:'romy', side:'left', t:'So do I, Dodong. So do I.' },
    { c:'narrator', t:'<strong>The End.</strong> Twenty algorithms documented. The Philippine Sea returned — not by force, but by being fully known.', next:'Dive Again ↺' },
  ],
};

/* Zone metadata (order, background ID, depth, next scene key) */
const ZONE_ORDER = [
  { id:'dock',          bg:'bg-dock',          depth:0,    name:'The Dock',                 next:'shallows',      nextLabel:'Dive into the Shallows ↓' },
  { id:'shallows',      bg:'bg-shallows',      depth:10,   name:'The Shallows',             next:'reef',          nextLabel:'Descend to The Reef ↓' },
  { id:'reef',          bg:'bg-reef',          depth:50,   name:'The Reef',                 next:'kelp',          nextLabel:'Descend to the Kelp Forest ↓' },
  { id:'kelp',          bg:'bg-kelp',          depth:200,  name:'The Kelp Forest',          next:'openwater',     nextLabel:'Descend to Open Water ↓' },
  { id:'openwater',     bg:'bg-openwater',     depth:350,  name:'The Open Water',           next:'twilight',      nextLabel:'Descend to the Twilight Zone ↓' },
  { id:'twilight',      bg:'bg-twilight',      depth:500,  name:'The Twilight Zone',        next:'bioluminescent',nextLabel:'Descend to the Bioluminescent Deep ↓' },
  { id:'bioluminescent',bg:'bg-bioluminescent',depth:800,  name:'The Bioluminescent Deep',  next:'trench',        nextLabel:'Descend to the Hadal Trench ↓' },
  { id:'trench',        bg:'bg-trench',        depth:2000, name:'The Hadal Trench',         next:'seafloor',      nextLabel:'Descend to the Seafloor ↓' },
  { id:'seafloor',      bg:'bg-seafloor',      depth:3000, name:'The Seafloor',             next:'victory',       nextLabel:'Surface ↑' },
  { id:'victory',       bg:'bg-victory',       depth:0,    name:'The Surface',              next:null,            nextLabel:'Dive Again ↺' },
];
