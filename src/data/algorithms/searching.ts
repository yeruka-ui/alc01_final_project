import type { Algorithm } from '../../types';

export const SEARCHING_ALGORITHMS: Record<number, Algorithm> = {

  7: {
    id: 7,
    name: 'Sequential Search',
    zone: 'openwater',
    emoji: '🦑',
    tagline: "Kapitan Romy's Logbook Panic",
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
    story: `<strong>Kapitan Romy</strong> surfaces from a night dive at Apo Island reef. He radios the boat in a panic: "Did anyone log a blue-ringed octopus in the specimen bucket? <em>Those things are deadly.</em>"

The boat's researcher, still half asleep, picks up the clipboard and reads the specimen log one line at a time from the top. Entry 1: grouper. Entry 2: sea cucumber. Entry 3: starfish...

Kapitan Romy waits. If the octopus is entry 1, everyone relaxes immediately. If it's entry 27, or if it was never logged at all — Kapitan Romy stands on that deck for a <em>very long time</em>.`,
    complexity: { time: 'O(n) worst, O(1) best', space: 'O(1)', note: 'Sentinel variant saves one comparison per iteration.' },
    demo: 'sequential-search',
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
    demo: 'string-match',
    demoLabel: 'Try String Matching',
  },

  14: {
    id: 14,
    name: 'Binary Search',
    zone: 'bioluminescent',
    emoji: '📖',
    tagline: "Ensign Puting's Catalog",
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
    story: `<strong>Ensign Puting</strong> maintains a sorted catalog of 1,024 marine species, organized alphabetically. She needs to find <em>"Vampyroteuthis infernalis"</em> — the vampire squid, just spotted outside the porthole.

Rather than reading from entry 1, she opens directly to entry 512. The name falls in the second half, so she discards the first 512 entries entirely. She opens to entry 768. Still adjusting. <strong>Ten comparisons later, she has her answer.</strong>

The previous navigator, who used Sequential Search, retired after the incident where it took him 47 minutes to confirm a sighting while the actual creature waited outside the porthole, increasingly unamused.`,
    complexity: { time: 'O(log n)', space: 'O(1)', note: '1024 items need at most 10 comparisons.' },
    demo: 'binary-search',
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
    story: `Ensign Puting's upgraded catalog: 1,024 entries sorted by depth, fairly evenly spread between 600m and 1,000m. She's looking for a species known to live at around 950m.

Rather than opening to the middle at 800m, she calculates that 950m is about <strong>87.5% of the way through the depth range</strong> — and opens directly to entry 896. She lands far closer to the answer in one move.

When her replacement tried this on a catalog where 90% of entries were crowded between 600m and 620m, the formula sent him to the wrong part of the catalog repeatedly. <strong>The lesson: know your data before choosing your navigator.</strong>`,
    complexity: { time: 'Θ(log log n) avg uniform, O(n) worst', space: 'O(1)', note: 'Only better than binary search on uniform distributions.' },
    demo: null,
  },

  28: {
    id: 28,
    name: 'Sequential Search with Sentinel',
    zone: 'openwater',
    emoji: '🛡️',
    tagline: 'Put the Answer at the End, Then Search',
    difficulty: 1,
    category: 'Searching',
    what: [
      'Enhancement of Sequential Search: append the <strong>search key</strong> to the end of the array before searching.',
      'This sentinel guarantees the search will always terminate — no bounds check needed inside the loop.',
      'Eliminates one comparison per iteration: instead of <code>i < n AND A[i] != key</code>, just <code>A[i] != key</code>.',
      'Same <strong>O(n)</strong> time complexity, but a smaller constant factor in practice.',
      'Works for both successful and unsuccessful searches (but distinguish results by final index position).',
    ],
    story: `Kapitan Romy's improvement on the standard logbook search: before you start reading, write the name you're looking for on a blank line at the very end of the logbook.

Now you never need to check "have I gone past the last page?" at every entry. You just keep reading until you find the name. The sentinel guarantees you'll find it — either as a real entry or as the one you added at the end.

If you find it before the last page, it's in the logbook. If you find it only at the last page, it wasn't there. Same total work — but every single step is simpler. On a long logbook, those saved comparisons add up.`,
    complexity: { time: 'O(n) worst', space: 'O(1) + 1 extra slot', note: 'Requires the array to have one extra slot for the sentinel.' },
    demo: null,
  },

  29: {
    id: 29,
    name: "Huffman's Algorithm",
    zone: 'openwater',
    emoji: '📡',
    tagline: 'Compress Before You Transmit',
    difficulty: 3,
    category: 'Searching & String Processing',
    what: [
      'A <strong>greedy algorithm</strong> for constructing an optimal prefix-free code for data compression.',
      'Count the frequency of each symbol (character, species tag, etc.).',
      'Build a binary tree bottom-up: repeatedly merge the two nodes with the <strong>lowest frequency</strong> into a parent node whose frequency is their sum.',
      'The resulting tree assigns shorter codes to more frequent symbols.',
      '<strong>Prefix-free</strong>: no code is a prefix of any other — so codes can be decoded without ambiguity.',
      'Produces an <strong>optimal</strong> prefix-free code — no other prefix-free code has shorter average code length.',
    ],
    story: `The paper submarine's radio operator needs to compress expedition data before transmission — bandwidth is precious at 350 meters.

Huffman's algorithm builds the optimal encoding: find the two least-frequent species in the log, merge them into a parent node, repeat until a single tree remains. Most common species get the shortest codes — a 2-bit code for grouper versus a 7-bit code for that one-of-a-kind deep-sea anglerfish.

Total message size drops by 38%. The data arrives at the surface faster. The rare species still gets catalogued — just with a longer code, which is fair, since it appears less often.`,
    complexity: { time: 'O(n log n)', space: 'O(n)', note: 'Priority queue (min-heap) for efficient repeated minimum extraction.' },
    demo: null,
  },
};
