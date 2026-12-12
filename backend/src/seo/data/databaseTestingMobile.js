/**
 * Bespoke SEO, AEO & GEO content for Databases (6), Testing/QA (6), and Mobile (4) AI Interview pages (16 tracks).
 */

export const DB_QA_MOBILE_SEO = {
  // =========================================================================
  // DATABASES (6)
  // =========================================================================
  "/ai-interview/database/sql-dbms": {
    directAnswer:
      "SQL & DBMS interviews assess relational theory and query execution fluency: B+Tree composite index leftmost-prefix rules, covering index-only scans, 1NF–3NF/BCNF normalization vs read denormalization, ACID properties and isolation anomalies (dirty/non-repeatable/phantom reads), window functions (`RANK`, `DENSE_RANK`, `LAG`), and reading `EXPLAIN` execution plans.",
    definition:
      "This SQL & DBMS track covers 9 structured modules spanning relational keys & constraints, SQL joins & subqueries, normalization trade-offs, indexing internals, ACID transactions, query optimization, and views/CTEs.",
    whyImportant:
      "Virtually every backend, data, and campus placement interview tests SQL joins, window functions, and index/transaction anomalies directly—even small index mistakes collapse endpoint latency.",
    targetAudience:
      "Backend Engineers, Data Engineers, Data Analysts, DBAs, and CS graduates preparing for technical rounds.",
    keyTakeaways: [
      "Understand the Leftmost Prefix rule cleanly: an index `(tenant_id, created_at)` accelerates filtering on `tenant_id` AND `(tenant_id, created_at)`, NOT queries filtering solely on `created_at`!",
      "Always pair `LEFT JOIN` filter conditions carefully: putting right-table filters in `WHERE` turns a `LEFT JOIN` silently into an `INNER JOIN` unless placed in `ON`!",
      "Distinguish `WHERE` (filters raw rows before grouping) from `HAVING` (filters grouped aggregates) and `QUALIFY` / CTE window filtering.",
    ],
    practiceTip: "Pair SQL & DBMS with dedicated deep dives on SQL Indexing & EXPLAIN and Transactions & ACID.",
    prepLevels: [
      { level: "Beginner", focus: "Master `SELECT`, `INNER`/`LEFT`/`RIGHT`/`FULL` joins, `GROUP BY`, `HAVING` vs `WHERE`, and `NULL` three-valued logic (`IS NULL`)." },
      { level: "Fresher / Student", focus: "Explain primary/foreign keys, 1NF/2NF/3NF/BCNF, ACID atomicity/durability, and second-highest salary queries." },
      { level: "Intermediate", focus: "Write `ROW_NUMBER()`/`RANK()`/`DENSE_RANK()`/`LAG()` window queries, CTEs, and B+Tree composite index ordering." },
      { level: "Experienced", focus: "Interpret `EXPLAIN ANALYZE` sequential vs index vs bitmap scans, covering indexes, and read anomalies across isolation levels." },
      { level: "Advanced", focus: "Optimize correlated subqueries into semi-joins, keyset pagination, sargable predicates, and partition pruning." },
    ],
    moduleSubtopics: {
      normalization: ["Functional dependencies & 3NF/BCNF", "Selective OLAP denormalization", "Surrogate vs natural keys"],
      indexing: ["B+Tree leaf pointer scans", "Leftmost prefix ordering `(a, b)`", "Sargable `WHERE` expressions"],
      "transactions-and-acid": ["Dirty/Non-repeatable/Phantom reads", "Locking vs MVCC snapshots", "Deadlock ordering avoidance"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does placing `WHERE orders.status = 'PAID'` on the right table of a `LEFT JOIN` eliminate unmatched left users silently?",
        answer: "In SQL evaluation order, the `LEFT JOIN` first outputs unmatched `users` rows with `orders.status = NULL`. Applying `WHERE orders.status = 'PAID'` afterward rejects all `NULL` rows, turning the outer join effectively into an `INNER JOIN`! Move right-table conditions cleanly into the `LEFT JOIN ... ON ... AND orders.status = 'PAID'` clause.",
        explanation: "Remember standard SQL logical execution order: `FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT/WINDOW -> ORDER BY -> LIMIT`.",
        practicalExample: "Counting how many zero-order users signed up this month misses inactive signups completely unless right-table status filtering moves into `ON`.",
        followUps: ["Compare `WHERE NOT IN (subquery)` returning unexpected ZERO rows if ANY NULL exists vs `NOT EXISTS`!", "Compare `UNION` deduplication sort cost with `UNION ALL`."],
      },
      {
        difficulty: "Medium",
        question: "Contrast `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` when ranking tied top salaries per department.",
        answer: "For tied salaries `[100, 100, 90]`: `ROW_NUMBER()` assigns unique sequential ranks `[1, 2, 3]` breaking ties arbitrarily unless ordered; `RANK()` assigns `[1, 1, 3]` skipping rank 2; `DENSE_RANK()` assigns `[1, 1, 2]` with zero gaps—making `DENSE_RANK() = 2` standard for 'N-th highest distinct salary'.",
        explanation: "Partitioning via `OVER (PARTITION BY dept_id ORDER BY salary DESC)` computes rankings cleanly in one pass without quadratic self-joins.",
        practicalExample: "Fetching Top-3 performers per regional office (including ties) wraps `DENSE_RANK()` inside a CTE cleanly.",
        codeExample: {
          language: "sql",
          title: "Second Highest Distinct Salary Per Department",
          code: `WITH ranked AS (
  SELECT dept_id, emp_name, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT dept_id, emp_name, salary FROM ranked WHERE rnk = 2;`,
        },
        followUps: ["Why can't window functions be filtered directly inside `WHERE` without a CTE/subquery?", "Compare `LAG()` and running sum frames (`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`)."],
      },
      {
        difficulty: "Medium",
        question: "Why does writing `WHERE YEAR(created_at) = 2026` prevent the database from using an index on `created_at`, and how do you fix it?",
        answer: "Wrapping an indexed column inside a function breaks **Sargability** (Search ARGument ABLE)—the B+Tree stores raw `created_at` timestamps, not computed years, forcing a slow full table scan. Rewrite as a range comparison: `WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01'` so the optimizer executes a fast B+Tree range scan cleanly.",
        explanation: "Leading-wildcard `LIKE '%term'` and implicit type casts (`WHERE phone_str = 98765` coercing strings to numbers row-by-row) similarly kill index lookups!",
        practicalExample: "Rewriting date-trunc filters into closed-open half intervals drops dashboard load times cleanly from 4 seconds to 8 milliseconds.",
        followUps: ["Explain a Composite Index `(tenant_id, created_at)` column-order choice (`equality` first, `range` second!).", "What is a Covering Index / Index-Only Scan?"],
      },
      {
        difficulty: "Hard",
        question: "Compare 3NF/BCNF normalization against intentional denormalization in production schemas.",
        answer: "3NF/BCNF eliminates update, insert, and delete anomalies cleanly by storing each fact in one canonical place (`non-key attributes depend on the key, the whole key, and nothing but the key`), simplifying transactional consistency. Intentional denormalization (like storing `snapshot_unit_price` on invoice items or pre-aggregated `reply_count` on posts) speeds heavy read patterns at the cost of explicit write synchronization or acceptable historical immutability.",
        explanation: "Note `unit_price` on historical orders is ACTUALLY good modeling (preserving price paid at purchase time), whereas duplicating mutable `customer_email` on every order creates sync bugs!",
        practicalExample: "Keeping normalized OLTP operational tables while materializing analytical views or event counts strikes clean balance.",
        followUps: ["Explain transitive dependency violated in 2NF vs 3NF.", "When do foreign keys add measurable write/lock overhead in ultra-high-throughput logging tables?"],
      },
      {
        difficulty: "Hard",
        question: "Distinguish Dirty Reads, Non-Repeatable Reads, and Phantom Reads across SQL isolation levels.",
        answer: "Dirty Read sees uncommitted edits from concurrent aborted transactions (blocked cleanly from Read Committed upward); Non-Repeatable Read sees a single row's value change mid-transaction when re-read after another commit (prevented cleanly in Repeatable Read+); Phantom Read sees newly inserted matching rows appear inside a repeated range predicate (`WHERE dept = 'Eng'`) until prevented cleanly by Serializable / gap locks.",
        explanation: "Snapshot Isolation implementations (like PostgreSQL Repeatable Read) actually prevent Phantom Reads too while still admitting subtle **Write Skew** anomalies unless upgraded cleanly to true Serializable (SSI)!",
        practicalExample: "Under Snapshot Isolation alone, two on-call doctors simultaneously checking `COUNT(on_call) >= 2` and signing off at the same time both succeed—leaving ZERO doctors on call (classic Write Skew!).",
        followUps: ["How does Write-Ahead Logging (WAL) guarantee ACID Atomicity and Durability cleanly across sudden power loss?", "How do you diagnose deadlocks across transactions updating rows in conflicting order?"],
      },
      {
        difficulty: "Expert",
        question: "Compare Hash Join, Merge Join, and Nested Loop Join inside a relational query planner.",
        answer: "Nested Loop Join probes inner table rows for every outer row cleanly—fastest when the outer set is tiny (~10 rows) and the inner join key has a selective index. Merge Join streams two already-sorted inputs cleanly in O(N + M) minimal RAM (great when indexes already match sort order). Hash Join builds an in-memory hash table on the smaller filtered input and probes the larger stream in O(N + M)—dominating large unindexed equi-joins until RAM spills to disk temp files!",
        explanation: "Outdated table `ANALYZE` statistics cause planners to choose a Nested Loop expecting 5 rows when 500,000 rows exist—destroying query latency.",
        practicalExample: "Running `EXPLAIN (ANALYZE, BUFFERS)` exposes immediately when estimated rows diverge 1000x from actual rows!",
        followUps: ["Why can Hash Joins spill into temporary disk files when `work_mem` is undersized?", "Contrast Semi-Join (`EXISTS`) vs regular `JOIN` regarding duplicate row multiplication."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover SQL window functions, indexes, and ACID levels?", answer: "Yes, plus dedicated subtopic pages at /ai-interview/database/sql-dbms/indexing-query-optimization and /transactions-acid." },
      { question: "Should I practice PostgreSQL or MySQL specifically too?", answer: "Yes, explore engine-specific tracks at /ai-interview/database/postgresql and /ai-interview/database/mysql." },
      { question: "Is Question 1 free without signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type SQL query approaches silently?", answer: "Yes, Text-Only Mode runs with zero microphone requirements." },
      { question: "How does PrepSpaces score SQL answers?", answer: "Answers score 0–4 (0–100) across 5 criteria checking index sargability, join semantics, and transaction trade-offs." },
    ],
  },

  "/ai-interview/database/postgresql": {
    directAnswer:
      "PostgreSQL interviews examine MVCC and planner internals deeply: `xmin`/`xmax` row versioning and HOT updates, why Autovacuum matters to prevent bloat and Transaction ID Wraparound outages, GIN/GiST/BRIN/partial indexes vs B-Trees, `EXPLAIN (ANALYZE, BUFFERS)` diagnosis, JSONB indexing, and PgBouncer connection pooling.",
    definition:
      "This PostgreSQL track covers 9 modules spanning Postgres architecture, advanced SQL & CTEs, index types (B-Tree/GIN/BRIN), MVCC & Autovacuum, JSONB document queries, table partitioning, WAL replication, tuning, and backup/PITR.",
    whyImportant:
      "Teams scale PostgreSQL cleanly to tens of terabytes only when engineers prevent idle-in-transaction bloat, bloated secondary indexes during UPDATEs, and runaway connection RAM.",
    targetAudience:
      "PostgreSQL Backend Engineers, Data Platform Developers, SaaS Architects, and Database Administrators.",
    keyTakeaways: [
      "Understand PostgreSQL MVCC cleanly: `UPDATE` actually writes a brand-new row tuple version and leaves the old version dead until VACUUM cleans it—never updating in place like MySQL InnoDB undo logs!",
      "Keep long-running `IDLE IN TRANSACTION` sessions terminated cleanly via `idle_in_transaction_session_timeout` so Autovacuum can reclaim dead tuples cleanly.",
      "Pick specialized Postgres indexes intelligently: B-Tree for equality/range, GIN for JSONB/arrays/full-text, BRIN (tiny footprint!) for naturally time-ordered append-only log tables.",
    ],
    practiceTip: "Pair PostgreSQL rounds with our deep-dive module page on Postgres MVCC & Autovacuum.",
    prepLevels: [
      { level: "Beginner", focus: "Learn `SERIAL`/`IDENTITY`, schemas, `ILIKE` vs B-Tree, JSON vs `JSONB`, and basic `EXPLAIN` output." },
      { level: "Fresher / Student", focus: "Explain `xmin`/`xmax` MVCC readers-don't-block-writers, B-Tree vs GIN indexes, and WAL durability." },
      { level: "Intermediate", focus: "Diagnose dead-tuple bloat, Autovacuum triggers, `CREATE INDEX CONCURRENTLY`, Partial Indexes (`WHERE deleted_at IS NULL`), and `JSONB` `@>`." },
      { level: "Experienced", focus: "Compare Declarative Range Partitioning vs indexing, Heap-Only Tuple (HOT) updates, `EXPLAIN (ANALYZE, BUFFERS)` shared hits/reads, and PgBouncer." },
      { level: "Advanced", focus: "Prevent XID Transaction ID Wraparound freezes cleanly, tune `work_mem`/`shared_buffers`, logical vs physical WAL streaming, and Serializable SSI." },
    ],
    moduleSubtopics: {
      "transactions-and-mvcc": ["`xmin`/`xmax` dead tuples", "HOT updates avoiding index writes", "Autovacuum & XID wraparound"],
      "indexing": ["GIN inverted JSONB/TSVECTOR", "BRIN micro-indexes on time series", "Partial & Expression indexes (`INCLUDE`)"],
      "query-optimization": ["`EXPLAIN (ANALYZE, BUFFERS)`", "`shared hit` vs disk `read`", "Statistics targets & correlated columns"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare PostgreSQL `JSON` and `JSONB` data types cleanly across write cost and query performance.",
        answer: "`JSON` stores exact verbatim input text validating syntax only—requiring complete re-parsing on every read and supporting minimal indexing; `JSONB` parses input once into a binary decomposed representation removing whitespace/duplicate keys—making writes trivially slower while enabling fast path lookups and GIN `@>` containment index scans cleanly.",
        explanation: "Pair `JSONB` selectively for dynamic tenant metadata alongside strict normalized relational columns for high-volume relational joins and aggregates!",
        practicalExample: "Creating `CREATE INDEX idx_events_meta ON events USING GIN (metadata jsonb_path_ops);` serves key-value filter queries in milliseconds.",
        followUps: ["Compare `jsonb_ops` default GIN operator class vs leaner `jsonb_path_ops` for `@>` queries.", "Why shouldn't an entire SaaS relational schema be stuffed into one giant JSONB column?"],
      },
      {
        difficulty: "Medium",
        question: "Why does PostgreSQL never overwrite rows in-place during an `UPDATE` or `DELETE` (MVCC), and what cleanup job prevents storage bloat?",
        answer: "Under PostgreSQL Multi-Version Concurrency Control (MVCC), readers never block writers because `UPDATE` marks the old tuple's `xmax` transaction ID and appends a brand-new row version (`xmin`), while `DELETE` only sets `xmax`. **Autovacuum** periodically scans tables to mark invisible dead tuples as reusable free space cleanly (and freezes aging `xmin` IDs).",
        explanation: "Crucially, normal `VACUUM` frees internal tuple space for *future inserts* without shrinking OS disk file sizes immediately (`VACUUM FULL` rewrites files cleanly yet acquires blocking `ACCESS EXCLUSIVE` write locks!).",
        practicalExample: "If a buggy analytics transaction stays `IDLE IN TRANSACTION` for 8 hours, Autovacuum CANNOT prune any dead tuples modified after that open snapshot started—causing 50 GB bloat cleanly resolved by `idle_in_transaction_session_timeout`!",
        followUps: ["How does a Heap-Only Tuple (HOT) update skip rewriting non-updated secondary indexes cleanly?", "What catastrophic freeze happens cleanly if Transaction ID Wraparound (~2 billion txns) hits un-vacuumed tables?"],
      },
      {
        difficulty: "Medium",
        question: "When does a PostgreSQL **BRIN** (Block Range Index) or **Partial Index** dramatically beat a full B-Tree index?",
        answer: "A **BRIN** index stores only the minimum/maximum values per contiguous 128-page disk block range—making it 100x–1000x smaller than a full B-Tree on massive append-only time-series/audit tables correlated physically with `created_at`! A **Partial Index** (`WHERE status = 'PENDING'`) indexes ONLY the 0.5% active subset cleanly, staying tiny in RAM and skipping index writes for 99.5% historical completed rows.",
        explanation: "Keep BRIN strictly for physically append-sorted columns—random UUIDs scatter min/max ranges evenly making BRIN useless!",
        practicalExample: "Indexing a 500M-row `jobs` queue purely on `WHERE state IN ('queued', 'retry')` keeps the active B-Tree under 5 MB in memory permanently!",
        codeExample: {
          language: "sql",
          title: "Tiny High-Impact Partial Index in PostgreSQL",
          code: `CREATE INDEX CONCURRENTLY idx_jobs_active_queue
ON background_jobs (scheduled_at)
WHERE state IN ('queued', 'retrying');`,
        },
        followUps: ["Why must `CREATE INDEX CONCURRENTLY` NEVER run inside an explicit `BEGIN ... COMMIT` transaction block?", "What happens if a `CONCURRENTLY` index build fails mid-flight (leaving an `INVALID` index)?"],
      },
      {
        difficulty: "Hard",
        question: "When reading `EXPLAIN (ANALYZE, BUFFERS)`, why is checking `BUFFERS` (`shared hit` vs `shared read` vs `temp read/written`) often more revealing than wall-clock execution time alone?",
        answer: "Execution times vary wildly between warm OS page caches and cold SSD reads! `BUFFERS` exposes how many 8 KB pages were touched cleanly (`shared hit` = cached RAM, `shared read` = OS/disk miss, `temp written` = `work_mem` hash/sort spilled noisily to SSD)—revealing hidden bloat, missing covering `INCLUDE` columns triggering thousands of random heap fetches, or undersized `work_mem`!",
        explanation: "High `Buffers: shared hit=900000` for returning 20 rows proves an unindexed filter or missing composite column is thrashing memory buffers even when cached fast in staging!",
        practicalExample: "Adding `INCLUDE (total_cents)` to an index switches `Heap Fetches: 45000` into `Heap Fetches: 0` (Index-Only Scan once the Visibility Map is freshly vacuumed!).",
        followUps: ["Why can an Index-Only Scan still visit the heap table when pages aren't marked all-visible by VACUUM?", "Why does a slow Sequential Scan sometimes legitimately beat an Index Scan when reading >15% of rows?"],
      },
      {
        difficulty: "Hard",
        question: "Compare PostgreSQL Physical Streaming Replication vs Logical Replication cleanly across read scaling and major version upgrades.",
        answer: "Physical streaming replication ships exact byte-level WAL disk blocks to read replicas—fast, simple, cluster-wide, ideal for HA failover and read offload (requires identical PostgreSQL major version & rejects writes cleanly). Logical replication decodes WAL changes cleanly into row-level insert/update/delete streams per publication/table—enabling selective table replication, CDC feeds (Debezium), and near-zero-downtime major PG 14 -> 17 upgrades!",
        explanation: "Watch primary replication slot retention: an abandoned dead logical slot blocks WAL recycling until primary root disks hit 100% full!",
        practicalExample: "Zero-downtime PG 13 -> PG 16 migration sets up a PG 16 Logical subscriber mirroring live writes, checks sequences/parity, then flips PgBouncer traffic cleanly!",
        followUps: ["What happens cleanly to hot-standby long analytical queries when primary VACUUM conflicts (`hot_standby_feedback`)?", "Compare synchronous_commit levels (`on`, `local`, `remote_apply`)."],
      },
      {
        difficulty: "Expert",
        question: "Compare PgBouncer Session Pooling vs Transaction Pooling—and list 3 PostgreSQL features that silently break under PgBouncer Transaction Mode!",
        answer: "Session mode assigns a server backend connection for the client's whole TCP lifetime (limiting connection compression); Transaction mode returns the server Postgres process cleanly back to the pool right after EVERY `COMMIT`, multiplexing 5,000 microservice clients cleanly onto 50 PG connections! However, Transaction pooling BREAKS session-scoped features: `PREPARE` named prepared statements (pre-PgBouncer 1.21 protocol support), session `SET work_mem`/variables, `LISTEN/NOTIFY`, and temporary tables (`CREATE TEMP TABLE`)!",
        explanation: "Each PG backend process consumes ~5–10 MB RAM plus lock-array contention past ~200 active connections, making Transaction pooling critical cleanly at scale.",
        practicalExample: "Disabling client prepared statements (`prepare_threshold: null` / `?pgbouncer=true` or PgBouncer 1.21+ `max_prepared_statements`) stops random `prepared statement 'stmt_1' does not exist` production errors!",
        followUps: ["How does declarative Range Partitioning simplify archiving/dropping old monthly data cleanly (`DROP TABLE` vs slow multi-hour `DELETE`)?", "Explain why `NOT VALID` foreign/check constraints unlock online validation without blocking writers."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover PostgreSQL MVCC, Autovacuum, and PgBouncer?", answer: "Yes, plus a focused module page at /ai-interview/database/postgresql/mvcc-indexing." },
      { question: "Should I pair PostgreSQL with SQL/DBMS and DBA tracks?", answer: "Yes, combine Postgres with /ai-interview/database/sql-dbms and /ai-interview/database/administration." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, try Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations instead of speaking?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, review 0–100 (0–4) rubric feedback alongside missed concepts and model solutions." },
    ],
  },

  "/ai-interview/database/mysql": {
    directAnswer:
      "MySQL interviews examine InnoDB storage engine mechanics: why InnoDB stores tables inside a Primary Key Clustered Index (`ROW_FORMAT`), how secondary indexes store the PK instead of raw physical row pointers, Next-Key Locking (Record + Gap Locks) preventing phantoms under Repeatable Read, Buffer Pool caching, and binlog/GTID replication.",
    definition:
      "This MySQL track covers 8 modules spanning MySQL architecture, advanced SQL, InnoDB storage engine internals, clustered vs secondary indexing, transactions & gap locks, binlog replication, backups (`mysqldump`/physical), and slow-query tuning.",
    whyImportant:
      "Choosing random UUIDv4 primary keys on InnoDB inserts shards clustered B+Tree pages randomly with massive disk write amplification—engineers must understand InnoDB storage physics cleanly!",
    targetAudience:
      "MySQL Backend Engineers (Java, PHP/Laravel, Go, Python), DBAs, and High-Traffic E-Commerce Developers.",
    keyTakeaways: [
      "Understand InnoDB Clustered Indexing: secondary indexes store `(index_col, primary_key_value)`—so wide `VARCHAR` primary keys bloat EVERY secondary index too, while sequential PKs (`AUTO_INCREMENT`/UUIDv7) append cleanly without random page splits!",
      "Know InnoDB's default isolation level is **Repeatable Read** enforcing Consistent Nonblocking Snapshot Reads (`SELECT`) paired with **Next-Key Locks (Record + Gap Locks)** on locking reads (`FOR UPDATE`/`UPDATE`) to prevent phantom inserts!",
      "Configure `innodb_buffer_pool_size` (~70–80% RAM on dedicated DB hosts) cleanly so hot index & data pages stay cached without disk thrashing.",
    ],
    practiceTip: "Contrast InnoDB clustered primary-key organization clearly against PostgreSQL heap storage (`ctid` pointers + MVCC dead tuples)!",
    prepLevels: [
      { level: "Beginner", focus: "Learn InnoDB vs legacy MyISAM (ACID + row locks vs table locks), `AUTO_INCREMENT`, `utf8mb4`, and basic indexes." },
      { level: "Fresher / Student", focus: "Explain `EXPLAIN` `type` (`const`/`ref`/`range`/`index`/`ALL`), clustered vs secondary indexes, and `GROUP BY`/`JOIN` tuning." },
      { level: "Intermediate", focus: "Why random UUIDv4 PKs fragment InnoDB B+Trees vs sequential UUIDv7, `LIMIT offset` deep pagination pitfalls, and slow-query logs." },
      { level: "Experienced", focus: "Analyze InnoDB Redo Log + Undo Log + Buffer Pool + Doublewrite Buffer, Next-Key/Gap locking deadlocks, and GTID replication lag." },
      { level: "Advanced", focus: "Execute non-blocking online DDL (`pt-online-schema-change` / `gh-ost`), semi-sync replication RPO=0 trade-offs, and connection pooling." },
    ],
    moduleSubtopics: {
      "storage-engines": ["InnoDB Clustered PK B+Tree", "Secondary index PK double-lookup", "Buffer Pool LRU & Change Buffer"],
      "transactions": ["Redo/Undo log crash recovery", "Repeatable Read Snapshot vs Next-Key Gap Locks", "Insert Intention Deadlocks"],
      "replication": ["Row-based Binlog vs Statement-based", "GTID auto-positioning failover", "Replication lag mitigation"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why did InnoDB replace MyISAM cleanly across almost all production MySQL workloads?",
        answer: "MyISAM lacks ACID transactions, crash recovery safety, foreign keys, and row-level locking (acquiring coarse full-table write locks even for single-row updates!). InnoDB delivers full ACID transactional crash safety via Redo/Undo logs, row-level + MVCC nonblocking reads, and Buffer Pool caching of both data and index pages.",
        explanation: "Also remember MySQL's default `'utf8'` (`utf8mb3`) historically truncated 4-byte emojis/CJK chars cleanly until switched explicitly to `utf8mb4`!",
        practicalExample: "An `INSERT` under MyISAM stalled all concurrent customer reads on the orders table whereas InnoDB isolates individual row locks cleanly.",
        followUps: ["What happens in InnoDB if a table omits defining ANY `PRIMARY KEY`?", "Why store `CHAR(36)` strings vs `BINARY(16)` for UUIDs?"],
      },
      {
        difficulty: "Medium",
        question: "Explain why random UUIDv4 primary keys degrade MySQL InnoDB insert throughput severely at 100M+ rows compared to sequential IDs or UUIDv7.",
        answer: "Because InnoDB physically clusters table rows inside the Primary Key B+Tree leaf pages, sequential keys (`AUTO_INCREMENT`, ULID, UUIDv7) always append cleanly onto the rightmost page sequentially; random UUIDv4 keys jump unpredictably across random leaf pages—forcing frequent B+Tree 50%-fill page splits, Buffer Pool cache misses, AND fattening EVERY secondary index (which embeds the full PK internally!).",
        explanation: "If public APIs need non-enumerable external IDs, either adopt time-ordered `UUIDv7` stored compactly in `BINARY(16)` OR keep an internal `BIGINT AUTO_INCREMENT` PK with a separate secondary `UNIQUE public_id` column!",
        practicalExample: "Migrating an IoT ingestion table's clustered PK from `UUIDv4 VARCHAR(36)` to `BIGINT` / `UUIDv7` halved disk storage and lifted insert TPS cleanly by 5x once table size exceeded Buffer Pool RAM.",
        followUps: ["Why does a secondary index query in InnoDB do TWO B+Tree lookups unless it is a Covering Index?", "Compare `Using index` vs `Using filesort` in MySQL `EXPLAIN`."],
      },
      {
        difficulty: "Medium",
        question: "How does InnoDB execute non-blocking reads via Undo Logs cleanly while using Gap Locks / Next-Key Locks to stop Phantom Reads?",
        answer: "Plain `SELECT` statements use MVCC Read Views walking Undo Log versions cleanly without locks (even while other transactions modify rows). However, locking writes (`SELECT ... FOR UPDATE`, `UPDATE`, `DELETE`) under default `REPEATABLE READ` place **Next-Key Locks** (row lock + gap lock covering index intervals before/between keys) so concurrent transactions cannot slip phantom inserts into the scanned range!",
        explanation: "Note one critical trap: running `UPDATE orders SET ...` on an UNINDEXED column forces InnoDB to scan and gap-lock the *entire clustered index*—effectively freezing concurrent table writes completely!",
        practicalExample: "Missing an index on `DELETE FROM sessions WHERE expired_at < NOW()` locks all active concurrent session inserts cleanly until indexed!",
        followUps: ["When do teams deliberately lower MySQL isolation to `READ COMMITTED` to disable Gap Locks and reduce deadlock rates?", "How does `SHOW ENGINE INNODB STATUS` reveal exact conflicting lock modes?"],
      },
      {
        difficulty: "Hard",
        question: "Contrast Statement-Based (SBR) vs Row-Based (RBR) Binary Logging (`binlog_format`) in MySQL Replication cleanly.",
        answer: "Statement-Based Replication logs raw SQL text (`NOW()`, `UUID()`, `LIMIT` without `ORDER BY`), keeping binlogs tiny yet risking silent master-replica data drift on non-deterministic queries! Row-Based Replication (`ROW`, modern default) logs exact pre/post-changed row column values cleanly—guaranteeing deterministic replica parity regardless of non-deterministic functions at the cost of bigger binlogs during giant multi-million-row updates.",
        explanation: "Enable `binlog_row_image=MINIMAL` when needed to shrink giant update log traffic safely while preserving GTID consistency.",
        practicalExample: "Running `DELETE FROM logs LIMIT 1000` without `ORDER BY` deletes completely different rows on primary vs replica under Statement-Based replication!",
        followUps: ["What is the Difference between MySQL `Redo Log` (InnoDB physical recovery) and `Binary Log` (replication + PITR)?", "How do GTIDs (Global Transaction Identifiers) simplify replica promotion failover?"],
      },
      {
        difficulty: "Hard",
        question: "Why does `ALTER TABLE ADD COLUMN` / `MODIFY COLUMN` sometimes lock massive legacy MySQL tables cleanly despite `ALGORITHM=INSTANT`, and how do `gh-ost` / `pt-online-schema-change` bypass blocking?",
        answer: "While MySQL 8.0+ `ALGORITHM=INSTANT` appends metadata-only nullable trailing columns rapidly, operations like changing column data types, narrowing `VARCHAR`, or dropping PKs require full `COPY`/`INPLACE` table rebuilds holding metadata locks that pile up client queries. External tools (`gh-ost` / `pt-osc`) create an empty ghost shadow table with the new schema, backfill rows throttled carefully in tiny batches while streaming binlog/trigger deltas continuously, and perform a brief atomic `RENAME TABLE` swap!",
        explanation: "Always throttle background copy load dynamically checking replica lag (`--max-lag`) so read replicas don't fall minutes behind during backfill.",
        practicalExample: "Converting an INT primary key to BIGINT cleanly on a live 800 GB payments table via `gh-ost` completes zero-downtime without choking production writes.",
        followUps: ["What happens during an atomic `RENAME TABLE` swap if a long-running analytical `SELECT` sits open holding a Metadata Lock (MDL)?", "Compare InnoDB Change Buffer benefits for non-unique secondary index inserts."],
      },
      {
        difficulty: "Expert",
        question: "How do InnoDB's Buffer Pool, Doublewrite Buffer, and `innodb_flush_log_at_trx_commit` protect data against torn 16 KB disk pages and sudden power cuts?",
        answer: "Because Linux filesystems flush in 4 KB blocks whereas InnoDB writes 16 KB pages, a mid-flush crash could leave a half-written 'torn page' impossible for physical Redo Logs alone to repair! InnoDB first writes pages sequentially into a **Doublewrite Buffer** before flushing datafiles so crashes recover clean intact 16 KB pages safely. Setting `innodb_flush_log_at_trx_commit = 1` + `sync_binlog = 1` enforces `fsync()` durability on every commit cleanly.",
        explanation: "Lowering `innodb_flush_log_at_trx_commit = 2` boosts write speed on ephemeral dev boxes while risking ~1 second of committed transactions upon OS power failure.",
        practicalExample: "Keeping `= 1` + `sync_binlog = 1` on financial ledgers ensures crash-recovery alignment between Redo Log and Replica Binlog GTIDs.",
        followUps: ["Compare why InnoDB Buffer Pool uses a Midpoint Insertion Strategy (young/old sublist) rather than pure naive LRU!", "Why can `COUNT(*)` be fast on MyISAM metadata yet require full secondary index scan on transactional InnoDB?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover InnoDB Clustered Indexes, Gap Locks, and Replication?", answer: "Yes, all 8 modules cover InnoDB architecture, UUID vs sequential PKs, Gap/Next-Key locks, GTID replication, and `gh-ost`/EXPLAIN tuning." },
      { question: "Are comparisons with PostgreSQL MVCC included cleanly?", answer: "Yes—Understanding InnoDB Undo vs Postgres dead-tuple MVCC stands out immediately in backend interviews." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type responses silently?", answer: "Yes, Text-Only Mode needs zero microphone setup." },
      { question: "How long does one sprint take?", answer: "3 questions in ~3 minutes, extendable cleanly up to 7 questions with 0–100 (0–4) rubric feedback." },
    ],
  },

  "/ai-interview/database/mongodb": {
    directAnswer:
      "MongoDB interviews focus on document schema design and distributed NoSQL trade-offs: embedding vs referencing (`16 MB` doc limit & unbounded arrays anti-pattern), ESR (Equality-Sort-Range) compound index ordering, Aggregation Pipelines, Replica Set Read/Write Concerns (`majority` durability vs split-brain rollback), and Shard Key hot-spotting.",
    definition:
      "This MongoDB track covers 9 modules spanning document modeling patterns, CRUD & atomic operators, compound/multikey/text indexes, Aggregation Pipelines, multi-document ACID transactions, Replica Sets, Horizontal Sharding, and WiredTiger performance.",
    whyImportant:
      "Treating MongoDB blindly like schemaless SQL joins or pushing unbounded logs into single growing arrays destroys performance via 16 MB limit failures and expensive WiredTiger document rewrites.",
    targetAudience:
      "Node.js/MERN Full-Stack Engineers, Backend NoSQL Engineers, Data Platform Architects, and Real-Time Event Builders.",
    keyTakeaways: [
      "Embed subdocuments strictly when data is small, bounded, and queried/updated together; use referencing (`ObjectId`) + Bucketing/Outlier patterns for unbounded `hasMany` relationships (comments, sensor ticks).",
      "Build compound indexes cleanly in **ESR** order: **E**quality fields first, **S**ort fields second, **R**ange fields last—eliminating costly in-memory sorts (`100 MB` RAM cap).",
      "Set `writeConcern: 'majority'` + `readConcern: 'majority'` on critical records so primary crashes never silently roll back acknowledged writes!",
    ],
    practiceTip: "Clearly avoid monotonic timestamps/ObjectIds as sole Sharding Keys (`_id` sequential hash) unless using Hashed Sharding—monotonic keys route 100% of writes onto one overloaded shard!",
    prepLevels: [
      { level: "Beginner", focus: "Learn BSON vs JSON, documents & collections, `_id` ObjectId structure, and basic `find`/`insertOne`/`updateOne` operators (`$set`, `$inc`)." },
      { level: "Fresher / Student", focus: "Compare SQL relational modeling vs NoSQL document embedding, referencing with `$lookup`, and `explain('executionStats')`." },
      { level: "Intermediate", focus: "Apply ESR compound index ordering, avoid unbounded nested arrays (16 MB limit), and write Aggregation `$match` -> `$group` -> `$project`." },
      { level: "Experienced", focus: "Design Bucket/Computed/Outlier patterns, WiredTiger multikey indexes, Replica Set elections, and `w: 'majority'` rollback defense." },
      { level: "Advanced", focus: "Architect Sharded Clusters avoiding hot-shard monotonic keys (`Hashed` vs `Ranged` + Compound shard keys), Change Streams, and ACID txn trade-offs." },
    ],
    moduleSubtopics: {
      "document-data-modeling": ["Embed vs Reference rules of thumb", "16 MB limit & Unbounded Array anti-pattern", "Bucket & Computed patterns"],
      "indexing": ["ESR (Equality-Sort-Range) rule", "Multikey array index explosion", "TTL expiring indexes"],
      "sharding": ["Config servers + `mongos` router", "Jumbo chunks & hot-shard monotonic keys", "Targeted vs Scatter-Gather queries"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare Embedding vs Referencing in MongoDB, and explain the 'Unbounded Array' anti-pattern.",
        answer: "Embed subdocuments directly when relationships are bounded (`1-to-Few`, like shipping addresses on an order) and always read/written together—giving atomic single-document fetches without joins. Reference via separate collections (`userId`) whenever child growth is unbounded (`1-to-Millions`, like product reviews or IoT logs), avoiding MongoDB's hard 16 MB document limit and costly full-document BSON rewrites on push.",
        explanation: "A classic fix for millions of social reactions or high-frequency sensor logs is either separate child collections OR the **Bucket Pattern** (grouping 100 hourly readings cleanly per bucket doc).",
        practicalExample: "Storing an ever-growing `comments: []` array directly inside a viral `Post` breaks at 16 MB and rewrites massive indexes on every comment until moved to a dedicated `comments` collection.",
        followUps: ["What happens when an `$inc` counter or schema field needs an atomic single-doc check (`$gte`) without multi-doc transactions?", "What metadata sits encoded inside a 12-byte `ObjectId`?"],
      },
      {
        difficulty: "Medium",
        question: "State MongoDB's **ESR** Compound Index rule cleanly using `{ status, createdAt, score }`.",
        answer: "Order compound index keys by **Equality** predicates first, **Sort** fields second, and **Range** filters last! For a query filtering `WHERE status = 'ACTIVE' AND score > 80 ORDER BY createdAt DESC`, create `{ status: 1, createdAt: -1, score: 1 }` so MongoDB narrows directly to ACTIVE docs already sorted by `createdAt` and scans downward over `score` without expensive blocking in-memory sorting!",
        explanation: "Putting Range (`score`) before Sort (`createdAt`) forces MongoDB to buffer matching rows in memory to re-sort (`SORT` stage crashing at 100 MB unless `allowDiskUse` spills!).",
        practicalExample: "Switching index columns from `(status, score, createdAt)` to `(status, createdAt, score)` removes `SORT` stages and drops p99 query latency 15x cleanly.",
        codeExample: {
          language: "javascript",
          title: "ESR Compound Index Matching Query Pattern",
          code: `// Query: db.orders.find({ tenantId: "t1", total: { $gte: 500 } }).sort({ createdAt: -1 })
db.orders.createIndex({ tenantId: 1, createdAt: -1, total: 1 });
//                     Equality     Sort           Range`,
        },
        followUps: ["What extra rule restricts **Multikey Indexes** spanning TWO separate array fields inside one compound index cleanly (`parallel arrays error`)?", "Compare `COLLSCAN` vs `IXSCAN` vs `FETCH` in `.explain('executionStats')`."],
      },
      {
        difficulty: "Medium",
        question: "Why should `$match` and `$project` stages almost always sit as EARLY as possible inside a MongoDB Aggregation Pipeline?",
        answer: "Placing `$match` first lets MongoDB utilize collection B-Tree indexes directly before scanning documents (shrinking stream volume dramatically before `$unwind`, `$lookup`, or `$group` run), while early `$project` trims massive unused fields out of in-memory pipeline buffers.",
        explanation: "MongoDB's optimizer automatically pushes some `$match` stages forward if valid, yet non-deterministic steps or `$group` barriers block pushdown unless authored cleanly early!",
        practicalExample: "Running `$unwind` across 500k documents before filtering `$match: { year: 2026 }` blows up memory needlessly; move `$match` to stage 0.",
        followUps: ["Why can careless `$lookup` (left outer join) on unindexed foreign fields stall a MongoDB cluster badly?", "How does `$facet` run parallel sub-pipelines (like paginated rows + total count)?"],
      },
      {
        difficulty: "Hard",
        question: "In a MongoDB Replica Set, explain what happens if a Primary confirms a write with `w: 1` right before crashing partitioned from majority secondaries!",
        answer: "With default fast `writeConcern: { w: 1 }`, the Primary acknowledges the write immediately after writing locally to memory/oplog *before* secondaries replicate it. If a network partition lets majority nodes elect a New Primary lacking that uncommitted entry, when the old Primary reconnects cleanly it **rolls back** that previously acknowledged write (losing confirmed customer data cleanly onto a rollback file)!",
        explanation: "Pairing `w: 'majority'` + `readConcern: 'majority'` prevents dirty un-replicated reads AND ensures majority-committed transactions never roll back across failover.",
        practicalExample: "Orders, wallet balances, and auth state MUST specify `w: 'majority'`, while ephemeral analytics logs can keep `w: 1` for higher write speed.",
        followUps: ["Why must Replica Sets always contain an odd number of voting members (e.g., 3 or 5, or Arbiter caveats)?", "Compare `readPreference: 'secondaryPreferred'` stale-read hazards vs primary reads."],
      },
      {
        difficulty: "Hard",
        question: "Why does choosing a monotonically increasing Shard Key (`createdAt` or `ObjectId`) overload a single MongoDB Shard despite adding 10 shards?",
        answer: "Range-partitioned sharding keeps consecutive key ranges together on one chunk (`maxKey`). Because every new insert always holds the newest highest timestamp/`ObjectId`, 100% of new inserts route straight onto that single 'hot tail shard' leaving 9 peer shards completely idle!",
        explanation: "Use either a **Hashed Shard Key** (distributes writes uniformly across shards cleanly yet loses targeted range scans) OR a **Compound Shard Key** `{ tenantId: 1, createdAt: 1 }` / `{ highCardinalityKey, ... }` giving both balanced writes AND shard-local range queries.",
        practicalExample: "Also NEVER choose a low-cardinality shard key like `country` (5 values) or `boolean`—creating un-splittable Jumbo Chunks!",
        followUps: ["Compare Targeted Queries (shard key included in `$match`) vs slow Scatter-Gather queries hitting every shard.", "Why are multi-document cross-shard ACID transactions slower than single-document atomic writes cleanly?"],
      },
      {
        difficulty: "Expert",
        question: "How do MongoDB Change Streams rely cleanly on the Replica Set Oplog and Resumability Tokens?",
        answer: "Change Streams tail the replica set's capped `local.oplog.rs` (majority-committed events by default so consumers never react to events later rolled back!), emitting structured change documents each tagged with an opaque `_id` **resume token**. Storing the resume token alongside consumer checkpoints allows restarting cleanly after pod crashes exactly where processing stopped without missing updates.",
        explanation: "Keep oplog retention (`storage.oplogMinRetentionHours` / oplog size) long enough to exceed maximum expected consumer downtime—if oplog rolls past the token, `ChangeStreamHistoryLost` forces a fresh full re-sync.",
        practicalExample: "Syncing MongoDB catalog changes out into Elasticsearch/Redis cleanly via Change Streams avoids fragile application dual-writes.",
        followUps: ["Why do Change Streams require Replica Set initialization even on single-node local dev setups?", "How does WiredTiger document-level concurrency avoid MongoDB 2.x collection-level locking stalls?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover MongoDB modeling, ESR indexes, and Sharding?", answer: "Yes, all 9 modules cover document schema patterns, Aggregation Pipelines, ESR indexing, Replica Set durability, Sharding, and WiredTiger." },
      { question: "Should I pair MongoDB with Node.js and Redis?", answer: "Yes, explore /ai-interview/backend/nodejs and /ai-interview/database/redis alongside MongoDB." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, start Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type architectural explanations silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/database/redis": {
    directAnswer:
      "Redis interviews examine in-memory data structures and distributed caching pitfalls: single-threaded event-loop atomicity vs blocking `KEYS *` scans, Cache Stampede / Penetration / Avalanche mitigations, eviction policies (`allkeys-lru` vs `allkeys-lfu`), RDB vs AOF persistence durability, Streams/Pub-Sub delivery semantics, and Lua/Redlock distributed locking caveats.",
    definition:
      "This Redis track spans 9 modules covering core data types (Strings, Hashes, Lists, Sets, Sorted Sets, HyperLogLog), caching strategies, eviction/TTL, Pub/Sub vs Streams, RDB/AOF durability, Replication/Cluster slots (`16384`), and atomic Lua locking.",
    whyImportant:
      "Misusing `KEYS *` on 10M keys stalls Redis completely for every microservice, while naive distributed locks without fencing tokens allow split-brain double payments under JVM/GC pauses!",
    targetAudience:
      "Backend Engineers, Distributed Systems Developers, High-Throughput API Architects, and SREs.",
    keyTakeaways: [
      "Never run O(N) `KEYS *` or huge unbounded `SMEMBERS` on production Redis—Redis executes commands on one main command thread! Use non-blocking cursor `SCAN` (`HSCAN`, `ZSCAN`) cleanly in batches.",
      "Defend against three caching failures distinctly: **Stampede/Breakdown** (single hot key expires -> singleflight/mutex + early probabilistic refresh), **Penetration** (random missing IDs bypass cache -> cache short null markers or Bloom Filter), **Avalanche** (massive keys expire simultaneously -> add random TTL jitter!).",
      "Use `Sorted Sets (ZSET)` cleanly for real-time leaderboards AND precise Sliding Window Log rate limiting (`ZREMRANGEBYSCORE` + `ZCARD`).",
    ],
    practiceTip: "Pair Redis general rounds with our focused module guide on Redis Caching & Distributed Locks.",
    prepLevels: [
      { level: "Beginner", focus: "Learn core types (String, Hash, List, Set, Sorted Set `ZSET`), TTL expiration (`SET EX`), and basic `INCR` counters." },
      { level: "Fresher / Student", focus: "Explain why Redis is single-threaded yet ultra-fast (RAM + epoll/kqueue multiplexing) and why `KEYS *` blocks everything." },
      { level: "Intermediate", focus: "Solve Cache Stampede, Penetration, and Avalanche; configure `allkeys-lfu` vs `volatile-lru` eviction; pipeline batch commands." },
      { level: "Experienced", focus: "Compare RDB snapshots vs AOF `everysec` fsync vs Hybrid RDB+AOF, Pub/Sub vs Redis Streams Consumer Groups, and Hash Tag cluster slots." },
      { level: "Advanced", focus: "Audit Redlock / `SET NX PX` Lua unlock safety vs monotonically increasing Fencing Tokens under GC pauses, Bigkeys, and `BGSAVE` CoW OOM." },
    ],
    moduleSubtopics: {
      "data-structures": ["Hash memory optimization (listpack)", "Sorted Sets (`ZSET`) skip lists", "HyperLogLog 12 KB distinct count"],
      "caching-strategies": ["Cache-aside stale race fix", "TTL jitter vs Avalanche", "Bloom Filter against Penetration"],
      "distributed-locks": ["Atomic `SET key tok NX PX 5000`", "Lua compare-and-delete check", "Fencing tokens against GC pauses"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why is Redis so fast despite running commands predominantly on a single main thread, and why is running `KEYS *` dangerous in production?",
        answer: "Redis operates purely in RAM (no disk seek latency on reads), uses non-blocking OS I/O multiplexing (`epoll`/`kqueue`) across sockets avoiding context switching and mutex lock contention, and packs compact C data structures cleanly. However, because ONE thread executes commands sequentially, an O(N) `KEYS *` over 20M keys freezes *every* connected app cleanly for seconds until finished—always use `SCAN` incrementally instead!",
        explanation: "Since Redis 6+, threaded socket network I/O parses TCP frames in parallel threads while command execution itself preserves lock-free single-threaded atomicity.",
        practicalExample: "Switching a dashboard admin purge script from `KEYS user:*` to `SCAN 0 MATCH user:* COUNT 500` eliminated sudden 4-second cluster freezes cleanly.",
        followUps: ["What other 'Big Key' commands can quietly freeze Redis main loop (`DEL giant_1M_set` -> use async `UNLINK`!)?", "Compare Pipelining vs Lua Scripts for network round-trip reduction."],
      },
      {
        difficulty: "Medium",
        question: "Distinguish Cache Penetration, Cache Avalanche, and Cache Breakdown (Hot-Key Stampede), and name exact defenses for each.",
        answer: "**Penetration**: malicious/buggy IDs not in DB *nor* cache hit DB every time -> cache empty placeholder TTL (30s) or insert a compact **Bloom Filter**. **Avalanche**: thousands of cached items share identical TTL expiring simultaneously -> add randomized **TTL jitter** + stale fallback. **Breakdown/Stampede**: one mega-hot key expires triggering 5,000 concurrent DB misses -> coalesce rebuilds behind a single **singleflight/mutex lock** or refresh proactively early!",
        explanation: "Separating these three failure shapes cleanly shows immediate distributed caching experience.",
        practicalExample: "Pre-warming flash-sale items with `TTL = 3600 + random(0, 600)` stops Midnight 00:00 database CPU spikes cleanly.",
        followUps: ["Compare `allkeys-lru` vs `allkeys-lfu` vs `volatile-lru` when setting `maxmemory-policy`.", "When using `volatile-lru`, what subtle outage hits if keys lack expiration TTLs (`OOM`)?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Redis Pub/Sub against Redis Streams (`XADD` / `XREADGROUP`) cleanly.",
        answer: "Redis Pub/Sub is fire-and-forget at-most-once broadcast: if a subscriber temporarily restarts or disconnects, ALL messages published meanwhile vanish permanently with no history or consumer load-balancing. Redis Streams (`XADD`) persists an append-only log cleanly supporting historical replay, consumer groups (`XREADGROUP`) sharding work across worker replicas, and `XACK` pending-entry crash recovery!",
        explanation: "Reserve Pub/Sub strictly for ephemeral transient notifications (live WebSocket fan-out across already-connected sockets) and use Streams for reliable task/event pipelines.",
        practicalExample: "Tracking pending un-acknowledged orders via `XPENDING`/`XCLAIM` rescues stuck worker items cleanly after a Kubernetes pod crash.",
        followUps: ["How does Redis HyperLogLog count 100 million unique daily visitors using only ~12 KB memory (`0.81%` std error)?", "How do `ZSET` Sorted Sets power real-time leaderboards in O(log N)?"],
      },
      {
        difficulty: "Hard",
        question: "Compare Redis RDB Snapshots (`BGSAVE`) against AOF (`appendonly`) persistence, and explain why `BGSAVE` can still OOM a host sitting at 60% RAM!",
        answer: "RDB writes compact periodic point-in-time binary dumps cleanly (ultra-fast restarts, yet loses minutes between snapshots), while AOF logs every write operation (`appendfsync everysec` loses at most ~1s—modern Redis 7+ defaults to mixed RDB+AOF rewrite). Crucially, `BGSAVE` calls OS `fork()` relying on Copy-on-Write; under heavy concurrent write load, mutating >50% of memory pages forces Linux to duplicate almost the entire Redis dataset into RAM simultaneously—triggering an OOM kill at 60% nominal RAM!",
        explanation: "Size Redis memory caps to ~50% physical host RAM (or use `no-appendfsync-on-rewrite` carefully) when snapshots/replications run under heavy write churn!",
        practicalExample: "Dedicated Redis cache-only clusters often disable disk persistence (`save \"\"` + `appendonly no`) completely cleanly while pairing replicas for HA.",
        followUps: ["How does Redis Sentinel differ from Redis Cluster (`16384` hash slots)?", "What happens in Redis Cluster multi-key `MGET` across distinct slots unless keys share a Hash Tag `{user:42}:profile`?"],
      },
      {
        difficulty: "Hard",
        question: "Write and critique a safe Redis Distributed Lock (`SET NX PX` + Lua unlock)—and explain why TTL locks STILL aren't safe without Fencing Tokens under long GC pauses!",
        answer: "Acquire locks atomically with unique random token `SET lock_key $uuid NX PX 10000`, and release ONLY via an atomic Lua script checking `if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end` (so a slow Client A waking late never deletes Client B's newly acquired lock!). Even then, if Client A freezes in a 15-second JVM GC pause right before writing to storage, its lock expired silently—letting Client B acquire cleanly while Client A wakes up and overwrites B's data unless storage validates a monotonically increasing **Fencing Token**!",
        explanation: "Remember Martin Kleppmann's distributed systems rule: leases/locks protect efficiency, while monotonic fencing tokens + DB versioning guarantee true correctness!",
        practicalExample: "Using lock for efficiency deduplication + Postgres `WHERE version = $expected` optimistic guard guarantees strict correctness even across GC/network pauses.",
        codeExample: {
          language: "lua",
          title: "Atomic Compare-And-Delete Lua Unlock Script",
          code: `if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
else
  return 0
end`,
        },
        followUps: ["Why can't naive `GET lock_key` followed by client-side `DEL lock_key` safely unlock without Lua?", "Why did Martin Kleppmann critique Redlock across non-synchronized wall-clock jumps?"],
      },
      {
        difficulty: "Expert",
        question: "Explain how Redis Cluster routes keys across 16,384 hash slots cleanly (`CRC16(key) % 16384`), and what breaks with multi-key Lua/Transactions.",
        answer: "Redis Cluster divides keyspace cleanly across 16,384 slots distributed across master shards. Clients cache slot-to-node maps locally (`MOVED` redirects on topology resharding). Because multi-key operations (`MGET`, `RENAME`, Lua `EVAL`, `MULTI/EXEC`) require all keys on ONE node, Redis returns `CROSSSLOT Keys in request don't hash to the same slot` unless callers wrap shared tenant/entity portions in curly-brace **Hash Tags** (`user:{42}:cart`, `user:{42}:session` hash identically on `'42'`).",
        explanation: "Avoid slapping broad global Hash Tags (`{global}:*`) everywhere or all data lands on 1 single overwhelmed cluster shard!",
        practicalExample: "Tagging per-user rate limit buckets `{user_id}` lets sliding-window Lua scripts touch two keys safely inside Redis Cluster.",
        followUps: ["Compare `WAIT` command durability in async Redis replication.", "What triggers `MOVED` vs transient `ASK` cluster redirections mid-resharding?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Redis Cache Stampedes, Lua Locks, and Cluster?", answer: "Yes, plus a focused subtopic guide at /ai-interview/database/redis/caching-distributed-locks." },
      { question: "Are Redis data structures like Sorted Sets and Streams tested?", answer: "Yes, all 9 modules span Strings/Hashes/ZSETs, HyperLogLog, caching patterns, RDB/AOF, Sentinel/Cluster, and locks." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, try Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I answer silently without audio?", answer: "Yes, switch to Text-Only Mode cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/database/administration": {
    directAnswer:
      "Database Administration (DBA) interviews test production reliability under failure: Point-in-Time Recovery (PITR) testing vs logical dumps, Replication lag and automated HA failover/fencing against split-brain, RBAC least-privilege & encryption at rest/in-transit, connection exhaustion & lock-tree triage, and capacity growth planning.",
    definition:
      "This Database Administration track covers 9 modules spanning instance tuning, IAM/RBAC permissions, backup & verified PITR recovery, replication topologies, observability/wait-event diagnostics, security auditing, capacity planning, and HA failover.",
    whyImportant:
      "Untested backups aren't backups—DBA interviews distinguish operators who verify restores via RTO/RPO drills and isolate blocking lock chains rapidly from simple GUI clickers.",
    targetAudience:
      "Database Administrators (PostgreSQL/MySQL/Oracle/SQL Server), Cloud DBREs (Database Reliability Engineers), and Lead SREs.",
    keyTakeaways: [
      "Always pair physical base snapshots + continuous archived WAL/Binlog shipping to hit near-zero RPO Point-in-Time Recovery (`recovery_target_time`)—and automate restore drills regularly!",
      "Configure `lock_timeout` and `statement_timeout` around automated migrations cleanly so an idle analytical query doesn't block all application writers behind an unfulfilled `ACCESS EXCLUSIVE` queue!",
      "Separate admin/migration roles cleanly from least-privilege application read/write roles with TLS verification and rotating secrets.",
    ],
    practiceTip: "When given a production slow-DB scenario aloud, follow: Lock/Blocked Check (`pg_stat_activity`/processlist) -> Active Query/CPU/IOPS -> Wait Events -> Connection Pool saturation -> Safe Mitigation!",
    prepLevels: [
      { level: "Beginner", focus: "Learn logical (`pg_dump`/`mysqldump`) vs physical backups, user `GRANT`/`REVOKE` least privilege, and disk space monitoring." },
      { level: "Fresher / Student", focus: "Explain RPO vs RTO targets, full vs incremental backups, read replicas, and basic lock contention." },
      { level: "Intermediate", focus: "Set up Point-in-Time Recovery (PITR) via WAL/Binlog archiving, SSL/TLS enforcement, slow-query log analysis, and PgBouncer/ProxySQL." },
      { level: "Experienced", focus: "Diagnose lock-queue starvation (`lock_timeout`), Patroni/Orchestrator HA fencing preventing split-brain, and zero-downtime migrations." },
      { level: "Advanced", focus: "Design multi-region DR drills, IOPS/NVMe/buffer cache sizing capacity models, autovacuum/bloat governance, and compliance audit trails." },
    ],
    moduleSubtopics: {
      "backup-and-recovery": ["Logical dumps vs Physical snapshot + WAL/Binlog", "PITR `recovery_target_time` drills", "RTO/RPO verification"],
      "high-availability": ["Consensus HA (Patroni/etcd) fencing", "Preventing split-brain dual primaries", "Synchronous vs async standby trade-offs"],
      "performance-tuning": ["Lock-queue starvation (`statement_timeout`/`lock_timeout`)", "IOPS vs CPU vs Memory bottlenecks", "Wait event profiling"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare logical backups (`pg_dump` / `mysqldump`) against physical filesystem snapshots + continuous WAL/Binlog archiving.",
        answer: "Logical dumps export SQL/DDL statements—portable cleanly across minor/major engine versions and handy for restoring one single dropped table, yet slow to restore cleanly at multi-terabyte scale and limited strictly to snapshot start time. Physical base backups + archived WAL/Binlogs replay exact binary blocks rapidly and support granular **Point-in-Time Recovery (PITR)** up to the exact second before an accidental `DROP TABLE`!",
        explanation: "Never keep backups inside the same storage volume/region cleanly—store immutable cross-region encrypted copies and verify restore integrity automatically!",
        practicalExample: "Recovering cleanly to `14:02:18 UTC` right before an un-where-claused `DELETE FROM customers;` runs only works via PITR WAL replay, never nightly SQL dumps.",
        followUps: ["Why can an untested backup turn into an empty corrupt archive during a real P1 outage?", "Define RTO and RPO cleanly in recovery SLA design."],
      },
      {
        difficulty: "Medium",
        question: "How does a simple fast `ALTER TABLE` waiting behind one long analytical `SELECT` cause a complete site-wide outage cleanly called 'Lock Queue Pileup'?",
        answer: "In PostgreSQL/MySQL, even a millisecond metadata DDL like `ALTER TABLE ADD COLUMN` requires a brief `ACCESS EXCLUSIVE` / Metadata Lock. If a 10-minute BI `SELECT` already holds a shared lock, the `ALTER` queues waiting for it—AND EVERY SUBSEQUENT `SELECT`/`INSERT`/`UPDATE` arrives *behind* that waiting `ALTER`, hanging the entire website cleanly within seconds!",
        explanation: "Always enforce `SET lock_timeout = '2s'` cleanly around DDL migrations inside retry wrappers (retry gently until acquiring cleanly without stalling live web traffic!).",
        practicalExample: "Wrapping CI migrations inside a 2-second `lock_timeout` + exponential retry backoff eliminates sudden Tuesday morning deploy blackouts permanently.",
        codeExample: {
          language: "sql",
          title: "Safe DDL Lock Timeout Guard",
          code: `SET lock_timeout = '2000ms';
SET statement_timeout = '30000ms';
ALTER TABLE users ADD COLUMN preferences jsonb;`,
        },
        followUps: ["How do you inspect and safely terminate a runaway blocker (`pg_terminate_backend` vs `pg_cancel_backend`)?", "Compare `pg_cancel_backend` (gentle query cancel) vs `pg_terminate_backend` (kills session cleanly)."],
      },
      {
        difficulty: "Medium",
        question: "Explain how automatic High Availability failover systems (like Patroni + etcd/Consul) prevent Split-Brain dual primaries.",
        answer: "Distributed HA orchestrators bind primary ownership to a consensus leader-lock lease inside an odd-node Raft/etcd cluster cleanly separate from the DB nodes. If the old Primary suffers network partition or stalls, its TTL lease expires (or gets fenced via watchdog/STONITH) BEFORE majority nodes promote the healthiest replica—blocking two disconnected primaries from accepting divergent client writes simultaneously!",
        explanation: "Naive VIP ping scripts without quorum consensus cause dangerous dual-primary split-brain splits where both nodes accept conflicting orders.",
        practicalExample: "Pairing Patroni Linux watchdog + HAProxy `/primary` health check automatically drains stale primaries cleanly on sub-30s failovers.",
        followUps: ["Why should synchronous commit quorum failover still monitor RPO vs availability trade-offs if BOTH standbys go unreachable?", "How do read-only replica connection strings switch safely during promotions?"],
      },
      {
        difficulty: "Hard",
        question: "How do you triage a sudden database CPU spike to 99% within the first 2 minutes without blindly restarting the server?",
        answer: "1) Query live session stats (`pg_stat_activity` / `SHOW PROCESSLIST`) grouped by state, wait event, and normalized SQL hash—spot immediately whether 200 sessions run the same brand-new unindexed query (`Seq Scan`), wait on a single lock blocker (`Lock:relation`), or spin on connections; 2) Correlate recent deploy timestamps/pg_stat_statements plan flips; 3) Stabilize cleanly by throttling callers, creating missing `CONCURRENTLY` indexes, or terminating blocking loops cleanly (avoid hard restarts that wipe warm Buffer Pools and trigger slow crash recovery!).",
        explanation: "Blindly rebooting a hot database clears RAM Buffer Caches AND runs minutes-long crash recovery while queued app servers immediately slam it again on boot!",
        practicalExample: "Seeing 150 identical `active` queries scanning missing index columns lets you drop a `CONCURRENTLY` index in 20 seconds without losing a byte.",
        followUps: ["Compare CPU saturation caused by bad query plans vs IOPS wait saturation (`IO:DataFileRead`).", "What does `pg_stat_statements` reveal cleanly over raw slow-query text logs?"],
      },
      {
        difficulty: "Hard",
        question: "Outline least-privilege RBAC and network security isolation for production application databases.",
        answer: "Run databases inside private subnets with zero public internet ingress (TLS `verify-full` + VPC Security Groups permitting ONLY app/bastion SGs), isolate dedicated users: read/write **App Role** (CRUD only—NO `CREATE`/`DROP`/`SUPERUSER`), dedicated **Migration Role** (runs CI DDL only), **Read-Only Analytics Role** (throttled on dedicated read replica), rotate secrets via IAM/Vault, and enable DDL + failed-auth audit logging (`pgaudit`).",
        explanation: "Denying DDL rights (`DROP TABLE` / `ALTER`) to the web app role severely limits blast radius even if an ORM bug or credential leak hits.",
        practicalExample: "Routing Metabase/Looker BI users exclusively to a resource-capped Read Replica role prevents massive BI cross-joins from taking down checkout transactions.",
        followUps: ["Why should Row-Level Security (RLS) be evaluated alongside connection pooling caveats (`SET LOCAL role/tenant`)?", "Compare KMS Transparent Data Encryption (TDE) at storage vs application-level field encryption."],
      },
      {
        difficulty: "Expert",
        question: "Walk through database capacity planning cleanly for a service expecting 10x write growth over 18 months.",
        answer: "Measure current baseline growth across active working-set RAM (does hot B-Tree index fit inside `shared_buffers`/`innodb_buffer_pool_size`?), peak IOPS/write-throughput (`WAL`/`Redo` MB/s), Connection concurrency, and Table/Bloat sizes. Partition massive log tables early by time cleanly for cheap `DROP PARTITION` archival, introduce PgBouncer pooling + Read Replicas for reads, archive cold data to S3/Iceberg, and schedule failover/vertical-tier cutover BEFORE hitting 70% IOPS or disk ceiling!",
        explanation: "Once the active B-Tree working set exceeds RAM cache capacity, latency degrades discontinuously non-linearly from microseconds to random SSD seek milliseconds!",
        practicalExample: "Moving 80% stale historical audit logs out into time-partitioned object storage shrinks active OLTP database size cleanly before needing risky horizontal sharding.",
        followUps: ["What breaks when vertical scaling finally hits maximum cloud NVMe IOPS caps (`read replicas`, `functional partitioning`, `Vitess/Citus`)?", "Explain connection pooling memory math: `max_connections` x per-backend overhead + `work_mem` concurrency."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover PITR backups, HA fencing, and lock-timeout safety?", answer: "Yes, all 9 DBA modules cover installation, RBAC security, PITR recovery, replication HA, wait-event tuning, and capacity planning." },
      { question: "Should I practice PostgreSQL and MySQL tracks too?", answer: "Yes, explore engine-specific internals at /ai-interview/database/postgresql and /mysql." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type operational troubleshooting playbooks silently?", answer: "Yes, use Text-Only Mode cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and expected answers." },
    ],
  },

  // =========================================================================
  // TESTING & QA (6)
  // =========================================================================
  "/ai-interview/testing/manual-testing": {
    directAnswer:
      "Manual QA & Software Testing interviews examine structured defect prevention beyond ad-hoc clicking: SDLC vs STLC phases, Test Design Techniques (Equivalence Partitioning, Boundary Value Analysis, Decision Tables, State Transition), Severity vs Priority triage, Smoke vs Sanity vs Regression suites, Verification vs Validation, and actionable bug reports.",
    definition:
      "This Manual Testing track covers 8 modules spanning testing principles (7 principles), SDLC/STLC, test case design techniques, bug lifecycle & triage, functional/non-functional regression, integration/system testing, and Agile exploratory testing.",
    whyImportant:
      "Even automated teams fail when engineers test redundant middle-range inputs while missing exact boundary conditions, permission matrices, or clear reproduction steps.",
    targetAudience:
      "QA Analysts, Manual Testers transitioning to SDET, Product QA Specialists, and Freshers entering Software Testing.",
    keyTakeaways: [
      "Always pair Boundary Value Analysis (min-1, min, min+1, max-1, max, max+1) with Equivalence Partitioning cleanly to catch off-by-one bugs with minimal test cases.",
      "Distinguish **Severity** (technical impact on system/customer, set by QA) from **Priority** (business urgency to fix first, driven by Product/Engineering)—give opposite examples cleanly!",
      "Keep tests aligned cleanly with the 7 Testing Principles: exhaustive testing is impossible, defects cluster, pesticide paradox requires rotating fresh tests, and early shift-left saves 10x cost.",
    ],
    practiceTip: "Pair Manual QA cleanly with API Testing (/ai-interview/testing/api-testing) and Playwright or Selenium automation tracks.",
    prepLevels: [
      { level: "Beginner", focus: "Learn Verification vs Validation, Smoke vs Sanity vs Regression, and clear bug report anatomy (Steps/Expected/Actual/Logs)." },
      { level: "Fresher / Student", focus: "Apply Equivalence Partitioning & Boundary Value Analysis on real age/amount fields, and distinguish Severity vs Priority cleanly." },
      { level: "Intermediate", focus: "Design Decision Tables & State Transition tests cleanly (e.g., Order Pending -> Paid -> Cancelled -> Refunded) and traceability matrices." },
      { level: "Experienced", focus: "Plan Risk-Based Testing across release crunches, exploratory session charters, cross-browser/network edge matrices, and Agile Shift-Left." },
      { level: "Advanced", focus: "Build release go/no-go quality gates, defect-leakage RCA metrics, test data privacy hygiene, and QA/SDET hybrid strategies." },
    ],
    moduleSubtopics: {
      "test-case-design": ["Equivalence Partitioning", "Boundary Value Analysis (off-by-one)", "Decision Tables & State Transitions"],
      "bug-reporting-and-tracking": ["Severity vs Priority quadrants", "Reproducibility + network/console logs", "Root-cause Defect Lifecycle"],
      "functional-and-regression-testing": ["Smoke vs Sanity vs Regression", "Risk-based selective regression", "Exploratory charter testing"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Give concrete examples of High Severity + Low Priority AND Low Severity + High Priority defects cleanly.",
        answer: "**Severity** measures technical damage to the application; **Priority** measures business urgency to schedule the fix. Example of High Severity / Low Priority: crashing completely on an obscure legacy printer-driver config used by 0.01% of users; High Priority / Low Severity: misspelling the company brand logo or CTA button text directly on the main marketing homepage!",
        explanation: "Never treat Severity and Priority as synonyms—explaining both quadrants proves crisp release-triage judgment.",
        practicalExample: "During an e-commerce release freeze, fixing a 500 error in an admin-only yearly archive page waits behind fixing a broken promo-code banner visible to 100% of shoppers.",
        followUps: ["Compare Verification ('Are we building the product right?' static reviews) with Validation ('Are we building the right product?' dynamic execution).", "When should you run Smoke vs Sanity vs full Regression?"],
      },
      {
        difficulty: "Medium",
        question: "Apply Equivalence Partitioning and Boundary Value Analysis cleanly to a discount field accepting integers from `10` to `100` inclusive.",
        answer: "Equivalence Partitioning divides inputs into 3 classes: Invalid Low (`< 10`), Valid (`10..100`), Invalid High (`> 100`) plus non-numeric/null types. Boundary Value Analysis targets exact edges where `<=` vs `<` bugs hide cleanly: test `9`, `10`, `11` on the lower boundary and `99`, `100`, `101` on the upper boundary!",
        explanation: "Combining both catches almost every range/off-by-one defect across 6–8 sharp test cases instead of running 100 pointless random numbers inside `15..85`.",
        practicalExample: "Discovering `if (discount < 100)` silently rejects valid maximum `100%` coupons until caught cleanly by BVA edge testing.",
        followUps: ["How would you build a State Transition test diagram for Login Lockout after 3 failed passwords?", "What does the 'Pesticide Paradox' mean for stagnant regression suites?"],
      },
      {
        difficulty: "Medium",
        question: "Contrast Smoke Testing and Sanity Testing with exact Agile CI release timing.",
        answer: "**Smoke Testing** runs a broad, shallow check over core end-to-end happy paths (app boots, login succeeds, checkout opens) immediately after every new build to reject broken builds fast ('does it catch fire?'). **Sanity Testing** is a narrow, deep manual/targeted check around ONE specific patched bug or sub-feature after receiving a hotfix before signing off release.",
        explanation: "Smoke tests automate cleanly into every CI PR build; Sanity verifies targeted surgical fixes cleanly without re-running multi-hour full suites needlessly.",
        practicalExample: "Right after patching a tax-rounding defect on checkout, Sanity verifies 8 tax scenarios narrowly rather than clicking every unrelated profile setting screen.",
        followUps: ["Compare Retesting (verifying the failed defect now passes) vs Regression Testing (ensuring fixes didn't break unrelated untouched modules).", "How do you decide what belongs in a fast Smoke suite?"],
      },
      {
        difficulty: "Hard",
        question: "Why does relying strictly on pre-written scripted test cases miss critical real-world bugs, and how does Exploratory Testing fill that gap?",
        answer: "Scripted suites check ONLY previously imagined requirements cleanly—so unexpected user sequences (double-clicking Pay during slow 3G, switching browser tabs mid-OAuth, invalid clipboard Unicode, browser Back button mid-wizard) slip past. Structured Exploratory Testing assigns timed session charters (`45 min testing cart concurrency + Back button edge cases`) combining simultaneous test design and execution.",
        explanation: "Pair session notes and Chrome DevTools Network/Console HAR logs with every exploratory session so discovered defects stay reproducible!",
        practicalExample: "Hitting Back -> Refresh right after 3DS payment confirmation uncovered duplicate order generation invisible to happy-path scripts.",
        followUps: ["How do you inspect browser Network HAR logs & Console errors to write developer-ready bug reports instead of 'page didn't work'?", "Compare White-box vs Black-box vs Grey-box testing cleanly."],
      },
      {
        difficulty: "Hard",
        question: "When QA gets only 4 hours to test a large release before launch instead of 2 days, how do you execute Risk-Based Testing systematically?",
        answer: "Rank features cleanly by `Risk = Likelihood of Breakage (touching shared core code/complex diffs) x Business Impact (revenue/auth/security)`. Execute 100% of Priority-1 critical flows (auth, payments, high-churn PR diffs + integration APIs) thoroughly first, defer low-risk static cosmetic areas, and communicate exact explicit un-tested residual risk cleanly to stakeholders before sign-off!",
        explanation: "QA doesn't own silent sign-off miracles under shrunk timelines—transparently documenting coverage + residual risk lets Product make informed Go/No-Go decisions.",
        practicalExample: "Checking `git diff` touched files highlights checkout webhooks while skipping untouched static Terms pages cleanly.",
        followUps: ["What is Defect Leakage vs Defect Removal Efficiency (DRE)?", "How do QA teams test third-party webhook/timeout failure modes before live outages happen?"],
      },
      {
        difficulty: "Expert",
        question: "Design a multi-state Permission & Decision Table test strategy cleanly for a role-based Document Approval workflow without generating 500 repetitive cases.",
        answer: "Build a concise Decision Table pairing conditions (`Role: Viewer/Editor/Admin` x `Doc State: Draft/Pending/Locked` x `Ownership: Self/Other`) to exact Expected Rules, then apply **Pairwise / Orthogonal Array (All-Pairs) combinatorial reduction** cleanly across independent environmental factors (OS x Browser x Locale) so high-risk business logic gets exhaustive coverage while environmental combinations stay minimal and high-signal.",
        explanation: "Testing API authorization matrices directly at the HTTP/backend layer (`200` vs `403`) runs 100x faster than clicking every permutation slowly inside UI forms!",
        practicalExample: "Covering 3 Roles x 4 States x 3 Actions cleanly in an API test table plus 3 targeted Playwright UI checks catches permission leaks completely in seconds.",
        followUps: ["What security/accessibility checks should Manual QA verify alongside functional UI workflows?", "Explain how Shift-Left QA participates inside PR design reviews BEFORE code is even merged."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover BVA, Equivalence Partitioning, and Severity vs Priority?", answer: "Yes, all 8 modules cover testing principles, STLC, test design techniques, triage, regression, and Agile exploratory workflows." },
      { question: "Should Manual QA candidates also explore Automation & API tracks?", answer: "Yes—check /ai-interview/testing/api-testing, /selenium, and /playwright." },
      { question: "Is Question 1 free without login?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type test cases silently?", answer: "Yes, Text-Only Mode runs with zero mic or camera setup." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/testing/selenium": {
    directAnswer:
      "Selenium Automation interviews evaluate resilient UI framework design over fragile sleeps: W3C WebDriver architecture, Implicit vs Explicit vs Fluent waits (and NEVER mixing Implicit + Explicit!), CSS vs relative XPath locators, avoiding `StaleElementReferenceException`, Page Object Model (POM) discipline, TestNG/JUnit parallel `ThreadLocal` WebDriver safety, and Selenium Grid.",
    definition:
      "This Selenium track covers 8 modules spanning WebDriver W3C protocol, CSS/XPath selector craft, synchronization waits, Page Object Model, TestNG/JUnit frameworks, parallel `ThreadLocal` drivers, headless/Grid CI, and flaky-test fixes.",
    whyImportant:
      "Brittle `Thread.sleep(5000)` waits, static un-synchronized `WebDriver` instances breaking parallel runs, and chained `//div[3]/span[1]` XPaths sink Selenium automation suites fast.",
    targetAudience:
      "QA Automation Engineers, Java/Python SDETs, Enterprise Regression Engineers, and Candidates transitioning into UI Automation.",
    keyTakeaways: [
      "NEVER mix Implicit Wait (`implicitlyWait`) and Explicit Wait (`WebDriverWait`) in the same session—different drivers combine timeouts unpredictably!",
      "Wrap `WebDriver` in `ThreadLocal<WebDriver>` when running parallel TestNG/JUnit suites so concurrent tests never hijack each other's browser windows cleanly!",
      "Keep assertions STRICTLY inside Test classes rather than inside Page Object methods—Page Objects model page actions and state cleanly (`return NextPage`), while Tests own pass/fail assertions!",
    ],
    practiceTip: "Compare Selenium W3C HTTP WebDriver sessions cleanly against Playwright CDP/bi-di auto-waiting!",
    prepLevels: [
      { level: "Beginner", focus: "Learn WebDriver `findElement` vs `findElements` (throws vs empty list!), ID/Name/CSS vs XPath, and `click`/`sendKeys`." },
      { level: "Fresher / Student", focus: "Explain `driver.close()` vs `driver.quit()`, handling `<select>` Dropdowns, Alerts, Frames (`switchTo().frame`), and Windows." },
      { level: "Intermediate", focus: "Eliminate `Thread.sleep` via `WebDriverWait` + `ExpectedConditions`, CSS vs XPath axis selectors, and Page Object Model." },
      { level: "Experienced", focus: "Solve `StaleElementReferenceException`, parallel `ThreadLocal<WebDriver>` safety, `Actions` / Shadow DOM, and Screenshots on failure listeners." },
      { level: "Advanced", focus: "Scale Selenium Grid 4 Docker containers cleanly in CI, Chrome DevTools BiDi network interception, and data-driven API-seeded setup." },
    ],
    moduleSubtopics: {
      "locators": ["CSS (`[data-testid='...']`) vs XPath axes", "Handling dynamic IDs & Shadow DOM", "`findElement` vs `findElements`"],
      "waits-and-synchronization": ["Why `Thread.sleep` flakes CI", "Never mixing Implicit + Explicit waits", "FluentWait polling & ignoring exceptions"],
      "framework-design": ["Page Object Model separation", "`ThreadLocal<WebDriver>` parallel safety", "TestNG/JUnit retry & listeners"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `driver.findElement()` and `driver.findElements()`, and contrast `driver.close()` vs `driver.quit()`.",
        answer: "`findElement()` returns the first matching `WebElement` or immediately throws `NoSuchElementException`, whereas `findElements()` returns a `List<WebElement>` (returning an empty list safely if absent—useful for asserting non-existence without exceptions!). Meanwhile `driver.close()` closes ONLY the currently focused tab/window, whereas `driver.quit()` terminates ALL browser windows and cleanly closes the WebDriver background process!",
        explanation: "Forgetting `driver.quit()` inside `@AfterMethod` / `@AfterEach` leaves orphaned `chromedriver` processes exhausting CI runner memory.",
        practicalExample: "Verifying a deleted item vanished cleanly uses `assertTrue(driver.findElements(itemLocator).isEmpty())` rather than catching `NoSuchElementException`.",
        followUps: ["Compare absolute XPath (`/html/body/div[2]...`) vs relative CSS selectors (`[data-testid='checkout-btn']`).", "How do you switch back cleanly out of an `<iframe>` (`switchTo().defaultContent()`)?"],
      },
      {
        difficulty: "Medium",
        question: "Why does Selenium explicitly warn against mixing `implicitlyWait` and `WebDriverWait` (Explicit Wait) together?",
        answer: "Implicit Wait configures a global driver polling wait inside the browser driver for every DOM lookup, whereas Explicit Wait (`WebDriverWait`) polls client-side repeatedly calling `findElement` inside `ExpectedConditions` (like `invisibilityOfElement`). Mixing a 10s Implicit Wait inside a client loop checking non-existence causes hidden multiplied wait stalls (e.g., 15s–20s!)—set Implicit Wait to `0` and rely purely on Explicit/Fluent Waits!",
        explanation: "Using zero Implicit Wait also fails immediately during negative checks (`element should NOT exist`) instead of hanging 10 seconds every time.",
        practicalExample: "Replacing 10s Implicit Wait + `ExpectedConditions` cleanly with Explicit Waits cut negative test runtime by 70%.",
        codeExample: {
          language: "java",
          title: "Safe Explicit Wait Without Thread.sleep",
          code: `WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
WebElement submit = wait.until(
    ExpectedConditions.elementToBeClickable(By.cssSelector("[data-testid='pay-btn']"))
);
submit.click();`,
        },
        followUps: ["Compare Explicit `WebDriverWait` vs `FluentWait` custom polling & ignored exception sets.", "Why does `Thread.sleep(3000)` still flake on overloaded CI runners while slowing fast local runs?"],
      },
      {
        difficulty: "Medium",
        question: "What causes `StaleElementReferenceException` in React/Angular apps, and how do you eliminate it reliably?",
        answer: "`StaleElementReferenceException` throws when Selenium captures a reference (`WebElement el = driver.findElement(...)`) BEFORE JavaScript re-renders or replaces that DOM subtree (e.g., React unmounts/remounts a filtered table row), leaving the old element UUID detached when `.click()` runs afterward.",
        explanation: "Fix cleanly by storing fresh `By` locator descriptions inside Page Objects rather than caching stale `WebElement` references across state transitions (avoiding stale `@FindBy` pitfalls unless re-queried via FluentWait `ignoring(StaleElementReferenceException.class)`).",
        practicalExample: "Typing a search query re-renders the results list; re-locating `By.cssSelector(...)` right before clicking the refreshed result eliminates staleness completely.",
        followUps: ["Why can caching `@FindBy` fields with `PageFactory` still throw `StaleElement` under dynamic AJAX updates?", "How do you click an element obscured by a sticky header (`ElementClickInterceptedException`) properly without abusing JavaScript `.click()`?"],
      },
      {
        difficulty: "Hard",
        question: "Why does storing `public static WebDriver driver;` break parallel TestNG/JUnit suites, and how does `ThreadLocal` solve it cleanly?",
        answer: "A shared `static WebDriver` field lets Thread 1 (`CheckoutTest`) overwrite or `.quit()` the browser reference while Thread 2 (`LoginTest`) sits mid-test—causing `NoSuchSessionException` and random cross-test browser chaos! Wrapping `private static final ThreadLocal<WebDriver> tlDriver = new ThreadLocal<>();` isolates an independent browser session per parallel execution thread—with mandatory `tlDriver.remove()` in `@AfterMethod` cleanup.",
        explanation: "Calling `.remove()` prevents memory leaks on reused threadpool workers cleanly.",
        practicalExample: "Scaling a 200-test regression suite from 45 minutes serial down to 8 minutes cleanly across 6 parallel Grid containers with `ThreadLocal<WebDriver>`.",
        followUps: ["How does Selenium 4's W3C WebDriver protocol simplify cross-browser Grid 4 stability compared to JSON Wire Protocol?", "Compare `WebDriver` headless Chrome vs Docker Selenium Grid containers."],
      },
      {
        difficulty: "Hard",
        question: "Design clean Page Object Model (POM) boundaries—why shouldn't Page Objects contain JUnit/TestNG `Assert` assertions directly?",
        answer: "Page Objects encapsulate UI locators and cohesive user behaviors (`loginPage.submitCredentials(u, p)` returning `DashboardPage`), keeping DOM updates localized to one file; keeping `Assert` statements strictly in Test classes keeps Page Objects reusable across negative & positive scenarios (`login expecting error` vs `login expecting dashboard`) cleanly following Single Responsibility Principle.",
        explanation: "Also use API requests (`RestAssured`) to seed test data (users, carts) in `<200ms` before opening the UI only for actual end-to-end verification—avoiding slow brittle UI-click setup!",
        practicalExample: "Seeding test orders directly via backend REST API instead of clicking 8 registration/cart pages cut Selenium suite flakiness and duration in half.",
        followUps: ["Compare UI-level login per test vs injecting valid session cookies/storage cleanly via WebDriver before navigating.", "How does `JavascriptExecutor` interact with closed Shadow DOM vs Selenium 4 `.getShadowRoot()`?"],
      },
      {
        difficulty: "Expert",
        question: "How do you diagnose and prevent `Flaky` CI failures cleanly rather than blindly slapping `IRetryAnalyzer` max=3 retries across every test?",
        answer: "Blindly retrying failing tests 3 times hides subtle app race conditions AND triples failing build durations! Audit flakiness systematically: 1) Attach automatic failure screenshots, browser console errors, and Network logs via TestNG `ITestListener`; 2) Isolate non-deterministic wait animations/fonts and shared mutable DB users (give every parallel test its own fresh API-seeded tenant/user!); 3) Quarantine chronically flaky E2E checks behind dashboards + fix root timing rather than hiding failures behind infinite retries.",
        explanation: "Shared static test credentials (`testuser@example.com`) colliding across 4 parallel CI runners are one of the #1 hidden sources of 'mystery' Selenium flakes!",
        practicalExample: "Generating unique UUID emails (`test+${uuid}@...`) via API fixtures per test worker removed 90% of parallel cart collisions instantly.",
        followUps: ["Compare Playwright's single WebSocket bi-directional protocol vs Selenium's HTTP request-per-command architecture cleanly.", "How does Selenium BiDi API enable network interception and console log listeners in Selenium 4+?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover WebDriver waits, POM, and ThreadLocal parallelism?", answer: "Yes, all 8 modules span W3C WebDriver, CSS/XPath, Explicit/Fluent waits, StaleElement handling, POM, TestNG/JUnit, and Grid CI." },
      { question: "Should I compare Selenium with Playwright and Cypress too?", answer: "Yes, explore /ai-interview/testing/playwright and /ai-interview/testing/cypress alongside Selenium." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type test-framework answers silently?", answer: "Yes, Text-Only Mode runs completely without microphone access." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/testing/playwright": {
    directAnswer:
      "Playwright Testing interviews evaluate modern reliability features over legacy WebDriver hacks: actionability auto-waiting & web-first assertions, user-facing locators (`getByRole`, `getByLabel`), cheap isolated `BrowserContext` sessions + `storageState` auth reuse, built-in `page.route()` network mocking, Trace Viewer time-travel debugging, and CI sharding.",
    definition:
      "This Playwright track covers 8 structured modules spanning Browser/Context/Page isolation, role-based accessible locators, auto-waiting assertions, fixtures (`test.extend`), APIRequestContext hybrid tests, parallel sharding, network interception, and trace CI workflows.",
    whyImportant:
      "Playwright eliminates almost every classic E2E flake *only if* engineers stop writing manual `waitForTimeout(2000)` or CSS nth-child selectors and adopt `BrowserContext`, web-first `expect(locator)`, and `storageState`!",
    targetAudience:
      "Modern QA / SDET Engineers, Full-Stack JS/TS Developers, Frontend Platform Engineers, and Accessibility QA Leads.",
    keyTakeaways: [
      "Prefer accessible role locators (`page.getByRole('button', { name: 'Pay' })`) + **Web-First Assertions** (`await expect(toast).toBeVisible()`) over `page.waitForTimeout()` or static `.isVisible()` instant checks!",
      "Understand Playwright's 3-tier hierarchy: ONE heavy `Browser` launch -> lightweight isolated `BrowserContext` per test (~few ms, zero cookie leaks) -> `Page` tabs!",
      "Reuse login state across suites cleanly via a Setup project saving `storageState` JSON instead of submitting slow UI login forms 100 times!",
    ],
    practiceTip: "Pair Playwright rounds with our focused module guide on Playwright Locators & Auto-Waiting.",
    prepLevels: [
      { level: "Beginner", focus: "Learn `Browser` vs `BrowserContext` vs `Page`, auto-waiting clicks, and user-facing `getByRole`/`getByLabel`/`getByTestId`." },
      { level: "Fresher / Student", focus: "Explain why `await expect(loc).toHaveText(...)` retries cleanly unlike instant `expect(await loc.textContent())` snapshots." },
      { level: "Intermediate", focus: "Authenticate once via Setup `storageState` projects, intercept/mock APIs via `page.route()`, and use `request` API fixtures." },
      { level: "Experienced", focus: "Write reusable `test.extend()` Page Object fixtures, handle popups/downloads/multi-tab `BrowserContext` roles (buyer + seller!), and inspect Traces." },
      { level: "Advanced", focus: "Shard parallel suites across CI matrices (`--shard=1/4` + blob merge reports), run `@axe-core/playwright` WCAG gates, and avoid third-party flakes cleanly." },
    ],
    moduleSubtopics: {
      "browser-and-context-management": ["Single Browser vs isolated `BrowserContext`", "Multi-user Buyer/Seller tabs", "`storageState` auth caching"],
      "locators-and-assertions": ["Strict mode enforcement", "`getByRole` ARIA matching", "Web-first auto-retrying `expect()`"],
      "network-interception": ["`page.route` deterministic failure testing", "Modifying responses via `route.fetch()`", "HAR recording replay"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare Playwright's `Browser`, `BrowserContext`, and `Page`, and why does `BrowserContext` unlock blazing fast test isolation?",
        answer: "`Browser` is the heavyweight launched browser binary process; `BrowserContext` is an ultra-cheap incognito-like isolated profile holding completely separate cookies, localStorage, and cache spinning up in milliseconds; `Page` is an individual tab inside a context. Running every test in a fresh `BrowserContext` guarantees zero leaked auth/state between parallel tests without paying full browser launch cost!",
        explanation: "Because contexts cost milliseconds, you can even spin up TWO independent `BrowserContext`s in *one* test (e.g., Admin editing permissions while Customer verifies real-time UI sync simultaneously!).",
        practicalExample: "Testing collaborative chat or Stripe admin vs customer checkout cleanly inside one single Playwright file using two independent contexts.",
        followUps: ["How does Playwright communicate with browsers via persistent WebSocket connections vs Selenium's HTTP request-per-action?", "Which browser engines does Playwright execute natively (Chromium, WebKit, Firefox)?"],
      },
      {
        difficulty: "Medium",
        question: "Why does `expect(await loc.isVisible()).toBe(true)` flake in async apps while `await expect(loc).toBeVisible()` succeeds reliably?",
        answer: "`await loc.isVisible()` evaluates *once instantaneously* and hands a raw frozen `boolean` to `expect(...).toBe(true)`—failing immediately if the API response takes 150ms to render the banner! Web-first `await expect(loc).toBeVisible()` auto-retries cleanly checking DOM visibility repeatedly until passing or hitting timeout!",
        explanation: "Always keep the `await` OUTSIDE `expect(...)` (`await expect(locator).toHaveText(...)`), never checking raw snapshot strings prematurely!",
        practicalExample: "Converting snapshot boolean assertions across a React dashboard to Web-First `expect()` locators removed random CI timing failures immediately.",
        codeExample: {
          language: "typescript",
          title: "Web-First Auto-Retrying Locators & Assertions",
          code: `// Resilient: enforces strict 1-match, accessible role, auto-retries up to timeout
await page.getByRole("button", { name: "Save profile" }).click();
await expect(page.getByRole("status")).toHaveText("Profile updated");`,
        },
        followUps: ["How does Playwright Locator **Strict Mode** catch ambiguous UI regressions automatically before clicks happen?", "Why prefer `getByRole` / `getByLabel` ahead of brittle CSS chains?"],
      },
      {
        difficulty: "Medium",
        question: "Before calling `.click()`, what automatic Actionability checks does Playwright perform cleanly without needing explicit sleeps?",
        answer: "Playwright verifies the locator resolves strictly to 1 unique element, checks it is attached to the DOM, visible (non-zero bounding box, not `visibility: hidden`), **stable** (two consecutive animation frames stop moving—defeating CSS transition slide-ins!), receives pointer events at its hit-target (not obscured by a modal backdrop/spinner!), and is enabled!",
        explanation: "Watch out: if a spinning loading overlay sits invisibly transparent over a button, Playwright waits cleanly instead of clicking blindly unless `{ force: true }` overrides safety.",
        practicalExample: "Clicking an accordion/dropdown item animating open succeeds reliably without `page.waitForTimeout(500)` sleeps!",
        followUps: ["Why is `page.waitForTimeout(3000)` flagged as a major code smell in code review?", "Compare waiting cleanly for specific network `waitForResponse` vs checking visible DOM completion states."],
      },
      {
        difficulty: "Hard",
        question: "How do you eliminate repetitive slow UI logins across 150 Playwright tests cleanly using Project Setup + `storageState`?",
        answer: "Define a `setup` dependency project running ONCE before main tests: it authenticates via UI (or fast `request.post('/api/login')`!) and saves cookies + `localStorage` tokens cleanly via `await page.context().storageState({ path: 'playwright/.auth/user.json' })` (gitignored!). Dependent test projects declare `use: { storageState: 'playwright/.auth/user.json' }` so all 150 tests boot already signed in!",
        explanation: "Note subtlety cleanly: tests validating *session expiration/logout* or mutating user account state should allocate fresh isolated per-worker users (`workerIndex`) instead of invalidating shared tokens on the server!",
        practicalExample: "Eliminating 150 redundant OAuth login rounds shaved 4+ minutes off PR CI runtimes cleanly.",
        followUps: ["Why can storing `storageState` tokens on tests that hit `/logout` invalidate ALL sibling tests sharing that same server session ID?", "How do you run distinct worker-scoped login accounts via `test.extend` fixtures?"],
      },
      {
        difficulty: "Hard",
        question: "How does `page.route()` let tests simulate rare 500 server failures or slow network race conditions deterministically without changing backend code?",
        answer: "`await page.route('**/api/checkout', route => route.fulfill({ status: 500, body: ... }))` intercepts browser network requests cleanly before hitting the network—letting E2E suites prove loading spinners, retry buttons, and offline banners behave cleanly under server failures, OR call `route.fetch()` to mutate specific real JSON fields in-flight!",
        explanation: "Warning cleanly: don't over-mock EVERY backend API inside E2E suites—keep un-mocked happy-path integration tests against a real test backend to catch real schema mismatches alongside targeted `page.route()` error simulations!",
        practicalExample: "Delaying Search #1 cleanly with `page.route` while letting Search #2 resolve instantly reproduces UI race conditions reliably in automated regression tests!",
        followUps: ["What happens when attaching `page.route` inside `test.beforeEach`—remembering Playwright cleans context routes automatically vs persistent patterns?", "How does `page.clock` fast-forward debounce/OTP session expiry timers cleanly?"],
      },
      {
        difficulty: "Expert",
        question: "Explain Playwright Trace Viewer (`trace: 'on-first-retry'`) and CI Sharding (`--shard=x/y`) for fast reliable pull-request gates.",
        answer: "Turning on `trace: 'on-first-retry'` keeps fast CI runs overhead-free on passes yet records full DOM snapshots before/after every action, network HAR waterfalls, console logs, and test step timings on flaky/failed retries cleanly into a zip inspectable offline—fixing 'works on my machine, fails on headless Linux CI' effortlessly! Pairing `--shard=1/4 .. 4/4` across GitHub Actions runners + `merge-reports` cuts huge suites cleanly down to minutes.",
        explanation: "Avoid setting `retries` blindly to 5 without fixing root causes—1 retry (`retries: process.env.CI ? 1 : 0`) plus `on-first-retry` captures traces while surfacing true regressions cleanly.",
        practicalExample: "Opening a CI trace zip visually exposed an overlapping cookie consent banner capturing mobile viewport clicks at `375px` width immediately!",
        followUps: ["How does integrating `@axe-core/playwright` (`AxeBuilder`) turn Playwright suites into automated WCAG accessibility gates cleanly?", "Contrast component testing vs full-stack E2E tests in the Testing Trophy."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Playwright locators, fixtures, and Trace Viewer?", answer: "Yes, plus a deep-dive module guide at /ai-interview/testing/playwright/locators-auto-waiting." },
      { question: "Are accessibility & network interception covered cleanly?", answer: "Yes, `getByRole`, `@axe-core/playwright`, `page.route()`, `storageState`, and CI sharding are tested." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I practice silently without voice?", answer: "Yes, Text-Only Mode runs with zero mic setup." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/testing/cypress": {
    directAnswer:
      "Cypress interviews examine its unique in-browser architecture cleanly vs out-of-process tools: async Command Queue chaining (`cy.get().then()` vs naive `const x = cy.get()`), automatic retry-ability on `.should()` assertions, `cy.intercept()` network spying/stubbing, cross-origin `cy.origin()`, and avoiding `cy.wait(5000)` anti-patterns.",
    definition:
      "This Cypress track covers 8 modules spanning Cypress in-browser execution loop, selectors & `.should()` retry assertions, fixtures & `cy.session()`, `cy.intercept()` network control, test isolation, custom commands, flaky-test prevention, and CI parallelization.",
    whyImportant:
      "Engineers switching from Playwright/Selenium write broken `const text = cy.get('.title').text()` synchronous assumptions inside Cypress immediately unless they master Cypress's serial Command Queue cleanly!",
    targetAudience:
      "QA Automation Engineers, React/Vue Frontend Developers, JS/TS SDETs, and E2E Platform Maintainers.",
    keyTakeaways: [
      "Cypress commands (`cy.get`, `cy.click`) DO NOT return Elements synchronously or real `Promise`s for `async/await`—they enqueue commands serially onto Cypress's Command Queue; read extracted values inside `.then(($el) => ...)` or aliases `@myAlias`!",
      "Always pair `cy.intercept('POST', '/api/orders').as('createOrder')` BEFORE triggering clicks, then `cy.wait('@createOrder')` cleanly instead of brittle `cy.wait(3000)` fixed sleeps!",
      "Remember Cypress `.should()` / `.contains()` retries ONLY the single immediately preceding query command cleanly—be careful chaining non-retryable actions (`cy.click().should()` breaks retry chains!).",
    ],
    practiceTip: "Clearly state Cypress architectural limits too (runs inside browser JS loop -> single tab only, no native multi-browser WebKit stability parity like Playwright—choosing tools intelligently!).",
    prepLevels: [
      { level: "Beginner", focus: "Understand Cypress in-browser architecture, `cy.visit`, `cy.get('[data-cy=...]').click()`, and built-in retry timeouts." },
      { level: "Fresher / Student", focus: "Explain why `async/await` or `const x = cy.get(...)` fails cleanly in Cypress vs `.then()` chaining and aliases (`@alias`)." },
      { level: "Intermediate", focus: "Use `cy.intercept()` to stub/spy network traffic cleanly, `cy.session()` caching auth cookies/storage, and `.should()` assertions." },
      { level: "Experienced", focus: "Avoid Detached DOM errors (`retry-ability` query splits), cross-domain SSO via `cy.origin()`, custom commands, and Component Testing." },
      { level: "Advanced", focus: "Optimize CI parallelization & test isolation (`testIsolation: true`), zero-flake API setup via `cy.request()`, and Cypress Cloud/open alternatives." },
    ],
    moduleSubtopics: {
      "cypress-fundamentals": ["In-browser loop vs external CDP", "Serial Command Queue (non-Promise)", "No native `async/await`"],
      "network-interception": ["`cy.intercept()` spy vs stub", "Aliasing `@req` BEFORE clicks", "Preventing fixed `cy.wait(ms)`"],
      "flaky-test-management": ["Retry-ability chain break bugs", "`cy.session()` auth reuse", "Zero-shared-state test isolation"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does `const label = cy.get('h1').text()` fail in Cypress, and why can't you just add `async/await`?",
        answer: "Cypress runs inside the browser tab using its own declarative Command Queue—`cy.get()` DOES NOT return a DOM element or standard native Promise immediately; it returns a Chainable wrapper enqueueing work cleanly for later execution. Mixing `await cy.get(...)` causes race/crash warnings; unwrap values cleanly inside `.then(($h1) => { const label = $h1.text(); })` or `.invoke('text')`!",
        explanation: "Understanding synchronous queuing vs asynchronous execution is question #1 in almost every Cypress interview.",
        practicalExample: "Using `cy.get('[data-cy=\"total\"]').invoke('text').should('eq', '$49.00')` stays inside Cypress's automatic retry loop cleanly.",
        followUps: ["How do Cypress Aliases (`cy.get(...).as('price')`) pass values cleanly across `.then()` or `beforeEach` hooks?", "Why should `cy.contains` or `data-cy` attributes beat styling CSS class selectors?"],
      },
      {
        difficulty: "Medium",
        question: "How does `cy.intercept()` eliminate arbitrary `cy.wait(3000)` sleeps during search filtering or form submission?",
        answer: "Register `cy.intercept('POST', '/api/orders').as('saveOrder')` *before* clicking Submit; Cypress hooks browser `fetch`/XHR traffic natively, and `cy.wait('@saveOrder')` pauses execution deterministically until that exact HTTP call completes (also letting you assert `its('response.statusCode').should('eq', 201)` cleanly without 3-second wasted buffers!).",
        explanation: "Always register `cy.intercept` BEFORE triggering the UI action—registering afterward misses requests already in flight!",
        practicalExample: "Asserting both exact outgoing request payload AND UI toast feedback after `cy.wait('@saveOrder')` catches silent serialization bugs immediately.",
        codeExample: {
          language: "javascript",
          title: "Deterministic Network Wait With cy.intercept()",
          code: `cy.intercept("POST", "/api/orders").as("submitOrder");
cy.get('[data-cy="checkout-submit"]').click();
cy.wait("@submitOrder").its("response.statusCode").should("eq", 201);
cy.get('[data-cy="confirmation"]').should("be.visible");`,
        },
        followUps: ["How can `cy.intercept` return deterministic fixture JSON (`{ fixture: 'errors/500.json' }`) to test error states?", "What warning occurs if a test mutates a shared fixture object inside RAM across tests?"],
      },
      {
        difficulty: "Medium",
        question: "Explain Cypress Retry-Ability and why breaking a command chain after an action (`cy.get('.row').eq(0).find('.del')`) prevents Detached DOM issues or misses retries!",
        answer: "Cypress distinguishes **Queries** (`cy.get`, `find`, `eq`—which re-run automatically together from chain root until `.should()` passes!) from **Actions** (`click`, `type`—which never retry cleanly once executed, separating chains). If you cache an intermediate action/element or query stale references before React re-renders, `.should()` only retries the LAST command—merging queries smoothly inside single chains (`cy.get(...).should(...)`) lets Cypress re-query safely from top to bottom!",
        explanation: "Cypress 12+ made query commands re-runnable cleanly as pure queries, cutting historic Detached-from-DOM flakes sharply when chains stay clean!",
        practicalExample: "Writing `cy.get('#list').find('li').should('have.length', 5)` re-evaluates `#list` and `li` atomically together cleanly until React finishes rendering all 5 items.",
        followUps: ["Why shouldn't you use conditional `if ($body.find('.modal').length)` logic lightly in Cypress E2E tests?", "How does `testIsolation: true` cleanly wipe cookies/storage/origin between `it()` blocks?"],
      },
      {
        difficulty: "Hard",
        question: "How does `cy.session()` cache authentication cleanly across Cypress tests without slow repeated UI logins OR violating `testIsolation`?",
        answer: "`cy.session(id, setupFn, { validate })` runs `setupFn` ONCE per user session, snapshots all browser cookies, `localStorage`, and `sessionStorage` natively inside Cypress, wipes browser state cleanly before subsequent `it()` tests (preserving isolation!), and restores the authenticated snapshot instantaneously in milliseconds—re-running `setupFn` cleanly only if `validate()` detects expired tokens.",
        explanation: "Even faster: log in cleanly inside `setupFn` via a single `cy.request('POST', '/api/auth/login')` rather than typing into slow UI login inputs!",
        practicalExample: "Switching 80 dashboard specs cleanly to `cy.session(['admin', email], () => cy.request(...))` drops login time from 3 minutes to under 3 seconds cleanly.",
        followUps: ["Compare Cypress `cy.origin()` for multi-domain OAuth logins (Auth0/Cognito) vs legacy cross-origin same-origin locks.", "Why shouldn't `cy.request()` test third-party sites like Google/GitHub live inside CI?"],
      },
      {
        difficulty: "Hard",
        question: "What architectural scenarios make Playwright or WebDriver a better fit cleanly than Cypress?",
        answer: "Because Cypress executes inside a single controlled browser frame JavaScript sandbox, it fundamentally DOES NOT support controlling multiple browser tabs/windows simultaneously (e.g., clicking a link opening Tab 2 or testing two concurrent WebSocket chat users cleanly), lacks deep native WebKit mobile Safari engine parity outside experimental support, and cannot use standard `async/await` or native multi-language Python/Java/C# bindings.",
        explanation: "Demonstrating balanced tool engineering judgment—loving Cypress's DX for single-origin frontend teams while recognizing multi-tab/multi-language/WebKit limits—wins Staff/Lead QA panels immediately.",
        practicalExample: "A fintech compliance flow switching tabs between two different bank/admin domains cleanly fits Playwright `BrowserContext`s smoothly over Cypress workarounds.",
        followUps: ["How does Cypress Component Testing mount isolated React/Vue components directly inside real Chrome CSS layout compared to JSDOM Jest?", "Compare JSDOM vs real browser Component Testing for CSS/focus bugs."],
      },
      {
        difficulty: "Expert",
        question: "Design a zero-flake Cypress CI strategy for a fast-moving monorepo PR workflow cleanly.",
        answer: "Keep the Testing Pyramid healthy: reserve heavy E2E Cypress specs strictly for critical end-to-end user journeys (~15–25 high-value specs), cover UI micro-edge-cases via fast Component/Unit tests, seed isolated unique tenant state per spec via API tasks (`cy.task` / `cy.request`), enforce `@cypress/grep` smoke tags on PR merges vs full cross-browser nightly runs, enable `retries: { runMode: 1, openMode: 0 }` with video/screenshot artifacts on fail, and split specs across parallel CI runners.",
        explanation: "Using `openMode: 0` stops interactive local dev runs from silently retrying bugs while keeping CI resilient against rare runner blips cleanly.",
        practicalExample: "Tagging 12 critical checkout/auth specs `@smoke` cuts PR CI feedback to 2.5 minutes cleanly while running full 100-spec suites nightly.",
        followUps: ["How does `cy.task()` bridge Node server logic (cleaning Postgres test tenants cleanly) from inside browser specs?", "Compare checking accessibility via `cypress-axe` inside Cypress Component vs E2E runs."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Cypress Command Queue, `cy.intercept`, and `cy.session`?", answer: "Yes, all 8 modules cover Cypress internals, retry-ability, intercepts, `cy.session`, `cy.origin`, isolation, and CI scaling." },
      { question: "Should I compare Cypress with Playwright too?", answer: "Yes—our Playwright track (/ai-interview/testing/playwright) lets you sharpen both architectures cleanly." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type test-strategy answers silently?", answer: "Yes, Text-Only Mode works completely without mic permissions." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/testing/api-testing": {
    directAnswer:
      "API Testing interviews evaluate comprehensive contract, functional, security, and schema validation: verifying HTTP headers/status codes/body edge cases cleanly beyond 200 OK, JSON Schema & OpenAPI contract validation, consumer-driven Contract Testing (Pact) vs live end-to-end tests, OAuth2/JWT auth boundary tests (401/403/BOLA), and mocking downstream services reliably.",
    definition:
      "This API Testing track covers 9 modules spanning HTTP/REST mechanics, Postman/Newman workflows, authentication & BOLA security testing, RestAssured/Supertest/Pytest automated suites, JSON Schema validation, Pact consumer-driven contracts, mocking/stubbing, and CI reporting.",
    whyImportant:
      "API tests sit cleanly in the sweet spot of the Testing Trophy—10x faster and 50x less flaky than UI E2E clicks while catching real serialization, authorization, and integration bugs directly!",
    targetAudience:
      "SDETs, Backend QA Engineers, Full-Stack Developers, and Platform Integration Testers.",
    keyTakeaways: [
      "Always pair positive `200/201` happy checks with negative boundary validations: missing fields (`400/422`), unauthenticated (`401`), **cross-tenant IDOR/BOLA access (`403/404`)**, duplicate conflict (`409`), and rate-limit bursts (`429`)!",
      "Enforce structural JSON Schema (`Ajv`/`jsonschema`) checks cleanly so unexpected missing fields, swapped string/number types, or leaked `passwordHash` keys fail CI immediately.",
      "Adopt Consumer-Driven Contract Testing (Pact) when dozens of microservices deploy independently without fragile shared staging test-environments!",
    ],
    practiceTip: "Clearly separate **API Contract/Schema validation** (fast, catches breaking type/field renames between Producer & Consumer) from **Stateful Integration Tests** (verifying SQL persistence with Testcontainers).",
    prepLevels: [
      { level: "Beginner", focus: "Learn HTTP methods/codes (`200/201/204/400/401/403/404/409/500`), Headers (`Content-Type`, `Authorization`), and Postman basics." },
      { level: "Fresher / Student", focus: "Explain JSON parsing assertions, chaining dynamic token/ID variables cleanly (`Newman` CLI), and checking negative error schemas." },
      { level: "Intermediate", focus: "Write automated API tests in Pytest/RestAssured/Supertest, enforce JSON Schema contracts, and write explicit BOLA cross-user access tests." },
      { level: "Experienced", focus: "Mock external Stripe/Twilio webhooks cleanly (`WireMock`/`MSW`), test idempotency key retries, pagination cursors, and OAuth2 token expiration." },
      { level: "Advanced", focus: "Implement Consumer-Driven Contract Testing (Pact Broker `can-i-deploy`), ephemeral Testcontainers DB isolation, and OpenAPI diff gating in CI." },
    ],
    moduleSubtopics: {
      "schema-validation": ["JSON Schema strict `additionalProperties`", "OpenAPI spec drift detection", "Breaking vs additive changes"],
      "contract-testing": ["Pact Consumer vs Provider verification", "Replacing brittle shared staging", "Pact Broker `can-i-deploy` gates"],
      "api-security": ["Cross-user BOLA/IDOR automated matrix", "Expired/tampered JWT sig tests", "Injection & mass-assignment fuzzing"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Beyond checking `status === 200`, what 5 checks make an automated REST API assertion genuinely reliable?",
        answer: "1) Verify exact semantic status (`201` with `Location`, `204`, `422`); 2) Validate response `Content-Type` header (`application/json`); 3) Validate complete JSON Schema types & required fields (catching silent `null` regressions or leaked secret columns); 4) Assert domain business invariants (e.g., returned `balance === initial - charge` verified via follow-up GET!); 5) Check acceptable response latency SLO caps.",
        explanation: "An endpoint returning `200 OK` with `{ \"error\": \"fail\" }` or stale incorrect totals passes naive `status === 200` tests completely!",
        practicalExample: "Checking `GET /users/me` explicitly fails tests if `additionalProperties` reveals `passwordHash` or internal notes leaking into responses.",
        followUps: ["Compare `400 Bad Request` vs `422 Unprocessable Content` in REST API assertions.", "Why test pagination boundary (`limit=0`, `limit=10000`, negative offsets)?"],
      },
      {
        difficulty: "Medium",
        question: "How do you write automated API security tests specifically catching Broken Object Level Authorization (BOLA/IDOR)?",
        answer: "Seed two distinct accounts (`User A` owns Order `#101`; `User B` owns Order `#202`) via isolated test setup. Authenticate explicitly as **User A** (`Authorization: Bearer tokenA`) and issue `GET`, `PATCH`, and `DELETE` requests targeting `/api/orders/202`—asserting the API strictly returns `403 Forbidden` or `404 Not Found` and verifying afterward via DB/User B GET that Order `#202` stayed unmodified!",
        explanation: "Checking ONLY unauthenticated (`no token -> 401`) misses almost every real-world IDOR vulnerability!",
        practicalExample: "Running parameterized pytest/Supertest permission matrices across `(Role x Tenant x HTTP Verb)` catches authorization regressions automatically on every PR.",
        codeExample: {
          language: "python",
          title: "Pytest Cross-Tenant BOLA Authorization Test",
          code: `def test_user_a_cannot_delete_user_b_order(api, user_a_token, user_b_order_id):
    resp = api.delete(
        f"/api/orders/{user_b_order_id}",
        headers={"Authorization": f"Bearer {user_a_token}"}
    )
    assert resp.status_code in (403, 404)`,
        },
        followUps: ["How would you test mass assignment (`PATCH /users/me` injecting `role: 'admin'` or `isVerified: true`)?", "How do you test rate-limiting headers (`429 Retry-After`) without slowing down local suites?"],
      },
      {
        difficulty: "Medium",
        question: "When should an API test validate structural JSON Schema (`Ajv`/`jsonschema`) cleanly alongside exact hardcoded field assertions?",
        answer: "Asserting exact dynamic values fails whenever timestamps, generated UUIDs, or paginated lists shift—whereas JSON Schema validates structurally that `id` matches UUID format, `price` is a non-negative integer (not converted accidentally to a string `'49.99'`), enum values match valid options, and unexpected sensitive fields are rejected!",
        explanation: "Pair JSON Schema checks seamlessly with exact invariant checks on predictable computed totals and user IDs.",
        practicalExample: "A backend developer changing `amountCents: 4900` to `amount: '49.00'` passes un-typed tests checking `res.body.id` until a strict JSON Schema breaks PR CI cleanly.",
        followUps: ["Compare OpenAPI schema validation (`openapi-diff`) against runtime response schema validation.", "Why does testing `additionalProperties: false` catch accidental sensitive DB field leakage cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "Explain Consumer-Driven Contract Testing (Pact) and why it beats fragile shared staging environments for 30 microservices.",
        answer: "Shared staging environments frequently break due to mismatched branch deploys, polluted test data, and third-party flakiness—blocking every team's deploy! With Pact, each Consumer (frontend/downstream service) records minimal interaction expectations cleanly into a Pact contract JSON file verified fast locally against mocks, published to a Pact Broker, and automatically replayed against the Provider's isolated local build in CI—checking `can-i-deploy` safely before production!",
        explanation: "Note Pact verifies **API message/contract shapes cleanly**, NOT deep multi-service stateful E2E business logic or load behavior—pair Pact + Testcontainers integration tests!",
        practicalExample: "Catching that the Billing Team renamed `totalCents` -> `amount_cents` before merging Breaking Provider PRs rather than discovering broken Checkout in staging Friday evening!",
        followUps: ["What breaks in Pact if a Consumer tests overly strict exact concrete timestamps (`'2026-12-01'`) instead of Pact Type Matchers (`like('...')`)?", "Compare Consumer-Driven Contracts vs Bi-Directional OpenAPI Contract Testing."],
      },
      {
        difficulty: "Hard",
        question: "How do you test idempotency, retries, and webhook HMAC signature verification cleanly inside automated API test suites?",
        answer: "Fire the exact same `POST /v1/payments` payload twice (AND concurrently via parallel tasks!) sharing identical `Idempotency-Key`, asserting BOTH return identical order IDs while DB/ledger records show strictly ONE debit; send a conflicting payload reusing that same key expecting `422/409`. For webhooks, fire missing signatures, tampered JSON bytes, and expired timestamps (>5m) verifying `401/400` rejection cleanly!",
        explanation: "Concurrent duplicate `Promise.all` firing catches non-atomic check-then-insert race conditions inside idempotency stores immediately!",
        practicalExample: "Sending 5 parallel identical requests uncovered missing `UNIQUE` key constraints on the idempotency cache table cleanly in CI.",
        followUps: ["How does WireMock / MSW simulate flaky external payment gateway 502 timeouts deterministically in CI?", "Why shouldn't automated CI API tests hit live production third-party APIs?"],
      },
      {
        difficulty: "Expert",
        question: "Design a fast, isolated Database Integration + API test harness using ephemeral **Testcontainers** running cleanly under parallel workers.",
        answer: "Spin up a real ephemeral PostgreSQL/Redis container per test worker (using Testcontainers reusable/singleton container lifecycle cleanly paired with automated migrations on boot), truncate tables or run isolated schema-per-worker / `ROLLBACK` transaction wrappers (when endpoints don't spawn separate processes) between tests, and drive real HTTP calls via `Supertest`/`httpx`—catching real SQL syntax, trigger, constraint, and lock bugs at near-unit speed without flaky SQLite in-memory mismatches!",
        explanation: "CRITICAL tip: avoid mocking Postgres behavior with SQLite in-memory DBs cleanly if production uses Postgres JSONB, `FOR UPDATE SKIP LOCKED`, or CTE nuances!",
        practicalExample: "Migrating API suites from brittle SQLite mocks onto Testcontainers Postgres caught a Postgres-specific `JSONB @>` index/query bug locally before merge.",
        followUps: ["How do you keep Testcontainers startup time under 2 seconds across dozens of test files cleanly?", "Compare Black-Box API blackbox container testing vs in-process ASGI/Spring `WebApplicationFactory` integration harnesses."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover REST contracts, BOLA tests, JSON Schema, and Pact?", answer: "Yes, all 9 modules span HTTP semantics, auth/BOLA security testing, schema validation, mocking, Pact contracts, and CI reporting." },
      { question: "Should I pair API Testing with REST API and Performance Testing?", answer: "Yes, combine API Testing with /ai-interview/backend/rest-api and /ai-interview/testing/performance-testing." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type test-strategy answers silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, review 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/testing/performance-testing": {
    directAnswer:
      "Performance & Load Testing interviews evaluate capacity engineering beyond spinning up 10,000 fake clicks cleanly: distinguishing Load vs Stress vs Spike vs Soak/Endurance tests, analyzing p95/p99 tail latencies (and Coordinated Omission!) ahead of misleading averages, throughput vs concurrency (Little's Law), JMeter/k6 scripting with think-times & warmups, and bottleneck isolation.",
    definition:
      "This Performance Testing track covers 9 modules spanning test taxonomies (Load, Stress, Spike, Soak), k6 & JMeter architectures, Little's Law & concurrency sizing, percentile metrics (p50/p95/p99), bottleneck triage across DB/App/GC, and CI regression gates.",
    whyImportant:
      "Unrealistic load tests missing think-times, testing single hardcoded IDs (100% cache hit!), or hiding behind averaged latency metrics fool teams completely before Black Friday outages.",
    targetAudience:
      "Performance Engineers, Senior SDETs, Site Reliability Engineers (SREs), and Backend Performance Architects.",
    keyTakeaways: [
      "Always report **p95 and p99 latencies + error rates + throughput** cleanly rather than arithmetic mean averages (where one 10s GC pause hides behind 10ms fast responses!).",
      "Watch **Coordinated Omission** cleanly: open-loop constant-arrival-rate generators (`k6 constant-arrival-rate`) reveal real queuing collapse far more accurately than closed-loop fixed-VU loops waiting politely for slow servers!",
      "Include realistic user think-times, ramp-up warmup periods (JIT + pools), randomized dynamic data (preventing 100% cache cheating), and monitor Server CPU/DB pools/GC alongside client TPS.",
    ],
    practiceTip: "When designing a load test aloud, explicitly mention both **client-side SLIs** (RPS, p99, 5xx%) AND **server-side USE telemetry** (DB connection pool, CPU, GC pauses, socket queues).",
    prepLevels: [
      { level: "Beginner", focus: "Distinguish Load vs Stress vs Spike vs Soak tests, Response Time vs Throughput (RPS), and VUs (Virtual Users)." },
      { level: "Fresher / Student", focus: "Explain why mean averages mislead vs p95/p99 percentiles, and why realistic Think Times + Ramp-Up matter." },
      { level: "Intermediate", focus: "Author clean k6 / JMeter scripts with dynamic parameterized payloads, threshold assertions, and client vs server bottleneck checks." },
      { level: "Experienced", focus: "Apply Little's Law (`L = lambda * W`), detect memory leaks cleanly via 8-hour Soak tests, and diagnose Coordinated Omission." },
      { level: "Advanced", focus: "Correlate distributed flamegraphs + DB wait events under load, prevent load-generator client saturation (ephemeral ports), and CI trend baselines." },
    ],
    moduleSubtopics: {
      "load-testing": ["Normal expected peak baseline", "Warmup JIT/connection ramp", "Dynamic parameterized datasets"],
      "stress-testing": ["Finding breaking-point knee", "Failure mode observation (503 vs hang)", "Graceful recovery post-load"],
      "performance-metrics": ["p50 / p95 / p99 tail latency", "Coordinated Omission open vs closed loop", "Little's Law `Concurrency = RPS * Latency`"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare Load Testing, Stress Testing, Spike Testing, and Soak (Endurance) Testing with clear scenarios.",
        answer: "**Load** verifies target SLO behavior under normal & expected peak production traffic; **Stress** pushes traffic progressively beyond limits to uncover the breaking point ('knee of the curve') and check graceful degradation/recovery; **Spike** blasts sudden steep traffic jumps (flash sale/push alert) testing autoscaling cold starts; **Soak** runs moderate-high steady load for 6–24 hours exposing gradual memory leaks, connection leaks, or disk/log bloat invisible in 10-minute bursts!",
        explanation: "Every single type answers a fundamentally different reliability question—10-minute load runs NEVER reveal a slow 5 MB/min JVM or Postgres connection leak!",
        practicalExample: "An API passing 15-minute 2,000 RPS tests crashed cleanly at Hour 5 of a Soak Test due to unclosed S3 streaming file descriptors.",
        followUps: ["Why must load tests include a Warm-Up ramp before recording pass/fail SLA numbers?", "What breaks if test traffic reuses 1 single user ID (`GET /users/1`) cleanly?"],
      },
      {
        difficulty: "Medium",
        question: "Why can an API showing 'Average Latency = 45ms' still cause widespread customer timeouts cleanly hidden from your report?",
        answer: "Arithmetic averages collapse fast cache hits cleanly alongside massive outliers: if 98 requests take 10ms and 2 requests stall at 1,800ms due to GC pauses or DB lock waits, mean stays misleadingly ~45ms while p99 screams 1.8s! Track **p50 (median), p95, and p99 tail latencies** (note a page loading 10 parallel API calls hits tail p99 almost 10% of visits!).",
        explanation: "Also NEVER average percentiles across servers (`avg(p99)` is mathematically invalid!)—aggregate raw HDRHistograms before computing global p99.",
        practicalExample: "Alerting on checkout `p99 > 600ms` caught an intermittent lock stall immediately even while mean latency read `52ms`.",
        followUps: ["Explain mathematically why aggregating `p99` averages across 10 pods misleads badly cleanly.", "What happens when client timeouts drop connections while backend DB work continues silently?"],
      },
      {
        difficulty: "Medium",
        question: "Apply Little's Law (`L = lambda * W`) to estimate how many Virtual Users or Connections a target RPS load requires.",
        answer: "Little's Law states average concurrent active requests `L` equals arrival rate `lambda` (RPS) multiplied by average time inside system `W` (latency + think time). Serving `2,000 RPS` at `50ms (0.05s)` response time needs `2000 * 0.05 = 100` active concurrent server executions—yet if DB slowness pushes `W` to `2 seconds`, required concurrency jumps immediately to `4,000` active threads, exhausting pools cleanly!",
        explanation: "Inside simulated browser users adding `3 seconds` think-time between clicks: `VUs = target_RPS * (response_time + think_time)` cleanly sizes generator loads.",
        practicalExample: "Calculating Little's Law upfront caught that hitting 1,000 RPS with 4s user think-time requires ~4,200 VUs, preventing undersized load generation.",
        codeExample: {
          language: "javascript",
          title: "k6 Open-Loop Constant Arrival Rate Check",
          code: `export const options = {
  scenarios: {
    steady_rps: {
      executor: "constant-arrival-rate",
      rate: 500, timeUnit: "1s", duration: "10m",
      preAllocatedVUs: 100, maxVUs: 500,
    },
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<250", "p(99)<500"],
  },
};`,
        },
        followUps: ["How does a slow external webhook turn Little's Law against a 15-connection HikariCP pool cleanly?", "Compare k6 Go-engine lightweight VUs vs JVM JMeter heavyweight threads on CPU overhead."],
      },
      {
        difficulty: "Hard",
        question: "Explain **Coordinated Omission** in naive closed-loop load tests and how Open-Loop rate generators fix it cleanly.",
        answer: "In a naive closed-loop test (fixed 50 VUs looping `'call -> wait response -> call'`), whenever the server stalls for 3 seconds, all 50 VUs sit politely waiting without sending new requests—hiding queue buildup cleanly so latency reports miss 95% of real-world incoming users who keep clicking steadily! Open-loop executors (`constant-arrival-rate` in k6) launch incoming requests on strict schedule regardless of slow responses, measuring true queuing + SLA collapse!",
        explanation: "Gil Tene coined Coordinated Omission precisely because polite closed-loop tools wildly flatter unstable backends under load pauses!",
        practicalExample: "Switching a Redis/Java service test from fixed-50-VU loop to `constant-arrival-rate 1000 RPS` exposed a devastating 12-second GC queue collapse immediately.",
        followUps: ["Why can forgetting `maxVUs` headroom on `constant-arrival-rate` still silently drop arrival target rates?", "How do you detect when your Load Generator laptop/EC2 itself became the CPU/port bottleneck?"],
      },
      {
        difficulty: "Hard",
        question: "Your load test stalls flat at 800 RPS with DB CPU at 20%, App CPU at 25%, and zero 500 errors yet climbing p99 latency. Where is the bottleneck hiding?",
        answer: "Flat RPS + low App/DB CPU + rising latency screams **lock, thread-pool, or synchronous connection-pool queuing contention** (or unmonitored external third-party rate limits / synchronous I/O starvation)! Check DB lock waits (`pg_stat_activity`), HikariCP/PgBouncer active vs pending queue size, NGINX `worker_connections`, ephemeral OS port exhaustion, and upstream HTTP mocks.",
        explanation: "Low CPU utilization during terrible latency almost ALWAYS points to waiting on locks, connection limits, or blocking external calls rather than raw compute.",
        practicalExample: "Inspecting HikariCP metrics revealed `pendingThreads = 450` waiting silently behind a `maximum-pool-size: 10` pool held open during synchronous HTTP calls!",
        followUps: ["How do ephemeral ports (`ip_local_port_range`) on a Linux load generator limit outbound connections per target IP:port cleanly (~28k–60k)?", "How do you prevent staging Redis cache warmness from faking unrealistic results vs cold-cache misses?"],
      },
      {
        difficulty: "Expert",
        question: "Compare integrating k6 smoke/microbenchmarks cleanly into every PR CI vs isolated full-scale staging load environments.",
        answer: "Never run noisy multi-thousand-RPS stress tests on shared multi-tenant CI runners—shared neighbor VM steal makes millisecond comparisons useless! Instead, run deterministic API latency checks or small regression smoke thresholds per PR, and execute full production-parity Load/Spike/Soak tests automatically nightly against an isolated dedicated production-sized staging cluster (comparing HDR p95/p99 histograms against rolling baselines cleanly).",
        explanation: "Also mock external third-party SaaS endpoints cleanly during load runs so Stripe/Twilio don't ban your staging key or throttle tests artificially!",
        practicalExample: "Automated nightly k6 runs against an isolated 1:2-scaled cluster caught a 3x SQL regression introduced by an innocent ORM `JOIN` refactor before Friday deployment.",
        followUps: ["Explain the dangers of scaling DB CPU cores half-size vs expecting exact linear 2x RPS scaling.", "How does OpenTelemetry trace sampling under load isolate WHICH slow service hop drove p99 inflation?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover k6, JMeter, p99 percentiles, and Coordinated Omission?", answer: "Yes, all 9 modules cover Load/Stress/Spike/Soak, k6/JMeter scripts, Little's Law, Coordinated Omission, bottleneck triage, and CI baselines." },
      { question: "Should I pair Performance Testing with API Testing and System Design?", answer: "Yes—combine with /ai-interview/testing/api-testing and /ai-interview/system-design." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type test-architecture answers silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  // =========================================================================
  // MOBILE DEVELOPMENT (4)
  // =========================================================================
  "/ai-interview/mobile/android": {
    directAnswer:
      "Android (Kotlin) interviews test modern lifecycle resilience and Jetpack Compose performance: Activity/Fragment configuration-change survival (`ViewModel` + `SavedStateHandle`), Jetpack Compose Recomposition stability & state hoisting, Kotlin Coroutines `viewModelScope` & `StateFlow` `repeatOnLifecycle`, Hilt DI scoping, Room/WorkManager offline persistence, and ANR/Memory Leak triage.",
    definition:
      "This Android Development track covers 9 modules spanning Android architecture, Kotlin coroutines, Activity/ViewModel lifecycles, Jetpack Compose UI state & recomposition, Room/Retrofit offline caching, Hilt Dependency Injection, and Espresso/Compose UI testing.",
    whyImportant:
      "Mobile users rotate screens, get background-killed by low-RAM OS sweeps, and lose cellular signal mid-checkout—interviewers reject apps that crash on process death or cause 60fps UI jank.",
    targetAudience:
      "Android Software Engineers, Mobile Tech Leads, Kotlin Engineers, and Consumer Product App Builders.",
    keyTakeaways: [
      "Survive BOTH Configuration Changes (`ViewModel` in RAM) AND OS Process Death (`SavedStateHandle` / Room disk persistence) cleanly!",
      "Collect UI `StateFlow` inside Views/Fragments with `repeatOnLifecycle(Lifecycle.State.STARTED)` (or `collectAsStateWithLifecycle()` in Compose) so backgrounded apps stop draining battery/network!",
      "Keep heavy JSON parsing, Room writes, and image decoding strictly off `Dispatchers.Main` to avoid fatal Application Not Responding (ANR > 5s) freezes.",
    ],
    practiceTip: "Pair Android architecture rounds cleanly with Kotlin (/ai-interview/programming/kotlin).",
    prepLevels: [
      { level: "Beginner", focus: "Learn Activity lifecycle (`onCreate` -> `onStart` -> `onResume` -> `onDestroy`), Intents, `RecyclerView` vs Compose `LazyColumn`, and permissions." },
      { level: "Fresher / Student", focus: "Explain `ViewModel` surviving rotation, Coroutines `viewModelScope`, Room DAO basics, and Retrofit async API calls." },
      { level: "Intermediate", focus: "Implement Jetpack Compose Unidirectional Data Flow (State Hoisting), `collectAsStateWithLifecycle()`, `rememberSaveable`, and WorkManager." },
      { level: "Experienced", focus: "Prevent excess Compose Recomposition (`@Immutable`/stability, `derivedStateOf`, keys!), `SavedStateHandle` process-death restoration, and Hilt scopes." },
      { level: "Advanced", focus: "Debug LeakCanary Context leaks, StrictMode main-thread I/O ANRs, Baseline Profiles startup speedups, and multi-module Clean Architecture." },
    ],
    moduleSubtopics: {
      "activities-and-lifecycle": ["Config change vs OS Process Death", "`repeatOnLifecycle(STARTED)`", "`onSaveInstanceState` / `SavedStateHandle`"],
      "jetpack-compose-and-ui": ["Composition/Layout/Draw phases", "State hoisting & `rememberSaveable`", "`derivedStateOf` avoiding re-layout jank"],
      "room-and-networking": ["Offline-first SSOT Room + Flow", "OkHttp interceptors & token refresh", "Guaranteed WorkManager sync"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `ViewModel` state persistence against `onSaveInstanceState` / `SavedStateHandle` when Android kills a backgrounded app due to low memory.",
        answer: "`ViewModel` holds rich in-memory objects cleanly across fast configuration changes (screen rotation, dark-mode toggle) WITHOUT re-fetching APIs, yet gets WIPED completely if Android reclaims the backgrounded process under RAM pressure! `SavedStateHandle` (backed by Binder Bundle) persists small primitive/Parcelable IDs & search queries cleanly across *OS process death* too so screens restore seamlessly.",
        explanation: "Don't store 5 MB bitmaps or large lists inside `SavedStateHandle`/`Bundle` (exceeding Binder ~1 MB transaction limit throws `TransactionTooLargeException`!)—store IDs and fetch from Room local DB!",
        practicalExample: "Testing process death via `adb shell am kill` catches checkout screens losing the user's active order ID immediately.",
        followUps: ["Why must a `ViewModel` NEVER hold direct references to an `Activity`, `Context`, or `View` cleanly (`AndroidViewModel` Application context exception)?", "What triggers `onPause` vs `onStop` when a transparent dialog opens?"],
      },
      {
        difficulty: "Medium",
        question: "How does Jetpack Compose State Hoisting support Unidirectional Data Flow, and why does `collectAsStateWithLifecycle()` beat raw `collectAsState()` on Android?",
        answer: "State Hoisting moves mutable state up to the caller/ViewModel passing immutable `uiState` down and event lambdas (`onQueryChange`) up—making Composables stateless, previewable, and testable. Using `collectAsStateWithLifecycle()` automatically cancels upstream Kotlin `Flow` collection when the Activity goes into background (`STOPPED`), whereas naive `collectAsState()` keeps expensive location/WebSocket sensors running needlessly!",
        explanation: "Also use `rememberSaveable` rather than plain `remember` inside Composables for transient UI inputs like scroll/tab selections surviving rotation cleanly.",
        practicalExample: "Saving real-time stock ticker WebSocket bandwidth cleanly whenever users switch momentarily over to another app!",
        codeExample: {
          language: "kotlin",
          title: "Lifecycle-Aware Compose State Collection",
          code: `@Composable
fun OrdersScreen(viewModel: OrdersViewModel = hiltViewModel()) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    OrdersContent(state = uiState, onRefresh = viewModel::refresh)
}`,
        },
        followUps: ["When should `derivedStateOf` wrap `listState.firstVisibleItemIndex > 0` inside Compose?", "Why must `LazyColumn` supply explicit `key = { it.id }` lambdas?"],
      },
      {
        difficulty: "Medium",
        question: "Why does Jetpack Compose re-execute functions cleanly ('Recomposition'), and how can passing a mutable `java.util.List` accidentally prevent Skippable Optimizations?",
        answer: "Compose skips recomposing unchanged child Composables ONLY when parameter types are deemed **Stable** (`equals()` reliably unchanged). Standard mutable `List`/`ArrayList` interfaces fail Compose compiler stability checks (prior to Strong Skipping Mode) forcing unnecessary child re-renders on unrelated parent updates—solve via `kotlinx.collections.immutable.ImmutableList`, `@Immutable` DTOs, or Strong Skipping Mode cleanly.",
        explanation: "Additionally, avoid heavy object allocations directly inside `@Composable` bodies (wrap in `remember { ... }`) and never mutate state directly inside Composition!",
        practicalExample: "Profiling with Layout Inspector Recomposition Counts highlights scrolling `LazyColumn` cards recomposing 60 times/sec until `key` + stable models fix it.",
        followUps: ["Compare `LaunchedEffect(key)` vs `DisposableEffect` vs `SideEffect` inside Compose cleanly.", "Why should heavy reading (`firstVisibleItemIndex`) happen inside `Modifier.offset { ... }` Draw/Layout phase lambdas rather than Composition?"],
      },
      {
        difficulty: "Hard",
        question: "Contrast `WorkManager`, Foreground Services, and bare Kotlin Coroutines (`viewModelScope`) for long-running background tasks on modern Android (API 34+).",
        answer: "`viewModelScope` cancels cleanly as soon as the user exits/backgrounds or process dies (UI-scoped API requests). **WorkManager** guarantees persistent, constraint-aware execution (`NetworkType.CONNECTED`, battery OK, surviving app force-quit and device reboot via JobScheduler/Room—ideal for log uploads or offline cart sync!). **Foreground Services** require an explicit visible notification and strict Android 14 `foregroundServiceType` permission for active user-noticed tasks like turn-by-turn GPS navigation or audio playback.",
        explanation: "Modern Android aggressively kills invisible background `Service`s under Doze/App Standby—relying on bare background Services loses uploads cleanly.",
        practicalExample: "Queueing medical diagnostic image uploads via `OneTimeWorkRequest` + `ExistingWorkPolicy.KEEP` survives subway offline tunnels cleanly.",
        followUps: ["How does Room (`Flow<List<Task>>` + NetworkBoundResource Single Source of Truth) render instant offline UI before refreshing remotely?", "How do you refresh expired OAuth tokens safely using OkHttp `Authenticator` without infinite retry loops?"],
      },
      {
        difficulty: "Hard",
        question: "How does Hilt Dependency Injection manage Android lifecycles cleanly (`@Singleton` vs `@ActivityRetainedScoped` vs `@ViewModelScoped`), and what memory leak occurs with wrong scoping?",
        answer: "Hilt binds DI component trees directly to Android lifecycles: `@Singleton` lives for the entire `Application`; `@ActivityRetainedScoped` / `@ViewModelScoped` survive configuration rotations cleanly while releasing on finish; `@ActivityScoped` dies cleanly upon every rotation cleanly isolating Views/Adapters. Storing an `@ActivityScoped` view listener inside a `@Singleton` manager leaks every rotated Activity instance forever!",
        explanation: "Remember LeakCanary inspects GC roots right after Activity `onDestroy()` to spot pinned Activities cleanly in debug builds.",
        practicalExample: "Injecting an event bus or toast helper referencing `Activity` context safely via `@ActivityScoped` (or Application context cleanly when global) stops LeakCanary alerts immediately.",
        followUps: ["Compare Constructor Injection vs `@Binds` (abstract interface mapping—cleaner code generation than `@Provides`) cleanly.", "When does `HiltViewModel` inject `SavedStateHandle` automatically without extra boilerplate?"],
      },
      {
        difficulty: "Expert",
        question: "How do Baseline Profiles + R8 shrinking cut cold Android app startup time (`TTID`) and first-frame Compose jank?",
        answer: "Normally, Android's ART runtime initially interprets DEX bytecode slowly on first cold launch until JIT profiles hot methods across days of usage! Shipping a **Baseline Profile** (`baseline-prof.txt` generated via Macrobenchmark) instructs Google Play Store / ART installer (`dex2oat`) to pre-compile (AOT) critical startup & Compose scroll codepaths into native machine code *during install*—eliminating initial Compose jitter and slashing cold startup latency cleanly, paired with R8 tree-shaking.",
        explanation: "Pair Startup Profiles (code-layout DEX dexlayout ordering) + Baseline Profiles + App Startup lazy initializer splitting for sub-second cold boot.",
        practicalExample: "Generating a Macrobenchmark Baseline Profile over App Launch + Home Feed scroll dropped 90th-percentile initial scroll jank frames cleanly by ~40%!",
        followUps: ["Explain how `reportFullyDrawn()` (`ReportDrawnWhen` in Compose) accurately tracks Time To Full Display (TTFD) vs meaningless initial splash `TTID`.", "How do you debug an intermittent production ANR without hitting it locally using Android Vitals stack/trace threads?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Jetpack Compose, ViewModel/Process Death, and WorkManager?", answer: "Yes, all 9 modules cover Android architecture, Compose recomposition, Coroutines/StateFlow, Room offline caching, Hilt DI, and testing." },
      { question: "Should Android developers pair this with Kotlin?", answer: "Yes, sharpen Coroutines, Flow, and inline reified generics at /ai-interview/programming/kotlin." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations silently?", answer: "Yes, Text-Only Mode runs with zero mic permissions." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/mobile/ios": {
    directAnswer:
      "iOS interviews focus on clean Apple platform craft across SwiftUI and UIKit: SwiftUI View identity (`@State`, `@StateObject` vs `@ObservedObject` / `@Observable` iOS 17+), ARC retain cycles across closures & delegates, `@MainActor` UI isolation + Structured Concurrency `.task`, UIKit Auto Layout / DiffableDataSource performance, Keychain vs UserDefaults security, and profiling hangs cleanly.",
    definition:
      "This iOS Development track covers 8 modules spanning iOS architecture (MVVM/MV), Swift memory & ARC safety, UIKit vs SwiftUI state diffing, background URLSession & lifecycle, Swift async/await actors, Core Data/SwiftData persistence, and XCTest/XCUITest.",
    whyImportant:
      "Misusing `@ObservedObject` instead of `@StateObject` silently wipes screen models mid-render, while touching UIKit/SwiftUI state off the main queue or saving tokens in plaintext `UserDefaults` fails iOS reviews immediately.",
    targetAudience:
      "iOS Engineers, Apple Platform Developers, SwiftUI Architects, and Mobile Leads.",
    keyTakeaways: [
      "Understand SwiftUI View lifecycle cleanly: Views are lightweight value structs recreated constantly—own objects via `@StateObject` (or iOS 17 `@State` with `@Observable`), never recreating models inside `@ObservedObject`!",
      "Store JWTs, passwords, and private keys strictly inside **iOS Keychain** (`kSecAttrAccessibleAfterFirstUnlock...`), NEVER plaintext `UserDefaults`!",
      "Keep all UI layout/UIKit/Observable mutations strictly on `@MainActor` while offloading JSON decoding & Core Data background saves onto background contexts/actors.",
    ],
    practiceTip: "Pair iOS architecture rounds cleanly with Swift language internals (/ai-interview/programming/swift).",
    prepLevels: [
      { level: "Beginner", focus: "Learn `UIViewController` lifecycle vs SwiftUI `body` struct recomputation, `UserDefaults` vs Keychain, and SF Symbols/Auto Layout." },
      { level: "Fresher / Student", focus: "Explain ARC retain cycles (`weak delegate`), SwiftUI `@State`/`@Binding`, `Codable` JSON parsing, and `Main` queue rules." },
      { level: "Intermediate", focus: "Contrast `@StateObject` vs `@ObservedObject` vs `@Observable` (iOS 17 Observation!), `.task(id:)` auto-cancellation, and `DiffableDataSource`." },
      { level: "Experienced", focus: "Design offline persistence (`Core Data` parent/child contexts or SwiftData), background `URLSession`, Keychain SecItem wrappers, and deep links." },
      { level: "Advanced", focus: "Profile main-thread hitches in Instruments Time Profiler/Allocations, `@MainActor` actor reentrancy, image downsampling (`CGImageSource`), and modular SPM." },
    ],
    moduleSubtopics: {
      "uikit-and-swiftui": ["SwiftUI View value identity", "`@StateObject` vs `@ObservedObject` vs `@Observable`", "UIKit DiffableDataSource & Prefetching"],
      "memory-management-and-arc": ["Weak delegates & `[weak self]`", "Retain graphs in Instruments", "Timer & NotificationCenter cycles"],
      "networking-and-persistence": ["Keychain vs `UserDefaults`", "Core Data background context `perform`", "Image downsampling avoiding OOM"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why must access tokens and user credentials ALWAYS go into iOS Keychain instead of `UserDefaults`?",
        answer: "`UserDefaults` writes plain unencrypted `.plist` files inside the app container easily readable via device backups or jailbreak/filesystem tools and shouldn't store sensitive credentials. **iOS Keychain** encrypts entries hardware-backed via Secure Enclave keys with configurable lock-state protections (`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`).",
        explanation: "Note one subtle iOS gotcha cleanly: Keychain items *persist* across app uninstall/reinstall unless explicitly cleared on fresh first launch!",
        practicalExample: "Checking a small `hasRunBefore` boolean flag inside `UserDefaults` on first boot lets an app clear leftover Keychain tokens cleanly after reinstallation.",
        followUps: ["Compare `FileProtectionType.complete` against `.completeUnlessOpen` for encrypted disk files.", "What is App Transport Security (ATS)?"],
      },
      {
        difficulty: "Medium",
        question: "Contrast `@StateObject` vs `@ObservedObject` in SwiftUI—and how did Apple's iOS 17 `@Observable` macro improve granularity?",
        answer: "`@StateObject` tells SwiftUI to instantiate and retain the reference model ONCE for the view's persistent identity across parent body re-evaluations; `@ObservedObject` merely injects an externally owned model—creating `= ViewModel()` inside `@ObservedObject` wipes and resets state on every parent redraw! iOS 17's `@Observable` (`Observation` framework) tracks ONLY exact properties read directly inside each view's `body` cleanly instead of invalidating the entire view whenever any `@Published` property changes!",
        explanation: "`@Observable` also drops `@Published` boilerplate cleanly and binds directly into plain `@State` without needing two distinct property wrappers.",
        practicalExample: "Separating fast-changing timer counters from user profile labels avoids redundant full-screen redraws automatically with `@Observable`!",
        codeExample: {
          language: "swift",
          title: "Safe Ownership With @Observable (iOS 17+) vs Legacy @StateObject",
          code: `@Observable final class CartStore {
    var items: [CartItem] = []
    var unreadBadge = 0 // changing this won't redraw views reading ONLY 'items'
}
struct CartScreen: View {
    @State private var store = CartStore() // owned safely across body passes
    var body: some View { List(store.items) { Text($0.name) } }
}`,
        },
        followUps: ["Why must dynamic `ForEach` items supply explicit stable `Identifiable` IDs rather than `.indices`?", "How does `.task(id: searchQuery)` automatically cancel outdated async requests?"],
      },
      {
        difficulty: "Medium",
        question: "Why should a delegate property (`weak var delegate: MyDelegate?`) in UIKit always be declared `weak` (and require `: AnyObject` constraint)?",
        answer: "Because a parent `ViewController` almost always holds a strong reference to its child view/helper, declaring `var delegate` strongly on the child creates a mutual two-way strong retain cycle (`Parent <-> Child`) pinning both permanently in RAM even after popping the screen! Constraining `protocol MyDelegate: AnyObject` allows `weak var delegate` (Swift `struct`s aren't reference-counted so classes only!) breaking the cycle automatically cleanly.",
        explanation: "Same rule applies to `NotificationCenter` / `Timer` blocks—prefer `NotificationCenter.default.notifications(named:)` async sequences inside `.task` which clean up natively!",
        practicalExample: "Opening Memory Graph Debugger in Xcode exposes purple exclamation leak badges immediately when delegates forget `weak`.",
        followUps: ["Why does `UIImage` decoding huge 12 MP camera photos straight into `UIImageView` OOM iOS apps, and how does `CGImageSource` thumbnail downsampling fix it?", "Compare `DispatchQueue.main.async` with Swift Concurrency `@MainActor`."],
      },
      {
        difficulty: "Hard",
        question: "Explain `Core Data` multi-threading rules cleanly—why can't you pass an `NSManagedObject` instance across threads/actors directly?",
        answer: "`NSManagedObject` instances tie directly to their owning `NSManagedObjectContext` queue confinement—mutating or reading faulted properties from another thread causes silent data corruption or `EXC_BAD_ACCESS` crashes (`-com.apple.CoreData.ConcurrencyDebug 1` catches this immediately!). Instead, pass lightweight `NSManagedObjectID` across threads, or mutate strictly inside `bgContext.perform { ... }` and let `viewContext.automaticallyMergesChangesFromParent = true` sync UI!",
        explanation: "SwiftData similarly uses `@ModelActor` isolation cleanly wrapping private `ModelContext` actors off the main thread.",
        practicalExample: "Syncing 5,000 downloaded catalog items inside `container.performBackgroundTask` keeps 120Hz ProMotion scrolling completely glitch-free.",
        followUps: ["How do `NSFetchedResultsController` / SwiftData `@Query` avoid reloading massive datasets during incremental inserts?", "Compare `NSCache` auto-eviction under OS memory warnings vs standard Swift `Dictionary`."],
      },
      {
        difficulty: "Hard",
        question: "How does Background `URLSession` (`URLSessionConfiguration.background(withIdentifier:)`) keep large uploads/downloads running cleanly even if iOS suspends or terminates the app?",
        answer: "Standard default `URLSession` transfers pause or abort seconds after the user swipes home; a `.background(withIdentifier:)` session delegates actual HTTP transfers out-of-process directly to the iOS system `nsurlsessiond` daemon! Even if the app suspends or gets memory-terminated, `nsurlsessiond` completes the transfer and wakes the app cleanly via `handleEventsForBackgroundURLSession` delegate callbacks.",
        explanation: "Background sessions require file-backed uploads/downloads cleanly (no inline closure completion handlers—delegate methods only!).",
        practicalExample: "Video creators uploading 300 MB reels continue smoothly even while switching apps.",
        followUps: ["Compare `UIScrollView` scrolling frame drops caused by synchronous off-screen CoreGraphics rounding/shadows vs `shouldRasterize` carefully.", "How do Swift Package Manager (SPM) modular features slash Xcode clean incremental build times?"],
      },
      {
        difficulty: "Expert",
        question: "Walk through diagnosing a 120Hz scrolling hitch AND a subtle SwiftUI infinite re-evaluation loop cleanly using Xcode Instruments.",
        answer: "Attach **Instruments -> SwiftUI / Time Profiler + Core Animation Commit/Hitches** on a real physical iOS device (NEVER Trust Simulator FPS!): inspect long Main Thread runs (synchronous CoreData fetches, un-cached `DateFormatter` instantiations inside cells, huge un-downsampled UIImages) AND inspect SwiftUI **View Body Causes** to spot bindings/dependencies flipping state directly during `body` evaluation or `onAppear` infinite triggers.",
        explanation: "Note instantiating `DateFormatter()` / `ISO8601DateFormatter` inside every table cell can burn milliseconds per frame—cache formatters cleanly as static/shared singletons!",
        practicalExample: "Downsampling `CGImageSource` thumbnail buffers directly at display pixel size (e.g., `120x120 * scale`) before assigning `UIImage` eliminated memory jetams and dropped CPU hitch duration 8x.",
        followUps: ["Why can setting `cornerRadius` + `masksToBounds` + `shadowOpacity` simultaneously force expensive GPU offscreen render passes cleanly?", "Compare `XCTest` protocol-mocked ViewModel unit tests vs `XCUITest` accessibility-identifier UI tests."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover SwiftUI, UIKit, Core Data, and iOS Security?", answer: "Yes, all 8 modules span iOS lifecycles, SwiftUI/Observation state, ARC leaks, Swift Concurrency, Core Data, Keychain security, and testing." },
      { question: "Should iOS engineers pair this with Swift?", answer: "Yes, master ARC, actors, and Copy-on-Write deeply at /ai-interview/programming/swift." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I answer silently without mic access?", answer: "Yes, Text-Only Mode lets you type answers directly." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, review 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/mobile/flutter": {
    directAnswer:
      "Flutter & Dart interviews test engine internals cleanly past basic UI widgets: Flutter's Three Trees (immutable `Widget` blueprint -> persistent mutable `Element` tree -> `RenderObject` layout/paint), `BuildContext` scope & `GlobalKey` vs `ValueKey`, Dart single-threaded Event Loop vs `Isolate` parallelism (zero shared memory!), state management (Riverpod/BLoC), MethodChannels, and Impeller shader precompilation.",
    definition:
      "This Flutter & Dart track covers 9 modules spanning Dart async/isolates, Widget/Element/RenderObject internals, constraints (`constraints go down, sizes go up`), Riverpod/BLoC state, GoRouter navigation, Dio/Drift persistence, Platform Channels, and Impeller 120fps optimization.",
    whyImportant:
      "Misplacing `const` widgets, firing API calls inside `build()`, running heavy `jsonDecode` on the main UI Isolate, or forgetting keys inside stateful lists ruins Flutter smoothness immediately.",
    targetAudience:
      "Flutter Mobile Engineers, Cross-Platform App Architects, and Startup Full-Stack Mobile Developers.",
    keyTakeaways: [
      "Memorize Flutter's layout law cleanly: **'Constraints go down. Sizes go up. Parent sets position.'** (`Unbounded height inside Column + ListView` throws immediately until wrapped in `Expanded`/`SizedBox`!).",
      "Understand Dart's concurrency cleanly: `Future` / `async-await` handles non-blocking I/O concurrently on the SINGLE UI Isolate, whereas heavy CPU parsing MUST run on separate **Isolates** (`Isolate.run(...)` since Dart 2.19) to keep 60/120fps frames dropping zero frames!",
      "Keep heavy `Widget` subtrees broken into small stateless classes with `const` constructors + narrow `Consumer`/`BlocSelector` scopes instead of calling `setState()` at page roots.",
    ],
    practiceTip: "Clearly contrast Flutter's Skia/Impeller custom canvas renderer (owns every pixel identically across iOS/Android!) cleanly against React Native's native platform views.",
    prepLevels: [
      { level: "Beginner", focus: "Learn `StatelessWidget` vs `StatefulWidget`, Dart null-safety, `const` constructors, and `FutureBuilder`/`StreamBuilder`." },
      { level: "Fresher / Student", focus: "Explain Flutter layout errors (`RenderFlex overflowed`, unbounded `ListView` inside `Column`), `BuildContext`, and `Key` identity." },
      { level: "Intermediate", focus: "Detail Widget -> Element -> RenderObject trees, Dart Event Loop (microtask vs event queue) vs `Isolate.run`, and Riverpod/BLoC." },
      { level: "Experienced", focus: "Isolate heavy rebuilds cleanly with `const`, `RepaintBoundary`, `ListView.builder` laziness, MethodChannel/Pigeon, and GoRouter deep links." },
      { level: "Advanced", focus: "Analyze Impeller vs Skia shader compilation jank elimination, Dart GC generational allocations, FFI native C interop, and Golden testing." },
    ],
    moduleSubtopics: {
      "widgets-and-rendering": ["Widget vs Element vs RenderObject trees", "Constraints down, Sizes up", "`RepaintBoundary` & `const` short-circuits"],
      "state-management": ["`InheritedWidget` O(1) lookup", "Riverpod reactive providers vs BLoC streams", "Targeted selectors avoiding full-page rebuilds"],
      "async-programming": ["Single UI Isolate Event Loop", "`Isolate.run()` for CPU JSON/Crypto", "Streams & `CancelableOperation`"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does placing a `ListView` directly inside a `Column` throw `'Vertical viewport was given unbounded height'` cleanly, and how do you fix it?",
        answer: "In Flutter's layout rule ('Constraints go down, sizes go up'), `Column` passes *unbounded* vertical height (`double.infinity`) down to scrollable/flexible children, while `ListView` normally tries to expand infinitely along its scroll axis unless bounded! Wrap `ListView` cleanly inside `Expanded` (or `Flexible`/`SizedBox(height: ...)`), passing finite viewport constraints down cleanly.",
        explanation: "Never fix it lazily on long lists using `shrinkWrap: true`! `shrinkWrap: true` forces `ListView` to lay out ALL 10,000 items upfront destroying virtualization—always prefer `Expanded` or `CustomScrollView` + `SliverList`!",
        practicalExample: "Converting nested `shrinkWrap: true` lists inside feeds into `CustomScrollView` slivers eliminated scroll stutter immediately.",
        followUps: ["Compare `MainAxisSize.max` vs `MainAxisSize.min` on `Row`/`Column`.", "Why does adding `const` to leaf child widgets short-circuit Flutter's Element diffing cleanly?"],
      },
      {
        difficulty: "Medium",
        question: "Distinguish Flutter's three trees (`Widget`, `Element`, and `RenderObject`), and explain what actually lives in memory during `setState()`.",
        answer: "`Widgets` are cheap immutable configuration blueprints recreated rapidly across frames; `Elements` form the persistent mutable lifecycle tree bridging Widgets cleanly (`BuildContext` IS an Element!) and comparing `Widget.runtimeType` + `Key` to decide updates vs swaps; `RenderObjects` handle heavy constraint layout math, sizing, hit-testing, and GPU painting (retained and mutated in-place cleanly when Widget configs tweak!).",
        explanation: "Because rebuilding `Widget` structs costs nanoseconds while re-creating heavy `RenderObject`s is expensive, preserving matching `Element` identity via `Key`s when reordering stateful items saves massive work.",
        practicalExample: "Reordering stateful animation cards inside a list swaps state onto wrong rows unless each card supplies a `ValueKey(item.id)` cleanly!",
        followUps: ["Compare `ValueKey`, `ObjectKey`, `UniqueKey`, and when a `GlobalKey` actually hurts performance/state if overused.", "Explain why `BuildContext` from outside a `Scaffold` fails to find `ScaffoldMessenger` cleanly (`Builder` or child widget split)."],
      },
      {
        difficulty: "Medium",
        question: "If Dart is single-threaded with `async`/`await`, why does parsing a 10 MB JSON response still drop animation frames cleanly—and how do you fix it?",
        answer: "`async`/`await` handles non-blocking I/O concurrently on the SINGLE main UI Isolate thread without parallel CPU execution—so once `http.get()` completes, running synchronous CPU-heavy `jsonDecode()` / image compression on that same UI Isolate blocks the `16.6ms` (`8.3ms` on 120Hz) frame budget completely! Offload heavy CPU transforms onto a background **Isolate** using `await Isolate.run(() => parseData(raw))` (or `compute()`).",
        explanation: "Dart Isolates share ZERO mutable memory natively (communicating cleanly via message passing/zero-copy `TransferableTypedData`), eliminating lock/race deadlocks!",
        practicalExample: "Moving heavy SQLite encryption/JSON model deserialization into `Isolate.run` kept splash-to-home animations running cleanly at 120fps.",
        codeExample: {
          language: "dart",
          title: "Offloading CPU Parsing to Background Isolate cleanly",
          code: `Future<List<Product>> loadProducts(String rawJson) async {
  // Runs heavy jsonDecode + model mapping off main UI Isolate!
  return await Isolate.run(() {
    final list = jsonDecode(rawJson) as List<dynamic>;
    return list.map((e) => Product.fromJson(e)).toList();
  });
}`,
        },
        followUps: ["What did Dart 2.15 Isolate Groups unlock regarding spawning Isolates faster without duplicating full code memory?", "Compare Dart's `microtask` queue vs `event` queue priority."],
      },
      {
        difficulty: "Hard",
        question: "Why does calling API requests directly inside a Widget's `build(context)` method (e.g., passing `future: api.fetchData()` straight inside `FutureBuilder`) trigger endless network storms?",
        answer: "Flutter calls `build()` unpredictably during parent rebuilds, keyboard popups, Theme changes, or animations! Creating a fresh `api.fetchData()` Future inline inside `build()` recreates a new unresolved Future every single rebuild—leaving spinners flashing endlessly while hammering your backend! Initialize Futures cleanly inside `initState()` (or manage inside Riverpod/BLoC providers cleanly outside `build()`).",
        explanation: "Also NEVER put `await` network mutating side effects cleanly inside `build()`—keep `build()` pure, fast, and idempotent!",
        practicalExample: "Moving `future = repo.loadProfile()` into `initState` + `didUpdateWidget` stopped 15 duplicate GET calls whenever soft keyboards opened on forms.",
        followUps: ["Compare `InheritedWidget` (`dependOnInheritedWidgetOfExactType`) vs Riverpod `ref.watch` / `ref.select` cleanly.", "When does `BLoC` event-to-state separation shine cleanly over simple `ChangeNotifier`?"],
      },
      {
        difficulty: "Hard",
        question: "How do Platform Channels (`MethodChannel`, `EventChannel`, `Pigeon`, and `dart:ffi`) talk cleanly with Kotlin/Swift native OS APIs?",
        answer: "`MethodChannel` sends asynchronous serialized binary codec messages cleanly across the Flutter Engine boundary for one-off native calls (camera permissions, biometrics); `EventChannel` streams continuous native events (Bluetooth sensor ticks); **Pigeon** code-generates type-safe Kotlin/Swift/ObjC interfaces eliminating fragile string method-name typos; `dart:ffi` binds synchronous C/Rust libraries directly in-memory without async channel serialization overhead!",
        explanation: "Keep binary payloads crossing Platform Channels compact or async—blocking Platform Thread (`UIViewController` / Android Main Thread) inside native handlers stalls the whole app cleanly.",
        practicalExample: "Generating Pigeon bindings cleanly between Dart and Kotlin/Swift stopped broken map/dictionary cast exceptions in production SDK wrappers.",
        followUps: ["Wait: starting Flutter 3.7+, can background Isolates call `MethodChannel` plugins cleanly using `BackgroundIsolateBinaryMessenger`?", "What is `RepaintBoundary` cleanly in Flutter DevTools layer caching?"],
      },
      {
        difficulty: "Expert",
        question: "Why did Flutter introduce the **Impeller** rendering engine to replace Skia on iOS/Android, and what exact jank problem did it solve?",
        answer: "Skia compiles complex OpenGL/Metal/Vulkan GLSL shaders lazily *at runtime* when a user first visits an animation, causing brutal first-run stutter ('shader compilation jank') even on flagship phones! **Impeller** pre-compiles a deterministic minimal set of shaders ahead-of-time cleanly at Flutter Engine build time—completely eliminating runtime shader compilation stutter and boosting 120Hz Metal/Vulkan frame predictability.",
        explanation: "Combine Impeller cleanly with Flutter DevTools **Track Widget Rebuilds** and `SaveLayer` checks (avoiding needless `Opacity` widgets animating whole layers—use `FadeTransition` / `AnimatedOpacity` cleanly!).",
        practicalExample: "Replacing animated `Opacity(opacity: val, child: HeavyCard())` with `FadeTransition` skips expensive off-screen GPU `saveLayer` frame stalls cleanly!",
        followUps: ["Why does wrapping `BackdropFilter` inside every `ListView` card kill mobile frame budgets rapidly?", "Compare Golden Tests (`matchesGoldenFile`) vs Integration tests (`integration_test`)."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Three Trees, Isolates, and Impeller?", answer: "Yes, all 9 modules span Dart Isolates, Widget/Element/RenderObject internals, constraints, Riverpod/BLoC, Platform Channels, and Impeller tuning." },
      { question: "Should I compare Flutter with React Native or native Android/iOS?", answer: "Yes—explore /ai-interview/mobile/react-native, /android, and /ios alongside Flutter." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },

  "/ai-interview/mobile/react-native": {
    directAnswer:
      "React Native interviews evaluate the New Architecture cleanly beyond basic React JSX: Legacy async JSON Bridge serialization bottlenecks vs JSI (direct C++ synchronous HostObject calls), Fabric renderer & TurboModules lazy loading, Hermes AOT bytecode engine startup, `FlatList`/`FlashList` memory virtualization, native thread safety (`Reanimated` worklets), and OTA vs native binary store updates.",
    definition:
      "This React Native track spans 8 modules covering New Architecture (JSI, Fabric, TurboModules), Hermes engine optimization, components & styling (`StyleSheet`/Flexbox defaults), React Navigation stacks, Redux/Zustand + offline storage (MMKV), native bridging, list performance, and Detox/RNTL testing.",
    whyImportant:
      "Apps failing React Native performance audits almost always choke the JS thread (JSON parsing, un-virtualized lists, un-memoized navigation transitions, or legacy bridge animation spam).",
    targetAudience:
      "React Native Mobile Engineers, React Web Developers moving to Mobile, and Cross-Platform App Architects.",
    keyTakeaways: [
      "Explain the New Architecture crisply: **JSI** replaces slow async batched JSON Bridge messages with synchronous C++ pointers (`HostObject`); **TurboModules** load native modules lazily on demand instead of blocking boot; **Fabric** aligns synchronous UI shadow-tree layout with React 18 Concurrent rendering.",
      "Keep heavy scroll/gesture animations on the UI thread at 60/120fps using `Reanimated` Worklets or `useNativeDriver: true` rather than bridging frame ticks through JS!",
      "Replace `AsyncStorage` cleanly with synchronous C++ JSI-backed **MMKV** for fast config/cache reads, and replace large `ScrollView`s cleanly with `FlatList`/`FlashList`!",
    ],
    practiceTip: "Clearly explain how React Native defaults Flexbox `flexDirection` to `'column'` (not browser `'row'`) and runs TWO main threads (JS Thread vs Native UI/Main Thread + Shadow layout).",
    prepLevels: [
      { level: "Beginner", focus: "Learn React Native `<View>`/`<Text>`/`<Pressable>`, Flexbox `column` default, `SafeAreaView`, and `ScrollView` vs `FlatList`." },
      { level: "Fresher / Student", focus: "Explain JS Thread vs Native UI Thread, `StyleSheet.create`, React Navigation Stack vs Tab, and basic `AsyncStorage` vs Keychain." },
      { level: "Intermediate", focus: "Tune `FlatList` (`keyExtractor`, `getItemLayout`, `removeClippedSubviews`) or `FlashList`, MMKV sync reads, and `useNativeDriver`." },
      { level: "Experienced", focus: "Detail Legacy Async JSON Bridge bottlenecks vs JSI + TurboModules + Fabric, Hermes bytecode TTI improvements, and `Reanimated` Worklets." },
      { level: "Advanced", focus: "Author custom C++ JSI/TurboModule native bridges, handle OTA CodePush/EAS Update native-binary-compatibility limits, and Detox E2E." },
    ],
    moduleSubtopics: {
      "react-native-fundamentals": ["JS Thread vs Shadow vs Native UI Thread", "Legacy Bridge vs JSI/Fabric/TurboModules", "Hermes AOT bytecode startup"],
      "performance-optimization": ["`FlatList` vs `FlashList` view recycling", "`Reanimated` UI-thread Worklets", "Preventing JS thread stalls"],
      "native-modules": ["Lazy TurboModule Codegen specs", "Swift/Kotlin native bridging", "Expo Modules & Config Plugins"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why should large feeds NEVER render inside a plain `<ScrollView>{items.map(...)}</ScrollView>` in React Native?",
        answer: "`ScrollView` mounts and keeps EVERY child native view alive in GPU/RAM simultaneously—crashing phones with OOM on 1,000+ rich image cards! `FlatList` lazily renders only visible viewport windows (plus configurable overscan buffer `windowSize`), unloading far offscreen rows, while Shopify's `FlashList` adds cell view-recycling cleanly eliminating even mount/unmount GC allocations during rapid scrolling!",
        explanation: "Pair `FlatList` cleanly with stable unique `keyExtractor`, memoized item rows (`React.memo`), and fixed `getItemLayout` wherever rows have uniform heights.",
        practicalExample: "Migrating an un-virtualized chat list cleanly from `ScrollView` to `FlashList` dropped Android low-end device scroll memory by ~75% cleanly.",
        followUps: ["What breaks inside `FlatList` if `renderItem` uses inline anonymous callbacks without memoization cleanly?", "Compare `FlatList` blank-area clipping with `FlashList` `estimatedItemSize` view recycling."],
      },
      {
        difficulty: "Medium",
        question: "Contrast the Legacy React Native JSON Bridge against the **New Architecture (JSI + TurboModules + Fabric)** cleanly.",
        answer: "The Legacy Bridge serialized EVERY cross-language message asynchronously into stringified JSON queued across batches—causing slow startup (eagerly loading all native modules upfront!) and making synchronous layout reads impossible. Under the New Architecture, **JSI** exposes C++ `HostObject` references directly into Hermes JS so calls execute synchronously with zero JSON copies; **TurboModules** load native capabilities lazily on first access; **Fabric** runs a unified C++ Shadow Tree enabling synchronous UI updates and React 18 Transitions!",
        explanation: "Enabling synchronous MMKV reads (`mmkv.getString('key')`) cleanly at render time—impossible over the old async bridge—comes directly from JSI!",
        practicalExample: "Synchronous initial theme/language lookup via JSI-powered `react-native-mmkv` prevents dark-mode white flashes on cold boot cleanly.",
        followUps: ["How does React Native **Codegen** enforce TypeScript <-> C++/ObjC/Kotlin type safety cleanly at build time?", "Why can synchronous JSI calls still freeze UI if abused inside tight heavy C++ loops?"],
      },
      {
        difficulty: "Medium",
        question: "Why does `Hermes` improve React Native cold startup Time-To-Interactive (TTI) compared to legacy JavaScriptCore (JSC)?",
        answer: "Traditional JSC parsed and JIT-compiled giant raw JavaScript bundles *at app launch time* on the mobile CPU while blocking initial render! **Hermes** compiles JavaScript ahead-of-time (AOT) during app build into optimized compact bytecode mapped lazily into memory via `mmap`, skipping runtime JS parsing completely and shrinking initial memory usage + TTI startup time significantly.",
        explanation: "Notice Hermes achieves faster startup by *dropping* heavy JIT overhead cleanly (and favoring compact bytecode execution optimized for mobile ARM memory constraints).",
        practicalExample: "Enabling Hermes slashed Android mid-tier startup TTI from ~3.4s down to ~1.6s cleanly without rewriting application features.",
        followUps: ["What happens when attaching Chrome/Flipper/React Native DevTools debugging cleanly onto Hermes?", "Why does `Intl` or certain proxy behaviors behave carefully across Hermes builds if stripped?"],
      },
      {
        difficulty: "Hard",
        question: "Explain why smooth 120fps swipe gestures and animations (`Reanimated`) run inside UI-Thread **Worklets** instead of standard React JS state.",
        answer: "Every pan gesture emits events on the Native UI thread at 60–120Hz. If each pixel drag crosses onto the JS thread (`onScroll` -> `setState`), busy JS API parsing or React reconciliation drops frames immediately causing jerky lag! `react-native-reanimated` parses JS `'worklet'` functions cleanly onto a lightweight secondary JS runtime living directly on the **UI thread**—updating native view transforms synchronously frame-by-frame with zero JS-thread blocking!",
        explanation: "Standard `Animated` with `useNativeDriver: true` offloads simple transforms/opacity cleanly too, yet cannot mutate layout dimensions (`width`/`height`) or run interactive complex gesture physics smoothly like Reanimated + Gesture Handler.",
        practicalExample: "Building a smooth pull-to-refresh or bottom-sheet snap physics gesture stays silky 120fps even while React fetches and parses 2 MB JSON behind it!",
        followUps: ["What triggers `'Tried to synchronously call function on UI thread'` errors inside Reanimated worklets unless wrapped with `runOnJS()`?", "Why shouldn't sensitive secrets ever live inside JS source code (`dotenv`), regardless of Hermes bytecode obfuscation?"],
      },
      {
        difficulty: "Hard",
        question: "Compare `AsyncStorage`, `react-native-mmkv`, and `expo-secure-store` / Keychain across speed and security.",
        answer: "`AsyncStorage` stores unencrypted string data asynchronously over SQLite/files (slow cold init, NEVER store auth tokens!). `MMKV` uses memory-mapped binary key-value files exposed synchronously via JSI (30x+ faster—ideal for preferences, RTK Query/Zustand hydration, and cached UI flags, optional encryption). Sensitive JWT refresh tokens/PINs belong strictly inside OS hardware-backed storage (**iOS Keychain / Android Keystore via `expo-secure-store` or `react-native-keychain`**).",
        explanation: "Note one classic security trap: backing `MMKV` encryption keys inline inside JS strings can still be extracted by reverse-engineering apps—keep critical keys OS Keystore-backed cleanly!",
        practicalExample: "Storing persisted UI filters in MMKV while storing session refresh tokens in Keychain/Keystore satisfies mobile OWASP MASVS security audits cleanly.",
        followUps: ["How does React Navigation `native-stack` differ cleanly in memory & native transitions from JS-emulated `stack`?", "Why do deep links (`Universal Links` / `App Links`) fail if `assetlinks.json` / `apple-app-site-association` MIME types fail?"],
      },
      {
        difficulty: "Expert",
        question: "What critical compatibility disaster breaks apps using OTA JS updates (`EAS Update` / `CodePush`) recklessly, and how do **Runtime Versions** prevent crashes?",
        answer: "OTA updates swap ONLY the JavaScript + image bundle—they CANNOT alter compiled Swift/Kotlin native binaries already installed from App Store/Play Store! Pushing a JS bundle calling a newly added native TurboModule (e.g., new Stripe SDK native bridge) onto an older binary crashes users immediately at startup! Enforce strict **Runtime Version** pinning (or native-fingerprint checks) matching native dependencies so OTA updates target ONLY compatible binaries while App Store releases handle native upgrades.",
        explanation: "Also remember App Store / Play Store policies forbid altering core business purpose unpredictably or bypassing Store rules via OTA.",
        practicalExample: "Fingerprinting `package.json` native packages + `ios`/`android` config plugins into Expo `runtimeVersion` blocks incompatible OTA JS pushes cleanly before rollout.",
        followUps: ["How does Expo Prebuild (`CNG` Continuous Native Generation) simplify upgrading React Native major versions cleanly via Config Plugins?", "How do you profile React Native memory leaks cleanly using Xcode Leaks & Android Studio Profiler?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover JSI, Fabric, TurboModules, and Hermes?", answer: "Yes, all 8 modules span New Architecture internals, Hermes bytecode, FlatList/FlashList, Reanimated worklets, MMKV/Keychain, and native modules." },
      { question: "Should React Native devs pair this with React and TypeScript?", answer: "Yes, explore /ai-interview/frontend/react and /ai-interview/programming/typescript alongside React Native." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I answer silently without mic access?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model answers." },
    ],
  },
};
