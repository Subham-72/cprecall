// ──────────────────────────────────────────────
// CPRecall — Realistic Mock Data
// ──────────────────────────────────────────────

export const PATTERNS = [
  'Two Pointers', 'Sliding Window', 'Binary Search', 'BFS', 'DFS',
  'Dynamic Programming', 'Backtracking', 'Stack', 'Linked List',
  'Hash Map', 'Greedy', 'Heap / Priority Queue', 'Graph',
  'Tree', 'Trie', 'Union Find', 'Divide and Conquer', 'Bit Manipulation'
];

// Cumulative pattern mastery & FSRS pattern recall schedule for the mock user
export const patternMasteryData = [
  { id: 'two-pointers',        name: 'Two Pointers',          mastery: 82, solved: 8,  total: 25, nextRecall: '2026-08-17', recallDue: true,  intervalDays: 4, problemIds: [1, 2, 3, 4, 5, 17, 18, 19, 28] },
  { id: 'sliding-window',      name: 'Sliding Window',        mastery: 74, solved: 6,  total: 20, nextRecall: '2026-08-17', recallDue: true,  intervalDays: 3, problemIds: [3, 6, 7, 8, 9, 20, 29] },
  { id: 'dp',                  name: 'Dynamic Programming',   mastery: 35, solved: 3,  total: 30, nextRecall: '2026-08-17', recallDue: true,  intervalDays: 1, problemIds: [8, 9, 20, 30] },
  { id: 'heap',                name: 'Heap / Priority Queue', mastery: 29, solved: 2,  total: 14, nextRecall: '2026-08-17', recallDue: true,  intervalDays: 1, problemIds: [9, 20, 31] },
  { id: 'bfs',                 name: 'BFS',                   mastery: 45, solved: 3,  total: 18, nextRecall: '2026-08-18', recallDue: false, intervalDays: 2, problemIds: [14, 15, 16] },
  { id: 'graph',               name: 'Graph',                 mastery: 38, solved: 2,  total: 20, nextRecall: '2026-08-18', recallDue: false, intervalDays: 2, problemIds: [14, 15, 23, 24] },
  { id: 'dfs',                 name: 'DFS',                   mastery: 58, solved: 4,  total: 20, nextRecall: '2026-08-19', recallDue: false, intervalDays: 3, problemIds: [14, 15, 16, 17] },
  { id: 'binary-search',       name: 'Binary Search',         mastery: 68, solved: 5,  total: 22, nextRecall: '2026-08-20', recallDue: false, intervalDays: 6, problemIds: [4, 10, 11, 12, 13] },
  { id: 'backtracking',        name: 'Backtracking',          mastery: 41, solved: 2,  total: 15, nextRecall: '2026-08-21', recallDue: false, intervalDays: 3, problemIds: [16, 17] },
  { id: 'greedy',              name: 'Greedy',                mastery: 62, solved: 4,  total: 16, nextRecall: '2026-08-22', recallDue: false, intervalDays: 8, problemIds: [5, 6, 18, 19] },
  { id: 'tree',                name: 'Tree',                  mastery: 72, solved: 5,  total: 18, nextRecall: '2026-08-24', recallDue: false, intervalDays: 12, problemIds: [12, 13, 16, 17, 19] },
  { id: 'stack',               name: 'Stack',                 mastery: 78, solved: 5,  total: 15, nextRecall: '2026-08-25', recallDue: false, intervalDays: 14, problemIds: [5, 6, 10, 11, 18] },
  { id: 'linked-list',         name: 'Linked List',           mastery: 88, solved: 6,  total: 12, nextRecall: '2026-08-26', recallDue: false, intervalDays: 22, problemIds: [1, 2, 12, 13, 19, 20] },
  { id: 'hash-map',            name: 'Hash Map',              mastery: 91, solved: 7,  total: 18, nextRecall: '2026-08-27', recallDue: false, intervalDays: 25, problemIds: [1, 2, 3, 7, 8, 14, 15] },
  { id: 'trie',                name: 'Trie',                  mastery: 0,  solved: 0,  total: 8,  nextRecall: null,         recallDue: false, intervalDays: 0, problemIds: [21, 22] },
  { id: 'union-find',          name: 'Union Find',            mastery: 0,  solved: 0,  total: 6,  nextRecall: null,         recallDue: false, intervalDays: 0, problemIds: [23, 24] },
  { id: 'divide-and-conquer',  name: 'Divide and Conquer',    mastery: 0,  solved: 0,  total: 10, nextRecall: null,         recallDue: false, intervalDays: 0, problemIds: [25] },
  { id: 'bit-manipulation',    name: 'Bit Manipulation',      mastery: 0,  solved: 0,  total: 12, nextRecall: null,         recallDue: false, intervalDays: 0, problemIds: [26, 27] },
];

// Mock problems with user-specific data
export const problemsData = [
  {
    id: 1,
    leetcodeId: 1,
    title: 'Two Sum',
    titleSlug: 'two-sum',
    difficulty: 'Easy',
    patterns: ['Hash Map', 'Two Pointers'],
    solved: true,
    mastery: 92,
    masteryBreakdown: {
      solutionEfficiency: 95,
      timeComplexity: 100,
      submissionsUntilSuccess: 90,
      timeTaken: 85,
      hintsUsed: 90,
    },
    solvingData: {
      timeTaken: '8m 23s',
      timeTakenMs: 503000,
      submissions: 1,
      runtime: '76 ms',
      memory: '42.4 MB',
      language: 'Python3',
      hintsUsed: 0,
      solvedAt: '2026-08-15T10:30:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(n)',
      optimalTC: 'O(n)',
      optimalSC: 'O(n)',
      explanation: 'Uses a hash map to store complements, achieving optimal linear time.',
    },
    fsrs: {
      nextReview: '2026-08-20',
      interval: 5,
      easeFactor: 2.5,
      rating: 4,
    },
    acceptedCode: `class Solution:
    def twoSum(self, nums, target):
        seen = {}
        for i, num in enumerate(nums):
            comp = target - num
            if comp in seen:
                return [seen[comp], i]
            seen[num] = i`,
  },
  {
    id: 2,
    leetcodeId: 15,
    title: '3Sum',
    titleSlug: '3sum',
    difficulty: 'Medium',
    patterns: ['Two Pointers', 'Hash Map', 'Sorting'],
    solved: true,
    mastery: 72,
    masteryBreakdown: {
      solutionEfficiency: 80,
      timeComplexity: 75,
      submissionsUntilSuccess: 60,
      timeTaken: 65,
      hintsUsed: 80,
    },
    solvingData: {
      timeTaken: '25m 10s',
      timeTakenMs: 1510000,
      submissions: 3,
      runtime: '892 ms',
      memory: '18.2 MB',
      language: 'Python3',
      hintsUsed: 1,
      solvedAt: '2026-08-14T14:20:00Z',
    },
    analysis: {
      actualTC: 'O(n²)',
      actualSC: 'O(n)',
      optimalTC: 'O(n²)',
      optimalSC: 'O(1)',
      explanation: 'Sort + two pointers approach. Space could be optimized.',
    },
    fsrs: {
      nextReview: '2026-08-17',
      interval: 3,
      easeFactor: 2.2,
      rating: 3,
    },
    acceptedCode: `class Solution:
    def threeSum(self, nums):
        nums.sort()
        result = []
        for i in range(len(nums) - 2):
            if i > 0 and nums[i] == nums[i-1]: continue
            l, r = i + 1, len(nums) - 1
            while l < r:
                s = nums[i] + nums[l] + nums[r]
                if s < 0: l += 1
                elif s > 0: r -= 1
                else:
                    result.append([nums[i], nums[l], nums[r]])
                    while l < r and nums[l] == nums[l+1]: l += 1
                    while l < r and nums[r] == nums[r-1]: r -= 1
                    l += 1; r -= 1
        return result`,
  },
  {
    id: 3,
    leetcodeId: 3,
    title: 'Longest Substring Without Repeating Characters',
    titleSlug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    patterns: ['Sliding Window', 'Hash Map', 'Two Pointers'],
    solved: true,
    mastery: 85,
    masteryBreakdown: {
      solutionEfficiency: 90,
      timeComplexity: 100,
      submissionsUntilSuccess: 80,
      timeTaken: 70,
      hintsUsed: 80,
    },
    solvingData: {
      timeTaken: '18m 45s',
      timeTakenMs: 1125000,
      submissions: 2,
      runtime: '56 ms',
      memory: '14.1 MB',
      language: 'Python3',
      hintsUsed: 1,
      solvedAt: '2026-08-13T09:15:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(min(n,m))',
      optimalTC: 'O(n)',
      optimalSC: 'O(min(n,m))',
      explanation: 'Optimal sliding window with hash set for character tracking.',
    },
    fsrs: {
      nextReview: '2026-08-22',
      interval: 9,
      easeFactor: 2.6,
      rating: 4,
    },
    acceptedCode: `class Solution:
    def lengthOfLongestSubstring(self, s):
        char_set = set()
        l = res = 0
        for r in range(len(s)):
            while s[r] in char_set:
                char_set.remove(s[l])
                l += 1
            char_set.add(s[r])
            res = max(res, r - l + 1)
        return res`,
  },
  {
    id: 4,
    leetcodeId: 33,
    title: 'Search in Rotated Sorted Array',
    titleSlug: 'search-in-rotated-sorted-array',
    difficulty: 'Medium',
    patterns: ['Binary Search', 'Two Pointers'],
    solved: true,
    mastery: 65,
    masteryBreakdown: {
      solutionEfficiency: 70,
      timeComplexity: 75,
      submissionsUntilSuccess: 50,
      timeTaken: 60,
      hintsUsed: 70,
    },
    solvingData: {
      timeTaken: '32m 00s',
      timeTakenMs: 1920000,
      submissions: 4,
      runtime: '44 ms',
      memory: '13.8 MB',
      language: 'Python3',
      hintsUsed: 1,
      solvedAt: '2026-08-12T16:00:00Z',
    },
    analysis: {
      actualTC: 'O(log n)',
      actualSC: 'O(1)',
      optimalTC: 'O(log n)',
      optimalSC: 'O(1)',
      explanation: 'Modified binary search handling both halves. Optimal solution.',
    },
    fsrs: {
      nextReview: '2026-08-18',
      interval: 6,
      easeFactor: 2.3,
      rating: 3,
    },
    acceptedCode: `class Solution:
    def search(self, nums, target):
        l, r = 0, len(nums) - 1
        while l <= r:
            mid = (l + r) // 2
            if nums[mid] == target: return mid
            if nums[l] <= nums[mid]:
                if nums[l] <= target < nums[mid]: r = mid - 1
                else: l = mid + 1
            else:
                if nums[mid] < target <= nums[r]: l = mid + 1
                else: r = mid - 1
        return -1`,
  },
  {
    id: 5,
    leetcodeId: 20,
    title: 'Valid Parentheses',
    titleSlug: 'valid-parentheses',
    difficulty: 'Easy',
    patterns: ['Stack', 'Two Pointers'],
    solved: true,
    mastery: 95,
    masteryBreakdown: {
      solutionEfficiency: 100,
      timeComplexity: 100,
      submissionsUntilSuccess: 95,
      timeTaken: 90,
      hintsUsed: 85,
    },
    solvingData: {
      timeTaken: '5m 12s',
      timeTakenMs: 312000,
      submissions: 1,
      runtime: '32 ms',
      memory: '13.2 MB',
      language: 'Python3',
      hintsUsed: 0,
      solvedAt: '2026-08-11T11:00:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(n)',
      optimalTC: 'O(n)',
      optimalSC: 'O(n)',
      explanation: 'Classic stack-based matching. Optimal solution.',
    },
    fsrs: {
      nextReview: '2026-08-25',
      interval: 14,
      easeFactor: 2.8,
      rating: 4,
    },
    acceptedCode: `class Solution:
    def isValid(self, s):
        stack = []
        mapping = {')': '(', '}': '{', ']': '['}
        for c in s:
            if c in mapping:
                if stack and stack[-1] == mapping[c]:
                    stack.pop()
                else:
                    return False
            else:
                stack.append(c)
        return not stack`,
  },
  {
    id: 6,
    leetcodeId: 76,
    title: 'Minimum Window Substring',
    titleSlug: 'minimum-window-substring',
    difficulty: 'Hard',
    patterns: ['Sliding Window', 'Stack'],
    solved: true,
    mastery: 48,
    masteryBreakdown: {
      solutionEfficiency: 55,
      timeComplexity: 50,
      submissionsUntilSuccess: 35,
      timeTaken: 40,
      hintsUsed: 55,
    },
    solvingData: {
      timeTaken: '55m 30s',
      timeTakenMs: 3330000,
      submissions: 7,
      runtime: '120 ms',
      memory: '15.1 MB',
      language: 'Python3',
      hintsUsed: 3,
      solvedAt: '2026-08-10T20:00:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(n)',
      optimalTC: 'O(n)',
      optimalSC: 'O(k)',
      explanation: 'Sliding window with counter. Space slightly sub-optimal.',
    },
    fsrs: {
      nextReview: '2026-08-17',
      interval: 1,
      easeFactor: 1.8,
      rating: 2,
    },
    acceptedCode: `class Solution:
    def minWindow(self, s, t):
        from collections import Counter
        need = Counter(t)
        missing = len(t)
        l = start = end = 0
        for r, c in enumerate(s, 1):
            if need[c] > 0: missing -= 1
            need[c] -= 1
            if not missing:
                while need[s[l]] < 0:
                    need[s[l]] += 1
                    l += 1
                if not end or r - l <= end - start:
                    start, end = l, r
                need[s[l]] += 1
                missing += 1
                l += 1
        return s[start:end]`,
  },
  {
    id: 7,
    leetcodeId: 49,
    title: 'Group Anagrams',
    titleSlug: 'group-anagrams',
    difficulty: 'Medium',
    patterns: ['Hash Map', 'Sliding Window'],
    solved: true,
    mastery: 78,
    masteryBreakdown: {
      solutionEfficiency: 85,
      timeComplexity: 80,
      submissionsUntilSuccess: 75,
      timeTaken: 70,
      hintsUsed: 75,
    },
    solvingData: {
      timeTaken: '14m 00s',
      timeTakenMs: 840000,
      submissions: 2,
      runtime: '88 ms',
      memory: '17.5 MB',
      language: 'Python3',
      hintsUsed: 0,
      solvedAt: '2026-08-09T15:30:00Z',
    },
    analysis: {
      actualTC: 'O(n * k log k)',
      actualSC: 'O(n * k)',
      optimalTC: 'O(n * k)',
      optimalSC: 'O(n * k)',
      explanation: 'Sorting-based grouping. Could use character count for O(n*k).',
    },
    fsrs: {
      nextReview: '2026-08-19',
      interval: 10,
      easeFactor: 2.4,
      rating: 3,
    },
    acceptedCode: `class Solution:
    def groupAnagrams(self, strs):
        from collections import defaultdict
        groups = defaultdict(list)
        for s in strs:
            groups[tuple(sorted(s))].append(s)
        return list(groups.values())`,
  },
  {
    id: 8,
    leetcodeId: 5,
    title: 'Longest Palindromic Substring',
    titleSlug: 'longest-palindromic-substring',
    difficulty: 'Medium',
    patterns: ['Dynamic Programming', 'Hash Map'],
    solved: true,
    mastery: 55,
    masteryBreakdown: {
      solutionEfficiency: 60,
      timeComplexity: 50,
      submissionsUntilSuccess: 50,
      timeTaken: 55,
      hintsUsed: 55,
    },
    solvingData: {
      timeTaken: '35m 00s',
      timeTakenMs: 2100000,
      submissions: 5,
      runtime: '1200 ms',
      memory: '14.2 MB',
      language: 'Python3',
      hintsUsed: 2,
      solvedAt: '2026-08-08T18:00:00Z',
    },
    analysis: {
      actualTC: 'O(n²)',
      actualSC: 'O(1)',
      optimalTC: 'O(n)',
      optimalSC: 'O(n)',
      explanation: 'Expand around center approach. Manacher\'s algorithm would be O(n).',
    },
    fsrs: {
      nextReview: '2026-08-17',
      interval: 2,
      easeFactor: 2.0,
      rating: 2,
    },
    acceptedCode: `class Solution:
    def longestPalindrome(self, s):
        res = ""
        for i in range(len(s)):
            for l, r in [(i, i), (i, i+1)]:
                while l >= 0 and r < len(s) and s[l] == s[r]:
                    if r - l + 1 > len(res):
                        res = s[l:r+1]
                    l -= 1; r += 1
        return res`,
  },
  {
    id: 9,
    leetcodeId: 23,
    title: 'Merge k Sorted Lists',
    titleSlug: 'merge-k-sorted-lists',
    difficulty: 'Hard',
    patterns: ['Heap / Priority Queue', 'Dynamic Programming'],
    solved: true,
    mastery: 42,
    masteryBreakdown: {
      solutionEfficiency: 45,
      timeComplexity: 50,
      submissionsUntilSuccess: 30,
      timeTaken: 35,
      hintsUsed: 50,
    },
    solvingData: {
      timeTaken: '48m 00s',
      timeTakenMs: 2880000,
      submissions: 6,
      runtime: '98 ms',
      memory: '18.9 MB',
      language: 'Python3',
      hintsUsed: 2,
      solvedAt: '2026-08-07T21:00:00Z',
    },
    analysis: {
      actualTC: 'O(n * k)',
      actualSC: 'O(1)',
      optimalTC: 'O(n log k)',
      optimalSC: 'O(k)',
      explanation: 'Iterative merge approach. Heap-based merge would be O(n log k).',
    },
    fsrs: {
      nextReview: '2026-08-17',
      interval: 1,
      easeFactor: 1.7,
      rating: 2,
    },
    acceptedCode: `# Sub-optimal brute force merge
class Solution:
    def mergeKLists(self, lists):
        nodes = []
        for l in lists:
            while l:
                nodes.append(l.val)
                l = l.next
        nodes.sort()
        dummy = cur = ListNode(0)
        for v in nodes:
            cur.next = ListNode(v)
            cur = cur.next
        return dummy.next`,
  },
  {
    id: 10,
    leetcodeId: 155,
    title: 'Min Stack',
    titleSlug: 'min-stack',
    difficulty: 'Medium',
    patterns: ['Stack', 'Binary Search'],
    solved: true,
    mastery: 88,
    masteryBreakdown: {
      solutionEfficiency: 95,
      timeComplexity: 100,
      submissionsUntilSuccess: 85,
      timeTaken: 75,
      hintsUsed: 80,
    },
    solvingData: {
      timeTaken: '12m 00s',
      timeTakenMs: 720000,
      submissions: 1,
      runtime: '48 ms',
      memory: '15.8 MB',
      language: 'Python3',
      hintsUsed: 0,
      solvedAt: '2026-08-06T10:00:00Z',
    },
    analysis: {
      actualTC: 'O(1)',
      actualSC: 'O(n)',
      optimalTC: 'O(1)',
      optimalSC: 'O(n)',
      explanation: 'Two-stack approach maintaining min at each level. Optimal.',
    },
    fsrs: {
      nextReview: '2026-08-24',
      interval: 18,
      easeFactor: 2.7,
      rating: 4,
    },
    acceptedCode: `class MinStack:
    def __init__(self):
        self.stack = []
        self.min_stack = []
    def push(self, val):
        self.stack.append(val)
        self.min_stack.append(min(val, self.min_stack[-1] if self.min_stack else val))
    def pop(self):
        self.stack.pop()
        self.min_stack.pop()
    def top(self):
        return self.stack[-1]
    def getMin(self):
        return self.min_stack[-1]`,
  },
  {
    id: 11,
    leetcodeId: 704,
    title: 'Binary Search',
    titleSlug: 'binary-search',
    difficulty: 'Easy',
    patterns: ['Binary Search', 'Stack'],
    solved: true,
    mastery: 96,
    masteryBreakdown: {
      solutionEfficiency: 100,
      timeComplexity: 100,
      submissionsUntilSuccess: 95,
      timeTaken: 90,
      hintsUsed: 95,
    },
    solvingData: {
      timeTaken: '4m 00s',
      timeTakenMs: 240000,
      submissions: 1,
      runtime: '28 ms',
      memory: '14.6 MB',
      language: 'Python3',
      hintsUsed: 0,
      solvedAt: '2026-08-05T09:00:00Z',
    },
    analysis: {
      actualTC: 'O(log n)',
      actualSC: 'O(1)',
      optimalTC: 'O(log n)',
      optimalSC: 'O(1)',
      explanation: 'Standard binary search. Optimal.',
    },
    fsrs: {
      nextReview: '2026-08-28',
      interval: 23,
      easeFactor: 2.9,
      rating: 4,
    },
    acceptedCode: `class Solution:
    def search(self, nums, target):
        l, r = 0, len(nums) - 1
        while l <= r:
            m = (l + r) // 2
            if nums[m] == target: return m
            elif nums[m] < target: l = m + 1
            else: r = m - 1
        return -1`,
  },
  {
    id: 12,
    leetcodeId: 206,
    title: 'Reverse Linked List',
    titleSlug: 'reverse-linked-list',
    difficulty: 'Easy',
    patterns: ['Linked List', 'Tree'],
    solved: true,
    mastery: 94,
    masteryBreakdown: {
      solutionEfficiency: 100,
      timeComplexity: 100,
      submissionsUntilSuccess: 95,
      timeTaken: 85,
      hintsUsed: 85,
    },
    solvingData: {
      timeTaken: '6m 30s',
      timeTakenMs: 390000,
      submissions: 1,
      runtime: '36 ms',
      memory: '15.4 MB',
      language: 'Python3',
      hintsUsed: 0,
      solvedAt: '2026-08-04T08:00:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(1)',
      optimalTC: 'O(n)',
      optimalSC: 'O(1)',
      explanation: 'Iterative pointer reversal. Optimal.',
    },
    fsrs: {
      nextReview: '2026-08-26',
      interval: 22,
      easeFactor: 2.8,
      rating: 4,
    },
    acceptedCode: `class Solution:
    def reverseList(self, head):
        prev, curr = None, head
        while curr:
            nxt = curr.next
            curr.next = prev
            prev = curr
            curr = nxt
        return prev`,
  },
  {
    id: 13,
    leetcodeId: 21,
    title: 'Merge Two Sorted Lists',
    titleSlug: 'merge-two-sorted-lists',
    difficulty: 'Easy',
    patterns: ['Linked List', 'Binary Search', 'Tree'],
    solved: true,
    mastery: 90,
    masteryBreakdown: {
      solutionEfficiency: 100,
      timeComplexity: 100,
      submissionsUntilSuccess: 90,
      timeTaken: 80,
      hintsUsed: 75,
    },
    solvingData: {
      timeTaken: '7m 15s',
      timeTakenMs: 435000,
      submissions: 1,
      runtime: '40 ms',
      memory: '14.0 MB',
      language: 'Python3',
      hintsUsed: 1,
      solvedAt: '2026-08-03T12:00:00Z',
    },
    analysis: {
      actualTC: 'O(n + m)',
      actualSC: 'O(1)',
      optimalTC: 'O(n + m)',
      optimalSC: 'O(1)',
      explanation: 'Iterative merge with dummy head. Optimal.',
    },
    fsrs: {
      nextReview: '2026-08-27',
      interval: 24,
      easeFactor: 2.7,
      rating: 4,
    },
    acceptedCode: `class Solution:
    def mergeTwoLists(self, l1, l2):
        dummy = cur = ListNode(0)
        while l1 and l2:
            if l1.val < l2.val:
                cur.next = l1
                l1 = l1.next
            else:
                cur.next = l2
                l2 = l2.next
            cur = cur.next
        cur.next = l1 or l2
        return dummy.next`,
  },
  {
    id: 14,
    leetcodeId: 200,
    title: 'Number of Islands',
    titleSlug: 'number-of-islands',
    difficulty: 'Medium',
    patterns: ['BFS', 'DFS', 'Graph', 'Hash Map'],
    solved: true,
    mastery: 60,
    masteryBreakdown: {
      solutionEfficiency: 65,
      timeComplexity: 75,
      submissionsUntilSuccess: 55,
      timeTaken: 50,
      hintsUsed: 50,
    },
    solvingData: {
      timeTaken: '28m 00s',
      timeTakenMs: 1680000,
      submissions: 3,
      runtime: '312 ms',
      memory: '16.1 MB',
      language: 'Python3',
      hintsUsed: 2,
      solvedAt: '2026-08-02T17:00:00Z',
    },
    analysis: {
      actualTC: 'O(m * n)',
      actualSC: 'O(m * n)',
      optimalTC: 'O(m * n)',
      optimalSC: 'O(min(m, n))',
      explanation: 'DFS flood fill. BFS with queue would use less stack space.',
    },
    fsrs: {
      nextReview: '2026-08-18',
      interval: 3,
      easeFactor: 2.1,
      rating: 3,
    },
    acceptedCode: `class Solution:
    def numIslands(self, grid):
        if not grid: return 0
        count = 0
        for i in range(len(grid)):
            for j in range(len(grid[0])):
                if grid[i][j] == '1':
                    self.dfs(grid, i, j)
                    count += 1
        return count
    def dfs(self, grid, i, j):
        if i < 0 or j < 0 or i >= len(grid) or j >= len(grid[0]) or grid[i][j] != '1':
            return
        grid[i][j] = '0'
        self.dfs(grid, i+1, j)
        self.dfs(grid, i-1, j)
        self.dfs(grid, i, j+1)
        self.dfs(grid, i, j-1)`,
  },
  {
    id: 15,
    leetcodeId: 994,
    title: 'Rotting Oranges',
    titleSlug: 'rotting-oranges',
    difficulty: 'Medium',
    patterns: ['BFS', 'Graph', 'Hash Map'],
    solved: true,
    mastery: 52,
    masteryBreakdown: {
      solutionEfficiency: 55,
      timeComplexity: 60,
      submissionsUntilSuccess: 45,
      timeTaken: 45,
      hintsUsed: 50,
    },
    solvingData: {
      timeTaken: '30m 00s',
      timeTakenMs: 1800000,
      submissions: 4,
      runtime: '68 ms',
      memory: '13.9 MB',
      language: 'Python3',
      hintsUsed: 2,
      solvedAt: '2026-08-01T14:00:00Z',
    },
    analysis: {
      actualTC: 'O(m * n)',
      actualSC: 'O(m * n)',
      optimalTC: 'O(m * n)',
      optimalSC: 'O(m * n)',
      explanation: 'Multi-source BFS. Correct approach but took many attempts.',
    },
    fsrs: {
      nextReview: '2026-08-17',
      interval: 2,
      easeFactor: 1.9,
      rating: 2,
    },
    acceptedCode: `class Solution:
    def orangesRotting(self, grid):
        from collections import deque
        q = deque()
        fresh = 0
        for i in range(len(grid)):
            for j in range(len(grid[0])):
                if grid[i][j] == 2: q.append((i, j, 0))
                elif grid[i][j] == 1: fresh += 1
        time = 0
        while q:
            i, j, t = q.popleft()
            for di, dj in [(1,0),(-1,0),(0,1),(0,-1)]:
                ni, nj = i+di, j+dj
                if 0 <= ni < len(grid) and 0 <= nj < len(grid[0]) and grid[ni][nj] == 1:
                    grid[ni][nj] = 2
                    fresh -= 1
                    time = t + 1
                    q.append((ni, nj, t+1))
        return -1 if fresh else time`,
  },
  {
    id: 16,
    leetcodeId: 112,
    title: 'Path Sum',
    titleSlug: 'path-sum',
    difficulty: 'Easy',
    patterns: ['DFS', 'Backtracking', 'Tree'],
    solved: true,
    mastery: 76,
    masteryBreakdown: {
      solutionEfficiency: 80,
      timeComplexity: 85,
      submissionsUntilSuccess: 70,
      timeTaken: 70,
      hintsUsed: 70,
    },
    solvingData: {
      timeTaken: '10m 00s',
      timeTakenMs: 600000,
      submissions: 2,
      runtime: '44 ms',
      memory: '15.0 MB',
      language: 'Python3',
      hintsUsed: 1,
      solvedAt: '2026-07-30T11:00:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(h)',
      optimalTC: 'O(n)',
      optimalSC: 'O(h)',
      explanation: 'Recursive DFS checking path sum. Optimal.',
    },
    fsrs: {
      nextReview: '2026-08-19',
      interval: 5,
      easeFactor: 2.4,
      rating: 3,
    },
    acceptedCode: `class Solution:
    def hasPathSum(self, root, targetSum):
        if not root: return False
        if not root.left and not root.right:
            return targetSum == root.val
        return (self.hasPathSum(root.left, targetSum - root.val) or
                self.hasPathSum(root.right, targetSum - root.val))`,
  },
  {
    id: 17,
    leetcodeId: 46,
    title: 'Permutations',
    titleSlug: 'permutations',
    difficulty: 'Medium',
    patterns: ['Backtracking', 'DFS', 'Two Pointers', 'Tree'],
    solved: true,
    mastery: 58,
    masteryBreakdown: {
      solutionEfficiency: 60,
      timeComplexity: 65,
      submissionsUntilSuccess: 50,
      timeTaken: 55,
      hintsUsed: 50,
    },
    solvingData: {
      timeTaken: '22m 00s',
      timeTakenMs: 1320000,
      submissions: 3,
      runtime: '52 ms',
      memory: '14.0 MB',
      language: 'Python3',
      hintsUsed: 2,
      solvedAt: '2026-07-28T16:00:00Z',
    },
    analysis: {
      actualTC: 'O(n * n!)',
      actualSC: 'O(n * n!)',
      optimalTC: 'O(n * n!)',
      optimalSC: 'O(n)',
      explanation: 'Standard backtracking. Space includes output; in-place swaps would save space.',
    },
    fsrs: {
      nextReview: '2026-08-17',
      interval: 3,
      easeFactor: 2.0,
      rating: 2,
    },
    acceptedCode: `class Solution:
    def permute(self, nums):
        result = []
        def backtrack(path, remaining):
            if not remaining:
                result.append(path[:])
                return
            for i in range(len(remaining)):
                path.append(remaining[i])
                backtrack(path, remaining[:i] + remaining[i+1:])
                path.pop()
        backtrack([], nums)
        return result`,
  },
  {
    id: 18,
    leetcodeId: 55,
    title: 'Jump Game',
    titleSlug: 'jump-game',
    difficulty: 'Medium',
    patterns: ['Greedy', 'Stack', 'Two Pointers'],
    solved: true,
    mastery: 70,
    masteryBreakdown: {
      solutionEfficiency: 75,
      timeComplexity: 80,
      submissionsUntilSuccess: 65,
      timeTaken: 60,
      hintsUsed: 65,
    },
    solvingData: {
      timeTaken: '20m 00s',
      timeTakenMs: 1200000,
      submissions: 2,
      runtime: '68 ms',
      memory: '15.2 MB',
      language: 'Python3',
      hintsUsed: 1,
      solvedAt: '2026-07-26T13:00:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(1)',
      optimalTC: 'O(n)',
      optimalSC: 'O(1)',
      explanation: 'Greedy approach tracking max reachable index. Optimal.',
    },
    fsrs: {
      nextReview: '2026-08-20',
      interval: 8,
      easeFactor: 2.3,
      rating: 3,
    },
    acceptedCode: `class Solution:
    def canJump(self, nums):
        max_reach = 0
        for i, n in enumerate(nums):
            if i > max_reach: return False
            max_reach = max(max_reach, i + n)
        return True`,
  },
  {
    id: 19,
    leetcodeId: 141,
    title: 'Linked List Cycle',
    titleSlug: 'linked-list-cycle',
    difficulty: 'Easy',
    patterns: ['Linked List', 'Two Pointers', 'Greedy', 'Tree'],
    solved: true,
    mastery: 93,
    masteryBreakdown: {
      solutionEfficiency: 100,
      timeComplexity: 100,
      submissionsUntilSuccess: 95,
      timeTaken: 80,
      hintsUsed: 85,
    },
    solvingData: {
      timeTaken: '5m 45s',
      timeTakenMs: 345000,
      submissions: 1,
      runtime: '52 ms',
      memory: '17.6 MB',
      language: 'Python3',
      hintsUsed: 0,
      solvedAt: '2026-07-25T09:30:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(1)',
      optimalTC: 'O(n)',
      optimalSC: 'O(1)',
      explanation: 'Floyd\'s cycle detection. Optimal.',
    },
    fsrs: {
      nextReview: '2026-08-30',
      interval: 30,
      easeFactor: 2.9,
      rating: 4,
    },
    acceptedCode: `class Solution:
    def hasCycle(self, head):
        slow = fast = head
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next
            if slow == fast:
                return True
        return False`,
  },
  {
    id: 20,
    leetcodeId: 70,
    title: 'Climbing Stairs',
    titleSlug: 'climbing-stairs',
    difficulty: 'Easy',
    patterns: ['Dynamic Programming', 'Sliding Window', 'Linked List', 'Heap / Priority Queue'],
    solved: true,
    mastery: 87,
    masteryBreakdown: {
      solutionEfficiency: 95,
      timeComplexity: 100,
      submissionsUntilSuccess: 85,
      timeTaken: 75,
      hintsUsed: 75,
    },
    solvingData: {
      timeTaken: '8m 00s',
      timeTakenMs: 480000,
      submissions: 1,
      runtime: '32 ms',
      memory: '13.1 MB',
      language: 'Python3',
      hintsUsed: 1,
      solvedAt: '2026-07-24T10:00:00Z',
    },
    analysis: {
      actualTC: 'O(n)',
      actualSC: 'O(1)',
      optimalTC: 'O(n)',
      optimalSC: 'O(1)',
      explanation: 'Bottom-up DP with space optimization. Optimal.',
    },
    fsrs: {
      nextReview: '2026-08-25',
      interval: 20,
      easeFactor: 2.7,
      rating: 4,
    },
    acceptedCode: `class Solution:
    def climbStairs(self, n):
        if n <= 2: return n
        a, b = 1, 2
        for _ in range(3, n + 1):
            a, b = b, a + b
        return b`,
  },
  {
    id: 21,
    leetcodeId: 208,
    title: 'Implement Trie (Prefix Tree)',
    titleSlug: 'implement-trie-prefix-tree',
    difficulty: 'Medium',
    patterns: ['Trie', 'Hash Map', 'Tree'],
    solved: false,
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 22,
    leetcodeId: 212,
    title: 'Word Search II',
    titleSlug: 'word-search-ii',
    difficulty: 'Hard',
    patterns: ['Trie', 'Backtracking', 'DFS'],
    solved: false,
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 23,
    leetcodeId: 323,
    title: 'Number of Connected Components in an Undirected Graph',
    titleSlug: 'number-of-connected-components-in-an-undirected-graph',
    difficulty: 'Medium',
    patterns: ['Union Find', 'Graph', 'BFS'],
    solved: false,
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 24,
    leetcodeId: 684,
    title: 'Redundant Connection',
    titleSlug: 'redundant-connection',
    difficulty: 'Medium',
    patterns: ['Union Find', 'Graph', 'DFS'],
    solved: false,
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 25,
    leetcodeId: 53,
    title: 'Maximum Subarray',
    titleSlug: 'maximum-subarray',
    difficulty: 'Medium',
    patterns: ['Divide and Conquer', 'Dynamic Programming'],
    solved: false,
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 26,
    leetcodeId: 191,
    title: 'Number of 1 Bits',
    titleSlug: 'number-of-1-bits',
    difficulty: 'Easy',
    patterns: ['Bit Manipulation'],
    solved: false,
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 27,
    leetcodeId: 136,
    title: 'Single Number',
    titleSlug: 'single-number',
    difficulty: 'Easy',
    patterns: ['Bit Manipulation', 'Hash Map'],
    solved: false,
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 28,
    leetcodeId: 11,
    title: 'Container With Most Water',
    titleSlug: 'container-with-most-water',
    difficulty: 'Medium',
    patterns: ['Two Pointers', 'Greedy'],
    solved: false,
    recommendedForRecall: true,
    recallTargetPattern: 'Two Pointers',
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 29,
    leetcodeId: 567,
    title: 'Permutation in String',
    titleSlug: 'permutation-in-string',
    difficulty: 'Medium',
    patterns: ['Sliding Window', 'Hash Map', 'Two Pointers'],
    solved: false,
    recommendedForRecall: true,
    recallTargetPattern: 'Sliding Window',
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 30,
    leetcodeId: 322,
    title: 'Coin Change',
    titleSlug: 'coin-change',
    difficulty: 'Medium',
    patterns: ['Dynamic Programming', 'BFS'],
    solved: false,
    recommendedForRecall: true,
    recallTargetPattern: 'Dynamic Programming',
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
  {
    id: 31,
    leetcodeId: 347,
    title: 'Top K Frequent Elements',
    titleSlug: 'top-k-frequent-elements',
    difficulty: 'Medium',
    patterns: ['Heap / Priority Queue', 'Hash Map', 'Bucket Sort'],
    solved: false,
    recommendedForRecall: true,
    recallTargetPattern: 'Heap / Priority Queue',
    mastery: 0,
    masteryBreakdown: null,
    solvingData: null,
    analysis: null,
    fsrs: null,
    acceptedCode: null,
  },
];

// Helper: get unsolved recall recommendations scheduled for patterns due today (2026-08-17)
export function getTodayPatternRecallRecommendations() {
  const duePatterns = patternMasteryData.filter(p => p.recallDue);
  return problemsData.filter(p => !p.solved && p.recommendedForRecall);
}

// Dashboard stats
export function getDashboardStats() {
  const solved = problemsData.filter(p => p.solved).length;
  const duePatternsCount = patternMasteryData.filter(p => p.recallDue).length;
  const patternsAttempted = patternMasteryData.filter(p => p.solved > 0).length;
  const avgMastery = Math.round(
    problemsData.filter(p => p.solved).reduce((s, p) => s + p.mastery, 0) / (solved || 1)
  );

  return {
    totalSolved: solved,
    duePatternsCount,
    patternsAttempted,
    totalPatterns: patternMasteryData.length,
    averageMastery: avgMastery,
  };
}

// Get pattern mastery by name (cumulative)
export function getPatternMastery(patternName) {
  return patternMasteryData.find(
    p => p.name.toLowerCase() === patternName.toLowerCase()
  );
}

// Get a problem by ID
export function getProblemById(id) {
  return problemsData.find(p => p.id === id);
}

// Get LeetCode URL
export function getLeetCodeUrl(titleSlug) {
  return `https://leetcode.com/problems/${titleSlug}/`;
}

// Get weak & strong patterns
export function getWeakPatterns(n = 3) {
  return patternMasteryData
    .filter(p => p.solved > 0)
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, n);
}

export function getStrongPatterns(n = 3) {
  return patternMasteryData
    .filter(p => p.solved > 0)
    .sort((a, b) => b.mastery - a.mastery)
    .slice(0, n);
}
