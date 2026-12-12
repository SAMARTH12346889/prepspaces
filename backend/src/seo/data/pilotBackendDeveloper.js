/**
 * Pilot SEO / AEO / GEO Page 2: Backend Developer Mock Interview (/ai-interview/backend-developer)
 * Covers Java, Python, Node.js, REST APIs, Databases & SQL, Auth/Security, Architecture,
 * System Design fundamentals, and Performance & Scalability with 20 deep questions.
 */

export const PILOT_BACKEND_DEVELOPER_SEO = {
  "/ai-interview/backend-developer": {
    publishedDate: "2026-12-12",
    lastUpdated: "2026-12-12",
    directAnswer:
      "A Backend Developer mock interview evaluates whether you can build reliable, secure, and scalable server systems: designing clean REST APIs and idempotent writes, tuning SQL schemas/indexes and transactions, implementing safe authentication/authorization (JWT, sessions, OAuth2), mastering runtime concurrency in Java, Python, or Node.js, and diagnosing caching, queuing, and database bottlenecks under load.",
    definition:
      "This Backend Developer AI Mock Interview track unifies server-side engineering fundamentals across Java/Spring Boot, Python/FastAPI/Django, Node.js/Express, REST contracts, relational & Redis persistence, API security, and distributed system trade-offs.",
    whyImportant:
      "Backend engineers own data integrity, security boundaries, and system uptime. Interviewers quickly spot candidates who only wire ORM controllers without understanding SQL locks, connection pools, idempotency, or runtime event-loop/thread limits.",
    targetAudience:
      "Backend Engineers, Java/Spring Boot Developers, Node.js/Python API Engineers, and CS Students preparing for server-side technical interviews.",
    keyTakeaways: [
      "Master relational internals first: ACID isolation levels, B+Tree composite indexes, N+1 query fixes, and safe migrations.",
      "Know concurrency across your stack: Node.js libuv event-loop blocking, Python GIL/asyncio vs multiprocessing, and Java thread pools/virtual threads.",
      "Design APIs defensively: idempotency keys, cursor pagination, structured 4xx/5xx contracts, rate limiting, and RBAC ownership checks.",
      "Practice speaking trade-offs clearly in Voice or Text mode with deterministic 0–100 (0–4) PrepSpaces rubric evaluation.",
    ],
    practiceTip:
      "Test core HTTP/REST & architecture depth here, then dive deeper into PrepSpaces Java (/ai-interview/programming/java), Node.js (/ai-interview/backend/nodejs), Spring Boot (/ai-interview/backend/spring-boot), and SQL/DBMS tracks.",
    prepLevels: [
      { level: "Beginner", focus: "HTTP methods/status codes, REST CRUD basics, SQL joins & keys, password hashing, and clean JSON error responses.", outcome: "Handle entry-level API and DB screening questions without guesswork." },
      { level: "Fresher / Student", focus: "MVC/layered architecture, JWT vs sessions, ACID transactions, SQL group/window queries, and N+1 basics.", outcome: "Explain how your backend project handles auth and data integrity." },
      { level: "Intermediate", focus: "Connection pooling, keyset pagination, Redis caching/stampedes, idempotent webhooks, and async workers/queues.", outcome: "Pass mid-level SDE-1/Backend Developer production design loops." },
      { level: "Experienced", focus: "Multi-service consistency (Outbox/Saga), PostgreSQL MVCC/vacuuming, OAuth2/PKCE, rate limiters, and p99 latency triage.", outcome: "Justify cross-service scaling and reliability decisions clearly." },
      { level: "Advanced", focus: "Database sharding, zero-downtime schema changes, hot-partition mitigation, and multi-region failover topologies.", outcome: "Lead Staff/Principal backend architecture reviews cleanly." },
    ],
    roundsBreakdown: [
      { stage: "1. Language & Runtime Internals", roundId: "fundamentals", focus: "Java JVM/threads, Python GIL/asyncio, or Node.js libuv event loop & memory leaks.", targetSignal: "Confirm candidate understands concurrency limits of their server runtime." },
      { stage: "2. REST API Design & Contracts", roundId: "technical", focus: "Status codes, validation, versioning, keyset pagination, and idempotency keys.", targetSignal: "Verify API usability, backward compatibility, and safe retry semantics." },
      { stage: "3. Databases, SQL & Caching", roundId: "technical", focus: "B+Tree composite indexing, isolation levels, locks/deadlocks, N+1 elimination, Redis patterns.", targetSignal: "Assess data integrity discipline and read/write performance tuning." },
      { stage: "4. Authentication & API Security", roundId: "technical", focus: "Cookies vs JWT, OAuth2/OIDC, RBAC/BOLA object-level checks, SQLi/SSRF/rate limiting.", targetSignal: "Ensure production endpoints enforce zero-trust authorization cleanly." },
      { stage: "5. Backend Architecture & Scalability", roundId: "system-design", focus: "Queues/workers, Transactional Outbox, connection pool sizing, circuit breakers, observability.", targetSignal: "Evaluate fault tolerance and bottleneck diagnosis under real traffic." },
    ],
    questions: [
      {
        difficulty: "Easy",
        question: "Compare REST HTTP methods `PUT`, `PATCH`, and `POST`—including **idempotency** and accurate status codes (`200`, `201`, `204`, `400`, `409`, `422`).",
        answer:
          "**`POST`** creates a new server-assigned resource or triggers non-idempotent processing (returns `201 Created` + `Location` header; repeating `POST` without an `Idempotency-Key` creates duplicates). **`PUT`** performs a **full replacement** of a known URI (`/users/42`) and IS idempotent (`repeating identical PUT leaves state identical`, returning `200` or `204`). **`PATCH`** applies a **partial update** (such as changing only `email`), and is idempotent when expressing absolute value sets (`{status: 'paused'}`) though not if expressing relative increments. Use `400` for malformed syntax/JSON, `422` for semantic field validation failures, and `409 Conflict` for state/uniqueness collisions.",
        explanation: "Consistent semantics prevent subtle client retry bugs and clarify contract boundaries.",
        whatEvaluatorsTest: "Precision around idempotency vs safety and real HTTP status codes.",
        strongDemonstrates: "Knowing `PUT` full-replace vs `PATCH` partial-update and distinguishing `400/422/409` cleanly.",
        commonMistakes: ["Returning `200 OK` with `{error: true}` inside JSON.", "Using `GET` for state-mutating actions like `/deleteUser`."],
        practicalExample: "Returning `409 Conflict` when registering an already-claimed email lets clients show an actionable UI prompt instead of a generic 500 error.",
        followUps: ["Which HTTP methods are guaranteed **safe** (read-only) vs **idempotent** by RFC 9110?", "When should `POST /orders` return `202 Accepted` instead of `201 Created`?"],
      },
      {
        difficulty: "Easy",
        question: "Compare **Stateful Server Sessions (`HttpOnly` Cookie)** vs **Stateless JWT Bearer Tokens** for backend web authentication.",
        answer:
          "**Server Sessions** store state in Redis/DB and send only an opaque random session ID inside a `Secure; HttpOnly; SameSite=Lax` cookie—allowing **instant server-side revocation** (`single session logout or compromised token kill`) at the cost of a fast Redis lookup per request and needing CSRF protection for cookie endpoints. **Stateless JWTs** sign claims (`sub`, `exp`, `role`) with HMAC/RSA so APIs verify identity locally via crypto—eliminating DB hits at the edge, YET **cannot be revoked individually before `exp` expires** without introducing a server deny-list! Best practice: short-lived access tokens (`5–15 min`) + revocable stateful refresh tokens stored hashed in DB/Redis.",
        explanation: "Tests security trade-offs rather than blind JWT hype.",
        whatEvaluatorsTest: "Immediate revocation gaps, XSS vs CSRF exposure, and refresh-token rotation.",
        strongDemonstrates: "Spotting why storing long-lived JWTs in `localStorage` invites XSS theft and why short access + DB-backed refresh solves revocation.",
        answerComparison: {
          weak: "JWT is modern and stateless so it's always better than old session cookies for microservices.",
          strong: "Signed stateless JWTs avoid a Redis session lookup per request, but you cannot immediately revoke a leaked JWT before expiry. For production auth I pair short 10-minute access tokens with stateful, rotated refresh tokens in HttpOnly cookies (or Redis session stores when instant logout matters).",
          whyStrongWins: "Balances performance against real security revocation and XSS/CSRF threat models.",
        },
        commonMistakes: ["Storing sensitive passwords/PII inside base64 JWT payloads (JWTs are signed, NOT encrypted!).", "Using `localStorage` tokens without evaluating XSS risk."],
        followUps: ["How does **Refresh Token Rotation + Reuse Detection** detect stolen refresh tokens?", "Why do `HS256` symmetric secrets differ from `RS256/ES256` public keys across multiple microservices?"],
      },
      {
        difficulty: "Easy",
        question: "Explain SQL **ACID** properties concretely using an API money-transfer (`Account A -> Account B`) example.",
        answer:
          "**Atomicity** ensures debiting A and crediting B succeed completely together or roll back cleanly together if step 2 crashes. **Consistency** guarantees database invariants (`CHECK (balance >= 0)`, foreign keys) hold before and after the transaction. **Isolation** prevents concurrent transfers from interleaving into Lost Updates or Dirty Reads (via row locks or MVCC snapshots). **Durability** guarantees once `COMMIT` returns `200`, Write-Ahead Log (`WAL`) fsync ensures power loss immediately afterward does NOT lose the transfer.",
        explanation: "Connects textbook acronyms directly to WAL durability and isolation guarantees.",
        whatEvaluatorsTest: "Concrete understanding beyond reciting word definitions.",
        strongDemonstrates: "Citing `WAL` for Durability and `CHECK` / foreign constraints for Consistency.",
        commonMistakes: ["Confusing ACID 'Consistency' (invariant validity) with CAP theorem 'Consistency' (linearizable reads across replicas)."],
        practicalExample: "Checking `UPDATE accounts SET balance = balance - 100 WHERE id = 1 AND balance >= 100` enforces balance invariant atomically inside the update.",
        followUps: ["Compare SQL `READ COMMITTED`, `REPEATABLE READ`, and `SERIALIZABLE` isolation.", "Why can `SELECT` then `UPDATE` under `READ COMMITTED` lose updates without `FOR UPDATE`?"],
      },
      {
        difficulty: "Medium",
        question: "Node.js Backend: How does the **libuv Event Loop** handle high concurrency on a single JS thread—and what stalls every concurrent request?",
        answer:
          "Node.js runs JS callbacks on one main thread and delegates non-blocking OS async I/O (`epoll/kqueue` sockets) and limited `libuv` threadpool tasks (`fs`, crypto, `dns.lookup`, zlib—default `UV_THREADPOOL_SIZE=4`) asynchronously via callback phases (`timers -> pending/poll I/O -> check/setImmediate`, plus high-priority **`process.nextTick` & Promise microtasks** draining between phases!). Because JS execution shares that single thread, **synchronous CPU computation** (`JSON.parse` on 20MB payloads, ReDoS regexes, `bcryptSync`, `fs.readFileSync`) or starving the microtask queue stalls EVERY connected client's requests and health checks simultaneously.",
        explanation: "Essential Node.js interview question checking production event-loop lag understanding.",
        whatEvaluatorsTest: "Main-thread blocking vs libuv pool saturation.",
        strongDemonstrates: "Naming `UV_THREADPOOL_SIZE=4`, `nextTick` starvation, and offloading heavy CPU to `worker_threads` or separate services.",
        codeExample: {
          language: "javascript",
          title: "Avoid Event-Loop Blocking: Async Pool vs Sync Crypto",
          code: `// BAD: Blocks main Node.js thread for ~100ms per login (kills p99 latency)
// const hash = bcrypt.hashSync(password, 12);

// GOOD: Offloads hashing cleanly to libuv worker threadpool
import bcrypt from "bcrypt";
export async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}`,
        },
        commonMistakes: ["Assuming `async` keyword runs synchronous loops in parallel.", "Forgotten `dns.lookup()` saturating the 4-thread libuv pool under heavy outbound calls."],
        followUps: ["Why can `process.nextTick` recursion starve I/O `poll` indefinitely?", "Contrast `node --cluster` multi-process scaling vs `worker_threads`."],
      },
      {
        difficulty: "Medium",
        question: "Java / Spring Boot Backend: Explain `@Transactional` proxy pitfalls (`self-invocation`, checked exceptions) and Spring IoC Bean scopes.",
        answer:
          "Spring `@Transactional` wraps beans in a runtime **AOP Proxy** that opens/commits transactions when an external caller enters a public method. Three classic bugs break it silently: (1) **Self-invocation**: `this.saveInternal()` bypasses the outer proxy, running with zero transaction; (2) **Checked exceptions**: by default Spring rolls back ONLY on `RuntimeException`/`Error`, committing partial writes on checked `IOException` unless `rollbackFor = Exception.class` is specified; (3) **Swallowing exceptions** inside a `catch` block prevents rollback signaling. Meanwhile, default `@Service`/`@Repository` beans are **Singletons** (one shared instance per container—must NEVER hold mutable per-request state!).",
        explanation: "Every Java backend engineer encounters `@Transactional` surprise commits eventually.",
        whatEvaluatorsTest: "Understanding dynamic proxies and thread-safety of singleton beans.",
        strongDemonstrates: "Explaining proxy interception and why keeping DB transactions narrow (`never hold DB connections during external HTTP calls!`) saves pool exhaustion.",
        commonMistakes: ["Calling a slow 3-second Stripe/OpenAI HTTP call inside `@Transactional`, exhausting HikariCP's DB connection pool under modest traffic."],
        codeExample: {
          language: "java",
          title: "Avoid Holding @Transactional Across External HTTP Calls",
          code: `@Service
public class OrderFacade {
    // Run external HTTP call OUTSIDE DB transaction
    public Receipt checkout(OrderReq req) {
        PaymentRes paid = paymentClient.charge(req); // Network call (no DB conn held!)
        return orderTxService.persistPaidOrder(req, paid); // Fast @Transactional write
    }
}`,
        },
        followUps: ["How does `Propagation.REQUIRES_NEW` risk deadlocking a small HikariCP connection pool against itself?", "Why use constructor injection over field `@Autowired`?"],
      },
      {
        difficulty: "Medium",
        question: "Python Backend (FastAPI / Django): Explain the **GIL**, and choose accurately between `asyncio`, `threading`, and `multiprocessing`.",
        answer:
          "CPython's **Global Interpreter Lock (GIL)** allows only one thread to execute Python bytecode at a time per process (`blocking pure-Python multi-core CPU parallelism on threads`), while cleanly **releasing the GIL** around OS I/O and C extensions (`NumPy`, `cryptography`, `zlib`). Therefore: use **`asyncio`** (FastAPI/uvicorn) for thousands of concurrent I/O-bound HTTP/DB awaits on one lean loop; use **`threading`** only for blocking sync I/O drivers; and use **`multiprocessing` / multi-worker Gunicorn/Celery processes** to parallelize CPU-heavy Python computation across cores. Watch out in `asyncio`: calling a synchronous `requests.get()` or Django sync ORM call inside `async def` blocks the entire event loop!",
        explanation: "Mixing sync blocking libraries inside FastAPI `async def` routes is the #1 Python backend latency bug.",
        whatEvaluatorsTest: "Matching workload profile (I/O vs CPU) to concurrency primitive cleanly.",
        strongDemonstrates: "Knowing FastAPI runs sync `def` endpoints in a threadpool automatically while `async def` expects truly non-blocking `httpx`/`asyncpg`.",
        commonMistakes: ["Calling blocking `requests.get()` inside FastAPI `async def` routes."],
        practicalExample: "Swapping sync `requests` for shared `httpx.AsyncClient` and `asyncpg` increased FastAPI throughput cleanly on I/O-bound webhook aggregators.",
        followUps: ["Why should FastAPI share one `httpx.AsyncClient` lifespan pool instead of creating a new client per request?", "How do Django `select_related` and `prefetch_related` prevent N+1 queries?"],
      },
      {
        difficulty: "Medium",
        question: "Database & SQL: Given `Orders(id, user_id, status, total_cents, created_at)`, design the optimal **composite index** for `WHERE user_id = ? AND status = 'PAID' ORDER BY created_at DESC LIMIT 20`.",
        answer:
          "Place **equality predicates first** (`user_id`, `status`) and **sort/range columns last** (`created_at DESC`): **`CREATE INDEX idx_orders_user_status_created ON orders (user_id, status, created_at DESC)`**. Because `user_id` and `status` fix exact values, all matching rows sit contiguously in leaf order already sorted by `created_at DESC`—letting Postgres/MySQL read just the first **20 index entries** (`Backward/Forward index scan + zero sort step!`). Putting `created_at` first would force scanning huge date windows across unrelated users.",
        explanation: "Tests the **Equality -> Sort -> Range** (ESR) composite indexing principle.",
        whatEvaluatorsTest: "Column ordering rationale rather than guessing column subsets.",
        strongDemonstrates: "Explaining why equality filters narrow the B+Tree subtree before ordering `created_at DESC`.",
        codeExample: {
          language: "sql",
          title: "Equality-First + Sort-Last Composite Index",
          code: `CREATE INDEX CONCURRENTLY idx_orders_user_status_created
ON orders (user_id, status, created_at DESC);`,
        },
        commonMistakes: ["Creating 3 single-column indexes `(user_id)`, `(status)`, `(created_at)` expecting the DB to magically beat a single composite index.", "Putting `created_at` before `status` or `user_id`."],
        followUps: ["When can adding `(total_cents)` via `INCLUDE (total_cents)` turn this into an **Index-Only Scan**?", "Why did adding `CONCURRENTLY` matter for production Postgres?"],
      },
      {
        difficulty: "Medium",
        question: "Authentication & Authorization: Explain **BOLA / IDOR** (`Broken Object Level Authorization`) and how you prevent it cleanly across backend endpoints.",
        answer:
          "**BOLA / IDOR** (ranked #1 on the OWASP API Security Top 10) happens when a backend authenticates *who* you are (`valid JWT`), trusts a URL/body resource ID (`GET /api/invoices/9912`), and returns or mutates another user's record because it forgot to verify **resource ownership**. Never rely on hiding UUIDs or frontend UI checks! Enforce authorization **on the server query itself** by deriving `actorId` strictly from the verified auth context (`req.user.id`) and scoping every lookup/mutation (`WHERE id = :invoiceId AND owner_id = :actorId` or central RBAC/ABAC policy middleware).",
        explanation: "Authentication (`401`) without object-level authorization (`403/404`) is the easiest high-severity vulnerability in backend codebases.",
        whatEvaluatorsTest: "Zero-trust server validation mindset.",
        strongDemonstrates: "Scoping DB `WHERE` clauses with authenticated `owner_id` and never trusting client-supplied `userId` fields in JSON bodies.",
        commonMistakes: ["Reading `req.body.userId` from request payload instead of JWT `sub`.", "Checking permissions on `GET /resource` while forgetting `PATCH` or `DELETE` routes."],
        practicalExample: "Returning `404` or `403` when `WHERE id = ? AND org_id = ?` yields zero rows prevents cross-tenant invoice scraping.",
        followUps: ["How does **Mass Assignment** happen in ORMs (`req.body` spread into `.create()`) and how do Zod/DTO allowlists stop it?", "Explain OAuth2 **Authorization Code + PKCE** flow briefly."],
      },
      {
        difficulty: "Medium",
        question: "How do you safely handle passwords, secrets, and SQL queries across a production backend API?",
        answer:
          "(1) **Passwords**: hash with memory-hard adaptive algorithms (**Argon2id** preferred, or **bcrypt/scrypt** with per-user unique salt automatically embedded—NEVER raw MD5/SHA-256 which GPUs crack in billions/sec). (2) **SQL queries**: strictly use **parameterized prepared statements** (`$1, $2`), NEVER string concatenation (`\"SELECT ... \" + input`), and validate dynamic `ORDER BY` column names against a strict allowlist. (3) **Secrets**: inject API/JWT keys via runtime env/Secrets Manager (`Wrangler secrets`, AWS Secrets Manager), never committed to git or logged in error dumps.",
        explanation: "Tests foundational security hygiene expected of every backend developer.",
        whatEvaluatorsTest: "Knowing *why* slow/memory-hard password hashes beat SHA-256 and *why* `ORDER BY` needs allowlisting.",
        strongDemonstrates: "Mentioning dynamic `ORDER BY` / table-name injection (where parameters don't work!) requiring explicit allowlists.",
        commonMistakes: ["Claiming SHA-256 + salt is sufficient for user passwords.", "Interpolating `?sort=user_input` directly into SQL `ORDER BY`."],
        followUps: ["How does **HMAC timing-safe comparison** (`crypto.timingSafeEqual`) stop timing side-channel attacks on webhook tokens?", "What headers/flags protect SSRF when your backend fetches user-provided URLs?"],
      },
      {
        difficulty: "Medium",
        question: "Why should backend services configure **Database Connection Pools** (`HikariCP`, `pg.Pool`, `PgBouncer`) instead of opening 1,000 raw DB connections?",
        answer:
          "Each raw PostgreSQL connection spawns a separate OS backend process (~5–10 MB RAM + context-switching + lock contention overhead). Opening 1,000+ raw connections across autoscaled containers crashes DB memory and degrades throughput! Instead, size per-instance pools modestly (`connections ≈ (cores * 2) + spindle/SSD concurrency`, often 10–30 per DB), enforce tight **acquire timeouts** (`connectTimeout` / `statement_timeout`), and place **PgBouncer (`transaction` pooling mode)** in front of PostgreSQL when scaling serverless Workers or dozens of microservices.",
        explanation: "Crucial scalability lesson: more DB connections frequently *lowers* throughput.",
        whatEvaluatorsTest: "Understanding DB process overhead and serverless connection-explosion risk.",
        strongDemonstrates: "Citing PgBouncer transaction pooling for serverless/multi-pod fleets and explicit query timeouts.",
        commonMistakes: ["Setting `maxPoolSize: 200` on 20 autoscaled API pods (= 4,000 connections crushing a 4-vCPU RDS instance!)."],
        practicalExample: "Capping per-pod pools cleanly and enabling PgBouncer kept Postgres CPU steady under 10x burst lambda invocations.",
        followUps: ["Why can PgBouncer **transaction pooling** break session-scoped Postgres `SET` statements or unnamed prepared statements cleanly?", "What happens when a request awaits pool acquisition forever with no timeout?"],
      },
      {
        difficulty: "Medium",
        question: "Compare **Modular Monolith** vs **Microservices**—when should a backend team split a service vs keep one deployable unit?",
        answer:
          "Start with a well-structured **Modular Monolith** enforcing clean module/package boundaries and isolated tables over one ACID database—getting in-process microsecond calls, simple debugging, atomic transactions, and fast schema refactors. Extract a **Microservice** ONLY for clear triggers: independent **scaling profiles** (CPU-heavy video/ML workers vs light CRUD APIs), strict **fault/security isolation** (PCI payment vault), or large **independent team deployment velocity** where merge coordination stalls shipping. Microservices trade local simplicity for network unreliability, eventual consistency (Saga/Outbox), and distributed tracing overhead.",
        explanation: "Premature microservices are one of the costliest backend architectural mistakes.",
        whatEvaluatorsTest: "Pragmatic engineering judgment over resume-driven complexity.",
        strongDemonstrates: "Identifying specific extraction triggers (scaling asymmetry, compliance isolation) instead of dogmatically splitting by noun.",
        answerComparison: {
          weak: "Microservices are more scalable and modern, so every serious backend should separate Users, Orders, Auth, and Notifications from day one.",
          strong: "I default to a Modular Monolith with clear domain boundaries so we keep ACID joins and fast iteration. I'd extract separate services only when a workload needs independent scaling or isolation—like offloading async PDF/ML inference workers behind a queue or isolating PCI payment processing.",
          whyStrongWins: "Balances developer velocity against genuine operational complexity and isolation needs.",
        },
        commonMistakes: ["Sharing one database across 8 microservices ('distributed monolith' with worst of both worlds)."],
        followUps: ["How do you handle distributed workflows across two microservices without 2-Phase Commit (`Saga Pattern`)?", "What observability stack (`OpenTelemetry`, structured JSON logs + `traceId`) becomes mandatory once you split services?"],
      },
      {
        difficulty: "Hard",
        question: "Design **Graceful Shutdown & Zero-Downtime Deployments** for a stateful HTTP + queue worker backend.",
        answer:
          "When Kubernetes/orchestrators send `SIGTERM`, never exit `process.exit(0)` immediately or drop in-flight DB writes! (1) Mark `/ready` readiness probe failing (`503`) immediately so Load Balancers stop routing *new* traffic (allowing brief propagation sleep ~2–5s for kube-proxy/ALB drain). (2) Stop accepting new HTTP keep-alive connections (`server.close()`) and **pause queue consumers** cleanly so current jobs finish. (3) Wait up to a **grace period** (`25–30s < terminationGracePeriodSeconds`) for active requests and DB writes to complete cleanly. (4) Close DB/Redis pools cleanly before exiting `0`.",
        explanation: "Tests whether a backend developer understands deployment lifecycle bugs causing 502 spikes during deploys.",
        whatEvaluatorsTest: "Distinguishing liveness vs readiness probes and handling `SIGTERM` drain races.",
        strongDemonstrates: "Accounting for load-balancer propagation delay between `SIGTERM` and readiness removal.",
        commonMistakes: ["Ignoring `SIGTERM` completely or shutting down DB pool while in-flight HTTP handlers still run."],
        practicalExample: "Pausing BullMQ/Kafka consumer polling on `SIGTERM` prevented mid-payment job kills and duplicate retries during rolling deploys.",
        followUps: ["Contrast **`/healthz` (Liveness)** vs **`/readyz` (Readiness)**—why should `/healthz` NOT fail if Redis temporarily slows down?", "How do you keep a background job idempotent if hard `SIGKILL` still hits after 30s?"],
      },
      {
        difficulty: "Hard",
        question: "Explain **Resilience Patterns** when calling flaky downstream 3rd-party APIs: Timeouts, Retries + Jitter, Circuit Breakers, and Bulkheads.",
        answer:
          "Every outbound HTTP/RPC client MUST set explicit **connect + read timeouts** (defaulting to infinite hangs kills thread pools!). Pair retries ONLY on **transient safe/idempotent failures** (`502/503/504/429`, timeouts—never `400/401`) using **exponential backoff + full jitter** so synchronized retries don't DDoS recovering dependencies. Add a **Circuit Breaker** (`Closed -> Open -> Half-Open`) to fail fast in <1ms when downstream error rates breach threshold, and apply **Bulkheads** (separate thread/semaphore pools per integration) so slow Slack notifications never starve Stripe checkout capacity.",
        explanation: "Cascading outage prevention is a core Senior/Mid-level backend benchmark.",
        whatEvaluatorsTest: "Understanding retry storms and pool starvation.",
        strongDemonstrates: "Combining bounded retry budgets + full jitter + bulkhead isolation.",
        commonMistakes: ["Retrying `400 Bad Request` 5 times instantaneously.", "Using one unbounded shared thread pool for all downstream vendors."],
        practicalExample: "Capping payment retries to 2 attempts with jitter + returning cached fallback recommendations via circuit breaker protects checkout SLA cleanly.",
        followUps: ["Why add **random jitter** to exponential backoff (`2^n`)?", "What is a **Retry Amplification Factor** across a 3-hop microservice chain (`3x * 3x * 3x = 27x load!`)?"],
      },
      {
        difficulty: "Hard",
        question: "Compare **Consistent Hashing** vs simple `hash(key) % N` when scaling stateful backend caches or shards.",
        answer:
          "With naive `hash(key) % N`, adding or removing a single node changes `N`, invalidating nearly **100% of cached keys** simultaneously and flooding the origin database! **Consistent Hashing** places both server nodes and keys onto a hash ring (`0..2^32-1`) assigning each key clockwise to the next node. Adding/removing 1 node remaps only **`~1/N` keys** (`the affected slice`), keeping hit rates intact. Add **Virtual Nodes (vnodes)** (e.g., 100–200 points per physical server) so small cluster counts distribute load uniformly and handle heterogeneous hardware capacities.",
        explanation: "Core distributed backend architecture concept for caches, session stores, and shards.",
        whatEvaluatorsTest: "Quantifying remap blast radius (`~100%` vs `~1/N`) and explaining virtual nodes.",
        strongDemonstrates: "Addressing non-uniform ring slices when servers lack virtual nodes.",
        commonMistakes: ["Forgetting virtual nodes when N is small (causing 3x skew on one node)."],
        practicalExample: "Memcached/Redis client rings and Dynamo-style partitioners rely on consistent hashing with virtual nodes to minimize rebalance churn.",
        followUps: ["Does Consistent Hashing protect against a **hot key** (one celebrity profile getting 50% of all traffic)? How do you fix hot keys (`local L1 cache` or `key splitting`)?", "Contrast hash partitioning vs range partitioning cleanly."],
      },
      {
        difficulty: "Hard",
        question: "Compare **WebSockets**, **Server-Sent Events (SSE)**, and **Long Polling** for real-time backend updates.",
        answer:
          "**SSE** sends one-way server->client streams over standard HTTP (`text/event-stream`), supports **automatic browser reconnect + `Last-Event-ID` resume**, traverses corporate HTTP proxies cleanly, and fits dashboards, live scores, and **LLM token streaming** ideally. **WebSockets** upgrade HTTP to full-duplex binary/text frames—essential for **bi-directional low-latency chat, multiplayer collaboration, or live audio streaming**, while requiring custom heartbeats (`ping/pong`), state routing/sticky connections or Redis Pub/Sub fanout across pods. **Long Polling** stays a pragmatic HTTP fallback for legacy proxies.",
        explanation: "Over-engineering WebSockets for one-way AI streaming or notifications adds unneeded stateful ops complexity.",
        whatEvaluatorsTest: "Matching transport complexity cleanly to traffic directionality.",
        strongDemonstrates: "Picking SSE (`Last-Event-ID`) for unidirectional streaming and explaining multi-pod Redis Pub/Sub fanout for WebSockets.",
        practicalExample: "Using SSE for live AI interview/LLM streaming tokens + standard POST/REST for actions avoids sticky WebSocket load-balancer headaches.",
        followUps: ["How do 10 horizontally scaled WebSocket backend pods broadcast a message cleanly to users connected on DIFFERENT pods (`Redis Pub/Sub / Kafka fanout`)?", "What HTTP/1.1 6-connection browser limit affects SSE tabs unless HTTP/2+ is enabled?"],
      },
      {
        difficulty: "Hard",
        question: "How do you structure **Observability (Logs, Metrics, Distributed Traces)** so on-call engineers isolate a production issue in 5 minutes?",
        answer:
          "Treat the three pillars distinctly: (1) **Metrics** (Prometheus/OpenTelemetry RED metrics: **Rate, Errors, Duration** histograms for p50/p95/p99—low cardinality labels ONLY, never `user_id`!) alert when SLO error budgets burn. (2) **Distributed Traces** propagate W3C `traceparent` IDs across gateways, queues, and DB spans to pinpoint *which downstream call or lock* caused tail latency. (3) **Structured JSON Logs** attach `trace_id`, `request_id`, route, and sanitized error codes (strictly scrubbing passwords, tokens, PII) for exact root-cause forensics.",
        explanation: "Tests operational readiness and the classic high-cardinality Prometheus metric trap.",
        whatEvaluatorsTest: "Choosing low-cardinality metrics + `traceId` log correlation + PII safety.",
        strongDemonstrates: "Explicitly avoiding unbounded labels like `userId`/`email` in time-series metrics and explaining p99 histograms vs averages.",
        commonMistakes: ["Putting `user_id` or `url_with_uuid` as Prometheus metric labels (exploding TSDB memory!).", "Measuring only mean average latency (hiding 10-second p99 timeouts cleanly)."],
        practicalExample: "An alert fires on `checkout p99 > 1.5s`; clicking an exemplar jumps straight to the trace waterfall showing a slow Redis lock span and matching structured JSON logs.",
        followUps: ["Why can averages look healthy (`avg = 45ms`) while 2% of users fail (`p99 = 8s`)?", "Compare tail-based vs head-based trace sampling."],
      },
      {
        difficulty: "Hard",
        question: "How do you prevent **SQL Injection**, **XSS API leakage**, and **SSRF** across modern JSON backends?",
        answer:
          "**SQLi**: strictly parameterized bound queries (`$1, ?`) + strict DTO/enum allowlists for `ORDER BY` or column filters. **XSS**: JSON APIs set `Content-Type: application/json; charset=utf-8` + `X-Content-Type-Options: nosniff` + strict CSP headers, and sanitize any stored rich HTML server-side if ever rendered back (never blindly reflect raw HTML). **SSRF** (when backends fetch user URLs for avatars/webhooks): parse URLs strictly (`https` only), block private/link-local CIDRs (`127.0.0.0/8`, `10.0.0.0/8`, **`169.254.169.254` cloud metadata!**), resolve DNS upfront and verify the **actual dialed IP** right before connecting (preventing DNS rebinding), and disable open HTTP redirects.",
        explanation: "Cloud metadata (`169.254.169.254`) theft via SSRF is a major real-world backend breach vector.",
        whatEvaluatorsTest: "Defense beyond basic parameterized queries—especially SSRF DNS rebinding.",
        strongDemonstrates: "Validating the resolved socket IP against private/link-local ranges rather than naive string hostname regexes.",
        commonMistakes: ["Checking `url.includes('localhost')` as SSRF validation (trivial bypass via `127.1`, IPv6 `::1`, or DNS A-record `169.254.169.254`)."],
        followUps: ["Why must rate limiting + account lockouts protect password-reset and OTP verification routes tightly?", "How does `X-Content-Type-Options: nosniff` stop content-type confusion attacks?"],
      },
      {
        difficulty: "Expert",
        question: "Compare **Write-Ahead Logging (WAL)**, **PostgreSQL MVCC (Tuples & Vacuum)**, and **Replication Lag** implications for Read Replicas.",
        answer:
          "PostgreSQL updates **never overwrite rows in place**: MVCC writes a brand-new row tuple (`xmin/xmax` transaction IDs) so readers view consistent snapshots **without blocking writers** (`Readers don't block Writers!`). However, old dead tuples accumulate table bloat until **`autovacuum`** reclaims space and prevents Transaction ID wraparound! Meanwhile, streaming async read replicas replay WAL bytes milliseconds–seconds behind Primary—so a user updating their profile then immediately reading a replica can experience a **Read-Your-Own-Writes anomaly**. Route post-write critical reads (`checkout/auth`) to Primary (or track LSN session pinning) cleanly.",
        explanation: "Tests deep production PostgreSQL and replication correctness rarely covered by basic tutorials.",
        whatEvaluatorsTest: "Understanding non-blocking MVCC snapshots, vacuum bloat, and read-after-write replica lag.",
        strongDemonstrates: "Connecting MVCC dead tuples to `autovacuum` and pinpointing post-write Primary routing for Read-Your-Own-Writes.",
        commonMistakes: ["Assuming async read replicas are instantly consistent immediately after `COMMIT` returns.", "Ignoring long-running analytical `SELECT` queries blocking `autovacuum` from cleaning hot OLTP tables."],
        practicalExample: "Fixing a bug where users didn't see newly uploaded avatars for 3 seconds by setting a short sticky cookie routing that user's reads to Primary after mutations.",
        followUps: ["Why can frequent updates on an un-tuned Postgres table trigger heavy index bloat compared to MySQL InnoDB in-place clustered updates?", "Contrast **Sync vs Async** replication trade-offs on commit latency vs RPO=0 durability."],
      },
      {
        difficulty: "Expert",
        question: "Design a **Distributed Cron / Scheduled Job Runner** executing 100k time-based webhooks/reminders reliably at exact times without double firing.",
        answer:
          "Never run naive in-memory `setInterval` across scaled pods (triggers duplicate execution and loses jobs on restart!). Partition scheduled tasks into indexed time buckets in Postgres/DynamoDB or Redis ZSET (`score = run_at_epoch`) + partition workers. Poll due jobs (`run_at <= NOW() AND status = 'PENDING'`) using **`SELECT ... FOR UPDATE SKIP LOCKED LIMIT 100`** (allowing dozens of backend workers to claim disjoint batches cleanly with zero lock contention!), update `status = 'RUNNING'` + `lease_expires_at` (`visibility timeout`) atomically, execute idempotently using an external `job_run_key`, and use a sweeper to reclaim stalled leases if a worker crashes mid-flight.",
        explanation: "Tests real distributed coordination, lease timeouts, and Postgres `SKIP LOCKED` mastery.",
        whatEvaluatorsTest: "Preventing double-firing AND recovering cleanly from crashed workers.",
        strongDemonstrates: "Knowing `FOR UPDATE SKIP LOCKED` cleanly replaces heavy custom ZooKeeper locks for moderate queue throughput while retaining ACID leases.",
        codeExample: {
          language: "sql",
          title: "Atomic Lock-Free Worker Claim via SKIP LOCKED",
          code: `WITH next_batch AS (
  SELECT id FROM scheduled_jobs
  WHERE status = 'PENDING' AND run_at <= NOW()
  ORDER BY run_at ASC
  LIMIT 50
  FOR UPDATE SKIP LOCKED
)
UPDATE scheduled_jobs s
SET status = 'RUNNING', locked_until = NOW() + INTERVAL '60 seconds'
FROM next_batch
WHERE s.id = next_batch.id
RETURNING s.*;`,
        },
        followUps: ["What happens if a job runs cleanly for 65 seconds while `locked_until` was 60 seconds (`fencing token` / idempotent commit)?", "When do you outgrow Postgres `SKIP LOCKED` toward Kafka + dedicated time-wheel schedulers (Temporal / SQS)?"],
      },
      {
        difficulty: "Expert",
        question: "Your backend exposes a slow CSV/Analytics export endpoint taking 45 seconds cleanly. How do you re-architect it for scalability and zero HTTP timeouts?",
        answer:
          "Synchronous 45-second HTTP requests tie up reverse-proxy timeouts (`Cloudflare/ALB 60–100s`), exhaust worker threads, and break on mobile disconnects. Convert to an **Async Job + Presigned Object Storage pattern**: (1) `POST /exports` validates auth/filters quickly, records a job row (`PENDING`), enqueues `{jobId, filters, actorId}` onto an async worker queue, and returns **`202 Accepted` + `jobId` (`Location: /exports/:id`)**. (2) Dedicated workers stream paginated DB cursors cleanly in small memory chunks (avoiding OOM buffering 1M rows in Node/Java heap!), upload directly via streaming to S3/R2, mark job `READY`, and (3) client polls (or receives SSE) to fetch a short-lived **Presigned Download URL** directly from Object Storage—removing binary transfer load from API servers completely!",
        explanation: "High-leverage architectural pattern combining HTTP 202 semantics, streaming OOM safety, and CDN/S3 offloading.",
        whatEvaluatorsTest: "Streaming memory limits, HTTP 202 design, and bypassing API servers for large file downloads.",
        strongDemonstrates: "Spotting heap OOM when buffering large exports and returning direct S3/R2 Presigned URLs.",
        commonMistakes: ["Streaming raw S3 file bytes *through* the Node/Java API server instead of presigned object URLs.", "Just bumping Nginx proxy timeout from 30s to 300s."],
        practicalExample: "Moving 500k-row CSV reports to Async `202` + cursor streaming + R2 Presigned URLs eliminated all 524 timeouts and dropped API heap spikes by 90%.",
        followUps: ["How do you ensure a user CANNOT access another tenant's exported Presigned URL (`tenant-scoped authorization before minting 60s signed URL`)?", "How do you limit one tenant from queuing 500 massive export jobs concurrently?"],
      },
    ],
    faqs: [
      {
        question: "What does a Backend Developer mock interview test on PrepSpaces?",
        answer:
          "PrepSpaces evaluates your spoken or written reasoning across REST API semantics, Java/Python/Node.js runtime concurrency, relational SQL indexing & transactions, authentication/BOLA security, caching, queues, and production troubleshooting.",
      },
      {
        question: "How should I prepare for a backend developer interview?",
        answer:
          "Master database fundamentals (ACID, composite B+Tree indexes, N+1 fixes, locks), HTTP contracts & idempotency, security boundaries (AuthN vs BOLA, password hashing, SSRF), and your primary runtime's concurrency model, then drill explaining trade-offs aloud on PrepSpaces.",
      },
      {
        question: "Which individual backend tracks connect to this Backend Developer page?",
        answer:
          "After taking an end-to-end backend mock here, practice stack-specific interviews on Java (/ai-interview/programming/java), Spring Boot (/ai-interview/backend/spring-boot), Node.js (/ai-interview/backend/nodejs), Python, REST APIs, Microservices, PostgreSQL, and Redis.",
      },
      {
        question: "Can I practice without a microphone in quiet spaces?",
        answer:
          "Yes. Both Question 1 guest previews and signed-in full sessions support zero-permission Text-Only Mode alongside Voice Mode.",
      },
      {
        question: "How does PrepSpaces grade my backend answers?",
        answer:
          "Every answer (3+ words) is scored deterministically from 0 to 4 across 5 weighted dimensions aggregated to a 0–100 score: Technical Accuracy (30%), Problem-Solving (25%), Completeness & Depth (20%), Practical Application (15%), and Communication Clarity (10%).",
      },
    ],
  },
};
