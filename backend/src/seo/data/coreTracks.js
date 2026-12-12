/**
 * Bespoke SEO, AEO & GEO content for the 10 core PrepSpaces engineering interview tracks.
 * Preserves all existing track names and aligns directly with the 216+ core curriculum modules.
 */

export const CORE_TRACKS_SEO = {
  "/ai-interview/ai-engineering": {
    directAnswer:
      "AI Engineering & Generative AI interviews test your ability to design reliable LLM applications, build Retrieval-Augmented Generation (RAG) pipelines, reason about Transformer self-attention and KV-cache inference memory, apply LoRA/QLoRA fine-tuning, and evaluate hallucination, latency, and cost trade-offs.",
    definition:
      "The AI Engineering & Generative AI track covers end-to-end production AI systems—spanning Transformer internals, embeddings and HNSW vector search, prompt vs fine-tuning decisions, tool-using agents, guardrails, and serving throughput.",
    whyImportant:
      "Modern AI engineering roles reject candidates who only call high-level SDK wrappers. Interview panels expect clear explanations of token streaming latency, chunking failures, eval metrics, and GPU memory bottlenecks.",
    targetAudience:
      "AI Engineers, ML Engineers pivoting to GenAI, Backend Engineers building LLM features, and CS graduates interviewing for applied AI teams.",
    keyTakeaways: [
      "Always explain RAG failures systematically: retrieval recall (chunking/hybrid search) vs generator groundedness (faithfulness).",
      "Know KV-cache memory growth with sequence length, paged attention, and quantization trade-offs (FP16 vs INT8/INT4).",
      "Anchor every agent design with explicit loop termination bounds, tool schema validation, and deterministic evals.",
    ],
    practiceTip:
      "Select Entry, Mid, or Senior on AI Engineering in PrepSpaces, try Question 1 free, and verify that your answers quantify latency, recall, or memory instead of naming framework buzzwords.",
    prepLevels: [
      { level: "Beginner", focus: "Learn tokenization, temperature/top-p sampling, embeddings geometry, and basic prompt structure before diving into attention math." },
      { level: "Fresher / Student", focus: "Explain supervised vs self-supervised pretraining, cosine similarity retrieval, and build one clean end-to-end RAG project." },
      { level: "Intermediate", focus: "Compare dense vs BM25 hybrid retrieval, cross-encoder reranking, LoRA rank selection, and structured JSON output reliability." },
      { level: "Experienced", focus: "Design multi-tenant semantic caches, guardrail pipelines, evaluation harnesses (faithfulness/context recall), and fallback routing." },
      { level: "Advanced", focus: "Optimize vLLM continuous batching, PagedAttention, speculative decoding, distributed tensor parallelism, and SLO cost per 1M tokens." },
    ],
    moduleSubtopics: {
      M06: ["Scaled dot-product attention", "RoPE positional encodings", "Multi-head vs Grouped-Query Attention (GQA)"],
      M11: ["Recursive vs semantic chunking", "Hybrid BM25 + dense vector search", "Cross-encoder reranking"],
      M14: ["LoRA low-rank adapters", "QLoRA 4-bit NormalFloat", "Catastrophic forgetting prevention"],
      M19: ["KV-cache sizing formula", "Continuous batching", "Quantization perplexity vs throughput"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does Retrieval-Augmented Generation (RAG) fail to fix stale answers when chunk sizes are chosen poorly?",
        answer: "Oversized chunks dilute vector similarity scores with unrelated context and crowd the prompt window, while tiny chunks strip surrounding definitions and pronouns needed for coherent answers.",
        explanation: "Embedding models compress an entire text span into a single fixed-dimension vector. Mixing three distinct policies inside one 1,500-token chunk shifts its vector away from any specific user query; conversely, a 50-token snippet loses the section header or negation qualifier.",
        practicalExample: "In an HR policy bot, splitting a table row away from its column header makes 'Eligible after 90 days' match queries about the wrong leave tier.",
        codeExample: {
          language: "python",
          title: "Parent-Document / Small-to-Big Retrieval Sketch",
          code: `def retrieve_with_parent(query, vector_index, parent_store, k=5):
    child_hits = vector_index.search(query, top_k=k * 3)
    seen, contexts = set(), []
    for hit in child_hits:
        pid = hit.metadata["parent_id"]
        if pid not in seen:
            seen.add(pid)
            contexts.append(parent_store[pid])
    return contexts[:k]`,
        },
        followUps: ["How would you evaluate whether a failure came from the retriever or the generator?", "When would you add BM25 lexical search alongside dense embeddings?"],
      },
      {
        difficulty: "Medium",
        question: "Explain why KV caching accelerates autoregressive LLM decoding and what hardware resource it bottlenecks.",
        answer: "KV caching stores previously computed Key and Value projection tensors for all past tokens so decoding step t only computes attention projections for token t instead of recomputing the full prefix. This shifts decoding from compute-bound to GPU HBM memory-bandwidth and capacity-bound.",
        explanation: "Without KV cache, generating N tokens takes O(N^2) projection compute overall across steps. Caching cuts step compute to linear prefix dot products, but every concurrent request reserves KV tensors scaling with layers x heads x head_dim x sequence_length x precision.",
        practicalExample: "Serving a 70B model at 32k context with MHA instead of Grouped-Query Attention quickly exhausts 80 GB VRAM due solely to KV allocations across concurrent users.",
        codeExample: {
          language: "text",
          title: "KV Cache Memory Formula Per Token",
          code: `KV_bytes_per_token = 2 * num_layers * num_kv_heads * head_dim * bytes_per_element
# Example (GQA cuts num_kv_heads from 64 to 8 => 8x smaller KV footprint)`,
        },
        followUps: ["How does Grouped-Query Attention reduce KV-cache footprint?", "How does PagedAttention prevent fragmentation in dynamic batching?"],
      },
      {
        difficulty: "Medium",
        question: "How do you decide between prompt engineering, RAG, and LoRA/QLoRA fine-tuning?",
        answer: "Use prompt engineering for task formatting and reasoning constraints, RAG for volatile or proprietary factual knowledge with citations, and fine-tuning when teaching specialized syntax, tone, domain taxonomy, or lower-latency classification behavior.",
        explanation: "Fine-tuning updates parametric weights slowly and risks hallucinating outdated facts without citations; RAG grounds volatile facts at runtime. Combining RAG with a lightweight LoRA adapter for domain output structure is often optimal.",
        practicalExample: "For medical billing codes that update quarterly, keep the code catalog in a hybrid RAG store and fine-tune a small 8B model only to emit strict FHIR schema structures reliably.",
        followUps: ["Why does fine-tuning alone perform poorly as a knowledge database?", "What dataset curation checks matter most before running QLoRA?"],
      },
      {
        difficulty: "Hard",
        question: "How do HNSW vector indexes achieve sub-linear similarity search, and what parameters govern recall vs latency?",
        answer: "Hierarchical Navigable Small World (HNSW) builds layered proximity graphs where upper sparse layers enable fast long-range greedy jumps and lower dense layers refine exact local neighborhoods. Parameters M (links per node), efConstruction, and query-time efSearch govern the recall-latency-RAM trade-off.",
        explanation: "Exact k-NN scans every vector O(N*d). HNSW traverses log-scale skips down to layer 0, avoiding full scans while keeping recall above 95% when M and efSearch are tuned for the embedding dimensionality.",
        practicalExample: "Increasing efSearch from 32 to 128 during filtered vector queries prevents empty or off-topic candidate sets when a strict metadata filter excludes 90% of chunks.",
        followUps: ["Why do post-filters fail on HNSW, and how do pre-filtering or bitmap indexes help?", "When would you switch from HNSW in RAM to IVF-PQ on disk?"],
      },
      {
        difficulty: "Hard",
        question: "How do you design deterministic automated evaluations (evals) for an LLM agent before shipping prompt or model changes?",
        answer: "Separate tool-selection accuracy, retrieval Recall@k, groundedness/faithfulness against retrieved context, and end-to-end task completion over a versioned golden dataset mixing edge cases and regression failures, gated inside CI.",
        explanation: "Relying purely on subjective 'vibe checks' masks regressions in refusal calibration, schema adherence, and multi-step tool loop errors. Pair deterministic assertions (JSON schema, regex, expected tool calls) with calibrated LLM-as-judge rubrics.",
        practicalExample: "A prompt tweak intended to make answers friendlier accidentally drops mandatory disclaimer citations; a CI faithfulness assertion blocks merge immediately.",
        followUps: ["How do you guard against position bias when using LLM-as-judge?", "How should production traces feed back into the golden eval set?"],
      },
      {
        difficulty: "Expert",
        question: "How would you architect a multi-step LLM agent loop to prevent runaway token spend, prompt injection from retrieved documents, and non-idempotent side effects?",
        answer: "Enforce strict max step and token budgets, segregate untrusted retrieved text as data rather than privileged instructions, apply schema + allowlist validation on every tool call, and require explicit human approval or idempotency keys for state-mutating actions.",
        explanation: "Autonomous loops compound error probability across hops. Indirect prompt injection inside scraped web pages or tickets can hijack tool arguments if authorization relies solely on the model's prompt compliance.",
        practicalExample: "An email-summarizer agent only holds read-only scopes; attempting to invoke send_email triggers a deterministic policy layer rather than relying on system prompt wording.",
        followUps: ["Compare ReAct text-looping against native structured function calling.", "How do you trace latency attribution across tool calls in OpenTelemetry?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces AI Engineering mock cover RAG and LLM inference?", answer: "Yes. Modules M01–M24 span Transformer architecture, RAG pipelines, embeddings, LoRA fine-tuning, AI agents, evaluation, and scalable inference." },
      { question: "Do I need math derivations or practical system trade-offs?", answer: "Both: entry rounds check core intuition (attention, cosine similarity, overfitting), while mid/senior rounds test KV-cache sizing, eval harnesses, and cost/latency budgets." },
      { question: "Can I practice AI Engineering interviews without a microphone?", answer: "Yes. Switch to Text-Only Mode anytime to type explanations of architectures and debug failures silently." },
      { question: "Are questions linked back to learning lessons?", answer: "Yes. After reviewing your 0–100 (0–4) rubric scorecard, you can jump directly into matching modules inside /learning/ai and /concepts/ai." },
      { question: "How does Question 1 guest access work?", answer: "You can start Question 1 immediately in two clicks without signing in, receive an instant evaluation card, and sign in with Google or email to finish the sprint." },
    ],
  },

  "/ai-interview/system-design": {
    directAnswer:
      "System Design interviews assess how you translate fuzzy product requirements into scalable, fault-tolerant distributed architectures—estimating QPS, storage, and bandwidth before selecting partitioning schemes, caching topologies, replication quorums, message queues, and failure recovery mechanisms.",
    definition:
      "The System Design Masterclass track covers load balancing, consistent hashing, relational vs NoSQL storage engines, Raft consensus, Kafka streaming, rate limiting, and multi-region failover.",
    whyImportant:
      "Mid-level and senior hiring decisions hinge heavily on System Design performance. Interviewers watch whether you quantify bottlenecks cleanly and anticipate split-brain, cache stampedes, and hot keys.",
    targetAudience:
      "Backend Engineers, Full-Stack Engineers, Staff/Senior candidates, and SDE-2+ applicants preparing for distributed architecture rounds.",
    keyTakeaways: [
      "Always anchor requirements with QPS (read vs write ratio), storage growth over 5 years, and p99 latency SLOs.",
      "Name exact write and read paths before drawing extra boxes—explain where data lives and why.",
      "Proactively discuss hot partitions, thundering herds, replication lag, and graceful degradation.",
    ],
    practiceTip:
      "Start with single modules like Caching, Sharding, or Consensus on /interview?course=system-design, then switch to All Modules for full architecture sprints.",
    prepLevels: [
      { level: "Beginner", focus: "Understand vertical vs horizontal scaling, DNS load balancing, reverse proxies, CDNs, and basic SQL indexing." },
      { level: "Fresher / Student", focus: "Design a URL shortener or pastebin with clean read/write APIs, Base62 ID generation, and cache-aside Redis." },
      { level: "Intermediate", focus: "Reason about sharding keys, consistent hashing with virtual nodes, read replicas, async queues, and idempotency." },
      { level: "Experienced", focus: "Architect rate limiters, notification fan-out pipelines, distributed locking/fencing tokens, and Saga patterns." },
      { level: "Advanced", focus: "Evaluate multi-region active-active conflict resolution (CRDTs/LWW), Raft log replication, tail-latency mitigation, and blast-radius isolation." },
    ],
    moduleSubtopics: {
      requirements: ["Back-of-the-envelope QPS math", "Read/write ratio sizing", "SLI/SLO latency budgets"],
      caching: ["Cache-aside vs write-through", "Singleflight stampede defense", "LRU/LFU eviction & hot key sharding"],
      replication: ["Leader-follower async lag", "Dynamo quorum W + R > N", "Split-brain fencing"],
      messaging: ["Kafka partitions & consumer groups", "Outbox pattern", "Dead-letter queues"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does naive modulo hashing (hash(key) % N) break horizontal caching clusters, and how does consistent hashing fix it?",
        answer: "Naive modulo remaps almost every key whenever cluster size N changes, triggering massive cache misses against backing databases. Consistent hashing maps nodes and keys onto a ring so adding or removing a node redistributes only roughly 1/N of keys.",
        explanation: "Using multiple virtual nodes (vnodes) per physical server smooths uneven key distribution and stops one replacement node from inheriting an entire hotspot shard.",
        practicalExample: "During an auto-scaling event from 10 to 11 Redis nodes, modulo hashing causes ~90% cache misses whereas consistent hashing keeps ~91% of cached entries undisturbed.",
        codeExample: {
          language: "text",
          title: "Consistent Hashing Ring Lookup",
          code: `node_position = hash64(server_id + "#" + vnode_idx)  # virtual nodes
target_pos = binary_search_clockwise(ring, hash64(request_key))`,
        },
        followUps: ["How do you handle a single celebrity key that hashes onto one vnode?", "What happens when two adjacent nodes crash simultaneously?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Cache-Aside, Write-Through, and Write-Behind caching strategies across consistency and write latency.",
        answer: "Cache-Aside loads data lazily on miss and invalidates on write (fast writes, brief stale reads); Write-Through updates cache and DB synchronously (low read staleness, slower writes); Write-Behind buffers writes in cache and flushes asynchronously (lowest write latency, highest data-loss risk on crash).",
        explanation: "Choosing between them depends on tolerance for lost writes vs stale reads and whether your write path needs atomic ACID durability.",
        practicalExample: "Use Write-Behind for non-critical like/view counters flushed every 5 seconds, and Cache-Aside + DB transaction for user profile edits.",
        followUps: ["How does a stale read race condition occur when updating DB then deleting cache?", "How do you stop 10,000 requests hitting the DB when one hot key expires?"],
      },
      {
        difficulty: "Medium",
        question: "How would you design a distributed rate limiter across an API gateway fleet for 100k RPS?",
        answer: "Enforce limits at the edge/gateway using Redis atomic Lua scripts implementing Token Bucket or Sliding Window Counter algorithms, paired with local in-memory approximate counters synced periodically if extreme throughput requires sub-millisecond edge checks.",
        explanation: "Running naive GET + SET outside a transaction leaks quota under concurrency. A single Redis Lua script executes atomically in microseconds; fail-open vs fail-closed behavior must be explicitly chosen if Redis degrades.",
        practicalExample: "Allowing bursty traffic while enforcing a steady refill rate favors Token Bucket over Fixed Window, which suffers 2x boundary spikes.",
        followUps: ["Compare Sliding Window Log vs Sliding Window Counter memory cost.", "What should your API gateway do if Redis times out?"],
      },
      {
        difficulty: "Hard",
        question: "Explain CAP vs PACELC with a concrete database example during and outside network partitions.",
        answer: "CAP states that under a network partition (P), a distributed data store must choose Consistency (CP) or Availability (AP). PACELC extends this: Even during normal operation without partitions (E), systems still trade off Latency (L) vs Consistency (C) across synchronous replicas.",
        explanation: "Focusing only on partitions misses everyday architecture trade-offs: forcing cross-region quorum reads adds tens of milliseconds to every normal request.",
        practicalExample: "Dynamo-style AP setups offer fast local reads with eventual consistency by default, whereas Spanner/CockroachDB prioritize linearizable CP behavior and accept coordination latency.",
        followUps: ["When can an AP system still return corrupted business invariants cleanly, and when cannot it?", "How do monotonic reads help users after they write their own comment?"],
      },
      {
        difficulty: "Hard",
        question: "Why does fan-out-on-write break for celebrity accounts in a social feed architecture, and how do hybrid timelines solve it?",
        answer: "Fan-out-on-write pushes every post immediately into followers' precomputed inbox lists, which requires millions of writes when a celebrity with 50M followers posts. Hybrid systems pre-push normal users while fetching celebrity posts dynamically at read time and merging k sorted streams.",
        explanation: "Precomputing for typical users (<5k followers) gives O(1) fast feed reads without blowing up write queues for power users.",
        practicalExample: "Partitioning users by follower threshold routes 99.9% of posts through Kafka fan-out workers while tagging VIP posts for read-time merge.",
        followUps: ["How would you handle a user unfollowing or muting an account cleanly?", "How do you paginate a merged feed without duplicate items?"],
      },
      {
        difficulty: "Expert",
        question: "How does the Transactional Outbox pattern plus Change Data Capture (CDC) guarantee reliable event publishing without two-phase commit?",
        answer: "Write business state and an outbox event row inside the same local ACID database transaction, then tail the database write-ahead log (via Debezium/CDC) or poll the outbox table to publish events idempotently to Kafka.",
        explanation: "Updating Postgres and publishing directly to Kafka separately creates dual-write failure windows if either call fails mid-flight. Outbox ensures at-least-once event emission tied atomically to DB commit; downstream consumers deduplicate via event UUID.",
        practicalExample: "Order placement saves order status + OrderCreated outbox row atomically so inventory never misses a paid order even if Kafka brokers reboot.",
        followUps: ["Why must downstream consumers still be idempotent under Outbox + CDC?", "Compare polling publisher vs WAL-tailing CDC latency and DB load."],
      },
    ],
    faqs: [
      { question: "Are System Design AI interviews adapted by experience level?", answer: "Yes. Entry rounds focus on single-service bottlenecks, load balancers, and caching, while Mid/Senior rounds test sharding, Raft, Kafka, and multi-region SLAs." },
      { question: "Does PrepSpaces check capacity estimation numbers?", answer: "Yes. The 5-criteria rubric rewards concrete QPS, storage sizing, and trade-off explanations over vague 'just add a cache' answers." },
      { question: "Which curriculum modules connect to this track?", answer: "All 24 System Design Masterclass modules inside /learning/system-design and 5 core guides inside /concepts/system-design." },
      { question: "Can I practice one subtopic like Caching or Replication only?", answer: "Yes. Choose any specific module from the System Design track on /interview or launch from the module links below." },
      { question: "Can I run the interview without a webcam or mic?", answer: "Yes. Webcam is off by default and Text-Only Mode lets you type complete architectural explanations silently." },
    ],
  },

  "/ai-interview/operating-systems": {
    directAnswer:
      "Operating Systems interviews probe kernel mechanisms that directly explain real production behavior: processes vs threads, context-switch overhead, virtual memory translation via page tables and TLB, deadlock prevention via Coffman conditions, CPU scheduling, and synchronization primitives.",
    definition:
      "The Operating Systems Masterclass interview track spans 24 modules covering POSIX syscalls, virtual memory paging, concurrency locks, copy-on-write, filesystems, IPC, and Linux diagnostics.",
    whyImportant:
      "OS fundamentals underpin high-concurrency backend code, containers (cgroups/namespaces), memory profiling, and performance debugging—making them staples in campus, systems, and FAANG interviews.",
    targetAudience:
      "CS students, campus freshers, systems/C++/Rust engineers, SREs, and backend developers.",
    keyTakeaways: [
      "Distinguish user-space vs kernel-space transitions, virtual vs physical memory, and threads vs processes accurately.",
      "Memorize all four Coffman deadlock conditions so you can explain how breaking just one prevents deadlock.",
      "Connect abstract concepts to Linux tools (top, vmstat, strace, futex, epoll) whenever practical.",
    ],
    practiceTip:
      "Walk through OS answers step by step: define the hardware/kernel mechanism first, explain what happens during a fault or switch, and note the performance trade-off.",
    prepLevels: [
      { level: "Beginner", focus: "Understand process address spaces (text, data, heap, stack), kernel mode vs user mode, and basic mutex locks." },
      { level: "Fresher / Student", focus: "Explain process vs thread sharing, context switching, deadlock Coffman conditions, and FCFS/RR/MLFQ scheduling." },
      { level: "Intermediate", focus: "Trace virtual memory multi-level page tables, TLB hits/misses, copy-on-write fork(), and mutex vs semaphore." },
      { level: "Experienced", focus: "Debug thrashing, false sharing across CPU cache lines, priority inversion, lock-free CAS atomics, and epoll I/O." },
      { level: "Advanced", focus: "Reason about Linux CFS scheduling latency, huge pages, io_uring zero-copy syscalls, NUMA memory locality, and crash-consistent journaling." },
    ],
    moduleSubtopics: {
      processes: ["PCB state machine", "fork() + copy-on-write", "Zombie vs orphan processes"],
      "virtual-memory": ["MMU & TLB translation", "Page faults (minor vs major)", "Thrashing & working set"],
      concurrency: ["Critical sections", "Mutex vs counting semaphore", "Condition variable spurious wakeups"],
      "crash-consistency": ["Journaling write-ahead logging", "fsync barriers", "FSCK vs Copy-on-Write FS"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "What is the key memory and isolation difference between a process and a thread?",
        answer: "A process owns an isolated virtual address space, file descriptor table, and kernel resources, whereas threads within the same process share heap, global data, and open files while keeping private stacks and CPU registers.",
        explanation: "Because switching processes requires swapping virtual memory mappings (often flushing or tagging TLB entries), inter-process switches cost more than switching sibling threads inside one address space, while process crashes stay isolated.",
        practicalExample: "Browsers isolate tabs into separate processes so one crashed tab or speculative-execution bug cannot read banking cookies from another tab.",
        followUps: ["Why must threads still synchronize access to the shared heap?", "What is a zombie process and how do you reap it?"],
      },
      {
        difficulty: "Medium",
        question: "Trace exactly what happens on a TLB miss followed by a major page fault.",
        answer: "When the CPU queries a virtual address not in the TLB cache, the hardware/OS walks the multi-level page table. If the PTE is marked valid in RAM, the TLB reloads it; if absent (invalid/swapped), the MMU raises a page-fault interrupt so the kernel loads the page from disk, updates the PTE, and retries the instruction.",
        explanation: "A minor page fault finds the page already resident in RAM (e.g., copy-on-write or demand-zero); a major page fault stalls milliseconds on NVMe/SSD I/O.",
        practicalExample: "Under severe memory pressure, high major page fault rates (`sar -B` / `vmstat`) explain sudden p99 tail latency spikes without high CPU utilization.",
        codeExample: {
          language: "text",
          title: "Virtual-to-Physical Lookup Path",
          code: `CPU Virtual Addr -> [TLB Lookup]
  |-- Hit  --> Physical Frame + Offset (fast, ~1 cycle)
  '-- Miss --> Multi-level Page Table Walk -> PTE present?
                 |-- Yes --> Fill TLB, retry instruction
                 '-- No  --> Page Fault Trap -> Kernel disk read (major fault)`,
        },
        followUps: ["How do 2 MB / 1 GB HugePages reduce TLB misses?", "Why do 64-bit OSes use 4-level or 5-level page tables instead of one flat table?"],
      },
      {
        difficulty: "Medium",
        question: "State the four Coffman conditions for deadlock and how production lock ordering breaks one of them.",
        answer: "Deadlock requires Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait simultaneously. Enforcing a strict global lock acquisition order (e.g., always lock lower ID before higher ID) eliminates Circular Wait cleanly.",
        explanation: "Breaking Mutual Exclusion is impossible for mutable exclusive resources, and Hold-and-Wait release hurts throughput; ordering locks is practical and deterministic.",
        practicalExample: "When transferring funds between accounts A and B concurrently, acquiring locks ordered by `min(accountA, accountB)` prevents AB/BA deadlocks completely.",
        followUps: ["What is livelock vs deadlock vs starvation?", "How does priority inheritance mitigate priority inversion?"],
      },
      {
        difficulty: "Hard",
        question: "Why must a condition variable wait always sit inside a while loop instead of an if check?",
        answer: "Waiting threads can experience spurious kernel wakeups or another competing thread may consume the condition state between wakeup signaling and mutex re-acquisition; a while loop re-validates the invariant safely.",
        explanation: "Under Mesa semantics (used by POSIX pthreads, Java, and C++ std::condition_variable), `signal()` moves a waiter to the runnable queue rather than transferring the lock immediately.",
        practicalExample: "In a bounded producer-consumer queue with two consumers, one thread can drain the single pushed item right after another consumer wakes up, leaving the queue empty.",
        codeExample: {
          language: "c",
          title: "Correct Condition Variable Wait Pattern",
          code: `pthread_mutex_lock(&lock);
while (queue_count == 0) {
    pthread_cond_wait(&not_empty, &lock);
}
item = pop_queue();
pthread_mutex_unlock(&lock);`,
        },
        followUps: ["Explain the difference between a mutex with ownership and a binary semaphore.", "What is a futex in Linux?"],
      },
      {
        difficulty: "Hard",
        question: "How does copy-on-write make fork() fast for large parent processes?",
        answer: "`fork()` initially clones only the page table entries rather than copying megabytes of RAM, marking shared writable pages read-only in both parent and child. Only when either process attempts a write does a minor page fault copy that specific 4 KB page.",
        explanation: "Since `fork()` is commonly followed immediately by `execve()` which replaces the address space, eager RAM duplication would waste huge CPU and memory bandwidth.",
        practicalExample: "Redis BGSAVE forks a background child to snapshot memory cleanly, triggering extra RAM allocation proportional only to keys mutated during the snapshot window.",
        followUps: ["Why can Redis BGSAVE still OOM a machine at 60% RAM utilization under heavy write load?", "How does `vfork()` differ historically?"],
      },
      {
        difficulty: "Expert",
        question: "Explain false sharing in multi-core shared memory programs and how you detect and fix it.",
        answer: "False sharing occurs when distinct threads modify independent variables that happen to sit on the same 64-byte CPU L1/L2 cache line, causing hardware cache-coherency invalidations (MESI/MOESI) that serialize cores without logical lock contention.",
        explanation: "Even though each thread mutates its own struct field, cache coherence operates per 64-byte cache line rather than per byte.",
        practicalExample: "An array of `atomic_long worker_counters[8]` updated tightly inside 8 threads drops throughput dramatically until padded to 64-byte alignment (`alignas(64)`).",
        followUps: ["How does `perf c2c` help uncover cache-line ping-ponging?", "What trade-off does cache-line padding introduce for L1/L2 capacity?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Linux internals and concurrency locks?", answer: "Yes. Modules span processes, threads, scheduling, virtual memory, synchronization, filesystems, IPC, and kernel diagnostics." },
      { question: "Is Operating Systems important for fresher placements?", answer: "Yes. Campus & off-campus interviews regularly ask processes vs threads, deadlocks, paging, and semaphore scenarios." },
      { question: "Are there linked concept study pages?", answer: "Yes. Review concise visual guides under /concepts/os before or right after practicing your mock interview." },
      { question: "How long does an OS mock interview take?", answer: "A standard 3-question sprint takes around 3 minutes, and you can extend to 5 or 7 questions with Keep going." },
      { question: "Do I need a webcam or mic?", answer: "No. Webcam is optional off by default, and Text-Only Mode lets you type answers directly." },
    ],
  },

  "/ai-interview/computer-networks": {
    directAnswer:
      "Computer Networks interviews examine end-to-end packet flow and reliability mechanisms: what happens when typing a URL in a browser, TCP 3-way handshake and congestion control, UDP vs TCP vs QUIC/HTTP-3, recursive DNS and DNSSEC, TLS 1.3 handshake cryptography, and CIDR subnetting.",
    definition:
      "The Computer Networks Masterclass track spans 24 modules covering OSI vs TCP/IP layers, IPv4/IPv6 addressing, BGP routing, NAT, TLS 1.3, DNS, firewalls, and packet diagnostics.",
    whyImportant:
      "Debugging microservices timeouts, TLS handshake failures, DNS caching bugs, or high tail latency requires understanding the network stack below HTTP application frameworks.",
    targetAudience:
      "Backend Engineers, Cloud/DevOps/SRE engineers, Network/Security engineers, and CS students preparing for core infrastructure rounds.",
    keyTakeaways: [
      "Rehearse 'What happens when you visit a URL' cleanly across DNS, TCP/QUIC, TLS 1.3, HTTP, and server processing.",
      "Understand TCP congestion control (AIMD, Slow Start, cwnd vs rwnd) and head-of-line blocking vs QUIC streams.",
      "Be fluent computing CIDR subnet ranges, default gateways, and troubleshooting with dig, ss, traceroute, and tcpdump.",
    ],
    practiceTip:
      "Use exact RFC/protocol terms (SYN-ACK, TIME_WAIT, RTT, ALPN, BDP) cleanly—PrepSpaces evaluates technical accuracy directly on those mechanisms.",
    prepLevels: [
      { level: "Beginner", focus: "Learn OSI vs TCP/IP layers, MAC vs IP addresses, ARP, and HTTP request/response anatomy." },
      { level: "Fresher / Student", focus: "Master TCP vs UDP, 3-way handshake & TIME_WAIT, recursive DNS lookup, and basic IPv4 CIDR subnetting." },
      { level: "Intermediate", focus: "Explain TLS 1.3 1-RTT key exchange (ECDHE), NAT traversal, HTTP/2 multiplexing, and load balancer L4 vs L7." },
      { level: "Experienced", focus: "Diagnose TCP BBR vs CUBIC congestion, HTTP/2 TCP head-of-line blocking vs QUIC, anycast DNS, and MTU fragmentation." },
      { level: "Advanced", focus: "Design BGP peering/anycast routing, zero-packet-drop draining, eBPF XDP packet filtering, and mTLS service meshes." },
    ],
    moduleSubtopics: {
      ipv4: ["CIDR prefix math", "Private RFC 1918 vs public NAT", "ARP resolution"],
      tcp: ["SYN/SYN-ACK/ACK handshake", "Flow control vs congestion control", "TIME_WAIT 2*MSL rationale"],
      dns: ["Root -> TLD -> Authoritative lookup", "TTL caching & negative caching", "DNSSEC chain of trust"],
      applayer: ["TLS 1.3 1-RTT & 0-RTT replay caveats", "HTTP/2 stream vs HTTP/3 QUIC", "CORS preflight"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does TCP need a 3-way handshake (SYN, SYN-ACK, ACK) instead of 2 messages?",
        answer: "A 3-way handshake verifies two-way reachability and synchronizes initial sequence numbers (ISNs) in both directions so neither side confuses stale delayed duplicates from earlier connections as valid new packets.",
        explanation: "The client confirms the server received its ISN (via SYN-ACK), and the server confirms the client received the server's ISN (via the final ACK) before transmitting payload data.",
        practicalExample: "If an old duplicate SYN arrives at a server after rebooting, the server sends SYN-ACK with a fresh ISN; without receiving a valid third ACK from the client, the server drops the stale half-open attempt via RST.",
        followUps: ["What is SYN flooding and how do SYN cookies defend against it?", "Why does closing a TCP socket keep one endpoint in TIME_WAIT?"],
      },
      {
        difficulty: "Medium",
        question: "Compare TCP flow control and TCP congestion control cleanly.",
        answer: "Flow control prevents a fast sender from overflowing the receiver's OS socket buffer using the advertised receive window (`rwnd`), whereas congestion control stops senders from saturating intermediate routers using congestion window (`cwnd`) signals like packet loss, ECN, or RTT inflation.",
        explanation: "Effective in-flight bytes equal `min(cwnd, rwnd)`. Even if a beefy server advertises a 4 MB receive buffer, congestion control caps sending speed when a narrow WAN link drops packets.",
        practicalExample: "A client slow to read `recv()` fills its kernel buffer, shrinking `rwnd` to 0 and forcing Zero Window probes even on a 10 Gbps local LAN.",
        followUps: ["How do Slow Start and Congestion Avoidance evolve cwnd?", "How does TCP BBR differ from loss-based CUBIC?"],
      },
      {
        difficulty: "Medium",
        question: "Why does HTTP/2 suffer head-of-line blocking over TCP, and how does HTTP/3 (QUIC) eliminate it?",
        answer: "HTTP/2 multiplexes independent streams inside a single TCP byte stream; if one TCP packet is lost, the kernel stalls delivery of all multiplexed streams waiting for that missing sequence number. HTTP/3 runs over QUIC on UDP so packet loss only blocks the affected stream.",
        explanation: "QUIC embeds TLS 1.3 handshakes and per-stream sequencing in user space over UDP, allowing independent stream recovery and faster connection migration when phones switch Wi-Fi to 5G.",
        practicalExample: "Over a lossy 2% mobile LTE connection, losing a single CSS packet under HTTP/2 stalls concurrent JSON and image chunks until TCP retransmits it.",
        followUps: ["What security precaution is needed with TLS 1.3 / QUIC 0-RTT early data?", "Why might corporate UDP throttling still force fallback to HTTP/2?"],
      },
      {
        difficulty: "Hard",
        question: "Explain the security and latency improvements TLS 1.3 made over TLS 1.2.",
        answer: "TLS 1.3 cuts handshake latency from 2 RTT to 1 RTT by bundling ephemeral ECDHE key shares directly into ClientHello, mandates Forward Secrecy by dropping static RSA key exchange, encrypts server certificates earlier, and removes weak ciphers like RC4, SHA-1, and CBC.",
        explanation: "Dropping static RSA ensures leaking a server's long-term private key later cannot decrypt previously captured network traffic (Forward Secrecy).",
        practicalExample: "Reducing TLS handshake round-trips saves 80–150 ms per cold connection for distant mobile users before the first HTTP GET even leaves.",
        followUps: ["Why can 0-RTT early data only be enabled for strictly idempotent requests?", "What role does ALPN play during TLS ClientHello?"],
      },
      {
        difficulty: "Hard",
        question: "Given CIDR block 10.24.16.0/20, how many usable IP addresses exist and what is the broadcast address?",
        answer: "A `/20` mask leaves `32 - 20 = 12` host bits, yielding `2^12 = 4,096` total addresses from `10.24.16.0` through `10.24.31.255`. Reserving network (`10.24.16.0`) and broadcast (`10.24.31.255`) leaves 4,094 standard host IPs (cloud VPCs additionally reserve 3 extra).",
        explanation: "The third octet spans `16` (`00010000`) up to `31` (`00011111`), a block of 16 `/24` subnets (`16 x 256 = 4,096`).",
        practicalExample: "Splitting `/20` cleanly into four `/22` AZ subnets avoids IP exhaustion during Kubernetes pod VPC-CNI IP allocation.",
        codeExample: {
          language: "text",
          title: "CIDR 10.24.16.0/20 Subnet Breakdown",
          code: `Network ID:   10.24.16.0
First Usable: 10.24.16.1
Last Usable:  10.24.31.254
Broadcast:    10.24.31.255
Total / Usable: 4096 / 4094 (AWS VPC reserves 5 => 4091 usable)`,
        },
        followUps: ["How does Longest Prefix Match pick routes in a kernel routing table?", "When would a subnet run out of IPs on Kubernetes EKS despite free memory?"],
      },
      {
        difficulty: "Expert",
        question: "Why does TIME_WAIT accumulate on a high-throughput reverse proxy making short outbound upstream connections, and how do you mitigate it safely?",
        answer: "Active closers hold sockets in `TIME_WAIT` for `2*MSL` (~60s) to drain stray delayed packets and ensure clean FIN-ACK delivery; high ephemeral port churn exhausts the local `(src_ip, src_port, dst_ip, dst_port)` 4-tuple space. Fix with HTTP keep-alive connection pooling upstream rather than turning on unsafe `tcp_tw_recycle`.",
        explanation: "In Linux, `tcp_tw_recycle` broke NATed clients and was removed in Linux 4.12; pooling persistent connections eliminates thousands of TCP teardown cycles per second.",
        practicalExample: "Switching NGINX `proxy_http_version 1.1` + `proxy_set_header Connection \"\"` with `keepalive 128` instantly clears ephemeral port exhaustion.",
        followUps: ["What happens when `somaxconn` or `tcp_max_syn_backlog` overflows during a spike?", "Why does a NAT router need source-port translation?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces test subnetting and protocol internals?", answer: "Yes. Modules cover OSI/TCP-IP, CIDR subnetting, BGP/routing, TCP congestion, QUIC, TLS 1.3, DNS, and packet analysis." },
      { question: "Are Computer Networks questions asked in general SDE interviews?", answer: "Yes—'What happens when you type a URL in the browser' and TLS/TCP vs UDP trade-offs appear across startups and global tech firms." },
      { question: "Where can I revise Concepts before taking the mock?", answer: "Visit /concepts/networks for deep visual guides on TCP vs UDP, DNSSEC, TLS 1.3, and CIDR subnetting." },
      { question: "Can I practice in Entry, Mid, or Senior mode?", answer: "Yes, select Entry for fresher placement basics or Mid/Senior for L4/L7 proxies, BGP, and tail-latency diagnostics." },
      { question: "Is Question 1 free before signing up?", answer: "Yes. Answer Question 1 immediately in Voice or Text-Only mode without creating an account." },
    ],
  },

  "/ai-interview/cybersecurity": {
    directAnswer:
      "Cybersecurity interviews assess how you think like an attacker and engineer layered defenses: OWASP Top 10 root causes (SQLi, XSS, SSRF, IDOR), OAuth 2.0 PKCE and JWT signature hygiene, STRIDE threat modeling, PKI/TLS encryption, IAM least privilege, and incident response containment.",
    definition:
      "The Cybersecurity Masterclass track covers 24 modules bridging application security, threat modeling, OS/network hardening, cloud IAM, SIEM monitoring, and penetration test reporting.",
    whyImportant:
      "Security awareness separates production-ready engineers from reckless feature builders; AppSec, SOC, and Cloud Security roles specifically evaluate concrete mitigation mechanics over generic 'encrypt everything' clichés.",
    targetAudience:
      "Application Security Engineers, Security Analysts (SOC), Cloud/DevSecOps engineers, and Software Engineers hardening APIs.",
    keyTakeaways: [
      "Always pair vulnerabilities with architectural root fixes: parameterized prepared queries for SQLi, context-aware encoding + CSP for XSS.",
      "Distinguish authentication vs authorization clearly (BOLA/IDOR happens AFTER authentication passes!).",
      "Ground defenses in verifiable standards such as OWASP ASVS, NIST SP 800, and OAuth 2.1 security best current practice.",
    ],
    practiceTip:
      "When asked about any vulnerability, structure your answer as: Root Cause -> Exploit Impact -> Structural Defense -> Detection/Monitoring.",
    prepLevels: [
      { level: "Beginner", focus: "Learn CIA triad, symmetric vs asymmetric encryption vs hashing, HTTPS certificates, and password salting (Argon2/bcrypt)." },
      { level: "Fresher / Student", focus: "Explain SQL injection, stored/reflected XSS, CSRF vs SameSite cookies, and basic Linux file permissions." },
      { level: "Intermediate", focus: "Audit JWT `alg=none`/key confusion, OAuth 2.0 Authorization Code + PKCE, SSRF metadata protections, and IDOR checks." },
      { level: "Experienced", focus: "Conduct STRIDE threat models across microservices, harden Kubernetes RBAC, secret rotation, and SIEM alert triage." },
      { level: "Advanced", focus: "Design Zero Trust workload identity (SPIFFE/mTLS), envelope KMS cryptography, supply-chain SLSA/SBOM attestation, and purple-team containment." },
    ],
    moduleSubtopics: {
      "owasp-top-10": ["BOLA / IDOR object authorization", "SQLi / SSTI injection boundaries", "SSRF IMDSv2 blocks"],
      iam: ["Principle of least privilege", "OAuth 2.0 PKCE vs Implicit", "OIDC ID token vs Access token"],
      cryptography: ["AEAD AES-GCM & nonce reuse risks", "Argon2id password hashing", "PKI CRL / OCSP stapling"],
      "soc-siem": ["Alert triage & false positives", "Indicators of Compromise (IoCs)", "Containment vs eradication"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does password hashing require per-user random salts and slow work-factor algorithms like Argon2id instead of plain SHA-256?",
        answer: "Fast hashes like SHA-256 allow GPUs to test billions of guesses per second, and unsalted hashes expose identical passwords to precomputed rainbow tables. Argon2id adds per-user random salts plus tunable memory and CPU cost to thwart offline brute-force cracking.",
        explanation: "Salts prevent batch precomputation attacks across leaked credential tables, while memory-hardness resists ASIC and GPU parallelization.",
        practicalExample: "If an attacker dumps a leaked database with `SHA-256(password)`, weak 8-character passwords fall in minutes; Argon2id slows each candidate dramatically.",
        followUps: ["What is the difference between a salt and a pepper stored outside the database?", "Why is HMAC-SHA256 used for API signatures even though SHA-256 shouldn't hash passwords?"],
      },
      {
        difficulty: "Medium",
        question: "Contrast CSRF and SSRF across attacker capabilities and architectural defenses.",
        answer: "CSRF tricks an authenticated user's browser into sending unintended state-changing requests along with session cookies, mitigated via anti-CSRF tokens and `SameSite=Lax/Strict`. SSRF tricks a trusted backend server into calling internal URLs like cloud metadata endpoints (`169.254.169.254`), mitigated via URL allowlists, egress firewalls, and IMDSv2.",
        explanation: "CSRF exploits ambient client credentials (`Cookie`), whereas SSRF exploits server-side network trust inside private VPCs.",
        practicalExample: "An invoice PDF importer that fetches user-provided webhook URLs without IP validation can dump AWS IAM instance credentials via SSRF unless outbound private-IP ranges are blocked at socket connection time (preventing DNS rebinding).",
        codeExample: {
          language: "text",
          title: "SSRF Defense Layers",
          code: `1. Allowlist exact hostnames/schemes (https only)
2. Resolve DNS once -> verify IP is public (not 127.0.0.0/8, 169.254/16, 10/8)
3. Connect directly to verified IP (blocks DNS rebinding) & disable redirects
4. Enforce AWS IMDSv2 session tokens + hop limit = 1`,
        },
        followUps: ["Why can DNS rebinding defeat a naive URL validator before `fetch()`?", "When do stateless `Authorization: Bearer` headers still remain vulnerable if stored in `localStorage`?"],
      },
      {
        difficulty: "Medium",
        question: "Why does using `Authorization Code + PKCE` make OAuth 2.0 safe for SPAs and mobile apps?",
        answer: "PKCE binds the initial authorization request to the token exchange using a one-time secret `code_verifier` and its SHA-256 `code_challenge`. Even if an attacker intercepts the authorization code via redirect hijacking, they cannot exchange it without the verifier held only in the originating client.",
        explanation: "OAuth 2.0's legacy Implicit Flow exposed access tokens directly in browser URL fragments (`#access_token=...`), leaking via browser history, referrer headers, and extensions.",
        practicalExample: "On mobile OSes where another malicious app registers the same custom URI scheme, PKCE prevents stolen authorization codes from producing tokens.",
        followUps: ["Why should refresh tokens be rotated with reuse detection?", "How does an OIDC ID Token differ from an OAuth Access Token?"],
      },
      {
        difficulty: "Hard",
        question: "Explain Broken Object Level Authorization (BOLA/IDOR) and why input sanitization alone never prevents it.",
        answer: "BOLA occurs when an authenticated user modifies an object identifier (e.g., `/api/orders/1042` -> `/api/orders/1043`) and the backend loads that record without checking tenant or user ownership. No SQL sanitizer or WAF catches a valid integer belonging to another customer.",
        explanation: "Authentication proves WHO made the request; Object-Level Authorization must enforce WHETHER that identity owns or holds permission on THAT specific resource inside every query or service layer.",
        practicalExample: "Scopes all repository SQL queries with `WHERE id = ? AND tenant_id = ?` derived strictly from verified server auth context rather than trusting client-supplied tenant IDs.",
        followUps: ["Does switching sequential IDs to UUIDv4 solve IDOR on its own?", "How do you write automated regression tests for BOLA across roles?"],
      },
      {
        difficulty: "Hard",
        question: "Walk through a STRIDE threat model for a file-upload service before writing code.",
        answer: "STRIDE checks Spoofing (forged JWT/uploader), Tampering (malicious file replacement or path traversal `../` filenames), Repudiation (missing immutable upload audit logs), Information Disclosure (bucket ACL leak / EXIF PII), Denial of Service (zip bombs / unlimited multi-part uploads), and Elevation of Privilege (SVG/HTML stored XSS rendered inline on same origin).",
        explanation: "Modeling threats structurally catches design flaws early—for instance serving uploaded SVGs from an isolated sandboxed domain (`Content-Disposition: attachment`) rather than your authenticated origin.",
        practicalExample: "Uploading `avatar.svg` containing an inline `<script>` executes under the app origin unless isolated to a cookieless CDN origin or stripped safely.",
        followUps: ["Why is MIME `Content-Type` header inspection insufficient to validate uploads?", "How does Content-Security-Policy limit impact if XSS slips through?"],
      },
      {
        difficulty: "Expert",
        question: "Why must a nonce never be reused with the same key in AES-GCM encryption, and how does envelope KMS encryption minimize blast radius?",
        answer: "In AES-GCM (CTR mode + GHASH), reusing a 96-bit nonce/IV with the same key leaks the XOR of two plaintexts and reveals the authentication key, letting an attacker forge arbitrary valid ciphertexts. Envelope encryption isolates per-record Data Encryption Keys (DEKs) wrapped by a rotated KMS Key Encryption Key (KEK).",
        explanation: "A single key encrypting billions of records eventually collides under random 96-bit nonces (birthday bound at ~2^32 messages); rotating DEKs or using AES-GCM-SIV/XChaCha20-Poly1305 avoids catastrophic reuse.",
        practicalExample: "Wrapping one fresh DEK per tenant object lets key rotation re-wrap lightweight DEK headers without re-encrypting terabytes of S3 objects.",
        followUps: ["Compare AES-GCM vs AES-CBC regarding padding oracle vulnerabilities.", "How does HSM/KMS policy separation protect against DB read-only SQL dumps?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover OWASP Top 10 and Threat Modeling?", answer: "Yes. All 24 Cybersecurity modules span OWASP Top 10, STRIDE, IAM/OAuth2, PKI cryptography, OS/cloud security, and SOC/SIEM workflows." },
      { question: "Are defenses aligned with real industry standards?", answer: "Yes. Model explanations reference OWASP ASVS, NIST SP 800 guidelines, and modern OAuth 2.1/TLS 1.3 practices." },
      { question: "Can I study Cybersecurity concepts before doing the mock?", answer: "Yes, read dedicated security lessons at /concepts/cybersecurity and launch module-specific mocks from this page." },
      { question: "Is Question 1 available without signing in?", answer: "Yes. Test Question 1 right away in Voice or Text-Only Mode before creating a free account." },
      { question: "Does PrepSpaces record audio or webcam feeds?", answer: "No. Audio is processed transiently for transcription only, and webcam preview is optional and off by default." },
    ],
  },

  "/ai-interview/devops": {
    directAnswer:
      "DevOps & SRE interviews evaluate whether you can run reliable production systems cleanly—covering Linux internals, Git workflows, Docker image isolation, Kubernetes scheduling and rollouts, Terraform IaC state safety, CI/CD release automation, and SLO error budgets.",
    definition:
      "The DevOps & SRE track combines 12 integrated modules across Linux, Git, Docker, Kubernetes, Infrastructure as Code, CI/CD pipelines, Blue-Green/Canary rollouts, and SRE reliability.",
    whyImportant:
      "Companies hire DevOps/SRE engineers for judgment during broken deployments and alerts—not just remembering YAML syntax. Explaining rollback criteria, blast radius, and telemetry beats rote command lists.",
    targetAudience:
      "DevOps Engineers, Site Reliability Engineers (SREs), Platform Engineers, and Cloud/Backend developers owning production releases.",
    keyTakeaways: [
      "Frame production reliability using SLIs (latency/availability), SLOs (target threshold), and Error Budgets (safe change velocity).",
      "Always pair deployment strategies (Canary vs Blue-Green) with automated health checks and database migration backwards compatibility.",
      "Know Linux container primitives (namespaces + cgroups) underneath Docker and Kubernetes abstractions.",
    ],
    practiceTip:
      "Narrate incident triage answers chronologically: Signal -> Blast Radius Mitigation (rollback/drain) -> Root Cause Verification -> Blameless Prevention.",
    prepLevels: [
      { level: "Beginner", focus: "Learn Linux permissions, SSH/systemd, Git branching, basic Dockerfiles, and CI pipeline triggers." },
      { level: "Fresher / Student", focus: "Explain containers vs VMs, basic Kubernetes Pods/Deployments/Services, and CI build-test-deploy loops." },
      { level: "Intermediate", focus: "Compare Rolling vs Blue-Green vs Canary rollouts, multi-stage Docker builds, Terraform remote state locking, and probes." },
      { level: "Experienced", focus: "Design SLI/SLO multi-window burn-rate alerts, GitOps reconciliation (ArgoCD), zero-downtime DB schema changes, and secret management." },
      { level: "Advanced", focus: "Lead multi-region chaos experiments, FinOps/capacity autoscaling tuning, supply-chain OIDC keyless CI auth, and platform golden paths." },
    ],
    moduleSubtopics: {
      linux: ["cgroups v2 CPU/RAM limits", "systemd units & journald", "strace/lsof/ss diagnostics"],
      k8s: ["Control plane vs kubelet", "Readiness vs Liveness vs Startup probes", "PDB & HPA scaling"],
      cicd: ["OIDC cloud auth (no static keys)", "Artifact provenance", "Fast automated rollback"],
      sre: ["SLI vs SLO vs SLA", "Multi-burn-rate alerting", "Blameless postmortems"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "How do containers differ fundamentally from virtual machines in resource isolation and boot speed?",
        answer: "Virtual machines virtualize hardware via a hypervisor and boot a full guest OS kernel per instance (seconds, higher RAM overhead), whereas containers share the host Linux kernel while isolating processes using kernel namespaces (PID, net, mnt, user) and cgroups resource quotas (milliseconds startup).",
        explanation: "Because containers share one kernel, kernel exploits carry higher multi-tenant isolation risk than VM hypervisor boundaries—leading to microVMs like Firecracker in multi-tenant serverless platforms.",
        practicalExample: "Running 15 microservices on a node avoids 15 duplicate kernel page caches, freeing RAM for application workloads.",
        followUps: ["Which Linux namespace isolates networking and IP tables?", "What happens when a container exceeds its cgroup memory limit?"],
      },
      {
        difficulty: "Medium",
        question: "When should a Kubernetes pod probe be configured as a Readiness probe versus a Liveness probe?",
        answer: "A Readiness probe controls whether kube-proxy/Endpoints send live traffic to the pod (temporarily pulling overloaded pods from load balancers), whereas a Liveness probe instructs the kubelet to kill and restart the container if its process deadlocks irreparably.",
        explanation: "Never point a Liveness probe at downstream dependencies like Postgres—if the DB blips for 10 seconds, Liveness kills every healthy app pod simultaneously, creating a cascading restart storm.",
        practicalExample: "Check an internal deadlock heartbeat at `/health/live` for Liveness, and verify DB pool readiness + cache warmup on `/health/ready`.",
        followUps: ["How does a Startup probe help slow-starting legacy JVMs?", "What does a PodDisruptionBudget (PDB) protect during node drains?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Blue-Green and Canary deployments when database schema changes are involved.",
        answer: "Blue-Green switches 100% of traffic between two full parallel environments for instant rollback (double compute cost briefly), while Canary shifts 1–5% of traffic progressively to limit blast radius. Both require expand-and-contract backwards-compatible DB migrations so old and new code versions read/write safely together.",
        explanation: "Renaming or dropping a column directly during a rollout breaks the previous version still serving traffic or breaks rollback completely.",
        practicalExample: "Add nullable column v2 -> deploy code dual-writing v1 & v2 -> backfill -> deploy code reading v2 -> drop v1 in a later isolated deploy.",
        followUps: ["How does Argo Rollouts automate canary metric promotion?", "What metrics determine an automated canary abort?"],
      },
      {
        difficulty: "Hard",
        question: "Explain SLI, SLO, SLA, and how an Error Budget resolves release conflicts between product and SRE teams.",
        answer: "An SLI is the measured metric (e.g., % HTTP requests < 250ms), an SLO is the internal target (e.g., 99.9% over 28 days), and an SLA is the external customer contract with penalties. Error Budget (`1 - SLO`, e.g., 43 minutes/month at 99.9%) sets a quantitative reliability allowance gating feature releases vs stability work.",
        explanation: "Targeting 100% uptime is counterproductive and freezes shipping. If the error budget has surplus remaining, teams ship fast; if burned by outages, teams halt risky releases and invest in reliability.",
        practicalExample: "After a 30-minute checkout outage burns 70% of the monthly budget, the team shifts sprint capacity to circuit breakers and load tests before resuming releases.",
        followUps: ["Why should internal SLOs always be stricter than external contractual SLAs?", "Why does multi-window burn-rate alerting beat static threshold alerts?"],
      },
      {
        difficulty: "Hard",
        question: "Why does Terraform require remote state locking, and how do you recover cleanly from resource drift?",
        answer: "Remote state locking (e.g., S3 + DynamoDB or native S3 lockfiles) prevents two concurrent engineers or CI pipelines from corrupting state or duplicating cloud resources simultaneously. Recover from out-of-band console edits by running `terraform plan -refresh-only` to inspect drift cleanly, updating HCL or importing changes intentionally.",
        explanation: "Never store `terraform.tfstate` in Git—state files often hold plaintext secrets/connection strings alongside concurrency hazards.",
        practicalExample: "If an engineer opens an emergency SG port during a P1 incident, `terraform plan -refresh-only` surfaces the exact diff so it can be codified or reverted purposefully.",
        followUps: ["How do you avoid blast-radius lockouts in a monolithic single state file?", "Why migrate long-lived AWS IAM access keys to GitHub Actions OIDC?"],
      },
      {
        difficulty: "Expert",
        question: "Walk through graceful pod termination in Kubernetes under live HTTP traffic so zero requests receive 502 errors.",
        answer: "On deletion, Kubernetes triggers EndpointSlice removal and `SIGTERM` concurrently across nodes. Because kube-proxy/Ingress propagation takes time asynchronously, a pod exiting immediately drops in-flight packets. Add a short `preStop` sleep (e.g., 5–10s) while failing readiness, drain existing keep-alive requests, and wait cleanly inside `terminationGracePeriodSeconds`.",
        explanation: "Asynchronous control plane propagation means Endpoints updates lag container signal delivery by milliseconds to seconds under cluster load.",
        practicalExample: "Tuning `preStop: sleep 5` plus Node/Go HTTP `server.shutdown()` eliminates rolling-deploy 502 spikes completely.",
        followUps: ["What happens if `terminationGracePeriodSeconds` expires before requests finish?", "Why can long-lived gRPC HTTP/2 streams bypass simple L4 load balancer endpoint updates?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces DevOps track cover both Kubernetes and Terraform?", answer: "Yes, plus we also have standalone deep-dive tracks under /ai-interview/specializations/kubernetes, /docker, /terraform, and /ci-cd." },
      { question: "Are SRE concepts like SLOs and Error Budgets included?", answer: "Yes. Modules cover SLIs, SLOs, error budgets, observability, incident response, and deployment safety." },
      { question: "Can I practice specific DevOps modules directly?", answer: "Yes. Click any module in the track outline below to open a targeted interview on Linux, Git, Docker, Kubernetes, or SRE." },
      { question: "How does PrepSpaces grade DevOps incident answers?", answer: "Answers are scored 0–4 (0–100) across Relevance, Technical Accuracy, Depth, Clarity, and Communication with missed-point feedback." },
      { question: "Do I need an account to test Question 1?", answer: "No. Start Question 1 free right away in browser voice or text mode." },
    ],
  },

  "/ai-interview/cloud": {
    directAnswer:
      "Cloud Computing interviews evaluate practical architectural decision-making across AWS, Azure, and GCP—covering VPC subnet isolation, NAT vs gateways, IAM least privilege, compute trade-offs (EC2 vs containers vs serverless cold starts), S3/EBS/EFS storage durability, and multi-region RTO/RPO.",
    definition:
      "The Cloud Computing & Systems track covers 13 modules spanning networking, compute, storage, managed databases, multi-cloud trade-offs, security, and FinOps cost economics.",
    whyImportant:
      "Knowing cloud service names without understanding VPC routing, IAM cross-account roles, egress billing, or RTO/RPO recovery tiers quickly fails senior cloud and Solutions Architect interviews.",
    targetAudience:
      "Cloud Engineers, Solutions Architects, DevOps/Platform Engineers, and Backend Developers deploying multi-AZ/multi-region workloads.",
    keyTakeaways: [
      "Always pair private subnet design cleanly with public NAT gateways or VPC endpoints so databases never expose public IPs.",
      "Frame Disaster Recovery targets quantitatively using RTO (downtime tolerance) and RPO (acceptable data loss window).",
      "Watch cross-AZ and internet egress costs alongside compute—FinOps awareness signals real production experience.",
    ],
    practiceTip:
      "Compare two cloud approaches explicitly (e.g., Serverless Lambda vs ECS/EKS containers) across cold starts, steady-state cost, and execution timeouts.",
    prepLevels: [
      { level: "Beginner", focus: "Learn shared responsibility model, Regions vs Availability Zones, IaaS vs PaaS vs SaaS, and object vs block storage." },
      { level: "Fresher / Student", focus: "Understand VPC public vs private subnets, security groups vs NACLs, S3 static hosting, and IAM users vs roles." },
      { level: "Intermediate", focus: "Design multi-AZ highly available web stacks, Auto Scaling policies, RDS Multi-AZ failover, and KMS envelope encryption." },
      { level: "Experienced", focus: "Evaluate serverless cold starts & concurrency throttling, VPC peering vs Transit Gateway, and multi-region RPO/RTO patterns." },
      { level: "Advanced", focus: "Architect landing zones, cross-cloud governance, FinOps Spot/Savings Plans optimization, and active-active multi-region routing." },
    ],
    moduleSubtopics: {
      networking: ["Public vs private subnets", "NAT Gateway vs VPC Endpoints", "Security Groups (stateful) vs NACLs"],
      storage: ["S3 object vs EBS block vs EFS POSIX", "11 9s durability vs availability", "Lifecycle tiering & FinOps"],
      security: ["IAM Roles & STS temporary credentials", "SCP guardrails", "KMS customer-managed keys"],
      economics: ["Spot/Preemptible interruptions", "Cross-AZ & NAT data-transfer charges", "Compute rightsizing"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "When should a cloud architecture pick Object Storage (S3/GCS), Block Storage (EBS), or Shared File Storage (EFS)?",
        answer: "Use Object Storage (S3) for immutable blobs, logs, and lakehouse data accessed over HTTP with virtually unlimited durability; Block Storage (EBS) for low-latency single-VM OS disks and database storage volumes; and Shared File Storage (EFS/Azure Files) when multiple Linux instances need concurrent mounted POSIX access.",
        explanation: "Object stores lack POSIX random-byte append semantics, while EBS cannot ordinarily mount read-write across dozens of general compute hosts concurrently like EFS.",
        practicalExample: "Store user profile images in S3 behind CloudFront, run PostgreSQL WAL volumes on provisioned-IOPS gp3/io2 EBS, and keep shared legacy CMS plugins on EFS if clustering.",
        followUps: ["Why can S3 achieve 99.999999999% (11 nines) durability despite 99.99% availability?", "What hidden cost spikes when moving terabytes through NAT Gateway to S3?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Security Groups and Network ACLs (NACLs) in cloud VPC design.",
        answer: "Security Groups act as stateful instance/ENI-level firewalls that only allow explicit rules and automatically permit return traffic, whereas NACLs act as stateless subnet-level filters supporting explicit Deny rules and requiring both inbound and outbound rules for return ephemeral ports.",
        explanation: "Because Security Groups are stateful and allow referencing another Security Group ID (e.g., DB accepts port 5432 ONLY from App-SG), they handle auto-scaled fleet rules dynamically without managing IP lists.",
        practicalExample: "Use Security Groups for tier-to-tier isolation and reserve NACLs as a coarse emergency subnet block (e.g., temporarily blocking an abusive CIDR).",
        followUps: ["How does a Gateway VPC Endpoint eliminate NAT Gateway data processing fees for S3/DynamoDB?", "Explain asymmetric routing hazard in multi-AZ NACLs."],
      },
      {
        difficulty: "Medium",
        question: "Why should workloads use IAM Roles (temporary STS credentials) instead of embedded long-lived IAM User access keys?",
        answer: "IAM Roles issue short-lived temporary tokens via STS rotated automatically by instance metadata (IMDSv2) or OIDC workload identity (IRSA), whereas static access keys stored in `.env` files or Git histories leak permanently until manually revoked.",
        explanation: "Temporary tokens minimize blast radius on leak, support fine-grained session tags, and eliminate manual key rotation downtime.",
        practicalExample: "Connecting GitHub Actions directly to AWS via OIDC role assumption removes static secrets from repository CI settings permanently.",
        followUps: ["What extra protection does IAM Permission Boundaries or AWS Organizations SCP provide?", "What happens when an IAM Policy has both an explicit Allow and an explicit Deny?"],
      },
      {
        difficulty: "Hard",
        question: "Contrast Disaster Recovery patterns (Backup & Restore, Pilot Light, Warm Standby, Multi-Site Active-Active) across RTO, RPO, and cost.",
        answer: "Backup & Restore minimizes cost with hours-long RTO/RPO; Pilot Light keeps core DB replication live with stateless compute scaled down; Warm Standby runs a scaled-down full stack ready to scale on failover (minutes RTO); Multi-Site Active-Active serves live traffic across regions for near-zero RTO/RPO at maximum complexity and cost.",
        explanation: "Aligning DR tier directly to business SLA prevents overspending on active-active synchronization for back-office batch systems that can tolerate a 2-hour restore.",
        practicalExample: "Running a payment checkout switch on Pilot Light or Warm Standby while keeping internal analytics dashboards on daily snapshots balances reliability against budget.",
        followUps: ["Why can multi-region active-active databases still corrupt data under network partition if write conflicts aren't deterministic?", "How do you prove an RTO/RPO target works before an outage happens?"],
      },
      {
        difficulty: "Hard",
        question: "When do serverless functions (AWS Lambda / Cloud Functions) lose cost or performance advantage versus always-on containers (ECS/GKE)?",
        answer: "Serverless excels for spiky, event-driven, low-utilization workloads with scale-to-zero economics, but high steady-state RPS, long-running stateful streams, strict sub-10ms latency avoiding cold starts, or heavy GPU workloads become substantially cheaper and more predictable on sustained containers.",
        explanation: "Per-invocation memory-ms billing crosses over reserved container capacity once continuous utilization rises roughly above 30–40%, and cold starts initializing heavy runtimes/VPC ENIs degrade tail p99.",
        practicalExample: "Image thumbnail resizing on S3 uploads fits Lambda cleanly; a steady 5,000 RPS payment API runs cheaper on ECS/EKS Fargate/EC2.",
        followUps: ["How do SnapStart and Provisioned Concurrency mitigate cold starts?", "What limits concurrency bursts on serverless fleets hitting relational DBs?"],
      },
      {
        difficulty: "Expert",
        question: "How would you reduce a runaway cloud bill by 40% without shrinking customer-facing SLA capacity?",
        answer: "Audit the largest line items systematically: eliminate NAT Gateway traffic via S3/DynamoDB VPC Endpoints, reduce unnecessary cross-AZ microservice chatty calls, add S3 Intelligent-Tiering & log retention limits, rightsize over-provisioned RAM/CPU instances, and match steady baseline compute with Savings Plans/Reserved Capacity plus Spot workers for fault-tolerant jobs.",
        explanation: "Data transfer (cross-AZ and NAT processing) and forgotten unattached EBS snapshots/idle staging clusters frequently account for huge unmonitored spend.",
        practicalExample: "Consolidating chatty Kafka consumers within single AZs where HA allows and replacing NAT-routed S3 uploads with a free Gateway Endpoint saves tens of thousands monthly.",
        followUps: ["How do Spot interruptions get handled cleanly on Kubernetes worker pools?", "How do you prevent staging environments from racking up production bills overnight?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover AWS, Azure, and GCP concepts together?", answer: "Yes. Modules cover vendor-agnostic VPC/IAM/storage architecture alongside dedicated AWS, Azure, and GCP services and multi-cloud trade-offs." },
      { question: "Are FinOps and Disaster Recovery questions included?", answer: "Yes, economics, RTO/RPO, NAT cost pitfalls, and multi-region failover are part of the 13 Cloud modules." },
      { question: "Can I review Cloud diagrams/concepts before testing myself?", answer: "Yes, browse /concepts/cloud and /learning/cloud free with no sign-up required." },
      { question: "How does Question 1 work?", answer: "You can answer Question 1 free right away in browser voice or text mode and inspect instant 0–100 (0–4) rubric feedback." },
      { question: "Are all 13 Cloud modules individually targetable?", answer: "Yes, select All Modules or click any specific module link below to open a focused mock session." },
    ],
  },

  "/ai-interview/machine-learning": {
    directAnswer:
      "Machine Learning interviews evaluate statistical rigor and real modeling judgment—covering bias-variance trade-offs, L1/L2 regularization, gradient boosting (XGBoost/LightGBM), precision-recall vs ROC-AUC on imbalanced data, leak-free preprocessing pipelines, hyperparameter tuning, and SHAP explainability.",
    definition:
      "The Machine Learning Master Course track spans 24 comprehensive modules from NumPy/Pandas EDA and linear regression through tree ensembles, SVM, clustering, probabilistic ML, Optuna tuning, and production case studies.",
    whyImportant:
      "Interviewers routinely reject candidates who call `model.fit()` blindly while leaking test-set normalization statistics or optimizing accuracy on a 0.5% fraud dataset.",
    targetAudience:
      "ML Engineers, Data Scientists, Applied Scientists, and AI developers specializing in tabular and classical predictive modeling.",
    keyTakeaways: [
      "Prevent data leakage by splitting train/validation/test first and wrapping scalers/encoders inside `sklearn.pipeline.Pipeline`.",
      "Match evaluation metrics directly to business class balance and cost asymmetry (PR-AUC / F-beta vs ROC-AUC vs RMSE/MAE).",
      "Articulate clearly when tree ensembles (XGBoost/LightGBM) outperform deep neural networks on heterogeneous tabular features.",
    ],
    practiceTip:
      "Be ready to explain *why* an algorithm fails (multicollinearity in OLS, unscaled features in KNN/SVM, target leakage in time-series splits).",
    prepLevels: [
      { level: "Beginner", focus: "Master train/validation/test splits, linear/logistic regression intuition, overfitting, and confusion matrices." },
      { level: "Fresher / Student", focus: "Explain bias vs variance, L1 vs L2 penalty geometry, precision vs recall, and k-means/PCA basics." },
      { level: "Intermediate", focus: "Compare bagging (Random Forest) vs boosting (XGBoost/LightGBM), cross-validation leakage traps, and SMOTETomek/class weights." },
      { level: "Experienced", focus: "Design time-aware rolling backtests, probability calibration (Platt/isotonic), Optuna pruning, and SHAP feature attribution." },
      { level: "Advanced", focus: "Address covariate vs concept drift, uplift/causal modeling, threshold optimization under cost matrices, and serving latency SLAs." },
    ],
    moduleSubtopics: {
      regression: ["OLS assumptions & VIF multicollinearity", "L1 Lasso sparsity vs L2 Ridge", "Residual heteroscedasticity"],
      "ensemble-learning": ["Variance reduction via Random Forest", "Gradient residual boosting", "Histogram binning in LightGBM"],
      "model-evaluation": ["ROC-AUC vs PR-AUC under skew", "Time-series vs random K-Fold", "Calibration curves & Brier score"],
      "hyperparameter-optimization-xai": ["Bayesian TPE Optuna search", "TreeSHAP additive values", "Partial dependence traps"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why is L1 (Lasso) regularization able to drive noisy feature weights to exact zero while L2 (Ridge) only shrinks them near zero?",
        answer: "L1 imposes a diamond-shaped absolute-value constraint (`lambda * sum(|w|)`) whose sharp corners lie directly on coordinate axes, making optimal loss contours likely to intersect an axis and zero out weights; L2 imposes a smooth spherical constraint (`lambda * sum(w^2)`), shrinking correlated weights evenly without exact zeros.",
        explanation: "Geometrically, the gradient of `|w|` stays constant toward zero down to infinitesimally small magnitudes, whereas `d(w^2)/dw = 2w` diminishes as weights approach zero.",
        practicalExample: "With 500 noisy clinical biomarkers where only 20 truly predict risk, Lasso performs embedded feature selection while Ridge stabilizes correlated predictors.",
        followUps: ["When would ElasticNet outperform pure Lasso on highly correlated features?", "Why must features be standardized before applying L1/L2 penalties?"],
      },
      {
        difficulty: "Medium",
        question: "Why can ROC-AUC look misleadingly high (e.g., 0.98) on a 0.2% fraud dataset, and why is PR-AUC more informative?",
        answer: "ROC plots True Positive Rate against False Positive Rate (`FP / (FP + TN)`). When negative examples (`TN`) vastly outnumber positives, tens of thousands of false positives barely move FPR, masking terrible precision. Precision-Recall (PR-AUC) directly penalizes false alarms relative to true alerts.",
        explanation: "If 99.8% of transactions are legitimate, flagging 1% harmless transactions still keeps FPR ~0.01 (high ROC-AUC) while flooding analysts with 5 false alerts per real fraud.",
        practicalExample: "Evaluate fraud, ad-click, and rare disease classifiers primarily on PR-AUC and precision@k alert capacity.",
        followUps: ["How does threshold tuning turn calibrated probabilities into an optimal alert rule?", "Compare isotonic regression vs Platt scaling for calibration."],
      },
      {
        difficulty: "Medium",
        question: "Explain how target/preprocessing data leakage creeps into Scikit-Learn workflows and how Pipelines stop it cleanly.",
        answer: "Calling `StandardScaler().fit_transform(X)` or target encoding across the full dataset before K-Fold splitting leaks validation set mean/variance or target distributions into training folds, inflating offline CV scores unrealistically. Wrapping transformers inside `sklearn.pipeline.Pipeline` ensures `.fit()` sees only each fold's training slice.",
        explanation: "Even worse leaks occur in temporal datasets when random K-Fold splits future customer actions into the training fold to predict past behavior.",
        practicalExample: "Evaluating churn on timestamped invoices using `TimeSeriesSplit` inside a `ColumnTransformer` + `Pipeline` prevents future leaks completely.",
        codeExample: {
          language: "python",
          title: "Leak-Free Scikit-Learn Pipeline",
          code: `from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

pipe = Pipeline([
    ("imputer", SimpleImputer(strategy="median")),
    ("scaler", StandardScaler()),
    ("clf", LogisticRegression(class_weight="balanced"))
])`,
        },
        followUps: ["Why can target encoding still leak without out-of-fold smoothing?", "How do you diagnose subtle look-ahead leakage in production logs?"],
      },
      {
        difficulty: "Hard",
        question: "Compare Random Forest bagging against Gradient Boosted Trees (XGBoost/LightGBM) in how they address bias vs variance.",
        answer: "Random Forest averages deep unpruned trees trained on bootstrapped subsets and random feature subsamples (`max_features`), directly lowering high variance. Gradient Boosting fits shallow trees sequentially to negative loss gradients (`residuals`), systematically shrinking bias first while relying on learning rate, subsampling, and tree constraints to tame variance.",
        explanation: "Because Random Forest trees are independent, variance drops across tree count; in boosting, adding excessive unconstrained trees eventually overfits noise unless halted via early stopping.",
        practicalExample: "On messy tabular credit-risk features with monotonic interactions, LightGBM/XGBoost with early stopping routinely beats deep MLPs and Random Forests on log-loss.",
        followUps: ["How do LightGBM leaf-wise splits and GOSS speed up training compared to exact greedy split finding?", "How do you tune `colsample_bytree` and `min_child_weight` against overfitting?"],
      },
      {
        difficulty: "Hard",
        question: "What can SHAP explanations tell you reliably, and what mistake do engineers make interpreting SHAP values causally?",
        answer: "TreeSHAP computes exact game-theoretic additive feature contributions relative to a background baseline prediction, breaking down individual and global predictions consistently. However, SHAP explains *model dependence* on correlated inputs rather than true *real-world causal intervention*.",
        explanation: "If age and tenure correlate strongly, modifying an input synthetically in interventional vs path-dependent SHAP yields different attributions—and neither justifies recommending policy without causal identification.",
        practicalExample: "A credit model using ZIP code proxies might show benign SHAP weights on income if ZIP absorbs socioeconomic correlation.",
        followUps: ["Compare permutation feature importance vs TreeSHAP speed and correlation pitfalls.", "How do you validate that a monotonic feature constraint matches domain policy?"],
      },
      {
        difficulty: "Expert",
        question: "Distinguish covariate shift from concept drift in production ML and design a monitoring/retraining trigger for delayed ground truth.",
        answer: "Covariate shift changes input distribution `P(X)` (e.g., a new demographic joins) while relationship `P(Y|X)` stays stable; concept drift changes `P(Y|X)` itself (e.g., fraudsters change tactics). When ground-truth labels lag by 30 days, monitor `P(X)` via PSI/KS tests and track predicted score distributions (`P(Y_hat)`) + proxy human audits immediately instead of waiting blindly.",
        explanation: "Automatic blind scheduled retraining on stale or shifting regimes can silently reinforce bad thresholds if label quality drops.",
        practicalExample: "For 60-day loan default labels, combine daily feature PSI checks + short-term 7-day missed-first-payment proxies before triggering shadow evaluation of candidate models.",
        followUps: ["Why should canary champion/challenger validation compare calibrated expected value rather than raw accuracy?", "How does feature-store parity avoid training-serving skew?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Python ML libraries and statistics?", answer: "Yes. Modules span NumPy, Pandas, EDA, Regression, Ensembles, SVM, Evaluation, Pipelines, Optuna, SHAP, and real-world ML case studies." },
      { question: "Can I study Machine Learning concepts before practicing?", answer: "Yes, open /courses/machine-learning or /concepts/machine-learning free with zero registration." },
      { question: "Are interview questions tailored for fresher vs senior roles?", answer: "Yes. Choose Entry, Mid, or Senior level to shift between core bias-variance questions and drift/calibration architectures." },
      { question: "Does Question 1 require payment or login?", answer: "No. Question 1 is free right in browser Voice or Text-Only Mode before any login." },
      { question: "Where should I practice Deep Learning & LLMs specifically?", answer: "Try the AI Engineering & Generative AI track (/ai-interview/ai-engineering) alongside Computer Vision or NLP specializations." },
    ],
  },

  "/ai-interview/data-engineering": {
    directAnswer:
      "Data Engineering interviews assess how you build reliable, scalable batch and streaming pipelines—covering dimensional star schemas, SQL internals, Spark shuffle and skew tuning, Kafka partitioning and exactly-once semantics, Airflow/dbt orchestration, CDC ingestion, and Apache Iceberg/Delta Lakehouse tables.",
    definition:
      "The Data Engineering Master Course track covers 23 curriculum modules bridging SQL/Python ingestion, distributed compute (Spark), event streaming (Kafka), dbt analytics engineering, lakehouses, data quality, and governance.",
    whyImportant:
      "Production data teams lose huge budgets to Spark OOM skew, duplicate CDC events, and breaking upstream schema drift—making internals and idempotency far more tested than toy SQL syntax.",
    targetAudience:
      "Data Engineers, Analytics Engineers, Big Data / Spark developers, and Backend Engineers scaling telemetry pipelines.",
    keyTakeaways: [
      "Design every batch pipeline for idempotency (`MERGE` / partition overwrite) so failed Airflow retries never duplicate rows.",
      "Diagnose Spark slowness via shuffle volume, data skew (salting / AQE), and broadcast join thresholds.",
      "Compare Lakehouse formats (Iceberg/Delta) cleanly around ACID snapshot isolation, compaction, and schema evolution.",
    ],
    practiceTip:
      "Quantify data volume cleanly (TB/day, partition granularity, small-file count) whenever explaining storage or compute choices.",
    prepLevels: [
      { level: "Beginner", focus: "Learn ETL vs ELT, relational vs columnar storage, basic SQL joins/GROUP BY, and CSV vs Parquet." },
      { level: "Fresher / Student", focus: "Explain star schemas (facts vs dimensions), SCD Type 1 vs Type 2, SQL window functions, and Airflow DAG basics." },
      { level: "Intermediate", focus: "Fix Spark shuffle skew with broadcast joins & AQE, design dbt incremental models, and handle late-arriving data." },
      { level: "Experienced", focus: "Architect Kafka CDC pipelines, Lakehouse ACID compaction/Z-order clustering, and automated dbt/Great Expectations gates." },
      { level: "Advanced", focus: "Design multi-petabyte lakehouse governance, backfill isolation patterns, streaming-batch Kappa/Lambda trade-offs, and compute FinOps." },
    ],
    moduleSubtopics: {
      "data-modeling": ["Kimball star vs snowflake schema", "SCD Type 2 history tracking", "Grain discipline"],
      "spark-processing": ["Narrow vs wide transformations", "Broadcast hash join vs Sort-Merge", "AQE skew mitigation"],
      lakehouse: ["Apache Iceberg snapshots", "Small file compaction", "Hidden partitioning & partition evolution"],
      "kafka-event-driven": ["Partition key ordering", "Consumer offset commits", "Idempotent producers & DLQ"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare row-oriented OLTP storage with columnar Parquet storage for large analytical scans.",
        answer: "Row storage writes all columns of one record contiguously for fast point lookups and transactional inserts, whereas columnar Parquet groups values of each column together—enabling column pruning, high dictionary/RLE compression, and SIMD vectorized scans when analytical queries read 4 out of 80 columns.",
        explanation: "Analytical aggregates (`SUM(amount) GROUP BY country`) read only those two columns instead of deserializing entire wide user records from disk.",
        practicalExample: "Converting 1 TB of uncompressed JSON logs into ZSTD Parquet drops storage to ~120 GB and cuts Athena/Spark scan queries 10–30x.",
        followUps: ["Why can too many tiny Parquet files (1 MB each) cripple query planning?", "What metadata stats live inside a Parquet file footer?"],
      },
      {
        difficulty: "Medium",
        question: "Explain Slowly Changing Dimension (SCD) Type 1 versus Type 2 with an order-reporting example.",
        answer: "SCD Type 1 overwrites old attribute values in place (preserving no history), whereas SCD Type 2 inserts a new versioned dimension row with `effective_from`, `effective_to`, and `is_current` flags so historical facts stay linked to the exact state true at transaction time.",
        explanation: "If a customer moves from Delhi to Bengaluru and you use Type 1, last year's revenue report retroactively shifts to Bengaluru; Type 2 preserves accurate historical attribution.",
        practicalExample: "Key fact orders via surrogate `customer_sk` pointing to the active version active on `order_timestamp` rather than mutating natural IDs.",
        followUps: ["How does a dbt snapshot automate SCD Type 2 cleanly?", "When is Type 3 or a mini-dimension preferable?"],
      },
      {
        difficulty: "Medium",
        question: "What distinguishes narrow transformations from wide transformations in Apache Spark, and why do shuffles dominate latency?",
        answer: "Narrow transformations (`map`, `filter`) compute each output partition from at most one parent partition without network traffic, whereas wide transformations (`groupBy`, `join`, `repartition`) shuffle data across executors over disk and network, creating stage boundaries and memory spill risk.",
        explanation: "Minimizing wide shuffles via early filter pushdown, projection pruning, and broadcast joins yields the highest Spark speedups.",
        practicalExample: "Joining a 500M-row clickstream table with a 5 MB country lookup using `broadcast(countries)` skips shuffling the 500M-row table entirely.",
        codeExample: {
          language: "python",
          title: "Spark Broadcast Join Avoiding Massive Shuffle",
          code: `from pyspark.sql.functions import broadcast

enriched = clicks_df.join(
    broadcast(country_dim_df),
    on="country_id",
    how="left"
)`,
        },
        followUps: ["How does Spark Adaptive Query Execution (AQE) combat data skew automatically?", "When can broadcasting an oversized lookup table crash the driver with OOM?"],
      },
      {
        difficulty: "Hard",
        question: "How do you diagnose and fix a Spark job stuck at '99/100 tasks complete' due to partition skew?",
        answer: "One skewed join key (often `NULL`, `'unknown'`, or a hot enterprise tenant) routes millions of rows into a single executor partition, causing disk spill or OOM while 99 cores sit idle. Fix by filtering nulls early, enabling AQE skew join optimization, or salting hot keys with random prefixes.",
        explanation: "Salting splits hot keys across K buckets (`key + '_' + rand % K`) during aggregation or joins, followed by a tiny second-stage aggregation.",
        practicalExample: "Null `session_id` guest events accounted for 45% of daily clicks; filtering nulls before the session-join immediately drops job runtime from 70 minutes to 6 minutes.",
        followUps: ["What happens when `spark.sql.shuffle.partitions` stays hardcoded at 200 for both 50 MB and 5 TB inputs?", "How do Spill Memory and Disk metrics in Spark UI reveal skew?"],
      },
      {
        difficulty: "Hard",
        question: "What problem do Apache Iceberg and Delta Lake solve on top of raw S3 Parquet directories?",
        answer: "Raw Hive-style object-store tables lack atomic multi-file commits, causing concurrent readers to see partial writes or failing retries during overwrite. Iceberg/Delta maintain transactional metadata manifests delivering ACID snapshot isolation, time-travel rollbacks, schema evolution without rewriting Parquet, and partition evolution.",
        explanation: "In raw S3, `DELETE FROM` or `UPDATE` meant rewriting whole partitions unsafely; Iceberg updates atomic snapshot pointers in one optimistic compare-and-swap.",
        practicalExample: "Running hourly streaming appends concurrently with BI dashboard reads guarantees readers always query a consistent point-in-time snapshot.",
        followUps: ["Compare copy-on-write vs merge-on-read delete files in Iceberg.", "Why must scheduled Iceberg compaction & snapshot expiration jobs still run?"],
      },
      {
        difficulty: "Expert",
        question: "How do you design an idempotent, backfill-safe Airflow + dbt pipeline when upstream CDC delivers late-arriving updates?",
        answer: "Partition targets by logical execution time, parameterize incremental models over explicit lookback windows (`execution_date - lookback`), write using atomic `MERGE` keyed on primary key + updated_at watermark rather than blind inserts, and block downstream Mart publishes behind freshness/row-count circuit-breaker tests.",
        explanation: "Re-running yesterday's DAG must produce identical table state even if executed three times—preventing silent duplicate rows during incident recovery.",
        practicalExample: "In a payment ledger pipeline, incremental dbt `merge` deduplicates late webhook updates using `QUALIFY ROW_NUMBER() OVER (PARTITION BY tx_id ORDER BY event_ts DESC) = 1`.",
        followUps: ["Compare Airflow `Dynamic Task Mapping` vs monolithic Spark submissions for per-tenant orchestration.", "How do you backfill 1 year of dbt incremental models without hitting warehouse memory limits?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Spark, Kafka, Airflow, dbt, and Iceberg?", answer: "Yes. All 23 Data Engineering modules cover Python/SQL ingestion, Spark shuffles, Kafka, Airflow, dbt, Iceberg/Delta Lakehouse, and governance." },
      { question: "Where can I study Data Engineering lessons before practicing?", answer: "Read the open course modules at /courses/data-engineering and concept summaries at /concepts/data-engineering." },
      { question: "Are SQL optimization and window functions covered?", answer: "Yes, both inside Data Engineering and via dedicated tracks at /ai-interview/database/sql-dbms and /ai-interview/specializations/data-analytics." },
      { question: "Can I practice without a mic or login?", answer: "Yes. Test Question 1 free without login in Voice or Text-Only Mode." },
      { question: "How fast is an interview sprint?", answer: "3 questions in ~3 minutes with optional Keep going up to 5 or 7 questions and full 0–100 (0–4) rubric feedback." },
    ],
  },

  "/ai-interview/blockchain": {
    directAnswer:
      "Blockchain & Web3 Engineering interviews evaluate protocol and security depth—covering cryptographic signatures and Merkle trees, EVM gas accounting and storage slot layouts, Solidity vulnerabilities (reentrancy, front-running, integer/oracle manipulation), Layer 2 optimistic vs ZK rollups, DeFi AMMs, and cross-chain trust assumptions.",
    definition:
      "The Blockchain Technology & Decentralized Systems track covers 24 modules spanning cryptography, Bitcoin UTXO, EVM internals, Solidity engineering, contract auditing, Layer 2 scaling, Chainlink oracles, and Solana/Rust fundamentals.",
    whyImportant:
      "Smart contracts hold immutable financial logic where single storage collisions or oracle manipulation bugs can drain protocols irreversibly; hiring panels focus heavily on security invariants and gas economics.",
    targetAudience:
      "Smart Contract Engineers, Protocol Engineers, Web3 Security Auditors, and Systems Developers building decentralized applications.",
    keyTakeaways: [
      "Enforce Checks-Effects-Interactions (CEI) + ReentrancyGuard around every external ETH/token call.",
      "Pack struct storage slots carefully to cut expensive 20,000-gas `SSTORE` cold writes.",
      "Explain why DeFi protocols never trust instantaneous DEX spot reserves as price oracles (flash-loan manipulation risk).",
    ],
    practiceTip:
      "When asked a Web3 security question, walk explicitly through the attacker's transaction call order, state invariant violated, and Solidity pattern preventing it.",
    prepLevels: [
      { level: "Beginner", focus: "Learn SHA-256 hashing, ECDSA public/private keys, Merkle proofs, blocks, and PoW vs PoS consensus." },
      { level: "Fresher / Student", focus: "Understand UTXO vs Ethereum account models, gas fees (EIP-1559), ERC-20/ERC-721 standards, and basic Solidity storage." },
      { level: "Intermediate", focus: "Explain reentrancy, delegatecall proxy risks, CEI pattern, Foundry/Hardhat fork testing, and AMM x*y=k curves." },
      { level: "Experienced", focus: "Analyze EVM storage slot packing, flash-loan oracle attacks vs TWAP/Chainlink, optimistic fraud proofs vs ZK validity proofs." },
      { level: "Advanced", focus: "Design upgradeable UUPS proxies safely, MEV mitigation/commit-reveal auctions, Account Abstraction (ERC-4337), and audit threat models." },
    ],
    moduleSubtopics: {
      "evm-internals": ["32-byte storage slot packing", "call vs delegatecall context", "EIP-1559 base + priority fee"],
      solidity: ["Checks-Effects-Interactions", "Custom errors vs string revert", "Immutable vs constant gas savings"],
      "security-auditing": ["Cross-function & read-only reentrancy", "Precision loss & rounding attacks", "Access control missing modifiers"],
      "layer-2-scaling": ["Optimistic fraud proof 7-day challenge", "ZK-SNARK/STARK validity proofs", "EIP-4844 blob data availability"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare Bitcoin's UTXO model with Ethereum's account-based state model.",
        answer: "Bitcoin tracks unspent transaction outputs (UTXOs) like physical coins consumed wholly and re-created as change in each transaction, enabling stateless parallel verification; Ethereum maintains mutable global account balances, nonces, and contract storage slots simplifying complex stateful smart contracts.",
        explanation: "UTXO verification depends purely on referenced inputs (good for parallel UTXO validation), whereas EVM account state enables arbitrary composable DeFi calls within one atomic transaction.",
        practicalExample: "Checking a Bitcoin wallet balance sums unspent UTXOs matching its scriptPubKey, whereas `eth_getBalance` reads one account state trie leaf directly.",
        followUps: ["Why does Ethereum require per-account sequential transaction nonces?", "How do Merkle trees allow lightweight clients to verify block inclusion?"],
      },
      {
        difficulty: "Medium",
        question: "Explain how classic and read-only reentrancy occur in Solidity and why Checks-Effects-Interactions (CEI) must pair with nonReentrant.",
        answer: "Reentrancy occurs when a contract sends ETH or calls an untrusted external contract before updating internal state balances, allowing the recipient's `fallback()`/`receive()` hook to re-enter withdraw functions repeatedly or query stale share prices across paired contracts (read-only reentrancy).",
        explanation: "Updating state *before* external calls (CEI) closes single-contract loops, while a cross-function mutex (`ReentrancyGuard` / EIP-1153 transient storage) stops parallel view/state manipulation during execution.",
        practicalExample: "During an ETH vault withdraw before updating `shares[user] = 0`, an attacker's `receive()` calls a lending market reading `vault.getPricePerShare()` while ETH has left but total shares have not shrunk yet.",
        codeExample: {
          language: "solidity",
          title: "Safe Withdraw Pattern (CEI + Guard)",
          code: `function withdraw(uint256 amount) external nonReentrant {
    uint256 bal = balances[msg.sender];
    require(bal >= amount, "Insufficient");
    balances[msg.sender] = bal - amount; // Effect BEFORE interaction
    (bool ok, ) = msg.sender.call{value: amount}("");
    require(ok, "ETH transfer failed");
}`,
        },
        followUps: ["Why is `transfer()`/`send()` 2300 gas forwarding considered brittle today?", "How do EIP-1153 `TSTORE`/`TLOAD` transient opcodes reduce reentrancy guard gas?"],
      },
      {
        difficulty: "Medium",
        question: "Why is querying an AMM DEX spot reserve (`getReserves()`) unsafe as a lending collateral price oracle?",
        answer: "Within a single atomic transaction, an attacker can borrow a zero-collateral flash loan, dump assets into the AMM pool to temporarily skew spot reserves (`x*y = k`), borrow inflated collateral from your protocol at the manipulated price, and repay the flash loan cleanly before the block ends.",
        explanation: "Single-block spot prices reflect momentary liquidity manipulation rather than fair market equilibrium.",
        practicalExample: "Production lending protocols rely on decentralized time-averaged / multi-exchange median oracles (e.g., Chainlink feeds with staleness checks or Uniswap v3 TWAPs).",
        followUps: ["What staleness and L2 sequencer uptime checks should surround Chainlink `latestRoundData()`?", "Why can low-liquidity Uniswap v3 TWAP pools still be manipulated over multiple blocks under PoS?"],
      },
      {
        difficulty: "Hard",
        question: "Compare Optimistic Rollups and ZK Rollups across finality, proof cost, EVM equivalence, and data availability.",
        answer: "Optimistic Rollups assume batched L2 state transitions are valid unless challenged within a ~7-day fraud-proof window (lower proving cost, full EVM equivalence, slow native L1 bridge exits), whereas ZK Rollups compute mathematical SNARK/STARK validity proofs upfront (fast L1 finality upon proof verification, higher proving compute).",
        explanation: "Both rollups still require posting compressed transaction data or state diffs to Ethereum L1 blobs (EIP-4844) so anyone can reconstruct the L2 state independently.",
        practicalExample: "Applications needing rapid canonical L1 withdrawals favor ZK validity rollups, whereas existing Solidity ecosystems often deploy on EVM-equivalent optimistic L2s.",
        followUps: ["How did EIP-4844 proto-danksharding blobs lower L2 transaction fees?", "What is a centralized sequencer censorship risk and how do force-inclusion queues mitigate it?"],
      },
      {
        difficulty: "Hard",
        question: "Explain `delegatecall` storage collision risks in upgradeable proxy contracts and how EIP-1967 prevents them.",
        answer: "`delegatecall` executes logic contract bytecode against the *proxy* contract's storage slots. If the implementation contract declares state variables starting at slot 0 where the proxy stores its `admin` or `implementation` address, writing a user variable silently overwrites proxy admin pointers.",
        explanation: "EIP-1967 assigns deterministic pseudo-random storage slots (`bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)`) far outside normal linear compiler slots.",
        practicalExample: "Appending a new variable in the *middle* of an inherited V2 contract shifts all subsequent slots down; always append new storage variables strictly at the bottom or reserve `__gap` arrays.",
        followUps: ["Compare Transparent Proxy vs UUPS (`ERC-1822`) proxy patterns.", "What happens if someone leaves a UUPS implementation contract uninitialized directly?"],
      },
      {
        difficulty: "Expert",
        question: "Explain Maximal Extractable Value (MEV) sandwich attacks on public mempool swaps and protocol defenses.",
        answer: "Searchers monitoring the public mempool observe a large swap with wide slippage tolerance, front-run it with high priority gas to buy up the target asset, let the victim's swap clear at a worse inflated price, and immediately back-run sell for risk-free profit.",
        explanation: "Large unbounded slippage (`amountOutMin = 0`) guarantees guaranteed extraction whenever transactions sit visibly pre-block.",
        practicalExample: "Mitigate using tight slippage limits (`amountOutMin`), private RPC orderflow / encrypted mempools, or batch auction / intent-based solvers (CoW Swap).",
        followUps: ["How does EIP-4337 Account Abstraction improve UX without sacrificing self-custody?", "Why does division before multiplication in Solidity cause silent precision loss attacks?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Solidity security and Layer 2 scaling?", answer: "Yes. All 24 Blockchain modules cover cryptography, EVM internals, Solidity patterns, DeFi AMMs, security auditing, Layer 2 rollups, and Solana." },
      { question: "Can I review Blockchain concept summaries first?", answer: "Yes, study /concepts/blockchain and the full course under /courses/blockchain free." },
      { question: "Are audit-style questions included?", answer: "Yes—reentrancy, oracle flash-loan attacks, `delegatecall` slot collisions, and MEV defenses appear across Mid and Senior levels." },
      { question: "Is Question 1 free before signing in?", answer: "Yes. Answer Question 1 free in Voice or Text-Only Mode right away." },
      { question: "How does PrepSpaces score blockchain interviews?", answer: "Answers receive 1–10 scores across Relevance, Technical Accuracy, Depth, Clarity, and Communication with model answer comparisons." },
    ],
  },
};
