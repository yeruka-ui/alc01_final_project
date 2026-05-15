import type { Algorithm } from '../../types';

export const SORTING_ALGORITHMS: Record<number, Algorithm> = {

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
    demo: 'selection-sort',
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
    demo: 'bubble-sort',
    demoLabel: 'Watch Bubble Sort',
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
    demo: 'insertion-sort',
    demoLabel: 'Watch Insertion Sort',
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
    demo: 'merge-sort',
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
    demo: 'quick-sort',
    demoLabel: 'Watch Quicksort',
  },

  27: {
    id: 27,
    name: 'Heapsort',
    zone: 'kelp',
    emoji: '🏔️',
    tagline: 'The Quiet Shark Who Uses the Heap',
    difficulty: 3,
    category: 'Sorting',
    what: [
      'Two-phase algorithm: first build a <strong>max-heap</strong>, then repeatedly extract the maximum.',
      'Phase 1 — Heap Construction: rearrange the array into a max-heap in <strong>O(n)</strong> using bottom-up heapification.',
      'Phase 2 — Extraction: swap the root (max) with the last element, shrink the heap, sift the root down. Repeat n−1 times.',
      'Each extraction takes <strong>O(log n)</strong> — total for phase 2: O(n log n).',
      '<strong>In-place</strong>, <strong>not stable</strong>. Guaranteed Θ(n log n) in all cases.',
    ],
    story: `After watching Kuya Noel and Ate Mika argue about their sorting methods, a third shark — the quiet one — sorts the entire row of fish without a word.

First, she rearranges the fish into a <em>max-heap</em>: the heaviest fish always at the top, with each fish heavier than those below it in a specific tree structure. This takes O(n) — surprisingly fast.

Then she repeatedly lifts the heaviest fish from the top, places it at the end of the sorted row, and restores the heap. Each lift takes O(log n). After n−1 lifts, every fish is in order.

The other two sharks watch in silence. She has used the heap the whole time. They had not even noticed.`,
    complexity: { time: 'Θ(n log n) always', space: 'O(1)', note: 'In-place. Not stable. Typically slower than Quicksort in practice despite same asymptotic bound.' },
    demo: null,
  },
};
