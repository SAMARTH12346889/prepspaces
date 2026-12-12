/**
 * Pilot SEO / AEO / GEO Page 1: Software Engineer AI Mock Interview (/ai-interview/software-engineer)
 * Contains 20 meaningful technical, system design, debugging, and behavioral questions with
 * explanations, evaluation criteria, common mistakes, weak-vs-strong comparisons, and code examples.
 */

export const PILOT_SOFTWARE_ENGINEER_SEO = {
  "/ai-interview/software-engineer": {
    publishedDate: "2026-12-12",
    lastUpdated: "2026-12-12",
    directAnswer:
      "A Software Engineer mock interview tests four interconnected signals: algorithmic problem decomposition and complexity trade-offs (DSA), clean API and data-model design, debugging and production reliability reasoning, and clear STAR behavioral ownership. Practicing out loud or in text exposes gaps between silent code familiarity and explaining decisions clearly under follow-up probing.",
    definition:
      "The PrepSpaces Software Engineer AI Mock Interview track spans DSA fundamentals, system design trade-offs, backend/API reasoning, concurrency, testing reliability, and behavioral leadership—evaluated deterministically on a 0–100 (0–4 per-question) rubric.",
    whyImportant:
      "Hiring committees reject technically capable developers every week not only for wrong syntax, but for skipping edge cases, quoting unverified complexities, writing fragile code without clarifying constraints, or giving vague team-wide behavioral stories.",
    targetAudience:
      "CS Graduates, Junior to Senior Software Engineers (SDE-1 / SDE-2 / SDE-3), and Full-Stack Builders preparing for modern product engineering interviews.",
    keyTakeaways: [
      "Clarify constraints, input sizes (N <= 10^5?), mutability, and error behavior BEFORE proposing code or database tables.",
      "Pair verbal complexity statements (Time + Auxiliary Space) with WHY that data structure fits over alternatives.",
      "Frame behavioral and architecture answers around your own decisions, measurable outcomes, and explicit trade-offs.",
      "PrepSpaces scores responses across Technical Accuracy (30%), Problem-Solving (25%), Depth (20%), Practicality (15%), and Clarity (10%).",
    ],
    practiceTip:
      "Start with Entry/Intermediate if refreshing fundamentals, or select System Design & DSA tracks below. Question 1 is free before login in voice or text mode.",
    prepLevels: [
      { level: "Beginner", focus: "Core arrays, strings, HashMaps, OOP encapsulation, Big-O basics, and crisp project summaries.", outcome: "Eliminate syntax hesitation and answer Q1–Q3 clearly under 60-second timers." },
      { level: "Fresher / Student", focus: "Two-pointers, recursion/BFS/DFS, SQL joins & ACID, OS threads vs processes, and structured STAR answers.", outcome: "Demonstrate reliable CS fundamentals and project ownership." },
      { level: "Intermediate", focus: "Clean API contracts, caching, indexing trade-offs, unit/integration testing, and multi-module bug isolation.", outcome: "Pass mid-level SDE-1/SDE-2 technical and architecture rounds." },
      { level: "Experienced", focus: "Distributed consistency, queues/idempotency, observability, p99 latency debugging, and cross-team trade-offs.", outcome: "Articulate production trade-offs concisely under Senior/SDE-2+ probing." },
      { level: "Advanced", focus: "Large-scale partitioning, organizational technical debt strategy, reliability SLOs, and failure postmortems.", outcome: "Deliver Staff-ready systems clarity with zero hand-waving." },
    ],
    roundsBreakdown: [
      { stage: "1. Screening & Project Walkthrough", roundId: "screening", focus: "60-second background alignment, capstone/production ownership, and core stack fluency.", targetSignal: "Verify genuine hands-on ownership and concise technical communication." },
      { stage: "2. Coding & Algorithmic Reasoning", roundId: "coding", focus: "Clarifying constraints, data structure selection, Time/Space Big-O optimization, and edge cases.", targetSignal: "Assess structured problem decomposition rather than memorized LeetCode lines." },
      { stage: "3. Core Systems & Debugging", roundId: "technical", focus: "Memory/concurrency bugs, SQL indexing, HTTP failure handling, and automated test strategy.", targetSignal: "Confirm candidate can maintain and debug real production software safely." },
      { stage: "4. Architecture & System Design", roundId: "system-design", focus: "Traffic estimation, database choice, caching/rate-limiting, async workers, and bottlenecks.", targetSignal: "Test ability to justify trade-offs across latency, consistency, and cost." },
      { stage: "5. Behavioral & Ownership (STAR)", roundId: "behavioral", focus: "Handling production incidents, conflicting requirements, code review disagreements, and deadlines.", targetSignal: "Evaluate maturity, accountability, and collaborative engineering judgment." },
    ],
    questions: [
      {
        difficulty: "Easy",
        question: "Before writing code in a coding round, what 4 clarifying questions should you ask when given an array or string problem?",
        answer:
          "Ask (1) **Input size and bounds** (`N <= 10^3` vs `10^6`, sorted vs unsorted, positive/negative/overflow range), (2) **Duplicates & character set** (ASCII vs Unicode, case sensitivity, empty/null inputs), (3) **Mutability & memory rules** (allowed to modify input array in-place or require `O(1)` extra space?), and (4) **Expected return & tie-breaking contract** (return indices vs values, arbitrary valid pair vs lexicographically smallest, exception vs empty list on invalid input).",
        explanation: "Candidates who jump straight into coding often solve the wrong constraints cleanly.",
        whatEvaluatorsTest: "Habit of validating specification boundaries like a real production engineer.",
        strongDemonstrates: "Rapid 20-second constraint alignment that immediately narrows valid algorithm choices.",
        commonMistakes: ["Assuming input is sorted or unique without asking.", "Forgetting empty array or single-element edge behavior."],
        practicalExample: "Knowing `N <= 10^5` immediately rules out `O(N^2)` nested loops and points toward `O(N)` HashMap or `O(N log N)` sorting.",
        answerComparison: {
          weak: "I would just loop over the array with two for loops or maybe use a HashMap to make it faster.",
          strong: "First I'll confirm input size N, whether negative numbers or duplicates can appear, and if in-place mutation is allowed. For N up to 10^5 with duplicates, a single-pass HashMap gives O(N) time and O(N) space without mutating input.",
          whyStrongWins: "Demonstrates systematic constraint discovery and immediately justifies complexity choice.",
        },
        followUps: ["How does knowing an array is already sorted change your approach from `O(N)` space HashMap to `O(1)` space?", "What happens to integer sums if array elements reach `10^9` in Java or C++?"],
      },
      {
        difficulty: "Easy",
        question: "Explain Hash Table lookup complexity: why is it average O(1) yet worst-case O(N), and how do runtimes prevent degradation?",
        answer:
          "A hash table maps keys through a hash function into array buckets (`index = hash(key) % capacity`), giving **O(1) expected time** when keys distribute uniformly with a bounded **load factor** (typically `<= 0.75` before resizing/rehashing 2x). Worst-case **O(N)** occurs when poor hash functions or adversarial inputs collide into the same bucket. Production runtimes mitigate this using randomized hash seeds (preventing HashDoS in Python/Rust) and switching long collision chains into balanced trees (Java `HashMap` converts buckets >= 8 nodes into Red-Black trees for **O(log N)** worst case when capacity >= 64).",
        explanation: "Understanding collision resolution separates candidates who use dictionaries blindly from engineers who grasp memory/latency tails.",
        whatEvaluatorsTest: "Internal mechanics of hashing, load factor resizing, and amortized analysis.",
        strongDemonstrates: "Clear explanation of bucket collisions, load factor rehashing, and Java treeification / randomized seeds.",
        commonMistakes: ["Claiming HashMap is strictly O(1) in all scenarios.", "Confusing hash collisions with equal keys (`hashCode` vs `equals` contract)."],
        practicalExample: "In Java, overriding `equals()` without overriding `hashCode()` silently breaks `HashMap` lookups and causes duplicate entries in `HashSet`.",
        followUps: ["Why can iterating a large sparse hash table still be slow even with O(1) point lookups?", "Why must map keys generally be immutable?"],
      },
      {
        difficulty: "Easy",
        question: "Contrast Unit Tests, Integration Tests, and End-to-End (E2E) Tests in a healthy engineering CI pipeline.",
        answer:
          "**Unit tests** isolate pure functions or single classes with mocked/in-memory dependencies—running in milliseconds to validate business logic and boundary cases. **Integration tests** verify real boundaries between components (e.g., repository SQL queries against containerized PostgreSQL, HTTP serialization, or Redis caching). **End-to-End tests** exercise critical user workflows through the full stack (browser + API + DB). Healthy teams follow a balanced **Test Trophy / Pyramid**: dense fast unit + targeted DB/API integration tests on every PR, plus a small deterministic E2E suite for revenue/auth paths.",
        explanation: "Writing brittle E2E tests for every validation rule creates slow, flaky CI pipelines.",
        whatEvaluatorsTest: "Practical testing judgment: speed vs confidence trade-offs.",
        strongDemonstrates: "Clear boundary separation and awareness of Testcontainers / real DB semantics over heavy mocking.",
        commonMistakes: ["Mocking the database in unit tests and assuming SQL queries are bug-free.", "Putting 80% of coverage in slow headless UI tests."],
        practicalExample: "Testing a Stripe webhook handler with mocked HTTP signatures in unit tests + real Postgres idempotency constraint in integration tests.",
        followUps: ["What breaks when you over-mock internal helpers inside unit tests?", "How do you prevent flaky async waits in E2E tests?"],
      },
      {
        difficulty: "Medium",
        question: "Given an array of integers and target K, how do you solve Subarray Sum Equals K (including negative numbers)?",
        answer:
          "Because **negative numbers** break sliding-window monotonicity (shrinking the window doesn't guarantee a smaller sum!), use **Prefix Sum + HashMap (`countByPrefixSum`)**. Maintain running sum `curr` and track how many earlier indices had `prefix == curr - K` (seeded with `{0: 1}` for subarrays starting at index 0). Each step takes O(1) lookup, yielding **O(N) time and O(N) space**.",
        explanation: "Tests whether candidates spot the trap where positive-only Sliding Window fails on negative inputs.",
        whatEvaluatorsTest: "Recognizing invariants (monotonicity vs prefix difference).",
        strongDemonstrates: "Immediately disqualifying sliding window due to negatives and initializing `{0: 1}` cleanly.",
        commonMistakes: ["Using two-pointer sliding window on arrays containing negative numbers.", "Forgetting `map.put(0, 1)` before the loop."],
        codeExample: {
          language: "python",
          title: "O(N) Subarray Sum Equals K (Handles Negatives)",
          code: `def subarray_sum(nums, k):
    counts = {0: 1}
    prefix = 0
    res = 0
    for x in nums:
        prefix += x
        res += counts.get(prefix - k, 0)
        counts[prefix] = counts.get(prefix, 0) + 1
    return res`,
        },
        followUps: ["When DOES two-pointer sliding window work instead in O(1) space?", "How would you modify this if asked for the length of the longest subarray summing to K?"],
      },
      {
        difficulty: "Medium",
        question: "Compare BFS vs DFS on graphs and trees: when does one clearly beat the other?",
        answer:
          "**BFS** explores level by level using a queue, making it optimal for **unweighted shortest path**, nearest neighbor distance, and level-order traversal—at the cost of **O(width)** memory (heavy on wide graphs). **DFS** dives recursively/stack-wise, requiring only **O(depth)** memory, making it ideal for **cycle detection**, **topological sort**, **backtracking**, and exploring connected components cleanly unless deep recursion threatens stack overflow.",
        explanation: "Evaluates space-memory trade-offs alongside correctness in graph problems.",
        whatEvaluatorsTest: "Choosing traversal by shortest-path vs state-space constraints and avoiding recursion stack overflow.",
        strongDemonstrates: "Highlighting queue marking at enqueue time in BFS and recursion depth limits in DFS.",
        commonMistakes: ["Using DFS to find unweighted shortest paths (visits exponential paths).", "Marking nodes visited on BFS pop instead of push, exploding queue size."],
        practicalExample: "Finding minimum hops between user connections uses BFS; checking dependency cycles across 50k build packages uses iterative/topological DFS.",
        followUps: ["How does Dijkstra extend BFS when edges carry non-negative weights?", "What happens to Dijkstra if negative edge weights exist?"],
      },
      {
        difficulty: "Medium",
        question: "What causes N+1 database queries in backend applications, and how do you diagnose and fix them?",
        answer:
          "An **N+1 problem** executes 1 query to fetch `N` parent rows (e.g., `SELECT * FROM orders LIMIT 50`) followed by `N` separate lazy queries inside a loop (`SELECT * FROM users WHERE id = ?` for each order). It hides locally with 5 test rows, then melts production under load via network round-trip latency. Diagnose via query logging/ORM stats or APM spans, and fix using **SQL `JOIN` fetching**, **`WHERE id IN (...)` batch loading**, or **DataLoader per-request batching**.",
        explanation: "One of the most frequent real-world latency bugs introduced by ORMs.",
        whatEvaluatorsTest: "Connecting application loop behavior with database round-trip overhead.",
        strongDemonstrates: "Understanding why ORMs trigger lazy queries during JSON serialization and contrasting JOIN pagination hazards vs `WHERE IN` batching.",
        commonMistakes: ["Putting `JOIN FETCH` with `LIMIT/OFFSET` across a 1-to-many collection without realizing pagination row counts break."],
        practicalExample: "Replacing 51 sequential Hibernate/Prisma queries on a dashboard endpoint with 2 queries (`orders` + `WHERE user_id IN (...)`) cuts p95 latency from ~180ms to ~12ms.",
        followUps: ["Why can eager `LEFT JOIN` on a 1-to-many relationship break SQL `LIMIT 20` pagination?", "How do you guard against N+1 regressions in CI?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Processes vs Threads vs User-Space Coroutines (Async/Goroutines) for concurrency.",
        answer:
          "**Processes** own isolated virtual address spaces and OS resources—fault-isolated and secure, but expensive to spawn and share data via IPC. **OS Threads** share heap memory inside a process with per-thread stacks (~1 MB) and preemptive kernel scheduling, keeping context switches faster while introducing shared-memory **race conditions/deadlocks**. **User-space coroutines / event-loop tasks** (`asyncio`, Go goroutines, JS `async/await`) multiplex thousands of I/O-bound tasks onto few OS threads with tiny ~KB frames—maximizing concurrency without parallel CPU speedup unless scheduled across worker threads/processes.",
        explanation: "Tests systems intuition crucial for choosing worker pools vs async architectures.",
        whatEvaluatorsTest: "Memory isolation vs context-switch cost vs CPU-bound vs I/O-bound concurrency.",
        strongDemonstrates: "Distinguishing concurrency (interleaving I/O) from parallelism (multi-core CPU execution) and naming GIL/worker-pool trade-offs.",
        commonMistakes: ["Using `async/await` for heavy image/ML CPU work on one event loop, stalling all network requests."],
        practicalExample: "Python FastAPI runs high-concurrency HTTP/DB awaits on an asyncio loop while offloading CPU heavy work to a ProcessPool or C extension.",
        followUps: ["What 4 Coffman conditions must hold simultaneously for a deadlock?", "Why doesn't adding more threads help once all CPU cores are saturated with compute?"],
      },
      {
        difficulty: "Medium",
        question: "How do you design an API endpoint to be safely idempotent for retries (e.g., payments or order creation)?",
        answer:
          "Clients generate a unique **`Idempotency-Key` UUID** per logical intent and send it in request headers. On the server, wrap lookup + operation + key record inside an **atomic database transaction** (or `UNIQUE(user_id, idempotency_key)` constraint): first request processes the charge and persists `{key, payload_hash, status, response_body}`; duplicate retries return the stored response without re-executing side effects. Reject conflicting payloads sharing an existing key (`422/409`) and handle in-flight concurrent duplicates with a row lock or `409 Conflict` retry.",
        explanation: "Network timeouts mean the client never knows whether the server succeeded—blind retries double-charge without idempotency.",
        whatEvaluatorsTest: "Atomic race-condition safety on concurrent duplicate requests.",
        strongDemonstrates: "Using DB unique constraints rather than check-then-act Redis reads alone, plus checking payload digest mismatches.",
        commonMistakes: ["Doing a `GET` check then `INSERT` without unique constraint or lock, allowing two parallel taps to both charge."],
        practicalExample: "A mobile user on flaky 3G retries `POST /payments` twice; the second request matches the unique key and returns HTTP `200` with the original transaction ID.",
        followUps: ["What HTTP status code should return if two requests with the SAME idempotency key arrive with DIFFERENT amounts?", "How long should idempotency records be retained?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Cache-Aside vs Write-Through caching, and explain how to prevent cache stampedes (thundering herds).",
        answer:
          "**Cache-Aside** loads Redis lazily on read miss (`check cache -> miss -> read DB -> set TTL -> return`) and invalidates/updates on DB writes—storing only hot data and surviving cache outages gracefully, though risking brief stale reads. **Write-Through** updates cache and DB synchronously together—keeping cache warm and fresher while adding write latency and storing cold keys. Prevent **cache stampedes** when a hot key expires simultaneously via **jittered TTLs**, **single-flight request coalescing** (one caller rebuilds while concurrent waiters share its promise), or **stale-while-revalidate**.",
        explanation: "Caching questions reveal whether engineers consider eviction, invalidation failure, and cold starts.",
        whatEvaluatorsTest: "Correctness under concurrent misses and failure behavior.",
        strongDemonstrates: "Naming concrete stampede mitigation (single-flight + TTL jitter) and read-vs-write latency trade-offs.",
        answerComparison: {
          weak: "Put data in Redis for 5 minutes so the database stays fast.",
          strong: "I use Cache-Aside for read-heavy hot keys: check Redis, fall back to DB on miss, and populate with base TTL + random jitter so keys don't expire together. On hot-key expiration, single-flight coalescing ensures only one DB query runs while others wait.",
          whyStrongWins: "Addresses thundering herd concurrency and TTL clustering rather than treating Redis as magic.",
        },
        commonMistakes: ["Updating cache before DB commits, caching rolled-back or stale order under concurrency."],
        followUps: ["Why can cache deletion (`DEL key`) be safer than cache update on concurrent writes?", "What happens if an attacker queries random nonexistent IDs repeatedly (cache penetration)?"],
      },
      {
        difficulty: "Medium",
        question: "Explain how a B+Tree SQL index speeds up queries—and why an index can actually HURT write throughput or still miss a query.",
        answer:
          "A **B+Tree index** stores sorted key pointers across balanced tree nodes (typically 3–4 disk hops for millions of rows), turning `O(N)` full-table scans into **`O(log N)` lookups and fast leaf range scans**. However, every `INSERT/UPDATE/DELETE` must rebalance and update each secondary index (write amplification + extra WAL/page splits). Indexes also fail queries when **filtering skips the leading leftmost column** of a composite index `(a, b)`, wraps indexed columns in **functions** (`WHERE LOWER(email) = ...`), uses **leading wildcards** (`LIKE '%foo'`), or has ultra-low cardinality (`is_active`).",
        explanation: "Distinguishes knowing `CREATE INDEX` syntax from tuning real production queries.",
        whatEvaluatorsTest: "Leftmost-prefix rule, sargability, and read-vs-write cost.",
        strongDemonstrates: "Explaining composite column order `(tenant_id, created_at DESC)` and `EXPLAIN ANALYZE` verification.",
        commonMistakes: ["Adding standalone indexes to every single column blindly.", "Putting `created_at` before high-selectivity `user_id` on equality+range queries."],
        practicalExample: "Replacing `WHERE YEAR(created_at) = 2026` with `WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'` restores B+Tree index range scans cleanly.",
        followUps: ["What is a **covering index** (`Index-Only Scan`)?", "Contrast clustered vs secondary (non-clustered) indexes cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Compare Offset-Based (`OFFSET/LIMIT`) vs Cursor/Keyset Pagination in production APIs.",
        answer:
          "**Offset pagination** (`OFFSET 10000 LIMIT 20`) forces the database to count and discard `10,000` rows per request (`O(offset)` degradation) and causes **duplicate or skipped rows** if new items are inserted while scrolling. **Cursor/Keyset pagination** uses an indexed tie-breaker cursor (`WHERE (created_at, id) < (:cursorTs, :cursorId) ORDER BY created_at DESC, id DESC LIMIT 20`), staying **O(log N)** regardless of depth and stable under concurrent inserts—at the trade-off of not jumping directly to arbitrary `'Page 47'`.",
        explanation: "Shows real-world backend API & database scaling maturity.",
        whatEvaluatorsTest: "Recognizing both SQL performance decay AND live-feed skew bugs.",
        strongDemonstrates: "Including a unique tie-breaker (`id`) alongside timestamp in the keyset predicate.",
        commonMistakes: ["Paginating solely by `created_at` without `id` tie-breaker, dropping rows sharing identical timestamps."],
        practicalExample: "Infinite feeds, audit logs, and chat histories use opaque base64 keyset cursors `(ts, id)` cleanly.",
        followUps: ["How would you handle users needing exact total page counts cleanly without expensive `COUNT(*)` on 50M rows?", "What composite index backs `(created_at DESC, id DESC)`?"],
      },
      {
        difficulty: "Hard",
        question: "Walk through designing a **Distributed Rate Limiter** (e.g., 100 requests/min per user or API key).",
        answer:
          "Place rate limiting at the API Gateway backed by in-memory atomic **Redis Lua scripts** (preventing check-then-increment race conditions across stateless app nodes). Pick **Token Bucket** (allows controlled short bursts up to bucket capacity while enforcing steady refill rate) or **Sliding Window Counter** (avoids the 2x boundary spike of naive Fixed Windows with minimal memory). Always set **TTL expiration** per key, return standard `429 Too Many Requests` + `Retry-After` / `X-RateLimit-Remaining`, and explicitly decide **fail-open vs fail-closed** if Redis becomes briefly unreachable.",
        explanation: "Classic Software Engineer mid-level system design prompt testing concurrency, algorithm choice, and failure modes.",
        whatEvaluatorsTest: "Atomicity (Lua), boundary spike awareness, and degraded-mode policy.",
        strongDemonstrates: "Explaining why Fixed Window allows 2x burst at minute boundaries and how atomic Lua avoids TOCTOU races.",
        commonMistakes: ["Doing separate Redis `GET` then `INCR` from Node/Java (race condition allows extra requests).", "Forgetting what happens if Redis goes down."],
        practicalExample: "Login/OTP endpoints fail-closed or use local in-memory fallback on Redis outage; read-heavy catalog APIs fail-open cleanly.",
        followUps: ["Why does Sliding Window Log consume far more Redis memory than Token Bucket or Sliding Window Counter?", "How do you prevent a single celebrity tenant from saturating Redis cluster shards (hot key sharding/local batching)?"],
      },
      {
        difficulty: "Hard",
        question: "Your service latency p99 jumps 10x after a release while CPU stays low (25%). How do you systematically isolate the root cause?",
        answer:
          "Low CPU + high latency almost always signals **I/O blocking, pool exhaustion, lock contention, or downstream slowdowns**. Step 1: Check **Golden Signals & Trace waterfall** (which span inflated—DB lock wait, external HTTP call, Redis queue, GC pause?). Step 2: Inspect **connection pool / thread pool saturation** (`HikariCP/pgbouncer` wait queues, event loop lag). Step 3: Check **DB `pg_stat_activity` / slow queries / missing index** introduced by new ORM query or schema migration. Step 4: Correlate timestamps with recent deployment diffs/feature flags and verify rollback or circuit breaker mitigation.",
        explanation: "Debugging methodology separates experienced builders from passive framework users.",
        whatEvaluatorsTest: "Hypothesis-driven elimination instead of random restarts.",
        strongDemonstrates: "Connecting low CPU + high latency directly to waiting/blocking rather than compute saturation.",
        commonMistakes: ["Auto-scaling more app containers when a shared Postgres lock or connection pool limit is the bottleneck—making the DB outage worse!"],
        practicalExample: "Tracing showed 950ms spent waiting for an HTTP connection pool (`maxSockets=10`) calling an un-timed downstream webhook without circuit breaking.",
        followUps: ["Why can adding retries WITHOUT exponential backoff + jitter trigger a self-inflicted cascading failure?", "Distinguish **timeout**, **circuit breaker**, and **bulkhead** patterns cleanly."],
      },
      {
        difficulty: "Hard",
        question: "How does a **URL Shortener (`bit.ly`-style)** work end-to-end at 100M daily redirects?",
        answer:
          "Recognize extreme read-heavy ratio (~100:1 reads vs writes). **Writes (`POST /shorten`):** generate collision-free 7-char **Base62** short codes (`62^7 ≈ 3.5 trillion`) via pre-allocated **counter ranges** (e.g., Zookeeper/DB segment allocator handing 10k-ID blocks per app worker to avoid collisions and retry checks) or hashed key + unique fallback; store `{short_code PK, long_url, user_id, expires_at}`. **Reads (`GET /:code`):** check CDN/Redis **Cache-Aside** first (~80–90% hit rate for hot URLs), hit sharded DB on miss, and return `HTTP 302` (if tracking click analytics asynchronously via Kafka!) or `301` (for pure edge caching). Use Bloom filter if needed to block nonexistent-code DB floods.",
        explanation: "Tests estimation, ID generation without hotlocks, caching, and HTTP semantics.",
        whatEvaluatorsTest: "Choosing counter-ranges vs random retries and `301` vs `302` HTTP cache impact.",
        strongDemonstrates: "Linking HTTP 301 browser caching directly to broken click-analytics vs 302 server logging.",
        commonMistakes: ["Using HTTP 301 Permanent Redirect and then wondering why backend analytics don't log repeat clicks.", "Using auto-increment single DB ID directly sequentially (predictable scraping + single-writer bottleneck)."],
        followUps: ["How would you prevent two users or one user from overloading Redis on one viral link?", "How do you partition the database cleanly by `short_code`?"],
      },
      {
        difficulty: "Hard",
        question: "Compare **Optimistic Locking** (`version` column) vs **Pessimistic Locking** (`SELECT ... FOR UPDATE`) for concurrent inventory/seat booking.",
        answer:
          "**Pessimistic locking** (`SELECT ... FOR UPDATE`) acquires a DB row lock while reading, blocking concurrent transactions until commit/rollback—ideal under **high contention** (last 5 concert tickets) where retries would thrash, at the cost of holding DB locks longer and risking deadlocks if locks aren't ordered consistently. **Optimistic locking** reads `version` without locking, then executes `UPDATE ... SET qty = qty - 1, version = version + 1 WHERE id = ? AND version = ?` and checks `rows_affected == 1`—maximizing throughput under **low/medium contention** (`profile edits`), while failing cleanly under conflict for caller retry.",
        explanation: "Tests concrete SQL transaction isolation and contention trade-offs.",
        whatEvaluatorsTest: "Choosing locking strategy by conflict probability and deadlock prevention.",
        strongDemonstrates: "Checking affected row counts atomically in optimistic updates and locking keys in sorted order for pessimistic transfers.",
        practicalExample: "Checking `UPDATE seats SET booked=true WHERE id=? AND booked=false` handles single-row claims cleanly without explicit multi-step locks.",
        followUps: ["What isolation anomaly still occurs under SQL `READ COMMITTED` without `FOR UPDATE` (`Lost Update`)?", "How do you avoid deadlocks when locking two rows (`from_account`, `to_account`)?"],
      },
      {
        difficulty: "Hard",
        question: "How do you build **Zero-Downtime Database Schema Migrations** (e.g., renaming or dropping a column in live production)?",
        answer:
          "Never run a breaking rename/drop in one deploy because old and new app instances run concurrently during rolling deploys! Follow **Expand -> Migrate -> Contract**: (1) **Expand**: add `new_col` nullable alongside `old_col`, deploy dual-write app code writing both and reading `COALESCE(new_col, old_col)`. (2) **Backfill** historical rows in throttled batches (avoiding table locks and replication lag). (3) **Switch reads** fully to `new_col`, drop dual-writes, wait across rollback window, and (4) **Contract**: drop `old_col`. Always build PostgreSQL indexes **`CREATE INDEX CONCURRENTLY`** to avoid blocking writes.",
        explanation: "Separates textbook engineers from candidates who have shipped live production changes safely.",
        whatEvaluatorsTest: "Understanding rolling-deployment version skew and DDL locks.",
        strongDemonstrates: "Stepwise backward-compatible deploys and non-blocking `CONCURRENTLY` index builds.",
        commonMistakes: ["Running `ALTER TABLE RENAME COLUMN` directly inside a single release pipeline."],
        practicalExample: "Renaming `full_name` to `display_name` across 20M users over 3 safe small deployments with zero 500 errors during rollout.",
        followUps: ["Why can adding a `NOT NULL` column with a volatile default or validation lock large legacy tables?", "How do you safely validate a migration before dropping the old column?"],
      },
      {
        difficulty: "Medium",
        question: "Behavioral: Tell me about a production bug or technical mistake you caused—how did you handle it and what changed afterward?",
        answer:
          "Structure with **STAR focusing on accountability and systemic fixes**: briefly describe what shipped and user impact (`Situation/Task`—e.g., an un-paginated background query or missing null guard broke checkout for 12 minutes), walk through **calm triage & mitigation first** (`Action`—rolled back feature flag/PR immediately to restore users before root-causing in staging, communicated transparently in incident channel), share measurable recovery (`Result`), and highlight **permanent systemic guardrails** added afterward (`regression test`, `canary monitor`, `CI query lint`) rather than blaming QA or declaring `'I'll be more careful next time'`.",
        explanation: "Every engineer breaks things eventually; interviewers measure ownership vs defensiveness and engineering learning.",
        whatEvaluatorsTest: "Blameless accountability, triage priority (restore service before deep debugging), and preventive engineering.",
        strongDemonstrates: "Using concrete 'I rolled back / I added X guardrail' rather than vague 'we fixed it'.",
        answerComparison: {
          weak: "Once a QA missed testing my PR cleanly so staging broke, we stayed late fixing it and nothing broke again.",
          strong: "I shipped a migration missing a composite index that spiked checkout p99 to 4s. I immediately flagged the channel, rolled back the release in 4 minutes to restore SLA, tested the CONCURRENTLY index fix on staging load, and added an automated EXPLAIN check to CI so future migrations catch full scans.",
          whyStrongWins: "Takes direct 'I' ownership, prioritizes user restoration first, and builds a durable engineering safeguard.",
        },
        commonMistakes: ["Claiming you've never shipped a bug or blamed teammates.", "Spending 2 minutes defending excuses instead of prevention."],
        followUps: ["How would you communicate that outage differently to a non-technical stakeholder?", "How do you balance shipping speed vs excessive pre-deploy bureaucracy?"],
      },
      {
        difficulty: "Hard",
        question: "Behavioral: Describe a time you disagreed strongly with a teammate or manager on technical architecture. How did you resolve it?",
        answer:
          "Keep emotion out and ground resolution in **shared goals and objective evidence** (`Situation/Task`—e.g., debating rewriting a working service in microservices vs keeping modular monolith under tight Q3 deadline). Detail how you **listened and steelmanned** their scaling concern first (`Action`), proposed **quantified trade-off criteria** (latency, ops overhead, time-to-ship, rollback safety), ran a **small time-boxed spike / load benchmark** instead of endless Slack debates, aligned on an agreed path (disagree-and-commit or modular boundary step cleanly), and delivered measurably on schedule (`Result`).",
        explanation: "Tests psychological safety, persuasion via data, and ability to execute once decisions are made.",
        whatEvaluatorsTest: "Ego management, data-driven trade-off analysis, and disagree-and-commit maturity.",
        strongDemonstrates: "Proposing concrete prototypes/metrics rather than pulling rank or sulking.",
        commonMistakes: ["Framing the story as 'I was genius, everyone else was clueless'.", "Yielding silently without voicing critical production risks."],
        followUps: ["What if the manager STILL picked the riskier option after your benchmark?", "How do you keep code reviews constructive rather than pedantic?"],
      },
      {
        difficulty: "Expert",
        question: "Given a monotonic or binary-searchable monotonic predicate (`ship within D days` / `min eating speed K`), how do you recognize and implement **Binary Search on Answer**?",
        answer:
          "Whenever a problem asks to **minimize a maximum** (or maximize a minimum) where feasibility `canFinish(mid)` is strictly monotonic (`False, False, ..., True, True`), you don't search an array—you **binary search the continuous/integer answer space `[low, high]`** cleanly (`O(log(Range) * cost(canFinish))`). Verify tight bounds (`low = max(weights)`, `high = sum(weights)`), use overflow-safe midpoint `low + (high - low) // 2`, avoid infinite loops (`while low < high: if ok(mid): high = mid else: low = mid + 1`), and confirm strict boundary validity.",
        explanation: "High-leverage pattern distinguishing intermediate from strong algorithmic candidates.",
        whatEvaluatorsTest: "Recognizing monotonicity and writing bug-free binary search boundaries.",
        strongDemonstrates: "Deriving exact search bounds `[max, sum]` and invariant-safe loop termination cleanly.",
        codeExample: {
          language: "python",
          title: "Binary Search on Answer Template (Min Capacity)",
          code: `def min_capacity(weights, days):
    def feasible(cap):
        used, cur = 1, 0
        for w in weights:
            if cur + w > cap:
                used += 1
                cur = 0
            cur += w
        return used <= days

    lo, hi = max(weights), sum(weights)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if feasible(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo`,
        },
        commonMistakes: ["Setting `lo = 0` or `max(weights) - 1`, letting single heavy items fail silently.", "Off-by-one `mid` infinite loop when shrinking `lo = mid`."],
        followUps: ["How does Binary Search on Answer differ from Greedy or DP on optimization problems?", "What happens if `feasible(mid)` is non-monotonic (peaks and valleys)?"],
      },
      {
        difficulty: "Expert",
        question: "Design an **Event-Driven Notification / Webhook Delivery Pipeline** handling millions of events with retries, ordering, and zero duplicate spam.",
        answer:
          "Decouple API writes from slow webhook HTTP delivery via **Transactional Outbox -> Kafka/Queue -> Delivery Workers -> DLQ**. First, app transactions atomically write business state + `outbox_events` row in the same ACID DB commit (eliminating dual-write inconsistency). Debezium/Outbox poller publishes events to Kafka partitioned by `tenant_id` (preserving per-tenant order). Stateless workers consume partitions, enforce per-endpoint timeouts (`3–5s`) + circuit breakers (protecting worker threads from dead customer URLs via **bulkhead queues**), send HMAC-SHA256 webhook signatures + `event_id` for consumer idempotency, retry via **exponential backoff + jitter** on `5xx/429`, and park poison events into a replayable **Dead Letter Queue (DLQ)**.",
        explanation: "Combines database atomicity, async queuing, backpressure isolation, and security in one cohesive system design.",
        whatEvaluatorsTest: "Dual-write hazard awareness, noisy-neighbor isolation, and retry storms.",
        strongDemonstrates: "Transactional Outbox + tenant-level backpressure isolation + HMAC verification.",
        commonMistakes: ["Publishing to Kafka directly after DB commit without Outbox (lost events on crash).", "Letting one hanging customer webhook freeze the shared consumer pool for all tenants."],
        practicalExample: "Stripe, GitHub, and Razorpay webhook pipelines pair per-event idempotency IDs with exponential retry backoff and endpoint auto-disable thresholds.",
        followUps: ["How do you verify webhook authenticity on the receiver side against replay attacks (`timestamp tolerance + HMAC`)?", "Why can out-of-order retries happen even with partitioned Kafka?"],
      },
    ],
    faqs: [
      {
        question: "What does a Software Engineer AI mock interview evaluate on PrepSpaces?",
        answer:
          "PrepSpaces evaluates your spoken or typed engineering answers across 5 weighted dimensions on a 0–4 per-question scale aggregated to a 0–100 score: Technical Accuracy (30%), Problem-Solving & Reasoning (25%), Completeness & Depth (20%), Practical Application (15%), and Communication Clarity (10%).",
      },
      {
        question: "Does PrepSpaces require a live IDE compiler for Software Engineer practice?",
        answer:
          "No. PrepSpaces specializes in spoken and written verbal reasoning—testing how cleanly you clarify constraints, choose data structures, explain complexity, debug systems, and defend trade-offs out loud. Note: if you want in-browser code execution tests, pair PrepSpaces conceptual drills with your preferred compiler.",
      },
      {
        question: "Can I practice Question 1 free without signing up?",
        answer:
          "Yes. Click Start Software Engineer AI Mock to answer Question 1 in Voice Mode or zero-permission Text-Only Mode before signing in. Creating a free Google account unlocks Q2–Q3+, Keep Going (5–8 questions), and the 5-section report.",
      },
      {
        question: "How should I combine this Software Engineer page with backend or company pages?",
        answer:
          "Use this Software Engineer page for end-to-end interview calibration, then drill role/stack specifics on Backend Developer (/ai-interview/backend-developer), DSA (/ai-interview/specializations/data-structures-algorithms), System Design (/ai-interview/system-design), or target companies.",
      },
      {
        question: "What is the difference between a weak and strong interview answer on PrepSpaces?",
        answer:
          "Weak answers name buzzwords ('use Redis' or 'use a HashMap') without justifying constraints, failure modes, or edge cases. Strong answers define the mechanism, quantify complexity or latency trade-offs, name a concrete edge case, and match expected focus points.",
      },
    ],
  },
};
