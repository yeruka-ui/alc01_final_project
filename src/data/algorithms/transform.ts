import type { Algorithm } from '../../types';

export const TRANSFORM_ALGORITHMS: Record<number, Algorithm> = {

  43: {
    id: 43,
    name: 'Presorting',
    zone: 'seafloor',
    emoji: '📑',
    tagline: 'Sort Once, Search Forever',
    difficulty: 2,
    category: 'Transform and Conquer',
    what: [
      'A <strong>preprocessing technique</strong>: sort the data once, then exploit the sorted order for all future operations.',
      'Cost: O(n log n) for sorting. Benefit: every subsequent search becomes O(log n) via binary search.',
      'Break-even point: presorting pays off if searches are frequent relative to insertions.',
      'Also enables fast detection of duplicates (adjacent in sorted order), range queries, and order statistics.',
      'The classic example of <em>transform and conquer</em>: transform the problem into a more tractable form, then conquer it.',
    ],
    story: `Before Ensign Puting uses Binary Search on any catalog, she sorts it once. That initial O(n log n) investment converts every future search from O(n) to O(log n) — permanently.

If she runs 100 searches on 1,000 entries, unsorted costs 100,000 comparisons. Presorted costs 10,000 to sort plus ~1,000 for 100 binary searches — a 9x improvement that grows larger with more searches.

<strong>Dodong</strong> also discovered presorting solves his Unique Elements problem efficiently: after sorting, duplicates are adjacent. One linear scan finds them. The brute-force O(n²) check becomes O(n log n) + O(n) — a complete restructuring of the approach through a single sorting step.`,
    complexity: { time: 'O(n log n) upfront, O(log n) per search after', space: 'O(n)', note: 'A meta-technique. The actual sorting algorithm determines the upfront cost.' },
    demo: null,
  },

  44: {
    id: 44,
    name: 'Heap Construction',
    zone: 'seafloor',
    emoji: '🏗️',
    tagline: 'Build the Priority Queue in Linear Time',
    difficulty: 2,
    category: 'Transform and Conquer',
    what: [
      'Transforms an unsorted array into a <strong>max-heap</strong> in O(n) — faster than inserting elements one by one (which takes O(n log n)).',
      'A max-heap: a complete binary tree where each node is larger than its children. Root holds the maximum.',
      'Algorithm: start from the <strong>last internal node</strong> (index ⌊n/2⌋ − 1), sift it downward to its correct position. Move left toward the root, sifting each node down.',
      'Why O(n)? Most nodes are near the leaves where sift-down work is minimal. The math works out: O(n) total sift-down operations.',
      'Used as Phase 1 of Heapsort. Also builds priority queues for Prim\'s and Dijkstra\'s algorithms.',
    ],
    story: `The priority queue for specimen processing must deliver the highest-priority specimen first. But the specimens arrived out of order and need to be reorganized into a heap structure.

Naive approach: insert each specimen one by one, sifting up. O(n log n) total.

The efficient approach: treat the entire array as a complete binary tree. Starting from the last non-leaf node, sift each node downward into its correct position. Work toward the root.

The counterintuitive result: this takes only O(n) total operations, despite each individual sift-down taking O(log n) in the worst case. Most nodes are near the bottom, where sift-down distances are short. The mathematics of heap heights makes O(n) exact.`,
    complexity: { time: 'O(n)', space: 'O(1) in-place', note: 'Linear despite appearing O(n log n) — most sift-downs are short.' },
    demo: null,
  },

  45: {
    id: 45,
    name: 'Heap Root Deletion',
    zone: 'seafloor',
    emoji: '⬆️',
    tagline: 'Remove the Maximum and Restore the Heap',
    difficulty: 2,
    category: 'Transform and Conquer',
    what: [
      'Removes the <strong>root</strong> (the maximum in a max-heap) and restores the heap property.',
      'Step 1: Swap the root with the <strong>last element</strong> in the heap.',
      'Step 2: Shrink the heap by 1 (the old root is now in its sorted position).',
      'Step 3: <strong>Sift down</strong> the new root until it\'s larger than both its children.',
      'Each deletion takes <strong>O(log n)</strong> — the height of the heap.',
      'Repeated n times produces a sorted array (Heapsort). Used in priority queues to always serve the highest-priority item.',
    ],
    story: `The specimen processing queue runs continuously: always deliver the next highest-priority specimen first. After each delivery, the queue must reorganize.

Swap the top specimen (highest priority) with the last one in the queue. Deliver the top specimen — it\'s done. Now the queue has one fewer item, but the last specimen promoted to the top may not belong there.

Sift it downward: compare it to both children, swap with whichever child is larger if either is larger. Repeat until it settles. The heap property is restored in O(log n) steps.

Apply this n times to a full heap: the specimens arrive sorted by priority, one at a time. That sequence of deletions is exactly Heapsort Phase 2.`,
    complexity: { time: 'O(log n) per deletion', space: 'O(1)', note: 'n deletions = O(n log n) = Heapsort.' },
    demo: null,
  },

  46: {
    id: 46,
    name: 'Problem Reduction',
    zone: 'seafloor',
    emoji: '🔄',
    tagline: 'Solve This Problem by Turning It Into One You Already Know',
    difficulty: 3,
    category: 'Transform and Conquer',
    what: [
      'A meta-technique: solve problem A by <strong>transforming it</strong> into an instance of problem B, solving B, and converting the answer back.',
      'Requires: a forward transformation (A → B), a solver for B, and a backward transformation (B\'s answer → A\'s answer).',
      'The total cost: forward transform + solve B + backward transform. Worth it when B has a better known algorithm than A.',
      'Example: finding the longest path in a DAG reduces to shortest path with negated weights.',
      'The most powerful use: proving NP-completeness by reducing a known NP-complete problem to the new problem.',
    ],
    story: `The crew discovers that finding the <em>longest</em> path in the cave system DAG is equivalent to finding the <em>shortest</em> path with all edge weights negated.

By reducing one problem to a known problem — Dijkstra's shortest path — they avoid implementing a new algorithm entirely. The transformation takes O(E) to negate the weights. Dijkstra runs. The answer is negated back.

Problem reduction is how computer scientists prove that new problems are hard: if you can efficiently reduce a known hard problem (like TSP) to the new problem, the new problem must be at least as hard. It is the bridge between theory and practice, between known and unknown.`,
    complexity: { time: 'Reduction cost + cost of solving B', space: 'Varies', note: 'The most important use: NP-completeness proofs via reduction.' },
    demo: null,
  },
};
