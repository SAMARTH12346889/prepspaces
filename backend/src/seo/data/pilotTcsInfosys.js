/**
 * Pilot SEO / AEO / GEO Upgrade 3: TCS & Infosys Freshers Interview Preparation
 * Upgrades existing /ai-interview/companies/tcs and /ai-interview/companies/infosys routes
 * (zero duplicate URLs created) with 20 deep questions each, explicit separation of
 * publicly known hiring patterns vs illustrative PrepSpaces practice prompts,
 * weak-vs-strong answer comparisons, code examples, and HR/MR readiness.
 */

export const PILOT_TCS_INFOSYS_SEO = {
  "/ai-interview/companies/tcs": {
    publishedDate: "2026-12-05",
    lastUpdated: "2026-12-12",
    directAnswer:
      "Independent TCS-style mock preparation spans Ninja, Digital, and Prime readiness bands across core CS fundamentals (OOP in Java/Python/C++, SQL joins and normalization, OS/networking basics), algorithmic problem solving, academic project ownership, and adaptable HR/Managerial communication. PrepSpaces distinguishes publicly documented TR/MR/HR round patterns from illustrative practice questions.",
    definition:
      "This independent PrepSpaces practice profile simulates campus and off-campus screening expectations aligned with public TCS hiring patterns—covering Aptitude reasoning, Technical Round (TR) fundamentals, Coding explanation, SQL/DBMS, Capstone defense, Managerial Round (MR), and HR interviews. PrepSpaces has no official affiliation with Tata Consultancy Services.",
    whyImportant:
      "Freshers frequently clear online coding/aptitude tests yet fail face-to-face TR/MR/HR interviews when they cannot defend database schema choices in their college project, solve basic SQL ties, or explain OOP and OS basics without memorized textbook lines.",
    targetAudience:
      "Final-year engineering students and freshers preparing for campus placements (TCS NQT / Ninja / Digital / Prime bands) as well as early-career software developers.",
    keyTakeaways: [
      "Verified process vs illustrative prep: TCS campus hiring commonly evaluates Aptitude + Coding + TR (Technical) + MR (Managerial) + HR; every question below is an illustrative PrepSpaces practice prompt, not an official TCS leak.",
      "Match preparation depth to target tier: lock OOP, SQL joins/keys, and clean array/string code for Ninja; add HashMaps, two-pointers, normalization, and system/REST design clarity for Digital and Prime.",
      "Defend your college capstone end-to-end (DB tables, API flow, bug fixes, exact personal role)—interviewers spot copied tutorial projects within two follow-ups.",
      "Show mature flexibility in MR/HR rounds regarding technology stack allocation, relocation, and cross-team learning.",
    ],
    practiceTip:
      "Practice spoken clarity aloud on PrepSpaces first—TR/MR/HR panels score structured verbal ownership just as heavily as raw syntax.",
    prepLevels: [
      { level: "Beginner", focus: "C/Java/Python basic syntax, string/number loops, 4 pillars of OOP, and a crisp 60-second introduction.", outcome: "Speak calmly through initial screening questions without freezing." },
      { level: "Fresher / Student", focus: "Ninja/NQT core basics: INNER vs LEFT JOIN, Primary vs Foreign keys, Overloading vs Overriding, and capstone flow.", outcome: "Pass foundational TR and HR interviews with clear fundamentals." },
      { level: "Intermediate", focus: "Digital-tier problem solving: HashMap O(N) lookups, Two-Pointer checks, 1NF–3NF normalization, ACID, and OS deadlocks.", outcome: "Demonstrate solid optimization reasoning beyond brute-force code." },
      { level: "Experienced", focus: "Prime & lateral depth: REST API status codes, B+Tree query tuning, monolith vs microservices, and client delivery stories.", outcome: "Handle architecture and production debugging follow-ups smoothly." },
      { level: "Advanced", focus: "Enterprise modernization, CI/CD release reliability, concurrency safety, and mentoring junior campus hires.", outcome: "Articulate technical leadership and cross-layer system trade-offs." },
    ],
    roundsBreakdown: [
      { stage: "1. Aptitude & Foundation Coding (Public Pattern)", roundId: "screening", focus: "Quantitative reasoning, verbal logic, and time-boxed array/string coding fundamentals.", targetSignal: "Verify baseline analytical speed and bug-free loop implementation." },
      { stage: "2. Technical Round (TR)", roundId: "technical", focus: "Core OOP, SQL queries & normalization, OS/DBMS concepts, and hands-on coding logic.", targetSignal: "Confirm genuine CS comprehension rather than rote memorized definitions." },
      { stage: "3. Academic / Capstone Project Defense", roundId: "project-discussion", focus: "Database schema choices, authentication flow, personal code modules, and real bugs fixed.", targetSignal: "Prove authentic individual ownership over copied GitHub templates." },
      { stage: "4. Managerial Round (MR)", roundId: "managerial", focus: "Domain adaptability, deadline tradeoffs, teamwork friction, and scenario stress tests.", targetSignal: "Evaluate problem-solving poise under client/delivery constraints." },
      { stage: "5. HR Screening Round", roundId: "hr", focus: "Motivation, relocation/shift readiness, career goals, and communication clarity.", targetSignal: "Confirm cultural alignment, reliability, and clear professional polish." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Strings, Arrays, Primes & Frequency Maps", "Sliding Window & Two-Pointer efficiency", "Explaining brute -> optimal Big-O clearly"],
      "role-specific-technical": ["OOP Encapsulation & Runtime Polymorphism", "SQL Joins, GROUP BY + HAVING, ACID", "Capstone Project database/auth defense"],
      "hr-behavioral": ["Relocation & project-allocation flexibility", "Team conflict on college capstones", "Managerial pressure handling"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "[Illustrative Practice] Compare Method **Overloading** and Method **Overriding** in OOP, and explain why Java forbids multiple class inheritance (**Diamond Problem**).",
        answer:
          "**Method Overloading** declares multiple methods sharing the same name with distinct parameter signatures within one class (resolved at **compile time** via static binding). **Method Overriding** redefines a parent/interface method inside a subclass with the same signature (resolved at **runtime** via dynamic dispatch on the actual object type). Java disallows multiple class inheritance (`class C extends A, B`) to avoid the **Diamond Problem**—ambiguity over which inherited `state/field` or overridden implementation `C` receives if both `A` and `B` inherit from `Base`. Implementing multiple behavioral **Interfaces** avoids conflicting inherited mutable state while keeping contracts clean.",
        explanation: "Tests whether a fresher genuinely understands compile-time vs runtime binding rather than reciting two lines from notes.",
        whatEvaluatorsTest: "Distinguishing polymorphism mechanics and inheritance ambiguity.",
        strongDemonstrates: "Explaining Java 8+ conflicting interface `default` methods requiring explicit `InterfaceName.super.method()` disambiguation.",
        commonMistakes: ["Saying overloading differs only by return type (Java won't compile!).", "Confusing runtime method dispatch with variable hiding."],
        practicalExample: "Having `PaymentProcessor` subclasses override `pay(amount)` cleanly lets checkout invoke `processor.pay(amt)` without `if/else` chains.",
        answerComparison: {
          weak: "Overloading is same name different parameters, overriding is same name same parameters in child class.",
          strong: "Overloading happens within a class with different parameter lists and is bound at compile time. Overriding occurs in a subclass with the same signature and resolves dynamically at runtime based on the heap object's type. For interfaces, Java resolves Diamond conflicts by letting classes implement behavior without inheriting conflicting state.",
          whyStrongWins: "Adds binding-time precision (compile vs runtime) and connects OOP theory to real polymorphism.",
        },
        followUps: ["Compare `final`, `finally`, and why `finalize()` was deprecated in Java.", "Contrast `HashMap` vs `ConcurrentHashMap` for thread safety."],
      },
      {
        difficulty: "Easy",
        question: "[Illustrative Practice] What are the 4 Pillars of OOP—how do Abstraction and Encapsulation actually differ?",
        answer:
          "**Encapsulation** focuses on **data hiding & bundling**: keeping fields `private` inside a class and exposing controlled `public` methods that validate state invariants (e.g., rejecting negative withdrawal balances). **Abstraction** focuses on **complexity hiding & design contract**: exposing *what* an object does via interfaces/abstract classes (`Cache.get(key)`) while hiding internal storage mechanics. **Inheritance** promotes shared base behavior (`is-a`), and **Polymorphism** allows unified caller code to dispatch dynamically across specialized implementations.",
        explanation: "Many freshers treat Abstraction and Encapsulation as synonyms; distinguishing them stands out immediately.",
        whatEvaluatorsTest: "Clarity between implementation protection (`Encapsulation`) vs interface simplification (`Abstraction`).",
        strongDemonstrates: "Grounding all 4 concepts in one unified example (e.g., Bank Account or Payment Gateway).",
        commonMistakes: ["Reciting textbook definitions of both without distinguishing what each protects."],
        practicalExample: "Making `Account.balance` private with a guarded `withdraw()` method is encapsulation; exposing `PaymentGateway.charge()` hiding Stripe vs Razorpay SDK calls is abstraction.",
        followUps: ["When should you prefer Composition over Inheritance?", "Can a class implement multiple interfaces yet extend only one abstract class in Java?"],
      },
      {
        difficulty: "Easy",
        question: "[Illustrative Practice] Compare `String`, `StringBuilder`, and `StringBuffer` in Java (and why Strings are immutable).",
        answer:
          "`String` is **immutable** (`char[]`/`byte[]` cannot change after creation)—guaranteeing **thread safety**, **String Pool interning** memory reuse, and safe use as **`HashMap` keys** or URL/file paths without mutation tampering. Concatenating `String` in a `for` loop (`res += x`) allocates a new copy on every iteration (**O(N^2)** garbage). **`StringBuilder`** uses a mutable resizable buffer for **O(N)** string building in single-threaded loops (non-synchronized, fast). **`StringBuffer`** adds synchronized methods for legacy multi-threaded safety at extra lock cost.",
        explanation: "Connects memory allocation, HashMap key safety, and Big-O loop costs.",
        whatEvaluatorsTest: "Understanding immutability security + O(N^2) loop concatenation trap.",
        strongDemonstrates: "Mentioning String Pool interning and HashMap key hash caching.",
        commonMistakes: ["Saying StringBuilder is faster purely 'just because' without naming O(N^2) allocations inside loops."],
        codeExample: {
          language: "java",
          title: "O(N) StringBuilder Loop vs O(N^2) String Concatenation",
          code: `StringBuilder sb = new StringBuilder();
for (String token : tokens) {
    sb.append(token).append(',');
}
String result = sb.toString();`,
        },
        followUps: ["How does Python handle string immutability and efficient concatenation (`''.join(list)`)?", "Why does `==` behave differently from `.equals()` on two `new String(\"tcs\")` objects in Java?"],
      },
      {
        difficulty: "Easy",
        question: "[Illustrative Practice] Explain **Primary Key**, **Foreign Key**, and **Unique Key**—plus how SQL `NULL` behaves in `UNIQUE` constraints.",
        answer:
          "A **Primary Key** uniquely identifies each row in a table (**max 1 per table**, **strictly NOT NULL**, typically backed by an index). A **Foreign Key** links a child column to a parent table's Primary/Unique key to enforce **referential integrity** (`blocking orphan orders whose user_id doesn't exist`). A **Unique Key** enforces distinctness on non-PK columns (`email`, `employee_code`), allows **multiple per table**, and in standard SQL (`Postgres/MySQL`) allows **`NULL` entries** because `NULL != NULL` semantically (unless `NULLS NOT DISTINCT` is set).",
        explanation: "Tests SQL schema design correctness crucial for TR DBMS rounds.",
        whatEvaluatorsTest: "Nullability rules and referential integrity actions (`CASCADE` vs `RESTRICT`).",
        strongDemonstrates: "Explaining `ON DELETE RESTRICT` vs `CASCADE` safeguards.",
        commonMistakes: ["Claiming SQL `UNIQUE` columns allow at most one NULL in all databases (MySQL/Postgres allow multiple distinct NULLs by default!)."],
        practicalExample: "Using `ON DELETE RESTRICT` on `Orders.customer_id` stops accidental deletion of customers who already placed paid orders.",
        followUps: ["Contrast `DELETE`, `TRUNCATE`, and `DROP` regarding rollback & triggers.", "What is a Composite Primary Key vs Surrogate Key?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Write SQL to find the **2nd Highest Salary** without failing when two employees tie for the top salary.",
        answer:
          "Naive `ORDER BY salary DESC LIMIT 1 OFFSET 1` fails when two top earners tie (`100k, 100k, 80k` returns `100k` instead of `80k`!). Use **`SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees)`** (portable, returns `NULL` cleanly if no 2nd salary exists), OR **`DENSE_RANK() OVER (ORDER BY salary DESC)`** in a CTE filtering `WHERE rnk = 2` (easily extends to Top-K salaries across departments!).",
        explanation: "Spotlights edge-case awareness (ties and single-row tables) during campus DBMS queries.",
        whatEvaluatorsTest: "Spotting the `LIMIT/OFFSET` tie bug proactively.",
        strongDemonstrates: "Distinguishing `RANK()` (skips `2` after ties) vs `DENSE_RANK()` vs `ROW_NUMBER()`.",
        codeExample: {
          language: "sql",
          title: "Tie-Safe 2nd & Nth Highest Salary Queries",
          code: `-- Option 1: Portable Subquery (handles ties & 1-row tables safely)
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);

-- Option 2: Window Function (scales cleanly to Nth highest per department)
WITH ranked AS (
  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT DISTINCT salary FROM ranked WHERE rnk = 2;`,
        },
        commonMistakes: ["Writing `LIMIT 1 OFFSET 1` without checking duplicate top salaries.", "Using `ROW_NUMBER()` when duplicate salaries exist."],
        followUps: ["Explain the exact difference between `WHERE` filtering and `HAVING` filtering in `GROUP BY` queries.", "Compare `INNER JOIN` vs `LEFT JOIN` row counts when right-table rows have no match."],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Explain **Process vs Thread** and what causes **OS Deadlocks** (4 Coffman conditions).",
        answer:
          "A **Process** is an independent executing program with its own isolated virtual address space, file descriptors, and PCB—heavyweight to spawn and context-switch (`TLB invalidation`). A **Thread** is the smallest CPU scheduling unit inside a process sharing **heap memory & code** while owning its own **program counter, registers, and stack**—making creation and communication fast, yet exposing race conditions. **Deadlocks** require all 4 Coffman conditions simultaneously: (1) **Mutual Exclusion**, (2) **Hold & Wait**, (3) **No Preemption**, and (4) **Circular Wait** (`T1 holds Lock A waiting for B; T2 holds Lock B waiting for A`).",
        explanation: "Classic CS fundamentals anchor asked across Ninja, Digital, and Prime TR loops.",
        whatEvaluatorsTest: "Shared vs private memory regions AND breaking Circular Wait to prevent deadlocks.",
        strongDemonstrates: "Explaining lock ordering (`always acquire lock(min(A,B)) first`) to break Circular Wait.",
        commonMistakes: ["Saying threads share the same stack (each thread has its own call stack!)."],
        practicalExample: "In banking SQL transfers, locking account rows in ascending `account_id` order breaks circular wait completely.",
        followUps: ["Compare **Mutex** vs **Semaphore**.", "How does **Virtual Memory / Paging** protect one crashing process from corrupting another?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Digital/Prime Coding: Find **Two-Sum** or check if an array contains a pair summing to `K` in `O(N)` time vs `O(N^2)`.",
        answer:
          "Brute-force nested loops check all pairs `(i, j)` in **`O(N^2)` time** (`O(1)` space—times out around `N >= 10^4`). Instead, iterate once maintaining a **`HashMap<Value, Index>`**: compute `need = target - nums[i]`, check `if (seen.containsKey(need))` FIRST, then insert `seen.put(nums[i], i)`. This solves unsorted arrays in **`O(N)` average time and `O(N)` space** cleanly without accidentally pairing an element with itself.",
        explanation: "Tests checking `complement` BEFORE insertion and thinking about edge inputs (duplicates, negative ints).",
        whatEvaluatorsTest: "Same-index self-match prevention (`target = 6, nums = [3]`).",
        strongDemonstrates: "Stating why checking `containsKey` before `put` handles `[3, 3], target=6` safely without matching index 0 with itself.",
        codeExample: {
          language: "java",
          title: "Single-Pass O(N) Two-Sum Avoiding Self-Pairing",
          code: `int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) return new int[]{seen.get(need), i};
        seen.put(nums[i], i);
    }
    return new int[]{};
}`,
        },
        commonMistakes: ["Building the full HashMap upfront blindly and pairing index `i` with itself."],
        followUps: ["If the array is ALREADY sorted, what algorithm achieves `O(N)` time and **`O(1)` extra space** (`Opposite Two Pointers`)?", "Watch out for 32-bit integer overflow when `target - nums[i]` exceeds signed limits."],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Write/walk through **Check if Two Strings are Anagrams** (`'listen'` & `'silent'`) in `O(N)` time without `O(N log N)` sorting.",
        answer:
          "Confirm equal length first (`if (s.length() != t.length()) return false`). Use one **`int[26]`** frequency counter for lowercase ASCII (or `HashMap<Character, Integer>` for full Unicode/case): increment `freq[s.charAt(i) - 'a']++` and decrement `freq[t.charAt(i) - 'a']--` in a single loop, then verify every bucket equals `0`. Runs in **`O(N)` time and `O(1)` fixed alphabet space** cleanly.",
        explanation: "Tests whether candidates ask about character set (Unicode/uppercase/spaces) before blindly indexing `a[26]`.",
        whatEvaluatorsTest: "Clarifying character assumptions and single-array increment/decrement symmetry.",
        strongDemonstrates: "Proactively noting `HashMap` fallback for Unicode strings.",
        commonMistakes: ["Indexing `c - 'a'` blindly when input includes uppercase or spaces, causing `ArrayIndexOutOfBoundsException`."],
        followUps: ["How would you extend this to **Group Anagrams** across a list of words?", "What if whitespace and punctuation should be ignored?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Explain **Computer Networks end-to-end**: what happens step-by-step from typing `https://prepspaces.com` to seeing the page?",
        answer:
          "(1) **DNS Lookup**: Browser checks local cache -> OS resolver -> recursive ISP resolver (`Root -> .com TLD -> Authoritative NS`) to map domain to IP. (2) **TCP 3-Way Handshake**: `SYN -> SYN-ACK -> ACK` establishes reliable byte stream connection. (3) **TLS 1.3 Handshake**: exchanges cipher capabilities, verifies CA certificate chain against hostname, and completes ephemeral ECDHE key exchange (~1 RTT). (4) **HTTP/2 or HTTP/3 GET Request**: fetches HTML over TLS; server replies `200 OK` + HTML bytes. (5) **Browser Rendering**: parses HTML DOM + CSSOM, downloads linked assets/JS, constructs Render Tree, paints pixels.",
        explanation: "Favorite CS fundamental round prompt testing cross-layer networking fluency.",
        whatEvaluatorsTest: "Logical layering: DNS (`UDP/53`) -> TCP (`SYN/ACK`) -> TLS (`auth + encryption`) -> HTTP (`GET/200`).",
        strongDemonstrates: "Explaining why TLS verifies server identity via certificate chains + ECDHE forward secrecy.",
        commonMistakes: ["Reversing TLS and TCP order (TCP must connect before TLS runs over TCP, except QUIC/HTTP3)."],
        followUps: ["Contrast **TCP** vs **UDP**—why do DNS queries and live video calls prefer UDP?", "Distinguish HTTP `401 Unauthorized` vs `403 Forbidden`."],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Explain **Database Normalization (`1NF`, `2NF`, `3NF`)** and when controlled denormalization helps.",
        answer:
          "Normalization eliminates **update, insertion, and deletion anomalies** caused by duplicated data. **1NF** requires atomic cell values (no comma-separated lists in one column). **2NF** (already 1NF) ensures every non-key attribute depends on the **entire** composite primary key (no partial key dependencies). **3NF** ensures no **transitive dependencies** (`non-key -> non-key`, e.g., storing `dept_name` depending on `dept_id` inside `Employees` instead of a `Departments` table). Intentional **denormalization** trades controlled redundancy later for fast analytical reads or immutable order-price snapshots.",
        explanation: "Shows relational DB maturity beyond writing basic `SELECT` statements.",
        whatEvaluatorsTest: "Explaining anomalies practically rather than abstract Boyce-Codd jargon.",
        strongDemonstrates: "Naming `unit_price_at_purchase` snapshot preservation as a smart real-world exception to strict normalization.",
        commonMistakes: ["Confusing 2NF partial dependency with 3NF transitive dependency."],
        followUps: ["What anomaly occurs if `student_courses` stores `'Java, SQL, OS'` in a single text field (`violates 1NF`)?", "Compare **`UNION`** vs **`UNION ALL`** performance."],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] What are **REST APIs**, and how do HTTP `GET`, `POST`, `PUT`, `DELETE`, and status codes (`2xx/4xx/5xx`) work?",
        answer:
          "**REST** models application entities as stateless URI resources manipulated via standard HTTP verbs. **`GET`** safely reads without side effects (`200`), **`POST`** creates resources/actions (`201 Created`), **`PUT`** replaces a resource idempotently (`200/204`), **`PATCH`** partially updates, and **`DELETE`** removes (`204 No Content`). `4xx` signals **client mistakes** (`400 Bad Input`, `401 Unauthenticated`, `403 Forbidden`, `404 Not Found`, `409 Conflict`), while `5xx` signals **server/downstream failures** (`500`, `502`, `503`). Every request remains stateless—carrying auth tokens cleanly without hidden server session assumptions.",
        explanation: "Core web engineering baseline checked on full-stack and backend fresher projects.",
        whatEvaluatorsTest: "Statelessness and semantic error handling (`4xx` vs `5xx`).",
        strongDemonstrates: "Distinguishing `401` (who are you? missing/invalid auth) vs `403` (we know who you are, permission denied).",
        commonMistakes: ["Sending `GET /users/delete/5` mutating database state on link prefetch!", "Returning `200 OK` on validation errors."],
        followUps: ["Compare **Session Cookies** vs **JWT** in a full-stack college project.", "Why must sensitive passwords NEVER appear in GET query URLs (`server/proxy access logs!`)?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Digital/Prime Coding: Explain **Sliding Window** vs **Two Pointers** using `'Longest Substring Without Repeating Characters'`.",
        answer:
          "Maintain a contiguous window `[left, right]` and a map tracking each character's **`lastSeenIndex`**. As `right` advances over character `ch`, if `ch` appeared inside the active window (`lastSeen >= left`), jump **`left = lastSeen + 1`** immediately (never moving `left` backward!), update `lastSeen[ch] = right`, and track `maxLen = max(maxLen, right - left + 1)`. Every element enters once -> strictly **`O(N)` time** and **`O(min(N, charset))` space**.",
        explanation: "Tests whether candidates jump `left` cleanly and remember `max(left, lastSeen + 1)` rather than resetting `left` backward on older chars.",
        whatEvaluatorsTest: "Window monotonicity invariant.",
        strongDemonstrates: "Guarding `if (lastSeen >= left)` before shifting `left` forward.",
        codeExample: {
          language: "python",
          title: "O(N) Sliding Window Longest Unique Substring",
          code: `def length_of_longest_substring(s: str) -> int:
    last_seen = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        best = max(best, right - left + 1)
    return best`,
        },
        commonMistakes: ["Moving `left` backward when re-encountering a char before `left` (e.g., `'abba'`!)."],
        followUps: ["Trace `'abba'` step-by-step to prove why `last_seen[ch] >= left` matters!", "How does **Binary Search** compare (`O(log N)`) when input arrays are already sorted?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Compare **Stack** vs **Queue** vs **Priority Queue (Heap)** with one concrete interview algorithm for each.",
        answer:
          "**Stack (LIFO)** pops the most recent element in O(1)—powering call stacks, **Balanced Parentheses checking**, Monotonic Stack next-greater-element, and iterative DFS. **Queue (FIFO)** dequeues oldest items in O(1)—powering **BFS shortest path**, request task queues, and level-order tree traversal. **Priority Queue / Binary Heap** returns min/max priority in **O(log N)** push/pop—powering **Kth Largest Element**, merging K sorted lists, and **Dijkstra's shortest path**.",
        explanation: "Verifies core ADT intuition rather than textbook arrays-only recall.",
        whatEvaluatorsTest: "Knowing `Heap` operations cost `O(log N)` insert/pop vs `O(1)` peek.",
        strongDemonstrates: "Explaining why finding Top-K largest items in a 10M stream uses a **Min-Heap of size K** (`O(N log K)` time, `O(K)` space!).",
        commonMistakes: ["Using a Max-Heap of size N for Top-K largest instead of a Min-Heap of size K."],
        followUps: ["How does a **Monotonic Stack** find the next warmer day or next greater element in `O(N)`?", "Why is a Queue implemented poorly with `array.shift()` in JS (`O(N)`) unless using pointers/linked deque?"],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] How do you defend your **College Capstone Project** in TR when pressed: `'Why this architecture, what failed first, and what did YOU actually code?'`",
        answer:
          "Deliver a clear 90-second ownership summary: (1) **Problem & Flow**: state the user problem and data flow concisely (`React UI -> REST API -> Postgres`). (2) **Your Explicit Modules**: name exact files/modules YOU wrote (`e.g., I designed the 4-table SQL schema, JWT middleware, and pagination endpoints while teammates built the UI charts`). (3) **Real Bug Overcome**: share one concrete technical hurdle you debugged (`e.g., fixed CORS cookie failures or N+1 query delays with composite indexes`). (4) **Honest Scale Limits**: admit calmly what would change at 100k users (`move local files to S3, add Redis cache`).",
        explanation: "Project authenticity decides more fresher TR selections than almost any other single question.",
        whatEvaluatorsTest: "Honest engineering contribution vs copied tutorial clones.",
        strongDemonstrates: "Speaking specifically about DB tables, error codes, and honest trade-offs without claiming fake scale.",
        answerComparison: {
          weak: "We built an AI healthcare app using MERN stack and machine learning, it solves hospital queues and has zero issues.",
          strong: "I built an appointment triage backend using Node.js and PostgreSQL. My main contribution was designing the normalized Users/Doctors/Slots schema with unique constraints preventing double-booking, plus JWT auth. Early on, unindexed slot lookups slowed queries, which I fixed with a composite (doctor_id, slot_time) index. For real scale, I'd add Redis rate limiting.",
          whyStrongWins: "Proves personal code ownership, concrete SQL problem solving, and realistic architectural awareness.",
        },
        commonMistakes: ["Saying 'we did everything' without naming your exact files.", "Pretending your local capstone handles 1M users."],
        followUps: ["Draw or explain the primary/foreign keys connecting your project's 3 main tables.", "What security fix would you add before exposing your capstone publicly on the internet?"],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Prime / Coding Reasoning: Implement **Merge Intervals** or explain how interval overlap checks work cleanly.",
        answer:
          "Sort intervals strictly by **`start` time ascending** (`O(N log N)`). Initialize `merged = [intervals[0]]`. For each subsequent interval `[s, e]`, inspect the last merged end `lastEnd`: if **`s <= lastEnd`**, they overlap—extend `lastEnd = max(lastEnd, e)` (`watch out for enclosed intervals like [1, 10] covering [2, 5]!`); otherwise append `[s, e]` cleanly. Total time **`O(N log N)`**, extra output space `O(N)`.",
        explanation: "Classic Digital/Prime coding question testing greedy sort invariants and nested-interval edge cases.",
        whatEvaluatorsTest: "Taking `max(lastEnd, e)` instead of blindly overwriting `lastEnd = e`.",
        strongDemonstrates: "Handling `[1, 10]` followed by `[2, 5]` correctly via `max`.",
        codeExample: {
          language: "python",
          title: "O(N log N) Merge Overlapping Intervals",
          code: `def merge_intervals(intervals):
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for s, e in intervals[1:]:
        if s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return merged`,
        },
        commonMistakes: ["Blindly setting `merged[-1][1] = e` when `[2, 5]` is inside `[1, 10]`, shrinking the interval!"],
        followUps: ["Contrast **Merge Intervals** (sort by `start`) with **Non-Overlapping Max Meetings** (sort by earliest `end`!).", "Does `[1, 4]` and `[4, 5]` overlap (`inclusive boundary <=`)?"],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Explain **Git Workflows (`branch`, `merge` vs `rebase`, resolving conflicts)** and **Agile Scrum** for new enterprise joiners.",
        answer:
          "Use isolated **feature branches** off protected `main` with PR code reviews and CI checks passing before merge. **`git merge`** preserves exact commit history via a merge commit (safest on shared branches), while **`git rebase`** replays local commits cleanly atop updated `main` for linear history (NEVER rebase shared branches others already pulled!). Meanwhile in **Agile Scrum**, teams ship incrementally in 1–2 week **Sprints** (`Planning -> Daily 15-min Standup -> Review Demo -> Blameless Retrospective`) rather than months-long hidden Waterfall releases.",
        explanation: "Shows day-one team collaboration readiness inside multi-developer delivery projects.",
        whatEvaluatorsTest: "Safe Git hygiene (`no force-push to shared main`) and practical Scrum understanding.",
        strongDemonstrates: "Knowing when NOT to `git rebase` (shared public branches) and what a Standup unblocks.",
        commonMistakes: ["Thinking Daily Standup is an hour-long status lecture instead of a 15-min blocker sync."],
        followUps: ["What happens in a `git merge` conflict and how do you resolve it safely without losing teammate changes?", "Distinguish **Verification vs Validation** / **Smoke vs Regression testing**."],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] MR Scenario: `'If we onboard you into Automated QA, Cloud Support, or Java Maintenance before greenfield AI dev, how would you respond?'`",
        answer:
          "Demonstrate growth-minded adaptability without sounding robotic: *\"I'm excited to contribute wherever the delivery team needs impact first. Working on production cloud support, Java maintenance, or Playwright/Selenium test automation teaches how real enterprise systems behave and fail under scale—which makes anyone a stronger software engineer. I'll ramp up thoroughly on that project while automating repetitive tasks and staying ready when backend or AI build opportunities open up.\"*",
        explanation: "Service & consulting firms assign freshers based on live client demand; rigid `'I only work on GenAI'` answers often fail Managerial Rounds.",
        whatEvaluatorsTest: "Humility, reliability, and proactive initiative inside enterprise teams.",
        strongDemonstrates: "Framing support/QA as real systems education + offering proactive automation value.",
        answerComparison: {
          weak: "Honestly I only prepared AI and React so I would prefer changing teams or looking elsewhere if given testing or maintenance.",
          strong: "I'm ready to contribute wherever the project needs immediate support. Maintaining live Java or cloud systems and building test automation gives direct insight into production reliability, and I'd take ownership of writing clean scripts and fixes while continuing to grow with the team.",
          whyStrongWins: "Reassures hiring managers you won't quit in 60 days over project allocation.",
        },
        commonMistakes: ["Refusing specific tracks bluntly during an HR/MR evaluation.", "Promising empty flattery with zero mention of engineering ownership."],
        followUps: ["How would you handle a sudden urgent client release deadline overlapping with a Friday evening?", "Are you comfortable relocating or working hybrid shifts aligned to client time zones?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] HR: Answer `'Tell me about yourself'` cleanly in 60–75 seconds for a campus fresher / early-career role.",
        answer:
          "Follow **Present -> Past -> Future**: (1) **Present (20s)**: current degree/grad year, core engineering focus (`Java, SQL, web backends`). (2) **Past (30s)**: 1–2 concrete projects or internships with verifiable outcomes (`built X handling Y, improved Z`). (3) **Future (15s)**: why this engineering track fits your enthusiasm to learn production delivery at scale. Keep tone conversational, energized, and strictly avoid reading your 10th-grade marks or hobbies list verbatim.",
        explanation: "Sets the first impression for the entire TR/HR conversation.",
        whatEvaluatorsTest: "Conciseness, confidence, communication clarity, and relevance.",
        strongDemonstrates: "Zero rambling timelines and clear connection between project practice and job readiness.",
        commonMistakes: ["Reciting family tree, hometown trivia, and 10th/12th percentages for 3 minutes."],
        followUps: ["What is ONE real technical weakness you discovered during project work and how did you improve it?", "Why do you want to join an IT services & digital engineering organization?"],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Behavioral STAR: Describe a time a team project slipped or two teammates disagreed on implementation—what did YOU do?",
        answer:
          "Use **STAR with personal action**: (`Situation/Task`): two weeks before capstone demo, frontend and backend API schemas drifted causing broken integration. (`Action`): instead of blaming, **I** scheduled a 20-minute whiteboard session, wrote an agreed OpenAPI/JSON payload sheet in Git, decoupled mock data so UI worked in parallel, and paired on fixing CORS/date formats. (`Result`): submitted cleanly 2 days ahead of jury evaluation with zero broken screens.",
        explanation: "Evaluates conflict de-escalation and ownership under campus deadlines.",
        whatEvaluatorsTest: "Collaborative leadership without blaming teammates.",
        strongDemonstrates: "Concrete `I organized / I wrote spec` action leading to on-time recovery.",
        commonMistakes: ["Saying 'My teammate was lazy so I ignored them and did everything myself at 3 AM'."],
        followUps: ["How did you ensure the same API mismatch didn't repeat next milestone?", "What did you learn about estimating task time accurately?"],
      },
      {
        difficulty: "Expert",
        question: "[Illustrative Practice] Prime / System Fundamentals: Compare **Monolithic** vs **Microservices** AND explain how **Database Connection Leaks / Deadlocks** occur in both.",
        answer:
          "A **Monolith** runs unified modules in one process over one ACID database—making local calls fast, debugging straightforward, and transactions atomic, though scaling requires scaling the whole binary. **Microservices** isolate bounded domains into independent deployments with separate databases—trading network latency, Saga/Outbox complexity, and distributed tracing for team independence and fault containment. **Deadlocks** happen identically across OS threads and SQL rows whenever concurrent flows hold locks in reversed order (`Tx1: row 1 -> wait row 2; Tx2: row 2 -> wait row 1`)—prevented cleanly via **consistent ascending lock acquisition order** (`min(id1, id2)` first) plus strict **pool & statement timeouts**.",
        explanation: "Tests Prime/Senior architectural judgment linking deployment models with concurrency safety.",
        whatEvaluatorsTest: "Knowing microservices introduce network/consistency failure modes rather than being a free upgrade.",
        strongDemonstrates: "Connecting cross-layer deadlock prevention (`ordered lock acquisition`) + bounded timeouts.",
        commonMistakes: ["Assuming microservices eliminate database contention while still pointing all services to one shared table."],
        followUps: ["What happens if Service A commits its DB order write, then crashes BEFORE calling Service B's inventory endpoint (`Transactional Outbox`)?", "How do HTTP **timeouts** and **circuit breakers** prevent thread pool exhaustion?"],
      },
    ],
    faqs: [
      {
        question: "Is PrepSpaces officially affiliated with TCS?",
        answer:
          "No. PrepSpaces is an independent technical interview preparation platform. All questions and guides on this page are illustrative PrepSpaces practice scenarios aligned with publicly documented CS and Ninja/Digital/Prime fresher hiring expectations—not official or leaked TCS questions.",
      },
      {
        question: "What topics should freshers focus on first for TCS Ninja, Digital, and Prime readiness?",
        answer:
          "Master OOP concepts (Java/Python/C++), relational SQL (joins, second-highest salary ties, normalization, ACID), OS/network basics, clean array/string coding, and defending every table and route in your academic project—alongside adaptable MR/HR answers.",
      },
      {
        question: "Does PrepSpaces cover TCS TR, MR, HR, and Aptitude together?",
        answer:
          "Yes! Combine this track with PrepSpaces Freshers (/ai-interview/freshers), Aptitude (/ai-interview/aptitude), HR (/ai-interview/hr), and Java/SQL practice tracks.",
      },
      {
        question: "Is Question 1 free without signing up?",
        answer:
          "Yes. Launch Question 1 right away in Voice Mode or zero-permission Text-Only Mode before creating a free Google account to unlock full multi-question sprints and 0–100 rubric feedback.",
      },
      {
        question: "Are audio recordings or practice sessions saved publicly?",
        answer:
          "No. Voice mode audio is processed transiently for transcription without permanent server storage, and completed interview reports stay in your browser session memory cleanly.",
      },
    ],
  },

  "/ai-interview/companies/infosys": {
    publishedDate: "2026-12-05",
    lastUpdated: "2026-12-12",
    directAnswer:
      "Independent Infosys-style mock preparation spans Systems Engineer (SE), Digital Specialist Engineer (DSE), and Specialist Programmer (SP) readiness bands: solid OOP modularity, relational SQL normalization & joins, authentic project architecture defense, continuous-learning behavioral poise, plus progressive Greedy, Binary Search, Graph BFS/DFS, and Dynamic Programming for DSE/SP rounds.",
    definition:
      "This independent PrepSpaces practice track simulates engineering expectations commonly associated with Infosys campus and lateral hiring loops (SE, DSE, Specialist Programmer) without claiming official Infosys affiliation or leaking proprietary prompts.",
    whyImportant:
      "Preparing indiscriminately wastes precious weeks: SE panels prioritize clean OOP, SQL accuracy, SDLC, and project authenticity, whereas DSE and SP loops demand true algorithmic optimization (DP, Trees/Graphs, Sweep-Line Greedy) that handles `N <= 10^5` bounds cleanly.",
    targetAudience:
      "Campus Freshers targeting Infosys SE / DSE / Specialist Programmer (SP) tracks, HackWithInfy / InfyTQ aspirants, and Early-Career Full-Stack/Java/Python Developers.",
    keyTakeaways: [
      "Verified distinction: Infosys hiring tiers publicly differentiate foundational Systems Engineer roles from advanced DSE/SP engineering roles; every question below is an illustrative PrepSpaces practice simulation.",
      "For SE readiness: lock Java/Python OOP, SQL joins/1NF–3NF/ACID, SDLC Agile vs Waterfall, and your academic project walkthrough.",
      "For DSE & SP readiness: master Sliding Window, Binary Search on Answer, Multi-Source BFS, Topological Sort, and 1D/2D Dynamic Programming.",
      "Demonstrate rapid self-learning stories (`how you learned a new framework cleanly under deadline`) in behavioral & HR follow-ups.",
    ],
    practiceTip:
      "Combine this Infosys track with PrepSpaces Freshers (/ai-interview/freshers), Python/Java, SQL/DBMS, and DSA Dynamic Programming guides!",
    prepLevels: [
      { level: "Beginner", focus: "Clean Java/Python basics, loops, string checks, 4 OOP pillars, and clear 60-second introduction.", outcome: "Eliminate nervousness and speak clearly through screening basics." },
      { level: "Fresher / Student", focus: "Infosys SE core: Normalization (1NF–3NF), SQL Joins/GroupBy, Exception Handling, and capstone ER walkthrough.", outcome: "Demonstrate clean foundational accuracy for SE technical & HR panels." },
      { level: "Intermediate", focus: "DSE-level optimization: Sliding Window, Sweep-Line Greedy, Tree BFS/DFS, Stacks/Heaps, and OS concurrency.", outcome: "Explain brute-to-optimal complexity steps confidently." },
      { level: "Experienced", focus: "Specialist Programmer (SP) & lateral depth: 1D/2D DP transitions, shortest paths, Spring/Angular/REST design & CI.", outcome: "Tackle tough algorithmic and backend trade-offs under follow-ups." },
      { level: "Advanced", focus: "Enterprise cloud migrations, distributed transaction reliability, indexing internals, and technical mentoring.", outcome: "Lead architecture reviews and multi-team delivery discussions smoothly." },
    ],
    roundsBreakdown: [
      { stage: "1. Assessment / Coding Screening (Public Pattern)", roundId: "coding", focus: "Tiered problem solving: basic array/string logic (SE) up to DP/Graphs/Greedy (DSE & SP).", targetSignal: "Verify asymptotic efficiency under large input constraints." },
      { stage: "2. Core CS & OOP Fundamentals", roundId: "technical", focus: "OOP modeling, collections, exception safety, SQL normalization, joins, and OS basics.", targetSignal: "Confirm clean engineering foundations without rote vagueness." },
      { stage: "3. Academic Project & Stack Architecture", roundId: "project-discussion", focus: "ER schemas, REST API validation, Git branching, and exact personal coding contributions.", targetSignal: "Validate genuine build experience and team engineering hygiene." },
      { stage: "4. Advanced DSA & System Optimization (DSE/SP)", roundId: "problem-solving", focus: "Recognizing DP vs Multi-Source BFS, greedy counterexamples, and query optimization.", targetSignal: "Distinguish advanced problem solvers cleanly for higher engineering bands." },
      { stage: "5. Behavioral & Continuous Learning HR Round", roundId: "hr", focus: "Rapid learning agility, adaptability across stacks/locations, and collaborative integrity.", targetSignal: "Evaluate cultural professionalism and long-term learning velocity." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["SP/DSE Greedy, Sliding Window & Binary Search", "Tree BFS/DFS & Graph shortest paths", "1D/2D Dynamic Programming transitions"],
      "role-specific-technical": ["OOP Abstract Class vs Interface & SOLID", "SQL Normalization, Views & Window Queries", "Web API REST & Angular/Java stack clarity"],
      "hr-behavioral": ["Rapid tech-stack learning stories", "Relocation & domain agility", "Collaborative engineering ethics"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "[Illustrative Practice] Explain the **4 Pillars of OOP** using ONE unified real-world domain (e.g., an e-commerce Payment or Order system).",
        answer:
          "Use an **Order/Payment system**: **Encapsulation** protects `Account.balance` as `private` and allows edits only via validated `debit(amount)` rules. **Abstraction** exposes a clean `PaymentGateway.charge(order)` interface hiding complex retry/TLS details from checkout. **Inheritance** lets `SubscriptionOrder` extend shared `BaseOrder` audit fields (`id`, `createdAt`). **Polymorphism** allows `Checkout.process(gateway)` to execute `CardGateway` or `UpiGateway` seamlessly via runtime dynamic dispatch without sprawling `switch` blocks.",
        explanation: "Connecting all four concepts inside ONE coherent example shows real design intuition.",
        whatEvaluatorsTest: "Practical OOP application rather than disconnected dictionary lines.",
        strongDemonstrates: "Noting `'prefer Composition over deep brittle Inheritance hierarchies'` proactively.",
        commonMistakes: ["Giving 4 completely disconnected examples (`Dog barks`, `Bank balance`, etc.) with zero cohesion."],
        followUps: ["Compare **Abstract Class vs Interface** in modern Java (`when do you choose each?`).", "Compare Java `String` vs `StringBuilder` or Python `List` vs `Tuple`."],
      },
      {
        difficulty: "Easy",
        question: "[Illustrative Practice] Compare **Checked vs Unchecked Exceptions** and resource cleanup (`try-with-resources` / Python `with`) for file & DB safety.",
        answer:
          "**Checked exceptions** (`IOException`, `SQLException` in Java) represent recoverable external boundary issues enforced by the compiler (`catch` or `throws`). **Unchecked exceptions** (`NullPointerException`, `IllegalArgumentException`) stem from logic bugs better fixed with defensive checks than giant try/catch nets. Always allocate files, sockets, or DB connections inside **`try-with-resources`** (or Python `with`) so `close()` executes deterministically even when mid-operation errors occur—never swallow errors silently in empty `catch (Exception e) {}` blocks.",
        explanation: "Resource leaks crash long-running backend jobs smoothly over time.",
        whatEvaluatorsTest: "Defensive cleanup and avoiding silent exception swallowing.",
        strongDemonstrates: "Explaining automatic deterministic closing via `AutoCloseable` / context managers.",
        commonMistakes: ["Writing empty `catch (Exception e) {}` blocks that hide failures in production."],
        followUps: ["Compare **`throw` vs `throws`** in Java.", "Why shouldn't raw internal SQL stack traces be returned to browser clients on HTTP 500?"],
      },
      {
        difficulty: "Easy",
        question: "[Illustrative Practice] Explain **Python `List` vs `Tuple` vs `Set` vs `Dict`** (or Java **`ArrayList` vs `LinkedList` vs `HashSet`**) with Big-O costs.",
        answer:
          "In Python: **`list`** is a mutable dynamic array (**O(1) random index**, amortized O(1) append, O(N) mid-insert/membership scan); **`tuple`** is immutable (hashable if elements are immutable—valid dict keys, leaner memory); **`set`** and **`dict`** are hash tables giving **O(1) average membership/lookup** (`O(N)` worst-case hash collision) while `dict` preserves insertion order in Python 3.7+. Similarly in Java, `ArrayList` uses contiguous heap memory (cache-friendly **O(1) get**) beating `LinkedList` (pointer overhead + **O(N) index lookup**) for almost all workloads.",
        explanation: "Freshers frequently misstate `set` or `ArrayList` time complexities.",
        whatEvaluatorsTest: "Lookup vs insertion vs cache-locality intuition.",
        strongDemonstrates: "Explaining WHY `ArrayList` beats `LinkedList` in real CPUs due to contiguous cache lines.",
        commonMistakes: ["Claiming `if x in my_list:` is O(1).", "Using mutable lists as dictionary keys (`TypeError: unhashable type`)."],
        followUps: ["What makes an object valid as a dictionary/HashMap key?", "Contrast **`==`** vs **`is`** in Python (`value equality vs object identity`)."],
      },
      {
        difficulty: "Easy",
        question: "[Illustrative Practice] Compare **SQL `UNION`** vs **`UNION ALL`** and **`INNER JOIN`** vs **`LEFT OUTER JOIN`**.",
        answer:
          "**`UNION`** combines two compatible query result sets AND runs a costly sort/hash pass to **deduplicate rows**; **`UNION ALL`** appends rows directly in **`O(N)` with zero deduplication**—making `UNION ALL` dramatically faster whenever results are already disjoint or duplicates are wanted! Meanwhile **`INNER JOIN`** returns strictly matching pairs across both tables, whereas **`LEFT OUTER JOIN`** keeps EVERY row from the left table and fills unmatched right columns with **`NULL`** (watch out: filtering right-table columns in `WHERE` silently turns a `LEFT JOIN` into an `INNER JOIN` unless placed inside the `ON` clause!).",
        explanation: "Spotlights two real SQL traps (`UNION` hidden sort overhead and `LEFT JOIN + WHERE` bug).",
        whatEvaluatorsTest: "Practical SQL correctness and performance intuition.",
        strongDemonstrates: "Catching the `LEFT JOIN ... WHERE right.status = 'ACTIVE'` trap (`move filter into ON`!).",
        commonMistakes: ["Using `UNION` out of habit when `UNION ALL` avoids an expensive deduplication scan."],
        followUps: ["Write SQL to find users who have ZERO orders (`LEFT JOIN ... WHERE o.id IS NULL` vs `NOT EXISTS`).", "What is a SQL `Self-Join` (`employee -> manager_id`)?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Compare **Database Normalization (`1NF`, `2NF`, `3NF`)** with **Denormalization** using an E-Commerce Orders anomaly.",
        answer:
          "Storing `(order_id, customer_name, customer_email, item_name, item_price)` inside one unnormalized table causes **Update Anomalies** (changing a customer's email misses past orders), **Insertion Anomalies** (can't add a new product before someone buys it), and **Deletion Anomalies**. **1NF** enforces atomic single values; **2NF** eliminates partial dependencies on composite primary keys; **3NF** eliminates transitive dependencies (`non-key -> non-key`). **Intentional denormalization** later re-adds specific redundant snapshots (like storing `unit_price_at_purchase` inside `order_items` so catalog price updates don't rewrite historical receipts!).",
        explanation: "Shows balance between pure 3NF theory and real production correctness.",
        whatEvaluatorsTest: "Connecting normalization rules to data-corruption anomalies and valid immutable snapshots.",
        strongDemonstrates: "Citing `unit_price_at_purchase` as a concrete real-world reason to intentionally preserve snapshot fields.",
        commonMistakes: ["Thinking normalized tables are always slower or that denormalizing means dumping everything into one JSON column."],
        followUps: ["When can placing an index on a Boolean `is_active` column hurt writes without helping reads?", "Contrast B-Tree indexes vs SQL `VIEW`s (`virtual query vs materialized storage`)."],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Explain **SDLC: Agile Scrum vs Waterfall**—plus Verification vs Validation in software quality.",
        answer:
          "**Waterfall** runs linear sequential stages (`Requirements -> Design -> Code -> Test -> Deploy`), working only when scope is locked upfront—yet brittle if client feedback shifts mid-way. **Agile Scrum** delivers tested increments in 1–2 week **Sprints** (`Backlog refinement`, `Daily 15-min Standup` to clear blockers, `Sprint Review` demo for client validation, `Retrospective` process tuning). Meanwhile **Verification** asks `'Are we building the product RIGHT?'` (static reviews, unit/contract specs), whereas **Validation** asks `'Are we building the RIGHT product?'` (running E2E system/UAT against real user needs).",
        explanation: "Enterprise engineering panels assess SDLC vocabulary and sprint teamwork habits.",
        whatEvaluatorsTest: "Practical Scrum flow + accurate Verification vs Validation distinction.",
        strongDemonstrates: "Clearly separating static/spec Verification from live user-facing Validation.",
        commonMistakes: ["Confusing Sprint Review (product demo) with Sprint Retrospective (team process reflection)."],
        followUps: ["Compare **Black-Box Testing** (`Boundary Value Analysis / Equivalence Partitioning`) vs **White-Box Unit Testing**.", "Compare **Smoke** vs **Sanity** vs **Regression** testing."],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] DSE/SP Coding: Given meeting intervals `(start, end)`, compare **Max Non-Overlapping Meetings in 1 Room** vs **Minimum Meeting Rooms Required Simultaneously**.",
        answer:
          "For **Max Meetings in 1 Room**, sort strictly by **earliest `end` time ascending**: greedily pick each meeting whose `start >= lastEnd` (finishing earliest leaves maximum remaining timeline!). Sorting by `start` fails (`[1, 100]` steals the entire day). For **Minimum Rooms Simultaneously (Peak Overlap)**, separate sorted `starts[]` and `ends[]` (or use a Min-Heap of active `end` times): advance two pointers (`if starts[i] < ends[j]: active++, i++ else: active--, j++`) tracking max `active`. Both run cleanly in **`O(N log N)` time**.",
        explanation: "Tests greedy proof counterexamples alongside two classic interval variations easily confused under pressure.",
        whatEvaluatorsTest: "Knowing WHY earliest-`end` beats shortest-duration or earliest-`start`.",
        strongDemonstrates: "Explaining the `[1, 100]` counterexample and tie handling (`ends[j] <= starts[i]` lets one room reuse immediately).",
        answerComparison: {
          weak: "Sort the meetings by start time and loop to count overlaps.",
          strong: "Wait—these two problems need different greedy strategies. For maximum meetings in 1 room, sorting by start time fails on a long 9am-9pm meeting, so we sort by earliest end time. For minimum concurrent rooms, we separate and sort start and end arrays with two pointers to track peak simultaneous occupancy in O(N log N).",
          whyStrongWins: "Explicitly flags the start-time counterexample and separates the two interval invariants cleanly.",
        },
        commonMistakes: ["Sorting by `start` time for 1-room scheduling.", "Off-by-one equality (`<=` vs `<`) when meeting B starts at the exact minute A ends."],
        followUps: ["Solve **Peak Concurrent Rooms** using a `Min-Heap` instead of two-pointer arrays—when is the heap cleaner?", "How do you merge overlapping intervals cleanly?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Coding: Implement **Binary Search** cleanly without overflow bugs, and extend it to search a **Rotated Sorted Array**.",
        answer:
          "In standard Binary Search, compute `mid = lo + (hi - lo) / 2` cleanly preventing signed 32-bit overflow. In a **Rotated Sorted Array** (`[4,5,6,7,0,1,2]`), at every `mid`, at least **one half (`[lo..mid]` OR `[mid..hi]`) is guaranteed strictly sorted**! Check `if (nums[lo] <= nums[mid])` -> left half is sorted; verify if `target` lies inside `[nums[lo], nums[mid])` cleanly—if yes search left (`hi = mid - 1`), else discard left (`lo = mid + 1`). Otherwise right half is sorted symmetrically! Runs in **`O(log N)` time, `O(1)` space**.",
        explanation: "Tests invariant reasoning inside modified Binary Search rather than naive `O(N)` linear scan.",
        whatEvaluatorsTest: "Checking sorted-half invariant AND overflow-safe midpoint calculation.",
        strongDemonstrates: "Using `nums[lo] <= nums[mid]` cleanly and noting duplicates require linear shrink `lo++, hi--` fallback (`worst O(N)`).",
        codeExample: {
          language: "java",
          title: "O(log N) Search in Rotated Sorted Array",
          code: `int searchRotated(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) { // Left half sorted
            if (target >= nums[lo] && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else { // Right half sorted
            if (target > nums[mid] && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
        },
        commonMistakes: ["Using `<` instead of `<=` in `nums[lo] <= nums[mid]`, breaking 2-element slices (`lo == mid`)."],
        followUps: ["Find the **Minimum Element** in a rotated sorted array in `O(log N)`.", "What changes if the rotated array can contain duplicate values?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Trees & Recursion: How do you check if a **Binary Tree is a Valid BST**, and avoid the local `left < root < right` trap?",
        answer:
          "Checking only `node.left.val < node.val < node.right.val` is **WRONG**—consider `[10, 5, 15, null, null, 6, 20]` where `6 < 15` locally yet `6 < 10` violates the right-subtree invariant! Instead pass **explicit inherited `(minBound, maxBound)` ranges** top-down (`validate(node.left, min, node.val)` and `validate(node.right, node.val, max)` using 64-bit `Long.MIN_VALUE`/`Long.MAX_VALUE` bounds so `Integer.MIN_VALUE` values don't fail!), OR verify strictly increasing order across an **Inorder Traversal** (`prev < curr`). Runs in **`O(N)` time, `O(H)` stack space**.",
        explanation: "Favorite tree problem catching shallow local-node comparison mistakes immediately.",
        whatEvaluatorsTest: "Global subtree range propagation and edge bounds (`INT_MIN / INT_MAX`).",
        strongDemonstrates: "Demonstrating the `[10, 5, 15, _, _, 6, 20]` counterexample proactively.",
        commonMistakes: ["Checking solely immediate left/right children.", "Using `Integer.MIN_VALUE` bounds when node values themselves can equal `Integer.MIN_VALUE`."],
        followUps: ["Find the **Lowest Common Ancestor (LCA)** cleanly in a **BST** vs a general **Binary Tree**.", "Compute **Maximum Path / Height** iteratively vs recursively."],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Stack / Monotonic Stack: Solve **Next Greater Element** or **Daily Temperatures** in strict `O(N)` linear time.",
        answer:
          "Maintain a **Monotonic Decreasing Stack** storing **indices** of unresolved elements waiting for a strictly larger future element. For each index `i`, while `!stack.isEmpty() && arr[i] > arr[stack.peek()]`, pop `prevIdx` and record its answer as `arr[i]` (or distance `i - prevIdx`), then push `i`. Because each index is **pushed once and popped at most once**, total runtime is strictly **`O(N)` time and `O(N)` space** instead of `O(N^2)` scans.",
        explanation: "Distinguishes DSE/SP linear-stack thinkers from brute-force nested loop writers.",
        whatEvaluatorsTest: "Storing indices (not values) and proving `O(N)` amortized complexity.",
        strongDemonstrates: "Explaining why every element gets popped <= 1 time (`2N` total stack ops = `O(N)`).",
        codeExample: {
          language: "python",
          title: "O(N) Monotonic Stack Next Greater Element",
          code: `def next_greater(nums):
    res = [-1] * len(nums)
    stack = []  # stores indices waiting for a greater value
    for i, val in enumerate(nums):
        while stack and val > nums[stack[-1]]:
            idx = stack.pop()
            res[idx] = val
        stack.append(i)
    return res`,
        },
        commonMistakes: ["Storing values instead of indices, breaking distance/duplicate lookup.", "Thinking nested `while` inside `for` makes complexity O(N^2)."],
        followUps: ["How does a **Circular Array** (`Next Greater Element II`) adapt this loop (`loop 0..2N-1 using i % N`)?", "How do you solve **Valid Parentheses** cleanly with a Stack?"],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Specialist Programmer (SP): When solving **2D Grid / Graph Shortest Paths** (`Rotting Oranges`, `Maze`), why use **Multi-Source BFS** instead of DP—and WHY mark `visited` on queue push?",
        answer:
          "Because 4-directional grid moves (`up, down, left, right`) contain cycles (`(r,c) -> (r,c+1) -> (r,c)`), DP memoization hits infinite cyclic dependencies! **Multi-Source BFS** enqueues **all initial `t=0` sources simultaneously**, expanding wave-by-wave in **`O(R * C)` time** so the first wave touching any cell guarantees shortest distance. Critically, mark cells **`visited` immediately when PUSHING to the queue**—if you wait until `pop()`, adjacent neighbors push the same cell repeatedly (`exponential queue blowup / MLE / TLE!`).",
        explanation: "Separates candidates who code BFS reliably under SP time limits from those hitting TLE/MLE on grids.",
        whatEvaluatorsTest: "Cyclic vs DAG suitability AND exact enqueue-time visited marking.",
        strongDemonstrates: "Distinguishing cyclic 4-dir grids (BFS) from monotonic `'Right/Down only'` DAG grids (DP).",
        commonMistakes: ["Setting `visited[nr][nc] = true` after popping from queue instead of before pushing."],
        practicalExample: "Enqueueing all rotten oranges at minute `0` and burning a `freshCount` counter tracks simultaneous spread in one `O(R*C)` scan.",
        followUps: ["When can you solve a 2D grid minimum-path-sum with **Dynamic Programming** instead (`only Right or Down allowed — DAG!`)?", "Contrast **BFS** vs **0-1 BFS (`deque`)** vs **Dijkstra (`heap`)**."],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Specialist Programmer (SP): Explain **0/1 Knapsack vs Unbounded Knapsack** and how to compress 2D DP `dp[i][w]` down to **`O(W)` 1D space** safely.",
        answer:
          "In **0/1 Knapsack**, each item can be taken **at most once**: `dp[w] = max(dp[w], val + dp[w - wt])`. When compressing from 2D to 1D `dp[w]`, you MUST iterate capacity **`w` BACKWARD from `W` down to `wt`** so `dp[w - wt]` still holds the **previous row (`i-1`)** value—otherwise taking the same item multiple times corrupts 0/1 rules! Conversely, in **Unbounded Knapsack** (`Coin Change` unlimited supply), iterate **`w` FORWARD from `wt` up to `W`** specifically so items reuse cleanly!",
        explanation: "One of the sharpest DP follow-up checks in Specialist Programmer / HackWithInfy rounds.",
        whatEvaluatorsTest: "Understanding loop-direction invariants in 1D DP rolling arrays.",
        strongDemonstrates: "Explaining backward (`0/1`) vs forward (`unbounded`) capacity iteration from dependency direction.",
        codeExample: {
          language: "python",
          title: "1D Space Compression: Backward 0/1 vs Forward Unbounded",
          code: `# 0/1 Knapsack (each item at most once -> iterate w BACKWARD)
dp = [0] * (W + 1)
for wt, val in items:
    for w in range(W, wt - 1, -1):
        dp[w] = max(dp[w], val + dp[w - wt])`,
        },
        commonMistakes: ["Iterating `w` forward in 0/1 Knapsack on 1D DP, silently turning it into Unbounded Knapsack!"],
        followUps: ["Explain **Top-Down Memoization** vs **Bottom-Up Tabulation** trade-offs.", "How does **Subset Sum / Partition Equal Subset Sum** reduce straight onto 0/1 Knapsack?"],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Explain **Graph Topological Sort (Kahn's BFS vs DFS)** for course prerequisites or build-dependency scheduling.",
        answer:
          "**Topological Sort** orders a **Directed Acyclic Graph (DAG)** linearly so every directed edge `u -> v` places prerequisite `u` before `v`. With **Kahn's Algorithm (BFS)**, compute `inDegree[v]` for all nodes, enqueue all `inDegree == 0` nodes (`no unmet prerequisites`), and repeatedly pop `u`, append to result, decrement `inDegree[neighbor]`, and enqueue any reaching `0`. If final `result.size() < V`, a **cycle exists** cleanly (`impossible schedule!`). Time complexity is **`O(V + E)`**.",
        explanation: "Tests practical dependency-graph modeling and clean cycle detection.",
        whatEvaluatorsTest: "Recognizing `result.size() < V` cycle detection in Kahn's algorithm.",
        strongDemonstrates: "Showing both DAG ordering AND cycle validation cleanly in `O(V + E)`.",
        commonMistakes: ["Forgetting to initialize `inDegree` for isolated nodes with 0 edges.", "Attempting topological sort on an undirected graph."],
        followUps: ["How does **3-Color DFS (`Unvisited / Visiting / Visited`)** detect cycles in directed graphs?", "What changes if you need the **lexicographically smallest** valid schedule (`Min-Heap instead of Queue`)?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] Explain **Git Branching (`merge` vs `rebase`)**, **CI Unit Tests**, and **REST Contracts** for an enterprise Java/Angular or Python/React team.",
        answer:
          "Protect `main` cleanly behind feature PR branches, peer code reviews, and automated CI unit/integration tests (`JUnit/pytest`) so broken code never merges directly. On shared team branches, integrate via **`git merge`**, reserving interactive **`git rebase`** solely for cleaning personal un-pushed commits. Pair frontend SPAs (`Angular/React`) and backend APIs (`Spring Boot/FastAPI`) using explicit **OpenAPI/Swagger contracts** and semantic HTTP status codes (`200/201`, `400/422` field errors, `401/403` auth) so UI and backend squads develop unblocked with mock schemas.",
        explanation: "Consulting and digital teams check whether freshers work cleanly inside shared Agile codebases.",
        whatEvaluatorsTest: "Practical PR/branch safety and API contract discipline.",
        strongDemonstrates: "Explaining OpenAPI schema-first contracts and never force-rebasing shared branches.",
        commonMistakes: ["Pushing node_modules or secrets directly to `main`."],
        followUps: ["Compare **`Controller -> Service -> Repository`** layered backend separation—why avoid putting SQL directly inside HTTP controllers?", "Explain JWT + CORS handling briefly between React (`localhost:5173`) and Backend API."],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] OS & Concurrency Basics: Explain **Paging, Virtual Memory**, and why **Thrashing** stalls systems when RAM fills.",
        answer:
          "**Virtual Memory** gives every process an isolated contiguous logical address space (`0..max`) translated by the hardware **MMU + Page Tables** (accelerated by the **TLB** cache) into fixed-size non-contiguous physical RAM **frames** (~4 KB pages). Unused pages stay safely on disk swap until accessed (**Demand Paging**, triggering a page fault). **Thrashing** strikes when active working-set memory across concurrent processes exceeds physical RAM—so the OS spends ~99% of time swapping pages to/from disk instead of running useful instructions (`CPU usage collapses while disk I/O spikes!`).",
        explanation: "Tests OS memory intuition clearly across SE/DSE interviews.",
        whatEvaluatorsTest: "Connecting MMU/TLB virtual-to-physical mapping with disk-swap thrashing.",
        strongDemonstrates: "Explaining why CPU utilization paradoxically drops during thrashing.",
        commonMistakes: ["Saying Virtual Memory increases physical CPU speed (it extends isolation & addressability; heavy swapping drastically slows execution!)."],
        followUps: ["What happens on a **TLB miss** vs a **Major Page Fault**?", "Contrast **LRU** page replacement with simple FIFO (`Belady's Anomaly`)."],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Project Architecture Defense: How do you walk an Infosys TR panel through your project's **ER Schema, Edge Cases, and Performance Bottlenecks**?",
        answer:
          "Keep it structured in 90 seconds: (1) **Goal & Architecture**: 1-sentence domain goal + stack (`e.g., Spring Boot + MySQL + React`). (2) **Core Entities**: name 3–4 tables and their **1-to-many / many-to-many** foreign keys. (3) **Exact Personal Code**: highlight the hardest module YOU coded (`auth filters, async file upload, or complex SQL join`). (4) **One Bug & Trade-Off Fixed**: e.g., catching duplicate concurrent form submits with unique DB constraints or fixing slow `N+1` queries. Never bluff enterprise traffic stats—explain honestly what breaks first if scale grows 100x.",
        explanation: "Authentic ownership separates strong freshers immediately from project-buyer candidates.",
        whatEvaluatorsTest: "Schema literacy, error-case thinking, and honesty on limitations.",
        strongDemonstrates: "Explaining a many-to-many junction table (`order_items`) and one production scaling upgrade cleanly.",
        commonMistakes: ["Being unable to explain what the database tables look like or what happens if an API call fails halfway."],
        followUps: ["How did you validate malformed inputs on the backend rather than trusting frontend HTML forms alone?", "What automated or manual test cases did you verify before submitting your project?"],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Coding Complexity & Hashing: Solve **Longest Consecutive Sequence** (`[100, 4, 200, 1, 3, 2] -> 4`) in **`O(N)`** time (NO `O(N log N)` sort!).",
        answer:
          "Insert all numbers into a **`HashSet`** (`O(N)`). Iterate through unique set elements `num`: check **`if (!set.contains(num - 1))`**—ONLY start counting forward (`curr = num; while (set.contains(curr + 1)) curr++`) when `num` is the **true start of a sequence**! Numbers in the middle of chains (`2, 3, 4`) are skipped in `O(1)`. Because each number is visited as a sequence element **at most once** by the inner `while`, total time is strictly **`O(N)` time, `O(N)` space**!",
        explanation: "Classic DSE/SP linear-hashing pattern showing why checking `num - 1` avoids `O(N^2)` scans.",
        whatEvaluatorsTest: "Sequence-start condition (`!set.contains(num - 1)`) and proving `O(N)` linear total visits.",
        strongDemonstrates: "Iterating over the deduplicated `HashSet` (not raw array with millions of duplicates!).",
        codeExample: {
          language: "python",
          title: "O(N) Longest Consecutive Sequence",
          code: `def longest_consecutive(nums):
    num_set = set(nums)
    best = 0
    for x in num_set:
        if x - 1 not in num_set:  # True start of sequence
            cur = x
            while cur + 1 in num_set:
                cur += 1
            best = max(best, cur - x + 1)
    return best`,
        },
        commonMistakes: ["Forgetting `x - 1 not in num_set`, degrading runtime to `O(N^2)` on sorted arrays!"],
        followUps: ["How does iterating `num_set` instead of `nums` prevent timeout when `nums` has 100,000 duplicate `1`s?", "Could you also solve this using **Union-Find**?"],
      },
      {
        difficulty: "Hard",
        question: "[Illustrative Practice] Behavioral: `'Tell me about a time you had to learn an unfamiliar technology under tight deadline pressure to ship a deliverable.'`",
        answer:
          "Apply **STAR**: (`Situation/Task`): joined a hackathon/project needing FastAPI + Docker or React/TypeScript integration with 5 days left. (`Action`): instead of passively watching 12-hour video playlists, **I** spent 2 focused hours reading official quickstart docs, built one vertical end-to-end tracer endpoint reading/writing DB first, paired briefly with a teammate using sharp pre-tested questions, and wrote basic integration checks for edge inputs. (`Result`): delivered working demo on time and wrote a concise 1-page README saving subsequent teammates hours of setup.",
        explanation: "Consulting and technology organizations onboard freshers rapidly across varied client stacks; self-learning speed is a top predictor.",
        whatEvaluatorsTest: "Structured learning strategy (official docs + vertical slice + documentation) vs passive tutorial bingeing.",
        strongDemonstrates: "Proactive vertical prototyping and leaving clear docs for the next person.",
        answerComparison: {
          weak: "I watched three YouTube courses overnight and finished it somehow before the deadline.",
          strong: "With four days to implement JWT auth in Spring Security, I read the official filter-chain guide, built one working protected endpoint first as a tracer bullet, debugged CORS headers with integration tests, and documented the local env setup so my teammates could run it immediately.",
          whyStrongWins: "Highlights repeatable engineering learning habits and team multiplier mindset.",
        },
        commonMistakes: ["Admitting you waited until teammates did the unfamiliar work."],
        followUps: ["How do you keep your fundamentals sharp when frameworks change every two years?", "What happens if official docs look unclear while debugging an urgent error?"],
      },
      {
        difficulty: "Medium",
        question: "[Illustrative Practice] HR: Answer `'Why Infosys / digital consulting engineering, and what motivates you early in your career?'` authentically.",
        answer:
          "Focus on **steep engineering breadth, structured foundational training, and enterprise scale**: highlight that early-career engineers grow fastest when exposed to real client production systems, structured software engineering discipline, code reviews, and diverse domains (cloud modernization, data platforms, full-stack systems)—paired with your genuine excitement to learn quickly, stay adaptable on location/stack needs, and contribute cleanly to delivery teams.",
        explanation: "Avoid copy-pasted stock Wikipedia facts (`exact founding year/headcount`) unless naturally tied to why training & enterprise breadth matter to you.",
        whatEvaluatorsTest: "Sincerity, realistic career expectations, and maturity.",
        strongDemonstrates: "Connecting structured training + real enterprise exposure directly to your learning mindset.",
        commonMistakes: ["Reciting memorized CEO names & revenue figures robotically while sounding unsure about what the role entails."],
        followUps: ["What smart questions can YOU ask an Infosys panel at the end of an interview?", "How do you handle shifting from Python academic projects into enterprise Java or .NET stacks?"],
      },
      {
        difficulty: "Expert",
        question: "[Illustrative Practice] SP / Architecture: Design an **In-Memory LRU Cache** supporting **`get(key)` and `put(key, val)` in strict `O(1)` time**.",
        answer:
          "Pair two structures: a **`HashMap<Key, Node>`** (`O(1)` key lookup to node pointer) + a **Doubly Linked List** (`O(1)` node removal from arbitrary middle position + `O(1)` move-to-front/head insert, using dummy `head` and `tail` sentinel nodes to eliminate null pointer edge cases!). On `get(k)`: if missing return `-1`; else move node to MRU front and return value. On `put(k, v)`: if exists update & move to front; if new and `size == capacity`, evict `tail.prev` (`remove node from list AND delete its key from HashMap!`), then insert new node at front.",
        explanation: "Classic Specialist Programmer / SWE interview combining pointer manipulation, `O(1)` amortized data structures, and clean edge-case design.",
        whatEvaluatorsTest: "Why a **Doubly** Linked List (`O(1)` arbitrary detach via node pointer) is required over Singly Linked Lists (`O(N)` predecessor lookup!).",
        strongDemonstrates: "Dummy head/tail sentinels AND remembering to delete the evicted key from `HashMap`.",
        codeExample: {
          language: "python",
          title: "O(1) LRU Cache Core Sentinel Logic (OrderedDict Concept)",
          code: `class Node:
    def __init__(self, k=0, v=0):
        self.k, self.v = k, v
        self.prev = self.next = None

# HashMap maps key -> Node; Doubly Linked List tracks MRU <-> LRU
# Dummy head.next = MRU, dummy tail.prev = LRU`,
        },
        commonMistakes: ["Evicting from linked list while forgetting `map.remove(lruNode.key)` (memory leak!).", "Using a Singly Linked List (`cannot unlink middle node in O(1)`)."],
        followUps: ["How would you make this `LRUCache` **thread-safe** across concurrent Spring/Java web threads (`ReentrantReadWriteLock` vs `ConcurrentHashMap` trade-offs)?", "Contrast **LRU** vs **LFU** eviction under burst scans."],
      },
    ],
    faqs: [
      {
        question: "Is PrepSpaces officially affiliated with Infosys?",
        answer:
          "No. PrepSpaces is an independent practice platform. Questions on this page are illustrative PrepSpaces practice prompts designed around publicly shared CS fundamentals and SE/DSE/Specialist Programmer skill areas—never claiming affiliation or leaking official company test questions.",
      },
      {
        question: "What is the key difference between Infosys SE, DSE, and Specialist Programmer (SP) preparation?",
        answer:
          "Systems Engineer (SE) screens prioritize clean OOP, SQL joins/normalization, core programming logic, academic project defense, and HR/learning agility. DSE and Specialist Programmer (SP) roles additionally demand strong algorithmic optimization—Greedy intervals, Binary Search, Tree/Graph BFS/DFS, and Dynamic Programming.",
      },
      {
        question: "Should candidates combine this Infosys page with DSA and SQL tracks?",
        answer:
          "Yes! Practice algorithmic problems on /ai-interview/specializations/data-structures-algorithms, DBMS on /ai-interview/database/sql-dbms, Java/Python tracks, and overall campus readiness on /ai-interview/freshers.",
      },
      {
        question: "Is Question 1 free before signing in?",
        answer:
          "Yes. Start Question 1 immediately without logging in via Voice Mode or silent Text-Only Mode, then sign in free with Google to complete full sprints and inspect your 0–100 (0–4) report.",
      },
      {
        question: "Are my spoken audio answers stored on PrepSpaces servers?",
        answer:
          "No. Audio is transcribed transiently during your active session, and post-interview AI reports live strictly in browser session memory rather than permanent storage.",
      },
    ],
  },
};
