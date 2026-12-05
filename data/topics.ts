import { Topic } from "@/types";

export const topics: Topic[] = [
  {
    slug: "arrays",
    name: "Arrays",
    description: "Two pointers, prefix sums and hashing on lists of values.",
    icon: "/icons/arrays.svg",
  },
  {
    slug: "strings",
    name: "Strings",
    description: "Character counting, sliding windows and palindromes.",
    icon: "/icons/strings.svg",
  },
  {
    slug: "linked-lists",
    name: "Linked Lists",
    description: "Pointer handling, reversing and fast/slow runners.",
    icon: "/icons/linked-lists.svg",
  },
  {
    slug: "stacks-queues",
    name: "Stacks & Queues",
    description: "Matching brackets, monotonic stacks and BFS queues.",
    icon: "/icons/stacks-queues.svg",
  },
  {
    slug: "trees",
    name: "Trees",
    description: "Recursion, traversals and binary search trees.",
    icon: "/icons/trees.svg",
  },
  {
    slug: "graphs",
    name: "Graphs",
    description: "BFS, DFS, grids and topological sorting.",
    icon: "/icons/graphs.svg",
  },
  {
    slug: "dynamic-programming",
    name: "Dynamic Programming",
    description: "Breaking problems into overlapping sub-problems.",
    icon: "/icons/dynamic-programming.svg",
  },
  {
    slug: "binary-search",
    name: "Binary Search",
    description: "Halving the search space on sorted data and answers.",
    icon: "/icons/binary-search.svg",
  },
];

export function getTopicBySlug(slug: string): Topic | undefined {
  return topics.find((topic) => topic.slug === slug);
}
