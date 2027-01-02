/**
 * DSA & Core Programming Fundamentals Concept Batch (10 original lessons).
 * Closes the 10 missing DSA/programming items in the PrepSpaces Concept Registry
 * under their own canonical /concepts/dsa/* hub (zero duplication inside Phase 1-9 courses).
 */

export const CONCEPTS_DSA = [
  {
    slug: "time-and-space-complexity",
    category: "dsa",
    subcategory: "Complexity Analysis",
    difficulty: "Beginner",
    readTime: "8 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Time & Space Complexity: Big-O, Big-Omega & Big-Theta Explained",
    metaTitle: "Big-O, Big-Omega & Big-Theta Explained | PrepSpaces",
    description:
      "Master asymptotic notation (Big-O, Big-Ω, Big-Θ), worst vs average vs amortized complexity, recursion stack space, and practical interview bounds.",
    directAnswer:
      "Big-O describes an asymptotic upper bound on growth rate as input size n increases, Big-Omega (Ω) describes a lower bound, and Big-Theta (Θ) describes a tight bound matching both. Space complexity counts auxiliary memory (including recursion call stack frames) allocated beyond the input.",
    sections: [
      {
        heading: "How to Analyze Loops, Nested Passes & Recursion",
        paragraphs: [
          "Drop constant factors and lower-order terms: `3n² + 20n + 50` simplifies to `O(n²)`. For recursive functions, multiply the number of recursive calls (branching factor^depth or Master Theorem) by the work per call, and remember the call stack occupies `O(depth)` auxiliary space.",
        ],
      },
      {
        heading: "Amortized Complexity",
        paragraphs: [
          "Appending to a dynamic array (`ArrayList`, Python `list`, JS array) occasionally resizes and copies `O(n)` elements, yet doubling capacity spreads that cost across future inserts—yielding `O(1)` amortized append time.",
        ],
      },
    ],
    comparisonTable: {
      heading: "Common Time Complexities Compared",
      headers: ["Complexity", "Growth Name", "Typical Example", "Safe n (approx.)"],
      rows: [
        ["O(1)", "Constant", "HashMap lookup, array index", "Any"],
        ["O(log n)", "Logarithmic", "Binary search, heap push/pop", "10^18+"],
        ["O(n)", "Linear", "Single pass, two pointers", "10^7"],
        ["O(n log n)", "Linearithmic", "Merge sort, Timsort, heap sort", "10^5–10^6"],
        ["O(n²)", "Quadratic", "Nested pair loops, insertion sort", "10^3–10^4"],
        ["O(2^n)", "Exponential", "Subsets without memoization", "~20–25"],
      ],
    },
    codeExample: {
      title: "O(n) Hash Map Lookup vs O(n²) Brute Force Two-Sum",
      language: "python",
      code: `def two_sum(nums, target):
    seen = {}  # O(n) auxiliary space
    for i, x in enumerate(nums):  # O(n) single pass
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`,
      explanation:
        "Trading `O(n)` hash-table space eliminates the inner loop, reducing runtime from `O(n²)` to `O(n)` average time.",
    },
    commonMistakes: [
      {
        mistake: "Forgetting input strings/slices copy memory inside loops.",
        correction: "Repeated string concatenation in immutable languages or slicing `arr[1:]` in recursion turns `O(n)` loops into `O(n²)` time/space.",
      },
      {
        mistake: "Confusing Big-O with 'worst case'.",
        correction: "Big-O is an upper-bound notation; you can express the worst, average, or best case using Big-O, Ω, or Θ.",
      },
      {
        mistake: "Ignoring recursion stack depth in space complexity.",
        correction: "DFS on a skewed tree of height `n` uses `O(n)` call-stack space even with zero extra arrays.",
      },
    ],
    interviewQuestions: [
      {
        question: "What is the difference between Big-O, Big-Ω, and Big-Θ?",
        answer: "Big-O bounds growth from above (`<= c·g(n)`), Big-Ω bounds from below (`>= c·g(n)`), and Big-Θ gives a tight bound from both sides.",
      },
      {
        question: "Why is dynamic array append `O(1)` amortized even though resizing costs `O(n)`?",
        answer: "Because capacity doubles each resize, copying `n` elements happens only after `n/2` cheap `O(1)` appends—averaging constant work per append over any sequence.",
      },
      {
        question: "When can an `O(n)` algorithm be slower than `O(n²)`?",
        answer: "For very small inputs (`n < 20`) where cache locality and constant factors dominate (which is why Timsort switches to Insertion Sort on small runs).",
      },
    ],
    references: [
      { title: "MIT OpenCourseWare — Introduction to Algorithms (6.006)", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" },
    ],
    relatedConcepts: ["binary-search", "sorting-algorithms", "dynamic-programming"],
    relatedCourse: {
      title: "AI Interview Practice — DSA",
      route: "/ai-interview/specializations/data-structures-algorithms",
      description: "Practice complexity trade-offs and algorithm walkthroughs aloud.",
    },
    relatedModules: [
      { title: "DSA Interview Prep Track", route: "/ai-interview/specializations/data-structures-algorithms" },
    ],
    relatedGuides: ["/guides/technical-interview-preparation-roadmap"],
    practiceAction: {
      label: "Practice DSA Complexity Interview",
      to: "/ai-interview/specializations/data-structures-algorithms",
      summary: "Walk through Big-O, recursion stack space, and amortized analysis aloud.",
    },
  },
  {
    slug: "recursion-and-backtracking",
    category: "dsa",
    subcategory: "Core Paradigms",
    difficulty: "Intermediate",
    readTime: "8 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Recursion vs Backtracking: Call Stack, Pruning & Subsets Pattern",
    metaTitle: "Recursion & Backtracking Explained | PrepSpaces",
    description:
      "Learn recursion fundamentals (base case, call stack) and backtracking templates (choose, explore, unchoose, pruning) for subsets, permutations, and N-Queens.",
    directAnswer:
      "Recursion solves a problem by reducing it to smaller instances of itself until hitting a base case. Backtracking builds candidate solutions incrementally using recursion and immediately abandons ('prunes') partial paths that violate constraints, restoring state before trying the next branch.",
    sections: [
      {
        heading: "The 3-Step Backtracking Template",
        paragraphs: [
          "Almost every backtracking interview problem—Subsets, Permutations, Combination Sum, Word Search, Sudoku, N-Queens—follows the identical pattern: **1) Choose** a candidate, **2) Explore** recursively, **3) Unchoose** (undo the mutation) so sibling branches see clean state.",
        ],
      },
    ],
    comparisonTable: {
      heading: "Plain Recursion vs Backtracking vs Dynamic Programming",
      headers: ["Technique", "Goal", "State Reuse", "Typical Complexity"],
      rows: [
        ["Recursion", "Break into smaller subproblems", "None", "Depends on branching"],
        ["Backtracking", "Find all/any valid combinations", "Prunes invalid branches", "Exponential (pruned)"],
        ["Dynamic Programming", "Optimize/count overlapping states", "Caches/memoizes results", "Polynomial (states × transitions)"],
      ],
    },
    codeExample: {
      title: "Generate All Subsets Using Backtracking (Python)",
      language: "python",
      code: `def subsets(nums):
    res, path = [], []
    def dfs(idx):
        res.append(path[:])          # Record snapshot (copy!)
        for i in range(idx, len(nums)):
            path.append(nums[i])     # Choose
            dfs(i + 1)               # Explore
            path.pop()               # Unchoose (backtrack)
    dfs(0)
    return res

print(subsets([1, 2, 3]))`,
      explanation:
        "Appending `path[:]` copies the current state; omitting the slice copy would leave every entry in `res` pointing to the same mutated empty list.",
    },
    commonMistakes: [
      {
        mistake: "Appending a mutable `path` reference directly to `res`.",
        correction: "Always copy (`path[:]`, `[...path]`, `new ArrayList<>(path)`) before storing results.",
      },
      {
        mistake: "Missing or unreachable base cases causing `StackOverflowError`.",
        correction: "Verify every recursive call strictly advances toward the terminating condition.",
      },
      {
        mistake: "Using backtracking without pruning when overlapping subproblems exist.",
        correction: "Switch to memoization / DP if optimal value or count is requested rather than enumerating every solution.",
      },
    ],
    interviewQuestions: [
      {
        question: "What is the time complexity of generating all subsets of size n?",
        answer: "There are `2^n` subsets and copying each takes up to `O(n)`, so total time is `O(n · 2^n)` and recursion stack depth is `O(n)`.",
      },
      {
        question: "How do you avoid duplicate subsets when input contains repeated values?",
        answer: "Sort the array first, then skip `nums[i] == nums[i-1]` when `i > idx` at the same recursion level.",
      },
      {
        question: "How does backtracking differ from brute-force enumeration?",
        answer: "Brute force builds complete candidates before checking validity; backtracking validates constraints early at each step and prunes impossible subtrees immediately.",
      },
    ],
    references: [
      { title: "MIT OpenCourseWare — Introduction to Algorithms", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" },
    ],
    relatedConcepts: ["dynamic-programming", "graph-traversal-bfs-dfs", "time-and-space-complexity"],
    relatedCourse: {
      title: "AI Interview Practice — DSA",
      route: "/ai-interview/specializations/data-structures-algorithms",
      description: "Practice recursion trees, pruning, and combinatorics aloud.",
    },
    relatedModules: [
      { title: "DSA Interview Prep Track", route: "/ai-interview/specializations/data-structures-algorithms" },
    ],
    relatedGuides: ["/guides/technical-interview-preparation-roadmap"],
    practiceAction: {
      label: "Practice Backtracking Interview",
      to: "/ai-interview/specializations/data-structures-algorithms",
      summary: "Walk through subsets, permutations, N-Queens, and pruning logic.",
    },
  },
  {
    slug: "dynamic-programming",
    category: "dsa",
    subcategory: "Optimization",
    difficulty: "Intermediate",
    readTime: "9 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Dynamic Programming: Memoization vs Tabulation & 0/1 Knapsack",
    metaTitle: "Dynamic Programming Guide & Examples | PrepSpaces",
    description:
      "Master Dynamic Programming: optimal substructure, overlapping subproblems, top-down memoization vs bottom-up tabulation, and space optimization.",
    directAnswer:
      "Dynamic Programming (DP) optimizes recursive problems that exhibit both **optimal substructure** (best answer builds from best sub-answers) and **overlapping subproblems** (same states repeat). Top-down memoization caches recursive calls; bottom-up tabulation fills an iterative table from base cases upward.",
    sections: [
      {
        heading: "4-Step Framework to Solve Any DP Problem",
        paragraphs: [
          "1) Define the **state** clearly in words (e.g., `dp[i][w]` = max value using first `i` items with capacity `w`). 2) Write the **recurrence transition**. 3) Identify **base cases**. 4) Determine **evaluation order** and whether rolling arrays compress space.",
        ],
      },
    ],
    comparisonTable: {
      heading: "Top-Down Memoization vs Bottom-Up Tabulation",
      headers: ["Dimension", "Top-Down (Memoization)", "Bottom-Up (Tabulation)"],
      rows: [
        ["Approach", "Recursive + cache dict/array", "Iterative loops filling table"],
        ["Subproblems Computed", "Only reachable states", "All states in range"],
        ["Stack Overflow Risk", "Yes (deep recursion)", "None (iterative)"],
        ["Space Optimization", "Harder", "Easy (1D rolling array)"],
      ],
    },
    codeExample: {
      title: "Space-Optimized 0/1 Knapsack (Python)",
      language: "python",
      code: `def knapsack_01(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        # Iterate backward so each item is used AT MOST once (0/1)
        for c in range(capacity, w - 1, -1):
            dp[c] = max(dp[c], dp[c - w] + v)
    return dp[capacity]

print(knapsack_01([2, 3, 4], [4, 5, 6], 5))  # 9`,
      explanation:
        "Iterating capacity backward guarantees each item contributes at most once using only `O(capacity)` memory instead of `O(n · capacity)`.",
    },
    commonMistakes: [
      {
        mistake: "Iterating capacity forward in 1D 0/1 knapsack.",
        correction: "Forward iteration reuses the same item infinitely (turning it into Unbounded Knapsack / Coin Change).",
      },
      {
        mistake: "Jumping straight to bottom-up transitions without writing the recurrence.",
        correction: "Always start with the plain state definition and recursive transition first.",
      },
      {
        mistake: "Applying greedy choices where local optimum misses the global optimum.",
        correction: "Use DP when choices interact globally (e.g., Coin Change with denominations `[1, 3, 4]` for amount `6`).",
      },
    ],
    interviewQuestions: [
      {
        question: "What two properties make a problem suitable for Dynamic Programming?",
        answer: "Optimal substructure and overlapping subproblems.",
      },
      {
        question: "Why does Fibonacci go from `O(2^n)` to `O(n)` with memoization?",
        answer: "Caching eliminates exponential recomputation so each state `0..n` is evaluated exactly once.",
      },
      {
        question: "When is top-down memoization preferable to bottom-up?",
        answer: "When only a sparse subset of states is reachable or when transition ordering is tricky (e.g., digit DP, interval DP).",
      },
    ],
    references: [
      { title: "MIT OpenCourseWare — Dynamic Programming Lectures", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" },
    ],
    relatedConcepts: ["recursion-and-backtracking", "greedy-vs-divide-and-conquer", "time-and-space-complexity"],
    relatedCourse: {
      title: "AI Interview Practice — DSA",
      route: "/ai-interview/specializations/data-structures-algorithms",
      description: "Practice state design, Knapsack, LCS, LIS, and grid DP aloud.",
    },
    relatedModules: [
      { title: "DSA Interview Prep Track", route: "/ai-interview/specializations/data-structures-algorithms" },
    ],
    relatedGuides: ["/guides/technical-interview-preparation-roadmap"],
    practiceAction: {
      label: "Practice DP Interview Questions",
      to: "/ai-interview/specializations/data-structures-algorithms",
      summary: "Explain state transitions, memoization, and rolling-array optimization.",
    },
  },
  {
    slug: "binary-search",
    category: "dsa",
    subcategory: "Searching",
    difficulty: "Beginner",
    readTime: "7 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Binary Search & Binary Search on Answer Explained (Loop Invariants)",
    metaTitle: "Binary Search & Answer-Space Pattern | PrepSpaces",
    description:
      "Master O(log n) binary search, overflow-safe mid calculation, lower/upper bound templates, rotated sorted arrays, and binary search on the answer space.",
    directAnswer:
      "Binary search finds a target or boundary in a monotonic search space in `O(log n)` time and `O(1)` space by halving the candidate interval on every comparison. Beyond sorted arrays, it solves optimization problems whenever a feasibility predicate flips strictly from `false` to `true`.",
    sections: [
      {
        heading: "Exact Match vs Boundary (Lower Bound) Search",
        paragraphs: [
          "Off-by-one bugs disappear when you pick one invariant and stick to it: half-open `[lo, hi)` for first-`true` boundary searches (`while lo < hi`), or closed `[lo, hi]` for exact lookups (`while lo <= hi`).",
        ],
      },
    ],
    comparisonTable: {
      heading: "Linear Search vs Binary Search",
      headers: ["Property", "Linear Search", "Binary Search"],
      rows: [
        ["Input Requirement", "Any unsorted list", "Sorted / monotonic predicate"],
        ["Time Complexity", "O(n)", "O(log n)"],
        ["Extra Space", "O(1)", "O(1) iterative"],
      ],
    },
    codeExample: {
      title: "Overflow-Safe Lower Bound Binary Search (Python)",
      language: "python",
      code: `def lower_bound(nums, target):
    lo, hi = 0, len(nums)  # Half-open invariant: answer lies in [lo, hi]
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo  # First index with nums[i] >= target`,
      explanation:
        "Using `lo + (hi - lo) // 2` avoids 32-bit integer overflow in Java/C++/Go, and `[lo, hi)` terminates cleanly at the exact insertion index.",
    },
    commonMistakes: [
      {
        mistake: "Writing `(lo + hi) / 2` in fixed-width integer languages.",
        correction: "Use `lo + (hi - lo) / 2` to prevent signed integer overflow.",
      },
      {
        mistake: "Updating `lo = mid` with floor division (infinite loop!).",
        correction: "Ensure progress every step (`lo = mid + 1` or `hi = mid - 1` depending on loop invariant).",
      },
      {
        mistake: "Assuming binary search only works on sorted arrays.",
        correction: "Any monotonic boolean condition (`feasible(mid)`) supports binary search on answer (e.g., Koko Eating Bananas, Ship Packages).",
      },
    ],
    interviewQuestions: [
      {
        question: "How does binary search on answer work?",
        answer: "Binary search the numeric answer range `[minPossible, maxPossible]` using a linear `canAchieve(mid)` check, achieving `O(n log R)` total time.",
      },
      {
        question: "How do you search inside a rotated sorted array?",
        answer: "At every `mid`, at least one half (`[lo, mid]` or `[mid, hi]`) is guaranteed sorted; check whether `target` lies inside that sorted half to discard the other.",
      },
      {
        question: "Why is linear search still used on tiny arrays?",
        answer: "No sorting prerequisite and sequential CPU cache prefetching beats branching overhead for small lengths.",
      },
    ],
    references: [
      { title: "MIT 6.006 — Binary Search & Sorting", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" },
    ],
    relatedConcepts: ["sorting-algorithms", "time-and-space-complexity", "trees-and-heaps"],
    relatedCourse: {
      title: "AI Interview Practice — DSA",
      route: "/ai-interview/specializations/data-structures-algorithms",
      description: "Practice boundary search, rotated arrays, and search-on-answer patterns.",
    },
    relatedModules: [
      { title: "DSA Interview Prep Track", route: "/ai-interview/specializations/data-structures-algorithms" },
    ],
    relatedGuides: ["/guides/interview-questions-for-freshers"],
    practiceAction: {
      label: "Practice Binary Search Interview",
      to: "/ai-interview/specializations/data-structures-algorithms",
      summary: "Explain loop invariants and monotonic search-on-answer problems.",
    },
  },
  {
    slug: "sorting-algorithms",
    category: "dsa",
    subcategory: "Sorting",
    difficulty: "Beginner",
    readTime: "8 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Sorting Algorithms Compared: Merge, Quick, Heap, Timsort & Counting Sort",
    metaTitle: "Sorting Algorithms Compared (Big-O) | PrepSpaces",
    description:
      "Compare Merge Sort, Quick Sort, Heap Sort, Timsort, and Counting Sort across worst/average time, space, stability, and real language stdlib choices.",
    directAnswer:
      "Comparison-based sorting has a theoretical lower bound of `Ω(n log n)`. Merge Sort guarantees `O(n log n)` and stability with `O(n)` space; Quick Sort is fast in-place on average with `O(n²)` worst case unless randomized/introsort-guarded; Timsort powers Python and Java object sorting.",
    sections: [
      {
        heading: "Stability & When Linear-Time Sorting Applies",
        paragraphs: [
          "A stable sort preserves the relative order of equal keys (essential when sorting tables by secondary then primary keys). Non-comparison sorts—Counting Sort (`O(n + k)`) and Radix Sort (`O(d·(n + b))`)—beat `O(n log n)` only when keys are bounded integers or fixed-length strings.",
        ],
      },
    ],
    comparisonTable: {
      heading: "Core Sorting Algorithms Compared",
      headers: ["Algorithm", "Best / Avg / Worst", "Space", "Stable?", "Real Use"],
      rows: [
        ["Merge Sort", "O(n log n) all", "O(n)", "Yes", "External sort, linked lists"],
        ["Quick Sort", "O(n log n) / O(n log n) / O(n²)", "O(log n)", "No", "In-place primitives (w/ fallback)"],
        ["Heap Sort", "O(n log n) all", "O(1)", "No", "Introsort worst-case fallback"],
        ["Timsort", "O(n) / O(n log n) / O(n log n)", "O(n)", "Yes", "Python `sort()`, Java `Arrays.sort` (objects)"],
        ["Counting Sort", "O(n + k)", "O(k)", "Yes", "Small bounded integer keys"],
      ],
    },
    codeExample: {
      title: "Stable Merge Sort (Python)",
      language: "python",
      code: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left, right = merge_sort(arr[:mid]), merge_sort(arr[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:  # <= preserves stability!
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]`,
      explanation:
        "Using `<=` picks the left element first on ties, ensuring Merge Sort remains strictly stable.",
    },
    commonMistakes: [
      {
        mistake: "Always picking the first element as Quick Sort pivot.",
        correction: "Already-sorted arrays degrade to `O(n²)`! Pick a random pivot or median-of-three.",
      },
      {
        mistake: "Forgetting stability when sorting multi-column objects.",
        correction: "Use a stable sort (`Timsort`/`Merge Sort`) so tie order from prior sorts stays intact.",
      },
      {
        mistake: "Claiming Counting Sort is always faster than Quick Sort.",
        correction: "If values span `0..10^9`, `O(k)` memory explodes immediately.",
      },
    ],
    interviewQuestions: [
      {
        question: "Why can no comparison sort beat `O(n log n)` in the worst case?",
        answer: "There are `n!` permutations; a binary decision tree needs height `>= log2(n!) = Ω(n log n)` comparisons to distinguish every permutation.",
      },
      {
        question: "What is Introsort (used in C++ `std::sort`)?",
        answer: "Starts with Quick Sort, switches to Heap Sort if recursion depth exceeds `2 log n` (avoiding `O(n²)`), and uses Insertion Sort for tiny partitions.",
      },
      {
        question: "Which sort is best for a linked list?",
        answer: "Merge Sort—splits in `O(n)` and merges nodes in `O(1)` extra pointer space with guaranteed `O(n log n)` runtime.",
      },
    ],
    references: [
      { title: "Python Sorting HOW TO (Timsort)", url: "https://docs.python.org/3/howto/sorting.html" },
    ],
    relatedConcepts: ["binary-search", "time-and-space-complexity", "trees-and-heaps"],
    relatedCourse: {
      title: "AI Interview Practice — DSA",
      route: "/ai-interview/specializations/data-structures-algorithms",
      description: "Compare sorting trade-offs, stability, and pivot strategies aloud.",
    },
    relatedModules: [
      { title: "DSA Interview Prep Track", route: "/ai-interview/specializations/data-structures-algorithms" },
    ],
    relatedGuides: ["/guides/interview-questions-for-freshers"],
    practiceAction: {
      label: "Practice Sorting Algorithms Interview",
      to: "/ai-interview/specializations/data-structures-algorithms",
      summary: "Explain Merge vs Quick vs Heap vs Timsort and stability.",
    },
  },
  {
    slug: "graph-traversal-bfs-dfs",
    category: "dsa",
    subcategory: "Graphs",
    difficulty: "Intermediate",
    readTime: "8 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Graph Traversal: BFS vs DFS, Topological Sort & Dijkstra Explained",
    metaTitle: "Graph BFS vs DFS & Dijkstra Guide | PrepSpaces",
    description:
      "Master graph representations (adjacency list vs matrix), BFS shortest path, DFS cycle detection, Kahn's topological sort, and Dijkstra with min-heap.",
    directAnswer:
      "BFS (Breadth-First Search) uses a FIFO queue to explore level by level—guaranteeing shortest paths in unweighted graphs. DFS (Depth-First Search) uses recursion or a stack to explore deep paths—ideal for cycle detection, connected components, and topological sorting. Both run in `O(V + E)` using adjacency lists.",
    sections: [
      {
        heading: "Weighted Shortest Paths & DAG Ordering",
        paragraphs: [
          "For non-negative edge weights, Dijkstra's algorithm with a binary min-heap computes shortest paths in `O((V + E) log V)`. For negative weights, switch to Bellman-Ford (`O(VE)`). For dependency ordering on a DAG, Kahn's BFS algorithm iteratively dequeues nodes with `indegree == 0`.",
        ],
      },
    ],
    comparisonTable: {
      heading: "BFS vs DFS vs Dijkstra",
      headers: ["Algorithm", "Data Structure", "Shortest Path?", "Time (Adj List)"],
      rows: [
        ["BFS", "Queue", "Yes (unweighted)", "O(V + E)"],
        ["DFS", "Stack / Recursion", "No", "O(V + E)"],
        ["Dijkstra", "Min-Heap", "Yes (weights >= 0)", "O((V + E) log V)"],
      ],
    },
    codeExample: {
      title: "BFS Shortest Path on an Unweighted Graph (Python)",
      language: "python",
      code: `from collections import deque

def bfs_shortest(adj, start, goal):
    q = deque([(start, 0)])
    visited = {start}
    while q:
        node, dist = q.popleft()
        if node == goal:
            return dist
        for nxt in adj.get(node, []):
            if nxt not in visited:
                visited.add(nxt)  # Mark on ENQUEUE to avoid duplicate work!
                q.append((nxt, dist + 1))
    return -1`,
      explanation:
        "Marking nodes `visited` when enqueueing (not on pop) guarantees every vertex enters the queue at most once.",
    },
    commonMistakes: [
      {
        mistake: "Using Dijkstra when negative edge weights exist.",
        correction: "Dijkstra permanently settles the popped min node and can miss shorter paths via later negative edges; use Bellman-Ford instead.",
      },
      {
        mistake: "Using an adjacency matrix on sparse graphs (`V = 10^5`).",
        correction: "`V²` memory (`10^10` cells) OOMs immediately; always default to adjacency lists for sparse graphs.",
      },
      {
        mistake: "Marking BFS nodes visited only after popping.",
        correction: "Causes massive duplicate queue entries on dense grids.",
      },
    ],
    interviewQuestions: [
      {
        question: "How do you detect a cycle in a directed graph vs an undirected graph?",
        answer: "Directed graphs require 3-color DFS (unvisited, visiting on current path, visited) or Kahn's algorithm failing to visit all V nodes. Undirected graphs track the parent node (or use Union-Find).",
      },
      {
        question: "When does topological sort exist?",
        answer: "If and only if the directed graph is a DAG (contains zero directed cycles).",
      },
      {
        question: "What is the space complexity of BFS vs DFS on a balanced tree?",
        answer: "BFS queue holds up to the widest level `O(W)` (`O(n/2)` at leaves); DFS stack holds only tree height `O(H)` (`O(log n)`).",
      },
    ],
    references: [
      { title: "MIT 6.006 — Graph Search (BFS, DFS, Dijkstra)", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" },
    ],
    relatedConcepts: ["trees-and-heaps", "recursion-and-backtracking", "time-and-space-complexity"],
    relatedCourse: {
      title: "AI Interview Practice — DSA",
      route: "/ai-interview/specializations/data-structures-algorithms",
      description: "Practice BFS, DFS, Kahn's topological sort, Union-Find, and Dijkstra.",
    },
    relatedModules: [
      { title: "DSA Interview Prep Track", route: "/ai-interview/specializations/data-structures-algorithms" },
    ],
    relatedGuides: ["/guides/technical-interview-preparation-roadmap"],
    practiceAction: {
      label: "Practice Graph Algorithms Interview",
      to: "/ai-interview/specializations/data-structures-algorithms",
      summary: "Walk through BFS, DFS, cycle detection, and shortest-path algorithms.",
    },
  },
  {
    slug: "trees-and-heaps",
    category: "dsa",
    subcategory: "Data Structures",
    difficulty: "Intermediate",
    readTime: "8 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Trees, BSTs & Binary Heaps Explained (Priority Queues & Top-K)",
    metaTitle: "Trees, BSTs & Heaps Explained | PrepSpaces",
    description:
      "Master binary tree traversals (inorder, preorder, postorder, level-order), BST invariants, balanced trees, and min/max binary heaps for Top-K problems.",
    directAnswer:
      "A Binary Search Tree (BST) orders keys globally (`left < node < right`) for `O(log n)` balanced lookup/range queries. A Binary Heap enforces only a local parent-child priority order inside a compact array, offering `O(1)` peek and `O(log n)` push/pop—ideal for Top-K and Dijkstra priority queues.",
    sections: [
      {
        heading: "Array Representation of a Binary Heap",
        paragraphs: [
          "Because a binary heap is always a complete binary tree, it needs zero child pointers inside an array: for index `i`, left child is `2i + 1`, right child is `2i + 2`, and parent is `(i - 1) // 2`. Building a heap bottom-up (`heapify`) runs in **`O(n)`** time, not `O(n log n)`!",
        ],
      },
    ],
    comparisonTable: {
      heading: "BST (Balanced) vs Binary Heap",
      headers: ["Operation", "Balanced BST (AVL/RB)", "Binary Heap"],
      rows: [
        ["Find Min / Max", "O(log n) (or O(1) cached)", "O(1) at root"],
        ["Insert / Delete Top", "O(log n)", "O(log n)"],
        ["Search Arbitrary Key", "O(log n)", "O(n)"],
        ["Sorted Traversal", "O(n) inorder", "Not sorted (pop all: O(n log n))"],
      ],
    },
    codeExample: {
      title: "Top-K Largest Elements in O(n log k) Using a Min-Heap",
      language: "python",
      code: `import heapq

def top_k_largest(nums, k):
    min_heap = []
    for x in nums:
        if len(min_heap) < k:
            heapq.heappush(min_heap, x)
        elif x > min_heap[0]:
            heapq.heapreplace(min_heap, x)
    return min_heap  # Size k; smallest of top-k sits at index 0`,
      explanation:
        "Keeping a min-heap of size `k` (NOT sorting the full array) lowers time from `O(n log n)` to `O(n log k)` and memory to `O(k)`.",
    },
    commonMistakes: [
      {
        mistake: "Validating a BST by checking only immediate children (`left < root < right`).",
        correction: "Pass down valid `(min_bound, max_bound)` ranges recursively so deep grandchildren cannot violate ancestor bounds.",
      },
      {
        mistake: "Claiming bottom-up `heapify` takes `O(n log n)`.",
        correction: "Most nodes lie near the leaves and sift down only 0–2 levels; mathematical sum converges to **`O(n)`**.",
      },
      {
        mistake: "Using a max-heap of size `n` instead of a min-heap of size `k` for Top-K largest.",
        correction: "A min-heap of size `k` uses `O(k)` memory and works cleanly on unbounded data streams.",
      },
    ],
    interviewQuestions: [
      {
        question: "Which traversal outputs a BST in sorted order?",
        answer: "Inorder traversal (`Left → Root → Right`).",
      },
      {
        question: "Why do self-balancing trees (AVL / Red-Black) exist?",
        answer: "Inserting sorted keys into a plain BST degenerates it into a linked list (`O(n)` ops). Self-balancing rotations keep height `O(log n)`.",
      },
      {
        question: "How do you find the streaming median in `O(log n)` per insert?",
        answer: "Maintain two heaps: a max-heap for the lower half and a min-heap for the upper half, keeping sizes balanced within 1 element.",
      },
    ],
    references: [
      { title: "Python heapq — Binary Heap Queue Docs", url: "https://docs.python.org/3/library/heapq.html" },
    ],
    relatedConcepts: ["graph-traversal-bfs-dfs", "sorting-algorithms", "database-indexing-acid"],
    relatedCourse: {
      title: "AI Interview Practice — DSA",
      route: "/ai-interview/specializations/data-structures-algorithms",
      description: "Practice tree recursion, LCA, balanced BSTs, tries, and heap problems.",
    },
    relatedModules: [
      { title: "DSA Interview Prep Track", route: "/ai-interview/specializations/data-structures-algorithms" },
    ],
    relatedGuides: ["/guides/technical-interview-preparation-roadmap"],
    practiceAction: {
      label: "Practice Trees & Heaps Interview",
      to: "/ai-interview/specializations/data-structures-algorithms",
      summary: "Explain BST validation, O(n) heapify, and Top-K min-heap streaming.",
    },
  },
  {
    slug: "greedy-vs-divide-and-conquer",
    category: "dsa",
    subcategory: "Core Paradigms",
    difficulty: "Intermediate",
    readTime: "7 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Greedy vs Divide and Conquer vs Dynamic Programming",
    metaTitle: "Greedy vs Divide & Conquer vs DP | PrepSpaces",
    description:
      "Compare Greedy algorithms, Divide and Conquer, and Dynamic Programming—when each applies, classic examples (Interval Scheduling, Merge Sort), and pitfalls.",
    directAnswer:
      "Greedy picks the locally best choice at each step without revisiting it (fast, requires a greedy-choice proof). Divide and Conquer splits a problem into independent non-overlapping subproblems and combines results (Merge Sort, Quick Sort). Dynamic Programming solves overlapping subproblems via caching.",
    sections: [
      {
        heading: "Classic Counterexample Showing When Greedy Fails",
        paragraphs: [
          "For Coin Change with standard coins `[1, 5, 10, 25]`, greedy works. For `[1, 3, 4]` and target `6`, greedy picks `4 + 1 + 1` (**3 coins**), missing the optimal `3 + 3` (**2 coins**). Always test a quick counterexample before committing to greedy in an interview!",
        ],
      },
    ],
    comparisonTable: {
      heading: "Greedy vs Divide & Conquer vs DP",
      headers: ["Paradigm", "Overlapping Subproblems?", "Backtracks?", "Classic Example"],
      rows: [
        ["Greedy", "No", "No (one irrevocable choice)", "Interval scheduling, Kruskal MST"],
        ["Divide & Conquer", "No (disjoint splits)", "No", "Merge Sort, Binary Search"],
        ["Dynamic Programming", "Yes", "Evaluates all valid transitions", "0/1 Knapsack, Edit Distance"],
      ],
    },
    codeExample: {
      title: "Greedy Interval Scheduling (Max Non-Overlapping Meetings)",
      language: "python",
      code: `def max_non_overlapping(intervals):
    # Sort by EARLIEST finish time (proven optimal greedy choice!)
    intervals.sort(key=lambda x: x[1])
    count, last_end = 0, float("-inf")
    for start, end in intervals:
        if start >= last_end:
            count += 1
            last_end = end
    return count`,
      explanation:
        "Sorting by earliest finish time leaves maximum room for remaining intervals; sorting by start time or shortest duration fails counterexamples.",
    },
    commonMistakes: [
      {
        mistake: "Sorting intervals by start time instead of end time for maximum meetings.",
        correction: "A single long meeting starting at `0` blocks five short meetings inside it; always sort by earliest end time.",
      },
      {
        mistake: "Confusing Divide & Conquer with Dynamic Programming.",
        correction: "Divide & Conquer subproblems are disjoint (Merge Sort halves never overlap); DP subproblems repeat heavily.",
      },
      {
        mistake: "Skipping a sanity counterexample on greedy claims.",
        correction: "Test 3–4 tricky small inputs immediately before coding a greedy solution.",
      },
    ],
    interviewQuestions: [
      {
        question: "Why does Kruskal's MST algorithm work greedily?",
        answer: "By the cut property, the lightest edge crossing any cut that doesn't form a cycle is guaranteed to belong to some Minimum Spanning Tree.",
      },
      {
        question: "What is the Master Theorem used for?",
        answer: "Solving divide-and-conquer recurrences like `T(n) = aT(n/b) + f(n)` quickly (e.g., Merge Sort: `2T(n/2) + O(n) = O(n log n)`).",
      },
      {
        question: "Give one example each where Greedy succeeds and fails.",
        answer: "Succeeds: Fractional Knapsack & Interval Scheduling. Fails: 0/1 Knapsack & arbitrary Coin Change.",
      },
    ],
    references: [
      { title: "MIT 6.006 — Algorithm Design Paradigms", url: "https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/" },
    ],
    relatedConcepts: ["dynamic-programming", "sorting-algorithms", "recursion-and-backtracking"],
    relatedCourse: {
      title: "AI Interview Practice — DSA",
      route: "/ai-interview/specializations/data-structures-algorithms",
      description: "Practice proving greedy choices and comparing algorithm paradigms.",
    },
    relatedModules: [
      { title: "DSA Interview Prep Track", route: "/ai-interview/specializations/data-structures-algorithms" },
    ],
    relatedGuides: ["/guides/technical-interview-preparation-roadmap"],
    practiceAction: {
      label: "Practice Algorithm Design Interview",
      to: "/ai-interview/specializations/data-structures-algorithms",
      summary: "Compare Greedy, Divide & Conquer, and Dynamic Programming trade-offs.",
    },
  },
  {
    slug: "object-oriented-programming",
    category: "dsa",
    subcategory: "Software Design",
    difficulty: "Beginner",
    readTime: "8 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Object-Oriented Programming (OOP) & SOLID Principles Explained",
    metaTitle: "OOP Pillars & SOLID Principles | PrepSpaces",
    description:
      "Master the 4 pillars of OOP (Encapsulation, Abstraction, Inheritance, Polymorphism), composition over inheritance, and the 5 SOLID design principles.",
    directAnswer:
      "Object-Oriented Programming structures software around cohesive objects combining state and behavior via four pillars: Encapsulation (hiding internal invariants), Abstraction (exposing simple interfaces), Inheritance (reusing contracts/code), and Polymorphism (substituting implementations behind one interface).",
    sections: [
      {
        heading: "SOLID Principles in Plain Engineering Terms",
        paragraphs: [
          "Single Responsibility (one reason to change), Open/Closed (extend via new types rather than modifying stable code), Liskov Substitution (subclasses must honor parent contracts without surprises), Interface Segregation (small focused interfaces), and Dependency Inversion (depend on abstractions, inject concrete implementations).",
        ],
      },
    ],
    comparisonTable: {
      heading: "Composition vs Inheritance",
      headers: ["Aspect", "Inheritance (`is-a`)", "Composition (`has-a`)"],
      rows: [
        ["Coupling", "Tight (fragile base class)", "Loose (swappable components)"],
        ["Runtime Flexibility", "Fixed at compile time", "Swap dependencies dynamically"],
        ["Testing", "Harder to mock parents", "Easy to inject fakes/stubs"],
      ],
    },
    codeExample: {
      title: "Polymorphism & Dependency Inversion (Java)",
      language: "java",
      code: `interface PaymentGateway {
    void charge(long cents);
}

class OrderService {
    private final PaymentGateway gateway;
    OrderService(PaymentGateway gateway) { this.gateway = gateway; }
    void checkout(long totalCents) { gateway.charge(totalCents); }
}`,
      explanation:
        "`OrderService` depends on the `PaymentGateway` interface rather than a concrete provider, making unit tests and provider swaps effortless.",
    },
    commonMistakes: [
      {
        mistake: "Deep 5-level inheritance hierarchies for simple code reuse.",
        correction: "Prefer composition (`has-a`) over inheritance (`is-a`) to keep changes localized.",
      },
      {
        mistake: "Confusing Encapsulation with Abstraction.",
        correction: "Encapsulation hides *data/invariants* (private fields + controlled methods); abstraction hides *complexity* behind clean interfaces.",
      },
      {
        mistake: "Violating Liskov Substitution (`Square extends Rectangle` throwing or distorting width/height).",
        correction: "Model immutable shapes or separate interfaces when mutation contracts differ.",
      },
    ],
    interviewQuestions: [
      {
        question: "What is the difference between compile-time and runtime polymorphism?",
        answer: "Compile-time polymorphism is method overloading (resolved by parameter types). Runtime polymorphism is method overriding dispatched dynamically via the object's actual type (vtable).",
      },
      {
        question: "Why prefer interfaces + composition over inheritance?",
        answer: "Avoids fragile base-class bugs, supports combining multiple behaviors cleanly, and allows injecting mocks during testing.",
      },
      {
        question: "What is the difference between an abstract class and an interface?",
        answer: "Abstract classes can hold shared instance state/constructors and represent tight `is-a` bases; interfaces define behavioral contracts that unrelated classes can implement.",
      },
    ],
    references: [
      { title: "Java Tutorials — Object-Oriented Programming Concepts", url: "https://docs.oracle.com/javase/tutorial/java/concepts/" },
    ],
    relatedConcepts: ["dependency-injection", "clean-architecture-mvc", "jvm"],
    relatedCourse: {
      title: "AI Interview Practice — Java & OOP",
      route: "/ai-interview/programming/java",
      description: "Practice OOP design, SOLID principles, and Java contracts aloud.",
    },
    relatedModules: [
      { title: "Java Interview Prep Track", route: "/ai-interview/programming/java" },
    ],
    relatedGuides: ["/guides/interview-questions-for-freshers"],
    practiceAction: {
      label: "Practice OOP & SOLID Interview",
      to: "/ai-interview/programming/java",
      summary: "Walk through OOP pillars, composition vs inheritance, and SOLID examples.",
    },
  },
  {
    slug: "exception-handling-and-escapes",
    category: "dsa",
    subcategory: "Programming Fundamentals",
    difficulty: "Beginner",
    readTime: "7 min read",
    publishedAt: "2027-01-02",
    updatedAt: "2027-01-02",
    title: "Exception Handling, Cleanup & Escape Sequences Explained",
    metaTitle: "Exception Handling & Escape Sequences | PrepSpaces",
    description:
      "Learn structured exception handling (try/catch/finally, try-with-resources, fail-fast), error propagation vs swallowing, and backslash escape sequences.",
    directAnswer:
      "Structured exception handling isolates error paths using `try`/`catch`/`finally` (and automatic resource cleanup like Java `try-with-resources` or Python `with`) without obscuring happy-path logic. Backslash escape sequences (`\\n`, `\\t`, `\\\\`, `\\\"`) represent special control or literal characters inside string literals.",
    sections: [
      {
        heading: "Good Error Handling Rules for Production Code",
        paragraphs: [
          "Never swallow exceptions with an empty `catch {}` block. Catch only the specific error types you can handle meaningfully, preserve the original stack cause when wrapping, release files/sockets deterministically (`finally` / `with` / `defer`), and return safe client-facing errors without leaking internal stack traces.",
        ],
      },
      {
        heading: "Common Backslash Escape Sequences",
        paragraphs: [
          "String parsers interpret `\\` as an escape prefix: `\\n` (newline), `\\t` (tab), `\\r` (carriage return), `\\\"` (literal double quote), `\\\\` (literal backslash), and `\\uXXXX` (Unicode code unit). For regexes or Windows paths, prefer raw strings (`r\"C:\\Users\\...\"` in Python) to prevent double-escaping bugs.",
        ],
      },
    ],
    comparisonTable: {
      heading: "Exceptions vs Result/Error Return Values",
      headers: ["Approach", "Used In", "Main Benefit", "Risk"],
      rows: [
        ["Exceptions (`throw/catch`)", "Java, Python, JS/TS, C#", "Clean separation of happy path", "Hidden control flow if overused"],
        ["Explicit Error Values", "Go (`val, err`), Rust (`Result`)", "Forces explicit caller handling", "More verbose boilerplate"],
      ],
    },
    codeExample: {
      title: "Safe Resource Cleanup & Raw Path Strings (Python)",
      language: "python",
      code: `from pathlib import Path

# Raw string avoids treating backslashes as escape sequences (\U, \n, \t)
config_path = Path(r"C:\app\notes\config.json")

try:
    with config_path.open("r", encoding="utf-8") as fh:  # Auto-closes even on error!
        data = fh.read()
except FileNotFoundError as exc:
    raise RuntimeError(f"Missing required config: {config_path}") from exc`,
      explanation:
        "Using `with` guarantees deterministic file closure, `r\"...\"` prevents escape-sequence bugs, and `raise ... from exc` preserves the root-cause traceback.",
    },
    commonMistakes: [
      {
        mistake: "Using empty `catch (Exception e) {}` blocks.",
        correction: "Silently hides production outages and corrupt state; log with context or rethrow.",
      },
      {
        mistake: "Using exceptions for normal control flow (e.g., breaking out of loops).",
        correction: "Exceptions are expensive (stack trace capture) and obscure intent; use ordinary conditionals.",
      },
      {
        mistake: "Forgetting to escape backslashes in Windows paths or JSON/regex strings.",
        correction: "Use `\\\\`, forward slashes, or raw strings (`r\"...\"`).",
      },
    ],
    interviewQuestions: [
      {
        question: "What is the difference between checked and unchecked exceptions in Java?",
        answer: "Checked exceptions (e.g., `IOException`) must be declared or caught at compile time; unchecked exceptions (`RuntimeException`, `NullPointerException`) represent programming errors or unrecoverable conditions not enforced by the compiler.",
      },
      {
        question: "Why use `try-with-resources` / `with` instead of manual `close()`?",
        answer: "Automatic cleanup guarantees streams, locks, and DB connections close deterministically even when an exception is thrown inside the block.",
      },
      {
        question: "What happens if you write `\"\\n\"` vs `\"\\\\n\"`?",
        answer: "`\"\\n\"` stores a single newline character (length 1); `\"\\\\n\"` stores two literal characters `\\` and `n` (length 2).",
      },
    ],
    references: [
      { title: "Python Documentation — Errors and Exceptions", url: "https://docs.python.org/3/tutorial/errors.html" },
      { title: "MDN Web Docs — Control Flow & Error Handling", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Control_flow_and_error_handling" },
    ],
    relatedConcepts: ["object-oriented-programming", "time-and-space-complexity"],
    relatedCourse: {
      title: "AI Interview Practice — Java & Python",
      route: "/ai-interview/programming/java",
      description: "Practice exception safety, resource cleanup, and language fundamentals.",
    },
    relatedModules: [
      { title: "Java Interview Prep Track", route: "/ai-interview/programming/java" },
      { title: "Python Interview Prep Track", route: "/ai-interview/programming/python" },
    ],
    relatedGuides: ["/guides/interview-questions-for-freshers"],
    practiceAction: {
      label: "Practice Programming Fundamentals Interview",
      to: "/ai-interview/programming/python",
      summary: "Explain error propagation, context managers, and escape sequences.",
    },
  },
];
