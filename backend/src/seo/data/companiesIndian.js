/**
 * Bespoke SEO, AEO & GEO content for all 15 Indian IT Services & Product/Startup Company interview simulation profiles.
 * Every profile explicitly states independent practice status with zero official company affiliation.
 */

export const COMPANIES_INDIAN_SEO = {
  "/ai-interview/companies/tcs": {
    directAnswer:
      "Independent TCS-style mock interviews (aligned with Ninja, Digital, and Prime preparation bands) test solid CS fundamentals rather than obscure trivia: OOP concepts in Java/Python/C++, clean SQL joins & normalization, basic-to-medium DSA problem explanations, end-to-end academic project walkthroughs, and calm HR communication readiness.",
    definition:
      "This independent practice profile simulates TCS campus & off-campus screening loops across 10 modules spanning foundational aptitude reasoning, OOP/programming basics, coding walkthroughs, DBMS/SQL, capstone project defense, and HR/MR managerial checks.",
    whyImportant:
      "Campus hiring panels (TR / MR / HR) filter candidates quickly based on genuine ownership of their academic project, SQL join fluency, and confidence explaining basic OOP and OS concepts without stumbling.",
    targetAudience:
      "Final-Year Campus Candidates, Freshers targeting TCS Ninja / Digital / Prime roles, and Early-Career Java/Python/QA Developers.",
    keyTakeaways: [
      "Differentiate Ninja vs Digital vs Prime readiness cleanly: solid OOP + SQL + clean array/string coding secures baseline tracks, while sliding windows, trees/graphs, clean REST/DB architecture, and crisp trade-offs lift Prime tiers!",
      "Know EVERY line & database table of your own academic project cleanly—interviewers spot copied tutorial clones within 2 follow-up questions.",
      "Prepare positive, flexible HR & Managerial answers on relocation, shifting technologies (`'I ramp quickly on Spring Boot or React regardless of stack'`), and teamwork!",
    ],
    practiceTip: "Pair TCS practice cleanly with Fresher Interviews (/ai-interview/freshers), Aptitude, and SQL/DBMS tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Lock down basic C/Java/Python syntax, string reversal/palindrome logic, OOP 4 pillars, and crisp 60-second introduction." },
      { level: "Fresher / Student", focus: "Nail TCS Ninja/NQT core basics: `INNER` vs `LEFT JOIN`, Primary vs Foreign keys, Method Overloading vs Overriding, and capstone flow." },
      { level: "Intermediate", focus: "Target Digital track depth: HashMap frequency counts, Two-Pointer optimization, normalization 1NF-3NF, ACID, and OS deadlock conditions." },
      { level: "Experienced", focus: "Target Prime & experienced lateral hiring: Spring Boot/Microservices REST error codes, B+Tree query tuning, and client deployment stories." },
      { level: "Advanced", focus: "Lead enterprise migration discussions cleanly across cloud modernization, CI/CD release reliability, and mentoring junior freshers." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Strings, Arrays, Primes & Frequency Maps", "Sliding Window & Two-Pointer efficiency", "Explaining brute -> optimal Big-O clearly"],
      "role-specific-technical": ["OOP Encapsulation & Runtime Polymorphism", "SQL Joins, `GROUP BY` + `HAVING`, ACID", "Capstone Project database/auth defense"],
      "hr-behavioral": ["Relocation & project-allocation flexibility", "Team conflict on college capstones", "Managerial pressure handling"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare Method **Overloading** and Method **Overriding** in OOP, and explain why Java does not allow multiple class inheritance directly (`Diamond Problem`).",
        answer: "**Method Overloading** defines multiple methods sharing the same name with distinct parameter signatures within a class cleanly (resolved at **compile time**), whereas **Method Overriding** re-implements a parent/interface method inside a child subclass with an identical signature (**runtime dynamic dispatch**). Multiple class inheritance risks the **Diamond Problem** where Parent B & C both inherit and override `Parent A.run()` differently, creating ambiguity for Child D—whereas implementing multiple pure behavioral `Interfaces` avoids shared mutable state collisions cleanly!",
        explanation: "Notice in Java 8+, if two implemented Interfaces define conflicting `default` methods, the compiler forces Child D explicitly to override and resolve `B.super.run()`.",
        practicalExample: "Explaining Interfaces (`Flyable`, `Swimmable`) with a crisp concrete example shows immediate practical OOP fluency cleanly.",
        followUps: ["Compare **`final` / `finally` / `finalize`** (deprecated!) in Java.", "Contrast **`HashMap`** vs **`Hashtable`** (`ConcurrentHashMap`) cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Write and explain SQL cleanly to find the **2nd Highest Salary** cleanly WITHOUT breaking if two employees tie cleanly at the top salary!",
        answer: "Naive `ORDER BY salary DESC LIMIT 1 OFFSET 1` breaks cleanly when two top earners tie at `100,000` (returning `100,000` again instead of the distinct second tier!). Use either a crisp **`DENSE_RANK() OVER (ORDER BY salary DESC)`** CTE filtering `WHERE rnk = 2`, OR portable sub-query `SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp)` cleanly handling missing/empty ties!",
        explanation: "Pointing out the **tie bug (`OFFSET 1`)** proactively before the interviewer asks impresses TCS Technical Rounds immediately.",
        practicalExample: "Returning NULL gracefully (instead of failing) when all employees earn equal salary passes SQL edge assertions cleanly.",
        codeExample: {
          language: "sql",
          title: "Tie-Safe Second Highest Salary Query",
          code: `SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
        },
        followUps: ["Compare **`DELETE`**, **`TRUNCATE`**, and **`DROP`** cleanly.", "Distinguish **`INNER JOIN`** vs **`LEFT OUTER JOIN`** with null rows."],
      },
      {
        difficulty: "Medium",
        question: "For TCS Digital/Prime coding: Given an array of integers and target `K`, compare solving **Two-Sum / Subarray Sum** in `O(N^2)` vs `O(N)` HashMap.",
        answer: "Nested `for` loops compare every pair `(i, j)` taking `O(N^2)` time (`O(1)` extra space—timing out above `N = 10^4`!). Iterating once while inserting seen values (`map.put(nums[i], i)`) checks if `complement = target - nums[i]` already exists in O(1) expected HashMap lookup—solving cleanly in **`O(N)` time and `O(N)` space** even for `N = 10^5` inputs!",
        explanation: "Check `complement` BEFORE inserting `nums[i]` so the exact same array element isn't accidentally matched against itself (`[3]`, `target=6`)!",
        practicalExample: "Checking `if (seen.containsKey(target - x))` before insertion catches same-index pairing bugs cleanly.",
        followUps: ["If the input array is ALREADY sorted cleanly, what `O(N)` time + **`O(1)` space** algorithm beats HashMap (`Opposite Two Pointers`)?", "Watch out for integer overflow (`a + b` exceeding `INT_MAX` if constraints reach `2*10^9`)."],
      },
      {
        difficulty: "Hard",
        question: "During TCS TR (Technical Round), how should you defend your college Capstone Project cleanly when asked: `'Why did you build this, what tech choices failed first, and what is YOUR exact contribution?'`",
        answer: "Give clear crisp ownership in 90 seconds: state the domain problem & user flow -> explicitly point out YOUR exact modules (`e.g., I built the Spring/Node backend auth, database schema with foreign keys, and handled CORS/JWT bugfixes while teammates built UI pages`) -> share ONE genuine issue solved cleanly (e.g., adding password hashing + SQL parameterized checks or fixing slow query pagination) -> stay honest on limitations rather than bluffing fake 1M-user production metrics.",
        explanation: "TR interviewers test authenticity fiercely—saying cleanly `'This runs locally for 100 test rows; scaling to 100k users would need pagination & Redis caching'` earns massive respect cleanly!",
        practicalExample: "Drawing the 3-table ER diagram clearly for your project settles schema questions calmly in seconds.",
        followUps: ["Compare HTTP `GET` vs `POST` AND Session Cookie vs JWT auth simply.", "Explain **ACID** properties in DBMS cleanly using a bank money transfer example."],
      },
      {
        difficulty: "Hard",
        question: "Answer a classic TCS Managerial Round (MR) curveball cleanly: `'Suppose we assign you to Cloud Support / Automated QA initially instead of pure Python AI dev—would you refuse or quit early?'`",
        answer: "Demonstrate pragmatic adaptability paired with sincere growth enthusiasm: `'I'm genuinely excited to solve enterprise production challenges wherever the team needs impact first cleanly. Mastering automated QA, DevOps release monitoring, or enterprise cloud tickets builds huge real systems understanding—and over time I'd naturally love taking initiative cleanly writing automation tools or migrating tasks using my Python/backend strengths!'`",
        explanation: "Enterprise IT service providers rotate freshers across live client tracks—rigid `'I only code React!'` answers frequently fail MR/HR flexibility checks!",
        practicalExample: "Showing eagerness to write Python/Selenium automation utilities cleanly inside QA teams signals immediate proactive value cleanly.",
        followUps: ["How would you handle working cleanly across US/Europe client time-zone overlap sprints or sudden urgent release Friday evenings?", "Tell a college team conflict story where you stepped up gracefully."],
      },
      {
        difficulty: "Expert",
        question: "For TCS Prime Senior/Fresher loops: Compare **Monolithic** vs **Microservices** cleanly—and explain how **Deadlocks** happen simultaneously in Java/OS AND SQL databases!",
        answer: "A **Monolith** ships unified code over one database cleanly (simple debugging, single ACID transactions, fast early team velocity), whereas **Microservices** split domain bounded contexts into independent deployable services + isolated databases cleanly trading network latency and Saga/Outbox complexity for independent scaling & fault isolation. Meanwhile **Deadlocks** strike BOTH OS threads AND SQL transactions symmetrically whenever Cycle-Wait holds locks in opposite orders (`Thread 1/Txn 1 locks Row A waiting for Row B` while `Thread 2/Txn 2 locks Row B waiting for Row A`)—prevented universally cleanly by acquiring locks in **strict global sorted ID order**!",
        explanation: "Connecting OS synchronization directly onto SQL row-locking invariants showcases crisp cross-layer engineering depth cleanly.",
        practicalExample: "Ordering transfer accounts `min(fromId, toId)` before `SELECT ... FOR UPDATE` locks out database deadlocks completely cleanly.",
        followUps: ["What does **`DNS -> TCP -> TLS -> HTTP`** execute cleanly when opening an HTTPS banking dashboard?", "Explain **SDLC Waterfall vs Agile Sprint** trade-offs for changing client requirements cleanly."],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with TCS?", answer: "No. This is an independent PrepSpaces practice track grounded in publicly shared TCS Ninja, Digital, Prime, and lateral interview patterns." },
      { question: "Does PrepSpaces cover TCS TR, MR, HR, and Aptitude together?", answer: "Yes! Practice technical core CS, SQL/DSA, project walkthroughs, plus dedicated Aptitude (/ai-interview/aptitude) and HR (/ai-interview/hr) tracks." },
      { question: "Are ideal model answers suitable for freshers?", answer: "Yes, select Entry level for campus-appropriate OOP, DBMS, OS, and HR answers." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I practice silently without audio?", answer: "Yes, Text-Only Mode runs completely silently." },
    ],
  },

  "/ai-interview/companies/infosys": {
    directAnswer:
      "Independent Infosys-style mock interviews (tailored across **SE, DSE, and Specialist Programmer / SP** prep tiers) evaluate solid foundational **OOP, Java/Python coding, SQL/DBMS queries**, plus progressive **DSA problem optimization (DP, Graphs, Greedy)** at DSE/SP levels alongside clear project and HR articulation.",
    definition:
      "This independent practice profile simulates Infosys Technical, Specialist Programmer, and HR interview rounds across 10 modules spanning algorithmic problem solving, SQL/DBMS, OOP modularity, project walkthroughs, system fundamentals, and HR alignment.",
    whyImportant:
      "Distinguishing SE vs DSE vs SP preparation is vital: while baseline SE probes clean OOP, SQL, and project sincerity, SP/DSE rounds demand genuinely strong Greedy/Graph/DP coding optimization cleanly.",
    targetAudience:
      "Campus Freshers targeting Infosys SE / DSE / SP, InfyTQ / HackWithInfy candidates, and Lateral Java/Python/Angular Full-Stack Engineers.",
    keyTakeaways: [
      "Align preparation cleanly to target tier: lock **OOP + SQL Joins/Normalization + Project** for SE, and add **Trees/Graphs/DP + Complexity optimization** cleanly for DSE & Specialist Programmer!",
      "Practice speaking cleanly about **Real-Time Project Design** (`ER schema`, `API authentication`, `what edge case fails safely`) rather than reading generic project abstracts.",
      "Prepare crisp answers on **Continuous Learning (`'How do you pick up unfamiliar frameworks fast?'`)**, relocation readiness, and client professionalism.",
    ],
    practiceTip: "Combine Infosys practice cleanly with Python (/ai-interview/programming/python) or Java, DSA, and SQL/DBMS tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn Python/Java basics cleanly, OOP 4 pillars, string/array loops, and SQL primary/foreign keys." },
      { level: "Fresher / Student", focus: "Master Infosys SE essentials: Normalization (1NF–3NF), SQL Joins/aggregates, SDLC Agile basics, and crisp project summary." },
      { level: "Intermediate", focus: "Prepare DSE-level DSA: Binary Search on Answer, Sliding Window, BFS/DFS Trees & Grids, Stacks/Heaps, and OS concurrency." },
      { level: "Experienced", focus: "Target **Specialist Programmer (SP)** & Lateral Senior engineering: 1D/2D DP patterns, Dijkstra/Topological Graphs, Spring Boot/React/SQL performance." },
      { level: "Advanced", focus: "Design scalable enterprise Cloud/Microservices migrations cleanly, handling multi-team technical mentoring & architectural reviews." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["SP/DSE Greedy, Sliding Window & Binary Search", "Tree BFS/DFS & Graph shortest paths", "1D/2D Dynamic Programming transitions cleanly"],
      "role-specific-technical": ["OOP Abstract Class vs Interface & SOLID", "SQL Normalization, Views & Window Queries", "Web API REST & Angular/Java stack clarity"],
      "hr-behavioral": ["Rapid tech-stack learning stories", "Relocation/Domain agility", "Collaborative engineering ethics"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Explain the **4 Pillars of Object-Oriented Programming (OOP)** using ONE cohesive real software domain example cleanly rather than dry dictionary lines.",
        answer: "Show cleanly using a **Payment / Order System**: **Encapsulation** bundles `balance` & validation inside `Account` forcing edits exclusively through guarded `debit()` methods; **Abstraction** exposes a minimal `PaymentGateway.charge()` contract hiding complex network retries; **Inheritance** lets specialized classes share common `BasePayment` verification fields cleanly; **Polymorphism** lets Checkout invoke `gateway.charge()` cleanly across `CardGateway` or `UpiGateway` seamlessly at runtime!",
        explanation: "Connecting all 4 pillars cleanly onto ONE unified domain makes interviewers see immediate engineering comprehension instead of rote memorization.",
        practicalExample: "Following up immediately cleanly with 'Prefer Composition over deep brittle Inheritance' earns bonus senior praise cleanly!",
        followUps: ["What is the difference between **Abstraction** and **Encapsulation** cleanly?", "Compare **Python List vs Tuple** or **Java String vs StringBuilder** cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Compare **Database Normalization (`1NF`, `2NF`, `3NF`)** with **Denormalization** cleanly—and identify an anomaly in an unnormalized Orders table.",
        answer: "An unnormalized table repeating `(order_id, customer_name, customer_email, item_id, item_price)` suffers **Update Anomalies** (changing Sarah's email fails cleanly across 50 historical rows unless updated everywhere!), **Insertion Anomalies** (cannot record a brand-new Customer before placing Order #1!), and **Deletion Anomalies**. **1NF** enforces atomic single values per cell; **2NF** eliminates partial dependencies on composite primary keys; **3NF** removes transitive non-key dependencies (`non-key attributes depend on the key cleanly, nothing but the key!`).",
        explanation: "Note **Intentional Denormalization** reverses 3NF cleanly in read-heavy reporting/warehouse analytics tables (`star schemas`) OR preserves immutable purchase-time snapshots cleanly (`unit_price_at_order`)!",
        practicalExample: "Splitting `Customers`, `Orders`, and `OrderItems` into 3NF stops duplicate customer typos cleanly across thousands of purchases.",
        followUps: ["Compare **SQL `UNION`** vs **`UNION ALL`** regarding performance & duplicate removal cleanly.", "What happens when placing an index cleanly onto a low-cardinality Boolean `is_active` column (`almost useless!`)?"],
      },
      {
        difficulty: "Medium",
        question: "For Infosys DSE / SP coding: Given `N` meetings `(start, end)` in a single conference room OR `K` minimum meeting rooms needed simultaneously, explain the optimal Greedy/Sweep Line strategy cleanly.",
        answer: "For **Max Non-Overlapping Meetings in 1 room**, sort strictly by **earliest `end` time ASC** greedily (`picking whichever finishes soonest preserves maximum remaining timeline space cleanly`) in `O(N log N)`. For **Minimum Rooms Needed simultaneously (Peak Overlap)**, separate sorted `starts[]` & `ends[]` (or Min-Heap storing active end times): advance two pointers (`start < end` -> need +1 new room; else room freed `-1`), computing exact peak rooms cleanly in `O(N log N)` time and `O(N)` space!",
        explanation: "Note clearly WHY sorting by `start` time fails Max Meetings cleanly (`one huge 9 AM–9 PM meeting steals the entire day!`)—explaining counter-examples proves Greedy rigor immediately!",
        practicalExample: "Exact same Sweep-Line pointer logic solves peak concurrent hotel bookings and server traffic overlaps cleanly.",
        followUps: ["Verify exact edge tie behavior cleanly: if Meeting A ends at `10:00` and Meeting B starts at `10:00`, can they share 1 room (`ends[j] <= starts[i]`)?", "How do you merge overlapping intervals cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "For Specialist Programmer (SP): How do you approach a hard **2D Grid / Graph shortest-path or Dynamic Programming** problem cleanly when optimal constraints demand `O(N*M)` cleanly over exponential backtracking?",
        answer: "Check state transitions first cleanly: if movement allows **4-directional arbitrary cycles** with unweighted/uniform steps (`up/down/left/right`), DP memoization causes infinite recursion cycles—use **Multi-Source BFS** cleanly (`O(R*C)`) marking `visited` upon queue push (NOT pop!) to prevent duplicate queue blowups! Strictly if movement forms a **DAG** (e.g., `'only Right or Down'` monotonic grids / `'0/1 Knapsack items ordered cleanly'`), model a clear DP table `dp[r][c]` cleanly checking rolling 1D row space optimization (`O(C)`)!",
        explanation: "Knowing **WHY 4-directional grid traversal needs BFS instead of DP** saves candidates immediately cleanly in DSE/SP coding rounds!",
        practicalExample: "Converting 'Rotting Oranges / Shortest Exit From Fire' cleanly into Multi-Source BFS (`push all sources at t=0 simultaneously`) solves complex graph spreads cleanly in one pass.",
        followUps: ["Why MUST Multi-Source BFS mark cells `visited` **at enqueue time** rather than when popped cleanly (`exponential duplicate insertions!`)?", "Walk through rolling 1D DP space compression on 0/1 Knapsack (`iterate capacity W BACKWARD!` vs Unbounded `FORWARD!`)."],
      },
      {
        difficulty: "Hard",
        question: "Explain how **Git Branching**, **CI Unit Tests**, and **REST API Status Codes** protect an enterprise Infosys delivery team collaborating across 15 developers.",
        answer: "Maintain protected `main` trunks cleanly requiring feature PR branches + peer code reviews + automated CI tests (`JUnit/pytest`) passing before merge rather than overwriting shared ZIP files or committing broken un-tested hacks directly onto shared branches! Pair external Angular/React consumers against Spring/.NET backends with unambiguous REST contracts (`200/201`, `400/422` validation details, `401/403` authz checks, consistent error JSON) + OpenAPI docs so frontend and backend squads unblock independently smoothly.",
        explanation: "Demonstrating practical Agile/Git team engineering discipline distinguishes strong enterprise hires immediately cleanly.",
        practicalExample: "Using shared Swagger/OpenAPI JSON contracts let UI and backend teams test against mock schemas seamlessly before final backend deploys.",
        followUps: ["Compare **`git merge`** cleanly vs **`git rebase`** on personal PR branches.", "Explain **Spring Boot DI / Python FastAPI** clean layered separation (Controller -> Service -> Repository)."],
      },
      {
        difficulty: "Expert",
        question: "Answer a high-signal Infosys behavioral probe cleanly: `'Tell me about a time you had to learn an unfamiliar technology under extreme deadline pressure to ship a deliverable cleanly.'`",
        answer: "Walk cleanly through structured fast ramp-up (`Situation/Task`: joining a project requiring Angular/FastAPI or Docker debugging with 5 days left cleanly); detail methodical de-risking (`Action`: read official core quickstart docs cleanly in 2 hours instead of random 12-hour stale videos, built ONE minimal end-to-end tracer bullet reading/writing DB first, paired briefly cleanly with a peer SME asking sharp pre-researched questions, and wrote unit checks covering boundary failures cleanly); share concrete on-time delivery & documented onboarding notes helping future joiners (`Result`)!",
        explanation: "Consulting & technology organizations value structured rapid self-learners who share concise notes afterward cleanly rather than struggling silently in isolation.",
        practicalExample: "Documenting a 1-page setup guide while ramping fast cut future teammate setup times from days cleanly down to 20 minutes.",
        followUps: ["How would you handle discovering mid-project that an existing approved client architecture cannot scale cleanly?", "What smart questions should you ask an Infosys panel about engineering tracks & training growth?"],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Infosys?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared SE, DSE, Specialist Programmer, and lateral interview patterns." },
      { question: "Does PrepSpaces cover OOP, SQL, SP-level DSA, and HR together?", answer: "Yes! Practice everything from SE SQL/OOP basics through DSE/SP Greedy, Graph BFS, and DP optimizations alongside behavioral skills." },
      { question: "Should candidates pair this with Java/Python and DSA tracks?", answer: "Yes, combine cleanly with /ai-interview/specializations/data-structures-algorithms, /database/sql-dbms, and /freshers." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, start Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations silently?", answer: "Yes, Text-Only Mode needs zero mic permissions." },
    ],
  },

  "/ai-interview/companies/wipro": {
    directAnswer:
      "Independent Wipro-style mock interviews emphasize strong core engineering fundamentals cleanly across **Java/Python/C programming basics**, **SQL DBMS joins & ACID**, **SDLC & QA testing fundamentals**, concise academic project defense, and reliable professional communication.",
    definition:
      "This independent practice profile simulates Wipro NLTH/Elite fresher and lateral enterprise engineering loops across 10 modules spanning programming basics, SQL/DBMS, software testing & SDLC, capstone project walkthroughs, and HR client readiness.",
    whyImportant:
      "Consistent technical accuracy across basic coding logic, SQL queries, SDLC/Agile roles, and genuine project defense cleanly clears Wipro technical & HR screenings smoothly.",
    targetAudience:
      "Freshers targeting Wipro Elite/NLTH/Turbo roles, Early-Career Java/Python/.NET Developers, and QA Automation Engineers.",
    keyTakeaways: [
      "Rehearse foundational clean code calmly: palindromes, primes, Fibonacci iterative vs recursive stack space, frequency counting, and clean OOP examples.",
      "Know SQL essentials cleanly (`INNER` vs `LEFT JOIN`, `WHERE` vs `HAVING`, `DELETE` vs `TRUNCATE`, Primary vs Unique vs Foreign Keys) alongside basic SDLC Agile vs Waterfall.",
      "Prepare clear honest answers on flexibility across full-stack, cloud, testing, and enterprise support engagements cleanly.",
    ],
    practiceTip: "Pair Wipro practice cleanly with Freshers (/ai-interview/freshers), Manual Testing, and SQL/DBMS tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn clean C/Java/Python basic loops/functions, string reversal/counts, OOP terms, and crisp 60-second introduction." },
      { level: "Fresher / Student", focus: "Drill NLTH/Elite staples: SQL Joins, Normalization, OS Processes vs Threads, Exception Handling, and college project breakdown." },
      { level: "Intermediate", focus: "Explain Turbo/Product track depth: HashMap optimization `O(N)`, REST API basics, Manual/Selenium test design (`BVA`), and Git branching." },
      { level: "Experienced", focus: "Discuss lateral Java Spring/.NET/Cloud reliability, production ticket SLA triage, regression automation CI, and client status clarity." },
      { level: "Advanced", focus: "Lead cross-geography Agile delivery sprints cleanly, manage production migration checklists, and mentor graduate batches effectively." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Clean Array/String manipulation", "Iterative vs recursive complexity", "Sorting & binary search basics"],
      "role-specific-technical": ["Java/Python Exception & Memory basics", "SQL Keys, Joins & GroupBy queries", "SDLC Agile, Verification vs Validation"],
      "hr-behavioral": ["Relocation, shift & domain flexibility", "Clear polite client communication", "Teamwork accountability"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare **Checked vs Unchecked Exceptions** (or `try / catch / finally` cleanup) cleanly in Java/Python when handling database or file errors.",
        answer: "Checked exceptions (`IOException`, `SQLException` in Java) force compile-time `throws`/catch handling for recoverable external failures cleanly, whereas Unchecked runtime exceptions (`NullPointerException`, `IllegalArgumentException`) indicate programming logic bugs preventable by cleaner validation checks. Always close open file/network handles cleanly inside **`try-with-resources` / Python `with`** blocks (`finally` safety cleanly even when exceptions jump early!).",
        explanation: "Wait: avoid ugly empty `catch (Exception e) {}` swallowing errors silently—log clear contextual details or wrap safely cleanly.",
        practicalExample: "Using Java `try (BufferedReader br = ...)` guarantees OS file descriptors close reliably even if mid-file parsing throws malformed rows cleanly.",
        followUps: ["Compare `throw` vs `throws` cleanly in Java.", "Why shouldn't sensitive stack traces be returned straight to end users in HTTP 500 JSON responses?"],
      },
      {
        difficulty: "Medium",
        question: "Distinguish **Primary Key**, **Unique Key**, and **Foreign Key** in relational databases cleanly with NULL rules.",
        answer: "A **Primary Key** uniquely identifies every row inside a table cleanly—allowing **STRICTLY ZERO `NULL` values** and at most ONE Primary Key per table (often backing the physical clustered row index). A **Unique Key** enforces distinctness across columns (`email`, `ssn`) while allowing **multiple per table** and typically allowing `NULL` values cleanly (note SQL permits multiple `NULL`s unless constrained!). A **Foreign Key** links child column values strictly onto parent Primary/Unique keys cleanly enforcing referential integrity (`blocking orphan child orders referencing deleted customers!`).",
        explanation: "Explaining `ON DELETE CASCADE` vs `RESTRICT` on Foreign Keys cleanly prevents accidental wipeouts during data cleanup!",
        practicalExample: "Using `ON DELETE RESTRICT` cleanly on `Orders.customer_id` stops admins from deleting an active billing customer by mistake.",
        followUps: ["Contrast **`1NF`, `2NF`, `3NF`** briefly in practical terms.", "Explain **ACID** transactions using a real banking scenario cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Explain **Agile Scrum** (`Sprint`, `Daily Standup`, `Retrospective`, `Story Points`) vs **Waterfall SDLC** when client requirements evolve mid-project.",
        answer: "**Waterfall** runs rigid sequential phases (`Requirements -> Design -> Code -> Test -> Deploy`), fitting well cleanly only when specifications are fixed upfront (medical/hardware firmware), yet shattering expensively if clients shift business logic midway! **Agile Scrum** delivers working tested software incrementally across short **1–2 week Sprints**: `Daily 15-min Standups` unblock active bottlenecks (`not micro-management status demos!`), **Sprint Review** demos working software early to catch stakeholder feedback fast, and **Retrospectives** continuously sharpen engineering habits!",
        explanation: "Highlighting what happens in a **Retrospective** (`Start / Stop / Continue` blameless tuning) shows real team fluency cleanly.",
        practicalExample: "Showing working Sprint 2 staging demos early caught a missing client invoice field weeks before final sign-off cleanly!",
        followUps: ["Contrast **Smoke Testing** vs **Regression Testing** inside an Agile Sprint.", "What happens when sudden urgent production hotfixes land mid-Sprint?"],
      },
      {
        difficulty: "Hard",
        question: "Code walkthrough cleanly: How do you find duplicate characters or test if two strings are **Anagrams** (`'listen'` & `'silent'`) optimally without sorting?",
        answer: "Sorting both strings runs in `O(N log N)` cleanly. For strict **`O(N)` linear time**, verify identical length first cleanly (`if (a.length() != b.length()) return false`), allocate ONE compact `int[26]` (for lowercase English ASCII—or `int[256]`/`HashMap<Character, Integer>` cleanly for Unicode!), increment `+1` for every char in string A, decrement `-1` for every char in string B, and confirm zero non-zero buckets remain (`O(N)` time and **`O(1)` fixed alphabet space!**).",
        explanation: "Checking whether strings contain strictly lowercase English vs full Unicode/spaces/punctuation upfront demonstrates crisp clarifying instinct cleanly!",
        practicalExample: "Using ONE shared array (`+1` and `-1`) avoids allocating TWO separate frequency maps cleanly.",
        codeExample: {
          language: "java",
          title: "O(N) Time O(1) Space Anagram Check",
          code: `boolean isAnagram(String a, String b) {
    if (a.length() != b.length()) return false;
    int[] freq = new int[26];
    for (int i = 0; i < a.length(); i++) {
        freq[a.charAt(i) - 'a']++;
        freq[b.charAt(i) - 'a']--;
    }
    for (int c : freq) if (c != 0) return false;
    return true;
}`,
        },
        followUps: ["How would you adapt this cleanly to **Group Anagrams** across `N` words (`using canonical counts key '1#0#2...'` or sorted char key)?", "What happens to `a.charAt(i) - 'a'` cleanly if input contains spaces or uppercase chars?"],
      },
      {
        difficulty: "Hard",
        question: "Compare **Black-Box vs White-Box Testing** and write quick **Boundary Value Test Cases** for an ATM/Banking PIN & Withdrawal form cleanly.",
        answer: "**White-Box** tests internal code branches, statement coverage, and conditionals directly inside unit tests; **Black-Box** validates functional outputs cleanly purely from specifications (Equivalence Partitioning, Boundary Value Analysis) without inspecting internal source. For Withdrawal (`min 100, max 25000, multiples of 100`): test invalid boundaries `0`, `99`, `150` (non-multiple!), `25100`, valid edges `100`, `200`, `24900`, `25000`, insufficient account balance, and double-click network timeout idempotency cleanly!",
        explanation: "Including `'network timeout / double-tap withdraw'` shows system robustness mindset cleanly past naive integer ranges.",
        practicalExample: "Testing `99 / 100 / 101` + non-multiple `150` catches `<` vs `<=` and modulo logic bugs immediately cleanly.",
        followUps: ["Compare **Bug Severity** vs **Priority** cleanly with opposite examples.", "How do you report a bug cleanly so developers reproduce it on the first try?"],
      },
      {
        difficulty: "Expert",
        question: "Tell an honest HR / Team readiness answer: `'Tell me about a time you had to communicate calmly with someone non-technical or resolve a misunderstood deadline cleanly.'`",
        answer: "Describe concrete alignment using clear plain language (`Situation/Task`: clarifying vague project features or explaining a technical delay cleanly to non-CS teammates/clients without defensive jargon); explain listening first cleanly to their core deadline concern (`Action`: translated DB sync failure into plain timeline impact + proposed two clear clean deliverable checkpoints); conclude smoothly with calm trust built and on-time completion (`Result`)!",
        explanation: "Polite active listening and calm non-defensive solutions matter hugely in enterprise client-facing engagements cleanly.",
        practicalExample: "Replacing technical blame cleanly with a 1-page shared status checklist kept college hackathon & internship teams calm and aligned cleanly.",
        followUps: ["Are you comfortable relocating or ramping onto client legacy technologies cleanly initially?", "What motivates you across your first 2 years as an engineer?"],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Wipro?", answer: "No. This is an independent PrepSpaces practice simulation tailored to publicly shared Wipro NLTH/Elite, Turbo, and lateral engineering rounds." },
      { question: "Does PrepSpaces cover OOP, SQL, Testing, SDLC, and HR rounds?", answer: "Yes, questions blend Java/Python exception handling, SQL keys/queries, Anagram optimization, Agile/QA boundaries, and HR alignment." },
      { question: "Should candidates pair this with Manual Testing and Freshers tracks?", answer: "Yes, combine cleanly with /ai-interview/testing/manual-testing and /ai-interview/freshers." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I practice silently in Text Mode?", answer: "Yes, Text-Only Mode runs completely without mic permissions." },
    ],
  },

  "/ai-interview/companies/hcltech": {
    directAnswer:
      "Independent HCLTech-style mock interviews emphasize **Core Programming (Java / .NET / Python)**, **IT Infrastructure, Linux & Computer Networking fundamentals**, **SQL & DBMS reliability**, production support/operations SLA awareness, and resilient troubleshooting under client pressure.",
    definition:
      "This independent practice profile simulates HCLTech Software, Infrastructure/Cloud Support, and Full-Stack Engineering loops across 10 modules spanning programming fundamentals, OS/Linux & TCP/IP networking, SQL queries, incident SLA debugging, and HR alignment.",
    whyImportant:
      "Alongside application development, HCLTech operates huge global infrastructure, cloud, and managed enterprise services—so OS, Linux permissions, TCP/DNS diagnostics, and calm incident ownership differentiate top candidates cleanly.",
    targetAudience:
      "Campus Freshers, Java/.NET Backend Developers, Linux/Networking Infrastructure Engineers, and Cloud/DevOps Operations Candidates.",
    keyTakeaways: [
      "Balance **App Dev Skills** (`Java/C# OOP`, `SQL Joins`, `REST status codes`) cleanly with **Infrastructure Diagnostics** (`ping/traceroute/nslookup/ss/top`, DNS/DHCP, Firewall ports, Linux chmod permissions).",
      "Frame production troubleshooting methodically: **Contain Impact -> Check Health Metrics/Logs -> Isolate Layer (DNS vs Network vs App vs DB Lock) -> Document RCA**.",
      "Highlight reliability, calm shift/on-call professionalism, and eagerness to automate repetitive manual ops tasks.",
    ],
    practiceTip: "Pair HCLTech practice cleanly with Computer Networks (/ai-interview/computer-networks), Operating Systems, and Linux Shell Scripting tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn OOP fundamentals, TCP vs UDP, DNS lookup basics, HTTP codes (`404/500/502/504`), and basic SQL SELECT/JOIN." },
      { level: "Fresher / Student", focus: "Nail Campus Technical rounds: Array/String algorithms, Linux `chmod/ps/kill`, IPv4 vs IPv6 / Subnet basics, and capstone walkthrough." },
      { level: "Intermediate", focus: "Diagnose HTTP `502 Bad Gateway` vs `504 Gateway Timeout`, SQL deadlocks & indexes, and Active Directory / IAM RBAC basics." },
      { level: "Experienced", focus: "Design resilient enterprise HA architectures (Load Balancers, Multi-AZ failover, VPN/Firewall segmentation), Java/.NET API optimization, and CI/CD." },
      { level: "Advanced", focus: "Lead P1 enterprise SLA incident command cleanly, automate toil via Python/Terraform/Ansible scripts, and design hybrid network monitoring." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Arrays, Strings, HashMaps & Recursion", "Linked Lists & Stack/Queue logic", "Clean bug-free input validation"],
      "role-specific-technical": ["Linux Filesystem, Permissions & `top/ss`", "TCP/IP, DNS, DHCP, VPN & HTTP `502/504`", "Java/.NET OOP + SQL Queries & Indexes"],
      "hr-behavioral": ["Calm triage under SLA timelines", "Team escalation & clear communication", "Reliability & automation initiative"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare **TCP** vs **UDP** and explain what separates HTTP **`502 Bad Gateway`**, **`503 Service Unavailable`**, and **`504 Gateway Timeout`** cleanly when debugging production.",
        answer: "**TCP** ensures reliable ordered connection-oriented delivery via 3-way handshake, ACKs, and retransmission (HTTP/HTTPS, SSH, SQL DBs); **UDP** transmits lightweight connectionless datagrams without retransmission overhead (DNS queries, VoIP, video conferencing, QUIC). On reverse proxies (`NGINX/ALB`): **`502 Bad Gateway`** means the proxy reached an upstream server that returned malformed data or refused/crashed socket immediately; **`503 Service Unavailable`** indicates deliberate overload/maintenance rate-limiting; **`504 Gateway Timeout`** means upstream accepted TCP connection yet took longer than proxy timeout without sending headers back!",
        explanation: "Separating `502` (upstream dead/crashed) cleanly from `504` (upstream stuck slow!) guides operations engineers immediately cleanly toward app crash logs vs slow DB locks!",
        practicalExample: "Spotting rising `504` gateway timeouts on `/reports` points cleanly to an unindexed long SQL query timing out past NGINX `proxy_read_timeout 60s`.",
        followUps: ["What Linux commands check open listening ports vs DNS resolution (`ss -tulnp`, `dig` / `nslookup`, `curl -v`)?", "Explain **DHCP** DORA (`Discover, Offer, Request, Ack`) IP assignment cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Compare **Process vs Thread** in Operating Systems, and explain **Context Switching** overhead cleanly.",
        answer: "A **Process** runs in an isolated virtual address space holding dedicated memory mappings, heap, and file descriptors, whereas sibling **Threads** inside one process share heap and files while keeping private stacks and CPU registers cleanly. **Context Switching** saves the outgoing task's CPU registers/program counter and restores the incoming task's state—switching *Processes* costs significantly more than switching *Threads* because swapping virtual memory page tables flushes or tags TLB translation caches!",
        explanation: "Excessive runnable thread counts (`5,000 threads on 4 CPU cores`) waste massive CPU cycles purely context-switching (`thrashing`) instead of completing work cleanly.",
        practicalExample: "Tuning server worker counts cleanly toward CPU core counts + async I/O stops thrashing context switches immediately cleanly.",
        followUps: ["How does a **Mutex** differ cleanly from a **Semaphore**?", "Explain **Virtual Memory Swapping** when host RAM hits 100%."],
      },
      {
        difficulty: "Medium",
        question: "Explain Linux Permissions (`chmod 750 deploy.sh` / `umask`) cleanly—and why does a script with `-rw-r--r--` (`644`) fail cleanly on `./deploy.sh`?",
        answer: "Numeric Octal bits combine **Read (`4`) + Write (`2`) + Execute (`1`)** across **Owner (`7 = rwx`)**, **Group (`5 = r-x`)**, and **Others (`0 = ---`)** cleanly. Mode `644` gives read/write WITHOUT execute (`x`) permission, causing `./deploy.sh` to return `Permission denied` unless marked executable (`chmod +x` or invoked explicitly via `bash deploy.sh`)! Remember directories ALSO require Execute (`x`) permission to `cd` / traverse files inside cleanly!",
        explanation: "Never fix permission denied blindly with lazy `chmod 777`—granting world write+execute creates huge local privilege escalation security vulnerabilities!",
        practicalExample: "Using tight `600` (`rw-------`) strictly for `.ssh/id_rsa` private keys avoids SSH refusing keys for insecure world readability cleanly.",
        followUps: ["How do you find which process holds port `8080` busy cleanly in Linux (`ss -tulpn | grep 8080` or `lsof -i :8080`)?", "Contrast **SymLinks** vs **Hard Links** briefly cleanly."],
      },
      {
        difficulty: "Hard",
        question: "A critical client portal suddenly fails for remote corporate branch users cleanly while working smoothly over mobile hotspot! Walk through structured network isolation cleanly.",
        answer: "Compare failing branch path cleanly against working mobile path across stack layers: **1) DNS Resolution**: run `dig portal.client.com` inside the failing branch vs `8.8.8.8` (corrupt split-horizon internal DNS returning stale private RFC 1918 IP?); **2) Routing & Tunneling**: verify corporate VPN/Firewall (`traceroute`/`mtr` showing packet drop at branch firewall rule or expired site-to-site IPSec SA!); **3) Path MTU / Fragmentation**: GRE/IPSec encapsulation shrinks effective MTU (`<1500 bytes`), silently dropping large TLS ServerHello/data packets when PMTUD ICMP `'Fragmentation Needed'` gets blocked cleanly (`MSS Clamping`)!; **4) TLS Proxy Inspection**: corporate SSL decrypt proxy failing modern TLS 1.3 cert pinning!",
        explanation: "Spotting **Path MTU Black Holes (`DF bit + blocked ICMP`)** or **Split-Horizon DNS** mismatches separates strong Infrastructure engineers instantaneously cleanly!",
        practicalExample: "Lowering VPN interface **TCP MSS clamping** to `1360 bytes` fixed mysterious hanging TLS handshakes across branch IPSec tunnels immediately cleanly.",
        followUps: ["Compare **Firewall vs Reverse Proxy Load Balancer** roles cleanly.", "Explain how **NAT / PAT** enables thousands of office laptops to share 1 public gateway IP."],
      },
      {
        difficulty: "Hard",
        question: "Code/SQL Review: An enterprise Java/.NET reporting job loops through 10,000 customer IDs querying `SELECT balance FROM accounts WHERE id = ?` inside one loop cleanly—taking 35 minutes! Fix both the SQL and app strategy.",
        answer: "Firing 10,000 sequential round-trip queries pays 10,000x network RTT latency (`10,000 x 3ms` + connection/parse overhead = minutes wasted!) cleanly! Fix cleanly via: **1) Batch Set-Based SQL** (`WHERE id = ANY(:ids)` chunked cleanly in batches of 500–1000 rows, OR a single SQL `JOIN` / window report inside DB); **2) Confirm Index Usage** (`CREATE INDEX` ensuring `id` uses B-Tree index scan rather than sequential scans); **3) Read Replica Offload + Streaming Cursors** so massive night reports don't contend against live customer OLTP writes cleanly!",
        explanation: "Shifting from row-by-row N+1 application loops to batched set-based SQL cuts batch durations 20x–100x reliably cleanly.",
        practicalExample: "Batching 1,000 IDs cleanly per `SELECT` collapsed a 35-minute nightly billing batch down cleanly into 18 seconds!",
        followUps: ["Compare **Stored Procedures** cleanly vs ORM application-layer batching regarding maintainability & DB scaling.", "How does Connection Pooling (`HikariCP`) reduce TCP+TLS DB setup tax?"],
      },
      {
        difficulty: "Expert",
        question: "Describe calmly prioritizing and automating recurring production L2/L3 support noise cleanly without letting critical SLA breaches slip.",
        answer: "Track incoming incident categories by **Volume x MTTR Pain** weekly (`Pareto 80/20`: often 2–3 noisy root defects cause 70% of alerts!): immediately triage active P1 SLAs calmly cleanly (rollback/failover first -> escalate cleanly with crisp context logs, never dumping raw un-investigated tickets blindly!), THEN automate top repetitive manual runbook fixes via Python/PowerShell/Ansible playbooks (self-healing restarts, disk log-rotate prevention, pre-emptive threshold alerts before 100% exhaustion) converting reactive firefighter toil permanently cleanly into zero-touch stability!",
        explanation: "Turning recurring tickets permanently into automated prevention shows immediate leadership value in managed infrastructure teams cleanly.",
        practicalExample: "Automating stuck-MQ consumer health verification + safe log compaction eliminated ~40 recurring weekend pager tickets/month permanently cleanly.",
        followUps: ["Compare **MTTR** (Mean Time To Recovery) cleanly against **MTTF / MTBF**.", "How do you write an executive incident bridge update calmly when root cause is STILL under active investigation cleanly?"],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with HCLTech?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared HCLTech software dev, infra/networking, and cloud interview topics." },
      { question: "Does PrepSpaces cover Linux, TCP/IP debugging, and Java/.NET/SQL?", answer: "Yes, questions blend HTTP 502/504 troubleshooting, Linux permissions, OS threads, DNS/MTU branch debugging, SQL batching, and SLA ownership." },
      { question: "Should candidates pair this with Computer Networks and Linux tracks?", answer: "Yes, combine cleanly with /ai-interview/computer-networks and /ai-interview/specializations/linux-shell-scripting." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type troubleshooting steps silently?", answer: "Yes, Text-Only Mode runs completely silently." },
    ],
  },

  "/ai-interview/companies/tech-mahindra": {
    directAnswer:
      "Independent Tech Mahindra-style mock interviews evaluate **Aptitude & Coding Screening clarity**, solid **Java/Python OOP & SQL fundamentals**, **Telecom / Enterprise Networking & QA Automation**, clean academic project walkthroughs, and polished client communication.",
    definition:
      "This independent practice profile simulates Tech Mahindra campus & lateral engineering loops across 10 modules spanning programming basics, DBMS/SQL, networking/telecom protocols, automated QA workflows, project ownership, and client-ready HR communication.",
    whyImportant:
      "Tech Mahindra delivers large-scale telecom (`5G/OSS/BSS`), enterprise IT, and QA engagements—interviewers verify crisp OOP/SQL fluency alongside strong networking/API testing fundamentals and articulate client speech.",
    targetAudience:
      "Campus Freshers, Java/Python Full-Stack Engineers, QA / Selenium / API Testers, and Telecom/Network Software Candidates.",
    keyTakeaways: [
      "Prepare crisp OOP fundamentals, clean array/string manipulation logic, and core SQL joins/constraints without syntactic sloppiness.",
      "Brush up cleanly on **Networking & Telecom Essentials** (OSI layers, TCP/UDP, DNS/HTTPS, REST vs SOAP/gRPC APIs, Mobile client latencies).",
      "Articulate **Clear Client Communication**: pause filler words cleanly in Voice Mode, structure answers top-down, and explain technical bugs simply.",
    ],
    practiceTip: "Pair Tech Mahindra practice cleanly with Communication Skills (/ai-interview/communication), Aptitude, and Computer Networks tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn clean coding loops/arrays/strings, OOP 4 pillars, basic SQL SELECT/WHERE/JOIN, and clear 60-second introduction." },
      { level: "Fresher / Student", focus: "Nail Campus screening: Java/Python exceptions, Collections basics, SDLC/Testing types, OSI 7 layers, and capstone defense cleanly." },
      { level: "Intermediate", focus: "Explain REST API testing (`Postman/RestAssured`), Selenium Explicit Waits/POM, SQL subqueries/indexes, and Agile Sprint ceremonies." },
      { level: "Experienced", focus: "Architect Spring Boot / Microservices event retries cleanly across telecom high-volume billing/CRM integrations (`REST`, `Kafka`, `OSS/BSS`)." },
      { level: "Advanced", focus: "Design resilient 5G/cloud edge telemetry pipelines cleanly, high-SLA performance tuning, and global client delivery leadership." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Strings, Palindromes, Array Frequency & Search", "HashMap/Set duplicate removal cleanly", "Clean modular helpers & dry runs"],
      "role-specific-technical": ["OSI/TCP-IP & Telecom HTTP/REST/gRPC", "QA Automation (Selenium/API/Regression)", "Java/Python OOP + SQL GroupBy/Joins"],
      "hr-behavioral": ["Polished structured client speaking", "Team agility across global stacks", "Ownership during shifting release scopes"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Name the **7 Layers of the OSI Model** from Physical up to Application cleanly—and identify which layer Switches, Routers, TCP/UDP, and HTTPS operate cleanly on.",
        answer: "Bottom to top (**PDNT-SPA**): `1. Physical` (cables/fiber/radio bits), `2. Data Link` (Ethernet MAC frames, **L2 Switches**), `3. Network` (IP addressing/routing, **L3 Routers**), `4. Transport` (end-to-end segments/ports, **TCP/UDP**), `5. Session` (session establishment), `6. Presentation` (encoding/TLS encryption/compression), `7. Application` (**HTTP/HTTPS, DNS, SMTP, SSH**—often grouped cleanly with 5–6 inside TCP/IP's 4-layer Application model!).",
        explanation: "Connecting each layer to real tools (`Switch = L2`, `Router = L3`, `NGINX L7 HTTP Load Balancer`) turns textbook memory cleanly into applied skill.",
        practicalExample: "Checking `ping` tests L3 IP reachability cleanly, while `curl` checks L7 HTTP application health.",
        followUps: ["Compare **HTTP/REST** vs **SOAP** (XML WSDL contracts still seen in legacy telecom billing!) cleanly.", "Explain what **`HTTPS TLS` adds cleanly on top of raw HTTP**."],
      },
      {
        difficulty: "Medium",
        question: "Compare **OOP Runtime Method Overriding** vs **Compile-Time Overloading**, AND contrast **`ArrayList` vs `LinkedList` vs `HashSet`** cleanly in Java/Python equivalents.",
        answer: "Overloading varies method parameter types/counts inside one class cleanly at compile time; Overriding redefines inherited parent methods cleanly in subclasses dispatched dynamically at runtime. `ArrayList` backs dynamic arrays providing O(1) indexed access & tight cache locality (slower mid-inserts O(N)); `LinkedList` stores double-linked heap nodes (fast splice at known nodes, poor O(N) indexed lookup & cache misses); `HashSet` stores unique elements via hash buckets giving O(1) amortized membership/deduplication (`contains()`) without duplicate items!",
        explanation: "Picking `HashSet` cleanly for membership lookups drops repeated loop checks from `O(N)` down cleanly to `O(1)`!",
        practicalExample: "Deduplicating 100,000 incoming telecom CDR event IDs cleanly with a `HashSet` finishes in ~20ms vs ~15 seconds inside a list scan.",
        followUps: ["Why does Java forbid creating primitive `List<int>` directly without `Integer` wrapper boxing?", "Contrast `String` immutability vs `StringBuilder` inside loops cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Write and trace cleanly how to **Remove Duplicates** OR find the **First Non-Repeating Character** in a string in `O(N)` time.",
        answer: "Scan the string ONCE counting character occurrences into a frequency array `int[256]` (or `LinkedHashMap<Character, Integer>` preserving insertion order cleanly!), then iterate a second linear pass checking which first character holds `count == 1` (`O(N)` time, `O(1)` bounded alphabet space cleanly)! Similarly preserving order while deduplicating inserts seen chars cleanly into a `Set` appending new unseen ones to a `StringBuilder`.",
        explanation: "Two clean passes over O(1) fixed character frequency stay readable, fast, and free of nested `O(N^2)` `indexOf == lastIndexOf` tricks!",
        practicalExample: "Scanning stream token labels cleanly in `O(N)` keeps API payload sanitization microsecond-fast.",
        codeExample: {
          language: "python",
          title: "First Non-Repeating Character in O(N)",
          code: `def first_unique_char(s: str) -> str | None:
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in s:
        if counts[ch] == 1:
            return ch
    return None`,
        },
        followUps: ["What if characters are case-insensitive (`'A'` == `'a'`) or contain spaces?", "Compare `HashMap` vs **`LinkedHashMap`** insertion ordering cleanly."],
      },
      {
        difficulty: "Hard",
        question: "For QA / Telecom Integration roles: Explain designing an **Automated API Regression Suite** validating an order activation flow (`Create Subscriber -> Activate Plan -> Billing Check`) cleanly against flaky environments.",
        answer: "Keep tests independent and deterministic: seed unique isolated dynamic subscriber IDs per test execution (no shared hardcoded phone numbers colliding across CI runs!), chain state cleanly (`POST /subscribers` extracts dynamic `subscriberId` cleanly for `POST /activate` and `GET /billing`), assert BOTH HTTP status + JSON Schema contract + negative failures (`409 duplicate activation`, `400 invalid planId`, `401 expired token`), mock flaky external third-party payment sandboxes cleanly via WireMock where needed, and run automatically in CI PR gates!",
        explanation: "Separating fast API integration tests cleanly ahead of heavy browser Selenium clicks speeds release verification 10x reliably cleanly.",
        practicalExample: "Generating unique UUID test subscribers per CI test cut cross-run `'Subscriber already active'` failures cleanly to zero.",
        followUps: ["Compare **Regression Testing** vs **Sanity Testing** on hotfix builds.", "How do Selenium **Explicit Waits (`WebDriverWait`)** prevent dynamic telecom portal SPA flakes?"],
      },
      {
        difficulty: "Hard",
        question: "How do telecom & high-volume enterprise backends handle **Concurrent Duplicate Billing Events (`Idempotency`)** when mobile towers/gateways retry timed-out HTTP requests twice cleanly?",
        answer: "Assign every unique usage/billing event a client/origin **Unique Transaction / Event ID** stored inside a `UNIQUE` indexed Postgres/MySQL `billing_events(event_id)` ledger column! Wrapping credit deduction + event insertion cleanly inside ONE local ACID transaction causes the second duplicate retry to hit a clean unique-constraint conflict—caught gracefully to return `200 Already Processed` cleanly without double-charging the subscriber!",
        explanation: "Never check `SELECT exists(...)` followed separately by `UPDATE balance` outside unique constraints—two parallel retries slip past `SELECT` within milliseconds cleanly!",
        practicalExample: "Unique index constraints + transactional inserts eliminated phantom double top-up deductions during weak 4G cell handovers cleanly.",
        followUps: ["Why can retrying a broken 400 Bad Request endlessly waste client battery & server queues (`retry ONLY 429/502/503/504 timeouts!`)?", "Compare REST JSON payload overhead cleanly vs compact **Protobuf / gRPC** binary payloads for high-frequency mobile telemetry."],
      },
      {
        difficulty: "Expert",
        question: "Demonstrate client communication polish cleanly: `'A client business lead rejects your clean normalized database refactor saying \"Just duplicate it in Excel/one flat table—launch is in 3 days!\" How do you navigate this calmly?'`",
        answer: "Validate their launch urgency politely first cleanly rather than arguing academic purity (`'Launch Friday is top priority—let's protect that cleanly'`); translate technical risk clearly into THEIR concrete business pain (`'Stuffing invoices flat into one editable table creates silent duplicate billing errors and breaks refund totals cleanly after Day 10'`); propose a **fast clean MVP compromise** hitting Friday safely (`'We can ship the 3 clean core relational tables today in the exact same time—and export ONE read-only automated flat CSV view cleanly so business analysts still get their familiar spreadsheet layout safely Friday!'`).",
        explanation: "Bridging client UX needs cleanly without compromising core data integrity wins Consulting & Enterprise engineering leads immediately cleanly.",
        practicalExample: "Providing an automated SQL View / BI export cleanly satisfied business reporting expectations without corrupting underlying transactional tables.",
        followUps: ["How do you explain technical debt cleanly in non-technical status meetings?", "Prepare 2 thoughtful questions to ask a Tech Mahindra Delivery Manager cleanly at close."],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Tech Mahindra?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared Tech Mahindra campus, telecom/networking, QA, and Java/Python engineering rounds." },
      { question: "Does PrepSpaces cover OSI/TCP-IP, OOP/SQL, QA API testing, and Communication?", answer: "Yes, questions blend network layers, O(N) coding, SQL/idempotency, API regression testing, and calm client communication." },
      { question: "Should candidates pair this with Communication and Networks tracks?", answer: "Yes, combine cleanly with /ai-interview/communication, /computer-networks, and /testing/api-testing." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I practice silently in Text Mode?", answer: "Yes, click Use text instead cleanly anytime." },
    ],
  },

  "/ai-interview/companies/cognizant": {
    directAnswer:
      "Independent Cognizant-style mock interviews (aligned across **GenC, GenC Elevate, and GenC Pro/Next** expectations) focus on **Java/Python/C# clean coding**, **SQL query writing (`JOINS`, aggregates, subqueries)**, **Spring/React/.NET project fundamentals**, **QA automation discipline**, and crisp team ownership.",
    definition:
      "This independent practice profile simulates Cognizant GenC & lateral enterprise loops across 10 modules spanning algorithmic problem solving, SQL query craft, OOP/REST full-stack delivery, QA Selenium/API basics, and clear client behavioral stories.",
    whyImportant:
      "GenC Next / Pro assessments test live SQL query writing plus clean coding logic heavily alongside honest defense of claimed full-stack/QA project stacks.",
    targetAudience:
      "Campus Freshers targeting Cognizant GenC / GenC Next, Full-Stack Java/React/.NET Engineers, Data Analysts, and QA Automation SDETs.",
    keyTakeaways: [
      "Practice writing **Multi-Table SQL Queries (`JOIN + GROUP BY + HAVING + Window Rank`)** cleanly without syntax blunders—Cognizant interviews consistently test SQL fluency!",
      "Understand full-stack request lifecycles cleanly (**React/Angular -> JSON Fetch -> Spring Boot/Express REST Controller -> Service/Validation -> SQL DB**).",
      "Keep calm crisp explanations around **QA/Selenium locators, API status codes, and capstone bugs solved**.",
    ],
    practiceTip: "Pair Cognizant practice cleanly with Java (/ai-interview/programming/java), SQL/DBMS, and Selenium tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn clean Java/Python syntax, basic OOP classes/objects, SQL SELECT/JOIN queries, and crisp self-introduction." },
      { level: "Fresher / Student", focus: "Nail GenC basics: Array/String frequency logic, 3NF normalization, Collections (`List`/`Map`/`Set`), and project architecture walkthrough." },
      { level: "Intermediate", focus: "Target **GenC Next / GenC Pro**: clean SQL window queries, Sliding Windows/Binary Search, Spring Boot DI/JPA basics, and Selenium POM." },
      { level: "Experienced", focus: "Architect lateral Full-Stack Cloud services (`Java Spring + React + SQL optimization`), CI/CD Jenkins/Actions pipelines, and QA test design." },
      { level: "Advanced", focus: "Lead multi-squad enterprise modernization projects cleanly across REST/Microservices resilience, observability, and mentoring." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Arrays, Strings, Sliding Window & Binary Search", "HashMap/Stack clean implementations", "Complexity breakdown cleanly"],
      "role-specific-technical": ["SQL Joins, Subqueries, Window Rank & Acid", "Java Collections / Spring / React full-stack flow", "Selenium Explicit Waits & API Validation"],
      "hr-behavioral": ["Client ownership & team reliability", "Handling shifting project scopes", "Continuous tech upskilling stories"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Trace what happens end-to-end cleanly when a user submits a Login Form inside a **React + Spring Boot/Node + SQL** web application.",
        answer: "1) React validates non-empty inputs cleanly and sends `POST /api/login` (`HTTPS` encrypted JSON credentials); 2) Backend Router parses DTO cleanly, queries user row safely via **Parameterized SQL** (`WHERE email = ?` preventing SQL injection!), verifies password hash using constant-time **`bcrypt`/`Argon2` verification** (`never plain plaintext comparison!`); 3) Backend signs a short-lived JWT or **`HttpOnly; Secure; SameSite` Session Cookie** returning `200 OK` (or generic `401 Invalid credentials` without revealing whether the email exists!); 4) React stores session cleanly and routes to Dashboard!",
        explanation: "Mentioning **parameterized SQL, bcrypt/Argon2 hashing, HttpOnly cookies, and generic 401 anti-enumeration errors** immediately showcases mature full-stack intuition cleanly!",
        practicalExample: "Returning generic `'Invalid email or password'` cleanly stops attackers from scraping registered customer emails on public login endpoints.",
        followUps: ["Compare storing JWTs inside `localStorage` cleanly vs `HttpOnly` cookies against **XSS vs CSRF** risks!", "Why do CORS errors trigger in browser frontend calls to different backend ports cleanly (`Access-Control-Allow-Origin`)?"],
      },
      {
        difficulty: "Medium",
        question: "Write and explain a SQL query cleanly returning each Department's **Highest-Paid Employee Name**, handling departments with ZERO employees cleanly (`Department -> Employees`).",
        answer: "Start from `Departments d LEFT JOIN Employees e` cleanly if showing empty departments with NULLs (or filter ranked salaries cleanly via `DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)` inside a CTE!). Using `DENSE_RANK()` beats naive `GROUP BY dept_id` + `MAX(salary)` cleanly because plain `GROUP BY` cannot safely select the matching non-aggregated `emp_name` without subqueries or window functions!",
        explanation: "Always point out cleanly why `SELECT dept_id, emp_name, MAX(salary) FROM employees GROUP BY dept_id` is invalid standard SQL!",
        practicalExample: "Combining `LEFT JOIN` with a `RANK() = 1` CTE preserves even newly created empty departments cleanly in HR reports.",
        codeExample: {
          language: "sql",
          title: "Top Earner Per Department Handling Empty Depts Cleanly",
          code: `WITH ranked_emp AS (
  SELECT dept_id, emp_name, salary,
         DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
  FROM employees
)
SELECT d.dept_name, r.emp_name, r.salary
FROM departments d
LEFT JOIN ranked_emp r ON r.dept_id = d.id AND r.rnk = 1;`,
        },
        followUps: ["Contrast **`RANK()`**, **`DENSE_RANK()`**, and **`ROW_NUMBER()`** on salary ties cleanly.", "Compare **Subquery** vs **CTE** readability and performance cleanly."],
      },
      {
        difficulty: "Medium",
        question: "In Java interviews (GenC Pro/Next): Compare **`String`**, **`StringBuilder`**, and **`StringBuffer`**—plus why **`HashMap` isn't thread-safe**!",
        answer: "`String` is **immutable** (thread-safe, String Pool caching, every `+` concatenation inside a 10k-iteration loop allocates 10k garbage String objects O(N^2)!); **`StringBuilder`** provides fast mutable character buffers cleanly (**not synchronized**, fastest for single-threaded loops!); **`StringBuffer`** adds `synchronized` locks around methods (thread-safe legacy overhead largely replaced cleanly inside modern single-thread loops by `StringBuilder`). Meanwhile plain `HashMap` lacks synchronization—concurrent structural writes risk race corruption or lost puts cleanly until switched to **`ConcurrentHashMap`**!",
        explanation: "Always highlight **String Pool interning** (`\"abc\" == \"abc\"` vs `new String(\"abc\")`) + `StringBuilder` inside loops cleanly.",
        practicalExample: "Rewriting a CSV export loop cleanly from `csv += row` to `StringBuilder.append(row)` shaved memory GC stalls dramatically cleanly.",
        followUps: ["Compare Java **`final` class / method / variable** constraints cleanly.", "How do **`equals()` and `==`** differ for Java `Integer` (`100` vs `1000` cache!) cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "DSA Coding (GenC Pro/Next): Given an integer array containing positive/negative stocks or subarrays, explain **Kadane's Algorithm** (`Maximum Subarray Sum`) AND verify what fails if ALL elements are negative!",
        answer: "**Kadane's Algorithm** scans left-to-right maintaining `currentMax = max(nums[i], currentMax + nums[i])` and `globalMax = max(globalMax, currentMax)` in `O(N)` time & `O(1)` space cleanly—resetting cleanly whenever carrying negative prior prefix sum strictly hurts future numbers! Crucially, initialize BOTH `currentMax = nums[0]` and `globalMax = nums[0]` cleanly (NOT `0`!)—initializing `globalMax = 0` falsely returns `0` cleanly when inputs like `[-5, -2, -8]` should return `-2`!",
        explanation: "Testing all-negative inputs (`[-5, -2, -8]`) upfront immediately prevents one of the most frequent Kadane bugs cleanly.",
        practicalExample: "Same single-pass prefix state reset logic extends cleanly to Best Time to Buy & Sell Stock (`minPriceSoFar`) cleanly in `O(N)`.",
        followUps: ["How do you adapt Maximum Subarray cleanly to return exact start & end indices cleanly?", "Solve **Maximum Product Subarray** cleanly explaining why negative flips require tracking BOTH `maxProd` AND `minProd`!"],
      },
      {
        difficulty: "Hard",
        question: "For QA / Selenium GenC tracks: Why do dynamic React/Angular web apps break XPath selectors (`//div[2]/div[4]/input`) during builds—and what locator strategy makes suites resilient?",
        answer: "Positional hierarchy XPaths break cleanly the moment a developer wraps a single extra styling `<div>` or toggles an alert banner! Anchor tests strictly on resilient attributes: **`data-testid` / `data-cy`** semantic hooks or accessible **ARIA roles & visible labels (`By.cssSelector(\"[aria-label='Search']\")` / Playwright `getByRole`)**, paired cleanly with Explicit **`WebDriverWait` (`ExpectedConditions`)** instead of fixed `Thread.sleep()` delays inside **Page Object Models (POM)** cleanly!",
        explanation: "Separating brittle CSS layout structure cleanly away from automated test selectors slashes weekly test-maintenance churn by 80% cleanly.",
        practicalExample: "Converting brittle multi-div XPath clicks across a checkout flow onto `data-testid` attributes kept suites green through 3 UI redesigns cleanly!",
        followUps: ["Explain handling a **NoSuchElementException** vs **TimeoutException** vs **StaleElementReferenceException** cleanly.", "Compare **API Testing** vs **UI E2E Testing** return on CI time investment."],
      },
      {
        difficulty: "Expert",
        question: "Tell a strong ownership story cleanly when asked: `'Describe a tough bug or deadline crunch where you took initiative cleanly to rescue a project milestone without burning team trust.'`",
        answer: "Structure cleanly with **STAR (`15% S / 10% T / 55% I-Action / 20% R`)**: e.g., staging integration broke 48 hours before demo (`Situation/Task`); systematically checked API payload/SQL logs directly rather than pointing fingers across frontend/backend (`Action`: isolated a timezone ISO parsing mismatch + missing CORS preflight header, coordinated a concise 15-min fix cleanly with peer dev, and wrote smoke Postman/API checks verifying all critical endpoints); delivered smooth zero-error live demo + added checklist doc cleanly (`Result`)!",
        explanation: "Calm debugging ownership without blaming peers earns high marks across enterprise delivery teams cleanly.",
        practicalExample: "Running smoke Postman contract checks ahead of demos catches silent integration mismatches cleanly before client eyes see them.",
        followUps: ["Are you open to ramping smoothly onto Cloud, Data, or Full-Stack roles aligned with team needs?", "What thoughtful questions do you have about Cognizant's engineering growth paths?"],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Cognizant?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared Cognizant GenC, GenC Next/Pro, and lateral engineering loops." },
      { question: "Does PrepSpaces cover SQL ranking queries, Java strings/collections, Kadane DSA, and QA?", answer: "Yes, questions test end-to-end web auth flows, SQL `DENSE_RANK()`, Java `StringBuilder`/Collections, Kadane edge cases, Selenium resilience, and STAR stories." },
      { question: "Should candidates pair this with Java, SQL/DBMS, and Selenium tracks?", answer: "Yes, combine cleanly with /ai-interview/programming/java, /database/sql-dbms, and /testing/selenium." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I practice silently in Text Mode?", answer: "Yes, Text-Only Mode runs completely without mic setup." },
    ],
  },

  "/ai-interview/companies/accenture": {
    directAnswer:
      "Independent Accenture-style mock interviews combine **Pseudocode / Cognitive logic clarity**, **Cloud & SDLC fundamentals**, clear explanation of **Java/Python/SQL capstone architectures**, and **Client Consulting Communication** showing teamwork, stakeholder adaptability, and calm problem ownership.",
    definition:
      "This independent practice profile simulates Accenture Associate Software Engineer (ASE), Advanced ASE, and Technology Consulting lateral loops across 10 modules spanning pseudocode tracing, cloud/SDLC, project defense, SQL/API fundamentals, and polished consulting behaviors.",
    whyImportant:
      "Beyond basic coding fluency, Accenture panels heavily screen for clear structured speech, zero jargon rambling when explaining projects to stakeholders, and eagerness to build across Cloud, Data, and Full-Stack client teams.",
    targetAudience:
      "Campus Freshers (ASE / AASE), Technology Consulting Analysts, Cloud/DevOps Engineers, and Full-Stack Java/Python Developers.",
    keyTakeaways: [
      "Trace **Pseudocode / Recursion / Bitwise Output Questions** carefully line-by-line cleanly without losing variable values or off-by-one loop boundaries!",
      "Frame capstone or work projects using **Business Problem Solved -> Cloud/DB Architecture -> Testing/Deployment -> Stakeholder Outcome** rather than listing raw file names.",
      "Demonstrate crisp client communication (`BLUF` bottom-line-first clarity + constructive conflict resolution) cleanly in Voice Mode.",
    ],
    practiceTip: "Pair Accenture practice cleanly with Communication Skills (/ai-interview/communication), Cloud Computing, and Business Intelligence tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Practice tracing pseudocode loops/recursion outputs accurately cleanly alongside clean OOP/SQL basics and 60s pitch." },
      { level: "Fresher / Student", focus: "Nail ASE/AASE rounds: Arrays/Strings coding, Cloud IaaS/PaaS/SaaS, Agile ceremonies, SQL Joins, and clear capstone stories." },
      { level: "Intermediate", focus: "Explain AWS/Azure VPC/IAM security cleanly, REST API testing/status codes, CI/CD pipelines, and client requirement clarification." },
      { level: "Experienced", focus: "Architect lateral Enterprise Cloud migrations cleanly, cost/SLA FinOps trade-offs, microservices security, and client delivery leadership." },
      { level: "Advanced", focus: "Lead multi-squad Digital Transformation consulting blueprints balancing legacy integration cleanly with business KPIs." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Pseudocode loop & recursion tracing", "Array/String/Map problem solving", "Clean edge-case checking aloud"],
      "role-specific-technical": ["Cloud (AWS/Azure) IaaS/PaaS & Shared Responsibility", "SDLC Agile vs Waterfall & CI/CD", "Capstone Project ER Schema + APIs"],
      "hr-behavioral": ["Client consulting communication clarity", "Managing changing client priorities", "Cross-cultural team empathy"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare **IaaS**, **PaaS**, and **SaaS** cleanly across Cloud Computing with the **Shared Responsibility Security Model**.",
        answer: "In **IaaS** (AWS EC2 / Azure VMs), the cloud provider secures physical hardware/networking while YOU patch the OS, runtime, firewalls, and application security. In **PaaS** (Heroku / Elastic Beanstalk / App Service), the provider patches OS & runtime scaling while YOU own your app code, data access, and IAM configurations cleanly. In **SaaS** (Salesforce / Gmail), the vendor manages the full software stack while you strictly configure tenant users, RBAC permissions, and data hygiene!",
        explanation: "Crucial nuance cleanly: across ALL three tiers, **Data Classification, User Identity/MFA, and Client Access Governance ALWAYS remain YOUR responsibility**!",
        practicalExample: "Moving internal Spring APIs from unpatched VMs onto PaaS / managed containers eliminates monthly OS kernel CVE patching toil cleanly.",
        followUps: ["Contrast **Public Cloud vs Private Cloud vs Hybrid Cloud** enterprise motivations cleanly.", "Explain what **Auto Scaling + Load Balancers** accomplish during sudden seasonal traffic spikes."],
      },
      {
        difficulty: "Medium",
        question: "Walk through explaining YOUR flagship college or client project cleanly in 90 seconds to a **non-technical Consulting Stakeholder** without losing technical credibility.",
        answer: "Lead **Business Problem First -> Simple Architecture Analogy -> Impact Verified**: `'Small clinics struggled losing paper follow-ups cleanly; I built an automated web reminder portal backed by a relational SQL database and encrypted login APIs. Every patient visit triggers one scheduled notification job—cutting missed follow-up visits cleanly in our pilot tests by 35% cleanly without manual spreadsheets.'` Invite deeper follow-ups cleanly afterward (`'Happy to walk through either the SQL schema or API auth details!'`).",
        explanation: "Leading with business pain before diving into 'React Redux Axios Express JWT' instantly passes consulting communication checks cleanly.",
        practicalExample: "Avoiding unexplained acronyms like 'ORM', 'CORS', or 'B-Tree' until asked directly keeps executive stakeholders engaged smoothly cleanly.",
        followUps: ["Now explain the **exact technical bottleneck** inside that same project clearly cleanly for a Senior Architect!", "How do you handle a client adding three unplanned screens 4 days before UAT sprint demo?"],
      },
      {
        difficulty: "Medium",
        question: "Trace recursion & pointer/reference semantics cleanly: Given a small function passing an Array/List by reference vs integer primitive by value, why does mutating one persist outside while reassigning the parameter doesn't?",
        answer: "Most modern managed runtimes (Java, Python, JS, C#) pass **Object References BY VALUE**: mutating elements inside the shared heap array (`arr[0] = 99` or `list.append(9)`) remains visible cleanly to the caller because both caller and function point to the same heap list—whereas reassigning the local parameter variable cleanly (`arr = new int[]{1, 2}`) ONLY points the local stack parameter to a fresh heap object leaving the caller's original variable untouched!",
        explanation: "Explaining this cleanly resolves 90% of Accenture pseudocode dry-run traps in Java/Python/C# immediately.",
        practicalExample: "Knowing local reference rebinding doesn't mutate caller lists prevents subtle broken recursive tree/list helper methods.",
        followUps: ["Contrast **Iterative vs Recursive** DFS/Fibonacci across call-stack memory (`O(N)` stack frames vs `O(1)`).", "Spot the bug cleanly in `for (int i = 0; i <= arr.length; i++)` (`IndexOutOfBounds` off-by-one!)."],
      },
      {
        difficulty: "Hard",
        question: "Design a basic **Enterprise Document Portal Integration** connecting an external Vendor REST API reliably when the vendor periodically returns slow 504 timeouts or duplicate webhooks.",
        answer: "Place an asynchronous durable queue (`SQS/RabbitMQ/Outbox`) cleanly between user requests and slow external Vendor calls so portal saves stay fast! Wrap outbound vendor client calls with strict **connection/read timeouts (`5s`) + Bounded Exponential Backoff Jitter + Circuit Breaker** (failing gracefully rather than stalling portal threads!), store vendor transaction keys inside a **`UNIQUE` idempotency column** so duplicate retry webhooks never create double approvals, and log structured correlation IDs cleanly for support reconciliation.",
        explanation: "Never fire un-timeouted external vendor calls synchronously inside primary checkout/portal HTTP workers cleanly!",
        practicalExample: "Moving slow external ERP invoice sync onto an async retry queue cut portal save timeouts from 8% cleanly down to 0%.",
        followUps: ["Compare **`PUT`** vs **`POST`** HTTP semantics cleanly in REST integration contracts.", "How does an API **Rate Limit (`429 Retry-After`)** affect batch nightly client syncs cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "Explain **Continuous Integration / Continuous Delivery (CI/CD)** benefits cleanly when onboarding a 12-person client team previously copying builds manually via ZIP/FTP servers.",
        answer: "Manual FTP/ZIP deploys suffer missing env configs, untested regressions overwriting production, zero rollback history, and Friday release nightmares! Moving cleanly into Git PRs + automated CI builds (`lint -> unit tests -> static security scans -> immutable build artifact`) + staged Dev/QA/Prod automated deploys enforces repeatable quality gates cleanly, catches merge defects within minutes rather than pre-launch QA weeks, provides instant commit traceability, and lets teams ship smaller safer increments with confident 1-click rollbacks cleanly!",
        explanation: "Framing CI/CD benefits directly in reduced client outage risk + faster safe release cadence resonates cleanly with Accenture cloud leads.",
        practicalExample: "Automating smoke Postman checks cleanly inside PR pipelines caught a missing prod config environment flag before staging deployment.",
        followUps: ["Compare **Blue-Green** vs **Rolling** zero-downtime deployment cleanly.", "What checks belong inside a PR **Definition of Done (DoD)**?"],
      },
      {
        difficulty: "Expert",
        question: "Tell a strong situational story: `'You uncover a major functional misunderstanding between the written Business Requirements Doc (BRD) and what end-users ACTUALLY need mid-build. What do you do cleanly?'`",
        answer: "Pause silently guessing or blindly building something useless just 'to obey Jira'! Verify cleanly immediately (`Situation/Task`); trace exact contradiction concisely using quick screen mockups/concrete data scenarios (`Action`: scheduled a 20-min alignment huddle cleanly with BA/Client Lead + Team Lead presenting Option A strictly per BRD vs Option B solving actual user workflow + timeline impact transparently); got written Change Request sign-off smoothly before sinking days into wrong code (`Result`)!",
        explanation: "Consulting excellence rewards surfacing requirement ambiguities cleanly *before* burning budget—not passively saying `'I just followed the wrong ticket!'`",
        practicalExample: "Catching an ambiguous tax-inclusive vs tax-exclusive invoice formula early saved an entire sprint of rework cleanly.",
        followUps: ["How do you build rapport smoothly with skeptical legacy client engineers during migrations cleanly?", "Share two thoughtful questions about Accenture's Cloud/AI engineering centers."],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Accenture?", answer: "No. This is an independent PrepSpaces practice track grounded in publicly shared Accenture ASE/AASE, cloud, and consulting interviews." },
      { question: "Does PrepSpaces test Cloud IaaS/PaaS, Communication, and Coding together?", answer: "Yes, questions balance pseudocode tracing, cloud security models, CI/CD, resilient integrations, and non-technical stakeholder storytelling." },
      { question: "Should candidates pair this with Communication and Cloud tracks?", answer: "Yes, combine cleanly with /ai-interview/communication, /cloud, and /aptitude." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations silently?", answer: "Yes, Text-Only Mode runs with zero mic setup." },
    ],
  },

  "/ai-interview/companies/capgemini": {
    directAnswer:
      "Independent Capgemini-style mock interviews emphasize **Pseudocode & Core Data Structures**, solid **Java/Spring or .NET/Angular stack foundations**, **SQL DBMS queries**, **Agile QA & SDLC workflows**, and calm client communication cleanly.",
    definition:
      "This independent practice profile simulates Capgemini Analyst/Senior Analyst and lateral Full-Stack/QA loops across 10 modules spanning pseudocode & DS clarity, OOP, SQL queries, Agile testing, capstone architecture, and HR alignment.",
    whyImportant:
      "Capgemini technical interviews pair crisp foundational programming & SQL checks directly alongside clear Agile collaboration & project ownership questions cleanly.",
    targetAudience:
      "Campus Freshers targeting Capgemini Analyst / Senior Analyst, Java/Spring/.NET Full-Stack Engineers, and QA Automation Candidates.",
    keyTakeaways: [
      "Master **Java/.NET OOP Contracts, String/Collections internals, Exception flows, and Stack vs Heap memory** cleanly.",
      "Write clean **SQL Joins, `GROUP BY`, `HAVING`, and Subqueries** without mixing up pre- vs post-aggregation filters.",
      "Articulate **Agile Scrum workflows & Manual/Automated Testing roles (`Smoke vs Regression`, `Severity vs Priority`)** cleanly even as a developer!",
    ],
    practiceTip: "Pair Capgemini practice cleanly with Java (/ai-interview/programming/java), Manual Testing, and SQL/DBMS tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn clean C/Java/C# loops, bitwise & operator precedence in pseudocode, OOP concepts, and basic SQL syntax." },
      { level: "Fresher / Student", focus: "Nail Campus interviews: Linked Lists vs Arrays, Stacks/Queues, `equals()` vs `==`, SQL joins, and clean capstone story." },
      { level: "Intermediate", focus: "Target Senior Analyst / lateral roles cleanly: Spring Boot / ASP.NET Core REST APIs, DB indexing basics, and JUnit/Selenium." },
      { level: "Experienced", focus: "Architect clean microservices pagination/security, SQL query optimization, CI/CD test gates, and cross-functional squad delivery." },
      { level: "Advanced", focus: "Lead European/global enterprise digital delivery integrations cleanly balancing legacy ERP sync, cloud reliability, and coaching." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Pseudocode bitwise & recursion tracing", "Stack/Queue/HashMap problem solving", "Two-Pointer / Sorting fundamentals"],
      "role-specific-technical": ["Java/Spring or .NET OOP depth", "SQL Joins, Views & Normalization", "Agile Scrum, Git & Testing Fundamentals"],
      "hr-behavioral": ["Client delivery collaboration", "Adaptability across client domains", "Accountability & honest communication"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare a **Stack (LIFO)** and a **Queue (FIFO)** cleanly with two concrete real software system applications for each.",
        answer: "A **Stack** follows Last-In-First-Out (`push`/`pop` at top in `O(1)`): powering function Call Stacks / Recursion frames, Browser Back/Undo history, and balanced parentheses validation. A **Queue** follows First-In-First-Out (`enqueue` tail / `dequeue` head in `O(1)` cleanly via circular array/linked deque): powering OS task/print scheduling, Level-Order Tree **BFS**, and async producer-consumer job queues!",
        explanation: "Bonus clarity: note how a **Double-Ended Queue (`Deque`)** implements BOTH Stack & Queue uniformly and powers Java's modern preferred `ArrayDeque` ahead of synchronized legacy `Stack`!",
        practicalExample: "Using BFS Queue for shortest unweighted path finding vs Stack for iterative DFS prevents call-stack overflow on deep trees cleanly.",
        followUps: ["How can you implement a working **Queue cleanly using TWO Stacks** (`amortized O(1)` per op)?", "Compare **Circular Queue** vs naive array queue regarding wasted shifted indices cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Explain **`finally` blocks**, **Garbage Collection**, and **`immutable` objects (`String`, Java Records)** cleanly when building bug-free Java/.NET backends.",
        answer: "`finally` executes cleanup logic reliably whether `try` succeeds OR throws—modern **`try-with-resources` (`AutoCloseable`)** / C# `using` automates closing sockets/files cleanly without verbose leaks (`note System.exit(0)` or JVM crashes skip `finally`!). **Garbage Collection** automatically reclaims unreachable heap objects (eliminating manual `free()` dangling pointers while STILL leaking memory if static caches hold forgotten collections forever!). Meanwhile **Immutable objects** (all `private final` fields, no setters, defensive copies of mutable arrays) make keys safe inside HashMaps AND naturally thread-safe with zero locks cleanly!",
        explanation: "Highlighting that GC *does NOT eliminate logical memory leaks* (`unbounded static HashMaps / unclosed listeners`) shows mature runtime understanding cleanly.",
        practicalExample: "Making DTO config records immutable prevented accidental mutation races cleanly across shared web controller caches.",
        followUps: ["Why can forgetting to close JDBC `Connection` / `ResultSet` leak DB pool slots cleanly even WITH Garbage Collection?", "Compare Java **`Comparator`** vs **`Comparable`** sorting interfaces cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Compare **SQL `Views`**, **`Indexes`**, and **`Stored Procedures`** cleanly—when do Indexes hurt writes cleanly instead of just helping reads?",
        answer: "A **View** saves a reusable logical `SELECT` query shortcut simplifying reporting security (without duplicating physical rows unless `MATERIALIZED`). An **Index (B+Tree)** stores sorted key pointers speeding `WHERE`/`JOIN`/`ORDER BY` lookups dramatically (`O(log N)` vs `O(N)` scans) at the cost of extra disk space AND updating every attached index on every `INSERT`/`UPDATE`/`DELETE`—so over-indexing write-heavy tables slows writes! **Stored Procedures** encapsulate precompiled SQL batches inside the DB server cleanly (`reducing multi-step network chattiness while harder to version-control & unit-test than clean application layers`).",
        explanation: "Noting cleanly the **Index Write-Amplification Trade-Off** immediately separates practical DB understanding from textbook definitions.",
        practicalExample: "Dropping 6 redundant unused indexes off a high-volume telemetry audit table doubled insert throughput cleanly without hurting queries.",
        followUps: ["Contrast **Clustered vs Non-Clustered Indexes** briefly.", "Why does running `SELECT *` blindly inside production APIs hurt network bandwidth and Covering Index scans cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "Coding walkthrough: Implement **Binary Search** cleanly on a sorted array (`find target or first occurrence >= target`)—and point out the classic `mid` integer overflow bug!",
        answer: "Initialize `low = 0, high = n - 1` cleanly (`O(log N)` time, `O(1)` space); NEVER write `mid = (low + high) / 2` cleanly because `low + high` overflows 32-bit signed integers cleanly above `2^30`! Write **`mid = low + (high - low) / 2`** cleanly! When searching leftmost occurrence (`lower_bound`), don't exit immediately on `nums[mid] == target`—record `ans = mid` and keep shrinking `high = mid - 1` cleanly to uncover earlier duplicates!",
        explanation: "Pointing out `(low + high)` overflow AND handling duplicate elements via `ans` boundary narrowing proves complete algorithmic sharpness cleanly.",
        practicalExample: "Same `lower_bound` Binary Search cleanly finds `'First Bad Version'` in Git bisect or log timestamp boundaries cleanly!",
        codeExample: {
          language: "java",
          title: "Overflow-Safe Leftmost Binary Search",
          code: `int firstEqual(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] >= target) {
            if (nums[mid] == target) ans = mid;
            hi = mid - 1;
        } else { lo = mid + 1; }
    }
    return ans;
}`,
        },
        followUps: ["How does **Search in Rotated Sorted Array** adapt Binary Search cleanly in `O(log N)` (`check which half [lo..mid] vs [mid..hi] is strictly sorted!`)?", "Why MUST input arrays satisfy monotonicity BEFORE applying Binary Search?"],
      },
      {
        difficulty: "Hard",
        question: "In Agile Sprint engineering, explain why **Automated Regression + CI Gates + Code Reviews** replace late 'QA phase after coding finishes' cleanly.",
        answer: "Fixing a broken requirement or race bug found 6 weeks late in a post-coding 'QA Phase' costs 10x–30x more cleanly than catching it at PR merge! **Shift-Left Quality** runs fast unit + API integration tests automatically inside CI per pull request alongside structured peer PR reviews (`readability, edge validation, SQL constraints, error logging`)—freeing QA engineers cleanly to focus on high-leverage exploratory testing, contract matrices, and edge reliability instead of clicking basic login buttons manually every Sprint!",
        explanation: "Respecting both developer ownership of unit/integration tests AND QA exploratory testing collaboration signals strong modern engineering maturity.",
        practicalExample: "Catching a broken tax rounding rule cleanly inside PR JUnit tests saved 3 days of manual UAT bug-bounce cycles completely.",
        followUps: ["Compare **Unit Test Mocking** cleanly against **Integration Tests** hitting real SQL containers.", "What makes a PR code review genuinely helpful instead of nitpicky?"],
      },
      {
        difficulty: "Expert",
        question: "Tell a strong ownership story cleanly: `'Describe working alongside a teammate who struggled behind schedule right before submission—how did you help without taking over unfairly or missing deadlines cleanly?'`",
        answer: "Use STAR cleanly (`Situation/Task`: teammate stuck 3 days on broken backend auth blocking frontend integration); break down pragmatic unblocking (`Action`: paired 45 minutes calmly diagnosing their exact token-expiry mismatch cleanly instead of grabbing their code away rudely, split clean mock JSON contract immediately so UI development continued in parallel, and shared short concise setup docs helping them deliver the auth module proudly independently); close on shared on-time win + lifted teammate skill cleanly (`Result`)!",
        explanation: "Consulting firms prioritize supportive team multipliers cleanly ahead of lone-wolf heroics.",
        practicalExample: "Agreeing cleanly on a static mock OpenAPI payload unblocked frontend screens cleanly within 15 minutes while pairing fixed backend CORS.",
        followUps: ["How do you react constructively if a senior reviewer rejects most of your PR requesting an architectural rethink cleanly?", "Are you comfortable working cleanly across Agile Dev, Cloud, or QA streams initially?"],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Capgemini?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared Capgemini Analyst, Senior Analyst, and lateral rounds." },
      { question: "Does PrepSpaces cover Java/.NET OOP, SQL Indexes/Views, Binary Search, and Agile QA?", answer: "Yes, questions blend Stacks/Queues, GC/immutability, SQL index trade-offs, overflow-safe Binary Search, Shift-Left QA, and teamwork stories." },
      { question: "Should candidates pair this with Java, Freshers, and Manual Testing?", answer: "Yes, combine cleanly with /ai-interview/programming/java, /freshers, and /testing/manual-testing." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations silently?", answer: "Yes, Text-Only Mode runs completely silently." },
    ],
  },

  "/ai-interview/companies/deloitte": {
    directAnswer:
      "Independent Deloitte-style mock interviews blend **Technical Engineering Depth (Cloud, SQL/Data Analytics, Cybersecurity, Full-Stack)** cleanly with **Technology Consulting Case Clarity**: structured problem decomposition (`MECE`), translating complex cloud/data risks calmly for client C-suite stakeholders, data privacy compliance, and client-facing composure.",
    definition:
      "This independent practice profile simulates Deloitte USI / India Technology Consulting Analyst, Data/Cloud Engineer, Cyber Advisory, and Application Dev loops across 10 modules spanning SQL/Data Analytics, Cloud & Security, coding logic, consulting case scenarios, and stakeholder polish.",
    whyImportant:
      "Deloitte technology interviews uniquely reject pure silent coders who can't diagnose messy enterprise business problems cleanly OR articulate ROI, governance risk, and trade-offs crisply to non-technical clients!",
    targetAudience:
      "Technology Consulting Analysts, Data & BI Engineers, Cloud/Cybersecurity Consultants, and Full-Stack Enterprise Engineers.",
    keyTakeaways: [
      "Frame enterprise client scenarios cleanly via **Business Problem -> Current Bottleneck / Risk -> Cloud/Data/Security Options -> Recommended Implementation + Governance KPIs**.",
      "Master **SQL Analytics & Data Modeling** (`window functions`, `star schemas`, `data quality checks`, ETL vs ELT) cleanly alongside Cloud/IAM Security compliance!",
      "Keep calm structured **Communication Clarity (BLUF)** cleanly—no rapid chaotic rambling!",
    ],
    practiceTip: "Pair Deloitte practice cleanly with Data Analytics (/ai-interview/specializations/data-analytics), Business Intelligence, Cloud, and Cybersecurity tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn clean SQL joins/aggregates, Cloud fundamentals (VPC/IAM), basic Python/Java coding, and crisp consulting-style 60s pitch." },
      { level: "Fresher / Student", focus: "Nail Campus Analyst/BTA rounds: SQL Window functions, DBMS/ACID, SDLC/Agile, Guesstimate/Data Interpretation clarity, and leadership stories." },
      { level: "Intermediate", focus: "Design Cloud ETL/ELT analytics pipelines, RBAC/Data Governance compliance, Power BI Star Schemas, and REST integration security." },
      { level: "Experienced", focus: "Architect Enterprise Data Lakehouse & Cybersecurity Advisory blueprints (`Zero Trust / NIST CSF`), FinOps budgets, and stakeholder workshops." },
      { level: "Advanced", focus: "Lead large multi-workstream digital/cloud transformation programs cleanly managing technical risk, client CXO alignment, and delivery governance." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Clean Python/Java/SQL analytical coding", "Data deduplication & sliding aggregations", "Case estimation math cleanly"],
      "role-specific-technical": ["Data Warehousing & Cloud ETL/ELT + BI", "Cloud IAM, PII Privacy & NIST Cybersecurity", "SQL Window Tuning & Governance"],
      "hr-behavioral": ["Executive BLUF client communication", "Navigating tough stakeholder pushback", "Ownership & teamwork in ambiguity"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare **ETL** vs **ELT** cleanly when advising an enterprise retail client moving fragmented legacy ERP & CRM databases into a modern cloud Data Platform.",
        answer: "**ETL (Extract-Transform-Load)** transforms/cleans records on dedicated external servers *before* loading structured tables into legacy costly-compute warehouses (`good cleanly when compliance requires masking/stripping strict PII BEFORE leaving on-prem walls!`). **ELT (Extract-Load-Transform)** lands raw immutable snapshots quickly into cheap scalable cloud storage/lakehouses first (`Fivetran/Airbyte -> S3/Snowflake/BigQuery`) and runs versioned SQL transforms (`dbt`) inside the elastic cloud warehouse—unlocking rapid re-modeling when future business KPIs shift cleanly!",
        explanation: "Pointing out the **Pre-Load PII Masking hybrid twist (`EtLT`—drop/hash raw SSN before landing cloud raw buckets!)** impresses Data & Security Advisory interviewers immediately cleanly!",
        practicalExample: "Advocating EtLT cleanly protected EU GDPR sensitive columns while giving analytics squads flexible dbt models.",
        followUps: ["Compare a **Kimball Star Schema** cleanly vs a giant flat **One-Big-Table (OBT)** inside Power BI/Snowflake.", "How do automated dbt tests (`unique`, `not_null`, `relationships`) catch silent broken upstream ERP exports?"],
      },
      {
        difficulty: "Medium",
        question: "Tech Case Study: A banking/retail client wants an executive dashboard showing `'Why did weekly digital loan applications drop 20% in Zone West?'` Walk cleanly through structuring both your **Data Query Approach** AND **Stakeholder Summary**.",
        answer: "Structure top-down cleanly: **1) Verify Instrumentation Hygiene** (`did Zone West mobile SDK drop tracking events cleanly on Friday deploy?`); **2) Funnel Decomposition** cleanly via SQL cohort CTEs across `Landing -> KYC Form -> OTP -> Final Submit` pinpointing exact drop stage; **3) Slice Segments** (`iOS/Android version, branch/partner channel, age tier, error timeouts`); **4) Deliver BLUF Executive Summary**: `'Applications dropped 20% cleanly ONLY on Android OTP step following Friday gateway timeouts—rolling back OTP provider restored baseline rates today'`!",
        explanation: "Never dump raw SQL dump tables onto executives—state root funnel location + dollar impact + concrete action FIRST cleanly!",
        practicalExample: "Slicing SQL conversion funnels cleanly by `app_version` + `payment_gateway` isolated a silent third-party KYC timeout cleanly in 15 minutes.",
        followUps: ["How do you calculate Month-over-Month Growth vs Year-over-Year Seasonality cleanly so holiday dips aren't misread as crisis?", "What happens cleanly if you join raw `1-to-Many` application logs against multiple call-center events (`revenue/count double counting`)?"],
      },
      {
        difficulty: "Medium",
        question: "For Cyber/Cloud Advisory tracks: Contrast **Authentication**, **Authorization**, **Encryption at Rest**, and **Encryption in Transit** cleanly during a HIPAA/GDPR enterprise security audit.",
        answer: "**Authentication** verifies WHO claims access (MFA + OIDC/SAML SSO—not shared passwords!); **Authorization** enforces WHAT specific tenant/row records that identity may read or mutate (`RBAC / ABAC Least Privilege + BOLA ownership checks`); **Encryption in Transit (`TLS 1.3 / mTLS`)** stops network wire sniffing/MITM tampering cleanly across public internet AND internal VPC hops; **Encryption at Rest (`AES-256 KMS`)** protects stolen EBS snapshots/backups—remembering cleanly that AT-REST encryption alone STILL fails if an attacker executes SQL Injection cleanly using an overly privileged running app DB role!!",
        explanation: "Explaining cleanly why `'Encrypted disk at rest does NOT stop SQLi or stolen App IAM credentials'` proves real cybersecurity advisory maturity!",
        practicalExample: "Separating KMS customer-managed key decrypt policies strictly away from DB snapshot backup roles satisfies enterprise security controls cleanly.",
        followUps: ["Explain **NIST Cybersecurity Framework (Identify, Protect, Detect, Respond, Recover)** concisely cleanly.", "Compare **SOC2 Type I** vs **Type II** operational evidence cleanly."],
      },
      {
        difficulty: "Hard",
        question: "Analytical SQL / Coding Check: Given an enterprise `transactions(id, account_id, amount, tx_ts)` stream containing accidental duplicate network retries arriving within 5 seconds, write SQL cleanly keeping strictly the **latest or unique valid event per 5-second window**.",
        answer: "Use a `LAG(tx_ts) OVER (PARTITION BY account_id, amount ORDER BY tx_ts)` window function cleanly inside a CTE (`EXTRACT(EPOCH FROM tx_ts - prev_ts) > 5` or `ROW_NUMBER()` over fixed `FLOOR(epoch/5)` buckets + exact `idempotency_id` if present), keeping genuine separate orders cleanly while flagging near-instant identical retry duplicates cleanly for audit reconciliation rather than silently deleting financial rows!",
        explanation: "Never run reckless blind `DELETE` on banking transactions—flag suspected duplicates into an audit review view or deduplicate safely cleanly in downstream analytical Marts!",
        practicalExample: "Using `LAG()` window comparisons caught subtle double-tap card gateway webhook retries cleanly across financial settlement pipelines.",
        codeExample: {
          language: "sql",
          title: "Flagging Duplicate Fast Retries via SQL LAG()",
          code: `WITH sequenced AS (
  SELECT id, account_id, amount, tx_ts,
         LAG(tx_ts) OVER (PARTITION BY account_id, amount ORDER BY tx_ts) AS prev_ts
  FROM transactions
)
SELECT id, account_id, amount, tx_ts
FROM sequenced
WHERE prev_ts IS NULL OR tx_ts - prev_ts > INTERVAL '5 seconds';`,
        },
        followUps: ["Why can grouping into rigid fixed `5-second` buckets miss two duplicates landing at `:04.9s` and `:05.1s` cleanly whereas `LAG()` catches exact `0.2s` delta?!", "Compare **Slowly Changing Dimension Type 2 (`effective_from/to`)** cleanly for regulated client audit histories."],
      },
      {
        difficulty: "Hard",
        question: "A legacy enterprise client insists on deploying a single giant shared Excel / Access / un-governed Python script on laptops for quarterly financial close instead of cloud engineering. How do you pitch practical modernization cleanly without intimidating them?",
        answer: "Acknowledge why they love Excel cleanly first (instant flexibility & familiarity!), expose quantified **Key-Person / Audit Risk** gently (`one formula drag typo cost $X / nobody knows how Bob's laptop macro computes revenue if Bob takes vacation!`), and pitch an **Incremental Win-Win Bridge**: automate clean centralized governed SQL/dbt pipelines + Power BI Semantic Layer producing ONE verified single-truth dataset **exporting cleanly right into Excel PivotTables (`Analyze in Excel`!)** so Finance keeps familiar spreadsheets cleanly while gaining rock-solid auditability and automated checks!",
        explanation: "Meeting non-technical enterprise users halfway (`governed backend feeding trusted Excel/BI outputs!`) beats condescendingly mocking Excel cleanly.",
        practicalExample: "Connecting live Excel sheets safely straight into a certified Power BI Semantic Model cut manual quarterly reconciliation week cleanly down to 4 hours.",
        followUps: ["Compare **Data Governance / Data Catalog Lineage** benefits across multi-vendor environments cleanly.", "How do you estimate cloud Warehouse costs (`compute credits + storage`) cleanly before signing enterprise SOWs?"],
      },
      {
        difficulty: "Expert",
        question: "Consulting Leadership Scenario: Mid-engagement cleanly, your client VP changes top requirements dramatically while keeping fixed quarterly Go-Live dates AND fixed team size! How do you lead that tough conversation cleanly?",
        answer: "Present structured options calmly backed by clear impact facts (`Situation/Task`): never silently absorb impossible scope hoping 14-hour crunch fixes everything OR say blunt `'Impossible!'` angrily (`Action`: map fixed timeline capacity cleanly into clear **Option A**: ship clean MVP core Phase 1 on original date prioritizing top-3 compliance/revenue items while slotting new asks clearly into Phase 2 fast-follow; **Option B**: swap out 2 lower-priority existing backlog items cleanly; **Option C**: secure formal Change Request timeline extension/resourcing); secure clear collaborative decision transparently (`Result`)!",
        explanation: "Calm transparent Scope/Risk negotiation protects BOTH team quality/morale AND client trust cleanly!",
        practicalExample: "Facilitating a crisp MoSCoW prioritization workshop with the client VP saved UAT stability cleanly on go-live day.",
        followUps: ["Tell a story handling conflicting opinions cleanly between client business analysts and internal engineers.", "What smart questions should you ask a Deloitte Technology Advisory leader cleanly?"],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Deloitte?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared Deloitte technology consulting, data/cloud, and cyber advisory interviews." },
      { question: "Does PrepSpaces cover Consulting Cases, SQL/Analytics, and Cybersecurity together?", answer: "Yes, questions blend EtLT data architecture, KPI diagnostics, SQL window deduplication, Cloud/NIST security, and calm client scope negotiation." },
      { question: "Should candidates pair this with Data Analytics and BI tracks?", answer: "Yes, combine cleanly with /ai-interview/specializations/data-analytics, /business-intelligence, and /cybersecurity." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I practice silently in Text Mode?", answer: "Yes, Text-Only Mode runs completely without mic permissions." },
    ],
  },

  "/ai-interview/companies/zoho": {
    directAnswer:
      "Independent Zoho-style mock interviews are famous cleanly for **Pure Programming Fundamentals & Low-Level Machine Coding WITHOUT heavy third-party frameworks or collection shortcuts**: solving algorithmic loops, matrix/string/recursion puzzles purely cleanly in C/Java, followed by clean **Object-Oriented Console Machine Coding** (`Railway Booking`, `Taxi Call Dispatch`, `Dungeon/Maze`, `Invoice System`) and practical RDBMS intuition.",
    definition:
      "This independent practice profile simulates Zoho Software Developer, Backend, and QA loops across 10 modules spanning pure C/Java problem solving (often disallowing built-in regex/sort/Collection shortcuts cleanly!), modular OOP Low-Level console app builds, clean memory/pointer discipline, and practical engineering craft.",
    whyImportant:
      "Many candidates rely purely on Python/Java built-in `.sort()` / `HashSet` crutches yet struggle immediately cleanly during Zoho rounds asking them to trace memory, arrays, recursion, and clean extensible OOP classes strictly from first principles!",
    targetAudience:
      "Campus Freshers targeting Zoho Corp, Early-Career Java/C Developers, Product-Craft Engineers, and QA Engineers.",
    keyTakeaways: [
      "Practice implementing core primitives **from scratch cleanly without shortcuts**: custom QuickSort/MergeSort, dynamic frequency hashing via primitive arrays, custom Matrix rotations in-place (`O(1)` extra space), and manual string parsers!",
      "Prepare deeply cleanly for **Round 3 Advanced Console Machine Coding (`2–3 hours`):** cleanly modeled OOP entities (`Train`/`Coach`/`Ticket` OR `Taxi`/`Ride`/`Billing`), crisp separation of Services vs Entities, zero messy `main()` monolith spaghetti, handling partial-cancel/edge inputs gracefully!",
      "Pair coding strength cleanly with **RDBMS SQL indexing, memory layout, and product craft curiosity**.",
    ],
    practiceTip: "Pair Zoho practice cleanly with C Programming (/ai-interview/programming/c), Java (/ai-interview/programming/java), and SQL/DBMS tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Build strong loop, matrix, pattern, recursion, and string-indexing precision cleanly in C/Java without library crutches." },
      { level: "Fresher / Student", focus: "Drill Zoho Round 2 staples: In-place Matrix rotation/spiral, Alternate Max-Min sorting, Base conversions, Balanced expression checks, and pointers." },
      { level: "Intermediate", focus: "Master **Round 3 OOP Console Machine Coding** cleanly (`Taxi Dispatch`, `Railway RAC/Waiting List`, `Lift System`, `Tiny In-Memory DB Transaction`!)." },
      { level: "Experienced", focus: "Architect modular SaaS web features cleanly (`Java + PostgreSQL/MySQL`), concurrent thread safety, clean query indexing, and debugging memory leaks cleanly." },
      { level: "Advanced", focus: "Design extensible multi-tenant B2B tools cleanly (`CRM/Mail/Desk scale`) balancing simplicity, custom storage efficiency, and fast incremental shipping." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Pure C/Java Arrays, Matrices & Strings cleanly without helper crutches", "In-place O(1) space manipulations & Recursion", "Custom Hash/Sort implementations"],
      "role-specific-technical": ["Round 3 Console Machine Coding (Railway RAC, Taxi, Mini-SQL)", "Modular SOLID OOP Class Design cleanly", "RDBMS Schema & Concurrency safety"],
      "hr-behavioral": ["Product-building curiosity & zero-hype pragmatism", "Debugging pride cleanly from scratch", "Long-term craftsmanship mindset"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Zoho Round-2 Style: Rotate an `N x N` 2D Matrix **90 degrees Clockwise IN-PLACE** (`O(1)` extra memory—no allocating a second temporary `N x N` matrix!) cleanly and explain both steps.",
        answer: "Perform two crystal-clear in-place swaps cleanly (`O(N^2)` time, **`O(1)` extra space**): **Step 1 (Transpose along main diagonal)**: swap `mat[i][j]` with `mat[j][i]` cleanly for `0 <= i < N` and `j = i + 1 .. N - 1` (`careful NOT to iterate j = 0..N-1 or you swap everything TWICE back to original!!`); **Step 2 (Reverse every row left-to-right)**: swap `mat[i][left]` with `mat[i][right]`! For 90° **Counter-Clockwise**, reverse rows first cleanly THEN transpose (or transpose -> reverse columns)!",
        explanation: "Pointing out explicitly why inner loop starts at `j = i + 1` avoids the classic double-swap bug cleanly!",
        practicalExample: "Tracing on a `3x3` sample cleanly (`[[1,2,3],...] -> [[7,4,1],...]`) proves correctness in seconds cleanly.",
        followUps: ["How would you print or fill a Matrix in **Spiral Order** cleanly without over-shooting bounds cleanly (`top, bottom, left, right` invariant checks)?", "Sort an array into **Alternate Max, Min (`[7, 1, 6, 2, 5, 3, 4]`) in `O(1)` extra space** cleanly (`encoding two values via dividend*maxVal + oldVal` trick cleanly or two-pointer if unsorted isn't required!)."],
      },
      {
        difficulty: "Medium",
        question: "Pure String Coding (Zero Built-in `.split()` / `.indexOf()`): Explain finding if a wildcard/pattern matches OR **evaluating an arithmetic expression `'3 + 2 * (4 - 1)'` from scratch** cleanly.",
        answer: "Use **Two Explicit Stacks** cleanly (`ValueStack` for parsed multi-digit numbers + `OperatorStack` for `+ - * / (`): scan character-by-character building multi-digit numbers (`num = num * 10 + (ch - '0')`); push `'('`; on `')'` evaluate operators until popping `'('`; on operator `op`, while top of `OperatorStack` has **`>=` precedence** cleanly (`* /` before `+ -`, same-precedence left-to-right!), pop two operands + 1 op, push computed value, THEN push `op`! Flush remaining operators cleanly at string end (`O(N)` time/space—and guard division by zero cleanly!).",
        explanation: "Writing multi-digit parsing cleanly + precedence order handles real expressions beyond single-digit toy problems cleanly.",
        practicalExample: "Same two-stack Shunting-Yard foundation scales smoothly into formula engines (`Zoho Sheet` / spreadsheet calculators cleanly!).",
        codeExample: {
          language: "java",
          title: "Manual Digit Parsing + Operator Precedence Rule",
          code: `int precedence(char op) {
    return (op == '*' || op == '/') ? 2 : (op == '+' || op == '-') ? 1 : 0;
}
// While !ops.isEmpty() && precedence(ops.peek()) >= precedence(cur): applyTopOp()`,
        },
        followUps: ["How do you handle **Unary Negative numbers (`-5 + 3` or `2 * -3`)** cleanly inside that parser?", "Compare checking Balanced Brackets cleanly (`Stack`) vs Evaluating RPN Postfix cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Zoho Round 3 Machine Coding Design: Architect a clean modular **Call Taxi Booking Console App** (`N` taxis starting at Point `A..F`, `15 km` apart, calculating fares, allocating nearest free taxi breaking ties by **lowest total earnings today**).",
        answer: "Separate clean OOP models from booking services cleanly: **`Taxi`** (`id, currentLocation, freeTime, totalEarnings, List<Trip> history`), **`Booking`** (`bookingId, customerId, pickup, drop, pickupTime, dropTime, fare`), and **`TaxiService`** holding core dispatch logic cleanly! When booking `(pickup, drop, time)` arrives: filter taxis where `taxi.freeTime <= pickupTime` AND `abs(taxi.location - pickup) * 1hr + currentFree <= ...` (travel reach check cleanly!); select minimum `distanceToPickup` breaking ties cleanly by **`lowest totalEarnings`**, compute fare (`first 5 km fixed Rs 100 + remaining km * Rs 10`), update `location = drop`, `freeTime = pickupTime + travelHours`, append `Trip` cleanly! Keep zero business logic inside `Main` console I/O menu loop cleanly!",
        explanation: "Modeling immutable Trip history + separating `TaxiAllocationStrategy` cleanly handles Round-3 follow-up twists cleanly (`'Now support Taxi Cancellation or surge hours!'`).",
        practicalExample: "Remembering **travel time check** (`can Taxi reach pickup point BY pickupTime if currently free earlier at Point B?`) separates meticulous Round-3 coders immediately!",
        followUps: ["Classic Zoho follow-up cleanly: design **`Railway Ticket Reservation (Confirmed / RAC / Waiting List)`** handling automatic RAC -> Confirmed promotion when a Confirmed passenger cancels cleanly (`Queue + Priority logic`)!", "How would you organize packages/files cleanly inside pure Java without frameworks?"],
      },
      {
        difficulty: "Hard",
        question: "Classic Zoho Round 3 System Problem: Implement an **In-Memory Transactional Key-Value Store** supporting `SET`, `GET`, `UNSET`, `COUNT <val>`, AND nested **`BEGIN` -> `ROLLBACK` -> `COMMIT`** transactions cleanly!",
        answer: "Maintain a primary base `Map<String, String>` + reverse value-counter map `Map<String, Integer> valueCounts` (answering **`COUNT <val>` in strict `O(1)` time** rather than scanning the whole store O(N)!)—paired cleanly with a **Stack of Transaction Frames (`Stack<Map<String, Optional<String>>>`)** tracking ONLY keys touched/deleted cleanly inside each open `BEGIN` scope (`sentinel DELETED` distinguishes deleted key cleanly from untouched key!)! `GET` peeks stack top-down first before base store; `ROLLBACK` pops and discards just the active top delta frame (`O(modified_keys)`) updating counters cleanly; `COMMIT` merges active changes downward (`O(modified_keys)`) rather than cloning the entire database on every `BEGIN`!",
        explanation: "Tracking **lightweight Diff/Delta Stack Frames** rather than deep-copying the whole `HashMap` on every `BEGIN` scores 10/10 cleanly on Zoho Advanced Machine Coding!",
        practicalExample: "Handling nested `BEGIN -> SET a 10 -> BEGIN -> UNSET a -> ROLLBACK -> GET a` accurately returns `10` cleanly using tombstones.",
        followUps: ["Wait: how do you maintain **`COUNT <val>` in `O(1)` cleanly** across nested `ROLLBACK` without corrupting earlier counts (`keep delta count map per frame or adjust carefully on commit/rollback`)?", "What happens when calling `COMMIT` or `ROLLBACK` with zero active open transactions (`NO TRANSACTION`)?"],
      },
      {
        difficulty: "Hard",
        question: "In pure OOP + RDBMS design: Why does storing computed balances directly in an `Account.balance` column WITHOUT a transaction ledger table create subtle production reconciliation nightmares cleanly?",
        answer: "If a single `UPDATE accounts SET balance = balance - 500` runs directly without an immutable `LedgerEntries(id, tx_id, account_id, delta, balance_after, created_at)` history table, you CANNOT audit why balance drifted (`bug, double refund, race overwrite`), cannot run mathematical reconciliation proofs (`SUM(credits) - SUM(debits) == balance`), and lose idempotency protection easily! Pair immutable append-only ledger rows + `UNIQUE(idempotency_key)` + row lock/optimistic check cleanly!",
        explanation: "Same foundational design principle underpins accounting software (`Zoho Books / Invoice`), banking ledgers, and SaaS credit systems cleanly.",
        practicalExample: "Replaying/auditing `SUM(entries)` against current cached wallet rows catches silent race bugs immediately during nightly audits.",
        followUps: ["How does `SELECT ... FOR UPDATE` prevent simultaneous negative overdrafts on concurrent withdrawals?", "Compare C `struct` alignment memory savings vs Java Object headers cleanly."],
      },
      {
        difficulty: "Expert",
        question: "Why does Zoho emphasize **building foundations from first principles cleanly cleanly rather than stacking 15 heavy external libraries** onto every simple service—and what trade-off governs Build vs Buy cleanly?",
        answer: "Owning clean lean foundations eliminates massive dependency bloat, CVE patching emergencies, opaque framework magic bugs, and exorbitant SaaS API markups at global SMB scale (`keeping margins low cleanly!`). However, pragmatic engineers STILL carefully balance **Build vs Buy/Standard** cleanly: write core differentiating product/data engines cleanly in-house while NEVER re-inventing subtle cryptographic primitives (`AES-GCM`, `TLS 1.3`, `Argon2`) or battle-tested kernel/OS standards recklessly cleanly!",
        explanation: "Balancing first-principles pride cleanly with crypto/standards humility proves senior mature judgment cleanly.",
        practicalExample: "Using concise standard Java/Postgres cleanly instead of dragging 40 bloated microservices for a 50k-user internal workflow tool keeps deployments blazingly fast and debuggable.",
        followUps: ["Describe cleanly optimizing a slow pure-Java/C program once profiling exposes high allocation pressure or cache misses.", "What genuine product curiosity questions should you ask a Zoho team panel?"],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Zoho?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared Zoho pure-coding, machine-coding, and product-engineering interview expectations." },
      { question: "Does PrepSpaces test Zoho-style Round 2 Puzzles & Round 3 Console Machine Coding?", answer: "Yes! Questions explicitly cover in-place Matrices, manual expression parsers, Call Taxi & Railway OOP systems, and nested Transactional KV stores." },
      { question: "Should candidates pair this with C, Java, and SQL tracks?", answer: "Yes, combine cleanly with /ai-interview/programming/c, /programming/java, and /database/sql-dbms." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, start Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type modular OOP class architectures silently?", answer: "Yes, Text-Only Mode runs completely without mic permissions." },
    ],
  },

  "/ai-interview/companies/flipkart": {
    directAnswer:
      "Independent Flipkart-style mock interviews emphasize **90-Minute Clean Extensible Machine Coding (LLD)** (`Parking Lot`, `Splitwise`, `Flipkart Daily Inventory`, `Cache/Queue`, `Auction`), **DSA Algorithmic Depth**, **E-Commerce High-Scale Distributed System Design** (Flash Sales / Big Billion Days concurrency, inventory locks, Search/Catalog), and pragmatic ownership.",
    definition:
      "This independent practice profile simulates Flipkart SDE-1/2/3 & Staff loops across 10 modules spanning Machine Coding (SOLID OOP + concurrency + Demo readability), DSA Graphs/DP/Trees, Flash-Sale HLD scale, Inventory reservation correctness, and collaborative leadership.",
    whyImportant:
      "Flipkart's **Machine Coding Round** uniquely rejects messy un-extensible scripts even if output works—reviewers inspect modularity, **SOLID Strategy/Observer/Repository decoupling**, thread safety, clean in-memory stores, edge error handling, and clean driver demos!",
    targetAudience:
      "Product SDE-1/2/3 Engineers, Backend Java/Go Developers, Frontend React Performance Engineers, and Distributed Systems Architects.",
    keyTakeaways: [
      "Structure Machine Coding strictly cleanly across **Models (`Entity/Enum`) -> Repositories -> Services -> Strategies -> Driver Demo** within 90 minutes, writing thread-safe `ConcurrentHashMap`/`ReentrantLock` where inventory/bookings race!",
      "Design **E-Commerce Flash-Sale Scale** cleanly cleanly using Inventory Lock TTLs (`Reserved -> Paid -> Release on timeout`), **Redis Atomic Lua Stock Decrements** / Sharded Stock Buckets (`hot SKU 1,000 units split cleanly across 10 Redis counters!`), and CDN static product pages.",
      "Always pair LLD choices cleanly with **Extensible Future Twists** ('Adding Weekend Surge Pricing or New Coupon Rules changes ONLY one Strategy class!').",
    ],
    practiceTip: "During Flipkart-style LLD simulation prompts, explicitly name your entities, Strategy/Factory interfaces, concurrency guard, and exception hierarchy clearly cleanly!",
    prepLevels: [
      { level: "Beginner", focus: "Learn clean SOLID principles cleanly (`Single Responsibility`, `Open/Closed`, `Dependency Inversion`) + Strategy/Factory patterns." },
      { level: "Fresher / Student", focus: "Nail SDE-1 Machine Coding cleanliness + core DSA (Trees, Graphs, Sliding Window, PriorityQueues, Binary Search on Answer)." },
      { level: "Intermediate", focus: "Build runnable clean **Splitwise / Vehicle Rental / Food Ordering / Auctions** LLD cleanly handling validations, sorting strategies, and concurrency!" },
      { level: "Experienced", focus: "Architect SDE-2 **Flash-Sale Checkout & Cart Inventory Locks**, Distributed E-Commerce Search Catalog Indexing, and Saga Order Fulfillment." },
      { level: "Advanced", focus: "Solve SDE-3/Architect multi-warehouse **Inventory Allocation & Hot-SKU Sharding**, tail-latency shedding cleanly during Big Billion Days spikes, and Hiring Manager impact." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["90-min SOLID Machine Coding structure", "Graphs, Heaps, Trees & Binary Search on Answer", "Thread-safe concurrent state transitions"],
      "system-design": ["Flash-Sale Hot SKU Inventory Reservation", "Distributed Cart & Order Saga Fulfillment", "E-Commerce Search + Pricing Cache Separation"],
      "hr-behavioral": ["High-scale outage ownership stories", "Cross-team trade-offs under peak sales", "Hiring Manager mentoring & engineering rigor"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Machine Coding Prep: How should you package & layer a **90-Minute Flipkart LLD Machine Coding** solution (`Models`, `Services`, `Strategies`) cleanly so code reviewers praise extensibility before even running tests?",
        answer: "Spend strictly **15 min planning entities/APIs**, **55 min coding clean layers**, **20 min writing edge tests + Driver demo**: isolate pure POJO/Models (`User`, `Booking`, `Expense`), extract **Repository Interfaces** storing in-memory `ConcurrentHashMap` (zero SQL clutter in LLD yet DB-ready!), inject **Strategy Interfaces** cleanly (`SplitStrategy`: Equal/Exact/Percent; `PricingStrategy`; `SearchFilterStrategy`), raise explicit typed domain exceptions (`InsufficientInventoryException`, never silent booleans returning `false`!), and keep a crisp `MainDriver` running both happy paths AND negative failures cleanly!",
        explanation: "Keeping zero `System.out.println` spaghetti buried inside business logic classes makes reviewers love reading your code immediately.",
        practicalExample: "Separating `BookingService` cleanly from `VehicleSelectionStrategy` lets you add 'LowestPriceFirst' alongside 'NearestBranchFirst' in 10 lines cleanly during live code review!",
        followUps: ["What happens in Machine Coding when reviewers ask cleanly during final demo: `'Add a brand-new Discount Rule right now without editing existing tested checkout logic!'`?", "Compare **Thread-safe `ConcurrentHashMap`** vs manual `synchronized` methods on hot inventory locks."],
      },
      {
        difficulty: "Medium",
        question: "LLD Challenge: Design **Splitwise Expense Sharing** supporting Equal, Exact, and Percentage splits PLUS **Debt Simplification (`min transactions to settle group`)** cleanly.",
        answer: "Keep **`Group`**, **`User`**, **`Expense`**, and **`Split` (`EqualSplit`, `ExactSplit`, `PercentSplit`)** validated cleanly by a `SplitValidator` (`sum(exact) == total`, `sum(percent) == 100.0` using integer paise/cents—NEVER floating-point doubles losing Rs 0.01!!). Maintain net pairwise/group balances cleanly (`net[user] += paid - owed`). For **Minimum Transactions Settlement**, drop zero balances cleanly, place Debtors (`<0`) vs Creditors (`>0`) cleanly in lists/Heaps (greedily settling max creditor vs max debtor—or exact Subset-Zero DP if group size N <= 15 requires absolute theoretical minimum edges cleanly!).",
        explanation: "CRITICAL FinTech/LLD catch cleanly: NEVER represent currency splits cleanly in binary `double/float` (`100 / 3` leaves `99.99`!)—represent smallest unit integer **`paise/cents`** cleanly allocating remainder cents deterministically!",
        practicalExample: "Using integer paise + explicit `BalanceSheet` service prevents floating-point rounding drift cleanly across 1,000 shared group expenses.",
        codeExample: {
          language: "java",
          title: "Integer-Safe Exact Remainder Allocation in Splits",
          code: `long baseShare = totalPaise / n;
long remainder = totalPaise % n;
for (int i = 0; i < n; i++) {
    shares[i] = baseShare + (i < remainder ? 1 : 0); // exact sum == totalPaise!
}`,
        },
        followUps: ["Compare Greedy max-creditor/max-debtor matching (`O(N log N)`) vs exact backtracking NP-hard min-edge settlement cleanly (`explain counterexample [3,3,-2,-2,-2]!`).", "How would concurrency affect two friends recording expenses inside the same Group simultaneously?"],
      },
      {
        difficulty: "Medium",
        question: "HLD Flash-Sale Problem: At 12:00 AM **Big Billion Days**, 500,000 users click `'Buy Now'` simultaneously for **1,000 units of one Hot Smartphone SKU**! How do you prevent BOTH overselling (`selling 1,240 units!`) AND single-row SQL lock meltdowns?",
        answer: "A single Postgres row `UPDATE inventory SET qty = qty - 1 WHERE sku = 'PHONE_X' AND qty > 0` serializes 500,000 transactions onto ONE row lock causing instant DB lock timeouts! Fix cleanly with: **1) Separate Hot-Sale Stock onto In-Memory Atomic Redis Counters** partitioned across **`K = 20` sub-shards (`sku:PHONE_X:bucket_0..19` holding `50` units each!)** running atomic Lua **`DECRBY`** (redirecting cleanly onto remaining non-empty buckets via fast bitmask/list if one bucket empties cleanly—multiplying single-key lock concurrency 20x cleanly!); **2) Short-TTL Reservation Lock (`10 min`)** while Payment completes—releasing unclaimed timeout holds back cleanly via TTL Expiry Worker / Kafka; **3) Edge Waiting Room / Queue Rate-Limiting** shedding bots ahead of core checkout!",
        explanation: "Also isolate **Browse/Catalog Price Reads** completely on CDN/Redis caches away from **Checkout Stock Reservation Writes** so heavy F5 window shoppers never touch Inventory clusters!",
        practicalExample: "Sharding ultra-hot SKU stock counters cleanly across 16 Redis cluster shards kept reservation checks sub-5ms while zero overselling occurred.",
        followUps: ["What happens cleanly if User A's Reservation expires at minute `10:01` RIGHT as delayed UPI payment webhook succeeds at `10:02` (`idempotent order recovery / auto-refund compensation!`)?", "Compare Optimistic Version checks vs Pessimistic locks on normal non-flash SKUs."],
      },
      {
        difficulty: "Hard",
        question: "How do you architect a scalable **E-Commerce Product Catalog & Faceted Search** (`category + brand + price range + in-stock in buyer's pincode`) returning results cleanly under 80ms?",
        answer: "Keep Master Source-of-Truth Catalog (`SKUs`, seller pricing, specs) inside normalized SQL / Document store, publishing async changes via Outbox -> **Kafka** cleanly into partitioned **Elasticsearch / OpenSearch** search indexes (`title/specs/facets`) for blazing sub-50ms inverted-index filtering + rankings! Crucially, decouple **volatile dynamic Inventory & Delivery Pincode ETA** (`which flips thousands of times/min!`) away from giant static product documents—either querying compact fast **In-Memory Pincode Serviceability / Inventory cache (`Redis/AEROSPIKE` batched `MGET` for the top 24 page results!)** post-search OR using ES parent-child / fast partial updates so flashing stock counts don't melt ES Lucene segment merges cleanly!",
        explanation: "Decoupling slow-changing text/specs from hyper-volatile stock/price eliminates Elasticsearch segment thrashing during mega sales completely cleanly.",
        practicalExample: "Querying Search for top-40 relevant products cleanly THEN batch-hydrating live seller price + pincode delivery ETA from Aerospike/Redis in `<4ms` keeps search fresh to the millisecond!",
        followUps: ["How does **Pincode Serviceability Lookup (`20k+ warehouses x 30k+ Indian pincodes`)** compute `'Delivers tomorrow by 10 AM'` in `<5ms`?", "How do you stop stale outdated search-index replicas from showing `'Available'` on sold-out items right at checkout?"],
      },
      {
        difficulty: "Hard",
        question: "Explain **Multi-Warehouse Inventory & Order Splitting Architecture** cleanly when User orders 3 items fulfilled from Bengaluru, Mumbai, and Delhi warehouses simultaneously cleanly.",
        answer: "Split logical **Customer Order (1 Payment Intent)** cleanly from physical **Fulfillment Sub-Orders / Shipments (`Shipment 1 -> BLR Warehouse`, `Shipment 2 -> BOM Warehouse`)** using an **Order Orchestration Saga**: compute optimal warehouse selection cleanly minimizing **split-shipment count + SLA transit distance** via greedy/ILP heuristic before payment capture, lock stock cleanly across all matched warehouse shards, handle partial item cancellations/returns independently per Shipment ID cleanly (calculating pro-rated promo/discount refunds deterministically!), and publish idempotent status tracking events cleanly.",
        explanation: "Handling **Partial Returns + Pro-Rated Promo Coupon Refunds** cleanly across split shipments shows true e-commerce backend craftsmanship!",
        practicalExample: "Representing parent `Order` + child `FulfillmentUnits` separately cleanly lets one delayed shirt cancel independently while books ship smoothly on time.",
        followUps: ["What breaks in coupon math if a user got 'Flat Rs 500 off Rs 2000' across two items and returns ONE item?", "Compare **Saga Orchestration** cleanly vs Choreography across Warehouse, Billing, and Logistics."],
      },
      {
        difficulty: "Expert",
        question: "Big Billion Days Postmortem Prep: A subtle microservice retry configuration caused a **Retry Storm** crashing Cart Services at 12:03 AM. Walk cleanly through BOTH immediate emergency mitigation AND permanent systemic resilience.",
        answer: "**Emergency Mitigation**: immediately open Circuit Breakers / dynamically toggle **Config Flag** killing downstream retries cleanly (`Fail Fast / Load Shedding` dropping optional personalization/wishlist calls immediately to shed 60% load so Core Cart+Pay recovers cleanly!). **Systemic Permanent Fixes**: replace naive `3x immediate retry` cleanly with **Exponential Backoff + Full Jitter + Client-Side Retry Budgets (`Adaptive Token Bucket` capping cluster retries <= 10% total traffic!)**, add server-side **Adaptive Concurrency Shedding**, isolate Cart read/write tiers via Bulkheads, and validate retry storms explicitly cleanly inside **Pre-BBD GameDay Load Chaos Drills**!",
        explanation: "Specifically naming **Adaptive Retry Token Buckets** (`preventing retries when failure% crosses 10%`) stops distributed retry storms cleanly at root.",
        practicalExample: "Limiting client SDK retries behind a shared retry-token budget prevented minor Redis blips from escalating into self-inflicted DDoS cleanly during mega sales.",
        followUps: ["Tell a Hiring Manager ownership story about defending customer conversion vs technical safety under mega-sale deadlines cleanly.", "How do you validate Big-Billion-Days readiness cleanly without mocking fake simple happy-path load tests?"],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Flipkart?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared Flipkart Machine Coding LLD, e-commerce HLD, and engineering expectations." },
      { question: "Does PrepSpaces cover Flipkart 90-min Machine Coding and Flash-Sale Scale?", answer: "Yes! Practice Strategy/SOLID LLD layering (`Splitwise`, `Parking Lot`), integer paise math, sharded hot-SKU inventory, Search-Inventory splits, and BBD retry defense." },
      { question: "Should candidates pair this with System Design, Redis, and Java tracks?", answer: "Yes, combine cleanly with /ai-interview/system-design, /database/redis, and /programming/java." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type LLD & system designs silently?", answer: "Yes, Text-Only Mode runs completely without mic permissions." },
    ],
  },

  "/ai-interview/companies/razorpay": {
    directAnswer:
      "Independent Razorpay-style mock interviews emphasize **FinTech Precision, Correctness Over Speed-Hacks, and Payment Reliability**: strictly **Idempotent Payment & Payout APIs**, **Double-Entry Accounting Ledgers** (avoiding floating-point bugs!), webhook HMAC verification + backoff retries, Machine Coding LLD, and resilient PostgreSQL/Go/PHP/Java concurrency.",
    definition:
      "This independent practice profile simulates Razorpay SDE, Backend/FinTech Systems, SRE, and Security loops across 10 modules spanning Machine Coding, Payment State Machines, Double-Entry Ledger design, Webhook/Gateway resiliency, and strong ownership clarity.",
    whyImportant:
      "In payments engineering, dropping or duplicating a single transaction silently loses real money or freezes compliance audits—Razorpay panels scrutinize race safety, integer currency arithmetic, ledger invariants, and state transitions sharply!",
    targetAudience:
      "FinTech Backend Engineers (Go/Java/PHP/Node), Distributed Systems Developers, Security/Reliability Engineers, and Full-Stack Engineers.",
    keyTakeaways: [
      "Enforce **Double-Entry Ledger Accounting** (`every rupee movement writes paired DEBIT + CREDIT lines summing strictly to ZERO inside ACID transactions—NEVER mutable single balance overwrites!`) + **smallest-unit integer paise (`int64`, zero floats!)**.",
      "Design strict **Payment State Machines** (`CREATED -> AUTHORIZED -> CAPTURED -> SETTLED` / `REFUNDED`) rejecting invalid out-of-order webhook races cleanly (e.g., bank `'FAILED'` webhook arriving AFTER `'CAPTURED'`!).",
      "Protect ALL payment POST requests & merchant webhooks with **`Idempotency-Key` locks, constant-time HMAC-SHA256 signatures, and asynchronous Dead-Letter reconciliation jobs**!",
    ],
    practiceTip: "Pair Razorpay practice cleanly with REST API Idempotency (/ai-interview/backend/rest-api), PostgreSQL, and Microservices tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn integer paise currency handling cleanly, ACID database isolation basics, HTTP idempotency (`Idempotency-Key`), and HMAC signatures." },
      { level: "Fresher / Student", focus: "Drill Machine Coding OOP modularity cleanly + core DSA (Trees, Graphs, HashMaps) + clean REST webhook & SQL transaction fundamentals." },
      { level: "Intermediate", focus: "Build clean **Payment Gateway Router / Wallet Ledger / Rate Limiter** LLD cleanly handling state machines, retries, and optimistic/pessimistic locks." },
      { level: "Experienced", focus: "Architect **Double-Entry Immutable Ledgers**, multi-bank Payment Gateway Failover routing, idempotent webhook fan-out, and Ledger Reconciliation!" },
      { level: "Advanced", focus: "Design PCI-DSS tokenized Vault isolation cleanly, hot merchant ledger contention mitigation (`sharded sub-accounts`!), and SRE zero-loss DR." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Machine Coding (Ledger / Gateway Router / Rule Engine)", "Graphs, Concurrency & Cache algorithms", "Strict integer money precision cleanly"],
      "role-specific-technical": ["Double-Entry Ledger + ACID Isolation Levels", "Idempotency Keys & Payment State Machines", "Webhook HMAC Replay & Exponential Jitter"],
      "system-design": ["Multi-Acquirer Gateway Dynamic Routing", "Hot-Merchant Ledger Contention Sharding", "Automated T+1 Bank Settlement Reconciliation"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why must FinTech payment backends NEVER store monetary balances in `FLOAT` / `DOUBLE` columns OR update a single `users.balance` scalar column in place without a ledger?",
        answer: "Binary IEEE-754 floating points cannot represent exact decimal fractions cleanly (`0.1 + 0.2 === 0.30000000000000004`) causing silent audit penny discrepancies—always store smallest indivisible integer units (**paise/cents `BIGINT`**) or fixed-precision `NUMERIC(19, 4)`. Meanwhile mutating a bare `balance` field destroys auditability: **Double-Entry Ledgers** append immutable paired `DEBIT` + `CREDIT` journal lines inside one ACID transaction summing strictly to zero (`SUM(entries) == 0` globally cleanly!), proving every rupee's origin & destination!",
        explanation: "Wait: how do you keep fast O(1) read balances WITHOUT scanning 50M ledger entries cleanly? Maintain materialized cached account balances updated atomically inside the SAME transaction as the ledger insert (and verify periodically via reconciliation!).",
        practicalExample: "Double-entry ledger design caught an asymmetric partial-refund fee bug immediately cleanly during nightly balance-sum invariant checks (`debits != credits`).",
        followUps: ["What rounding mode (`Banker's Rounding HALF_EVEN` vs deterministic remainder allocation) prevents cumulative penny drift cleanly on GST/platform fee splits?", "Compare PostgreSQL `NUMERIC` vs `BIGINT paise` storage/speed trade-offs."],
      },
      {
        difficulty: "Medium",
        question: "A slow Merchant Mobile Client clicks `'Pay Rs 1,500'` -> network drops cleanly BEFORE receiving server response -> Client SDK retries automatically 2 seconds later! Walk through **Idempotency** preventing double charges safely.",
        answer: "Require client-generated UUID **`Idempotency-Key`** headers on `POST /v1/payments`: when Request 1 arrives, insert `(merchant_id, idempotency_key, request_hash, status='IN_PROGRESS')` inside a `UNIQUE`-constrained DB ledger/idempotency table cleanly. If concurrent Request 2 arrives mid-flight while Request 1 holds `IN_PROGRESS`, return `409 Conflict (Request in progress, retry shortly)`; once Request 1 captures cleanly, save immutable `(http_status, response_body)` cleanly in the same DB transaction so future retries with matching payload replay exact cached response cleanly without calling acquiring banks twice (`and reject mismatched payload amounts with 422!`).",
        explanation: "NEVER cache `IN_PROGRESS` strictly inside volatile RAM without DB persistence across pods cleanly—a Kubernetes deploy wiping pod RAM would bypass idempotency checks!",
        practicalExample: "Comparing hashed JSON request signatures inside the idempotency row stopped a buggy client retrying `$500` reusing yesterday's `$100` key!",
        codeExample: {
          language: "sql",
          title: "Atomic Idempotency Key Ledger Guard",
          code: `CREATE TABLE idempotency_keys (
  merchant_id     UUID NOT NULL,
  idem_key        VARCHAR(64) NOT NULL,
  payload_sha256  CHAR(64) NOT NULL,
  state           VARCHAR(16) NOT NULL, -- IN_PROGRESS | COMPLETED
  response_json   JSONB,
  PRIMARY KEY (merchant_id, idem_key)
);`,
        },
        followUps: ["What happens cleanly if your process crashes AFTER charging the downstream bank API yet BEFORE committing `COMPLETED` locally (`Reconciliation poller querying bank transaction reference!`)?", "How long should idempotency keys retain cleanly before TTL archival?"],
      },
      {
        difficulty: "Medium",
        question: "Explain **Payment State Machine Guardrails** when out-of-order bank callbacks (`PENDING`, `AUTHORIZED`, `CAPTURED`, `FAILED`) arrive out of order across async queues!",
        answer: "Never perform blind unconstrained `UPDATE payments SET status = $new_status`! Enforce an explicit **Valid Directed Transition Map** (`CREATED -> AUTHORIZED -> CAPTURED -> SETTLED`, rejecting regressions like `CAPTURED -> FAILED` cleanly inside conditional SQL **`UPDATE payments SET status = $next WHERE id = $1 AND status = ANY($valid_prev_states)`**!). If an unexpected backward `'FAILED'` arrives AFTER `'CAPTURED'`, log and escalate cleanly into **Ops Reconciliation / Dispute Alert** rather than silently overwriting a captured order back to failed!",
        explanation: "Conditional `WHERE status IN (...)` updates guard concurrent webhook race overwrites atomically right inside Postgres/MySQL!",
        practicalExample: "Blocking out-of-order gateway `'EXPIRED'` webhooks arriving milliseconds after valid UPI capture prevented false customer cancellations completely cleanly.",
        followUps: ["Compare **Optimistic Locking (`version`)** vs **Pessimistic Row Locks (`SELECT ... FOR UPDATE`)** cleanly under low vs high conflict rates.", "What if a Refund happens concurrently right as Settlement batch picks up the payment?"],
      },
      {
        difficulty: "Hard",
        question: "Architect an **Outbound Merchant Webhook Delivery System** notifying 100k businesses cleanly when payments capture—protecting healthy merchants even if 500 dead/slow merchant servers hang 30 seconds!",
        answer: "Keep critical Payment Capture decoupled cleanly via **Transactional Outbox -> Kafka** so slow merchant webhook endpoints NEVER slow down customer checkout! Implement: **1) HMAC-SHA256 Signatures** (`X-Razorpay-Signature` covering raw timestamp + JSON body verified constant-time against replay); **2) Strict Tight HTTP Timeout (`5s`) + Non-Follow-Redirects + Public-IP DNS Pinning (SSRF protection—block merchants registering `169.254.169.254` or `10.0.0.0/8` webhook URLs!!)**; **3) Multi-Tier Queue Isolation + Circuit Breakers**: drop repeatedly timing-out dead merchant endpoints cleanly onto delayed **Exponential Backoff Retry Queues** (`1m, 5m, 30m, 2h...`) + auto-disable with email alerts so slow merchants NEVER choke healthy fast merchants cleanly!",
        explanation: "Highlighting **SSRF defense on merchant-supplied webhook URLs** + **Dead-Endpoint Circuit Breaker Bulkheads** cleanly shows high-caliber FinTech Security + Reliability thinking cleanly!",
        practicalExample: "Isolating repeatedly failing webhook domains onto a dedicated low-priority retry tier kept `payment.captured` p99 webhook delivery cleanly under `800ms` globally!",
        followUps: ["Why can't merchant webhook signatures compute HMAC cleanly after `JSON.parse()` + `JSON.stringify()` (`key whitespace/order changes raw byte signature!`)?", "How do **Dynamic Circuit Breakers across Acquiring Banks** (`Bank A timing out -> shift 90% UPI/Card traffic cleanly onto Bank B`) lift Payment Success Rates?"],
      },
      {
        difficulty: "Hard",
        question: "How do you solve **Hot-Account Lock Contention** on a mega-merchant settlement ledger (`Flipkart/Zomato` receiving 5,000 transactions/sec onto ONE single merchant account row!)?",
        answer: "Running `SELECT ... FOR UPDATE` on ONE single `Merchant_Main_Account` balance row caps throughput cleanly around ~100–300 TPS due to Postgres/MySQL serial row lock queuing! Fix cleanly via: **1) Sharded Sub-Accounts (`Account Sharding`)**: split that single mega-merchant balance transparently cleanly across **`K = 32` internal shard sub-accounts (`merchant_#0..31`)** hashing incoming payments evenly across shards cleanly (`32x` parallel DB lock throughput!) summing cleanly on read/nightly settlement sweep; OR **2) Append-Only Immutable Credit Queue + Periodic Micro-Batch Balance Aggregator** (never locking one balance row per payment capture when settlement runs T+1 cleanly!).",
        explanation: "Notice **Hot Merchant Sub-Account Sharding** preserves strict ACID double-entry invariants *per shard* cleanly while smashing the single-row lock bottleneck!",
        practicalExample: "Distributing incoming UPI credits cleanly across 16 sub-ledger buckets eliminated Mega-Sale PG lock wait timeouts cleanly for top merchants.",
        followUps: ["Wait: how do **Debits / Instant Merchant Payouts** safely enforce sufficient funds across 16 sharded credit buckets without draining negative cleanly (`pin payouts to single consolidated swept master bucket OR atomic two-bucket rebalance`)?", "Compare PostgreSQL `SERIALIZABLE` SSI vs explicit row locks for FinTech wallets."],
      },
      {
        difficulty: "Expert",
        question: "Even with Idempotency Keys and Double-Entry Ledgers, third-party bank gateways still suffer network drops leaving transactions `'UNKNOWN / PENDING'`. Design the **Automated Reconciliation & PCI-DSS Tokenization Boundary** cleanly.",
        answer: "Isolate raw card PAN/CVV strictly inside an encrypted single-purpose stateless **PCI-DSS Card Vault** returning opaque tokens (`tok_xyz`) immediately at browser edge so core order/ledger/analytics systems NEVER store or log PAN numbers cleanly! For ambiguous `'UNKNOWN'` bank states cleanly: schedule durable asynchronous **Gateway Status Inquiry Pollers** (`backoff 30s, 2m, 10m`) querying bank RRN/reference APIs cleanly + run **Automated T+1 Three-Way Settlement File Reconciliation** matching Internal Ledger vs Bank MIS SFTP Files vs Merchant Payouts—surfacing any penny discrepancy immediately into automated ops resolution dashboards cleanly before money drifts silently!",
        explanation: "In payments, **Automated T+1 Three-Way Reconciliation** is the ultimate safety net catching silent external bank discrepancies nobody saw in real-time API logs!",
        practicalExample: "Reconciling Bank SFTP settlement MIS daily caught rare silent gateway timeout reversals cleanly and triggered timely customer auto-refunds cleanly.",
        followUps: ["Why must **CVV numbers NEVER be persisted** anywhere after initial card authorization under PCI-DSS rules?", "Share a story demonstrating high-ownership debugging under financial/SLA pressure cleanly."],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Razorpay?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared Razorpay engineering topics (payment reliability, ledgers, idempotency, webhooks)." },
      { question: "Does PrepSpaces cover Double-Entry Ledgers, Idempotency Keys, and Hot Accounts?", answer: "Yes! Questions cover paise integer math, Payment State Machines, webhook SSRF/HMAC, hot-merchant sharding, and reconciliation." },
      { question: "Should candidates pair this with REST API, PostgreSQL, and PhonePe tracks?", answer: "Yes, combine cleanly with /ai-interview/backend/rest-api, /database/postgresql, and /companies/phonepe." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type FinTech system designs silently?", answer: "Yes, click Use text instead cleanly anytime." },
    ],
  },

  "/ai-interview/companies/phonepe": {
    directAnswer:
      "Independent PhonePe-style mock interviews emphasize **Ultra-High-TPS Real-Time Payment Systems**, **Clean Low-Level OOP Machine Coding (LLD)**, **Java / Go Concurrency & Fault Tolerance**, **Strict ACID & Consistency Guarantees**, and defending edge race/outage failure paths calmly across UPI-scale throughput.",
    definition:
      "This independent practice profile simulates PhonePe Backend/Platform SDE, Mobile App (Android/iOS), QA/SDET, and Reliability loops across 10 modules spanning Machine Coding LLD, DSA algorithms, Java/Go concurrency, high-TPS distributed resilience, and ownership.",
    whyImportant:
      "PhonePe serves tens of billions of fast low-latency UPI transactions monthly where banking switches time out constantly—engineers are tested relentlessly on idempotency, clean state-machine correctness, LLD modularity, and non-blocking fault containment.",
    targetAudience:
      "Backend Java/Go Engineers, Mobile Android/iOS Developers, High-Scale Distributed Systems Engineers, and Product SDE Candidates.",
    keyTakeaways: [
      "Think cleanly through **UPI Asynchronous Two-Leg Request-Callback Flows**: UPI transactions return `ACCEPTED / PENDING` asynchronously via NPCI callbacks cleanly rather than blocking synchronous HTTP threads indefinitely!",
      "Keep **Low-Level Machine Coding (LLD)** deeply modular, thread-safe, and extensible (`Strategy` + clean Domain Models + unit validation tests cleanly).",
      "Handle **Upstream Bank Switch Brownouts** gracefully via **Adaptive Dynamic Traffic Routing / Circuit Breakers + User Transparent Pending UX** rather than crashing or failing everything silently.",
    ],
    practiceTip: "Pair PhonePe practice cleanly with Java (/ai-interview/programming/java), Microservices, and Razorpay tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn thread-safe Java data structures, HTTP status codes cleanly, ACID database locks, and core DSA arrays/trees/maps." },
      { level: "Fresher / Student", focus: "Drill clean Machine Coding LLD (`Splitwise`, `Task Tracker`, `Pendency System`) + solid OS concurrency (`mutex/deadlocks`), SQL, and DSA." },
      { level: "Intermediate", focus: "Design thread-safe Java concurrent schedulers/caches, clean SOLID LLD extensibility, and asynchronous payment state tracking." },
      { level: "Experienced", focus: "Architect **High-TPS Asynchronous UPI Switch Routers**, Idempotency + Outbox + Kafka durability, and zero-downtime data sharding." },
      { level: "Advanced", focus: "Design multi-DC **Active-Active Active-Ledger Fault Isolation**, sub-100ms fraud risk scoring inline pipelines, and SRE chaos stability." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Concurrent Machine Coding LLD (Pendency / Wallet / Scheduler)", "Graphs, Priority Queues, Trees & Dynamic Programming", "Java ThreadPools, Locks & ConcurrentHashMap"],
      "role-specific-technical": ["Async UPI ReqPay -> Callback State Machines", "Bank Switch Circuit Breakers & Bulkheads", "Sharded Transaction Storage & ACID Isolation"],
      "system-design": ["10k+ TPS Asynchronous Payment Switch", "Real-Time Inline Fraud Feature Store (<15ms)", "Disaster Failover & Reconciliation Auditing"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why can't a UPI-style real-time payment backend hold open a single synchronous HTTP request waiting 45 seconds for slow partner banks cleanly—and how does Asynchronous **Request + Callback + Polling** solve it?",
        answer: "Holding HTTP threads open for 15–45s per banking hop exhausts API Gateway threads, HikariCP pools, and load balancer sockets immediately under thousands of TPS! Instead, `POST /pay` validates cleanly, generates unique `txnRef`, persists initial `PENDING` state, fires an async leg toward the Payment Switch returning **`202 Accepted` (`status: PENDING`)** immediately cleanly; once the partner bank pushes an async callback (or background poller resolves timeout), server updates state -> `SUCCESS/FAILED` cleanly pushing real-time notification via **SSE / Push / Exponential Client Polling**!",
        explanation: "Separating fast initial submission from delayed bank settlement frees web threads cleanly inside milliseconds!",
        practicalExample: "Showing helpful `'Waiting for bank confirmation...'` UX backed by clean async callbacks kept checkout responsive cleanly during bank peak hours.",
        followUps: ["What happens cleanly if the bank returns a late `SUCCESS` callback 2 minutes AFTER our client polling timed out locally?", "Compare WebSockets vs SSE vs short bounded backoff polling cleanly on flaky 3G mobile checkout."],
      },
      {
        difficulty: "Medium",
        question: "PhonePe-Style Machine Coding LLD: Design an **In-Memory Hierarchical Tag/Entity Tracking System (`Pendency System`: `startTracking(id, ['UPI', 'Karnataka', 'Bangalore'])`, `stopTracking(id)`, `getCounts(['UPI', 'Karnataka'])`)** fast cleanly across concurrency!",
        answer: "Model entities cleanly inside a **Prefix Trie / Hierarchical Tag Node Tree** paired with an active lookup map `Map<Integer, List<String>> activeEntities`: `startTracking(id, tags)` inserts `id` cleanly walking the exact ordered tag path `[root -> 'UPI' -> 'Karnataka' -> 'Bangalore']` incrementing each node's thread-safe **`AtomicInteger count`** (`O(tags_depth)`) cleanly; `stopTracking(id)` looks up stored tags from `activeEntities.remove(id)` and decrements every ancestor node cleanly (`O(tags_depth)`) returning zero cleanly when `id` wasn't active! `getCounts(prefixTags)` simply walks that Trie prefix in **strict `O(prefix_len)` time cleanly!**",
        explanation: "Storing an **`AtomicInteger`** at each Trie prefix node instead of scanning child subtrees turns `getCounts()` cleanly into constant tag-depth `O(k)` time!",
        practicalExample: "Protecting duplicate concurrent `startTracking(id)` / `stopTracking(id)` calls cleanly using `ConcurrentHashMap` atomic compute / `putIfAbsent` prevents double-counting races cleanly!",
        codeExample: {
          language: "java",
          title: "O(k) Thread-Safe Hierarchical Prefix Counter",
          code: `// On startTracking(id, tags):
if (activeTags.putIfAbsent(id, tags) == null) {
    TrieNode curr = root;
    for (String tag : tags) {
        curr = curr.children.computeIfAbsent(tag, k -> new TrieNode());
        curr.count.incrementAndGet();
    }
}`,
        },
        followUps: ["What subtle race happens cleanly if Thread A calls `stopTracking(42)` while Thread B simultaneously calls `startTracking(42)` (`per-id striped lock` or `compute` atomic guard!)?", "How would you garbage-collect empty zero-count Trie leaf branches cleanly without racing new arrivals?"],
      },
      {
        difficulty: "Medium",
        question: "How do you shield checkout when ONE acquiring partner bank (`Bank X`) suffers a sudden 40% timeout brownout without hurting transactions cleanly routed cleanly via healthy `Bank Y` and `Bank Z`?",
        answer: "Isolate each downstream bank gateway behind an independent **Bulkhead (Dedicated Connection/Worker Pool)** + **Sliding-Window Circuit Breaker** tracking live success rate & p95 latency per bank! The instant Bank X's failure rate crosses threshold cleanly (or trips `OPEN`), the dynamic **Smart Switch Router** automatically stops bleeding threads on Bank X—shifting multi-issuer traffic seamlessly cleanly onto healthy Bank Y/Z gateways while sending minimal periodic `HALF-OPEN` canary health probes until Bank X recovers!",
        explanation: "Without separate **per-bank Bulkheads**, one hung Bank X socket pool saturates shared HTTP client threads cleanly crashing Bank Y and Z transactions too!",
        practicalExample: "Isolating partner bank adapters cleanly kept aggregate checkout success rates above `98%` even during individual national bank maintenance windows.",
        followUps: ["How does **Weighted Dynamic Canary Probing** avoid flooding a half-recovered bank cleanly with instant 100% spike (`ramp 1% -> 10% -> 50% -> 100%`)?", "What if Bank X is ONLY handling Bank X issuer debit cards (cannot switch away—degrade smoothly showing transparent bank-busy advisory notice!)?"],
      },
      {
        difficulty: "Hard",
        question: "Design a **Sub-20ms Inline Fraud Risk Scoring Engine** firing synchronously on EVERY payment authorization cleanly without turning into a single point of failure!",
        answer: "Compute streaming user/device velocity counters cleanly asynchronously into an ultra-fast **Online Feature Store (`Aerospike / Redis Cluster`)** (`failed_pin_10m`, `distinct_devices_24h`, `geo_jump_velocity`) updated via Kafka+Flink pipelines! During payment, the Risk API fetches the user's precomputed vector cleanly in `<3ms`, evaluates compact rules + quantized ONNX/tree-ensemble risk scoring (`<8ms`), and applies a **Strict 20ms Budget + Graceful Policy**: if Fraud Engine times out on low-value normal transactions (`< Rs 500`), fail-open safely onto velocity baselines cleanly so temporary telemetry blips NEVER stop India buying groceries, while keeping strict fail-closed checks on high-risk outlier amounts cleanly!",
        explanation: "Separating fast low-risk **Fail-Open fallback tiers** cleanly from strict high-value **Fail-Closed thresholds** proves sharp FinTech product reliability balance!",
        practicalExample: "Precomputing rolling 1-hour device velocity features into Aerospike kept synchronous fraud evaluation consistently under 12ms p99 cleanly at high TPS.",
        followUps: ["Compare **Aerospike** NVMe hybrid flash speed cleanly vs pure-RAM Redis at multi-TB user history scale.", "How do you prevent **Feature Leakage** between real-time blocking logs and future fraud model retraining?"],
      },
      {
        difficulty: "Hard",
        question: "Sharding Storage at Multi-Billion Row Scale: Why must a high-TPS Transactions database partition horizontally cleanly—and how do **Both Sender AND Receiver** see consistent Transaction History cleanly (`Alice pays Bob`)?",
        answer: "Once single-primary transactional writes approach limits (`>20k TPS`) or single tables bloat into tens of terabytes, shard partitioned databases cleanly by `user_id` or `txn_month + hash(payer_id)`. Notice the classic **Dual-Access Read Challenge**: if Transaction T is stored strictly on `Alice`'s shard, querying `Bob`'s `'Recent Transactions History'` would scatter-query ALL 64 shards! Fix cleanly using **Async Ledger Projection / Dual-Indexed History**—publish immutable `TransactionCompleted` events cleanly via Outbox -> Kafka writing lightweight read-optimized history entries into BOTH `Alice`'s history partition AND `Bob`'s history partition cleanly (with strict authoritative truth always tied back to canonical `txn_id` shard!).",
        explanation: "Separating the authoritative Single-Shard Write Ledger cleanly from Async Fan-Out User History Views avoids slow cross-shard scatter-gather reads completely cleanly!",
        practicalExample: "Projecting payer/payee history cards async via Kafka let `'Passbook / History'` open cleanly in <15ms from a single user-sharded key lookup cleanly.",
        followUps: ["Contrast **PostgreSQL/MySQL Partitioning (`Vitess / Citus`)** cleanly against **CockroachDB / TiDB / Spanner** distributed NewSQL databases.", "How do you handle a user querying history filters (`'Last 6 months merchant payments > Rs 1000'`) cleanly?"],
      },
      {
        difficulty: "Expert",
        question: "Walk cleanly through debugging and mitigating a **Real-Time Distributed Deadlock or Serialization Failure Spike** during peak evening rush hour without losing a single payment state!",
        answer: "Contain first: protect incoming payment throughput cleanly (shed heavy synchronous report/export endpoints immediately cleanly keeping payment ingestion unblocked!), capture exact `SHOW ENGINE INNODB STATUS` / PG `pg_locks` wait graphs cleanly exposing WHICH conflicting operations deadlocked (commonly concurrent settlement sweep updating `wallet_id` in ascending order colliding against batch payout refunds updating in arbitrary request order!). Fix permanently cleanly via **1) Canonical Global Lock Ordering** across batch sweeps & interactive paths (`sort account IDs ascending cleanly`), **2) Bounded Automatic Retry with Jitter strictly on serialization/deadlock errors**, and **3) Moving heavy analytics sweeps strictly off primary OLTP instances onto read replicas**!",
        explanation: "Never blame `'MySQL/Postgres being flaky'` blindly on deadlock bursts—pinpoint conflicting lock ordering cleanly and enforce deterministic lock sequences!",
        practicalExample: "Sorting account pairs (`min(payer, payee)`) consistently across wallet transfers and settlements eliminated peak-hour deadlock bursts permanently cleanly.",
        followUps: ["Explain why running massive analytical `SELECT COUNT(*)` dashboards straight against OLTP primary clusters risks locking/buffer eviction cleanly during rush hour.", "Share a senior story balancing technical architecture discipline against intense product launch urgency cleanly."],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with PhonePe?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared PhonePe LLD Machine Coding, UPI concurrency, and distributed scale expectations." },
      { question: "Does PrepSpaces cover Thread-Safe Machine Coding and UPI Scale?", answer: "Yes! Questions test concurrent Trie LLD (`Pendency`), async UPI Request/Callback states, bank circuit breakers, sub-20ms fraud scoring, and sharded history." },
      { question: "Should candidates pair this with Java, Razorpay, and System Design tracks?", answer: "Yes, combine cleanly with /ai-interview/programming/java, /companies/razorpay, and /system-design." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type LLD & systems answers silently?", answer: "Yes, Text-Only Mode runs completely without mic permissions." },
    ],
  },

  "/ai-interview/companies/swiggy": {
    directAnswer:
      "Independent Swiggy-style mock interviews stand out cleanly for **Real-Time Dispatch & Logistics LLD Machine Coding**, **High-Throughput Go/Java Backend Services**, **Geo-Spatial Matching & Dynamic ETA Prediction**, **Redis Low-Latency Menu/Inventory Caching**, and high-agency ownership under fast shifting ops problems.",
    definition:
      "This independent practice profile simulates Swiggy Backend/Platform SDE, Mobile, Data Analytics/ML, and SRE loops across 10 modules spanning Machine Coding (`Ride/Delivery Partner Matching`, `Restaurant Menu Cart`, `Cache/Rule Engine`), Geo-Spatial Dispatch HLD, Redis surge caching, and pragmatic ownership.",
    whyImportant:
      "Quick-commerce and food delivery require real-time physical-world state sync (`10-min Instamart / 30-min Food`): stale restaurant/dark-store stock, wrong rider dispatch ETA, or heavy checkout latency loses orders instantly cleanly!",
    targetAudience:
      "Backend Go/Java Engineers, Full-Stack & Mobile Engineers, Data/Analytics Engineers, and Distributed Systems Candidates.",
    keyTakeaways: [
      "Master **Real-Time Logistics Machine Coding LLD** (`Restaurant Onboarding + Menu Filtering`, `Rider Dispatch Assignment Strategy`, `Cart Pricing & Coupon Stacking`, `Inventory Lock`) cleanly with clean SOLID abstractions & unit tests.",
      "Design **Geo-Spatial + Live ETA Systems** combining **H3 / Geohash Rider Proximity** cleanly with **OSRM Road Network Routing + ML Prep-Time Models** (`Total ETA = max(PrepTime, RiderTravelToRestaurant) + DeliverTime`!).",
      "Keep **Hyper-Local Dark Store Inventory & Live Menu States** ultra-fresh in low-latency **Redis / Dynamo / In-Memory Stores** with safe concurrency reservation cleanly avoiding canceled 'Out-of-Stock' orders!",
    ],
    practiceTip: "Pair Swiggy practice cleanly with System Design (/ai-interview/system-design), Redis, and Data Analytics / Uber tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Learn clean SOLID LLD structure cleanly alongside Redis key-value caching basics, REST APIs, and core Arrays/Graphs/Heaps DSA." },
      { level: "Fresher / Student", focus: "Nail SDE-1 clean LLD coding + core DSA (`Dijkstra/BFS grids`, `Top-K Heaps`, `Sliding Windows`) + relational SQL inventory & capstone clarity." },
      { level: "Intermediate", focus: "Build extensible Machine Coding systems (`Coupon Rule Engine`, `Delivery Partner Batch Assignment`) cleanly + explain H3 vs Geohash proximity." },
      { level: "Experienced", focus: "Architect **Real-Time Food/Dark-Store Order Dispatch + Cart Inventory Reservation**, Redis Stampede Protection, and Surge Zone Throttling." },
      { level: "Advanced", focus: "Optimize **Multi-Order Rider Batching (`TSP / Vehicle Routing heuristics`)**, Live Telemetry ML ETA Pipelines, and Rainy-Day Peak Surge Load Shedding." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Machine Coding (Dispatch / Menu / Coupon Engine)", "Graphs, Shortest Paths & Top-K Heaps", "Concurrency locks & thread safety"],
      "system-design": ["H3 Geo Dispatch & Multi-Order Batching", "Real-Time Restaurant/Dark-Store Menu & Stock Cache", "Rainy-Evening Peak Surge Load Shedding"],
      "hr-behavioral": ["Pragmatic bias for action under ops urgency", "Cross-team Engineering x Ops alignment", "Postmortem accountability without blame"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why isn't calculating Food/Grocery Delivery ETA merely `'Distance / Speed'`—and what real-world **Critical Path Max Formula** prevents early/late driver waits cleanly?",
        answer: "Delivery happens concurrently across two parallel stages cleanly! Total Pickup-Ready Wait equals **`max(Restaurant_Food_Prep_Time, Rider_Travel_To_Store_Time)`** BEFORE adding `Drop_Travel_Time + Last_Mile_Handover_Buffer`! Dispatching a nearby 2-minute rider immediately cleanly for a complex 25-minute biryani order wastes 23 minutes of scarce rider fleet sitting idle outside the kitchen—whereas **Just-In-Time (JIT) Dispatch** holds assignment cleanly until `PrepRemaining ~= RiderTravelTime`!",
        explanation: "Modeling **`max(Prep, Travel)`** + **Just-In-Time Rider Dispatch** optimizes fleet utilization dramatically cleanly while serving hotter food!",
        practicalExample: "Delaying dispatch notifications cleanly by 12 minutes on slow-prep orders doubled rider deliveries-per-hour cleanly during Friday dinner rush.",
        followUps: ["How would you compute dynamic Restaurant Prep Time accurately cleanly when 15 orders queue up at ONE small kitchen (`real-time kitchen queue load feature`!)?", "Contrast Euclidean crow-flies distance vs H3 + real city road graph routing cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Machine Coding LLD: Design an extensible **Cart Pricing & Stacking Coupon Engine** (`Flat Rs 100 off`, `'20% up to Rs 80'`, `'Free Delivery if > Rs 199'`, bank partner rules, plus tax & platform fees cleanly!).",
        answer: "Avoid one giant 300-line nested `if/else` method inside `CartService`! Model clean ordered **Pricing Pipeline Decorators / Chain of Responsibility** over an explicit immutable **`PriceBreakdown` context** (`itemsSubtotalPaise -> restaurantDiscount -> platformCouponDiscount -> deliveryFeeWaiver -> GST Tax -> grandTotalPaise`), backing coupons cleanly with a **`CouponRule` + `DiscountCalculator` Strategy** (`Predicate.test(cart, user)` validating min cart, first-order, category eligibility cleanly alongside composable strategies—ensuring exact integer paise math and capping discounts strictly never dropping totals negative!).",
        explanation: "Ordering tax base vs post-discount rules explicitly inside the documented Pipeline prevents sneaky accounting bugs when adding brand-new Bank Offers cleanly next week!",
        practicalExample: "Adding a `'Weekend Gold Member Free Delivery'` rule cleanly required ONLY implementing ONE `EligibilityRule` class without touching Tax or Cart totals cleanly.",
        codeExample: {
          language: "java",
          title: "Composable Price Pipeline Step Interface",
          code: `interface PriceAdjustmentStep {
    PriceBreakdown apply(CartContext ctx, PriceBreakdown current);
}
// Ordered pipeline: Subtotal -> ItemDiscounts -> CouponStrategy -> DeliveryFee -> Tax`,
        },
        followUps: ["What happens cleanly if TWO coupons compete (`Best Discount Picker`)—how do you expose transparent `'Save more with code XYZ'` comparisons cleanly?", "What edge rounding bug hits tax percentages (`5% GST`) unless using integer paise rounding cleanly?"],
      },
      {
        difficulty: "Medium",
        question: "How do you keep **Live Menu Availability & Quick-Commerce Dark-Store Stock** blazing fast on millions of browse opens (`99% reads`) WITHOUT selling the last 1 mango/burger twice at Checkout?",
        answer: "Separate **Browse Read Tier** cleanly from **Checkout Commit Tier**: render ultra-fast Browse Menus & Dark-Store catalogs directly cleanly out of **Redis Hashes / CDN Edge Caches** invalidated asynchronously whenever merchants toggle items ON/OFF (or stock approaches `0`); on `'Proceed to Pay'` / `'Place Order'`, perform an **authoritative synchronous Atomic Decrement / Inventory Reserve** (`Redis Lua conditional check` OR `SQL UPDATE dark_store_inventory SET qty = qty - $n WHERE sku = $s AND store_id = $st AND qty >= $n`) with a short reservation TTL cleanly!",
        explanation: "Tolerating rare 2-second browse lag for ultra-fast scrolling while locking **strict atomic availability right at Checkout** optimizes both latency AND zero over-selling!",
        practicalExample: "Caching dark-store stock thresholds (`>5 units` batched every 10s, `<5 units` invalidating immediately cleanly) kept browse Redis cache hit >99% cleanly while killing out-of-stock surprises cleanly.",
        followUps: ["How does **Cache Stampede Singleflight / Jitter** protect Restaurant Menu Redis clusters cleanly at 7:30 PM when thousands browse identical top nearby spots?", "What happens cleanly if a restaurant merchant goes offline silently (`heartbeat timeout auto-pause`)?"],
      },
      {
        difficulty: "Hard",
        question: "System Design: Design **Live Delivery Partner Dispatch & Multi-Order Batching** cleanly across a city during peak dinner rain surge!",
        answer: "Ingest live Rider GPS (`5–10s pings`) cleanly through stateless edge Gateways -> Kafka -> **Zone-Sharded Geospatial In-Memory Service (`H3 Resolution 8/9` index + Redis Geo)** tracking idle/returning riders cleanly! Instead of naive immediate greedy nearest-rider 1-to-1 dispatch, run lightweight **Sliding 10-Second Rolling Batch Optimization (Bipartite Min-Cost Matching / Greedy-with-Lookahead)**: pairing close same-route orders (**Order Batching**: Rider picks up adjacent burgers within 300m going down same corridor!) factoring `SLA Promise Time`, `Max Food Wait Cold Limit`, and `Rider Earnings Fairness`—guarded strictly cleanly with atomic rider assignment locks (`SET offer:rider_X NX EX 20`)!",
        explanation: "Explaining **Rolling Window Batched Dispatch + Same-Direction Multi-Order Bundling** immediately captures real delivery unit economics cleanly!",
        practicalExample: "Batching two adjacent dark-store orders heading along identical highway routes boosted deliveries-per-rider-hour cleanly by ~25% without missing 15-min SLAs!",
        followUps: ["How do you handle a Rider rejecting or letting an assignment offer expire after 20s without stalling the customer order (`priority re-queue + boosted urgency weight`)?", "Why does rain trigger simultaneous **Supply Drop (fewer riders) + Demand Spike (more home orders)** requiring Surge Pricing + Dynamic Radius Narrowing cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "When heavy citywide monsoon rain cuts active delivery rider supply in half while order traffic triples, what **System & Product Resilience Mechanisms** keep platform reliability alive?",
        answer: "Combine automated **Graceful Radius & Kitchen Throttling** cleanly with Infrastructure **Load Shedding**: **1)** Dynamically shrink serviceable restaurant delivery radius cleanly (`7 km -> 3 km` per zone!) preserving SLA compliance inside tight neighborhoods instead of accepting impossible 15 km deliveries destined to fail!; **2)** Enable automatic **Dynamic Rain Surge + Transparent Honest Higher ETA Bands (`45–55 min`)** setting accurate expectations upfront rather than failing silently late; **3)** Shed low-value heavy background jobs cleanly (`promotional feed pushes, retrospective heavy analytics, cold recommendations`) freeing 100% database/checkout/live-tracking bandwidth cleanly for active paid orders!",
        explanation: "Recognizing that **Dynamic Delivery Radius Tightening** protects customer trust AND rider safety simultaneously proves crisp real-world operations thinking!",
        practicalExample: "Capping hyper-local dark-store zone radii during severe waterlogging stopped late-order cancellations cleanly before checkouts failed.",
        followUps: ["How do you build a resilient **Real-Time Live Order Map Tracking WebSocket/SSE Gateway** scaling cleanly across hundreds of thousands of hungry staring customers?", "Compare Eventual Analytics (`Data Analytics cohort retention`) on delayed orders vs real-time Ops alerting."],
      },
      {
        difficulty: "Expert",
        question: "Swiggy Data/Backend Collaboration Scenario: Analytics finds 12% of orders stall silently in `'Finding Delivery Partner'` for 8 minutes cleanly ONLY in Tier-2 midnight zones—how do you trace root causes systematically across Tech & Ops?",
        answer: "Slice cleanly end-to-end across telemetry + SQL cohorts: check **1) Technical Dispatch Signal Gaps** (stale H3 cell boundary edge misses? ghost offline riders stuck cached `'IDLE'` despite dead GPS heartbeats > 2 min? strict single-restaurant prep filter bug rejecting willing riders?); **2) Real Supply-Demand Skew** (midnight shift dropoffs leaving certain polygons empty); then ship pragmatic dual fixes cleanly—tight **Rider Stale-Ping Expiry Heartbeat TTL (`90s`)** removing ghost riders immediately cleanly + expanding lookahead radius cleanly + alerting city ops dynamically on zero-supply polygons cleanly!",
        explanation: "Spotting **`Ghost Stale Idle Riders` pinned indefinitely inside geo-caches** after app crashes cleanly is a super realistic production logistics bug!",
        practicalExample: "Setting strict 90-second Redis TTL expiration on rider active geo entries cleared phantom dispatch timeouts overnight cleanly.",
        followUps: ["How do you write integration tests cleanly validating geo-fenced dispatch matching without requiring real GPS phones cleanly?", "Share a story demonstrating high-ownership cross-team bias for action."],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with Swiggy?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared Swiggy engineering blogs, Machine Coding LLD, and real-time logistics topics." },
      { question: "Does PrepSpaces cover Delivery ETA Math, Geo Dispatch, and Machine Coding?", answer: "Yes! Questions test JIT `max(prep, travel)` ETA modeling, Composable Cart Pricing Pipelines, Flash-Rush Stock Locks, Multi-Order Batching, and Monsoon Throttling." },
      { question: "Should candidates pair this with Redis, System Design, and Data Analytics?", answer: "Yes, combine cleanly with /ai-interview/database/redis, /system-design, and /specializations/data-analytics." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, start Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type architectural explanations silently?", answer: "Yes, click Use text instead cleanly anytime." },
    ],
  },

  "/ai-interview/companies/cred": {
    directAnswer:
      "Independent CRED-style mock interviews stand out cleanly for **High-Craft Product & UI/Mobile Polish** alongside **Solid FinTech Backend Reliability**: **Event-Driven Microservices**, clean **Machine Coding LLD** (`Rule Engines`, `Notification/Reward Pipelines`, `Event Schedulers`), **Idempotent Financial Ledger / Observability Discipline**, and high product/UX taste.",
    definition:
      "This independent practice profile simulates CRED Backend/Platform SDE, Mobile (iOS/Android/Flutter), Frontend, and Data/Infra loops across 10 modules spanning high-craft UI/animations, clean SOLID Machine Coding, asynchronous Event-Driven FinTech systems, and high-trust product ownership.",
    whyImportant:
      "CRED prioritizes both strong zero-flaw backend payment reliability AND meticulous frontend/mobile frame smoothness (`no dropped frames, crisp state management, intentional error states`)—testing craftsmanship rigorously cleanly across every layer!",
    targetAudience:
      "High-Craft Mobile Engineers (Flutter/iOS/Android), Backend Java/Go FinTech Developers, Frontend UI Engineers, and Systems Architects.",
    keyTakeaways: [
      "Balance **FinTech Zero-Defect Reliability** (`Idempotent Reward/Bill-Pay Sagas, Strict Double-Entry Audits, Circuit Breakers`) cleanly alongside **120fps Mobile/Web Craft** (`Reanimated/Impeller/Compose stability, skeleton/micro-interaction polish, zero blocking main-thread parses`).",
      "Write **Ultra-Clean Machine Coding LLD** modeled around immutable events, clean Strategy/Chain abstractions (`Reward Eligibility Rule Engine`, `Smart Reminders`), zero silent null leaks, and crisp unit tests.",
      "Demonstrate **High Product Taste & Observability**: explain WHY subtle edge UX delays, double push alerts, or vague `'Something went wrong'` errors erode high-trust user retention—instrumenting exact client/server traces cleanly!",
    ],
    practiceTip: "Pair CRED practice cleanly with Mobile tracks (/ai-interview/mobile/flutter or /ios), Razorpay, and Microservices tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Build strong Java/Go/Kotlin/Swift fundamentals, clean OOP modular classes, ACID SQL/JSON safety, and crisp UI responsiveness." },
      { level: "Fresher / Student", focus: "Drill clean LLD coding cleanly + core DSA (`Graphs/Heaps/Sliding Window`) + explain smooth mobile rendering (`Isolates/Coroutines/Hooks`) cleanly." },
      { level: "Intermediate", focus: "Design extensible **Reward Rules / Reminder Engines** LLD + asynchronous Kafka Event-Driven fan-out with Idempotency + Dead-Letter queues." },
      { level: "Experienced", focus: "Architect **Credit-Card Bill Settlement + Instant Cashback Sagas**, Fraud Velocity Gates, High-Craft Offline/Caching Mobile State Sync, and OpenTelemetry." },
      { level: "Advanced", focus: "Lead FinTech multi-product **Notification Fatigue & Eligibility Personalization Engines**, strict PII Tokenization Vaults, and zero-jank UI pipelines." },
    ],
    moduleSubtopics: {
      "dsa-coding": ["Clean SOLID Machine Coding (Rewards / Rules / Notifications)", "Priority Queues, Graphs, Tries & Dynamic Rules", "Zero-bug currency & boundary precision"],
      "role-specific-technical": ["Event-Driven FinTech Saga Reliability", "Mobile 120fps Rendering (`Flutter/iOS/Android`)", "OpenTelemetry End-to-End Observability"],
      "system-design": ["Bill-Pay & Instant Reward Saga Architecture", "High-Scale Notification Frequency Capping", "High-Craft Real-Time Feed & Gamified Drops"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why do FinTech apps suffer massive user-trust damage from vague `'Something went wrong'` errors on bill payment screens, and how should frontend + backend co-design resilient Pending States cleanly?",
        answer: "When a user debits Rs 45,000 for a credit card bill and Wi-Fi blips mid-response, showing an ambiguous `'Error — Try Again'` triggers panicked double payments or terrified support calls! Co-design explicit **Deterministic Payment State Contracts**: backend issues durable **Idempotent Transaction Tokens** returning honest `'Processing at Partner Bank — Do Not Retry Yet'` states; Mobile/Web UX smoothly transitions straight into a calm **Pending Status Tracker** (`auto-refreshing via WebSocket/SSE or jittered backoff polling` cleanly with exact timestamp + reference ID + clear next expectation `'Usually clears in 2 mins; safe if debited'`!).",
        explanation: "Connecting clean backend state machines directly onto empathetic, unambiguous UI micro-states exemplifies high-craft product engineering cleanly.",
        practicalExample: "Adding a dedicated Pending Bank Confirmation tracker screen immediately halved panicked duplicate support tickets during slow NPCI clearing bursts cleanly!",
        followUps: ["Compare Mobile `Safe-to-Retry` visual hints vs locking `'Pay Now'` strictly behind client idempotency keys cleanly.", "How do you keep subtle celebratory Lottie/Rive cashback animations from stuttering right as heavy JSON payloads parse (`offload onto background Isolates / decode preloaded assets`)?"],
      },
      {
        difficulty: "Medium",
        question: "Machine Coding LLD: Design an extensible **Smart Cashback & Reward Rule Engine** supporting stacked eligibility rules (`bill > Rs 5000`, `card network == VISA`, `first bill of month`, `partner boost`) with priority tie-breaking cleanly.",
        answer: "Separate pure immutable domain **`PaymentEvent` + `UserProfile`** inputs cleanly from declarative **`Rule<T>` (`matches(ctx)` boolean + `priority` rank)** and **`RewardCalculator` Strategies** (`FixedCoinReward`, `PercentageCappedReward`, `RandomWeightedJackpotTier`!). Combine composite conditions cleanly via **Specification Pattern** (`AndSpec`, `OrSpec`, `NotSpec`) rather than writing tangled nested `if/elif` chains—evaluating sorted matching rules cleanly inside a **`RewardEngine`** enforcing explicit **Stacking Policy (`BestSingleReward` vs `AdditiveCap`)** + deterministic idempotency seed keyed by `txn_id` so retries NEVER roll a second jackpot reward cleanly!!",
        explanation: "Catching that **Probabilistic/Jackpot Cashback calculations MUST be idempotent on `txn_id` retries** (not calling random `Math.random()` twice!) is an immediate FinTech senior highlight!",
        practicalExample: "Using `(hash(txn_id) + server_secret)` deterministic seeding guarantees re-evaluating a retried cashback webhook produces the exact same reward cleanly every time!",
        codeExample: {
          language: "typescript",
          title: "Composable Specification Rule + Idempotent Reward Engine",
          code: `interface Specification<T> { isSatisfiedBy(ctx: T): boolean; }
class AndSpec<T> implements Specification<T> {
  constructor(private readonly rules: Specification<T>[]) {}
  isSatisfiedBy(ctx: T) { return this.rules.every((r) => r.isSatisfiedBy(ctx)); }
}`,
        },
        followUps: ["How would marketing/product edit simple rule thresholds safely cleanly via versioned JSON configs WITHOUT forcing a full backend Java/Go redeploy?", "How do you prevent race conditions cleanly on `'Limited Top 1,000 First Claimers Today'` reward budgets?"],
      },
      {
        difficulty: "Medium",
        question: "On Mobile High-Craft tracks (**Flutter / iOS / Android**): What triggers **Frame Jank (`dropped frames > 16ms / 8ms`)** during slick card-stack gestures or coin-spin screens, and how do you eliminate it completely?",
        answer: "Three main UI-thread killers destroy 120fps smoothness: 1) **Heavy Synchronous Work on UI Thread** (decoding large un-resized PNG/JSON animations, running large `jsonDecode`, reading slow SQLite sync queries right during swipe gestures -> offload cleanly into Dart **`Isolates` / Kotlin `Dispatchers.Default` / Swift actors**!); 2) **Excessive Overdraw & GPU Offscreen Passes** (`large un-cached shadow blurs, dynamic BackdropFilter lists, nested Opacity layers` -> hoist **`RepaintBoundary` / Compose stability / CADisplayLink transforms cleanly**); 3) **Full-Tree Rebuilds** firing inside tight `ScrollController` listeners -> push animated values directly into `ValueListenableBuilder` / Reanimated Worklets bypassing widget/tree rebuilds completely!",
        explanation: "Targeting `8.3ms` frame budgets for modern 120Hz ProMotion/LTPO displays cleanly separates genuine mobile craft from sluggish 30fps lists.",
        practicalExample: "Pre-caching Lottie composition vectors ahead of opening the Reward Scratch modal dropped first-frame stutter cleanly to 0 dropped frames.",
        followUps: ["Explain **`RepaintBoundary`** in Flutter or **`.graphicsLayer {}`** in Jetpack Compose cleanly (`isolating spinning elements from repainting static lists beneath`).", "How do you automate **Frame-Time / Janky-Frames Profiling** inside CI benchmarks cleanly (`Flutter integration_test Timeline` / Android Macrobenchmark)?"],
      },
      {
        difficulty: "Hard",
        question: "System Design: Design an **Event-Driven Bill Settlement + Instant Reward Saga** where paying a Credit Card bill triggers Bank Settlement cleanly AND issues instant Cashback coins—without gifting free coins cleanly if Payment ultimately Fails!",
        answer: "Publish transactional Outbox **`BillPaymentInitiated`** cleanly upon request while holding any Reward Issuance cleanly behind **`BillPaymentConfirmed`**! Specifically: execute Payment Acquirer settlement cleanly first (`CREATED -> PENDING -> SETTLED`), emitting durable **`PaymentSettled` event** cleanly via **Transactional Outbox -> Kafka**! Downstream **`RewardService` consumer** verifies `payment_id` idempotently (`UNIQUE constraint` preventing double cashback!), issues ledger-backed Coin/Cashback grant cleanly, and ONLY reverses via explicit **`RewardClawback`** Saga compensating event if a downstream chargeback/bank reversal arrives later!",
        explanation: "Never grant withdrawable instant money/rewards optimistically BEFORE authoritative bank settlement confirms (`classic bonus-abuse exploit!`).",
        practicalExample: "Separating `'Earned Pending'` preview UI cleanly from settled `'Withdrawable Cashback'` ledger commits stopped cashback farming attacks cleanly.",
        followUps: ["Wait: what happens if the **`NotificationService`** reads `PaymentSettled` fine yet `RewardService` fails down (`independent Consumer Groups` on Kafka ensuring decoupled per-service offsets + DLQ retries!)?", "Compare **Exactly-Once Processing Illusion** vs practical **At-Least-Once Delivery + Idempotent DB Writes**."],
      },
      {
        difficulty: "Hard",
        question: "Design a **High-Scale Smart Notification & Fatigue-Capping Engine** (`bill due reminders, credit score updates, reward drops`) guaranteeing zero duplicate pushes AND respectful daily frequency limits cleanly across millions of members!",
        answer: "Route notification triggers (`BillDueEvent`, `OfferDropEvent`) cleanly through an intelligent **Eligibility & Frequency Governor** ahead of FCM/APNS/WhatsApp dispatchers: **1) Deduplication**: key transactional alerts cleanly by `(user_id, event_type, billing_cycle_id)` in Redis/DB so Kafka retries NEVER send two identical `'Bill Due Today'` pushes; **2) Token-Bucket Fatigue Caps**: maintain sliding counters per user per channel cleanly in Redis (`max 2 promotional pushes / 24h`, excluding Tier-0 **`OTP` / `Fraud Alert`**, which bypass promo caps via Priority Lanes!); **3) User Timezone & Quiet-Hours Scheduling**: store scheduled reminder ticks inside partitioned **Delay Queues / Time-Wheel buckets** honoring `'No promo buzz 10 PM–8 AM'` gracefully!",
        explanation: "Separating **Tier-0 Security/OTP Priority Channels** cleanly away from **Frequency-Capped Promotional Channels** stops noisy promotions from throttling urgent login OTPs cleanly!",
        practicalExample: "Sliding 24-hour user push caps + strict billing-cycle deduplication eliminated annoying `'Your bill is due'` spam storms during broker restarts cleanly.",
        followUps: ["How do you track **Notification Delivery Funnel Observability** (`Enqueued -> Sent FCM -> Device Received -> App Opened`) across flaky cellular states cleanly?", "Compare Kafka partitioned delay queues vs Redis Sorted Set (`ZRANGEBYSCORE`) timers cleanly at 50M reminders/day."],
      },
      {
        difficulty: "Expert",
        question: "During a viral live product event (`IPL / Mega Drop` hitting 50k RPS burst inside 10 seconds!), how do you combine **Edge Caching, Queue Buffering, Load Shedding, and Observability** cleanly without crashing core Card Bill Payments?",
        answer: "Enforce **Strict Architectural Blast Isolation (Bulkheads)**: run Core Financial Bill-Pay & Card Auth on completely separate Kubernetes node pools, API domains/routes, and RDS databases cleanly isolated from **Gamified Drop / Viral Event** clusters! On the Viral Drop tier cleanly: **1) Serve Static Rules/Assets + Leaderboards** cleanly from Cloudflare/CDN edge + Redis Sorted Sets; **2) Pre-Gate Burst Spikes** cleanly via edge Token Buckets / lightweight stateless validation queues (`accepting burst claims into partitioned Kafka cleanly returning fast interactive waiting states instead of pounding Postgres!`); **3) Emit Sampled Tail-Based Traces & Dynamic Metrics** cleanly dropping noisy debug logs under overload so observability agents themselves don't OOM pods cleanly during traffic peaks!",
        explanation: "Pointing out **Domain Isolation (never sharing DB/Pools between Viral Marketing Games and Core FinTech Payments!)** AND **Telemetry Sampling Under Load** demonstrates complete Principal FinTech readiness cleanly.",
        practicalExample: "Dedicated cluster isolation kept card bill repayments at steady 99.99% SLA cleanly even while 2M simultaneous taps hit a 2-minute live promotional drop!",
        followUps: ["Why can verbose `INFO` log formatting during a 50k RPS surge quietly bottleneck disk/stdout I/O & logging bills cleanly (`dynamic runtime log-level sampling`!)?", "Share a personal craft story prioritizing measurable user delight + clean system hygiene."],
      },
    ],
    faqs: [
      { question: "Is PrepSpaces affiliated officially with CRED?", answer: "No. This is an independent PrepSpaces practice simulation aligned with publicly shared CRED engineering craft, mobile polish, and event-driven FinTech themes." },
      { question: "Does PrepSpaces cover Event-Driven FinTech Sagas, Rule Engines, and Mobile 120fps?", answer: "Yes! Questions test empathetic pending UX, Specification Rule Engines, UI frame-budget profiling, Cashback Sagas, Push Fatigue Caps, and Viral Bulkheads." },
      { question: "Should candidates pair this with Mobile, Razorpay, and Microservices tracks?", answer: "Yes, combine cleanly with /ai-interview/mobile/flutter, /mobile/ios, /companies/razorpay, and /backend/microservices." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations silently?", answer: "Yes, click Use text instead cleanly anytime." },
    ],
  },
};

