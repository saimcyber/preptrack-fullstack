import { Difficulty, Problem } from "@/types";

export const problems: Problem[] = [
  // ---------- Arrays ----------
  {
    id: "two-sum",
    title: "Two Sum",
    topic: "arrays",
    difficulty: "Easy",
    companies: ["Google", "Amazon", "Meta"],
    summary: "Find the two numbers in an array that add up to a target.",
    description:
      "You are given an array of integers nums and an integer target. Return the indices of the two different elements whose sum is equal to target. You can assume there is exactly one valid pair, and you cannot use the same element twice.",
    examples: [
      { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]", explanation: "nums[0] + nums[1] = 2 + 7 = 9" },
      { input: "nums = [3, 2, 4], target = 6", output: "[1, 2]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i] ≤ 10⁹", "Exactly one answer exists"],
    hints: [
      "A brute force check of every pair is O(n²). Can you do better?",
      "While looping, store each number you have seen in a hash map along with its index.",
      "For each number x, check if target - x is already in the map.",
    ],
    estimatedMinutes: 15,
  },
  {
    id: "best-time-to-buy-stock",
    title: "Best Time to Buy and Sell Stock",
    topic: "arrays",
    difficulty: "Easy",
    companies: ["Amazon", "Microsoft", "Bloomberg"],
    summary: "Pick one day to buy and a later day to sell for maximum profit.",
    description:
      "prices[i] is the price of a stock on day i. You may buy once and sell once, and the sell day must come after the buy day. Return the maximum profit you can make, or 0 if no profit is possible.",
    examples: [
      { input: "prices = [7, 1, 5, 3, 6, 4]", output: "5", explanation: "Buy at 1 on day 2 and sell at 6 on day 5." },
      { input: "prices = [7, 6, 4, 3, 1]", output: "0", explanation: "Prices only go down, so do not trade." },
    ],
    constraints: ["1 ≤ prices.length ≤ 10⁵", "0 ≤ prices[i] ≤ 10⁴"],
    hints: [
      "Keep track of the lowest price seen so far.",
      "At each day, the best sale is today's price minus that lowest price.",
    ],
    estimatedMinutes: 15,
  },
  {
    id: "product-except-self",
    title: "Product of Array Except Self",
    topic: "arrays",
    difficulty: "Medium",
    companies: ["Meta", "Apple", "Amazon"],
    summary: "Build an array where each item is the product of all other items.",
    description:
      "Given an integer array nums, return an array answer where answer[i] is the product of every element of nums except nums[i]. You must solve it in O(n) time and without using division.",
    examples: [
      { input: "nums = [1, 2, 3, 4]", output: "[24, 12, 8, 6]" },
      { input: "nums = [-1, 1, 0, -3, 3]", output: "[0, 0, 9, 0, 0]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁵", "-30 ≤ nums[i] ≤ 30", "The product fits in a 32-bit integer"],
    hints: [
      "Think about the product of everything to the left of i and everything to the right of i.",
      "Fill a prefix product pass from the left, then multiply by a suffix product pass from the right.",
    ],
    estimatedMinutes: 25,
  },

  // ---------- Strings ----------
  {
    id: "valid-anagram",
    title: "Valid Anagram",
    topic: "strings",
    difficulty: "Easy",
    companies: ["Amazon", "Uber"],
    summary: "Check whether two words use exactly the same letters.",
    description:
      "Given two strings s and t, return true if t is an anagram of s. An anagram uses all the original letters exactly once, just in a different order.",
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: "true" },
      { input: 's = "rat", t = "car"', output: "false" },
    ],
    constraints: ["1 ≤ s.length, t.length ≤ 5 × 10⁴", "s and t contain lowercase English letters"],
    hints: [
      "If the lengths are different, the answer is false straight away.",
      "Count each letter in s, then subtract the counts for t. All counts should end at zero.",
    ],
    estimatedMinutes: 10,
  },
  {
    id: "longest-substring-no-repeat",
    title: "Longest Substring Without Repeating Characters",
    topic: "strings",
    difficulty: "Medium",
    companies: ["Amazon", "Google", "Adobe"],
    summary: "Find the longest part of a string with all unique characters.",
    description:
      "Given a string s, find the length of the longest substring that does not contain any repeated character. A substring is a continuous block of characters.",
    examples: [
      { input: 's = "abcabcbb"', output: "3", explanation: 'The answer is "abc".' },
      { input: 's = "pwwkew"', output: "3", explanation: '"wke" is the longest. "pwke" is not continuous.' },
    ],
    constraints: ["0 ≤ s.length ≤ 5 × 10⁴", "s can contain letters, digits, symbols and spaces"],
    hints: [
      "Use a sliding window with a left and a right pointer.",
      "Store the last index where each character appeared so you can jump the left pointer forward.",
    ],
    estimatedMinutes: 25,
  },
  {
    id: "minimum-window-substring",
    title: "Minimum Window Substring",
    topic: "strings",
    difficulty: "Hard",
    companies: ["Meta", "LinkedIn", "Airbnb"],
    summary: "Find the smallest window of s that contains every character of t.",
    description:
      "Given two strings s and t, return the shortest substring of s that contains every character of t, including duplicates. If no such window exists, return an empty string.",
    examples: [
      { input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"' },
      { input: 's = "a", t = "aa"', output: '""', explanation: "s only has one 'a'." },
    ],
    constraints: ["1 ≤ s.length, t.length ≤ 10⁵", "s and t are made of English letters"],
    hints: [
      "Expand the right side of the window until it contains everything you need.",
      "Then shrink from the left while the window is still valid, recording the smallest size.",
      "Keep a counter of how many required characters are currently satisfied.",
    ],
    estimatedMinutes: 40,
  },

  // ---------- Linked Lists ----------
  {
    id: "reverse-linked-list",
    title: "Reverse Linked List",
    topic: "linked-lists",
    difficulty: "Easy",
    companies: ["Microsoft", "Apple", "Amazon"],
    summary: "Reverse a singly linked list and return the new head.",
    description:
      "Given the head of a singly linked list, reverse the list so the last node becomes the first, and return the new head.",
    examples: [
      { input: "head = [1, 2, 3, 4, 5]", output: "[5, 4, 3, 2, 1]" },
      { input: "head = []", output: "[]" },
    ],
    constraints: ["0 ≤ number of nodes ≤ 5000", "-5000 ≤ Node.val ≤ 5000"],
    hints: [
      "Keep three pointers: prev, current and next.",
      "At each step point current.next back to prev, then move all pointers forward.",
    ],
    estimatedMinutes: 15,
  },
  {
    id: "linked-list-cycle",
    title: "Linked List Cycle",
    topic: "linked-lists",
    difficulty: "Easy",
    companies: ["Amazon", "Goldman Sachs"],
    summary: "Detect whether a linked list loops back on itself.",
    description:
      "Given the head of a linked list, return true if some node can be reached again by following next pointers, which means the list has a cycle. Otherwise return false.",
    examples: [
      { input: "head = [3, 2, 0, -4], tail connects to index 1", output: "true" },
      { input: "head = [1], no cycle", output: "false" },
    ],
    constraints: ["0 ≤ number of nodes ≤ 10⁴", "Try to use O(1) extra memory"],
    hints: [
      "A set of visited nodes works but uses extra memory.",
      "Move a slow pointer one step and a fast pointer two steps. If they ever meet, there is a cycle.",
    ],
    estimatedMinutes: 15,
  },
  {
    id: "merge-k-sorted-lists",
    title: "Merge K Sorted Lists",
    topic: "linked-lists",
    difficulty: "Hard",
    companies: ["Google", "Amazon", "Uber"],
    summary: "Combine k sorted linked lists into one sorted list.",
    description:
      "You are given an array of k linked lists, and each list is already sorted in ascending order. Merge all of them into a single sorted linked list and return it.",
    examples: [
      { input: "lists = [[1,4,5], [1,3,4], [2,6]]", output: "[1,1,2,3,4,4,5,6]" },
      { input: "lists = []", output: "[]" },
    ],
    constraints: ["0 ≤ k ≤ 10⁴", "Total number of nodes ≤ 10⁴"],
    hints: [
      "Merging lists one by one works but can be slow.",
      "Use a min-heap that always holds the current smallest head of each list.",
      "Another option is divide and conquer: merge pairs of lists until one is left.",
    ],
    estimatedMinutes: 40,
  },

  // ---------- Stacks & Queues ----------
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    topic: "stacks-queues",
    difficulty: "Easy",
    companies: ["Amazon", "Meta", "Bloomberg"],
    summary: "Check whether every bracket is opened and closed correctly.",
    description:
      "Given a string s containing only the characters ( ) { } [ ], decide if it is valid. Every open bracket must be closed by the same type of bracket and in the correct order.",
    examples: [
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
      { input: 's = "{[]}"', output: "true" },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁴", "s contains only bracket characters"],
    hints: [
      "Push every opening bracket onto a stack.",
      "When you see a closing bracket, the top of the stack must be its matching opener.",
    ],
    estimatedMinutes: 10,
  },
  {
    id: "daily-temperatures",
    title: "Daily Temperatures",
    topic: "stacks-queues",
    difficulty: "Medium",
    companies: ["Google", "Meta"],
    summary: "For each day, count the days until a warmer temperature.",
    description:
      "Given an array temperatures, return an array answer where answer[i] is the number of days you have to wait after day i to get a warmer temperature. If there is no future warmer day, use 0.",
    examples: [
      { input: "temperatures = [73, 74, 75, 71, 69, 72, 76, 73]", output: "[1, 1, 4, 2, 1, 1, 0, 0]" },
    ],
    constraints: ["1 ≤ temperatures.length ≤ 10⁵", "30 ≤ temperatures[i] ≤ 100"],
    hints: [
      "Keep a stack of indexes whose warmer day has not been found yet.",
      "When today is warmer than the top of the stack, pop it and fill in its answer.",
    ],
    estimatedMinutes: 25,
  },
  {
    id: "sliding-window-maximum",
    title: "Sliding Window Maximum",
    topic: "stacks-queues",
    difficulty: "Hard",
    companies: ["Amazon", "Citadel"],
    summary: "Return the maximum of every window of size k.",
    description:
      "You are given an array nums and a window of size k that slides from the left to the right, one position at a time. Return the maximum value inside the window at each position.",
    examples: [
      { input: "nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3", output: "[3, 3, 5, 5, 6, 7]" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "1 ≤ k ≤ nums.length"],
    hints: [
      "Use a double-ended queue (deque) of indexes.",
      "Keep the deque in decreasing order of values so the front is always the maximum.",
      "Remove indexes from the front once they fall outside the window.",
    ],
    estimatedMinutes: 35,
  },

  // ---------- Trees ----------
  {
    id: "max-depth-binary-tree",
    title: "Maximum Depth of Binary Tree",
    topic: "trees",
    difficulty: "Easy",
    companies: ["LinkedIn", "Amazon"],
    summary: "Find the number of levels in a binary tree.",
    description:
      "Given the root of a binary tree, return its maximum depth, which is the number of nodes on the longest path from the root down to a leaf.",
    examples: [
      { input: "root = [3, 9, 20, null, null, 15, 7]", output: "3" },
      { input: "root = [1, null, 2]", output: "2" },
    ],
    constraints: ["0 ≤ number of nodes ≤ 10⁴", "-100 ≤ Node.val ≤ 100"],
    hints: [
      "The depth of a tree is 1 + the larger depth of its two subtrees.",
      "An empty tree has depth 0, which is your base case.",
    ],
    estimatedMinutes: 10,
  },
  {
    id: "validate-bst",
    title: "Validate Binary Search Tree",
    topic: "trees",
    difficulty: "Medium",
    companies: ["Microsoft", "Bloomberg", "Meta"],
    summary: "Check if a binary tree follows the BST ordering rules.",
    description:
      "Given the root of a binary tree, decide if it is a valid binary search tree. Every node's left subtree must only contain smaller values, and its right subtree must only contain larger values.",
    examples: [
      { input: "root = [2, 1, 3]", output: "true" },
      { input: "root = [5, 1, 4, null, null, 3, 6]", output: "false", explanation: "4 is in the right subtree of 5 but is smaller." },
    ],
    constraints: ["1 ≤ number of nodes ≤ 10⁴", "-2³¹ ≤ Node.val ≤ 2³¹ - 1"],
    hints: [
      "Checking only a node and its direct children is not enough.",
      "Pass down a valid (min, max) range while recursing.",
      "An in-order traversal of a BST gives strictly increasing values.",
    ],
    estimatedMinutes: 20,
  },
  {
    id: "tree-level-order",
    title: "Binary Tree Level Order Traversal",
    topic: "trees",
    difficulty: "Medium",
    companies: ["Amazon", "Apple"],
    summary: "Return the values of a tree level by level.",
    description:
      "Given the root of a binary tree, return the values of its nodes grouped by level, from left to right and from top to bottom.",
    examples: [
      { input: "root = [3, 9, 20, null, null, 15, 7]", output: "[[3], [9, 20], [15, 7]]" },
    ],
    constraints: ["0 ≤ number of nodes ≤ 2000"],
    hints: [
      "Use a queue for breadth-first search.",
      "Before processing a level, read the queue size so you know how many nodes belong to it.",
    ],
    estimatedMinutes: 20,
  },

  // ---------- Graphs ----------
  {
    id: "number-of-islands",
    title: "Number of Islands",
    topic: "graphs",
    difficulty: "Medium",
    companies: ["Amazon", "Google", "Microsoft"],
    summary: "Count groups of connected land cells in a grid.",
    description:
      "You are given a 2D grid of '1' (land) and '0' (water). An island is a group of land cells connected up, down, left or right. Return the number of islands.",
    examples: [
      {
        input: 'grid = [["1","1","0"],["1","0","0"],["0","0","1"]]',
        output: "2",
      },
    ],
    constraints: ["1 ≤ rows, cols ≤ 300", "grid[i][j] is '0' or '1'"],
    hints: [
      "Loop over every cell. When you find unvisited land, you found a new island.",
      "Run DFS or BFS from that cell and mark all connected land as visited.",
    ],
    estimatedMinutes: 25,
  },
  {
    id: "course-schedule",
    title: "Course Schedule",
    topic: "graphs",
    difficulty: "Medium",
    companies: ["Amazon", "Meta", "Snap"],
    summary: "Decide if all courses can be finished given prerequisites.",
    description:
      "There are numCourses courses labelled 0 to numCourses - 1. prerequisites[i] = [a, b] means you must take course b before course a. Return true if it is possible to finish every course.",
    examples: [
      { input: "numCourses = 2, prerequisites = [[1, 0]]", output: "true" },
      { input: "numCourses = 2, prerequisites = [[1, 0], [0, 1]]", output: "false", explanation: "The two courses depend on each other." },
    ],
    constraints: ["1 ≤ numCourses ≤ 2000", "0 ≤ prerequisites.length ≤ 5000"],
    hints: [
      "Model the courses as a directed graph.",
      "The answer is false exactly when the graph has a cycle.",
      "Kahn's algorithm (topological sort using in-degrees) is a clean way to detect this.",
    ],
    estimatedMinutes: 30,
  },
  {
    id: "word-ladder",
    title: "Word Ladder",
    topic: "graphs",
    difficulty: "Hard",
    companies: ["Amazon", "LinkedIn"],
    summary: "Find the shortest chain of one-letter changes between two words.",
    description:
      "Given a beginWord, an endWord and a wordList, return the number of words in the shortest sequence from beginWord to endWord where each step changes exactly one letter and every word in between is in wordList. Return 0 if no sequence exists.",
    examples: [
      {
        input: 'beginWord = "hit", endWord = "cog", wordList = ["hot","dot","dog","lot","log","cog"]',
        output: "5",
        explanation: "hit → hot → dot → dog → cog",
      },
    ],
    constraints: ["1 ≤ beginWord.length ≤ 10", "1 ≤ wordList.length ≤ 5000"],
    hints: [
      "Treat every word as a node and connect words that differ by one letter.",
      "Shortest path in an unweighted graph means BFS.",
    ],
    estimatedMinutes: 40,
  },

  // ---------- Dynamic Programming ----------
  {
    id: "climbing-stairs",
    title: "Climbing Stairs",
    topic: "dynamic-programming",
    difficulty: "Easy",
    companies: ["Adobe", "Amazon"],
    summary: "Count the ways to climb n stairs taking 1 or 2 steps.",
    description:
      "You are climbing a staircase with n steps. Each time you can climb either 1 or 2 steps. In how many different ways can you reach the top?",
    examples: [
      { input: "n = 2", output: "2", explanation: "1 + 1 or 2" },
      { input: "n = 3", output: "3", explanation: "1 + 1 + 1, 1 + 2 or 2 + 1" },
    ],
    constraints: ["1 ≤ n ≤ 45"],
    hints: [
      "To reach step n you must come from step n - 1 or step n - 2.",
      "So ways(n) = ways(n - 1) + ways(n - 2), just like Fibonacci.",
    ],
    estimatedMinutes: 10,
  },
  {
    id: "coin-change",
    title: "Coin Change",
    topic: "dynamic-programming",
    difficulty: "Medium",
    companies: ["Amazon", "Goldman Sachs", "Google"],
    summary: "Find the fewest coins needed to make an amount.",
    description:
      "You are given coins of different values and a total amount. Return the smallest number of coins needed to make up that amount, using any coin as many times as you like. Return -1 if it cannot be done.",
    examples: [
      { input: "coins = [1, 2, 5], amount = 11", output: "3", explanation: "11 = 5 + 5 + 1" },
      { input: "coins = [2], amount = 3", output: "-1" },
    ],
    constraints: ["1 ≤ coins.length ≤ 12", "0 ≤ amount ≤ 10⁴"],
    hints: [
      "Build an array dp where dp[x] is the fewest coins for amount x.",
      "dp[x] = 1 + min(dp[x - coin]) over every coin that fits.",
    ],
    estimatedMinutes: 30,
  },
  {
    id: "edit-distance",
    title: "Edit Distance",
    topic: "dynamic-programming",
    difficulty: "Hard",
    companies: ["Google", "Microsoft"],
    summary: "Find the minimum edits to turn one word into another.",
    description:
      "Given two words word1 and word2, return the minimum number of operations needed to convert word1 into word2. Allowed operations are insert a character, delete a character and replace a character.",
    examples: [
      { input: 'word1 = "horse", word2 = "ros"', output: "3", explanation: "horse → rorse → rose → ros" },
    ],
    constraints: ["0 ≤ word1.length, word2.length ≤ 500"],
    hints: [
      "Let dp[i][j] be the answer for the first i letters of word1 and the first j letters of word2.",
      "If the letters match, dp[i][j] = dp[i-1][j-1]. Otherwise take 1 + the min of the three neighbours.",
    ],
    estimatedMinutes: 40,
  },

  // ---------- Binary Search ----------
  {
    id: "binary-search",
    title: "Binary Search",
    topic: "binary-search",
    difficulty: "Easy",
    companies: ["Microsoft", "Infosys"],
    summary: "Find a target in a sorted array in O(log n) time.",
    description:
      "Given a sorted array of distinct integers nums and a target value, return the index of target if it exists, otherwise return -1. Your solution must run in O(log n) time.",
    examples: [
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 9", output: "4" },
      { input: "nums = [-1, 0, 3, 5, 9, 12], target = 2", output: "-1" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁴", "All values in nums are unique"],
    hints: [
      "Keep low and high pointers and check the middle element.",
      "If the middle is too small, move low up. If it is too big, move high down.",
    ],
    estimatedMinutes: 10,
  },
  {
    id: "search-rotated-array",
    title: "Search in Rotated Sorted Array",
    topic: "binary-search",
    difficulty: "Medium",
    companies: ["Meta", "Amazon", "LinkedIn"],
    summary: "Search a sorted array that has been rotated at some point.",
    description:
      "A sorted array of unique numbers was rotated at an unknown pivot, for example [0,1,2,4,5,6,7] became [4,5,6,7,0,1,2]. Given the rotated array and a target, return the target's index or -1, in O(log n) time.",
    examples: [
      { input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 0", output: "4" },
      { input: "nums = [4, 5, 6, 7, 0, 1, 2], target = 3", output: "-1" },
    ],
    constraints: ["1 ≤ nums.length ≤ 5000", "All values are unique"],
    hints: [
      "At any middle point, at least one half of the array is still sorted.",
      "Check if the target lies inside the sorted half to decide which side to keep.",
    ],
    estimatedMinutes: 25,
  },
  {
    id: "median-two-sorted-arrays",
    title: "Median of Two Sorted Arrays",
    topic: "binary-search",
    difficulty: "Hard",
    companies: ["Google", "Apple", "Goldman Sachs"],
    summary: "Find the median of two sorted arrays in logarithmic time.",
    description:
      "Given two sorted arrays nums1 and nums2 of sizes m and n, return the median of the two arrays combined. The overall run time should be O(log(m + n)).",
    examples: [
      { input: "nums1 = [1, 3], nums2 = [2]", output: "2.0" },
      { input: "nums1 = [1, 2], nums2 = [3, 4]", output: "2.5" },
    ],
    constraints: ["0 ≤ m, n ≤ 1000", "1 ≤ m + n ≤ 2000"],
    hints: [
      "Binary search on how many elements to take from the smaller array.",
      "A correct split has every left-side value ≤ every right-side value.",
    ],
    estimatedMinutes: 45,
  },
];

export const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];

export function getProblemById(id: string): Problem | undefined {
  return problems.find((problem) => problem.id === id);
}

export function getProblemsByTopic(topicSlug: string): Problem[] {
  return problems.filter((problem) => problem.topic === topicSlug);
}

export function countByDifficulty(difficulty: Difficulty): number {
  return problems.filter((problem) => problem.difficulty === difficulty).length;
}
