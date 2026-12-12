/**
 * Bespoke SEO, AEO & GEO content for all 14 Programming Language AI Interview pages.
 */

export const PROGRAMMING_SEO = {
  "/ai-interview/programming/java": {
    directAnswer:
      "Java programming interviews test deeper JVM and language runtime mechanics beyond syntax: HashMap hash-collision treeification, equals()/hashCode() contracts, ThreadPoolExecutor sizing, volatile happens-before visibility, G1GC vs ZGC pause behavior, and Java 21 Virtual Threads.",
    definition:
      "This Java AI interview track covers 8 structured modules spanning syntax fundamentals, OOP design contracts, Collections & Generics, exception handling, multithreading, JVM GC tuning, Streams, and production performance.",
    whyImportant:
      "Enterprise backend teams rely on Java/Spring services running high concurrency; hiring managers distinguish engineers who understand memory visibility and heap pauses from those who only write CRUD controllers.",
    targetAudience:
      "Java Backend Developers, Spring Boot Engineers, Android/Kotlin developers, and campus candidates targeting product or enterprise software roles.",
    keyTakeaways: [
      "Always pair `equals()` overrides with consistent `hashCode()` to avoid lost keys inside `HashMap`/`HashSet`.",
      "Distinguish atomicity (`AtomicInteger`/`synchronized`) from cross-thread visibility (`volatile` happens-before).",
      "Know when Virtual Threads (`Executors.newVirtualThreadPerTaskExecutor()`) help I/O-bound scale vs pinning inside `synchronized` blocks.",
    ],
    practiceTip: "On PrepSpaces, pair Java fundamentals with our dedicated module mocks on Collections & Generics or Multithreading & Concurrency.",
    prepLevels: [
      { level: "Beginner", focus: "Learn JDK/JRE/JVM bytecode compilation, primitives vs wrappers, String pool interning, and inheritance vs interfaces." },
      { level: "Fresher / Student", focus: "Explain ArrayList vs LinkedList, HashMap hashing, checked vs unchecked exceptions, and basic Runnable threads." },
      { level: "Intermediate", focus: "Detail HashMap Java 8+ RB-tree threshold (8), ConcurrentHashMap CAS+node locking, CompletableFuture, and Stream laziness." },
      { level: "Experienced", focus: "Debug volatile memory fences, ThreadPoolExecutor rejection policies, heap vs Metaspace leaks, and G1GC mixed collections." },
      { level: "Advanced", focus: "Tune ZGC generational pauses, Virtual Thread pinning pitfalls, escape analysis/scalar replacement, and JFR flamegraph diagnostics." },
    ],
    moduleSubtopics: {
      "collections-framework-and-generics": ["HashMap RB-tree bucket conversion", "PECS (? extends / ? super)", "ConcurrentHashMap concurrency"],
      "multithreading-and-concurrency": ["Java Memory Model happens-before", "CompletableFuture orchestration", "Virtual Threads vs platform pools"],
      "jvm-memory-management-and-garbage-collection": ["Young/Old Gen vs Metaspace", "G1GC vs ZGC pause targets", "WeakReference & leak triage"],
      "java-8-features-streams-and-lambda-expressions": ["Intermediate lazy vs terminal ops", "ForkJoinPool parallelStream hazards", "Optional discipline"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why must overriding `equals()` in a Java class always be paired with overriding `hashCode()`?",
        answer: "Hash-based collections (`HashMap`, `HashSet`) locate a bucket via `hashCode()` before comparing keys with `equals()`. Two logically equal objects with mismatched hash codes land in different buckets, breaking lookups, deduplication, and `Map.containsKey()`.",
        explanation: "The inverse also matters: distinct objects may return identical hash codes (collision), handled within the bucket, so `hashCode()` only guarantees bucket routing—not uniqueness.",
        practicalExample: "Putting a mutable `OrderKey` into a `HashMap` and mutating fields that change `hashCode()` afterward makes the entry unreachable even during `remove()`.",
        followUps: ["Why should `HashMap` keys ideally be immutable?", "What happened to `HashMap` buckets in Java 8 when collisions exceed 8 entries?"],
      },
      {
        difficulty: "Medium",
        question: "Does marking a Java `int` field `volatile` make `count++` thread-safe? Explain why or why not.",
        answer: "No. `volatile` guarantees cross-thread visibility and instruction reordering barriers (happens-before), ensuring threads read the latest main-memory value, but `count++` compiles to separate read-modify-write steps that interleave and lose updates without `AtomicInteger` CAS or `synchronized` mutual exclusion.",
        explanation: "Two threads can simultaneously read `count = 5`, increment locally to `6`, and write `6` back, losing one increment entirely.",
        practicalExample: "Use `volatile boolean shutdownRequested` for simple stop flags (single writer or idempotent write), and `AtomicLong` / `LongAdder` under concurrent increments.",
        codeExample: {
          language: "java",
          title: "Atomic Increment vs Volatile Stop Flag",
          code: `private volatile boolean running = true;      // safe for 1-bit state flag
private final AtomicLong processed = new AtomicLong(); // thread-safe counter
void tick() { if (running) processed.incrementAndGet(); }`,
        },
        followUps: ["Compare `AtomicLong` CAS spin contention with `LongAdder` striped cells under heavy writes.", "How does `final` field publication guarantee safe initialization?"],
      },
      {
        difficulty: "Medium",
        question: "When does Java's `parallelStream()` actually hurt application latency in a web backend?",
        answer: "`parallelStream()` shares one global JVM `ForkJoinPool.commonPool()` sized to `CPU cores - 1`. Executing blocking JDBC queries or HTTP calls inside `parallelStream()` starves unrelated CPU tasks across the whole application and adds thread-splitting overhead for tiny collections.",
        explanation: "Reserve `parallelStream()` strictly for CPU-heavy, stateless computation over large in-memory arrays; pass I/O work to bounded custom executors or Virtual Threads.",
        practicalExample: "A Tomcat endpoint wrapping 20 external HTTP calls inside `.parallelStream()` stalls other concurrent tenant requests sharing `commonPool()`.",
        followUps: ["Compare `Stream.map` intermediate laziness with terminal `collect` execution.", "How does a `Spliterator` partition work?"],
      },
      {
        difficulty: "Hard",
        question: "Compare G1GC and ZGC regarding throughput, heap scaling, and pause-time predictability.",
        answer: "G1GC partitions the heap into regions and performs generational evacuation aiming for bounded ~50–200ms stop-the-world pauses at high throughput, whereas ZGC uses colored pointers and load barriers to relocate objects concurrently—keeping pauses sub-millisecond even across multi-terabyte heaps with modest throughput overhead.",
        explanation: "Generational ZGC (`-XX:+UseZGC -XX:+ZGenerational` in Java 21+) collects short-lived allocations rapidly without degrading low tail latency.",
        practicalExample: "Low-latency trading engines and high-throughput API gateways suffering periodic 400ms G1 mixed-GC p999 spikes benefit immediately from Generational ZGC.",
        followUps: ["How do you distinguish a true memory leak from excessive allocation rate in GC logs?", "Where do class metadata and Thread Stacks live relative to `-Xmx`?"],
      },
      {
        difficulty: "Hard",
        question: "Explain PECS (`? extends T` vs `? super T`) in Java Generics with a concrete utility signature.",
        answer: "PECS stands for Producer Extends, Consumer Super: declare `? extends T` when safely reading values of type `T` from a generic parameter (`List<? extends Number>`), and `? super T` when writing/inserting `T` instances into a destination (`List<? super Integer>`), working around Java generic invariance.",
        explanation: "Because `List<Integer>` is NOT a subtype of `List<Number>`, wildcards unlock flexible variance without heap pollution.",
        practicalExample: "`Collections.copy(List<? super T> dest, List<? extends T> src)` lets you copy a `List<Integer>` cleanly into a `List<Number>`.",
        followUps: ["Why does type erasure erase runtime `T` types in bytecode?", "When does heap pollution occur with varargs generics (`@SafeVarargs`)?"],
      },
      {
        difficulty: "Expert",
        question: "How do Java 21 Virtual Threads scale blocking I/O to hundreds of thousands of tasks, and when do carrier threads still pin?",
        answer: "Virtual threads run user-mode continuations scheduled by the JVM onto a small ForkJoinPool of OS carrier threads; when blocking on sockets or `LockSupport.park()`, the JVM unmounts the virtual stack cleanly onto heap freeing the OS thread. Pre-Java 24, entering a `synchronized` monitor or native JNI frame pins the carrier OS thread until exiting.",
        explanation: "Replacing long-held `synchronized` I/O blocks with `ReentrantLock` prevents carrier starvation under Java 21, while Java 24 (JEP 491) further unpins `synchronized` monitors.",
        practicalExample: "Do NOT pool virtual threads inside a fixed `ThreadPoolExecutor(10)`—spawn one virtual thread per task while bounding downstream DB connections with a `Semaphore`.",
        followUps: ["Why shouldn't you pool virtual threads?", "How does `ScopedValue` improve over `ThreadLocal` memory retention across millions of virtual threads?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces Java interview include Java 8–21 features?", answer: "Yes, questions span core OOP, Collections, Streams, CompletableFuture, JVM G1/ZGC, and modern concurrency." },
      { question: "Are there deep-dive Java module pages too?", answer: "Yes—visit our dedicated subtopic guides for Collections & Generics, Multithreading & JMM, and JVM & Garbage Collection." },
      { question: "Does PrepSpaces execute live Java code?", answer: "No compiler IDE is needed; PrepSpaces evaluates spoken or typed technical answers and architecture explanations on a 0–100 (0–4) rubric." },
      { question: "Can Java freshers use this track?", answer: "Yes. Pick Entry level for OOP, String pool, collections, and core exception concepts." },
      { question: "How do I test Question 1?", answer: "Click Practice Java AI Interview to answer Question 1 free before signing in." },
    ],
  },

  "/ai-interview/programming/python": {
    directAnswer:
      "Python programming interviews explore interpreter mechanics and pragmatic Pythonic craft: CPython's Global Interpreter Lock (GIL), threading vs multiprocessing vs asyncio event loops, generators and lazy memory streaming, decorators with `functools.wraps`, mutable default arguments, and reference counting + cyclic GC.",
    definition:
      "This Python track covers 8 structured modules spanning Python syntax internals, built-in collections & hashing, OOP data models, iterators/decorators, error patterns, asyncio concurrency, CPython memory, and pytest engineering.",
    whyImportant:
      "Python dominates AI, Data Engineering, and FastAPI/Django backends; strong candidates know when CPython hits CPU serialization under the GIL vs when async I/O or vectorized C extensions bypass it.",
    targetAudience:
      "Python Backend Developers, Data/ML Engineers, Automation SDETs, and CS students interviewing across startups and global tech.",
    keyTakeaways: [
      "Understand CPython GIL: releases on I/O & NumPy C ops, blocks parallel CPU bytecode within one process.",
      "Never place mutable lists/dicts (`def f(x=[])`) as default arguments—defaults evaluate once at `def` time.",
      "Prefer generators (`yield`) over building huge intermediate lists when streaming files or DB cursors.",
    ],
    practiceTip: "Practice explaining Python memory and GIL trade-offs without saying 'Python is single-threaded'—explain OS threads + GIL byte-code acquisition cleanly.",
    prepLevels: [
      { level: "Beginner", focus: "Learn `is` vs `==`, list vs tuple mutability, dict O(1) hashing, list/dict comprehensions, and slicing." },
      { level: "Fresher / Student", focus: "Explain mutable default args trap, `*args/**kwargs`, shallow vs deep copy, and basic OOP `__init__`/`__repr__`." },
      { level: "Intermediate", focus: "Build lazy generators (`yield`), parameterized decorators preserving metadata, and context managers (`with` / `@contextmanager`)." },
      { level: "Experienced", focus: "Compare `threading`, `multiprocessing`, and `asyncio` workloads under the GIL, slots (`__slots__`), and descriptors." },
      { level: "Advanced", focus: "Analyze CPython reference counting + cyclic GC generations, zero-copy `memoryview`, Pydantic/type internals, and profiling." },
    ],
    moduleSubtopics: {
      "python-fundamentals": ["`is` identity vs `==` value", "Mutable default args", "LEGB scope resolution"],
      "iterators-generators-and-decorators": ["Iterator `__iter__`/`__next__`", "Lazy `yield` pipelines", "`@functools.wraps`"],
      "multithreading-multiprocessing-and-asyncio": ["GIL contention on CPU threads", "ProcessPoolExecutor IPC", "Cooperative `await` yielding"],
      "memory-management": ["Refcounting + cycle collector", "`__slots__` dict overhead elimination", "Weakrefs & leak checks"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why is `def append_item(item, bucket=[]):` a classic Python bug, and what is the idiomatic fix?",
        answer: "Default parameter values evaluate once when `def` executes—not on each call—so every invocation without an explicit second argument shares and mutates the exact same list object in memory. Use `bucket=None` and initialize `if bucket is None: bucket = []` inside the function.",
        explanation: "You can verify the persistent object stored inside `append_item.__defaults__` across invocations.",
        practicalExample: "In a Flask/FastAPI helper formatting paginated items, sharing a mutable default `errors=[]` leaks error messages from Customer A into Customer B's payload.",
        followUps: ["What happens when `bucket` defaults to `()` tuple instead?", "Why do closures inside `for` loops capture loop variables late unless bound via default arg?"],
      },
      {
        difficulty: "Medium",
        question: "How does CPython's Global Interpreter Lock (GIL) guide your choice between `threading`, `multiprocessing`, and `asyncio`?",
        answer: "Because the GIL allows only one OS thread to execute Python bytecode per process at a time, CPU-bound Python loops should use `multiprocessing` (separate processes/GILs) or C extensions like NumPy. Concurrent high-latency network I/O scales cleanly with `asyncio` (single-threaded cooperative multitasking) or `threading` (releases GIL during blocking I/O).",
        explanation: "Asyncio avoids OS thread context switching and lock overhead across 10,000 sockets, provided zero blocking synchronous calls stall its single event loop.",
        practicalExample: "Calling `time.sleep(2)` or synchronous `requests.get()` inside an `async def` FastAPI endpoint freezes the entire worker event loop until migrated to `httpx.AsyncClient` or `asyncio.to_thread()`.",
        codeExample: {
          language: "python",
          title: "Avoiding Event-Loop Blocking in Asyncio",
          code: `async def fetch_and_hash(client, url: str, blob: bytes) -> str:
    resp = await client.get(url)          # non-blocking async I/O
    digest = await asyncio.to_thread(cpu_heavy_fn, blob)  # offloads sync work
    return digest`,
        },
        followUps: ["How does Python 3.13+ free-threaded mode (`--disable-gil`) change memory safety?", "Compare `asyncio.gather` vs `asyncio.TaskGroup` cancellation semantics."],
      },
      {
        difficulty: "Medium",
        question: "Why does `functools.wraps` matter when writing custom Python decorators?",
        answer: "Wrapping a function without `@functools.wraps(func)` replaces `__name__`, `__doc__`, `__annotations__`, and `__wrapped__` with the inner wrapper function's metadata, breaking Sphinx docs, FastAPI/Pytest inspection, and `inspect.signature` tooling.",
        explanation: "`@wraps` copies metadata cleanly so frameworks inspecting types or route names still see the original function cleanly.",
        practicalExample: "In Flask, two routes decorated with a naive `@require_auth` lacking `@wraps` collide over the same endpoint name `'wrapper'` and throw an `AssertionError`.",
        followUps: ["How do you write a decorator that accepts optional parameters like `@retry(max_attempts=3)`?", "In what order do stacked `@A` and `@B` decorators execute at import time vs runtime?"],
      },
      {
        difficulty: "Hard",
        question: "Compare Python's `is` and `==`, and explain why `a = 256; b = 256; a is b` evaluates True while `a = 257` may evaluate False interactively.",
        answer: "`==` calls `__eq__` to test structural value equality, whereas `is` compares raw memory pointer identity (`id()`). CPython pre-interns small integers `-5` through `256` into global singletons at startup, so separate runtime evaluations of `257` may allocate distinct `PyLongObject` instances.",
        explanation: "Code compiled in a single module/function block can still constant-fold `257` onto one code-object constant, which surprises developers when interactive REPL lines behave differently—so ALWAYS check identity (`is None`) only for singletons and use `==` for values.",
        practicalExample: "Using `if status is 200:` breaks intermittently across computed ints; always write `if status == 200:` and reserve `is` strictly for `None`, `True`, `False`, or sentinel objects.",
        followUps: ["How does CPython `dict` hashing break if a custom class overrides `__eq__` without `__hash__`?", "What does Python string interning do for identifiers?"],
      },
      {
        difficulty: "Hard",
        question: "How do CPython's reference counting and cyclic garbage collector work together cleanly?",
        answer: "CPython immediately frees objects the moment their `ob_refcnt` hits zero (deterministic reclamation without GC pause), while a generational trace-and-sweep collector (`gc` module generations 0/1/2) periodically detects and collects unreachable reference cycles (`a.child = b; b.parent = a`) that refcounting alone cannot reclaim.",
        explanation: "Only container objects capable of holding references (`list`, `dict`, custom class instances) are tracked by the cycle collector.",
        practicalExample: "Disabling `gc` slightly reduces latency in fork workers (like Instagram's pre-fork CoW sharing trick), provided cyclic structures are avoided via `weakref`.",
        followUps: ["How does `__slots__` cut RAM footprint when instantiating millions of small objects?", "How does copy-on-write after `fork()` still dirty Python refcount cache lines?"],
      },
      {
        difficulty: "Expert",
        question: "Explain Python descriptors (`__get__`, `__set__`, `__delete__`) and how `@property` and methods rely on them.",
        answer: "A descriptor is any object defining `__get__`, `__set__`, or `__delete__`. Attribute lookup on instances inspects whether the class attribute is a data descriptor (`__set__`/`__delete__` defined -> overrides instance `__dict__`) vs non-data descriptor (`__get__` only, like regular functions -> binds `self` unless shadowed in `__dict__`).",
        explanation: "Ordinary functions become bound methods automatically on attribute access purely because CPython functions implement `__get__`!",
        practicalExample: "`@property` creates a data descriptor wrapping getter/setter hooks, while `@cached_property` creates a non-data descriptor so writing into `instance.__dict__` on first read skips subsequent method calls.",
        followUps: ["Why can `@cached_property` be written/cached into `__dict__` cleanly whereas `@property` without a setter raises `AttributeError`?", "Compare `abc.ABC` vs `typing.Protocol` structural typing."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Python internals like GIL, asyncio, and decorators?", answer: "Yes. Modules cover data structures, generators/decorators, GIL vs multiprocessing vs asyncio, memory management, and pytest." },
      { question: "Are Python module-level guides also available?", answer: "Yes—explore /ai-interview/programming/python/asyncio-concurrency and /iterators-generators-decorators." },
      { question: "Can I use Python practice for Data Science & Backend interviews?", answer: "Yes, combine Python interviews with FastAPI, Django, Machine Learning, or Data Engineering tracks." },
      { question: "Can I answer by typing instead of voice?", answer: "Yes, Text-Only Mode lets you type explanations silently anytime." },
      { question: "Do I need an account for Question 1?", answer: "No. Question 1 starts immediately free before sign-in." },
    ],
  },

  "/ai-interview/programming/c": {
    directAnswer:
      "C programming interviews test closeness to hardware and memory discipline: pointer arithmetic and array decay, stack vs heap allocation and leaks, undefined behavior (use-after-free, signed overflow, strict aliasing), `volatile`/`const` qualifiers, struct padding alignment, and compilation linking stages.",
    definition:
      "This C track spans 8 core modules from C pointers and memory layout through structs/unions, `malloc`/`free`, function pointers, file I/O, macros/linking, and manual data structures.",
    whyImportant:
      "Embedded systems, kernel engineering, database engines, and firmware roles require engineers who avoid buffer overflows, double frees, and dangling pointers without relying on a runtime garbage collector.",
    targetAudience:
      "Embedded Firmware Engineers, OS/Kernel candidates, Hardware/Driver developers, and CS students learning low-level programming.",
    keyTakeaways: [
      "Always pair pointer discussions cleanly with memory lifetime (automatic stack vs manual heap vs static `.bss`/`.data`).",
      "Recognize Undefined Behavior traps explicitly: signed integer overflow, out-of-bounds indexing, dangling pointers, and uninitialized reads.",
      "Know the 4 build phases: Preprocessing -> Compilation -> Assembly -> Linking (`extern` vs `static`).",
    ],
    practiceTip: "When discussing `malloc`, always mention checking for `NULL`, tracking exact ownership/free responsibility, and avoiding `sizeof(ptr)` vs `sizeof(*ptr)` mistakes.",
    prepLevels: [
      { level: "Beginner", focus: "Understand pointers (`&`, `*`), arrays decaying to pointers, `sizeof` differences, and null-terminated `char*` strings." },
      { level: "Fresher / Student", focus: "Trace stack frames, `malloc`/`calloc`/`realloc`/`free`, `strcpy` vs `snprintf` bounds, and `struct` vs `union`." },
      { level: "Intermediate", focus: "Explain `const int *` vs `int * const`, `static` linkage vs duration, function pointer callbacks, and struct padding." },
      { level: "Experienced", focus: "Audit double-free, use-after-free, buffer overflows, `volatile` MMIO hardware registers, and `restrict` aliasing." },
      { level: "Advanced", focus: "Analyze ELF segments (`.text`, `.rodata`, `.data`, `.bss`), alignment/endianness portability, Valgrind/ASan instrumentation, and lock-free atomics (`<stdatomic.h>`)." },
    ],
    moduleSubtopics: {
      "pointers-and-memory-management": ["Pointer arithmetic scaling", "`const` qualifier reading right-to-left", "Dangling pointers"],
      "arrays-strings-and-structures": ["Array-to-pointer decay", "Struct padding & alignment", "Safe bounded `snprintf`"],
      "dynamic-memory-allocation": ["`malloc` vs `calloc` zero-init", "`realloc` temporary pointer trap", "Heap fragmentation"],
      "preprocessor-and-compilation": ["Header guards & ODR", "Macro side-effects (`#define SQR(x)`)", "Static vs dynamic linking"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `malloc` and `calloc`, and explain why assigning `p = realloc(p, new_size)` directly leaks memory on failure.",
        answer: "`malloc(size)` allocates uninitialized bytes quickly, whereas `calloc(n, elem_size)` computes `n * elem_size` (often checking overflow) and zero-initializes memory. Overwriting `p = realloc(p, new_size)` directly loses the only pointer to the original block if `realloc` returns `NULL`, leaking all existing data.",
        explanation: "Always capture `void *tmp = realloc(p, new_size)` first, check `if (tmp != NULL)`, and only then assign `p = tmp`.",
        practicalExample: "In a growing network buffer handler running out of RAM cleanly under load, keeping `p` intact lets cleanup paths flush/free existing allocations rather than leaking.",
        codeExample: {
          language: "c",
          title: "Safe realloc Failure Guard",
          code: `void *tmp = realloc(buf, new_cap);
if (!tmp) {
    free(buf);   // original pointer still intact!
    return -1;
}
buf = tmp;`,
        },
        followUps: ["What bug hides inside `#define SQUARE(x) x * x` called as `SQUARE(a + 1)`?", "How does `sizeof(arr)` behave inside a function taking `int arr[]`?"],
      },
      {
        difficulty: "Medium",
        question: "Why does `struct { char a; int b; char c; }` occupy 12 bytes instead of 6 bytes on typical 64-bit x86/ARM targets?",
        answer: "CPUs access 4-byte `int` fields efficiently when aligned on 4-byte address boundaries, so the compiler inserts 3 padding bytes after `char a` and 3 trailing padding bytes after `char c` so an array of structs aligns cleanly to 4-byte multiples (12 bytes total).",
        explanation: "Reordering members largest-to-smallest (`int b; char a; char c;`) shrinks total size to 8 bytes with zero attribute hacks.",
        practicalExample: "Packing millions of telemetry packet headers largest-member-first saves gigabytes of RAM and fits more elements per 64-byte L1 cache line.",
        followUps: ["Why can `#pragma pack(1)` degrade CPU performance or trap on strict-alignment embedded cores?", "Why does `memcmp` on structs fail equality checks even when all fields match?"],
      },
      {
        difficulty: "Medium",
        question: "Contrast the meanings of the `static` keyword across local variables, global variables/functions, and `const volatile` in C.",
        answer: "`static` inside a function gives a variable static storage duration retaining its value across calls while keeping block scope; `static` at file scope gives internal linkage hiding symbols from other translation units during linking. Meanwhile `const` enforces read-only contracts and `volatile` forbids the compiler from caching hardware-mutated reads in registers.",
        explanation: "Importantly, `volatile` prevents compiler optimizations—it does NOT provide multi-thread atomic synchronization or CPU memory fences.",
        practicalExample: "Declaring an ISR hardware status flag `volatile uint32_t *status_reg` ensures each loop iteration re-reads the physical MMIO register rather than hoisting it out as loop-invariant.",
        followUps: ["Can a pointer legally be BOTH `const` and `volatile` (`const volatile uint32_t *reg`)?", "Why might returning the address of a non-static local array cause stack corruption?"],
      },
      {
        difficulty: "Hard",
        question: "Why is `memcpy` strictly safer than casting `*(uint32_t*)&float_val` for type punning in ISO C?",
        answer: "Reading a `float` object through an unrelated `uint32_t*` pointer violates C's Strict Aliasing rule (Section 6.5), allowing optimizing compilers (`-O2`) to assume the two pointers never alias and reorder or eliminate stores unpredictably. `memcpy` (or a `union` in C99+) compiles down to zero-overhead register moves safely.",
        explanation: "Modern GCC and Clang recognize 4-byte `memcpy(&u, &f, 4)` and emit a single `movd` instruction without calling any library function.",
        practicalExample: "Classic fast inverse square root pointer casts break under GCC `-O3` strict aliasing unless rewritten with `memcpy`.",
        followUps: ["Why can `char*` legally alias any object type in C?", "What does the C99 `restrict` pointer qualifier promise the optimizer?"],
      },
      {
        difficulty: "Hard",
        question: "Compare ELF sections `.text`, `.rodata`, `.data`, `.bss`, Stack, and Heap inside a running Linux C process.",
        answer: "`.text` holds read-execute machine instructions; `.rodata` holds read-only string literals and constants; `.data` holds initialized globals/statics stored in the binary; `.bss` holds zero-initialized globals occupying zero disk space until zero-mapped by the OS; Stack grows per thread for automatic call frames; Heap grows dynamically via `malloc`/`brk`/`mmap`.",
        explanation: "Trying to modify `'hello'` (`char *s = \"hello\"; s[0] = 'H';`) triggers SIGSEGV because string literals live in read-only `.rodata` pages.",
        practicalExample: "Allocating a 50 MB zeroed global static array barely bloats executable disk size because `.bss` records only size metadata.",
        followUps: ["Why does large `malloc()` (>128 KB in glibc) switch from `brk()` heap extension to `mmap()`?", "How does AddressSanitizer (ASan) catch stack use-after-return or heap out-of-bounds bugs?"],
      },
      {
        difficulty: "Expert",
        question: "Why is signed integer overflow Undefined Behavior in C, and how does checking `if (a + b < a)` fail to catch it cleanly?",
        answer: "In C, signed arithmetic overflow invokes Undefined Behavior, meaning the compiler is permitted to assume signed overflow never occurs and literally optimize away `if (a + 100 < a)` as permanently false. Avoid overflow BEFORE computing (`if (a > INT_MAX - b)` or use `ckd_add` in C23 / unsigned arithmetic where defined).",
        explanation: "Security bounds checks written post-addition routinely get dead-code-eliminated by GCC/Clang under `-O2`, exposing buffer allocation integer wrap bugs.",
        practicalExample: "Checking `if (count > SIZE_MAX / sizeof(Item)) return ERR;` before allocating prevents 32-bit wrap-around into tiny heap buffers.",
        followUps: ["Why is unsigned arithmetic wrap-around well-defined modulo `2^N` while signed isn't?", "How does `-fwrapv` vs UBSan address overflow during builds vs CI tests?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover C pointers and memory bugs?", answer: "Yes. Modules cover pointers, dynamic allocation, struct alignment, undefined behavior, preprocessor linking, and data structures." },
      { question: "Is C track helpful for embedded and systems roles?", answer: "Yes—MMIO `volatile`, strict aliasing, ELF memory segments, and allocation bounds are core embedded and OS interview topics." },
      { question: "Can I practice C questions for campus placements?", answer: "Yes, select Entry level for pointers, arrays, strings, recursion, and stack/heap questions." },
      { question: "Are ideal model answers and code examples provided?", answer: "Yes, both on this page and inside the PrepSpaces post-interview rubric report." },
      { question: "Can I try Question 1 without creating an account?", answer: "Yes. Start Question 1 free right away in browser Voice or Text mode." },
    ],
  },

  "/ai-interview/programming/cpp": {
    directAnswer:
      "C++ programming interviews emphasize zero-overhead abstractions and modern C++11–20 ownership semantics: RAII, `unique_ptr` vs `shared_ptr` control blocks, move semantics (`std::move`, rvalue references, Rule of 0/5), virtual table dispatch & virtual destructors, STL complexity guarantees, and thread safety.",
    definition:
      "This C++ track covers 8 modules across Modern C++ fundamentals, OOP inheritance/vtables, memory & RAII smart pointers, STL containers & templates, move semantics, multithreading, and low-latency optimization.",
    whyImportant:
      "Systems, gaming, HFT, graphics, browser engines, and AI runtime teams (like PyTorch/CUDA backends) demand complete precision around lifetimes, iterator invalidation, and copy elision.",
    targetAudience:
      "C++ Systems Engineers, Game Engine/Graphics developers, Low-Latency Trading candidates, and Competitive Programmers transitioning to production C++.",
    keyTakeaways: [
      "Follow Rule of Zero via RAII (`unique_ptr`, `vector`, `string`); when managing raw handles manually, enforce Rule of Five.",
      "Always declare base class destructors `virtual` whenever deleting derived instances polymorphically.",
      "Remember `std::move` doesn't move anything—it merely casts an lvalue to an rvalue reference enabling move constructors.",
    ],
    practiceTip: "Compare `std::make_shared` vs `new + shared_ptr` cleanly (single allocation vs weak_ptr memory holdback) to stand out on memory questions.",
    prepLevels: [
      { level: "Beginner", focus: "Understand pointers vs references, classes, `const` correctness, `std::vector` vs raw arrays, and constructors/destructors." },
      { level: "Fresher / Student", focus: "Explain polymorphism/vtables, virtual destructors, STL time complexities (`unordered_map` vs `map`), and basic `unique_ptr`." },
      { level: "Intermediate", focus: "Master RAII, `shared_ptr` + `weak_ptr` cycle breaking, rvalue `T&&` move semantics, and iterator invalidation rules." },
      { level: "Experienced", focus: "Apply Rule of 0/5, `std::atomic` memory orders, template SFINAE / C++20 Concepts, NRVO copy elision, and `std::string_view` lifetimes." },
      { level: "Advanced", focus: "Optimize cache-friendly data-oriented structures, lock-free ring buffers, small-buffer optimization, and `std::jthread`/coroutines." },
    ],
    moduleSubtopics: {
      "smart-pointers-and-raii": ["`unique_ptr` zero overhead", "`shared_ptr` control block atomic refcount", "`weak_ptr` cache/cycle breaking"],
      "modern-cpp-features": ["Rvalue move & forwarding refs", "Constexpr & concepts", "`string_view` dangling hazards"],
      "stl-and-templates": ["`vector` reallocation invalidation", "`emplace_back` vs `push_back`", "Open addressing vs node-based maps"],
      "performance-and-optimization": ["RVO/NRVO elision", "False sharing `hardware_destructive_interference_size`", "Virtual call devirtualization"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why must a C++ base class intended for polymorphic use declare a `virtual` destructor?",
        answer: "If a base pointer (`Base *p = new Derived()`) deletes an object without a `virtual` destructor, C++ invokes `~Base()` statically instead of dynamically dispatching `~Derived()`, skipping derived-class member destructors and leaking resources via Undefined Behavior.",
        explanation: "Declaring `virtual ~Base() = default;` inserts the destructor into the vtable so deletion dispatches down to the dynamic runtime type first.",
        practicalExample: "Storing heterogeneous plugin handlers inside `std::vector<std::unique_ptr<Handler>>` corrupts buffers cleanly unless `Handler` provides a `virtual` destructor.",
        followUps: ["When can making a small non-polymorphic struct's destructor `virtual` hurt performance?", "What happens if a virtual function is called inside a base constructor?"],
      },
      {
        difficulty: "Medium",
        question: "Compare `std::unique_ptr`, `std::shared_ptr`, and `std::weak_ptr`, and explain why `std::make_shared` is usually preferred.",
        answer: "`unique_ptr` enforces sole zero-overhead ownership (move-only, deletes on scope exit); `shared_ptr` maintains thread-safe atomic reference counting across owners; `weak_ptr` observes a `shared_ptr` without owning it, breaking parent-child cycles. `std::make_shared<T>` combines object and control-block allocation into one contiguous heap call.",
        explanation: "One nuanced trade-off: with `make_shared`, the whole combined memory block stays reserved until the last `weak_ptr` expires, even after strong refs hit zero.",
        practicalExample: "Using `weak_ptr` for observer callbacks or parent pointers inside doubly-linked tree objects prevents permanent memory leaks.",
        codeExample: {
          language: "cpp",
          title: "RAII Smart Pointers Breaking Cycles",
          code: `struct Node {
    std::shared_ptr<Node> next;   // owns child
    std::weak_ptr<Node> parent;   // avoids strong reference cycle!
};
auto root = std::make_shared<Node>(); // 1 single allocation for T + control block`,
        },
        followUps: ["Why can `shared_ptr` copying become a multi-core bottleneck in tight loops?", "How does passing `const unique_ptr<T>&` vs `T*` signal ownership cleanly?"],
      },
      {
        difficulty: "Medium",
        question: "What does `std::move` actually do at compile time vs runtime, and why should moved-from objects stay valid?",
        answer: "`std::move` emits zero machine instructions—it is strictly an unconditional cast (`static_cast<T&&>`) turning an lvalue into an rvalue xvalue so overload resolution picks a move constructor or move-assignment operator, which steals heap pointers cleanly while leaving the source in a valid, destructible (typically empty) state.",
        explanation: "Even after stealing resources, the moved-from variable's destructor STILL runs at scope exit, so its internal pointers must be nulled cleanly.",
        practicalExample: "Notice calling `std::move(constObj)` silently falls back to *copying* if `T` has a `const T&` copy constructor because `const T&&` cannot bind to `T&&`!",
        followUps: ["Why should you NOT `return std::move(local_var);` in modern C++?", "Explain universal/forwarding references (`T&&`) with `std::forward`."],
      },
      {
        difficulty: "Hard",
        question: "Why does `std::vector::push_back` invalidate pointers and references to ALL existing elements, whereas `std::deque` or `std::list` behave differently?",
        answer: "When `std::vector` grows past `.capacity()`, it allocates a new contiguous heap buffer, moves/copies all elements into the new address, and frees the old buffer—invalidating every pointer, reference, and iterator. `std::list` allocates nodes separately so pointers remain stable on insert; `std::deque` keeps pointers stable on front/back push (while invalidating iterators).",
        explanation: "Calling `.reserve(n)` upfront prevents repeated exponential reallocations and keeps iterators valid while `size < capacity`.",
        practicalExample: "Keeping a pointer `&vec[0]` across later `.push_back()` calls creates subtle dangling-pointer memory corruption in production loops.",
        followUps: ["Why must move constructors be marked `noexcept` for `std::vector` reallocation to move instead of copying?", "Compare `std::unordered_map` separate-chaining cache misses against flat open-addressed hash maps."],
      },
      {
        difficulty: "Hard",
        question: "Compare C++ virtual dispatch overhead against compile-time static polymorphism via templates / CRTP / C++20 Concepts.",
        answer: "Virtual functions resolve dynamically at runtime through a `vptr -> vtable` pointer indirection (preventing inlining unless devirtualized and hurting instruction prefetch if types alternate), whereas template polymorphism / CRTP / Concepts bind exact concrete functions at compile time enabling full inlining and zero vtable storage per object.",
        explanation: "Dynamic dispatch shines cleanly when loading plugins or runtime heterogeneous UI nodes; static templates fit tight inner computational kernels.",
        practicalExample: "In an HFT order book parser running billions of ticks, replacing virtual `IOrderHandler` per tick with a C++20 Concept template saves nanosecond branch mispredictions and permits SIMD optimization.",
        followUps: ["How does `std::variant` + `std::visit` enable closed-set polymorphism without heap allocations?", "What downsides do heavy template codebases introduce for compile times and binary bloat?"],
      },
      {
        difficulty: "Expert",
        question: "Why does `std::string_view` pose dangerous dangling bugs when returned from helpers or bound to temporaries?",
        answer: "`std::string_view` stores only a non-owning `(const char*, size_t)` span without extending underlying memory lifetime. Returning a `string_view` pointing to a temporary `std::string` created inside a helper leaves a dangling pointer immediately upon function return.",
        explanation: "Safe rule: accept `std::string_view` as read-only function parameters, and avoid returning `string_view` unless lifetime visibly outlives the call (e.g., string literal or field of `this`).",
        practicalExample: "`std::string_view sv = std::string(\"abc\") + \"def\";` destroys the temporary string immediately at the semicolon, leaving `sv` dangling!",
        followUps: ["Also: why is `sv.data()` NOT guaranteed to be null-terminated for C APIs like `printf`/`fopen`?", "Compare `std::span<T>` safety across contiguous containers."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces C++ interview cover C++11–20 smart pointers and move semantics?", answer: "Yes. Modules cover RAII, `unique_ptr`/`shared_ptr`, move semantics, STL internals, multithreading, and optimization." },
      { question: "Is this helpful for game dev, systems, and quant/HFT roles?", answer: "Yes, vtables, vector reallocation/noexcept moves, cache locality, and dangling `string_view` hazards directly reflect production C++ loops." },
      { question: "Should I pair C++ with DSA interviews?", answer: "Yes—try /ai-interview/specializations/data-structures-algorithms or /competitive-programming alongside C++." },
      { question: "Can I practice without a mic or webcam?", answer: "Yes. Text-Only Mode lets you type complete explanations and get instant 0–100 scoring." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, start Question 1 immediately without registration." },
    ],
  },

  "/ai-interview/programming/csharp": {
    directAnswer:
      "C# programming interviews examine .NET CLR internals and modern high-throughput features: `async`/`await` state machines and `ConfigureAwait`, ValueTask vs Task allocations, `Span<T>` zero-copy slicing, LINQ deferred execution (`IEnumerable` vs `IQueryable`), generics vs boxing, and generational GC.",
    definition:
      "This C# track covers 8 modules spanning types and value vs reference semantics, OOP/interfaces, LINQ, delegates/events, async/await concurrency, CLR garbage collection, and modern C# records/Span.",
    whyImportant:
      "Senior .NET engineers must avoid sync-over-async threadpool starvation (`.Result`/`.Wait()`), EF Core client-side `IEnumerable` pulls, and Large Object Heap fragmentation.",
    targetAudience:
      ".NET / ASP.NET Core Developers, Enterprise Backend Engineers, Unity/C# developers, and candidates targeting Microsoft-stack roles.",
    keyTakeaways: [
      "Understand LINQ deferred execution: `IEnumerable<T>` filters in C# memory while `IQueryable<T>` translates expressions into SQL.",
      "Never block `.Result` or `.Wait()` on async Tasks under synchronization contexts—await end-to-end or avoid `async void` outside event handlers.",
      "Use `Span<T>` / `ReadOnlyMemory<T>` to parse strings/buffers without allocating intermediate substrings on the Gen0 heap.",
    ],
    practiceTip: "Pair C# internals cleanly with our ASP.NET Core interview track (/ai-interview/backend/aspnet-core).",
    prepLevels: [
      { level: "Beginner", focus: "Learn `class` vs `struct`, boxing/unboxing, `String` vs `StringBuilder`, and nullable reference types." },
      { level: "Fresher / Student", focus: "Explain OOP interfaces vs abstract classes, `List<T>` vs `Dictionary`, LINQ `Where`/`Select`, and `try/catch/using`." },
      { level: "Intermediate", focus: "Compare `IEnumerable` vs `IQueryable`, `record` value equality, `Action`/`Func` closures, and async/await flow." },
      { level: "Experienced", focus: "Diagnose `Task.Result` deadlocks, `ValueTask` pooling, `IDisposable`/`IAsyncDisposable`, and CLR Gen0/Gen1/Gen2/LOH." },
      { level: "Advanced", focus: "Apply `Span<T>`/`Memory<T>`, Server vs Workstation GC, ArrayPool reuse, source generators, and ThreadPool starvation alerts." },
    ],
    moduleSubtopics: {
      linq: ["Deferred execution & double enumeration", "`IEnumerable` vs `IQueryable` EF translation", "GroupBy vs ToLookup"],
      "async-await-and-multithreading": ["Compiler state machine rewrite", "`ValueTask` hot-path caching", "CancellationToken propagation"],
      "clr-and-garbage-collection": ["SOH Gen0/1/2 vs LOH (>85 KB)", "IDisposable finalizer suppression", "Span<T> stack safety"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `class` and `struct` in C# across heap vs stack allocation, copying, and boxing.",
        answer: "`class` defines a reference type stored on the managed heap whose variables hold references, whereas `struct` defines a value type copied by value inline (inside stack frames, arrays, or enclosing classes). Casting a `struct` to `object` or an interface boxes it onto the heap, triggering GC allocation overhead.",
        explanation: "Struct fields live inside the parent heap object if embedded in a class—so 'structs always live on the stack' is an incomplete myth!",
        practicalExample: "Passing a huge mutable 200-byte `struct` by value copies 200 bytes per call; keep structs small, `readonly struct`, or pass with `in`.",
        followUps: ["How does a `record struct` differ from a `record class`?", "How does boxing break equality or performance in non-generic `ArrayList`?"],
      },
      {
        difficulty: "Medium",
        question: "Explain the practical difference between `IEnumerable<T>` and `IQueryable<T>` when querying a database in LINQ.",
        answer: "`IEnumerable<T>` executes delegates in-memory over fetched objects, whereas `IQueryable<T>` builds an Expression Tree translated by providers like EF Core into native SQL (`WHERE`, `ORDER BY`, `TAKE`) executed inside the database server before network transfer.",
        explanation: "Calling `.AsEnumerable()` or `.ToList()` too early forces the database to stream an entire table over the wire so C# filters rows slowly in RAM.",
        practicalExample: "Filtering `.Where(u => u.IsActive)` on `IQueryable<User>` generates `WHERE IsActive = 1`; evaluating it on `IEnumerable` pulls 1M inactive rows first.",
        followUps: ["What causes 'multiple enumeration' bugs on deferred `IEnumerable<T>` chains?", "When do custom C# helper methods throw translation errors inside `IQueryable`?"],
      },
      {
        difficulty: "Medium",
        question: "Why should `async void` be avoided except for top-level UI event handlers, and why can calling `.Result` deadlock threads?",
        answer: "`async void` methods cannot be awaited and catch exceptions directly on the caller's thread—unhandled exceptions crash the process rather than capturing onto a `Task`. Blocking `.Result` or `.Wait()` ties up an OS ThreadPool thread waiting on a continuation that may need that same captured `SynchronizationContext` or exhausted ThreadPool to finish.",
        explanation: "Even in ASP.NET Core (no SynchronizationContext), blocking sync-over-async exhausts ThreadPool workers during spikes because slow hill-climbing thread creation stalls throughput.",
        practicalExample: "Calling `httpClient.GetStringAsync(url).Result` in a high-concurrency API causes ThreadPool starvation 503 timeouts cleanly resolved by `await`.",
        followUps: ["When is `ConfigureAwait(false)` essential in library code vs unnecessary in ASP.NET Core?", "Why should `CancellationToken` always flow from HTTP controller to DB queries?"],
      },
      {
        difficulty: "Hard",
        question: "How does `Span<T>` eliminate heap allocations during string/binary parsing, and why can't `Span<T>` be a field on a `class` or cross an `await`?",
        answer: "`Span<T>` is a `ref struct` wrapping a managed pointer + length that slices arrays, strings, or stack memory with zero heap copies. Because keeping interior managed pointers across async heap state machines or class fields breaks GC tracking guarantees, the C# compiler confines `Span<T>` strictly to the execution stack.",
        explanation: "When parsing across an `await` boundary is needed, use `Memory<T>` / `ReadOnlyMemory<T>` (heap-storable wrapper that hands out `.Span` synchronously).",
        practicalExample: "Parsing comma-separated metrics with `\"a,b,c\".AsSpan()` slices numbers without creating millions of temporary `string` substrings on Gen0.",
        codeExample: {
          language: "csharp",
          title: "Zero-Allocation ReadOnlySpan Parsing",
          code: `int SumPair(ReadOnlySpan<char> csvLine) {
    int comma = csvLine.IndexOf(',');
    return int.Parse(csvLine.Slice(0, comma))
         + int.Parse(csvLine.Slice(comma + 1));
}`,
        },
        followUps: ["How does `Memory<T>` pair cleanly with `Span<T>` inside async pipelines?", "How does `ArrayPool<byte>.Shared` reduce LOH Gen2 collections?"],
      },
      {
        difficulty: "Hard",
        question: "Describe .NET CLR generational Garbage Collection (Gen0, Gen1, Gen2, LOH) and finalization pitfalls.",
        answer: "Most objects die young, so CLR allocates in Gen0, runs fast stop-the-world ephemeral collections promoting survivors to Gen1 and long-lived objects to Gen2, and routes allocations >= 85,000 bytes straight to the Large Object Heap (LOH) which avoids frequent compaction. Classes with `~Finalizer()` survive an extra GC cycle in the finalizer queue unless `.Dispose()` calls `GC.SuppressFinalize(this)`.",
        explanation: "Repeatedly allocating >85 KB arrays without `ArrayPool` triggers frequent expensive full Gen2/LOH collections.",
        practicalExample: "Always wrap unmanaged streams/DB connections with `using` (`IDisposable`) rather than relying on GC finalizers to close sockets.",
        followUps: ["How does Pinned Object Heap (POH) prevent pinned buffers from fragmenting Gen0/Gen2?", "Compare Workstation GC vs Server GC on multi-core containers."],
      },
      {
        difficulty: "Expert",
        question: "When should an API return `ValueTask<T>` instead of `Task<T>`, and what strict consumption rules apply?",
        answer: "Return `ValueTask<T>` when an operation completes synchronously on most calls (e.g., reading from an in-memory cache or buffered socket) to avoid allocating a `Task<T>` object on the heap. Callers MUST await a `ValueTask<T>` at most once and never share it concurrently—pooled backing sources reuse state immediately afterward.",
        explanation: "Converting `ValueTask<T>` with `.AsTask()` allows safe multi-await if needed, while everyday CRUD async methods should keep simpler `Task<T>`.",
        practicalExample: "Buffered `Stream.ReadAsync()` and `ChannelReader<T>.WaitToReadAsync()` leverage `ValueTask` to hit millions of cached ops/sec with minimal GC pause.",
        followUps: ["Why can awaiting a `ValueTask` twice corrupt `IValueTaskSource` pooled state?", "How does `IAsyncEnumerable<T>` stream paged database/API results cleanly?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Modern C# (.NET 8/9) features?", answer: "Yes, questions include LINQ, async/await, ValueTask, Span<T>, records, and CLR generational GC." },
      { question: "Should I also take the ASP.NET Core interview?", answer: "Yes, pair C# language prep with /ai-interview/backend/aspnet-core for full .NET full-stack/backend interviews." },
      { question: "Is Question 1 free before login?", answer: "Yes. Answer Question 1 free right away in browser Voice or Text Mode." },
      { question: "Can I type code-architecture explanations without a mic?", answer: "Yes, click Use text instead to run the mock silently." },
      { question: "How long is one C# mock sprint?", answer: "3 focused questions (~3 min), with Keep going up to 7 questions and full 0–100 (0–4) rubric feedback." },
    ],
  },

  "/ai-interview/programming/javascript": {
    directAnswer:
      "JavaScript interviews probe runtime behavior underneath frameworks: lexical closures and scope chains, the event loop's microtask (`Promise`) vs macrotask (`setTimeout`) priority, prototypal inheritance, `this` binding rules, `var`/`let`/`const` Temporal Dead Zone, and debouncing/throttling.",
    definition:
      "This JavaScript track covers 8 structured modules spanning execution contexts, closures & hoisting, prototypes, DOM events & propagation, Promises/async-await, event loop queues, ES6+ modules, and V8 memory leaks.",
    whyImportant:
      "Frontend, Node.js, and Full-Stack panels routinely test vanilla JS execution order puzzles and closure memory bugs regardless of whether the role uses React, Vue, or Next.js.",
    targetAudience:
      "Frontend Engineers, Full-Stack JS/Node Developers, React/Vue/Angular candidates, and freshers prepping for JS screening rounds.",
    keyTakeaways: [
      "Microtask queue (`Promise.then`, `queueMicrotask`, `MutationObserver`) drains COMPLETELY after the call stack empties before the next macrotask (`setTimeout`) or repaint.",
      "Arrow functions never create their own `this` or `arguments`—they capture `this` lexically from their enclosing scope.",
      "Prevent detached DOM closures, uncleared `setInterval` timers, and dangling window event listeners from leaking heap memory.",
    ],
    practiceTip: "When given an async ordering question, trace line-by-line across three buckets aloud: Call Stack -> Microtask Queue -> Macrotask Queue.",
    prepLevels: [
      { level: "Beginner", focus: "Master `==` vs `===`, `let`/`const` block scope, truthy/falsy coercion, array `map`/`filter`/`reduce`, and JSON." },
      { level: "Fresher / Student", focus: "Trace hoisting vs Temporal Dead Zone, closures inside loops, `this` binding (`call`/`apply`/`bind`), and Promise chains." },
      { level: "Intermediate", focus: "Order mixed sync / `Promise.then` / `setTimeout` outputs, event bubbling/delegation, and debounce vs throttle." },
      { level: "Experienced", focus: "Explain prototypal `Object.create` delegation, `Promise.all`/`allSettled`/`race`/`any`, `WeakMap`/`WeakSet`, and CORS." },
      { level: "Advanced", focus: "Audit V8 hidden classes / inline caching, detached DOM leak debugging in DevTools Heap Snapshots, and structuredClone vs SharedArrayBuffer." },
    ],
    moduleSubtopics: {
      "scope-closures-and-hoisting": ["TDZ with `let`/`const`", "Closure lexical environment capture", "`this` call-site rules"],
      "objects-and-prototypes": ["`__proto__` vs `.prototype` chain", "`class` syntax sugar", "`Object.assign` vs `structuredClone`"],
      "event-loop-and-asynchronous-programming": ["Call stack + Web APIs", "Microtask drain starvation", "Async/await error boundaries"],
      "performance-and-memory-management": ["Mark-and-sweep reachability", "Detached DOM reference leaks", "Event delegation"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "What is the Temporal Dead Zone (TDZ), and how does hoisting differ between `var`, `let`, and `const`?",
        answer: "All three declarations hoist within their scope, but `var` is initialized to `undefined` right away (function-scoped), whereas `let` and `const` remain uninitialized inside the Temporal Dead Zone from block start until evaluation—throwing a `ReferenceError` if accessed early.",
        explanation: "TDZ catches bugs immediately instead of silently feeding `undefined` into expressions.",
        practicalExample: "Checking `typeof undeclaredVar` safely returns `'undefined'`, while `typeof x` inside `let x`'s TDZ throws a `ReferenceError`.",
        followUps: ["What happens when changing properties on a `const user = { name: 'A' }` object?", "Why are `function foo() {}` declarations hoisted differently from `const foo = () => {}`?"],
      },
      {
        difficulty: "Medium",
        question: "Trace the exact console output order: sync `log('1')`, `setTimeout(() => log('2'), 0)`, `Promise.resolve().then(() => log('3'))`, sync `log('4')`.",
        answer: "The exact output is `1`, `4`, `3`, `2`. Synchronous code runs on the Call Stack first (`1`, `4`), then the Event Loop drains the entire Microtask Queue (`3`) before picking the next Macrotask callback (`2`).",
        explanation: "Because microtasks run to exhaustion before returning control to timers or rendering, recursive microtask chains can freeze UI frames (`starvation`), unlike yielding via `setTimeout`.",
        practicalExample: "Queueing heavy state updates inside recursive `Promise.resolve().then(...)` blocks clicks and painting until the loop stops.",
        codeExample: {
          language: "javascript",
          title: "Call Stack -> Microtask -> Macrotask Order",
          code: `console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
// Output: 1, 4, 3, 2`,
        },
        followUps: ["How does `async/await` desugar over Promise microtasks?", "Compare `Promise.all` vs `Promise.allSettled` vs `Promise.any`."],
      },
      {
        difficulty: "Medium",
        question: "Explain how JavaScript closures work and why `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` prints `3, 3, 3`.",
        answer: "A closure bundles a function with references to its lexical enclosing variables. Using `var i` creates ONE function-scoped variable shared by all three delayed callbacks—printing `3` when timers fire; switching `var` to block-scoped `let i` gives each loop iteration a fresh lexical binding (`0, 1, 2`).",
        explanation: "Closures enable data privacy (module counters), currying, and React hooks, though keeping unnecessary heavy objects captured in outer closures prevents garbage collection.",
        practicalExample: "React event handlers stale-closing over old `count` state happen because functions created during Render #1 still point to Render #1's lexical constants.",
        followUps: ["How do you intentionally fix a stale closure inside `useEffect`?", "Why did pre-ES6 code wrap `for (var i...)` in an IIFE?"],
      },
      {
        difficulty: "Hard",
        question: "Compare debouncing and throttling with real UI use cases.",
        answer: "Debouncing postpones executing a handler until `delay` ms pass with NO new events (resetting the timer on every keystroke—ideal for autocomplete search API calls), whereas throttling guarantees execution at most once per `interval` ms during continuous activity (ideal for scroll progress or resize handlers).",
        explanation: "Always clear pending debounce timers during component unmount or preserve `AbortController` cleanup so late network responses never overwrite newer inputs.",
        practicalExample: "An e-commerce search box debounced at 300ms sends 1 API call when typing `'keyboard'`, whereas infinite scroll throttled at 150ms checks viewport distance smoothly.",
        followUps: ["What happens when an older un-aborted fetch finishes AFTER a newer search query?", "Compare `AbortController` cancellation vs ignoring stale responses."],
      },
      {
        difficulty: "Hard",
        question: "Explain the four rules determining `this` value in JavaScript and how arrow functions break those rules.",
        answer: "Standard functions resolve `this` dynamically at call time by priority: 1) `new` binding (newly constructed object), 2) explicit `call`/`apply`/`bind`, 3) implicit method receiver (`obj.fn()`), 4) default global/`undefined` (strict mode). Arrow functions have NO dynamic `this`—they permanently capture enclosing lexical `this` at creation.",
        explanation: "Extracting `const fn = obj.method; fn()` strips implicit receiver `obj` cleanly, defaulting `this` to `undefined` in ES modules / strict mode.",
        practicalExample: "Passing `this.handleClick` directly into a DOM event listener loses class instance binding unless bound (`this.handleClick.bind(this)`) or defined as a class arrow field.",
        followUps: ["Why can't arrow functions be invoked with `new`?", "How does `bind()` precedence compare with `call()`?"],
      },
      {
        difficulty: "Expert",
        question: "What causes 'detached DOM tree' memory leaks in long-lived SPAs, and how do `WeakMap` and `FinalizationRegistry` help?",
        answer: "Removing a DOM subtree from the document still leaves its DOM nodes and heavy JS objects pinned in memory if any global cache, closure, or forgotten listener holds a JavaScript reference to any node inside that subtree. `WeakMap`/`WeakSet` hold weak references to object keys so garbage collection can reclaim detached nodes automatically when no strong references remain.",
        explanation: "Inspecting Chrome DevTools Memory Heap Snapshots filtered by `'Detached'` immediately catches leaked widgets across SPA route changes.",
        practicalExample: "Attaching private DOM element metadata via `new WeakMap()` instead of caching `[domElement, metadata]` in a global `Map` prevents memory leaks once elements unmount.",
        followUps: ["Why can't you iterate keys inside a `WeakMap`?", "How do `AbortController` signals simplify removing multiple DOM event listeners cleanly on unmount?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Event Loop and Closure interview puzzles?", answer: "Yes, plus we have dedicated module pages for Event Loop & Async and Closures & Scope." },
      { question: "Does this track help both Frontend and Node.js candidates?", answer: "Yes, core JS execution, Promises, prototypes, and memory management are tested identically across browser and Node.js roles." },
      { question: "Can I review written JavaScript concepts beforehand?", answer: "Yes, read /concepts/frontend/javascript-closures and other web concepts free." },
      { question: "Is Question 1 available without login?", answer: "Yes. Answer Question 1 free right away in Voice or Text-Only Mode." },
      { question: "Are ideal model explanations included?", answer: "Yes, your 0–100 (0–4) rubric scorecard highlights covered points, missed concepts, and ideal model answers." },
    ],
  },

  "/ai-interview/programming/typescript": {
    directAnswer:
      "TypeScript interviews focus on turning structural types into bug prevention at compile time: `unknown` vs `any` vs `never`, discriminated unions and exhaustiveness checking, generics (`keyof`, `extends`, `infer`), utility types (`Partial`, `Pick`, `Omit`, `Record`), type guards, and avoiding runtime assumptions after type erasure.",
    definition:
      "This TypeScript track covers 7 modules spanning structural typing, interfaces vs type aliases, generics, type narrowing, mapped/conditional utility types, advanced inference, and React/Node type patterns.",
    whyImportant:
      "Teams reject TypeScript candidates who sprinkle `: any` or unsafe `as Foo` casts across API boundaries without validating external JSON payloads or modeling state machines cleanly.",
    targetAudience:
      "Frontend React/Next.js/Angular engineers, Node.js/Deno/Bun backend engineers, and full-stack developers scaling large monorepos.",
    keyTakeaways: [
      "Remember TypeScript types erase completely at runtime—validate external API responses via Zod/type predicates rather than trusting `as MyDto` assertions.",
      "Prefer `unknown` over `any` for untyped inputs so the compiler forces explicit narrowing before usage.",
      "Model async UI or API states with Discriminated Unions (`{ status: 'loading' } | { status: 'error'; error: Error } | { status: 'success'; data: T }`) to eliminate impossible boolean combinations.",
    ],
    practiceTip: "When discussing utility types or generics, name exact concrete errors caught at compile time (like exhaustive `never` checks when adding a new union variant).",
    prepLevels: [
      { level: "Beginner", focus: "Learn primitive annotations, arrays/tuples, `interface` vs `type`, optional properties, and strict `strictNullChecks`." },
      { level: "Fresher / Student", focus: "Explain `unknown` vs `any`, union/intersection types, basic generics `<T>`, and `typeof`/`instanceof` narrowing." },
      { level: "Intermediate", focus: "Build Discriminated Unions with exhaustive `never` switch checks, `keyof T`, `Partial`/`Pick`/`Omit`, and `is` type predicates." },
      { level: "Experienced", focus: "Write mapped types, conditional types (`T extends U ? X : Y`), `infer` extraction (`ReturnType<F>`), and typed React/API generics." },
      { level: "Advanced", focus: "Analyze variance annotations (`in`/`out`), template literal types for typed routes, branded nominal IDs, and tsconfig monorepo speed." },
    ],
    moduleSubtopics: {
      "type-system-and-fundamentals": ["Structural duck typing", "`unknown` vs `any` vs `never`", "Type erasure at runtime"],
      "type-narrowing-and-inference": ["Discriminated unions", "User-defined type predicates (`x is T`)", "Exhaustive `never` assertions"],
      "utility-types": ["`Pick`/`Omit` vs `Extract`/`Exclude`", "`Record<K, V>` & `satisfies`", "Readonly & deep immutability"],
      "advanced-typescript": ["Conditional types & `infer`", "Branded opaque IDs", "Template literal patterns"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `any`, `unknown`, and `never` in TypeScript.",
        answer: "`any` disables type checking completely (unsafe escape hatch), `unknown` is the type-safe top type allowing any assignment while forbidding property access until narrowed (`typeof`, `instanceof`, type guard), and `never` represents the empty bottom type of unreachable states or functions that never return.",
        explanation: "Using `unknown` in `catch (err: unknown)` and API payload parsing forces safe checks instead of propagating silent runtime `TypeError`s.",
        practicalExample: "Checking `err instanceof Error ? err.message : String(err)` narrows `err: unknown` cleanly without crashing on thrown strings.",
        followUps: ["What happens when you intersect `string & number` (`never`) vs union `string | never` (`string`)?", "Compare `as const` assertions against widening inference."],
      },
      {
        difficulty: "Medium",
        question: "How do Discriminated Unions plus `never` exhaustiveness checks prevent state bugs better than optional flags?",
        answer: "Separate booleans (`{ loading?: boolean; error?: string; data?: User }`) permit invalid mixed states (`loading: true` AND `error: 'fail'`), whereas a Discriminated Union (`status: 'loading' | 'error' | 'success'`) binds exact payload fields to each literal tag and lets a `default: const _x: never = state` compiler check error loudly if a new variant is added later.",
        explanation: "TypeScript automatically narrows properties inside each `switch (state.status)` branch with zero manual casts.",
        practicalExample: "Adding a `'revalidating'` state to a data hook immediately triggers compile errors in every un-updated UI switch statement.",
        codeExample: {
          language: "typescript",
          title: "Discriminated Union + Exhaustive Never Guard",
          code: `type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

function assertNever(x: never): never { throw new Error("Unhandled state"); }`,
        },
        followUps: ["Why does `Omit` behave differently on union types vs object intersections?", "Compare `interface` declaration merging vs `type` union capabilities."],
      },
      {
        difficulty: "Medium",
        question: "What problem does the TypeScript `satisfies` operator solve compared to `: Type` annotation or `as Type`?",
        answer: "`const cfg = value satisfies Config` verifies that `value` matches `Config` structurally WITHOUT widening away the exact literal key/value types inferred for `cfg`, whereas `const cfg: Config = value` widens types to `Config`'s broad union and `as` disables validation unsafely.",
        explanation: "You get strict compile validation AND autocomplete on exact specific keys defined in your object literal.",
        practicalExample: "`const palette = { red: [255, 0, 0], blue: '#00f' } satisfies Record<string, string | number[]>;` lets TypeScript still know `palette.red` is a tuple (allowing `.map`) while `palette.blue` is a string (allowing `.toUpperCase()`).",
        followUps: ["Compare `Pick<T, K>` vs `Extract<T, U>` on interfaces vs string unions.", "Why can `Object.keys(obj)` return `string[]` instead of `(keyof T)[]` in strict TypeScript?"],
      },
      {
        difficulty: "Hard",
        question: "Explain `infer` inside TypeScript Conditional Types by implementing a custom `UnwrapPromise<T>` helper.",
        answer: "`infer` introduces a pattern-matched type variable inside a conditional type's `extends` clause (`type UnwrapPromise<T> = T extends Promise<infer U> ? UnwrapPromise<U> : T`), extracting wrapped payload types automatically while falling back cleanly for non-Promises.",
        explanation: "Because conditional types distribute automatically over naked union parameters (`UnwrapPromise<Promise<string> | number>` becomes `string | number`), distributive inference scales smoothly across generics.",
        practicalExample: "React Server Component and tRPC/TanStack libraries derive exact serialized return payloads (`Awaited<ReturnType<typeof loader>>`) using `infer` without duplicating DTO interfaces.",
        followUps: ["How do you disable distributivity over unions (`[T] extends [U]`) when checking whole unions?", "Implement a safe typed `getProp<T, K extends keyof T>(obj: T, key: K): T[K]`."],
      },
      {
        difficulty: "Hard",
        question: "Why isn't structural typing safe when mixing two IDs like `UserId` and `OrderId` that are both `string`, and how do Branded Types solve it?",
        answer: "In TypeScript's structural type system, `type UserId = string` and `type OrderId = string` are identical aliases, so passing an `OrderId` into `deleteUser(id: UserId)` compiles silently. Intersecting a phantom compile-time tag (`type Brand<T, Name> = T & { readonly __brand: Name }`) turns them into incompatible nominal types at zero runtime cost.",
        explanation: "Branded constructors validate format once at the boundary (e.g., Zod `.transform()` or parser function) and guarantee downstream safety across services.",
        practicalExample: "Preventing `swapCurrency(usdAmount, eurAmount)` unit-confusion bugs via `USD` vs `EUR` branded numbers.",
        followUps: ["Why can runtime validation (Zod/Valibot) still not be replaced by TypeScript at API boundaries?", "How does `strictFunctionTypes` enforce contravariance for callbacks?"],
      },
      {
        difficulty: "Expert",
        question: "Why does `readonly string[]` accept `string[]`, yet mutable `string[]` should NEVER safely accept `(string | number)[]` (array covariance hazard)?",
        answer: "Mutable arrays allow BOTH reading and writing: treating `string[]` as `(string | number)[]` would let a function `.push(42)` into an array another caller still assumes contains only strings! Readonly collections are safely covariant (output-only), whereas mutable parameters require invariance.",
        explanation: "In TypeScript, method syntax (`push(item: T)`) historically checks bivariantly whereas property function syntax (`push: (item: T) => void`) enforces strict contravariance under `strictFunctionTypes`.",
        practicalExample: "Marking function array inputs `readonly Item[]` lets callers safely pass literal or frozen subtyped tuples while stopping accidental mutation inside helpers.",
        followUps: ["Explain TypeScript 4.7+ explicit `in` and `out` variance annotations on generic interfaces.", "How do project references (`composite: true`) speed up huge monorepo builds?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Advanced TypeScript types?", answer: "Yes, questions cover narrowing, discriminated unions, generics, `infer`, `satisfies`, branded types, and React/Node integration." },
      { question: "Can I focus purely on Generics & Narrowing?", answer: "Yes, check our deep-dive module guide at /ai-interview/programming/typescript/generics-type-narrowing." },
      { question: "Can I use TypeScript practice for Frontend and Backend loops?", answer: "Yes, combine TypeScript with React, Next.js, Angular, or Node.js tracks." },
      { question: "Can I answer without turning on a camera or mic?", answer: "Yes, webcam is off by default and Text-Only Mode supports keyboard answers cleanly." },
      { question: "Is Question 1 free before signing up?", answer: "Yes. Answer Question 1 free immediately without an account." },
    ],
  },

  "/ai-interview/programming/golang": {
    directAnswer:
      "Go (Golang) interviews evaluate simple, predictable concurrency and systems efficiency: goroutines and the M:N GMP runtime scheduler, buffered vs unbuffered channels, `select` multiplexing, `context.Context` cancellation propagation, slice header backing-array pitfalls, interface nil-interface traps, and escape analysis.",
    definition:
      "This Go track covers 8 structured modules spanning Go idioms, structs/interfaces, goroutines & channels, sync primitives, explicit error wrapping, stack/heap escape analysis, `net/http` services, and `go test -race`.",
    whyImportant:
      "Cloud infrastructure (Kubernetes, Docker, Terraform) and high-throughput microservices rely on Go; interviewers expect engineers to prevent goroutine leaks, data races, and silent slice aliasing corruption.",
    targetAudience:
      "Go Backend Engineers, Cloud Infrastructure / Platform Engineers, Microservices Developers, and SRE tooling engineers.",
    keyTakeaways: [
      "Always pair goroutine launches with an explicit termination path (`context.Context` done channel or `WaitGroup`)—goroutines aren't garbage-collected while blocked.",
      "Know the typed-nil interface trap: returning a typed `nil` pointer wrapped in an `error` interface makes `err != nil` evaluate TRUE!",
      "Keep interfaces small, consumer-defined (`io.Reader`, `io.Writer`), and check races continuously with `go test -race`.",
    ],
    practiceTip: "When asked about Go concurrency, clearly explain *who closes the channel* (strictly the sender, never the receiver) and *what happens if a context cancels*.",
    prepLevels: [
      { level: "Beginner", focus: "Understand Go value semantics, slices vs arrays (`len`/`cap`), maps (not thread-safe), `defer`, and explicit `error` returns." },
      { level: "Fresher / Student", focus: "Explain unbuffered vs buffered channels, goroutines vs OS threads, `sync.WaitGroup`, and implicit interface satisfaction." },
      { level: "Intermediate", focus: "Prevent slice backing-array append leaks (`full slice expr`), goroutine leaks via `ctx.Done()`, and typed-nil interface pitfalls." },
      { level: "Experienced", focus: "Design worker pools, `errgroup.WithContext`, `sync.Mutex` vs `RWMutex` vs `atomic`, `errors.Is`/`As`, and `http.Server` timeouts." },
      { level: "Advanced", focus: "Analyze GMP scheduler preemption & netpoller, stack growth vs heap escape analysis (`-gcflags='-m'`), and `pprof` CPU/heap profiling." },
    ],
    moduleSubtopics: {
      "goroutines-and-channels": ["GMP M:N scheduler", "Channel axioms (closed/nil/send)", "Context cancellation trees"],
      "structs-and-interfaces": ["Implicit interface dispatch (iface/eface)", "Typed-nil interface trap", "Pointer vs value receivers"],
      "memory-management": ["Stack allocation vs heap escape", "Slice backing array capacity", "Tri-color concurrent GC"],
      "go-networking-and-apis": ["`http.Client` Timeout & idle pooling", "Graceful `srv.Shutdown(ctx)`", "`pprof` & `-race` checks"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "What makes a Go slice different from an array, and what surprise happens when two slices share capacity during `append()`?",
        answer: "An array has fixed compile-time size copied by value, whereas a slice is a lightweight 3-word header `(pointer, len, cap)` referencing a contiguous backing array. Calling `append()` on a sub-slice with spare capacity mutates the shared backing array in place—silently overwriting the parent slice's trailing elements unless bounded by a full slice expression `s[a:b:b]`.",
        explanation: "Passing a slice header by value still points to the same backing array; only reallocating past `cap` detaches onto a new heap slice.",
        practicalExample: "Slicing `batch := records[:2]` and appending into `batch` silently corrupts `records[2]` unless `records[:2:2]` caps capacity cleanly.",
        followUps: ["Why can growing a slice inside a helper NOT reflect back in the caller unless returned?", "Why are Go maps unsafe for concurrent read+write without locking?"],
      },
      {
        difficulty: "Medium",
        question: "Explain Go's 'typed nil interface' trap (`var p *MyErr = nil; return p` as `error`) and why `err != nil` evaluates true.",
        answer: "A Go interface value stores two words `(dynamic type, dynamic value)`. Returning a typed `nil` pointer (`(*MyErr)(nil)`) inside an `error` interface creates `(*MyErr, nil)`, which is non-nil because its type descriptor is populated—causing `if err != nil` to pass erroneously!",
        explanation: "An interface compares `== nil` ONLY when *both* its type and value fields are nil. Always return explicit untyped `nil` on success paths.",
        practicalExample: "Returning `var customErr *ValidationError; if ok { return customErr }` causes caller HTTP handlers to return HTTP 500 errors even on valid input!",
        codeExample: {
          language: "go",
          title: "Avoiding Typed-Nil Error Bug",
          code: `func validate() error {
    var err *MyError = nil
    // BAD: return err  --> non-nil interface (*MyError, nil)!
    return nil          // GOOD: untyped nil -> err == nil is true
}`,
        },
        followUps: ["Compare `iface` (interfaces with methods) vs `eface` (`any` / empty interface).", "How do `errors.Is` and `errors.As` inspect wrapped `%w` errors?"],
      },
      {
        difficulty: "Medium",
        question: "Compare buffered and unbuffered Go channels, and summarize what happens reading/writing on `nil` or `closed` channels.",
        answer: "Unbuffered channels synchronize sender and receiver directly (blocking until rendezvous), while buffered channels decouple up to `cap` items before blocking. Sending to or closing a closed channel panics; reading a closed channel immediately yields zero-value (`v, ok := <-ch` with `ok == false`); reading or sending on a `nil` channel blocks forever.",
        explanation: "Blocking cleanly on a `nil` channel is an intentional `select` idiom used to dynamically disable one case branch once closed.",
        practicalExample: "Using a buffered `done := make(chan struct{}, 1)` inside timeout lookups lets a background DB goroutine send its result and exit without leaking even if the caller timed out early.",
        followUps: ["Why should receivers almost never call `close(ch)`?", "When is `sync.Mutex` cleaner and faster than channels?"],
      },
      {
        difficulty: "Hard",
        question: "How does Go's GMP scheduler run millions of goroutines cleanly on 8 CPU cores without heavy kernel context switches?",
        answer: "Go schedules M:N multiplexing between user-space Goroutines (`G`), logical Processors holding local runqueues (`P`, matched to `GOMAXPROCS`), and OS kernel Threads (`M`). When a goroutine blocks on network I/O (via netpoller epoll/kqueue) or a channel, only `G` parks while `P+M` immediately picks up another runnable `G`; if `G` blocks in an OS syscall, `P` detaches onto another `M` so CPU cores stay utilized.",
        explanation: "Goroutines start at ~2 KB dynamic stacks (not MB-sized OS thread stacks) and use asynchronous preemption signals so CPU loops cannot starve peer goroutines.",
        practicalExample: "Work stealing lets an idle `P` grab half of a busy peer `P`'s local queue rather than contending heavily on a global lock.",
        followUps: ["Why can CGO calls block OS `M` threads longer than native Go network I/O?", "How does `runtime.NumGoroutine()` metric reveal slow goroutine leaks in production?"],
      },
      {
        difficulty: "Hard",
        question: "How does Go's escape analysis decide stack vs heap allocation, and what common pattern unintentionally forces heap escapes?",
        answer: "The compiler analyzes whether a variable's lifetime can outlive the returning function frame. Returning pointers (`return &u`), sending pointers across channels/closures, exceeding stack-size thresholds, or boxing concrete values into non-inlined interfaces (`fmt.Println(x)` using `any`) forces heap allocation and later GC scanning.",
        explanation: "Use `go build -gcflags='-m'` to verify hot-path zero-allocation loops.",
        practicalExample: "Passing `io.Writer` hot loops or converting strings repeatedly inside metrics handlers triggers heap escapes easily diagnosed via `pprof -alloc_space`.",
        followUps: ["Why does returning a small `User` struct by value in Go often outperform returning `*User`?", "How does `sync.Pool` reduce short-lived buffer pressure while handling GC sweeps cleanly?"],
      },
      {
        difficulty: "Expert",
        question: "Why is Go's default `http.Get()` / `&http.Client{}` dangerous in production microservices, and what three settings fix it?",
        answer: "The default `http.Client` has ZERO request timeout (`Timeout: 0`), hanging goroutines indefinitely on stalled upstream servers or half-open NAT drops, and shares default Transport limits (`MaxIdleConnsPerHost: 2`) causing excessive TCP connection churn at scale.",
        explanation: "Configure explicit `Timeout`, `DialContext` timeout, `TLSHandshakeTimeout`, generous `MaxIdleConnsPerHost` matching fleet concurrency, and pass request `ctx` for downstream cancellation.",
        practicalExample: "During an upstream payment provider gray failure hanging connections indefinitely, an un-timeouted `http.Client` leaks goroutines until Kubernetes OOMKills the service.",
        followUps: ["Why must `defer resp.Body.Close()` + draining unread bodies run to reuse HTTP/1.1 keep-alive connections?", "How do `http.Server.ReadHeaderTimeout` and `Shutdown(ctx)` protect against slowloris and rolling-deploy drops?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Go goroutines, channels, and GMP internals?", answer: "Yes, plus a focused module page at /ai-interview/programming/golang/goroutines-channels." },
      { question: "Are common Go footguns like slice sharing and nil interfaces tested?", answer: "Yes, those appear directly across Intermediate and Experienced difficulty levels." },
      { question: "Can Go developers also practice Microservices or Kubernetes tracks?", answer: "Yes, pair Go prep cleanly with /ai-interview/backend/microservices and /ai-interview/specializations/kubernetes." },
      { question: "Can I type responses instead of speaking?", answer: "Yes, Text-Only Mode needs zero microphone or webcam setup." },
      { question: "Does Question 1 require registration?", answer: "No. Answer Question 1 free without signing in and review instant 0–100 feedback." },
    ],
  },

  "/ai-interview/programming/rust": {
    directAnswer:
      "Rust programming interviews examine memory safety enforced at compile time with zero garbage collection: ownership transfer (move vs Copy), mutable/immutable borrowing exclusivity rules, explicit lifetimes, Trait dispatch (`impl Trait` static vs `dyn Trait` vtables), `Send`/`Sync` thread safety, and interior mutability (`RefCell`/`Mutex`).",
    definition:
      "This Rust track covers 8 modules spanning ownership & borrowing, non-lexical lifetimes, enums/pattern matching, traits & generics, Result/Option error propagation, fearless concurrency (`Send`/`Sync`/Tokio), and unsafe FFI boundaries.",
    whyImportant:
      "Teams building blockchains, WebAssembly engines, high-performance proxies, and OS tooling rely on Rust specifically to eradicate data races and memory corruption before binaries even ship.",
    targetAudience:
      "Rust Systems Engineers, Solana/Substrate Protocol Developers, C++/Systems engineers adopting Rust, and Backend Performance Engineers.",
    keyTakeaways: [
      "Recall the core borrow rule clearly: EITHER many shared `&T` references OR exactly ONE exclusive `&mut T` reference active at a time—eliminating data races & iterator invalidation at compile time.",
      "`Send` means ownership can safely transfer across threads; `Sync` means `&T` can safely be shared across threads concurrently (`T` is `Sync` iff `&T` is `Send`).",
      "Use `Option<T>`/`Result<T, E>` + `?` cleanly, reserving `panic!` strictly for unrecoverable invariant bugs.",
    ],
    practiceTip: "When explaining `Rc<RefCell<T>>` vs `Arc<Mutex<T>>`, pair thread locality (`Send`/`Sync` checks) cleanly with compile-time vs runtime borrow checking.",
    prepLevels: [
      { level: "Beginner", focus: "Learn `let mut`, move vs `Copy` semantics, `&` vs `&mut`, `Option`/`Result` matching, and `String` vs `&str`." },
      { level: "Fresher / Student", focus: "Explain why multiple `&mut` fails, slice borrowing, `Vec`/`HashMap` ownership, and `Drop` RAII cleanup." },
      { level: "Intermediate", focus: "Annotate explicit lifetimes `'a`, trait bounds (`where`), `Box<T>` recursive types, and `Result` `?` error chaining." },
      { level: "Experienced", focus: "Compare `Rc<RefCell<T>>` vs `Arc<Mutex<T>>`, static monomorphized generics vs `dyn Trait` object safety, and `Send`/`Sync`." },
      { level: "Advanced", focus: "Analyze async `Future` pinning (`Pin<&mut T>`), Tokio `await`-across-Mutex deadlocks, `UnsafeCell`, and zero-copy lifetimes." },
    ],
    moduleSubtopics: {
      "ownership-and-borrowing": ["Move vs Copy semantics", "Aliasing XOR mutability", "NLL non-lexical lifetimes"],
      lifetimes: ["3 lifetime elision rules", "'static vs dynamic borrows", "Self-referential struct limits"],
      "concurrency-and-async-rust": ["`Send` & `Sync` marker traits", "`Arc<Mutex<T>>` vs message channels", "`Pin` across `.await` points"],
      "memory-safety": ["`Rc<RefCell<T>>` runtime panics", "RAII `Drop` guarantees", "Minimal `unsafe` sound invariants"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `String` and `&str` in Rust, and why does `fn greet(name: &str)` accept both cleanly?",
        answer: "`String` is an owned, heap-allocated, growable UTF-8 buffer `(ptr, len, capacity)` stored on stack pointing to heap data, whereas `&str` is an immutable borrowed UTF-8 string slice `(ptr, len)`. Because `String` implements `Deref<Target = str>`, `&String` automatically deref-coerces into `&str` with zero copies.",
        explanation: "Accepting `&str` parameters lets callers pass string literals (`\"hi\"` in `.rodata`), substrings, or owned `String` buffers uniformly.",
        practicalExample: "Returning a modified newly formatted value requires `String`, whereas inspecting headers or tokens in read-only functions should take `&str`.",
        followUps: ["Why can't you index a Rust string directly by `s[0]` in O(1)?", "Compare `Cow<'a, str>` for conditionally allocating only when escaping text."],
      },
      {
        difficulty: "Medium",
        question: "State Rust's Aliasing XOR Mutability borrowing rule and give two classic C/C++ bugs it prevents at compile time.",
        answer: "At any point in a variable's lifetime, Rust allows either any number of shared immutable references (`&T`) OR at most one exclusive mutable reference (`&mut T`), never both overlapping. This statically prevents iterator invalidation (mutating a `Vec` while holding references inside it) and classic shared-memory data races.",
        explanation: "Even inside single-threaded code, pushing to a vector while holding an element pointer would dangle upon reallocation—Rust refuses to compile that pattern cleanly.",
        practicalExample: "Holding `let first = &v[0]; v.push(4); println!(\"{}\", first);` fails compilation because `v.push` borrows `&mut v` while `first` holds an active `&v`.",
        followUps: ["What did Non-Lexical Lifetimes (NLL) fix vs older scope-based lifetimes?", "How does `v.split_at_mut(mid)` safely produce two disjoint mutable slices?"],
      },
      {
        difficulty: "Medium",
        question: "Compare static dispatch (`fn draw<T: Shape>(s: &T)`) against dynamic dispatch (`fn draw(s: &dyn Shape)`).",
        answer: "Generic `impl/T: Shape` performs monomorphization—generating specialized machine code per concrete type enabling inlining and zero vtable indirection at the cost of larger binary size and slower compilation. `&dyn Shape` creates a fat pointer `(data_ptr, vtable_ptr)` resolving methods at runtime, allowing heterogeneous collections like `Vec<Box<dyn Shape>>`.",
        explanation: "Also note object safety: traits returning `Self` by value or having generic methods cannot easily become `dyn Trait` vtables.",
        practicalExample: "Hot inner parser loops use generic `<R: Read>` static dispatch, whereas plugin registries holding heterogeneous handlers use `Vec<Box<dyn Handler>>`.",
        followUps: ["What two rules prevent a trait from being `dyn`-compatible?", "Explain `enum` dispatch (`enum Message`) vs `Box<dyn Trait>` for known fixed variants."],
      },
      {
        difficulty: "Hard",
        question: "Distinguish `Rc<RefCell<T>>` from `Arc<Mutex<T>>` and explain what makes `RefCell` interior mutability sound.",
        answer: "`Rc<RefCell<T>>` provides shared ownership + runtime-checked interior mutability strictly within ONE thread (`!Send`, panicking if overlapping mutable borrows occur at runtime), whereas `Arc<Mutex<T>>` uses atomic reference counting and OS/futex mutual exclusion safely across multiple threads (`Send + Sync`).",
        explanation: "Every safe interior mutability type in Rust (`Cell`, `RefCell`, `Mutex`, `RwLock`, `AtomicU64`) ultimately wraps compiler primitive `UnsafeCell<T>` while upholding exclusivity via runtime/lock invariants.",
        practicalExample: "Graph structures inside a single-threaded AST use `Rc<RefCell<Node>>`, whereas shared cache metrics across web request tasks require `Arc<RwLock<Cache>>`.",
        codeExample: {
          language: "rust",
          title: "Thread-Safe Shared State With Arc<Mutex<T>>",
          code: `let counter = Arc::new(Mutex::new(0u64));
let clone = Arc::clone(&counter);
std::thread::spawn(move || {
    let mut guard = clone.lock().unwrap();
    *guard += 1;
}); // MutexGuard drops and unlocks cleanly here`,
        },
        followUps: ["Why can holding a `std::sync::MutexGuard` across an `.await` deadlock a Tokio worker pool?", "Compare `MutexGuard` poison behavior cleanly."],
      },
      {
        difficulty: "Hard",
        question: "Define Rust's `Send` and `Sync` auto-traits accurately.",
        answer: "`T: Send` guarantees ownership of `T` can safely move to another thread (e.g., `Rc<T>` is `!Send` because non-atomic refcounts would race if cloned on two threads). `T: Sync` guarantees `&T` can safely be shared concurrently across threads (`T` is `Sync` iff `&T` is `Send`; `RefCell<T>` is `Send` when `T: Send`, yet `!Sync` because unsynchronized runtime borrow counters aren't atomic).",
        explanation: "Because `Mutex<T>` serializes access behind a lock, `Mutex<T>` implements `Sync` whenever `T: Send`, even if `T` itself is `!Sync` (like `RefCell` or non-thread-safe handles).",
        practicalExample: "Wrapping a non-Sync database handle in `Mutex<Handle>` lets multiple threads share `&Mutex<Handle>` safely because only one thread touches it at a time.",
        followUps: ["Why is a raw pointer `*const T` neither `Send` nor `Sync` by default?", "Why does `std::thread::scope` allow borrowing local stack slices safely without `'static`?"],
      },
      {
        difficulty: "Expert",
        question: "Why do Rust `async fn` Futures compile to self-referential state machines requiring `Pin<&mut Self>` during `poll()`?",
        answer: "An `async fn` holding a local variable `x` AND a reference `&x` active across an `.await` suspension point stores both inside the generated state-machine enum struct. Moving that struct in memory afterward would leave its internal reference pointing to the stale previous stack address—`Pin<P>` contractually forbids moving `T` unless `T: Unpin`.",
        explanation: "Once pinned on the heap (`Box::pin`) or via `tokio::pin!`, the memory address stays stable until `Drop` finishes.",
        practicalExample: "Polling unpinned custom Futures or manually streaming generators triggers `Unpin` compiler errors cleanly guarding against dangling self-pointers.",
        followUps: ["How does `Unpin` opt normal structs out of pinning restrictions?", "Why should long CPU tasks inside Tokio run inside `tokio::task::spawn_blocking`?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Rust Ownership, Lifetimes, and Async?", answer: "Yes, plus a focused module page at /ai-interview/programming/rust/ownership-lifetimes." },
      { question: "Are Solana / Systems concurrency concepts covered?", answer: "Yes, `Send`/`Sync`, `Arc<Mutex>`, trait objects vs generics, and `Pin` appear across Intermediate through Expert levels." },
      { question: "Do I need a live compiler to run the mock?", answer: "No, PrepSpaces checks your spoken or typed explanations of Rust ownership, compiler rules, and concurrency design on a 0–100 (0–4) rubric." },
      { question: "Can I try Question 1 without login?", answer: "Yes, start Question 1 free right away in browser Voice or Text mode." },
      { question: "Which track pairs well with Rust?", answer: "Try Operating Systems (/ai-interview/operating-systems), C++, or Blockchain alongside Rust." },
    ],
  },

  "/ai-interview/programming/r": {
    directAnswer:
      "R programming interviews test statistical computing fluency and clean vectorized data pipelines: vectorized operations vs slow `for` loops, `data.frame` vs `tibble` vs `data.table`, `dplyr` tidy evaluation, missing `NA` vs `NaN`/`NULL` behavior, linear/logistic regression diagnostics, and reproducible environments (`renv`).",
    definition:
      "This R track covers 7 modules spanning R atomic vectors/lists, data manipulation (`dplyr`/`data.table`), statistical hypothesis testing, ggplot2 visualization, regression modeling, and R package reproducibility.",
    whyImportant:
      "Biostatistics, quantitative research, pharma/healthcare analytics, and experimental data science roles test R copy-on-modify memory traps and tidyverse/data.table speed differences carefully.",
    targetAudience:
      "Data Analysts, Biostatisticians, Quantitative Researchers, and Data Scientists working with R/RStudio workflows.",
    keyTakeaways: [
      "Replace row-by-row growing `for` loops (O(N^2) copy-on-modify allocations) with vectorized math or `data.table` in-place `:=` assignment.",
      "Distinguish `NA` (missing value propagating through arithmetic unless `na.rm = TRUE`), `NaN` (`0/0`), and `NULL` (empty object/absent column).",
      "Know factor levels carefully—`as.numeric()` on a factor returns underlying integer codes unless cast through `as.character()` first!",
    ],
    practiceTip: "Compare `dplyr` readability vs `data.table` speed/memory on multi-million-row joins cleanly during R data interviews.",
    prepLevels: [
      { level: "Beginner", focus: "Learn atomic vectors, lists (`[` vs `[[`), factors, `data.frame` indexing, and `NA`/`NULL` checks." },
      { level: "Fresher / Student", focus: "Explain `dplyr` verbs (`filter`, `mutate`, `group_by`, `summarise`), joins, and `ggplot2` aesthetics mapping." },
      { level: "Intermediate", focus: "Prevent copy-on-modify loop slowdowns, `apply`/`purrr::map`, p-value/confidence checks, and `lm()` residual diagnostics." },
      { level: "Experienced", focus: "Compare `data.table` by-reference `:=` memory efficiency, `tidymodels` leak-free splits, and tidy-eval `{{ }}` helpers." },
      { level: "Advanced", focus: "Optimize large matrix workflows, `Rcpp` C++ integration, mixed-effects regression, and Docker + `renv` reproducible pipelines." },
    ],
    moduleSubtopics: {
      "data-structures": ["Vector vs List `[` vs `[[`", "Factor integer encoding traps", "Copy-on-modify semantics"],
      "data-manipulation": ["`dplyr` vs `data.table` syntax", "Tidy eval embrace `{{ col }}`", "Missing `NA` handling"],
      "regression-and-statistical-modeling": ["OLS `lm()` diagnostics", "Factor dummy contrasts", "Cross-validation resampling"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `NA`, `NaN`, and `NULL` in R, and explain what happens when summing a vector containing `NA`.",
        answer: "`NA` represents an unknown missing scalar of a specific type (occupying vector length 1), `NaN` represents undefined floating-point math (`0/0`, where `is.na(NaN)` is also TRUE), and `NULL` represents an empty nonexistent object of length 0. Any arithmetic like `sum(c(1, 2, NA))` returns `NA` unless `na.rm = TRUE`.",
        explanation: "Because `NA == NA` evaluates to `NA` (unknown), always test missingness using `is.na(x)` rather than `x == NA`.",
        practicalExample: "Assigning `df$temp_col <- NULL` deletes the column outright, whereas `df$temp_col <- NA` clears its entries while preserving schema.",
        followUps: ["Why does `NA` have typed variants (`NA_integer_`, `NA_character_`) inside strict functions like `dplyr::if_else`?", "Contrast `[` vs `[[` when subsetting an R `list`."],
      },
      {
        difficulty: "Medium",
        question: "Why do `for` loops that grow a vector or append `rbind()` rows slow down dramatically in R, and how do you fix them?",
        answer: "R uses copy-on-modify value semantics: calling `res <- c(res, x)` inside an N-step loop reallocates and copies the growing vector `1 + 2 + ... + N` times, turning O(N) work into O(N^2) allocations. Fix via vectorized operations, pre-allocating `vector('numeric', n)`, or using `purrr::map` / `data.table` in-place updates.",
        explanation: "Similarly, calling `rbind()` inside a loop reallocates the entire data frame each iteration; collect list pieces cleanly first and combine once with `dplyr::bind_rows()` or `data.table::rbindlist()`.",
        practicalExample: "Pre-allocating `out <- numeric(1e6)` or running vectorized `log(x) + 1` cuts a 40-second loop down to under 50 milliseconds.",
        codeExample: {
          language: "r",
          title: "Vectorized & Pre-Allocated R Speedup",
          code: `# Fast vectorized / data.table style vs O(N^2) rbind growth
results <- vector("list", n_chunks)
for (i in seq_len(n_chunks)) {
  results[[i]] <- process_chunk(chunks[[i]])
}
final_df <- dplyr::bind_rows(results)`,
        },
        followUps: ["How does `data.table`'s `:=` operator avoid full-table copies on 10 GB datasets?", "When does R share references before modifying (`tracemem`)?"],
      },
      {
        difficulty: "Medium",
        question: "What common trap happens when converting a numeric-looking `factor` column directly with `as.numeric(f)`?",
        answer: "R stores factors internally as integer level indices mapped to a `levels` character lookup table. Calling `as.numeric(f)` returns those internal level positions (`1, 2, 3...`) rather than the printed string numbers—so you must cast `as.numeric(as.character(f))` first.",
        explanation: "Using `readr::read_csv()` cleanly avoids legacy `stringsAsFactors = TRUE` conversions, though external modeling/surveys still use factors heavily.",
        practicalExample: "Decoding survey scores `'10', '20', '30'` sorted alphabetically gives wrong values `1, 2, 3` if cast carelessly!",
        followUps: ["How do factor reference levels determine intercept interpretation in `lm(y ~ category)`?", "How does `forcats::fct_lump()` help clean rare noisy categories?"],
      },
      {
        difficulty: "Hard",
        question: "Why does writing `my_summary <- function(df, col) df %>% summarize(m = mean(col))` fail in `dplyr`, and how does tidy evaluation `{{ col }}` fix it?",
        answer: "`dplyr` verbs use data-masking (evaluating bare column symbols directly inside `df` instead of caller scope), so `mean(col)` searches literally for a column named `'col'` rather than the passed variable. Wrapping with curly-curly `{{ col }}` (`mean({{ col }})`) embraces and injects the caller's expression cleanly.",
        explanation: "Before `{{ }}`, programmers had to write explicit `enquo()` + `!!` unquoting pairs; embracing unifies capture and injection neatly.",
        practicalExample: "Building reusable company BI summary helpers across cohort metrics relies cleanly on `{{ metric_col }}` + `.data[[str_name]]`.",
        followUps: ["When should a function take `.data[[col_string]]` instead of `{{ col }}`?", "Compare `dplyr::group_by()` side effects with `.by = ...` per-operation grouping."],
      },
      {
        difficulty: "Hard",
        question: "How do you validate linear regression (`lm()`) diagnostic assumptions beyond checking R-squared?",
        answer: "Inspect residual plots (`Residuals vs Fitted` for non-linearity or heteroscedasticity funneling, `Normal Q-Q` for heavy tails, `Scale-Location`, and `Residuals vs Leverage` / Cook's distance for influential outliers), check Variance Inflation Factors (VIF) for multicollinearity, and evaluate out-of-sample RMSE/MAE rather than training R-squared alone.",
        explanation: "Adding irrelevant variables never decreases ordinary training R-squared; Adjusted R-squared, AIC/BIC, and out-of-fold CV uncover overfitting clearly.",
        practicalExample: "Log-transforming skewed income targets or applying robust/sandwich standard errors (`sandwich::vcovHC`) addresses variance funneling cleanly.",
        followUps: ["Contrast `summary(lm)` p-values under clustered vs independent errors.", "How does `tidymodels` / `rsample` match Scikit-Learn leak-free pipelines?"],
      },
      {
        difficulty: "Expert",
        question: "How do you guarantee an R analytics or Shiny workflow remains 100% reproducible years later?",
        answer: "Pin exact CRAN/Bioconductor versions inside a project-local `renv.lock` using `renv::snapshot()`, track R version and system library dependencies (`libcurl`, `gdal`, etc.) in a pinned Docker base image (e.g., Rocker project), avoid hidden global workspace `.RData` auto-restores, and run `testthat` unit checks in CI.",
        explanation: "CRAN serves rolling latest versions by default—running bare `install.packages('dplyr')` six months later silently changes package behavior.",
        practicalExample: "Regulated pharma clinical submissions pair `renv` + Posit Package Manager snapshots + containerized R 4.x builds cleanly.",
        followUps: ["When would you drop into `Rcpp` or `arrow` Parquet zero-copy instead of keeping pure R vectors?", "How do you prevent long-running blocking calculations from freezing a multi-user Shiny server?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover dplyr, data.table, and R statistical modeling?", answer: "Yes, modules cover vectors/factors, data manipulation, regression diagnostics, visualization, and reproducible R workflows." },
      { question: "Should I pair R with Data Analytics or Machine Learning tracks?", answer: "Yes—visit /ai-interview/specializations/data-analytics and /ai-interview/machine-learning alongside R." },
      { question: "Are concepts like tidy evaluation (`{{ }}`) and copy-on-modify explained?", answer: "Yes, Intermediate and Experienced rounds evaluate tidyverse vs `data.table` and memory nuances." },
      { question: "Is Question 1 free before signing up?", answer: "Yes. Start Question 1 free in Voice or Text-Only Mode right away." },
      { question: "Can I type explanations instead of using audio?", answer: "Yes, Text-Only Mode works silently in any browser." },
    ],
  },

  "/ai-interview/programming/php": {
    directAnswer:
      "PHP programming interviews assess modern PHP 8+ engineering and web security: typed properties/union types/JIT, PDO prepared statements (`ATTR_EMULATE_PREPARES = false`) against SQL injection, Composer PSR-4 autoloading, OPcache request isolation vs Swoole/FrankenPHP workers, and CSRF/XSS/session fixation defense.",
    definition:
      "This PHP track covers 8 modules spanning modern PHP 8 syntax, OOP interfaces/traits, array/hash performance, exception/error handling, AppSec hygiene, PDO database layers, Composer PSR standards, and OPcache tuning.",
    whyImportant:
      "Hiring managers look strictly for modern PHP 8.x engineers who build clean typed PSR architectures rather than insecure legacy PHP scripts vulnerable to SQLi, weak `==` type juggling, or unbounded arrays.",
    targetAudience:
      "PHP Backend Engineers, Laravel/Symfony Developers, E-commerce/CMS platform engineers, and Web Full-Stack developers.",
    keyTakeaways: [
      "Always use strict comparison (`===`) to defeat PHP `==` type-juggling surprises (`0 == 'admin'` historically or string-to-int bugs) and enforce `declare(strict_types=1)`.",
      "Disable PDO emulated prepares (`PDO::ATTR_EMULATE_PREPARES => false`) so the database engine compiles SQL syntax separately from user bound parameters.",
      "Understand PHP's shared-nothing per-request lifecycle + OPcache preloading vs stateful event-loop workers (FrankenPHP / Swoole / Octane).",
    ],
    practiceTip: "Pair PHP fundamentals cleanly with our Laravel track (/ai-interview/backend/laravel) and MySQL (/ai-interview/database/mysql).",
    prepLevels: [
      { level: "Beginner", focus: "Learn `===` vs `==`, associative arrays, PHP 8 types, `include`/`require`, and basic forms escaping." },
      { level: "Fresher / Student", focus: "Explain PDO prepared statements, `htmlspecialchars` XSS defense, OOP `public/protected/private`, and Composer autoloading." },
      { level: "Intermediate", focus: "Use Traits vs Interfaces, PHP 8.1+ `readonly`/`enum`/match expressions, SPL generators, and dependency injection." },
      { level: "Experienced", focus: "Audit CSRF tokens, `password_hash`/`password_verify`, session regeneration, OPcache preloading, and N+1 DB queries." },
      { level: "Advanced", focus: "Compare FPM worker memory pools against long-running FrankenPHP/RoadRunner workers (state leak cleanup) and PHPStan level 9." },
    ],
    moduleSubtopics: {
      "php-fundamentals": ["`declare(strict_types=1)`", "`===` vs `==` juggling traps", "PHP 8.2+ `readonly` & `enum`"],
      "php-security": ["PDO native prepared statements", "`password_hash` Argon2id/bcrypt", "XSS encoding & CSRF tokens"],
      "database-connectivity": ["`ATTR_EMULATE_PREPARES => false`", "Transaction error rollbacks", "Chunked generator streaming"],
      "performance-and-testing": ["OPcache bytecode caching", "PHP-FPM pm tuning", "PHPUnit mocking & PHPStan"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why should modern PHP code enforce `strict_types=1` and always prefer `===` over `==`?",
        answer: "Loose `==` silently coerces string operands into numbers before comparing, producing subtle security and logic bugs (such as `'0e12345' == '0e99999'` comparing as scientific notation zero in older PHP or `'123abc' == 123` pre-PHP 8), while `===` checks both value and type cleanly without coercion.",
        explanation: "`declare(strict_types=1)` at the top of a file also rejects silent implicit scalar coercion when passing arguments into typed functions.",
        practicalExample: "Comparing signed webhook hashes with `hash_equals($expected, $actual)` prevents both type juggling and timing side-channel attacks.",
        followUps: ["How did PHP 8 change comparisons between `0` and `'foo'` cleanly?", "What does PHP 8's `match` expression improve over `switch`?"],
      },
      {
        difficulty: "Medium",
        question: "How do PDO prepared statements prevent SQL injection, and why set `PDO::ATTR_EMULATE_PREPARES => false`?",
        answer: "Native prepared statements send SQL structure separately from bound parameters so the database parser treats user input strictly as literal values, never executable SQL syntax. Disabling `ATTR_EMULATE_PREPARES` stops PDO from locally interpolating values inside PHP string quoting, enforcing real MySQL/PostgreSQL protocol separation.",
        explanation: "Remember that prepared statements protect data values (`WHERE email = ?`)—column/table identifiers (`ORDER BY $col`) STILL require strict allowlist mapping!",
        practicalExample: "Mapping allowed sort columns via `match ($sort) { 'price' => 'price', default => 'created_at' }` closes injection gaps where binding isn't supported.",
        codeExample: {
          language: "php",
          title: "Safe Native PDO Query Pattern",
          code: `$pdo = new PDO($dsn, $user, $pass, [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_EMULATE_PREPARES   => false,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
]);
$stmt = $pdo->prepare('SELECT id, name FROM users WHERE email = :email');
$stmt->execute(['email' => $email]);`,
        },
        followUps: ["Why can't bound `?` parameters replace table or `ORDER BY` names safely?", "How should passwords be verified with `password_needs_rehash`?"],
      },
      {
        difficulty: "Medium",
        question: "Explain how PHP Composer PSR-4 autoloading maps namespaces cleanly to file paths without manual `require` statements.",
        answer: "PSR-4 maps a configured namespace prefix (e.g., `App\\`) in `composer.json` to a base directory (`src/`). When code references `App\\Services\\Billing`, Composer's autoloader translates namespace separators cleanly to `src/Services/Billing.php` lazily on first usage, eliminating giant `require_once` headers.",
        explanation: "In production deployments, running `composer dump-autoload --optimize --classmap-authoritative` builds a fast static hash map avoiding disk `stat()` checks.",
        practicalExample: "Failing to adhere to case-sensitive class filenames works locally on Windows/macOS and crashes immediately on Linux containers!",
        followUps: ["Contrast `composer.json` vs `composer.lock` during CI/CD deployments.", "How do Traits differ from Interfaces when sharing horizontal behavior?"],
      },
      {
        difficulty: "Hard",
        question: "Compare PHP's classic PHP-FPM shared-nothing architecture with persistent workers like Laravel Octane / FrankenPHP.",
        answer: "PHP-FPM isolates every HTTP request cleanly—booting framework state from OPcache, handling one request, and wiping memory/globals at exit (zero cross-request memory or auth leaks, slightly higher boot cost). Persistent runtimes boot the application container once into memory for sub-millisecond requests, requiring developers to avoid mutating static singletons or leaking tenant context across requests.",
        explanation: "Any forgotten static array cache or un-reset request-bound singleton inside FrankenPHP/Swoole leaks Customer A's state straight into Customer B's response!",
        practicalExample: "Binding tenant ID via container scoped per-request hooks ensures Octane clears scoped services cleanly between workers.",
        followUps: ["What exactly does OPcache cache (AST vs compiled opcodes vs preloading), and why doesn't OPcache cache user runtime values?", "Compare OPcache vs Redis for application object caching."],
      },
      {
        difficulty: "Hard",
        question: "How do PHP Generators (`yield`) prevent `Allowed memory size exhausted` errors on massive database/CSV exports?",
        answer: "Calling `fetchAll()` buffers an entire 1M-row result set into PHP arrays (`zval` hash overhead ~100+ MB per chunk). A Generator (`yield $row`) lazily computes and yields one row at a time over an unbuffered cursor, keeping memory flat in O(1) across arbitrarily large exports.",
        explanation: "Pair PHP generators with `PDO::MYSQL_ATTR_USE_BUFFERED_QUERY => false` (or keyset cursor pagination) so neither PHP nor MySQL client library buffers everything.",
        practicalExample: "Streaming a 500k-row CSV export directly into `php://output` via a generator holds ~4 MB peak RAM instead of crashing a 256 MB FPM worker.",
        followUps: ["Compare PHP `SplFixedArray` memory usage against standard PHP hash-table arrays.", "How do `WeakMap` references prevent caching loops from holding objects indefinitely?"],
      },
      {
        difficulty: "Expert",
        question: "Explain PHP's copy-on-write `zval` reference counting vs cyclic garbage collector when handling huge arrays.",
        answer: "PHP variables are backed by reference-counted `zval` structures (`refcount`). Passing a huge array by value shares the underlying `zend_array` lazily via Copy-on-Write until mutated, saving RAM; cyclic object/array graphs use PHP's root-buffer cycle collector (`gc_collect_cycles`), which triggers brief pauses if long-lived worker arrays accumulate cyclic objects.",
        explanation: "Avoid unnecessary `&` by-reference passing on read-only arrays—taking an explicit PHP `&` reference can actually DISABLE Copy-on-Write sharing and force copies!",
        practicalExample: "Understanding `zval` COW explains why passing `$bigArray` cleanly by value to pure helper functions costs near-zero memory.",
        followUps: ["How does PHP 8 JIT compile opcodes, and why does it help CPU math loops far more than CRUD DB apps?", "How do you defend against session fixation after login (`session_regenerate_id(true)`)?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces test modern PHP 8 instead of legacy PHP 5?", answer: "Yes, interviews emphasize PHP 8.x strict types, enums, PSR-4, PDO security, generators, and FPM/OPcache performance." },
      { question: "Should I practice Laravel alongside PHP?", answer: "Yes, check /ai-interview/backend/laravel and /ai-interview/database/mysql for full backend coverage." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, try Question 1 free immediately in Voice or Text Mode." },
      { question: "Does PrepSpaces grade answers on accuracy and security hygiene?", answer: "Yes, every response receives 0–100 scoring across 5 criteria with missed security/performance points highlighted." },
      { question: "Can I type responses silently?", answer: "Yes, switch to Text-Only Mode anytime with zero microphone setup." },
    ],
  },

  "/ai-interview/programming/ruby": {
    directAnswer:
      "Ruby programming interviews evaluate idiomatic expressiveness alongside runtime internals: blocks vs `Proc` vs `lambda` (arity and `return` flow), `include` vs `prepend` vs `extend` module lookup order (MRO), Ruby object model/eigenclasses, dynamic metaprogramming safety, and CRuby's GVL (Global VM Lock) vs Ractors.",
    definition:
      "This Ruby track covers 7 modules spanning Ruby fundamentals, object model/classes, blocks/procs/lambdas, mixins & MRO, Enumerable pipelines, metaprogramming, and CRuby concurrency/GC performance.",
    whyImportant:
      "Senior Ruby teams value concise, maintainable code that avoids memory leaks from dynamic Symbol leaks or hidden `method_missing` overhead without breaking readability.",
    targetAudience:
      "Ruby Backend Engineers, Ruby on Rails Developers, Automation/Chef/Fastlane tooling engineers, and full-stack product engineers.",
    keyTakeaways: [
      "Know the exact Proc vs Lambda differences: lambdas enforce argument arity strictly and `return` from the lambda itself, whereas Procs ignore extra/missing args and `return` from the enclosing method!",
      "Understand `prepend` inserts a module *before* the class itself in the ancestor chain (`Class.ancestors`), enabling clean wrapper overrides via `super`.",
      "Explain CRuby's GVL clearly: I/O releases the lock enabling concurrent Sidekiq/Puma threads, while CPU loops still run sequentially inside one GVL process.",
    ],
    practiceTip: "Pair Ruby object model mastery cleanly with our Ruby on Rails track (/ai-interview/backend/ruby-on-rails).",
    prepLevels: [
      { level: "Beginner", focus: "Learn Symbols vs Strings (`frozen_string_literal`), Truthiness (only `false`/`nil` falsy!), `Enumerable` (`map`/`select`/`reduce`)." },
      { level: "Fresher / Student", focus: "Compare `Proc` vs `lambda`, blocks `&block`, `attr_accessor`, and `self` context across instance/class methods." },
      { level: "Intermediate", focus: "Trace `include` vs `prepend` vs `extend` in `Module.ancestors`, lazy enumerators, and `define_method` vs `method_missing`." },
      { level: "Experienced", focus: "Explain Eigenclasses (singleton classes), `respond_to_missing?`, GVL behavior with Puma threads vs multi-process clustering." },
      { level: "Advanced", focus: "Analyze Ruby generational Tri-color GC + compaction, YJIT compilation, Ractor message-passing constraints, and Fiber schedulers." },
    ],
    moduleSubtopics: {
      "blocks-procs-and-lambdas": ["`yield` block execution", "Arity strictness", "Local vs non-local `return`"],
      "modules-and-mixins": ["`include` vs `prepend` MRO", "`extend` onto singleton class", "Namespace isolation"],
      metaprogramming: ["`define_method` vs `method_missing`", "`respond_to_missing?` contract", "`instance_eval` vs `class_eval`"],
      "concurrency-and-performance": ["CRuby GVL on I/O vs CPU", "`# frozen_string_literal: true`", "Generational GC tuning"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "In Ruby, what are the ONLY two falsy values, and why does `# frozen_string_literal: true` matter at the top of files?",
        answer: "In Ruby, ONLY `false` and `nil` evaluate falsy—`0`, `\"\"`, and `[]` are ALL truthy! Enabling `# frozen_string_literal: true` prevents Ruby from allocating a fresh mutable heap `String` on every loop iteration for identical string literals, sharply cutting Gen0 GC allocations.",
        explanation: "Treating `0` as falsy causes subtle bugs for engineers porting habits from C/Python/JS into Ruby conditionals.",
        practicalExample: "Checking `if count` succeeds even when `count == 0`—always write `if count.positive?` or `unless items.empty?`.",
        followUps: ["Why can freezing strings silently break legacy mutating `<<` code, and how does `String.new` opt out?", "Compare Symbols vs Strings regarding equality speed and GC in modern Ruby."],
      },
      {
        difficulty: "Medium",
        question: "Contrast a Ruby `Proc` and a `lambda` across argument arity and `return` behavior.",
        answer: "A `lambda` checks exact argument count strictly (raising `ArgumentError` if mismatched) and `return` inside a lambda exits only the lambda back to its caller; a `Proc` defaults missing arguments to `nil` (ignoring extras) and `return` inside a Proc exits the *enclosing* method where the Proc was defined!",
        explanation: "Because a block behaves like a Proc lexically, calling `return` directly inside `each do ... return end` returns cleanly from your outer Ruby method.",
        practicalExample: "Passing a lambda into an API callback protects callers from unexpected early returns aborting outer middleware loops.",
        codeExample: {
          language: "ruby",
          title: "Proc vs Lambda Return Flow",
          code: `def check_lambda
  fn = -> { return :inner }
  fn.call
  :outer      # REACHED: returns :outer
end

def check_proc
  fn = Proc.new { return :inner }
  fn.call
  :outer      # UNREACHED: exits check_proc immediately with :inner
end`,
        },
        followUps: ["What does `&:upcase` shorthand (`Symbol#to_proc`) actually compile down to?", "When is `yield` faster than capturing `&block`?"],
      },
      {
        difficulty: "Medium",
        question: "How do `include`, `prepend`, and `extend` alter Ruby's method lookup chain (`ancestors`)?",
        answer: "`include M` inserts module `M` *above* the class in `.ancestors` (class methods win unless `super` calls `M`); `prepend M` inserts `M` *below* the class (so `M` runs FIRST and wraps class methods cleanly with `super`); `extend M` mixes `M`'s methods into the receiver's singleton/eigenclass (adding class methods when used inside a class body).",
        explanation: "Using `ancestors` inspects method resolution order deterministically rather than guessing.",
        practicalExample: "`ActiveSupport::Concern` combines `extend ClassMethods` + `include` cleanly, while timing/instrumentation wrappers use `prepend` instead of brittle `alias_method` chains.",
        followUps: ["Where do class methods live inside Ruby's eigenclass (singleton class) hierarchy?", "Why can `method_missing` without `respond_to_missing?` break `Object#method` introspection?"],
      },
      {
        difficulty: "Hard",
        question: "Compare `define_method` against `method_missing` for Ruby DSLs across performance and debugging.",
        answer: "`define_method` registers real compiled methods cleanly onto the class at load time so inline method caches work at full speed and `.methods`/`respond_to?` see them automatically. `method_missing` pays full method-lookup failure walks up `BasicObject` before interception and breaks introspection unless paired carefully with `respond_to_missing?`.",
        explanation: "Prefer static generation via `define_method` whenever the finite set of dynamic attributes is known upfront (e.g., ActiveRecord column accessors).",
        practicalExample: "Generating dynamic permission helpers `can_edit_#{role}?` once via `define_method` avoids repeated `method_missing` allocations under traffic.",
        followUps: ["How does `BasicObject#method_missing` interact with typos vs valid DSL calls?", "Compare `instance_eval` vs `class_eval` regarding `self` and scope."],
      },
      {
        difficulty: "Hard",
        question: "How does CRuby's Global VM Lock (GVL) affect multi-threaded servers like Puma or Sidekiq?",
        answer: "CRuby's GVL lets only one thread execute Ruby bytecode per process at a time, serializing pure CPU math across threads; however, whenever a thread blocks on database sockets, HTTP calls, or filesystem I/O, CRuby releases the GVL so sibling threads proceed concurrently inside one process.",
        explanation: "Therefore I/O-heavy Rails endpoints get genuine concurrency from 5 Puma threads per worker, paired with forked multi-worker processes across CPU cores.",
        practicalExample: "Increasing Puma threads from 5 to 50 for a CPU-heavy PDF parser stalls response times with thread-switching contention—scale OS worker processes instead.",
        followUps: ["How do Ruby 3 Fibers / Fiber Scheduler and Ractors address async I/O vs parallel CPU?", "How does YJIT accelerate Ruby without breaking existing C extensions?"],
      },
      {
        difficulty: "Expert",
        question: "Why does dynamically converting arbitrary untrusted user HTTP params into Symbols (`params[:type].to_sym`) still carry design caution even after Ruby 2.2 Symbol GC?",
        answer: "While modern CRuby garbage-collects dynamic 'immortal vs mortal' symbols created at runtime, converting arbitrary user input directly to Symbols still skips strict domain allowlisting, bloats symbol tables briefly during bursts, and can pass unvalidated method names into `.public_send(user_input)` creating security elevation bugs.",
        explanation: "Always maintain explicit string/symbol allowlists (`ALLOWED.fetch(key)`) instead of unchecked `.to_sym` + `.send()` metaprogramming.",
        practicalExample: "Calling `record.public_send(params[:action])` lets an attacker pass `destroy` or `delete` unless strictly constrained to whitelisted UI actions.",
        followUps: ["How does Ruby's `GC.compact` reduce CoW memory dirtying across forked Puma workers?", "What is a Ruby `Lazy` Enumerator (`(1..).lazy`) and when does it shine?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Ruby blocks, Procs/lambdas, and GVL internals?", answer: "Yes, modules cover objects, mixins (`include`/`prepend`/`extend`), blocks/procs, metaprogramming, and CRuby concurrency." },
      { question: "Should I pair Ruby with Ruby on Rails prep?", answer: "Yes, practice Rails MVC, ActiveRecord N+1, and Sidekiq at /ai-interview/backend/ruby-on-rails." },
      { question: "Can I practice without a microphone?", answer: "Yes, use Text-Only Mode cleanly from desktop or mobile browsers." },
      { question: "Is Question 1 available without login?", answer: "Yes, start Question 1 free right away before creating an account." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, your 0–100 (0–4) rubric feedback includes strengths, missed concepts, and expected model answers." },
    ],
  },

  "/ai-interview/programming/kotlin": {
    directAnswer:
      "Kotlin interviews test null-safety discipline, functional expressiveness, and structured concurrency: nullable types (`?.`, `?:`, `let`), `sealed class/interface` exhaustive modeling, `inline`/`reified` generics erasing JVM limits, Kotlin Coroutines structured scopes (`coroutineScope` vs `supervisorScope`), `Dispatchers`, and hot `SharedFlow`/`StateFlow` vs cold `Flow`.",
    definition:
      "This Kotlin track covers 7 modules spanning Kotlin type safety, OOP/data/sealed classes, collection pipelines, Coroutines & Flow concurrency, inline/reified generics, and Kotlin Multiplatform fundamentals.",
    whyImportant:
      "Android (Jetpack Compose) and modern Spring Boot / Ktor backends run heavily on Kotlin; hiring panels check specifically for structured concurrency leak avoidance and blocking-on-Main thread bugs.",
    targetAudience:
      "Android Kotlin Engineers, JVM Backend Engineers migrating from Java to Kotlin, and Kotlin Multiplatform developers.",
    keyTakeaways: [
      "Understand why `viewModelScope` / structured concurrency cancels child coroutines automatically instead of launching orphaned `GlobalScope` leaks.",
      "Switch CPU work cleanly to `Dispatchers.Default` and blocking JDBC/disk calls to `Dispatchers.IO`, keeping `Dispatchers.Main` strictly non-blocking.",
      "Compare cold `Flow` (re-executes per collector) against hot `StateFlow` (UI latest-state holder with `distinctUntilChanged`).",
    ],
    practiceTip: "Pair Kotlin fundamentals cleanly with our Android track (/ai-interview/mobile/android) or Spring Boot (/ai-interview/backend/spring-boot).",
    prepLevels: [
      { level: "Beginner", focus: "Learn `val` vs `var`, nullable `T?`, safe calls `?.` + Elvis `?:`, `when` expressions, and `data class`." },
      { level: "Fresher / Student", focus: "Explain `sealed class` exhaustiveness, extension functions, scope functions (`let`/`apply`/`also`/`run`), and `object` singletons." },
      { level: "Intermediate", focus: "Compare `suspend` continuation machines with threads, `launch` vs `async/await`, and `Sequence` lazy evaluation." },
      { level: "Experienced", focus: "Design structured concurrency cancellation (`coroutineScope` vs `supervisorScope`), cold `Flow` vs `StateFlow`/`SharedFlow`, and `inline/reified`." },
      { level: "Advanced", focus: "Debug non-cooperative `CancellationException` swallowing, Dispatcher thread starvation, `crossinline`/`noinline`, and KMP expect/actual." },
    ],
    moduleSubtopics: {
      "null-safety": ["Platform types from Java (`T!`)", "Elvis & smart casts", "`lateinit` vs `by lazy`"],
      coroutines: ["`suspend` state machine CPS", "`Dispatchers.Main/IO/Default`", "`supervisorScope` child fault isolation"],
      "oop-and-functional-programming": ["`sealed interface` algebraic states", "`Sequence` vs eager `List` chains", "Scope functions"],
      "generics-and-advanced-kotlin": ["`inline` + `reified` type survival", "`in`/`out` declaration-site variance", "`value class` zero-overhead wrappers"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `lateinit var` and `by lazy` initialization in Kotlin.",
        answer: "`lateinit var` declares a mutable non-null reference promised to be assigned before read (typically via DI/lifecycle callbacks like `onCreate`), failing only for primitives; `by lazy` initializes a read-only `val` lazily on first access thread-safely by default, supporting primitives too.",
        explanation: "Never overuse `!!` non-null assertions where safe `?.let` or explicit `requireNotNull` makes failures readable.",
        practicalExample: "Use `@Inject lateinit var repo` for Dagger/Hilt fields and `private val regex by lazy { Regex(...) }` for expensive immutable helpers.",
        followUps: ["What happens when Kotlin calls a Java method returning unannotated `@Nullable`/`@NotNull` platform types (`String!`)?", "Contrast `val` read-only reference vs runtime immutability."],
      },
      {
        difficulty: "Medium",
        question: "Why does `sealed interface` / `sealed class` pair better with `when` expressions than an ordinary `enum` for modeling UI or API states?",
        answer: "An `enum` restricts every constant to the same shared fields, whereas a `sealed` hierarchy lets each finite subtype carry its own rich payload (`Loading`, `Success(val items: List<Item>)`, `Error(val code: Int)`) while still letting the compiler enforce exhaustive `when` handling at compile time.",
        explanation: "Returning a `when` result as an expression turns adding a new state subtype into an instant compiler error if any screen ignores it.",
        practicalExample: "Jetpack Compose UI screens render `when (uiState)` directly over sealed loading/content/error models with zero invalid null fields.",
        followUps: ["When should a small `value class UserId(val raw: String)` replace raw Strings cleanly?", "Compare `let` vs `apply` vs `also` return values."],
      },
      {
        difficulty: "Medium",
        question: "How do `inline` and `reified` type parameters work around JVM generic type erasure in Kotlin?",
        answer: "Normally JVM bytecode erases `<T>` parameters at runtime. Marking a helper `inline fun <reified T> parse(json: String)` copies the function body directly into each caller with the concrete class token substituted—allowing `T::class.java` or `is T` checks cleanly without passing `Class<T>` manually.",
        explanation: "`reified` ONLY works on `inline` functions because the compiler knows `T` statically at each call site.",
        practicalExample: "Writing `intent.getParcelable<Order>()`, `Gson().fromJson<User>(str)`, or Compose `viewModel<ProfileVM>()` relies on `inline reified` ergonomics.",
        codeExample: {
          language: "kotlin",
          title: "Inline Reified Type Check",
          code: `inline fun <reified T> List<*>.filterIsType(): List<T> =
    filterIsInstance<T>() // concrete type T survives at inline call site!`,
        },
        followUps: ["Why shouldn't huge multi-hundred-line functions be marked `inline`?", "What does `crossinline` or `noinline` unlock on inline lambdas?"],
      },
      {
        difficulty: "Hard",
        question: "Compare `coroutineScope` and `supervisorScope` when one child coroutine throws an exception.",
        answer: "Inside `coroutineScope`, ANY child failure cancels the parent scope and all sibling coroutines immediately (all-or-nothing atomic work). Inside `supervisorScope`, one child failing does NOT cancel sibling children or the parent—ideal for independent dashboard widgets or ViewModels—though uncaught exceptions still need explicit `CoroutineExceptionHandler` or `runCatching`.",
        explanation: "Note one critical trap: in `supervisorScope`, `async` holds exceptions until `.await()`, so calling `.await()` without `try/catch` still throws into the parent.",
        practicalExample: "Fetching user profile + feed + notifications concurrently inside a home screen uses `supervisorScope` so one failed notifications badge doesn't abort the whole screen.",
        followUps: ["Why must `catch (e: Exception)` NEVER swallow `CancellationException` cleanly inside coroutines?", "Why is launching work in `GlobalScope` an anti-pattern?"],
      },
      {
        difficulty: "Hard",
        question: "Compare cold `Flow<T>` against hot `StateFlow<T>` and `SharedFlow<T>` in UI and service layers.",
        answer: "A cold `Flow` executes its producer block lazily and independently each time a collector starts collecting (great for network/DB streams); hot `SharedFlow` broadcasts events to multiple active subscribers regardless of collectors (one-off navigation/toasts); `StateFlow` is a specialized conflated `SharedFlow` holding a single latest `.value` with equality checks (`distinctUntilChanged`) ideal for UI state.",
        explanation: "Turning a cold `flow { ... }` into `StateFlow` cleanly with `.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), initial)` stops upstream work smoothly 5 seconds after UI backgrounds.",
        practicalExample: "Never model one-shot snackbar errors in `StateFlow` without consuming them cleanly, or rotating the phone replays the toast endlessly!",
        followUps: ["Why can `flowOn(Dispatchers.IO)` switch upstream emission dispatchers without affecting downstream collectors?", "Compare `collectLatest` vs `collect` for fast search queries."],
      },
      {
        difficulty: "Expert",
        question: "Contrast eager Kotlin `List` chain transformations (`map`/`filter`/`take`) against lazy `Sequence` pipelines.",
        answer: "`Iterable` chains (`list.map{}.filter{}`) allocate a full intermediate list at every step horizontally across all elements before starting the next step. Calling `.asSequence()` evaluates operations lazily element-by-element vertically and short-circuits immediately upon `.first()` or `.take(k)`, eliminating intermediate collections for large streams.",
        explanation: "For tiny 10-element lists, `Sequence` wrapper object allocations make eager `Iterable` slightly faster—use `asSequence()` cleanly for large collections or multi-step filtering with early termination.",
        practicalExample: "Scanning 100,000 parsed log lines to find the first 5 error records evaluates ~50 items lazily with `.asSequence()` instead of transforming 100,000 items twice.",
        followUps: ["Why does `Mutex` in Kotlin Coroutines suspend rather than blocking OS threads like `synchronized`?", "Explain declaration-site `out` (covariance) and `in` (contravariance) in Kotlin generics."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Kotlin Coroutines, Flow, and Null Safety?", answer: "Yes, all 7 Kotlin modules cover null safety, sealed/data classes, inline reified generics, Coroutines, Flow, and KMP." },
      { question: "Should Android developers take both Kotlin and Android tracks?", answer: "Yes, pair /ai-interview/programming/kotlin with /ai-interview/mobile/android for Compose, ViewModel, and Hilt questions." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, start Question 1 immediately without an account." },
      { question: "Can I type responses instead of voice?", answer: "Yes, Text-Only Mode lets you answer cleanly from any browser." },
      { question: "How does PrepSpaces score Kotlin interviews?", answer: "Answers receive 1–10 scores on 5 rubric criteria alongside covered points and ideal model explanations." },
    ],
  },

  "/ai-interview/programming/swift": {
    directAnswer:
      "Swift programming interviews examine memory lifecycle and safe concurrency: Automatic Reference Counting (ARC) vs `weak` and `unowned` retain cycles, value semantics (`struct`/`enum` Copy-on-Write) vs `class`, Protocol-Oriented Programming (`associatedtype` & existential `any` vs generic `some`), Swift Concurrency (`async`/`await`, `actor` data-race isolation, `@MainActor`, `Sendable`).",
    definition:
      "This Swift track covers 8 modules spanning optionals, struct vs class copy-on-write, protocols/generics, ARC memory leaks, Swift Structured Concurrency & Actors, error handling, and performance.",
    whyImportant:
      "iOS and macOS teams expect bug-free memory lifetimes without UI sluggishness or `@MainActor` race hazards—especially retain cycles hiding inside escaping closures.",
    targetAudience:
      "iOS/macOS Developers, Apple-platform Engineers, Server-Side Swift devs, and Mobile candidates prepping for Apple or product teams.",
    keyTakeaways: [
      "Break closure retain cycles with `[weak self]` when `self` owns an escaping closure stored long-term; distinguish `weak` (nil-safe Optional) from `unowned` (crashes if target deallocates).",
      "Prefer immutable `struct` and `enum` with associated values for models/UI state; note Swift Collections optimize `struct` copies lazily via Copy-on-Write.",
      "Use Swift `actor` isolation to guard mutable state cleanly across async tasks without manual locks, watching out for actor reentrancy across `await`!",
    ],
    practiceTip: "Pair Swift language rounds with our iOS & SwiftUI track (/ai-interview/mobile/ios).",
    prepLevels: [
      { level: "Beginner", focus: "Learn `let`/`var`, optionals (`if let`, `guard let`, `??`), enums with associated values, and `struct` vs `class`." },
      { level: "Fresher / Student", focus: "Explain ARC retain cycles, `weak` vs `unowned`, protocol extensions, and `throws`/`do-try-catch`." },
      { level: "Intermediate", focus: "Capture lists `[weak self]` inside escaping closures, generic protocols with `some` opaque vs `any`, and `Codable`." },
      { level: "Experienced", focus: "Design Swift Concurrency (`Task`, `TaskGroup`, `actor`, `@MainActor`), `Sendable` checking, and Copy-on-Write storage." },
      { level: "Advanced", focus: "Audit actor reentrancy invariants across suspension points, existential container overhead, witness tables, and Instruments Leaks." },
    ],
    moduleSubtopics: {
      "optionals-and-type-system": ["`guard let` early exits", "Enums with associated values", "Optional chaining & `Result`"],
      "arc-and-memory-management": ["Strong reference cycles", "`weak` vs `unowned` traps", "Escaping closure `[weak self]`"],
      concurrency: ["Structured `async let` / `TaskGroup`", "Actor isolation & reentrancy", "`@MainActor` & `Sendable`"],
      "structs-classes-and-protocols": ["Value semantics + Copy-on-Write", "`some Protocol` vs `any Protocol`", "Witness table dispatch"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare Swift `struct` and `class`, and explain Copy-on-Write (CoW) in Swift collections like `Array`.",
        answer: "`struct` is a value type where assignments produce independent logical copies (no inheritance, no shared mutation surprises), while `class` is an ARC-managed reference type supporting inheritance and shared identity. Swift `Array` and `Dictionary` are value structs backed by internal heap buffers that share underlying storage until one copy mutates (`isKnownUniquelyReferenced`), deferring copying until needed.",
        explanation: "You get safe isolated value semantics without blindly duplicating megabytes when merely passing arrays read-only.",
        practicalExample: "Passing a 10,000-item `Array<Product>` read-only into a SwiftUI list view copies only its lightweight wrapper header—never the 10k buffer.",
        followUps: ["When should a custom large struct implement Copy-on-Write manually?", "Compare `struct` static method dispatch vs `class` virtual dispatch."],
      },
      {
        difficulty: "Medium",
        question: "Distinguish `weak` from `unowned` references under ARC, and explain when `[weak self]` prevents closure retain cycles.",
        answer: "Both `weak` and `unowned` avoid incrementing ARC strong retain counts to break reference cycles. `weak` must be an optional `var` that Swift automatically sets to `nil` when the target deallocates (safe after dealloc), whereas `unowned` assumes the instance strictly outlives the reference and triggers a fatal runtime crash if accessed afterward.",
        explanation: "Use `[weak self]` in long-lived escaping closures stored on delegates, timers, or ViewModels; ephemeral synchronous calls like `arr.map { ... }` or one-off `UIView.animate` don't create cycles automatically.",
        practicalExample: "A `NetworkLoader` held by `ProfileVC` storing an escaping completion closure capturing `self` strongly keeps `ProfileVC` alive forever unless `[weak self]` breaks the loop.",
        codeExample: {
          language: "swift",
          title: "Breaking Closure Retain Cycle With [weak self]",
          code: `service.onUpdate = { [weak self] items in
    guard let self else { return }
    self.render(items)
}`,
        },
        followUps: ["Why does `[weak self]` NOT always prevent crashes if you guard before an async network call?", "Compare `[weak self]` with `Task` cancellation on `deinit`."],
      },
      {
        difficulty: "Medium",
        question: "Compare `some Protocol` (opaque type) and `any Protocol` (existential type) in Swift 5.7+.",
        answer: "`some Protocol` denotes ONE concrete underlying type chosen by the implementation (preserving static identity, enabling compiler inlining and `Self`/associatedtype constraints cleanly), whereas `any Protocol` boxes arbitrary heterogeneous conforming types inside a runtime existential container with dynamic dispatch.",
        explanation: "SwiftUI `var body: some View` works cleanly without existential overhead because every concrete screen resolves one concrete compiled view tree type.",
        practicalExample: "Use `func load(source: some DataSource)` for clean fast generics, and reserve `[any Widget]` strictly when storing mixed concrete types in one array.",
        followUps: ["How does Swift's Protocol Witness Table (PWT) compare with Objective-C dynamic `objc_msgSend`?", "Why did Swift start requiring explicit `any` keyword on existential types?"],
      },
      {
        difficulty: "Hard",
        question: "Explain Swift `actor` isolation AND why 'actor reentrancy' can still introduce state bugs across `await`!",
        answer: "A Swift `actor` protects its mutable properties by allowing only one task at a time to run synchronous code on the actor (eliminating low-level data races). However, whenever an actor method suspends at an `await` (e.g., downloading an image), the actor unlocks so OTHER tasks can enter and mutate state before the first task resumes!",
        explanation: "Because of actor reentrancy, never assume state checked BEFORE an `await` still holds AFTER the `await`—re-validate invariants or store in-flight `Task` handles cleanly.",
        practicalExample: "An `ImageCache` actor checking `if cache[url] == nil`, awaiting network download, and writing afterward will download the same image twice unless storing an in-flight `enum Entry { case inProgress(Task<UIImage, Error>); case ready(UIImage) }` BEFORE suspending!",
        followUps: ["How does `@MainActor` ensure UI mutations stay strictly on the main thread cleanly?", "What does `Sendable` verify at compile time in Swift 6 strict concurrency?"],
      },
      {
        difficulty: "Hard",
        question: "Compare `async let`, `withTaskGroup`, and unstructured `Task {}` across cancellation propagation.",
        answer: "`async let` and `withTaskGroup` create structured child tasks tied lexically to their enclosing scope—automatically cancelling unfinished children if the parent cancels or throws (and awaiting completion before exit). `Task { ... }` creates an unstructured top-level task that inherits actor context/priority ONLY—requiring manual handle storage and `.cancel()` cleanup.",
        explanation: "Prefer structured concurrency (`async let` / `TaskGroup`) over dangling `Task {}` fire-and-forget calls whenever work belongs to a screen or request lifecycle.",
        practicalExample: "Using SwiftUI `.task(id: query)` automatically cancels obsolete search fetches when the user types a new character or leaves the view!",
        followUps: ["What difference exists between `Task { }` and `Task.detached { }`?", "How does `try Task.checkCancellation()` handle long CPU parsing loops cleanly?"],
      },
      {
        difficulty: "Expert",
        question: "How do Swift `~Copyable` noncopyable types and borrowing/consuming ownership modifiers (`borrowing`/`consuming`) optimize zero-overhead systems programming?",
        answer: "Marked `~Copyable`, structs/enums restrict values to unique move-only ownership (`deinit` runs deterministically without ARC heap overhead), while `borrowing` and `consuming` parameter modifiers avoid defensive ARC retain/release traffic or unintended value copies across performance-critical paths.",
        explanation: "File descriptors and scoped locks modeled as `~Copyable` prevent accidental duplication (`close()` twice) natively in the Swift type system.",
        practicalExample: "Wrapping a POSIX file descriptor in a `~Copyable` struct ensures the compiler enforces single close semantics cleanly on scope exit.",
        followUps: ["How do Swift `CheckedContinuation` vs `UnsafeContinuation` wrap legacy delegate/completion APIs safely?", "What crash happens if a `CheckedContinuation` is resumed zero or two times?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Swift ARC, value types, and Swift Concurrency?", answer: "Yes, all 8 Swift modules span optionals, ARC retain cycles, structs/CoW, protocols (`some`/`any`), actors, and structured concurrency." },
      { question: "Should iOS engineers also practice the iOS track?", answer: "Yes, pair Swift interviews with /ai-interview/mobile/ios covering SwiftUI, UIKit, Core Data, and lifecycle." },
      { question: "Does PrepSpaces highlight Apple-level concurrency pitfalls like actor reentrancy?", answer: "Yes, Advanced and Experienced levels directly evaluate actor reentrancy, `Sendable`, and `[weak self]` precision." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Are webcam or downloads required?", answer: "No, webcam is optional off by default and everything runs inside your browser." },
    ],
  },
};
