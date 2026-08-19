// ──────────────────────────────────────────────
// CPRecal — Utility Functions
// ──────────────────────────────────────────────

export const PATTERNS = [
  'Arrays & Hashing',
  'Math & Geometry',
  'Dynamic Programming',
  '2D DP',
  'Sorting',
  'Graphs',
  'Advanced Graphs',
  'Greedy',
  'Binary Search',
  'Database',
  'Bit Manipulation',
  'Trees',
  'Prefix Sum',
  'Two Pointers',
  'Heap / Priority Queue',
  'Simulation',
  'Counting',
  'Stack',
  'Sliding Window',
  'Enumeration',
  'Design',
  'Backtracking',
  'Number Theory',
  'Union-Find',
  'Linked List'
].sort();

/**
 * Generates a LeetCode URL from a title slug
 * @param {string} titleSlug - The LeetCode problem title slug
 * @returns {string} The full LeetCode URL
 */
export const getLeetCodeUrl = (titleSlug) => {
  return `https://leetcode.com/problems/${titleSlug}/`;
};
