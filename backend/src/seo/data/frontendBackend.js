/**
 * Bespoke SEO, AEO & GEO content for all 7 Frontend & 10 Backend AI Interview pages (17 tracks).
 */

export const FRONTEND_BACKEND_SEO = {
  // =========================================================================
  // FRONTEND (7)
  // =========================================================================
  "/ai-interview/frontend/react": {
    directAnswer:
      "React.js interviews test rendering mechanics and state discipline beyond JSX basics: Virtual DOM Fiber reconciliation and list keys, Hooks ordering rules, `useEffect` cleanup and stale closures, controlled vs uncontrolled inputs, Context re-render fan-out vs Redux/Zustand/TanStack Query, and concurrent transitions.",
    definition:
      "The React.js interview track covers 11 structured modules spanning JSX, state & props, Hooks (`useEffect`, `useRef`, `useMemo`), Redux/Zustand, React Router, API synchronization, Core Web Vitals optimization, and Vitest/RTL testing.",
    whyImportant:
      "Senior frontend engineers must stop cascading unnecessary re-renders, race conditions in effect fetches, and broken list key state without cargo-culting `useCallback` everywhere.",
    targetAudience:
      "React Frontend Engineers, UI Architecture Leads, Next.js Full-Stack Developers, and JavaScript Engineers.",
    keyTakeaways: [
      "Keys identify element identity across renders—using array index keys breaks input state or animations whenever items reorder or filter.",
      "Always pair `useEffect` subscriptions/fetches cleanly with cleanup functions (`AbortController`) to prevent stale responses overwriting fresh state.",
      "Reserve `useMemo`/`React.memo` for measured expensive subtrees or referentially stable props—not premature micro-wrapping on trivial primitives.",
    ],
    practiceTip: "Pair React.js general rounds with our focused module pages on React Hooks and React Performance.",
    prepLevels: [
      { level: "Beginner", focus: "Learn JSX rules, props immutability, lifted state, list `key` identity, and conditional rendering." },
      { level: "Fresher / Student", focus: "Explain `useState` batching, `useEffect` dependency arrays, controlled inputs, and Context prop-drilling relief." },
      { level: "Intermediate", focus: "Eliminate stale closures, fetch race conditions (`AbortController`), custom hooks, and `useRef` mutable persistence." },
      { level: "Experienced", focus: "Architect server-state caching (TanStack Query), split Context providers, virtualization, and Profiler commit audits." },
      { level: "Advanced", focus: "Understand React Fiber double buffering & lanes, `useTransition`/`useDeferredValue`, hydration mismatches, and ErrorBoundaries." },
    ],
    moduleSubtopics: {
      "react-hooks": ["Rules of Hooks linked-list order", "Stale closure refs", "Effect cleanup & `AbortController`"],
      "context-api-and-state-management": ["Context consumer re-renders", "Zustand selectors vs Redux Toolkit", "Server state vs UI state"],
      "performance-optimization": ["Fiber reconciliation & stable keys", "List virtualization", "React.lazy route splitting"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does using an array `index` as a React list `key` break component state when items are prepended or sorted?",
        answer: "React reconciles siblings across renders by matching `key` identity. If items shift position while keeping index keys `0, 1, 2`, React assumes Item 0 stayed the same component instance—preserving stale internal state or uncontrolled DOM input text onto the wrong moved data item.",
        explanation: "Use stable unique domain IDs (`item.id`) so React moves existing Fiber nodes intact or cleanly mounts/unmounts changed records.",
        practicalExample: "Deleting Row 0 from a comment list keyed by index leaves Row 0's expanded reply textarea hanging open on the *new* top item!",
        followUps: ["When is index-as-key completely harmless in React?", "What happens when a changing key prop is placed intentionally on a `<Form key={userId} />`?"],
      },
      {
        difficulty: "Medium",
        question: "Why do `useEffect` fetch calls suffer UI race conditions on fast user navigation, and how do you fix them cleanly?",
        answer: "If Request A (slower, query='re') resolves *after* Request B (faster, query='react'), naive `setResults(data)` overwrites fresh results with stale ones. Clean up inside `useEffect` using `AbortController` (or an `ignore = false` boolean flag) so older requests abort or skip state updates upon cleanup.",
        explanation: "Better yet, adopt a dedicated cache library like TanStack Query or framework loaders so cancellation, deduplication, and caching aren't hand-rolled in every component.",
        practicalExample: "Rapidly clicking between Customer #1 and Customer #2 profile tabs avoids displaying Customer #1's delayed balance under Customer #2's name.",
        codeExample: {
          language: "javascript",
          title: "Aborting Stale Fetches Inside useEffect",
          code: `useEffect(() => {
  const ctrl = new AbortController();
  fetch(\`/api/search?q=\${encodeURIComponent(q)}\`, { signal: ctrl.signal })
    .then((r) => r.json())
    .then(setItems)
    .catch((err) => { if (err.name !== "AbortError") setError(err); });
  return () => ctrl.abort();
}, [q]);`,
        },
        followUps: ["Why does React 18+ StrictMode intentionally run mount -> cleanup -> mount twice in dev?", "When shouldn't derived values use `useEffect` + `setState` at all?"],
      },
      {
        difficulty: "Medium",
        question: "Why can React Context cause unnecessary subtree re-renders at scale, and how do you mitigate it?",
        answer: "Whenever Context's `value` object identity changes, EVERY consumer calling `useContext` inside that provider re-renders—even components reading only one untouched slice of a giant context object.",
        explanation: "Mitigate by splitting state and dispatch into separate providers (`StateCtx` / `DispatchCtx`), memoizing `value` objects, moving local state down closer to leaves, or adopting selector-based stores (Zustand / Redux Toolkit).",
        practicalExample: "Putting both `theme` and fast-ticking `mouseCoords` inside one root `AppContext` re-renders navigation bars on every pointer frame until split cleanly.",
        followUps: ["Compare server-cache state (TanStack Query) against client UI state (Zustand).", "Does wrapping child components in `children` props save them from parent state re-renders?"],
      },
      {
        difficulty: "Hard",
        question: "How does React Fiber enable interruptible rendering, and when do `useTransition` and `useDeferredValue` improve INP latency?",
        answer: "React Fiber breaks tree reconciliation into linked-list Fiber units across current and workInProgress trees paired with priority lanes. Wrapping non-urgent expensive filter/tab updates in `startTransition` marks them interruptible low-priority lanes so urgent user keystrokes render immediately without blocking UI frames.",
        explanation: "`useTransition` wraps a state setter you own; `useDeferredValue` defers a fast-changing prop passed from a parent cleanly.",
        practicalExample: "Typing smoothly into a 10,000-row filter table updates the controlled input in <16ms while deferring heavy chart/table filtering cleanly.",
        followUps: ["Why shouldn't controlled text input state itself be wrapped in `startTransition`?", "How does React 19 Compiler affect manual `useMemo`/`useCallback` boilerplate?"],
      },
      {
        difficulty: "Hard",
        question: "What causes React SSR hydration mismatch errors, and what safe pattern handles client-only values like `localStorage` or local timezones?",
        answer: "Hydration mismatches occur when server-rendered HTML differs from the initial client render tree (e.g., reading `window.innerWidth`, random IDs, or `new Date().toLocaleTimeString()` unconditionally on first pass). Fix by keeping the first client render identical to server markup and populating client-only values after mount via `useEffect` (or `useId()` for deterministic IDs).",
        explanation: "Suppressing mismatches globally hides broken accessibility attributes and stale UI.",
        practicalExample: "Rendering a 'Welcome back' banner straight from browser cookies/localStorage only inside a post-mount state flag keeps SSR and initial hydration aligned.",
        followUps: ["Why does `useId()` generate deterministic IDs across streaming SSR boundaries?", "How does selective hydration with `<Suspense>` keep interactive widgets clickable before heavy charts finish downloading?"],
      },
      {
        difficulty: "Expert",
        question: "Compare DOM layout trashing vs React commit-phase costs when profiling a slow interactive data grid.",
        answer: "React DevTools Flamegraph measures JavaScript render/diff duration, whereas Chrome Performance tab reveals long Tasks spanning style recalculation, forced synchronous layout reflows (`getBoundingClientRect` after DOM writes), and paint compositing. Switching 5,000 rows via `React.memo` still paints 5,000 heavy DOM nodes unless paired with window virtualization.",
        explanation: "Virtualization (rendering only visible ~20 viewport rows + overscan) eliminates both React reconciliation AND browser layout/paint overhead simultaneously.",
        practicalExample: "Combining TanStack Virtual with memoized row components dropped Interaction to Next Paint (INP) from 480ms to 28ms on a financial dashboard.",
        followUps: ["When do Error Boundaries catch errors vs silently miss event handlers and async promises?", "Compare `useLayoutEffect` vs `useEffect` timing around browser paint."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover React Hooks and Fiber performance?", answer: "Yes, plus dedicated subtopic pages at /ai-interview/frontend/react/react-hooks and /performance-optimization." },
      { question: "Are Next.js App Router and RSC included too?", answer: "We have both React modules here and a dedicated Next.js interview track at /ai-interview/frontend/nextjs." },
      { question: "Can I study React & Frontend concepts first?", answer: "Yes, read concise guides at /concepts/frontend free." },
      { question: "Do I need a webcam or mic to start?", answer: "No. Text-Only Mode runs silently without mic/webcam permissions." },
      { question: "Can I try Question 1 free before signing in?", answer: "Yes, test Question 1 immediately and inspect instant 0–100 scoring." },
    ],
  },

  "/ai-interview/frontend/angular": {
    directAnswer:
      "Angular interviews examine structured enterprise architecture: Signals vs Zone.js `Default`/`OnPush` change detection, RxJS flattening operators (`switchMap`, `mergeMap`, `concatMap`, `exhaustMap`), hierarchical Dependency Injection (`root` vs component `providers`), standalone components, lazy routing guards, and memory leak cleanup (`takeUntilDestroyed`).",
    definition:
      "This Angular track covers 9 modules spanning TypeScript strict templates, components/Signals, directives & pipes, hierarchical DI, RxJS reactive streams, router guards, reactive forms, change detection optimization, and Jasmine/Jest testing.",
    whyImportant:
      "Large enterprise SPAs fail mainly through forgotten RxJS subscriptions leaking memory and inefficient Zone.js checks triggering full-tree diffs; Angular interviewers probe reactive operator choice relentlessly.",
    targetAudience:
      "Angular Frontend Engineers, Enterprise Full-Stack (.NET/Spring + Angular) Developers, and UI Leads.",
    keyTakeaways: [
      "Master RxJS flattening map differences: `switchMap` cancels prior (typeahead search), `exhaustMap` ignores new while busy (login submit), `concatMap` queues strictly in order, `mergeMap` runs concurrently.",
      "Prefer `OnPush` + Angular Signals (moving toward zoneless) so change detection updates only affected views rather than walking the entire tree.",
      "Avoid nested `.subscribe()` chains cleanly via `async` pipe, `toSignal()`, or `takeUntilDestroyed(destroyRef)`.",
    ],
    practiceTip: "Pair Angular cleanly with TypeScript (/ai-interview/programming/typescript) and Web Accessibility.",
    prepLevels: [
      { level: "Beginner", focus: "Learn standalone components, data binding (`[]`, `()`, `[()]`), structural `@if`/`@for` control flow, and lifecycle hooks." },
      { level: "Fresher / Student", focus: "Explain `ngOnInit` vs constructor, Reactive vs Template-driven Forms, basic Services (`@Injectable`), and routing." },
      { level: "Intermediate", focus: "Differentiate `switchMap`/`mergeMap`/`concatMap`/`exhaustMap`, `Subject` vs `BehaviorSubject`, and `async` pipe cleanup." },
      { level: "Experienced", focus: "Optimize `OnPush` change detection, Angular Signals (`signal`, `computed`, `effect`), HTTP Interceptors, and lazy routes." },
      { level: "Advanced", focus: "Analyze Injector resolution modifiers (`@Optional`/`@Self`/`@SkipSelf`/`@Host`), custom RxJS operators, SSR hydration, and zoneless Angular." },
    ],
    moduleSubtopics: {
      "rxjs-and-observables": ["`switchMap` vs `exhaustMap` vs `concatMap`", "`BehaviorSubject` vs `ReplaySubject`", "Leak-free `takeUntilDestroyed`"],
      "change-detection": ["`Default` Zone.js checks vs `OnPush`", "Signals fine-grained reactivity", "Zoneless architecture"],
      "services-and-dependency-injection": ["Root vs element injector tree", "`InjectionToken` & `inject()`", "Functional HTTP interceptors"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does Angular advise keeping constructors lightweight (DI only) and placing API initialization inside `ngOnInit()`?",
        answer: "During class construction, Angular has NOT yet bound `@Input()` property values or initialized child inputs cleanly. `ngOnInit()` fires once after the first input bindings resolve, keeping component instantiation deterministic and fast to test.",
        explanation: "With modern `inject()` and signal inputs (`input()`), DI and initialization remain clean without bloated constructors.",
        practicalExample: "Fetching user details via `this.userId` inside a constructor sees `undefined` unless deferred to `ngOnInit()` or reactive `effect()`/`toObservable()`.",
        followUps: ["Compare `ngOnChanges` vs Angular Signal `computed()` derivations.", "What lifecycle hook safely touches `ViewChild` DOM nodes?"],
      },
      {
        difficulty: "Medium",
        question: "Distinguish RxJS `switchMap`, `mergeMap`, `concatMap`, and `exhaustMap` with exact UI scenarios.",
        answer: "`switchMap` unsubscribes/cancels any prior inner Observable when a new outer event arrives (ideal for autocomplete search); `exhaustMap` ignores new outer events until the active inner Observable completes (ideal for form Submit/Pay buttons preventing double charges); `concatMap` queues strictly in arrival order (sequential writes); `mergeMap` runs all concurrently without ordering guarantees.",
        explanation: "Picking the wrong flattening operator causes subtle race bugs or dropped saves under rapid clicks.",
        practicalExample: "Switching a payment submit button from `mergeMap` to `exhaustMap` immediately prevents double billing on impatient double-clicks.",
        codeExample: {
          language: "typescript",
          title: "Search Typeahead vs Submit Guard in RxJS",
          code: `// Search cancels prior in-flight HTTP call:
this.searchControl.valueChanges.pipe(
  debounceTime(250),
  distinctUntilChanged(),
  switchMap((term) => this.api.search(term)),
  takeUntilDestroyed()
);`,
        },
        followUps: ["How does `BehaviorSubject` differ from `ReplaySubject(1)`?", "Why do nested `.subscribe()` blocks inside components leak and cause races?"],
      },
      {
        difficulty: "Medium",
        question: "How does `ChangeDetectionStrategy.OnPush` reduce unnecessary checks in Angular?",
        answer: "`Default` strategy traverses every component down the tree whenever Zone.js patches async events (timers, XHR, clicks). `OnPush` skips checking a component subtree unless an `@Input()` reference changes (`===`), a DOM event originates inside that component/child, an `async` pipe emits, a Signal read inside the template updates, or `ChangeDetectorRef.markForCheck()` triggers.",
        explanation: "Mutating an array in-place (`items.push(x)`) keeps the same array reference and silently skips `OnPush` updates—treat inputs immutably!",
        practicalExample: "Pairing `OnPush` + pure immutable updates or Signals cuts Angular frame check durations dramatically across large ERP grids.",
        followUps: ["What breaks when using Zone.js without `OnPush` on rapid scroll or mousemove events?", "Compare `detectChanges()` vs `markForCheck()`."],
      },
      {
        difficulty: "Hard",
        question: "Compare Angular Signals (`signal`, `computed`, `effect`) with RxJS Observables—where does each belong?",
        answer: "Signals model synchronous, always-present reactive state and glitch-free derived values (`computed` memoizes lazily and cleans up dependencies automatically without explicit unsubscribes), whereas RxJS excels at complex asynchronous event streams over time (debouncing, retries, race cancellation, WebSockets).",
        explanation: "Modern Angular cleanly uses RxJS at the async HTTP/event boundary (`toSignal`) and Signals inside components/stores for granular template updates.",
        practicalExample: "Filtering local shopping cart totals belongs cleanly in `computed()`; debounced multi-API search orchestration stays in RxJS + `toSignal()`.",
        followUps: ["Why can mutating a signal directly inside an `effect()` trigger infinite loops or require design rethink?", "How do Signals pave the path toward Zoneless Angular apps?"],
      },
      {
        difficulty: "Hard",
        question: "Explain Angular's Hierarchical Dependency Injection tree (EnvironmentInjector vs NodeInjector) and modifiers like `@Self` or `@SkipSelf`.",
        answer: "Angular resolves dependencies upward starting from the requesting component's Element/NodeInjector tree (useful for per-widget local services provided in `@Component({ providers: [...] })`) before climbing into Module/EnvironmentInjector hierarchy up to `root`. `@Self` restricts lookup strictly locally, `@SkipSelf` skips local scope to reach parent instances, and `@Optional` returns `null` rather than throwing.",
        explanation: "Providing a non-root service in a lazy-loaded route config vs `providedIn: 'root'` determines whether isolated instances exist per lazy chunk or globally.",
        practicalExample: "Custom nested FormField components check `@Optional() @Host() parentGroup` cleanly to wire form validation automatically.",
        followUps: ["Why can providing a service both in `providedIn: 'root'` AND inside a lazy feature's providers split it into two separate singletons accidentally?", "What tree-shaking advantage does `providedIn: 'root'` have over `NgModule.providers`?"],
      },
      {
        difficulty: "Expert",
        question: "What causes ExpressionChangedAfterItHasBeenCheckedError (`NG0100`) in Angular dev mode, and how do you fix root causes cleanly?",
        answer: "During dev verification, Angular runs a second check pass immediately after change detection completes. If component code synchronously mutates parent-bound template state inside `ngAfterViewInit` or template getter getters during/after the first check cycle, values differ on pass two and throw `NG0100` cleanly.",
        explanation: "Wrapping mutating code in `setTimeout` is a sloppy band-aid; align state flow cleanly upward via `computed()` signals, synchronous `ngOnInit` prep, or proper top-down bindings.",
        practicalExample: "A child modal updating a parent header title during `ngAfterViewInit` breaks unidirectional data flow until moved to an explicit open command or reactive Signal.",
        followUps: ["Why can't you bind heavy impure methods inside Angular HTML templates?", "How do `@defer` blocks shrink initial Angular bundle LCP metrics?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Angular Signals alongside RxJS and Zone.js?", answer: "Yes, questions include standalone Angular patterns, Signals, RxJS flattening operators, OnPush, and hierarchical DI." },
      { question: "Should TypeScript rounds pair with Angular prep?", answer: "Yes, practice strict narrowing and generics at /ai-interview/programming/typescript." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 right away in Voice or Text mode." },
      { question: "Can I type explanations without a microphone?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal model answers shown afterward?", answer: "Yes, your 0–100 (0–4) rubric scorecard displays strengths, missed concepts, and expected answers." },
    ],
  },

  "/ai-interview/frontend/vue": {
    directAnswer:
      "Vue.js interviews assess Vue 3's Proxy reactivity and clean component design: `ref()` vs `reactive()` reactivity caveats (destructuring loss without `toRefs`), `computed` caching vs `watch`/`watchEffect`, Composition API composables, Pinia state stores, Virtual DOM compiler patch flags, and Vue Router guards.",
    definition:
      "This Vue.js track covers 8 modules spanning template compiler optimizations, Props/Emits/Slots, Vue 3 Proxy reactivity internals, Composition API composables, Pinia, Vue Router, async fetching, and Vitest component testing.",
    whyImportant:
      "Vue's apparent simplicity hides tricky edge cases around destructuring `reactive()` proxies, choosing `watch` vs `watchEffect`, and `shallowRef` optimization on huge data collections.",
    targetAudience:
      "Vue 3 / Nuxt Engineers, Full-Stack Laravel+Vue Developers, and Frontend UI Engineers.",
    keyTakeaways: [
      "Destructuring a `reactive()` object directly drops Proxy tracking (`const { count } = state` loses reactivity); wrap with `toRefs(state)` or prefer `ref()` consistently.",
      "Prefer `computed()` over methods inside templates—computed caches based on reactive dependencies while template methods re-run on every render.",
      "Understand Vue 3 Proxy reactivity vs Vue 2 `Object.defineProperty` (detects property addition/deletion and array index assignments automatically).",
    ],
    practiceTip: "Clearly contrast `watch` (lazy, explicit source, gives old/new values) with `watchEffect` (runs immediately, tracks accessed dependencies dynamically).",
    prepLevels: [
      { level: "Beginner", focus: "Learn `v-if` vs `v-show`, `v-for` stable `:key`, props/emits one-way data flow, and basic slots." },
      { level: "Fresher / Student", focus: "Explain `ref` vs `reactive`, `computed` vs `methods`, two-way `v-model`, and lifecycle (`onMounted`, `onUnmounted`)." },
      { level: "Intermediate", focus: "Avoid destructuring `reactive()` bugs via `toRefs`/`storeToRefs`, build reusable `useFetch` composables, and Pinia actions." },
      { level: "Experienced", focus: "Compare `watch` vs `watchEffect` (`flush: 'post'`), `provide/inject` symbols, `shallowRef` for large grids, and route guards." },
      { level: "Advanced", focus: "Analyze Vue 3 ES Proxy `track`/`trigger` effect scheduler, compiler patch flags & tree-flattening, `<KeepAlive>`, and Suspense/SSR." },
    ],
    moduleSubtopics: {
      "reactivity-system": ["ES6 `Proxy` vs Vue 2 `defineProperty`", "`ref` `.value` unwrapping vs `reactive`", "`shallowRef` performance"],
      "composition-api": ["Reusable composables with cleanup", "`watch` vs `watchEffect`", "`defineModel` & `provide/inject`"],
      "pinia-and-state-management": ["`storeToRefs` destructuring", "Setup stores vs Option stores", "SSR state hydration"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `v-if` and `v-show` in Vue templates across DOM mounting and toggle performance.",
        answer: "`v-if` conditionally mounts and unmounts the component subtree (running lifecycle hooks cleanly, zero initial cost if false, higher toggle cost), whereas `v-show` always renders elements into the DOM once and toggles CSS `display: none` (higher initial cost, trivial toggle cost).",
        explanation: "Never combine `v-if` and `v-for` on the same element (`v-if` holds higher precedence in Vue 3, breaking access to loop alias variables)—wrap with `<template v-for>` or pre-filter via `computed`.",
        practicalExample: "Use `v-if` for heavy admin panels rarely opened, and `v-show` for rapidly toggled tab toolbars preserving internal state.",
        followUps: ["Why did Vue 3 reverse `v-if` vs `v-for` precedence compared to Vue 2?", "What does `<KeepAlive>` preserve across conditional switches?"],
      },
      {
        difficulty: "Medium",
        question: "Contrast `ref()` and `reactive()` in Vue 3, and explain why destructuring a `reactive()` object or Pinia store breaks reactivity.",
        answer: "`ref()` wraps any primitive or object in `{ value }` (reassigned cleanly without breaking references, auto-unwrapped in templates), whereas `reactive()` returns an ES6 Proxy strictly for objects/arrays. Pulling primitive fields directly (`const { count } = state`) copies the plain number away from the Proxy unless wrapped via `toRefs(state)` (or `storeToRefs(store)` for Pinia).",
        explanation: "Because assigning a whole new object into `let state = reactive({}); state = newObj` loses the reference link cleanly as well, Vue recommends defaulting primarily to `ref()`.",
        practicalExample: "Destructuring `const { user } = useAuthStore()` stops updating UI upon login until written `const { user } = storeToRefs(useAuthStore())` (while actions still destructure normally).",
        codeExample: {
          language: "javascript",
          title: "Safe Pinia / Reactive Destructuring",
          code: `import { storeToRefs } from "pinia";
const store = useCartStore();
const { items, totalPrice } = storeToRefs(store); // keeps reactivity!
const { addItem } = store;                        // actions destructure directly`,
        },
        followUps: ["How did moving from `Object.defineProperty` (Vue 2) to `Proxy` (Vue 3) eliminate `Vue.set` traps?", "When does `shallowRef()` prevent deep Proxy recursion lag?"],
      },
      {
        difficulty: "Medium",
        question: "When should you use `computed`, `watch`, or `watchEffect` cleanly inside `<script setup>`?",
        answer: "`computed` declaratively derives cached synchronous values read in templates; `watch` observes explicit source refs lazily, giving access to `(newVal, oldVal)` when triggering async side effects; `watchEffect` runs immediately and re-runs whenever any reactive dependency read synchronously inside its body changes.",
        explanation: "Avoid putting async mutations inside `computed()`—side effects belong strictly inside event handlers, `watch`, or `watchEffect` with `onCleanup`.",
        practicalExample: "Use `watchEffect((onCleanup) => ...)` cleanly for simple auto-tracked searches (pairing `AbortController` inside `onCleanup`), while using `watch` when comparing `oldId !== newId` explicitly.",
        followUps: ["Note a subtle `watchEffect` gotcha: dependencies read AFTER an `await` inside `watchEffect` are NOT tracked!", "What does `flush: 'post'` solve when reading DOM measurements inside watchers?"],
      },
      {
        difficulty: "Hard",
        question: "How does Vue 3's template compiler combine Virtual DOM diffing with compile-time static hoisting and patch flags?",
        answer: "Instead of diffing every static `<p>` or unchanged class attribute blindly like naive VDOMs, Vue 3 analyzes templates at compile time—hoisting completely static DOM nodes outside `render()`, tagging dynamic bindings with numeric PatchFlags (`TEXT`, `CLASS`, `PROPS`), and flattening dynamic nodes into a block tree so runtime diffs touch ONLY dynamic bindings.",
        explanation: "This hybrid compiler-informed VDOM bridges hand-written JSX flexibility with near-Svelte runtime update speed.",
        practicalExample: "Updating a single counter interpolation inside a 200-node card skips diffing 199 static labels during frame updates.",
        followUps: ["When do raw `render()` functions or JSX lose compiler template optimizations?", "How does `<Suspense>` coordinate nested async `setup()` components cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "Design a clean reusable Composition API composable (`usePaginatedFetch`) supporting cancellation and reactive URL parameters.",
        answer: "Accept a `MaybeRefOrGetter` URL parameter (normalized via `toValue()`), return `ref` state (`data`, `error`, `loading`), trigger fetches inside `watchEffect` (or `watch`) using `AbortController` hooked to `onWatcherCleanup`/`onCleanup`, so unmounting components or rapidly changing page queries abort obsolete requests cleanly.",
        explanation: "Never use `onMounted`-only listeners if callers expect URL page switches to refetch automatically.",
        practicalExample: "Switching Page 1 -> Page 2 rapidly cleanly aborts Page 1's slow response before committing `data.value`.",
        followUps: ["Compare composables cleanly against legacy Vue 2 Mixins (`name collisions` & opaque sources).", "How does `onScopeDispose` inside `effectScope()` prevent Pinia/composable leaks outside components?"],
      },
      {
        difficulty: "Expert",
        question: "What SSR cross-request state pollution risks occur in Nuxt / Vue SSR if Pinia stores or composables live in module-level singletons?",
        answer: "Module-level variables (`let sharedCache = ref(null)`) declared outside functions live permanently inside the Node.js SSR server memory across all users! Returning or mutating global `ref`s during SSR serves User A's session tokens or cart data straight into User B's HTML response.",
        explanation: "Always instantiate fresh Pinia instances and per-request app containers per incoming SSR request, hydrating serialized state cleanly to clients.",
        practicalExample: "Moving `const user = ref()` from top-level module scope into a Pinia `defineStore` scoped per request eliminates cross-user leaks cleanly.",
        followUps: ["Why can hydration mismatch errors trigger if client browser extensions or timestamps mutate SSR HTML?", "Compare `<Teleport>` hydration constraints in SSR."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Vue 3 Composition API and Pinia?", answer: "Yes, all 8 Vue modules cover Proxy reactivity, `ref`/`reactive`, `computed`/`watch`, Pinia, Vue Router, and SSR performance." },
      { question: "Is Vue 2 knowledge required?", answer: "We focus on modern Vue 3 Composition API and `<script setup>`, while contrasting Vue 2 vs 3 Proxy changes in interviews." },
      { question: "Can I practice silently in text mode?", answer: "Yes, Text-Only Mode runs completely without mic or camera setup." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately without an account." },
      { question: "Which track complements Vue cleanly?", answer: "Pair Vue with TypeScript, HTML/CSS, and Web Accessibility tracks." },
    ],
  },

  "/ai-interview/frontend/nextjs": {
    directAnswer:
      "Next.js interviews evaluate full-stack rendering architecture on the App Router: React Server Components (RSC) vs `'use client'` boundaries, SSR vs SSG vs ISR vs Streaming Suspense, Next.js caching layers (Request Memoization, Data Cache, Full Route Cache, Router Cache), Server Actions security, and Core Web Vitals.",
    definition:
      "This Next.js track spans 10 structured modules covering App Router nested layouts, Server & Client Components, rendering & caching strategies, Server Actions, Middleware, auth boundaries, image/font SEO, and production deployment.",
    whyImportant:
      "Sticking `'use client'` at the root layout or misunderstanding Next.js caching/revalidation silently destroys bundle size, leaks secrets, or serves stale data across users.",
    targetAudience:
      "Next.js Full-Stack Engineers, React Architecture Leads, and Web Performance Specialists.",
    keyTakeaways: [
      "Keep `'use client'` boundaries pushed cleanly down to interactive leaf widgets so Server Components execute DB queries and heavy syntax highlighting strictly on the server with zero client JS shipped.",
      "Every Server Action MUST authenticate and authorize callers inside the action body just like a public API POST endpoint!",
      "Understand Next.js 14 vs 15 caching defaults clearly (`fetch` / dynamic functions / `revalidatePath` vs `revalidateTag`).",
    ],
    practiceTip: "Explain why wrapping a Server Component inside a Client Component's `children` slot STILL renders that inner Server Component on the server!",
    prepLevels: [
      { level: "Beginner", focus: "Learn file-based `app/` routing (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`), `<Link>`, and `<Image>`." },
      { level: "Fresher / Student", focus: "Compare CSR, SSR (`dynamic`), SSG (`generateStaticParams`), and ISR (`revalidate`), plus basic Server vs Client Components." },
      { level: "Intermediate", focus: "Place `'use client'` leaf boundaries cleanly, pass `children` SC slots safely, and write `revalidatePath`/`revalidateTag` mutations." },
      { level: "Experienced", focus: "Secure Server Actions (session checks + Zod validation), Streaming `<Suspense>`, Middleware Edge limits, and dynamic SEO metadata." },
      { level: "Advanced", focus: "Debug Next.js 4 caching layers cleanly, Partial Prerendering (PPR), static vs runtime env isolation, and cold-start optimization." },
    ],
    moduleSubtopics: {
      "app-router": ["Layouts vs Templates (`template.tsx`)", "Parallel & Intercepting routes", "Route Handlers vs Pages"],
      "server-and-client-components": ["Zero-bundle RSC serialization boundary", "Interleaving SC via `children`", "`server-only` guard package"],
      "data-fetching-and-caching": ["Request memoization vs Data Cache", "`revalidateTag` on-demand purge", "Static vs Dynamic route triggers"],
      "performance-and-seo": ["Streaming Suspense TTFB/LCP", "`next/image` CLS prevention", "`generateMetadata` dynamic SEO"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare SSR, SSG, and ISR in Next.js across build time, freshness, and CDN cacheability.",
        answer: "SSG generates static HTML once at build time (`generateStaticParams`) for instant CDN delivery with stale-forever content until redeploy; ISR caches static pages globally and refreshes stale pages cleanly in the background after a `revalidate` timer or on-demand webhook; SSR renders fresh per-request HTML (`cookies()`/`no-store`) for personalized or real-time dashboards.",
        explanation: "Picking SSG/ISR for marketing/docs/catalogs yields ultra-fast TTFB while reserving SSR cleanly for per-user dashboards.",
        practicalExample: "Using `revalidateTag('product-42')` after CMS edits invalidates ONLY Product 42's cache immediately instead of rebuilding 50,000 pages.",
        followUps: ["How does calling `cookies()` or `headers()` switch an App Router route automatically to dynamic rendering?", "What does Next.js Middleware run on before hitting route caches?"],
      },
      {
        difficulty: "Medium",
        question: "If a Client Component imports a Server Component directly, it turns into client code—how do you still compose Server Components inside a Client wrapper cleanly?",
        answer: "Pass the Server Component cleanly as a `children` (or named slot) prop from an ancestor Server Component into the Client wrapper! Because `<ClientSidebar>{serverHeavyChart}</ClientSidebar>` renders `<ServerChart />` on the server first and serializes RSC payload slots across the boundary, zero server JS ships to the browser.",
        explanation: "Importing `ServerChild` *directly inside* a `'use client'` module pulls it into the client bundle, whereas receiving it via JSX `children` keeps boundaries intact.",
        practicalExample: "Wrapping your app in a `'use client'` `ThemeProvider` inside `RootLayout` cleanly keeps every child page component as a zero-JS Server Component!",
        codeExample: {
          language: "jsx",
          title: "Composing Server Component Inside Client Wrapper",
          code: `// app/layout.tsx (Server Component)
export default function Layout({ children }) {
  return <ClientThemeProvider>{children}</ClientThemeProvider>;
  // 'children' renders as Server Components without bundling into ClientThemeProvider!
}`,
        },
        followUps: ["Why can't non-serializable values like class instances or functions cross from Server to Client Component props?", "How does the `server-only` NPM package prevent leaking DB credentials accidentally?"],
      },
      {
        difficulty: "Medium",
        question: "What critical security mistake happens with Next.js Server Actions (`'use server'`) if teams skip explicit authorization checks?",
        answer: "Next.js turns every exported `'use server'` function into an addressable public HTTP POST endpoint callable with forged arguments directly via `curl`/DevTools—even if the UI button triggering it is hidden! Every Server Action MUST re-verify user session identity, resource ownership, and Zod payload validation inside the action body.",
        explanation: "Never rely solely on Next.js Middleware or UI conditionals for authorization checks (`CVE`/CVE-like trust assumptions).",
        practicalExample: "Calling `await deleteInvoice(invoiceId)` MUST verify `session.userId` owns `invoiceId` cleanly inside the server DB query (`WHERE id = ? AND owner_id = ?`).",
        followUps: ["Compare React `useActionState` / `useOptimistic` with traditional REST POST mutations.", "Why can Middleware NOT replace server-side Data Access Layer auth verification?"],
      },
      {
        difficulty: "Hard",
        question: "Explain how `<Suspense>` Streaming SSR improves TTFB and LCP in the Next.js App Router when one database call is slow.",
        answer: "Without streaming, SSR blocks sending ANY HTML byte until the slowest query completes. Wrapping slow components (e.g., personalized recommendations) inside `<Suspense fallback={<Skeleton />}>` lets Next.js flush the fast shell, styles, and critical hero immediately (low TTFB/FCP) while streaming remaining RSC chunks seamlessly into the open HTTP response.",
        explanation: "Be careful NOT to await the slow fetch inside the parent `Page`—trigger fetches inside individual async subcomponents inside `<Suspense>` boundaries!",
        practicalExample: "Flushing product title, hero image, and Buy button in 40ms while 600ms reviews stream in behind a skeleton boosts Core Web Vitals LCP dramatically.",
        followUps: ["Compare `loading.tsx` route-level Suspense with granular `<Suspense>` boundaries.", "What happens to SEO crawlers if critical main content stays hidden behind a very slow stream?"],
      },
      {
        difficulty: "Hard",
        question: "How did Next.js 15 change caching defaults compared to Next.js 14 across `fetch`, GET Route Handlers, and Client Router Cache?",
        answer: "Next.js 14 controversially cached `fetch()` (`force-cache`), GET handlers, and client back/forward segments aggressively by default—causing stale data surprises. Next.js 15 switched `fetch()`, GET handlers, and Client Router Cache page segments to uncached (`no-store`/staleTime 0) by default, making opt-in caching (`cache: 'force-cache'`, `export const dynamic`) explicit.",
        explanation: "Understanding both helps teams upgrading 14 -> 15 avoid performance cliffs or unexpected stale caches.",
        practicalExample: "Explicitly opting shared catalog queries into `cache: 'force-cache'` with `next: { tags: ['catalog'] }` gives predictable caching with instant webhook purging.",
        followUps: ["Contrast `revalidatePath('/products')` vs `revalidateTag('products')` blast radius.", "How do you disable caching for personalized tenant dashboards cleanly?"],
      },
      {
        difficulty: "Expert",
        question: "How does Partial Prerendering (PPR) combine static shell caching with dynamic personalized holes cleanly?",
        answer: "PPR prerenders the static layout shell and all non-dynamic `<Suspense>` boundaries cleanly at build time to serve instantly from a CDN edge (sub-50ms TTFB), while simultaneously invoking dynamic personalized `<Suspense>` slots inside the single response stream from origin servers—avoiding dual round trips or opting the entire route into uncached SSR.",
        explanation: "It unifies static CDN speed and per-request personalization inside one HTTP stream cleanly.",
        practicalExample: "An e-commerce product page caches navigation, description, and specs statically at edge while streaming user-specific cart count and regional pricing dynamically.",
        followUps: ["What breaks when deploying multi-instance Next.js without shared ISR cache storage on Kubernetes/Docker vs Vercel?", "Compare `next/image` remotePatterns security vs arbitrary unoptimized URLs."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Next.js App Router, RSC, and Server Actions?", answer: "Yes, plus a focused module page at /ai-interview/frontend/nextjs/app-router-rsc." },
      { question: "Are Next.js caching and SEO patterns included?", answer: "Yes—metadata APIs, SSR/ISR trade-offs, Suspense streaming, and Security Action boundaries are tested." },
      { question: "Can I also practice React internals here?", answer: "Yes, pair Next.js with /ai-interview/frontend/react and /ai-interview/programming/typescript." },
      { question: "Is Question 1 free without login?", answer: "Yes, test Question 1 immediately without registration." },
      { question: "Can I type responses without a microphone?", answer: "Yes, switch to Text-Only Mode cleanly anytime." },
    ],
  },

  "/ai-interview/frontend/html-css": {
    directAnswer:
      "HTML & CSS interviews evaluate platform fundamentals that dictate accessibility, layout stability, and paint performance: semantic HTML landmarks & form validation, CSS Cascade/Specificity vs `@layer`, Flexbox 1D vs Grid 2D sizing, Stacking Contexts (`z-index`), Block Formatting Contexts, and preventing CLS/Reflow thrashing.",
    definition:
      "This HTML & CSS track spans 9 modules covering semantic HTML5, accessible forms, box model internals, Flexbox & CSS Grid, responsive container queries, CSS architecture, hardware-accelerated animations, and Core Web Vitals.",
    whyImportant:
      "Even senior React developers struggle when `z-index: 9999` gets trapped inside a `transform` stacking context, `position: sticky` breaks under `overflow: hidden`, or images cause huge CLS layout shifts.",
    targetAudience:
      "Frontend Engineers, UI Engineers, Design System Engineers, and Full-Stack Web Developers.",
    keyTakeaways: [
      "Always pair `transform`/`opacity` composited animations instead of animating `top`/`left`/`width` to skip expensive Layout + Paint passes.",
      "Know what creates a new CSS Stacking Context (`transform`, `opacity < 1`, `filter`, `isolation: isolate`, `position: fixed/sticky` in conditions)—explaining why nested `z-index: 9999` cannot escape its parent!",
      "Include explicit `width`/`height` or `aspect-ratio` on images/embeds to eliminate Cumulative Layout Shift (CLS).",
    ],
    practiceTip: "When debugging layout issues aloud, trace cleanly: Specificity/Layer -> Containing Block -> Formatting Context -> Stacking Context.",
    prepLevels: [
      { level: "Beginner", focus: "Master `box-sizing: border-box`, semantic tags (`<main>`, `<nav>`, `<article>`, `<button>` vs `<div>`), and basic Flexbox." },
      { level: "Fresher / Student", focus: "Explain Specificity calculation, Flexbox main/cross axis vs CSS Grid tracks (`fr`, `minmax`), and sticky vs fixed positioning." },
      { level: "Intermediate", focus: "Debug stacking context traps, `position: sticky` broken by `overflow: hidden`, responsive `clamp()`, and media vs container queries." },
      { level: "Experienced", focus: "Design `@layer` cascade architecture, CSS Custom Properties runtime inheritance vs Sass, `<dialog>` Top Layer, and CLS optimization." },
      { level: "Advanced", focus: "Analyze Critical Rendering Path, GPU compositor layers, `content-visibility: auto`, subgrid, and layout thrashing prevention." },
    ],
    moduleSubtopics: {
      "semantic-html": ["`<button>` vs `<a href>` vs `<div>`", "Heading outline hierarchy", "Native `<dialog>` Top Layer"],
      "flexbox-and-grid": ["Intrinsic `min-content`/`minmax`", "1D Flexbox wrapping vs 2D Grid", "Subgrid alignment"],
      "browser-rendering-and-optimization": ["Critical Rendering Path DOM+CSSOM", "Composite vs Layout CSS properties", "`content-visibility: auto` & CLS"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why should interactive actions always use semantic `<button type='button'>` instead of styled `<div onClick>` elements?",
        answer: "Native `<button>` provides built-in keyboard focus (`Tab`), `Enter`/`Space` activation, `disabled` semantics, form submission hooks, and screen-reader `button` role announcements automatically. A `<div onClick>` breaks keyboard users unless you manually re-implement `tabindex`, key handlers, ARIA roles, and focus styling.",
        explanation: "Similarly, navigation to a new URL belongs on `<a href>` (supporting middle-click open-in-new-tab and right-click copy link), never `<button onClick={() => router.push()}>`.",
        practicalExample: "Testing a checkout form with only keyboard `Tab` immediately catches clickable `<div class='btn'>` traps before users bounce.",
        followUps: ["What happens when forgetting `type='button'` inside a `<form>` (`type='submit'` default!)?", "How does native `<dialog>.showModal()` handle Top Layer escaping without huge `z-index` values?"],
      },
      {
        difficulty: "Medium",
        question: "Why does `z-index: 9999` on a dropdown or tooltip sometimes appear BEHIND a sibling section that only has `z-index: 2`?",
        answer: "Because `z-index` orders elements ONLY within their shared Stacking Context! If the dropdown's parent wrapper applied `transform`, `opacity: 0.99`, `filter`, or `z-index: 1` (positioned), it trapped the dropdown inside Parent A's stacking context (`z-index: 1`), which paints beneath Sibling B (`z-index: 2`) regardless of child `9999` values.",
        explanation: "Either remove accidental parent stacking-context triggers, apply `isolation: isolate` intentionally on component roots, or mount overlays into native Popover/Dialog Top Layer.",
        practicalExample: "Adding a subtle hover `transform: translateY(-2px)` on a table card breaks tooltips inside that card until relocated or promoted to Top Layer (`popover` / Portal).",
        followUps: ["Name 4 CSS properties besides `position`+`z-index` that silently create a Stacking Context.", "Why does setting `overflow: hidden` anywhere on an ancestor break `position: sticky`?"],
      },
      {
        difficulty: "Medium",
        question: "How do you decide clearly between Flexbox and CSS Grid in component design?",
        answer: "Use Flexbox for 1-dimensional content-driven flow along a single axis (toolbars, button groups, wrapping tag pills whose widths size naturally from content), and CSS Grid for 2-dimensional layout-driven alignment across rows and columns simultaneously (`grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`, dashboards, card grids).",
        explanation: "Often both work together: CSS Grid defines overall page regions and multi-card alignment, while Flexbox centers icons and badges inside each card.",
        practicalExample: "Building responsive equal-height card tracks without media queries works cleanly in two lines of CSS Grid `auto-fit` + `minmax` + `subgrid`.",
        followUps: ["What is the difference between `auto-fit` and `auto-fill` in CSS Grid?", "Why does `minmax(0, 1fr)` fix long `<pre>`/`code` overflow inside Grid tracks?"],
      },
      {
        difficulty: "Hard",
        question: "Explain CSS Cascade Layers (`@layer`) and how they simplify third-party CSS overrides without `!important` wars.",
        answer: "`@layer reset, tokens, components, utilities;` establishes an explicit precedence order evaluated *before* selector specificity! Any unlayered rule or higher-priority layer overrides lower-layer rules even if the lower layer wrote an overly specific `.card > ul li.active` selector—eliminating specificity escalation and `!important` overrides.",
        explanation: "Be mindful that unlayered normal CSS beats ALL `@layer` rules (except reversed under `!important`), making incremental migration very clean.",
        practicalExample: "Wrapping Bootstrap or legacy widget CSS inside `@layer vendor;` lets simple `.btn { padding: 12px }` utility rules override vendor styles cleanly.",
        followUps: ["How does CSS specificity `(ID, Class/Attr/Pseudo, Element)` combine with `@layer`?", "Compare `@container` Container Queries with `@media` viewport queries for reusable cards."],
      },
      {
        difficulty: "Hard",
        question: "Trace the Critical Rendering Path and explain why animating `width`/`top` lags frames while `transform`/`opacity` runs at 60/120fps.",
        answer: "Browsers execute Parse HTML/CSS -> Style -> Layout (geometry) -> Paint (pixels) -> Composite (GPU layers). Animating geometric properties like `top` or `width` forces full Layout + Paint across CPU every frame (jank), whereas `transform: translate()` and `opacity` skip Layout and Paint, running directly on GPU Compositor layers.",
        explanation: "Don't slap `will-change: transform` onto hundreds of DOM elements permanently—excessive GPU layers exhaust VRAM quickly.",
        practicalExample: "Sliding a mobile drawer via `transform: translateX(-100%)` -> `translateX(0)` maintains smooth 120Hz scrolling even on mid-tier phones.",
        followUps: ["What causes Layout Thrashing (Forced Synchronous Layout) in JavaScript scroll handlers?", "How does reserving `aspect-ratio` prevent CLS (Cumulative Layout Shift)?"],
      },
      {
        difficulty: "Expert",
        question: "How do `content-visibility: auto` and `contain-intrinsic-size` optimize initial rendering of massive long pages safely without breaking scrollbars?",
        answer: "`content-visibility: auto` instructs the browser to skip layout and painting for off-screen subtrees until scrolled near the viewport (while preserving DOM discoverability for Ctrl+F find-in-page and screen readers). Pairing with `contain-intrinsic-size: auto 500px` supplies estimated height placeholders so scrollbar length doesn't jump wildly during scrolling.",
        explanation: "Rendering 5,000 comments/cards cuts initial style & layout time by 5–10x on page load while keeping keyboard text search functional.",
        practicalExample: "Applying `content-visibility: auto` cleanly to heavy folded accordion sections or long docs modules keeps INP and rendering fast.",
        followUps: ["Compare `display: none` vs `hidden='until-found'` regarding Ctrl+F in-page discovery.", "How does CSS `rem` vs `em` vs `dvh` prevent mobile browser address-bar height jumps?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover CSS Grid, Stacking Contexts, and Core Web Vitals?", answer: "Yes, modules cover semantic HTML5, Cascade/Grid/Flexbox, layout contexts, animations, and Critical Rendering Path optimization." },
      { question: "Should I practice Web Accessibility alongside HTML/CSS?", answer: "Yes, try /ai-interview/frontend/web-accessibility for deep WCAG and ARIA mastery." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, try Question 1 free in Voice or Text Mode right away." },
      { question: "Can I type CSS architecture answers instead of voice?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "How fast is a PrepSpaces sprint?", answer: "3 questions take ~3 minutes, with Keep going up to 7 questions and full 0–100 scoring." },
    ],
  },

  "/ai-interview/frontend/svelte": {
    directAnswer:
      "Svelte & SvelteKit interviews focus on compile-time reactivity vs Virtual DOM runtime diffing: Svelte 5 Runes (`$state`, `$derived`, `$effect`, `$props`) vs Svelte 4 `$:` reactivity, fine-grained DOM updates, writable/derived stores, SSR/form Actions progressive enhancement, and load caching.",
    definition:
      "This Svelte track covers 7 modules spanning Svelte compiler fundamentals, Runes fine-grained reactivity, state management & stores, SvelteKit routing & SSR load functions, progressive forms, testing, and bundle optimization.",
    whyImportant:
      "Teams choose SvelteKit for minimal client JS payloads and snappy interactions—interviewers check whether you understand `$effect` traps, SvelteKit SSR data serialization, and safe client-server boundaries.",
    targetAudience:
      "Svelte/SvelteKit Developers, Web Performance Engineers, and Frontend developers evaluating compiler-first frameworks.",
    keyTakeaways: [
      "Svelte compiles component templates at build time into direct surgical DOM update instructions rather than shipping a large runtime Virtual DOM differ.",
      "Prefer `$derived` over manual `$effect` for synchronous computed values—reserve `$effect` strictly for external DOM/canvas/timer side effects.",
      "Keep database/secret queries strictly in `+page.server.ts` / `+server.ts`, remembering `+page.ts` universal loaders execute on BOTH server and client!",
    ],
    practiceTip: "Contrast React Virtual DOM reconciliation cleanly against Svelte compile-time dependency tracking without overclaiming Svelte shrinks massive 200-component apps forever (component code compiles proportionally!).",
    prepLevels: [
      { level: "Beginner", focus: "Understand single-file `.svelte` blocks, props (`$props()`), `{#if}`/`{#each}` keyed blocks, and event handlers." },
      { level: "Fresher / Student", focus: "Compare Svelte compile-time updates vs React Virtual DOM, two-way `bind:value`, and `$state`/`$derived`." },
      { level: "Intermediate", focus: "Build SvelteKit routes (`+page.svelte`, `+page.server.ts`, Form Actions `use:enhance`), and custom readable/writable stores." },
      { level: "Experienced", focus: "Explain Svelte 5 universal Runes (`.svelte.ts` cross-file signals), snippets vs legacy slots, and SvelteKit progressive enhancement." },
      { level: "Advanced", focus: "Debug SSR state singleton leaks cleanly via context (`setContext` per tree), prerender/CSR/SSR per-route configs, and Playwright E2E." },
    ],
    moduleSubtopics: {
      "svelte-fundamentals": ["No Virtual DOM surgical DOM compilation", "Keyed `{#each}` blocks", "Scoped CSS by default"],
      "components-and-reactivity": ["Svelte 5 Runes (`$state`, `$derived`, `$effect`)", "Deep proxy `$state` vs `$state.raw`", "Snippets replacing slots"],
      "routing": ["Universal `+page.ts` vs `+page.server.ts`", "Streaming nested promises in SSR", "Layouts & error boundaries"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "How does Svelte update the DOM differently from React or Vue 2 at runtime?",
        answer: "React builds and diffs Virtual DOM trees in the browser runtime on state updates, whereas Svelte compiles templates at build time into imperative surgical DOM mutations wired directly to reactive state variables—avoiding VDOM tree allocation overhead and keeping baseline runtime overhead tiny.",
        explanation: "Note one important scaling nuance: React has a fixed ~40 KB runtime plus compact render calls, whereas compiled Svelte components grow slightly faster per complex template—making code-splitting valuable cleanly in both.",
        practicalExample: "Building interactive embedded data widgets or performance-critical pages ships far less initial JS parse/eval budget.",
        followUps: ["Why must `{#each items as item (item.id)}` still specify explicit unique keys?", "How does Svelte scope `<style>` tags without needing CSS-in-JS runtime?"],
      },
      {
        difficulty: "Medium",
        question: "In Svelte 5 Runes, compare `$derived` and `$effect`—why should `$effect` never replace `$derived` for computed values?",
        answer: "`$derived` computes lazy, glitch-free cached state purely from its reactive reads and tracks dependencies automatically without manual triggers; `$effect` schedules side-effect DOM/external synchronization *after* DOM updates—using `$effect` just to synchronize derived state triggers redundant extra update cycles and ordering bugs.",
        explanation: "Unlike Svelte 4's `$:` syntax which only worked inside `.svelte` component top levels, Runes work identically inside standalone `.svelte.ts` state modules!",
        practicalExample: "`const total = $derived(items.reduce((s, x) => s + x.price, 0));` cleanly updates UI without touching `$effect`.",
        codeExample: {
          language: "javascript",
          title: "Svelte 5 Runes Derived vs Side-Effect Separation",
          code: `let count = $state(1);
let doubled = $derived(count * 2); // synchronous, cached, glitch-free

$effect(() => {
  document.title = \`Items: \${doubled}\`; // external non-DOM side effect
});`,
        },
        followUps: ["When would `$state.raw()` avoid unnecessary Proxy wrapping on giant immutable chart datasets?", "What did `$derived.by(() => ...)` unlock over simple expression `$derived(...)`?"],
      },
      {
        difficulty: "Medium",
        question: "Contrast SvelteKit `+page.ts` (universal load) and `+page.server.ts` (server load) across security and hydration.",
        answer: "`+page.server.ts` runs strictly on the server—making it safe for direct SQL/ORM database access, private `env/static/private` keys, and HTTP-only cookies—returning serialized JSON to the client; `+page.ts` runs on the server for initial SSR *and* in the browser on client navigation, so it must never touch DB drivers or secrets.",
        explanation: "Use `+page.ts` cleanly when calling public APIs directly or returning non-serializable constructors/classes/components.",
        practicalExample: "Accidentally importing `STRIPE_SECRET_KEY` inside `+page.ts` fails SvelteKit's build security barrier immediately before leaking to browser bundles!",
        followUps: ["How do Form Actions (`+page.server.ts` `actions`) + `use:enhance` work even BEFORE client JavaScript finishes hydrating?", "How does `depends()` + `invalidate()` refresh targeted `load()` queries?"],
      },
      {
        difficulty: "Hard",
        question: "Why should reactive user/session stores NEVER be exported as module-level globals during SvelteKit SSR?",
        answer: "Just like other Node/Worker SSR frameworks, module-level `$state` or `writable()` objects live globally across concurrent HTTP requests on the Node server—exposing User A's private state directly into User B's HTML render! Instantiate request/component-scoped state inside `load()` or `setContext()` per component tree.",
        explanation: "Passing store state down cleanly via `setContext()` in root `+layout.svelte` guarantees strict request isolation.",
        practicalExample: "Creating `const cart = createCartStore()` inside `setContext` in `+layout.svelte` keeps each SSR visitor cleanly isolated.",
        followUps: ["How does SvelteKit `event.locals` in `hooks.server.ts` pass verified user sessions cleanly into actions and load functions?", "Compare CSR vs SSR vs `prerender = true` route flags."],
      },
      {
        difficulty: "Hard",
        question: "Explain how SvelteKit Form Actions achieve progressive enhancement automatically with `<form method='POST' use:enhance>`.",
        answer: "Without JS (or before hydration finishes), submitting submits standard HTTP POST cleanly handled by `+page.server.ts` `actions` returning validation failures (`fail(400, ...)`). Once JavaScript hydrates, `use:enhance` intercepts submission seamlessly to run fetch updates, focus preservation, and loading feedback with zero full-page reload!",
        explanation: "This resilience protects forms over flaky mobile networks where slow bundles take seconds to hydrate.",
        practicalExample: "Login and checkout address edits work instantaneously even on slow 3G connections when powered by SvelteKit Actions + `use:enhance`.",
        followUps: ["Compare `applyAction` vs custom callback overrides inside `use:enhance`.", "When do `+server.ts` REST endpoints fit better than Form Actions?"],
      },
      {
        difficulty: "Expert",
        question: "How does streaming unawaited nested Promises returned from `+page.server.ts` prevent slow analytics widgets from stalling initial TTFB?",
        answer: "Returning top-level critical fields (`await getUser()`) alongside an unawaited nested promise (`{ user, slowStats: getHeavyStats() }`) lets SvelteKit send the main SSR HTML immediately and stream resolved chunk data as `slowStats` settles inside `{#await data.slowStats}` blocks!",
        explanation: "Avoid putting `await` on every promise in `Promise.all` if secondary below-the-fold data takes 800ms.",
        practicalExample: "Showing product specs at 50ms TTFB while streaming personalized warehouse ETA via `{#await}` shrinks perceived load time drastically.",
        followUps: ["Why can streamed SSR promises break if the browser closes or rejects before SSR finishes without proper error UI?", "How does `effectScope` / cleanup work cleanly inside custom `$effect` hooks returning teardown functions?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Svelte 5 Runes and SvelteKit SSR?", answer: "Yes, questions test `$state`/`$derived`/`$effect`, SvelteKit `+page.server.ts` vs `+page.ts`, Form Actions, and SSR safety." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 right away in browser Voice or Text mode." },
      { question: "Can I type responses instead of voice?", answer: "Yes, use Text-Only Mode cleanly anytime." },
      { question: "Which track complements Svelte cleanly?", answer: "Pair Svelte with TypeScript, HTML/CSS, and Web Accessibility." },
      { question: "Are ideal model answers shown on the scorecard?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed points and expected model explanations." },
    ],
  },

  "/ai-interview/frontend/web-accessibility": {
    directAnswer:
      "Web Accessibility (a11y) interviews test real engineering compliance with WCAG 2.2 Level AA and WAI-ARIA Authoring Practices: semantic HTML landmarks over excessive ARIA, full keyboard navigability and focus restoration on modals/popovers, `aria-live` announcements, accessible form validation/error association (`aria-describedby`), and contrast/reduced-motion preferences.",
    definition:
      "This Web Accessibility track covers 7 modules spanning WCAG POUR principles, semantic landmarks, keyboard navigation & roving tabindex, screen reader behavior, accessible forms, ARIA roles/states, and automated + manual assistive testing.",
    whyImportant:
      "Public sector, fintech, SaaS, and major consumer apps enforce WCAG 2.2 AA legally and ethically—while broken ARIA attributes actively make apps *worse* for screen readers than plain HTML.",
    targetAudience:
      "Frontend Engineers, Design System / Component Library Engineers, QA Automation SDETs, and UX Engineers.",
    keyTakeaways: [
      "Remember the First Rule of ARIA: NEVER use ARIA where a native HTML element (`<button>`, `<dialog>`, `<nav>`, `<label>`) already supplies built-in keyboard & semantic behavior!",
      "Always trap or inert background DOM (`<dialog>.showModal()` or `inert`) when opening modals and restore focus cleanly back to the triggering button upon closing.",
      "Pair automated checks (axe-core/Playwright `@axe-core/playwright` catches ~30–40% of structural issues) with real Tab-order + VoiceOver/NVDA testing.",
    ],
    practiceTip: "Never confuse decorative icons (`aria-hidden='true'`) with icon-only buttons (`aria-label='Close dialog'`).",
    prepLevels: [
      { level: "Beginner", focus: "Learn `<label for>`, meaningful `alt` vs empty `alt=''`, heading hierarchy (`h1`->`h2` without skips), and contrast ratios (4.5:1 text)." },
      { level: "Fresher / Student", focus: "Explain keyboard `:focus-visible` outlines (never `outline: none` without replacement!), landmarks, and native `<button>` vs `<div>`." },
      { level: "Intermediate", focus: "Wire accessible error messages (`aria-invalid` + `aria-describedby`), `aria-live='polite'` vs `'assertive'`, and skip-to-content links." },
      { level: "Experienced", focus: "Implement WAI-ARIA APG patterns cleanly (modal focus return, roving `tabindex` inside Tabs/Menu, `<dialog>.showModal()`)." },
      { level: "Advanced", focus: "Design accessible custom comboboxes (`aria-activedescendant`), WCAG 2.2 Focus Not Obscured & Target Size (24x24 CSS px), and CI gates." },
    ],
    moduleSubtopics: {
      "wcag-fundamentals": ["POUR principles (Perceivable/Operable/Understandable/Robust)", "4.5:1 / 3:1 contrast & non-color state cues", "WCAG 2.2 Target Size & Focus Appearance"],
      "keyboard-navigation": ["Logical DOM Tab order", "Roving tabindex vs `aria-activedescendant`", "Focus restoration on modal close"],
      "accessible-forms": ["Explicit `<label>` + `aria-describedby` hints", "Inline validation vs focus summary", "Autocomplete tokens"],
      "aria": ["First rule of ARIA", "`aria-expanded` / `aria-controls` / `aria-pressed`", "`aria-live` polite vs assertive"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why is setting `outline: none` in CSS without a high-contrast replacement a severe accessibility failure, and how does `:focus-visible` help?",
        answer: "Keyboard-only users and switch users rely on focus rings to know where they are on the page—removing `outline` leaves them navigating blind. `:focus-visible` shows clear focus indicators automatically during keyboard Tab navigation while hiding distracting rings on simple mouse clicks.",
        explanation: "WCAG 2.2 requires focus indicators with >= 3:1 contrast against adjacent colors and guarantees sticky headers don't cover focused elements ('Focus Not Obscured').",
        practicalExample: "Styling `:focus-visible { outline: 2px solid #ea580c; outline-offset: 2px; }` keeps both designers (clean mouse clicks) and keyboard users happy.",
        followUps: ["Compare `alt=''` empty alt attribute vs omitting `alt` completely on decorative images.", "Why shouldn't errors be conveyed using red border color alone without text or icon?"],
      },
      {
        difficulty: "Medium",
        question: "Explain the First Rule of ARIA and why adding `role='button'` to a `<div>` is still broken by default.",
        answer: "The First Rule of ARIA states: always use a native HTML element (`<button>`, `<a href>`, `<select>`) with built-in behavior instead of bolting ARIA onto generic `<div>` tags whenever possible. Adding `role='button'` ONLY lies to screen readers without adding Tab focusability (`tabindex='0'`), `Enter` activation, or `Space` activation (plus scroll prevention on Space)!",
        explanation: "Native `<button>` works identically across keyboard, voice control ('Click Submit'), touch, and screen readers with zero JS polyfills.",
        practicalExample: "Replacing 15 lines of `div[role=button]` keydown boilerplate cleanly with `<button type='button'>` eliminates keyboard bugs outright.",
        followUps: ["What happens when `aria-hidden='true'` sits on an element that still contains focusable buttons/links (`tabindex` > -1)?", "Compare `aria-label` vs `aria-labelledby` precedence."],
      },
      {
        difficulty: "Medium",
        question: "How should form validation errors be wired programmatically for screen-reader users and keyboard flow?",
        answer: "Link each input explicitly to its `<label>`, connect error/hint `<p id='email-err'>` via `aria-describedby='email-err'`, set `aria-invalid='true'` when failing, never use `placeholder` alone as a label (disappears while typing, poor contrast), and move keyboard focus cleanly to an error summary or the first invalid field upon failed submit.",
        explanation: "Announcing errors without moving focus or programmatic `aria-describedby` forces non-sighted users to hunt blindly across long forms.",
        practicalExample: "Also include `autocomplete='email'` / `'postal-code'` attributes (WCAG Identify Input Purpose) so password/browser managers work cleanly.",
        codeExample: {
          language: "html",
          title: "Accessible Form Field With Linked Hint & Error",
          code: `<label for="work-email">Work email</label>
<input id="work-email" type="email" autocomplete="email"
       aria-invalid="true" aria-describedby="email-error" />
<p id="email-error" role="alert">Enter a valid email address.</p>`,
        },
        followUps: ["Why can placing `role='alert'` on every keystroke overwhelm screen-reader users cleanly?", "Compare `disabled` vs `aria-disabled='true'` on buttons regarding tooltips and keyboard discovery."],
      },
      {
        difficulty: "Hard",
        question: "Detail the four non-negotiable keyboard & screen-reader requirements when building a custom Modal Dialog (or using native `<dialog>`).",
        answer: "1) Move focus into the dialog (first interactive control or heading) when opened; 2) Keep Tab navigation confined inside the modal and mark background DOM `inert` (`aria-hidden='true'` + non-focusable, automatic with `dialog.showModal()`); 3) Support pressing `Escape` to close cleanly; 4) Restore keyboard focus cleanly back to the exact trigger button that opened it upon closing!",
        explanation: "Forgetting focus restoration dumps keyboard users all the way back to the top of `<body>` after closing a confirmation dialog!",
        practicalExample: "Native `<dialog>` opened via `.showModal()` handles Top Layer stacking, `inert` background, and `Escape` natively across evergreen browsers.",
        followUps: ["Compare `show()` vs `showModal()` on native HTML `<dialog>`.", "Why must background elements receive `inert` rather than only visual grey backdrop overlays?"],
      },
      {
        difficulty: "Hard",
        question: "Contrast `aria-live='polite'`, `aria-live='assertive'`, and `hidden='until-found'` cleanly.",
        answer: "`aria-live='polite'` waits until the user pauses or the screen reader finishes its current phrase before reading asynchronous updates (toast notifications, search result counts), whereas `'assertive'` interrupts speech immediately (reserved strictly for critical session-timeout or emergency errors). Separately, `hidden='until-found'` collapses content visually while allowing browser Ctrl+F and anchor links to auto-reveal via `beforematch`.",
        explanation: "Notice `aria-live` containers MUST already exist mounted in the DOM *before* injecting changed text inside them—rendering a brand-new element with `aria-live` dynamically often fails to announce consistently.",
        practicalExample: "Search results filter counter updates `'14 interviews matching React'` inside an already-mounted `<div aria-live='polite' class='sr-only'>`.",
        followUps: ["Compare Roving Tabindex (`tabindex=0` active + `-1` others) vs `aria-activedescendant` in Tabs/Menus.", "What does WCAG 2.2 Target Size (Minimum 24x24 CSS px) protect on touchscreens?"],
      },
      {
        difficulty: "Expert",
        question: "Why can automated accessibility scanners (`axe-core`, Lighthouse) pass a page 100/100 while it remains unusable for blind or keyboard users?",
        answer: "Automated static DOM linters catch ~30–40% of WCAG criteria (missing `alt`, low contrast, invalid ARIA attributes, missing labels), yet CANNOT judge whether reading order makes logical sense, whether `alt` text accurately describes context, whether modal focus restores on Escape, whether keyboard traps break custom drag-and-drop, or whether screen-reader live updates spam awkwardly.",
        explanation: "Combine automated Playwright `@axe-core/playwright` CI gates cleanly with mandatory keyboard-only walkthroughs and manual VoiceOver/NVDA spot audits on core flows.",
        practicalExample: "A div table with perfect ARIA attributes whose Focus Order jumps backwards and traps Shift+Tab scores 100 in basic scanners while completely blocking keyboard checkout.",
        followUps: ["How do `prefers-reduced-motion: reduce` and `forced-colors: active` media queries support vestibular and high-contrast Windows users?", "How do you make drag-and-drop Kanban boards accessible without pointer dragging?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover WCAG 2.2, ARIA Authoring Practices, and Playwright a11y checks?", answer: "Yes, all 7 modules span semantic HTML, keyboard navigation, ARIA roles/states, forms, live regions, and manual/automated auditing." },
      { question: "Should QA / SDET engineers also take this track?", answer: "Yes, pair Web Accessibility with /ai-interview/testing/playwright and /ai-interview/frontend/html-css." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, try Question 1 free right away in browser Voice or Text Mode." },
      { question: "Can I type explanations silently?", answer: "Yes, switch to Text-Only Mode cleanly anytime." },
      { question: "Are ideal model answers provided?", answer: "Yes, your 0–100 (0–4) rubric feedback displays strengths, missed points, and ideal model answers." },
    ],
  },

  // =========================================================================
  // BACKEND (10)
  // =========================================================================
  "/ai-interview/backend/nodejs": {
    directAnswer:
      "Node.js & Express interviews probe non-blocking architecture and production reliability: Node's libuv event loop phases (`timers`, `poll`, `check`, plus `nextTick`/microtasks), blocking event loop pitfalls with CPU tasks, Streams backpressure (`pipeline`), Express error-handling middleware, memory leaks, and worker clustering.",
    definition:
      "This Node.js & Express track covers 10 modules spanning libuv internals, CommonJS vs ESM, Express routing & error middlewares, REST design, JWT/session security, database pooling, Redis caching, and Vitest/Supertest testing.",
    whyImportant:
      "A single accidental `JSON.parse(50MB)` or unbounded `bcrypt` hash on Node's single main JS thread freezes all concurrent requests; hiring teams test event-loop discipline strictly.",
    targetAudience:
      "Node.js Backend Engineers, Full-Stack JS/TS Developers, Express/Fastify/NestJS candidates, and API Engineers.",
    keyTakeaways: [
      "Keep Node's main JS event loop non-blocking: offload CPU-heavy work to `worker_threads` or background queues cleanly.",
      "Always handle Express async errors safely (Express 5 natively rejects async promises, whereas Express 4 needs try/catch -> `next(err)` wrappers!) and define 4-arg `(err, req, res, next)` middleware.",
      "Use `stream.pipeline()` rather than `.pipe()` cleanly so downstream errors propagate and destroy upstream file descriptors instead of leaking sockets.",
    ],
    practiceTip: "Pair Node.js general rounds with our focused module guide on Node Event Loop & libuv.",
    prepLevels: [
      { level: "Beginner", focus: "Learn non-blocking I/O vs blocking sync (`fs.readFile` vs `readFileSync`), `package-lock.json`, and basic Express routing." },
      { level: "Fresher / Student", focus: "Explain CommonJS `require` vs ES Modules `import`, Express middleware `(req, res, next)`, status codes, and `.env` hygiene." },
      { level: "Intermediate", focus: "Trace libuv timers vs poll vs `setImmediate` vs `process.nextTick`, error-handling middleware, and Helmet/CORS/rate-limiting." },
      { level: "Experienced", focus: "Prevent Node Stream memory blowups with `pipeline()` backpressure, DB connection pool exhaustion, and Worker Threads vs Cluster." },
      { level: "Advanced", focus: "Debug V8 heap snapshots & event-loop lag (`monitorEventLoopDelay`), graceful `SIGTERM` connection draining, and AsyncLocalStorage tracing." },
    ],
    moduleSubtopics: {
      "event-loop-and-asynchronous-programming": ["libuv phase order", "`process.nextTick` vs `setImmediate`", "Stream `pipeline()` backpressure"],
      "express-js-and-middleware": ["4-arg error middleware", "Express 4 vs 5 async error handling", "Request context via `AsyncLocalStorage`"],
      "security-and-performance": ["Helmet headers & HPP/CORS", "Worker Threads vs Cluster", "Event loop utilization telemetry"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does Express require a 4-parameter `(err, req, res, next)` middleware signature, and what happens cleanly inside Express 4 when an `async` route throws?",
        answer: "Express identifies error-handling middleware strictly by inspecting `fn.length === 4` (`(err, req, res, next)`). Crucially, in Express 4, throwing inside an `async` handler creates an unhandled Promise rejection that Express does NOT forward automatically to `next(err)`—leaving clients hanging until timeout unless wrapped explicitly or upgraded to Express 5.",
        explanation: "Never leak internal `err.stack` strings in HTTP 500 JSON bodies in production; log internal trace IDs server-side and emit safe generic messages cleanly.",
        practicalExample: "Centralizing DB unique-constraint errors (`23505` -> 409 Conflict) in one 4-arg error handler keeps every Express controller clean.",
        followUps: ["What happens if you omit calling `next()` AND forget to call `res.send()` inside middleware?", "Compare CORS preflight `OPTIONS` handling cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Compare `process.nextTick()`, `Promise.then()`, and `setImmediate()` execution priority inside Node.js.",
        answer: "`process.nextTick()` callbacks drain completely first immediately after the current JS operation *before* V8 microtask `Promise.then()` queues, and BOTH drain completely before the event loop advances to the next libuv phase—whereas `setImmediate()` schedules onto the `check` phase right after I/O `poll`!",
        explanation: "Calling `process.nextTick()` recursively starves I/O completely cleanly inside libuv, so prefer `setImmediate()` whenever breaking up heavy work across ticks.",
        practicalExample: "Inside an `fs.readFile` I/O callback, `setImmediate()` fires reliably *before* `setTimeout(..., 0)` because libuv moves cleanly from `poll` directly into `check`.",
        codeExample: {
          language: "javascript",
          title: "NextTick -> Promise Microtasks -> Check Phase",
          code: `fs.readFile(__filename, () => {
  setTimeout(() => console.log("timeout"), 0);
  setImmediate(() => console.log("immediate")); // runs BEFORE timeout inside I/O poll
  Promise.resolve().then(() => console.log("promise"));
  process.nextTick(() => console.log("nextTick")); // runs FIRST
});`,
        },
        followUps: ["Which Node operations actually run on the 4-thread default `UV_THREADPOOL_SIZE` (hint: DNS lookup, fs, crypto) vs native OS epoll sockets?", "How does increasing `UV_THREADPOOL_SIZE` affect heavy `crypto`/`fs` workloads?"],
      },
      {
        difficulty: "Medium",
        question: "Why does writing `readable.pipe(writable)` fail silently in production compared to `stream.pipeline()`, and what is Stream Backpressure?",
        answer: "If a fast S3/file read stream produces data faster than a slow HTTP client socket consumes it, naive buffering fills RAM until OOM. Node streams enforce backpressure when `writable.write()` returns `false`, pausing upstream `.read()` until `'drain'` fires. Unlike `.pipe()`, `stream.pipeline()` automatically destroys all streams cleanly and captures errors if any mid-pipe stream fails!",
        explanation: "Using raw `.pipe()` leaves orphaned file descriptors open whenever a slow HTTP client drops mid-download.",
        practicalExample: "Exporting a 2 GB dataset through `pipeline(dbCursorStream, csvTransform, gzipStream, res)` holds constant ~30 MB RAM instead of crashing a 512 MB container.",
        followUps: ["Why can `fs.readFileSync()` or reading `await req.text()` expose DoS OOM risks without byte limits?", "Compare `highWaterMark` tuning across streams."],
      },
      {
        difficulty: "Hard",
        question: "Compare Node.js `cluster` multi-process scaling, Kubernetes horizontal pods, and `worker_threads` for CPU-bound tasks.",
        answer: "`cluster` forks independent OS V8 processes sharing a port (giving multi-core horizontal throughput for HTTP), though modern container platforms (Kubernetes/ECS) commonly prefer single-process containers scaled cleanly by HPA replicas for isolated OOM/CPU limits. Meanwhile `worker_threads` share memory cleanly (`SharedArrayBuffer`/structured messages) inside one process to offload CPU work like image/PDF/crypto crunching without blocking the HTTP event loop.",
        explanation: "Spawning one `worker_threads` pool sized to CPU count handles occasional heavy tasks smoothly without tying up incoming HTTP responses.",
        practicalExample: "Moving `sharp` image transforms or bcrypt/Argon2/report exports onto a worker pool keeps p99 API latency flat at <25ms.",
        followUps: ["Why can running 4 Node containers on a 1-vCPU pod hurt container GC and CPU throttling?", "How does `AsyncLocalStorage` attach `requestId` traces cleanly across async callbacks without manual parameter threading?"],
      },
      {
        difficulty: "Hard",
        question: "How do you gracefully drain live Node.js HTTP & WebSocket traffic when Kubernetes sends `SIGTERM` during a rolling deploy?",
        answer: "Intercept `process.on('SIGTERM', ...)`: immediately flip `/health/ready` to failing so load balancers stop routing new traffic, call `server.close()` (stopping new connections while allowing in-flight requests to finish—plus `server.closeIdleConnections()` for keep-alives in Node 18.2+), flush OpenTelemetry/DB pools cleanly within a hard timeout safety net, and exit `0`.",
        explanation: "Exiting immediately drops active POST checkouts mid-write with 502 Bad Gateway errors.",
        practicalExample: "Pairing `server.keepAliveTimeout` cleanly slightly higher than AWS ALB's 60s timeout avoids race-condition HTTP 502 resets when ALB reuses closing keep-alive sockets!",
        followUps: ["Why do AWS ALB / NGINX keep-alive timeouts race against Node's default 5-second `keepAliveTimeout`?", "What causes `'UnhandledPromiseRejection'` process crashes in Node 15+?"],
      },
      {
        difficulty: "Expert",
        question: "Explain how `AsyncLocalStorage` works across promises without explicit passing, and what legacy pattern breaks its context tracking.",
        answer: "`AsyncLocalStorage` hooks V8/Node `async_hooks` lifecycle resources so callbacks scheduled within `als.run(store, fn)` inherit the active `store` transparently across awaits and timers, ideal for per-request correlation IDs, tenant scope, and transaction handles. Custom user-land connection pools queueing callbacks externally inside an internal array instead of `AsyncResource.bind()` can lose context across queued ticks!",
        explanation: "Wrapping pool callbacks cleanly via `AsyncResource` preserves trace context end-to-end.",
        practicalExample: "Every Winston/Pino log line across 5 service hops automatically prints `traceId` without passing `req` into every domain helper.",
        followUps: ["How does `monitorEventLoopDelay()` from `perf_hooks` detect event-loop stalls before users notice timeouts?", "Compare Node.js `Buffer` pooled slabs (<4 KB allocations) vs external ArrayBuffer allocations."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover libuv event loop and Node streams?", answer: "Yes, plus a focused module page at /ai-interview/backend/nodejs/event-loop-middleware." },
      { question: "Are Express security and keep-alive timeout pitfalls tested?", answer: "Yes, mid and senior rounds examine async error middleware, keep-alive races, worker threads, and graceful shutdown." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Should I pair Node.js with MongoDB or PostgreSQL tracks?", answer: "Yes—explore /ai-interview/database/mongodb, /postgresql, and /redis cleanly alongside Node.js." },
      { question: "Can I type responses silently?", answer: "Yes, click Use text instead cleanly anytime." },
    ],
  },

  "/ai-interview/backend/spring-boot": {
    directAnswer:
      "Java Spring Boot interviews test dependency injection lifecycle and Hibernate/JPA correctness: IoC beans & proxy AOP (`@Transactional` self-invocation pitfall), Spring Data JPA N+1 queries (`JOIN FETCH`/`@EntityGraph`), Spring Security `SecurityFilterChain` + stateless JWT, auto-configuration mechanics, and connection pool/Actuator tuning.",
    definition:
      "This Spring Boot track spans 9 modules covering Java backend architecture, IoC/DI bean scopes, Spring Boot auto-configuration, Spring MVC REST validation, JPA/Hibernate persistence, Spring Security, `@Transactional` isolation, microservices, and MockMvc/Testcontainers.",
    whyImportant:
      "Spring Boot's magic annotations hide classic bugs in production: calling a `@Transactional` method on `this`, leaving `open-in-view=true` holding DB connections across slow network views, and silent `OneToMany` N+1 selects.",
    targetAudience:
      "Java Spring Boot Engineers, Microservices Developers, Fintech Backend Developers, and Enterprise Architects.",
    keyTakeaways: [
      "Understand Spring AOP Proxies: calling `this.otherMethod()` directly bypasses `@Transactional`, `@Async`, and `@Cacheable` proxies—extract into another bean cleanly!",
      "Set `spring.jpa.open-in-view=false` so transactions close DB HikariCP connections strictly at service return boundaries cleanly rather than holding sockets during JSON serialization.",
      "Eliminate Hibernate N+1 lazy queries using `JOIN FETCH` or `@EntityGraph` cleanly paired with DTO projections for read endpoints.",
    ],
    practiceTip: "Pair Spring Boot general rounds cleanly with our dedicated subtopic guides on JPA/Hibernate Transactions and Spring Security.",
    prepLevels: [
      { level: "Beginner", focus: "Learn `@SpringBootApplication`, IoC `@Component`/`@Service`/`@Repository`, `@RestController`, and constructor injection." },
      { level: "Fresher / Student", focus: "Explain Bean Scopes (`singleton`, `prototype`, `request`), MVC request flow, `@Valid` DTO validation, and `application.yml` profiles." },
      { level: "Intermediate", focus: "Fix Hibernate N+1 queries, LazyInitializationException, `@Transactional(rollbackFor)` checked-exception rules, and `@ControllerAdvice`." },
      { level: "Experienced", focus: "Debug `@Transactional` self-invocation proxies, HikariCP pool sizing, Optimistic `@Version` locks, and SecurityFilterChain JWT filters." },
      { level: "Advanced", focus: "Build custom auto-configurations (`AutoConfiguration.imports`), Virtual Threads on Spring Boot 3.2+, Testcontainers CI, and Actuator/Micrometer." },
    ],
    moduleSubtopics: {
      "spring-core-and-dependency-injection": ["Constructor vs field injection", "CGLIB vs JDK Dynamic Proxies", "BeanPostProcessor lifecycle"],
      "spring-data-jpa-and-hibernate": ["1st-level persistence context", "N+1 `JOIN FETCH` + pagination trap", "Optimistic `@Version` locking"],
      "transactions": ["Proxy self-invocation trap", "`REQUIRED` vs `REQUIRES_NEW`", "Checked vs unchecked rollback"],
      "spring-security": ["`OncePerRequestFilter` JWT order", "Stateless CSRF & CORS config", "`@PreAuthorize` RBAC"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does Spring strongly prefer constructor injection over `@Autowired` field injection cleanly?",
        answer: "Constructor injection allows `private final` immutable dependencies, guarantees every bean initializes in a valid complete state (preventing half-built NPEs), makes unit testing trivial via plain `new Service(mockRepo)` without booting Spring/reflection, and catches circular dependencies cleanly at startup!",
        explanation: "Also note single-constructor classes don't even need explicit `@Autowired` annotations since Spring 4.3.",
        practicalExample: "Injecting `PaymentGateway` via constructor catches accidental circular coupling (`OrderService <-> PaymentService`) immediately cleanly rather than hiding behind setter hacks.",
        followUps: ["Compare `singleton` vs `prototype` beans when injecting a prototype bean into a singleton!", "How do `@Qualifier` and `@Primary` resolve multiple interface implementations?"],
      },
      {
        difficulty: "Medium",
        question: "Explain TWO hidden Spring `@Transactional` traps: self-invocation on `this` and checked exceptions.",
        answer: "1) Spring implements `@Transactional` via AOP proxies wrapping the bean; calling `this.saveChild()` internally bypasses the proxy completely so NO transaction starts or commits cleanly. 2) By default `@Transactional` rolls back ONLY on unchecked `RuntimeException`/`Error`, committing partial changes silently if a checked `IOException` throws unless `rollbackFor = Exception.class` is specified!",
        explanation: "Extract transactional helpers cleanly into a separate injected Spring service rather than relying on fragile AspectJ load-time weaving.",
        practicalExample: "Throwing `throw new CheckedInsufficientBalanceException()` without `rollbackFor` commits half a ledger transfer cleanly unless marked unchecked or declared in `rollbackFor`.",
        codeExample: {
          language: "java",
          title: "Safe Transactional Boundary + Optimistic Concurrency",
          code: `@Transactional(rollbackFor = Exception.class)
public OrderDto placeOrder(OrderCmd cmd) {
    // Separate injected bean triggers AOP proxy cleanly
    return ledgerService.debitWithVersionCheck(cmd);
}`,
        },
        followUps: ["Compare `Propagation.REQUIRED` vs `Propagation.REQUIRES_NEW` cleanly (and HikariCP connection starvation risk with `REQUIRES_NEW`!).", "Why must `@Transactional` methods be `public` for CGLIB/JDK proxies?"],
      },
      {
        difficulty: "Medium",
        question: "What causes the Hibernate N+1 query problem, and why does combining `JOIN FETCH` with SQL `Pageable` pagination cause dangerous memory bugs?",
        answer: "Fetching 100 `Orders` with a `@OneToMany` `items` collection triggers 1 query for orders followed by 100 individual `SELECT` queries as JSON serialization iterates each order's lazy list. While `JOIN FETCH` eliminates N+1 in one SQL query, combining `JOIN FETCH` over a collection WITH `Pageable` forces Hibernate to emit `HHH90003004`, pulling ALL rows into JVM RAM to paginate in memory!",
        explanation: "Fix paginated collection loading by paginating IDs first (two-step ID query + `JOIN FETCH WHERE o.id IN :ids`), `@BatchSize`, or flat DTO projections.",
        practicalExample: "Paginating 50,000 orders with `JOIN FETCH items` OOMs a 512 MB API pod unless split into two indexed queries.",
        followUps: ["Why does disabling `spring.jpa.open-in-view=false` surface hidden lazy-loading N+1 queries early in dev cleanly?", "Compare Spring Data JPA DTO interface projections vs full managed `@Entity` loads."],
      },
      {
        difficulty: "Hard",
        question: "Explain how Spring Boot Auto-Configuration works (`@EnableAutoConfiguration`) without magic guesses.",
        answer: "Spring Boot reads candidate configuration classes declared inside `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` across classpath JARs and evaluates conditional annotations (`@ConditionalOnClass`, `@ConditionalOnMissingBean`, `@ConditionalOnProperty`). Only if matching libraries (like DataSource/HikariCP) exist on the classpath AND no user bean already overrides them does Spring register default infrastructure beans.",
        explanation: "Running with `--debug` logs a full Condition Evaluation Report showing cleanly why every auto-configuration matched or backed off.",
        practicalExample: "Declaring your own custom `ObjectMapper` `@Bean` cleanly triggers `@ConditionalOnMissingBean` back-off on Jackson's default configuration.",
        followUps: ["Compare `@SpringBootTest` full slice vs `@WebMvcTest` / `@DataJpaTest` sliced tests + Testcontainers.", "How does Spring Boot Actuator expose Kubernetes liveness vs readiness health groups separately cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "How should `SecurityFilterChain` be configured cleanly for stateless JWT REST APIs in Spring Security 6?",
        answer: "Configure a stateless `SessionCreationPolicy.STATELESS` `SecurityFilterChain` bean, permit public auth/health endpoints explicitly while securing others via `.anyRequest().authenticated()`, insert your custom `OncePerRequestFilter` (or Spring `oauth2ResourceServer().jwt()`) BEFORE `UsernamePasswordAuthenticationFilter`, enforce CORS cleanly, and disable stateful CSRF ONLY when zero browser cookies carry auth!",
        explanation: "Notice Spring Security filters execute cleanly BEFORE Spring MVC `DispatcherServlet`—so auth failures require `AuthenticationEntryPoint` / `AccessDeniedHandler` rather than standard `@ControllerAdvice` alone!",
        practicalExample: "Using Spring's built-in `oauth2ResourceServer().jwt()` validates JWKS signatures, expiry, and `SCOPE_`/`ROLE_` authorities without rolling buggy custom JWT parser filters.",
        followUps: ["Why must custom `OncePerRequestFilter` beans annotated `@Component` be careful not to run TWICE inside both Servlet container AND SecurityFilterChain?", "Compare `@PreAuthorize` expression checks vs URL-level security."],
      },
      {
        difficulty: "Expert",
        question: "How do HikariCP sizing (`maximum-pool-size`) and Spring Boot 3.2+ Virtual Threads interact under heavy PostgreSQL load?",
        answer: "Contrary to intuition, setting HikariCP `maximum-pool-size: 200` slows PostgreSQL down via lock & context-switch contention—Hikari recommends `(core_count * 2) + spindle_count` (~10–25 connections per instance!). While Virtual Threads allow 100k concurrent HTTP handlers without Tomcat thread starvation, you still must bound downstream DB concurrency via HikariCP cleanly AND guard slow long-running queries/external HTTP calls outside open DB transactions!",
        explanation: "Holding a database transaction open across an external 2-second Stripe/LLM HTTP call starves that tiny 15-connection HikariCP pool completely across your entire pod.",
        practicalExample: "Moving external API calls outside `@Transactional` cut DB pool timeouts during payment latency spikes to zero cleanly.",
        followUps: ["Why can `ReentrantLock` replace `synchronized` inside legacy JDBC drivers to prevent Virtual Thread pinning?", "Compare `@Version` optimistic locking vs pessimistic `SELECT ... FOR UPDATE` under high wallet contention."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Spring Boot, JPA N+1, and Spring Security?", answer: "Yes, plus dedicated deep-dive subtopic guides for JPA/Hibernate Transactions and Spring Security." },
      { question: "Should Java backend devs take both Java and Spring Boot?", answer: "Yes, pair /ai-interview/programming/java with Spring Boot and Microservices for complete backend readiness." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I practice silently without audio?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "How does PrepSpaces score architecture trade-offs?", answer: "Answers score 0–4 (0–100) across 5 criteria highlighting covered mechanics and missed production traps like Hikari sizing or proxy self-invocation." },
    ],
  },

  "/ai-interview/backend/django": {
    directAnswer:
      "Django & DRF interviews focus on ORM performance and batteries-included security: QuerySet laziness, fixing N+1 queries (`select_related` vs `prefetch_related` + `Prefetch`), MVT lifecycle & middleware order, atomic database locks (`transaction.atomic` + `select_for_update`), Django REST Framework serializers vs ModelViewSets, and Celery async tasks cleanly coupled via `transaction.on_commit`.",
    definition:
      "This Django track covers 9 modules spanning MVT architecture, Django ORM & migrations, `select_related`/`prefetch_related`, Class-Based Views & DRF APIs, auth/permissions, middleware, CSRF/SQLi security, Celery tasks, and pytest-django testing.",
    whyImportant:
      "Django ORM's readable chained lookups hide subtle performance disasters (`len(qs)` vs `.count()`, forgetting `select_related`, or enqueueing Celery jobs BEFORE DB commit finishes!).",
    targetAudience:
      "Python Backend Engineers, Django / DRF Full-Stack Developers, and SaaS API Builders.",
    keyTakeaways: [
      "Enforce `select_related()` (SQL INNER/LEFT JOIN for single-valued `ForeignKey`/`OneToOne`) vs `prefetch_related()` (separate SQL `WHERE id IN (...)` joined in Python for `ManyToMany`/reverse FKs).",
      "Always wrap Celery `.delay()` dispatches cleanly inside `transaction.on_commit(lambda: task.delay(id))` so workers never query uncommitted invisible DB rows!",
      "Use DRF `SerializerMethodField` sparingly inside lists without annotated querysets, or hidden SQL queries explode linearly with page size.",
    ],
    practiceTip: "Pair Django cleanly with Python (/ai-interview/programming/python) and PostgreSQL (/ai-interview/database/postgresql).",
    prepLevels: [
      { level: "Beginner", focus: "Learn MVT request flow, URL dispatcher, Django Models + migrations (`makemigrations` vs `migrate`), and template auto-escaping." },
      { level: "Fresher / Student", focus: "Explain QuerySet laziness, `.get()` vs `.filter()`, ForeignKey `related_name`, CSRF tokens, and basic DRF serializers." },
      { level: "Intermediate", focus: "Eliminate N+1 queries with `select_related`/`prefetch_related`, `F()` expressions, `.only()`/`.defer()`, and DRF custom permissions." },
      { level: "Experienced", focus: "Design safe `transaction.atomic()` + `select_for_update()` wallets, `transaction.on_commit()` Celery hooks, and zero-downtime migrations." },
      { level: "Advanced", focus: "Optimize complex `Subquery`/`Window` annotations, ASGI vs WSGI sync/async ORM pools, and connection pooling (PgBouncer / ConnMaxAge)." },
    ],
    moduleSubtopics: {
      "models-and-orm": ["Lazy QuerySet evaluation traps", "`select_related` vs `prefetch_related`", "`F()` & `Q()` expressions + `on_commit`"],
      "django-rest-framework": ["Serializers vs ModelViewSets", "Custom object permissions", "Pagination & throttling"],
      "security": ["Built-in CSRF & XSS protection", "Mass assignment / explicit `fields`", "`ALLOWED_HOSTS` & SSL proxy headers"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `select_related` and `prefetch_related` in the Django ORM with exact SQL behavior.",
        answer: "`select_related` follows single-valued `ForeignKey` / `OneToOneField` links via one SQL `JOIN`, loading related columns directly in one round trip; `prefetch_related` handles multi-valued `ManyToManyField` and reverse `ForeignKey` relations by running a second query (`WHERE fk_id IN (...)`) and stitching collections together cleanly in Python memory.",
        explanation: "Using `select_related` for a `OneToMany` reverse link isn't supported because SQL row multiplication duplicates parent rows unnecessarily.",
        practicalExample: "Listing 50 blog posts with `author` (`ForeignKey`) and `tags` (`ManyToMany`) runs just 2 total queries with `Post.objects.select_related('author').prefetch_related('tags')` instead of 101.",
        followUps: ["How does a `Prefetch('comments', queryset=Comment.objects.filter(approved=True))` filter preloaded children without breaking caching?", "Compare `.exists()` vs `if qs:` vs `.count()` vs `len(qs)` cleanly!"],
      },
      {
        difficulty: "Medium",
        question: "Why can dispatching a Celery task directly inside a `@transaction.atomic` Django view fail intermittently with `DoesNotExist`?",
        answer: "While inside `@transaction.atomic`, new/updated rows aren't visible to external database connections until the view commits cleanly! Dispatching `send_invoice.delay(invoice.id)` mid-transaction lets fast Celery workers pick up the message milliseconds *before* Postgres commits, crashing on `Invoice.DoesNotExist`.",
        explanation: "Register `transaction.on_commit(lambda: send_invoice.delay(invoice.id))` so Celery enqueues ONLY after Postgres commits durably.",
        practicalExample: "Using `on_commit` also prevents orphaned emails/webhooks from firing if a later Python line raises an exception and rolls back the transaction!",
        codeExample: {
          language: "python",
          title: "Safe Celery Task Dispatch After Commit",
          code: `with transaction.atomic():
    order = Order.objects.create(user=request.user, total=total)
    transaction.on_commit(lambda: send_receipt_task.delay(order.id))`,
        },
        followUps: ["How does Django's `F('stock') - 1` combine with `select_for_update()` to stop inventory race conditions?", "Why must non-null `AddField` migrations on billion-row Postgres tables split carefully?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Django Model `F()` expressions against regular Python attribute read-modify-write updates.",
        answer: "Reading `p = Product.objects.get(id=1); p.views += 1; p.save()` causes lost updates under concurrent requests because Python computes `views + 1` locally; `Product.objects.filter(id=1).update(views=F('views') + 1)` translates directly into atomic SQL `SET views = views + 1` inside the database.",
        explanation: "Also note calling `.refresh_from_db()` afterward if subsequent Python logic needs the newly incremented integer cleanly!",
        practicalExample: "Updating daily download counters or deducting stock atomically (`filter(stock__gte=qty).update(stock=F('stock') - qty)` checking returned updated row count == 1).",
        followUps: ["What extra protection does `save(update_fields=['status'])` provide against overwriting unrelated concurrent column edits?", "Compare `clean()` model validation vs DRF Serializer `.validate()`."],
      },
      {
        difficulty: "Hard",
        question: "Explain Django REST Framework authentication vs permissions (`has_permission` vs `has_object_permission`) cleanly.",
        answer: "Authentication identifies `request.user` from credentials (Session/JWT/Token), while Permissions authorize requests: `has_permission()` runs on every view entry (blocking unauthenticated users on lists/creates), whereas `has_object_permission()` runs ONLY inside `get_object()` for single-instance endpoints (`RETRIEVE`/`PUT`/`DELETE`)—NOT automatically on `LIST` or custom `@action` endpoints unless called explicitly!",
        explanation: "Filter `.get_queryset()` by `request.user`/tenant cleanly in `ListAPIView` so unauthorized records never leak in list endpoints!",
        practicalExample: "Checking `self.check_object_permissions(request, obj)` manually in custom DRF views avoids accidental IDOR bypasses.",
        followUps: ["Why can setting `fields = '__all__'` on a ModelSerializer expose privilege escalation (`is_staff`) cleanly if read_only_fields isn't explicit?", "Compare DRF `PageNumberPagination` vs `CursorPagination` at page 10,000."],
      },
      {
        difficulty: "Hard",
        question: "Why does `django.db` `CONN_MAX_AGE` need careful alignment with Gunicorn workers and PostgreSQL / PgBouncer?",
        answer: "By default (`CONN_MAX_AGE = 0`), Django closes/opens a brand-new TCP+TLS connection to Postgres per HTTP request (high handshake latency); setting `CONN_MAX_AGE` high (or `None`) keeps 1 persistent connection per Gunicorn sync worker thread, which quickly hits Postgres `max_connections` across 10 pods x 8 workers unless pooled via PgBouncer (using `DISABLE_SERVER_SIDE_CURSORS=True` in transaction mode).",
        explanation: "Django 4.1+ `ATOMIC_REQUESTS` also interacts directly with PgBouncer transaction pooling lifetimes.",
        practicalExample: "Replacing 120 idle Gunicorn connections behind PgBouncer transaction pooling drops Postgres backend RAM usage drastically.",
        followUps: ["How does Django Middleware execute in onion-stack order across `process_request` vs `process_response`?", "Compare WSGI Gunicorn against ASGI Uvicorn in Django 5+."],
      },
      {
        difficulty: "Expert",
        question: "How would you execute a zero-downtime Django schema migration adding a NOT NULL column with constraints on a 200M-row table?",
        answer: "Never add a column with volatile defaults or blocking table locks blindly in one rollout! Use expand-and-contract across deploys: 1) Add nullable column (`null=True`); 2) Deploy code dual-writing both new and fallback reads cleanly; 3) Backfill legacy rows in small throttled batches (`LIMIT 10000`) to prevent Postgres WAL/autovacuum spikes; 4) Add `CHECK NOT NULL NOT VALID` + `VALIDATE CONSTRAINT` (avoids heavy `ACCESS EXCLUSIVE` write locks!), then drop nullable cleanly.",
        explanation: "Remember backwards compatibility: older running containers mid-Kubernetes rollout STILL execute INSERT/UPDATE without that new column for several minutes!",
        practicalExample: "Wrapping `RunSQL` with `SeparateDatabaseAndState` lets Django's migration graph stay accurate while Postgres validates locks online.",
        followUps: ["Why can removing an unused model field directly in one PR crash old containers still running `SELECT field`?", "How does `django.test.assertNumQueries(N)` lock down N+1 regressions inside pytest CI?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Django ORM and DRF interviews?", answer: "Yes, all 9 modules cover MVT, ORM `select_related`/`prefetch_related`, DRF serializers/permissions, middleware, security, and testing." },
      { question: "Should Python backend developers try both Django and FastAPI?", answer: "Yes, compare synchronous/ORM Django architecture against async FastAPI at /ai-interview/backend/fastapi." },
      { question: "Is Question 1 free without login?", answer: "Yes, start Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I answer by typing instead of speaking?", answer: "Yes, use Text-Only Mode cleanly anytime." },
      { question: "How long does a sprint take?", answer: "3 questions in ~3 minutes, extendable via Keep going up to 7 questions with full 0–100 (0–4) rubric feedback." },
    ],
  },

  "/ai-interview/backend/fastapi": {
    directAnswer:
      "FastAPI interviews focus on Python ASGI async concurrency and type-driven contracts: `async def` vs plain `def` endpoint threadpool dispatch, Pydantic v2 validation & serialization performance, Dependency Injection (`Depends` caching & `yield` teardown), SQLAlchemy 2.0 async sessions, OpenAPI generation, and Gunicorn + Uvicorn worker architecture.",
    definition:
      "This FastAPI track spans 9 modules covering ASGI vs WSGI, FastAPI routing, Dependency Injection, Pydantic v2 schemas, asyncio concurrency safety, async SQLAlchemy persistence, OAuth2/JWT auth, OpenAPI specs, and httpx `TestClient`/pytest testing.",
    whyImportant:
      "FastAPI's top production footgun is placing synchronous blocking code (`requests.get`, `time.sleep`, sync ORM calls) inside an `async def` route—quietly blocking the entire single-threaded event loop!",
    targetAudience:
      "Python API Developers, AI/LLM Backend Engineers serving model/RAG endpoints, and Modern Microservices Builders.",
    keyTakeaways: [
      "Remember FastAPI's crucial concurrency rule: `async def` routes run directly ON the asyncio event loop (never block it!), whereas plain `def` routes run cleanly inside an AnyIO worker threadpool!",
      "Use Pydantic v2 `BaseModel` validation (`field_validator` / `model_validator`) cleanly at API boundaries rather than writing hand-rolled `if/else` dicts.",
      "Prefer `Depends(get_db)` generator (`yield`) dependencies cleanly for per-request transaction setup and deterministic teardown—and `app.dependency_overrides` for isolated tests.",
    ],
    practiceTip: "Clearly explain why an `async def` route calling sync SQLAlchemy blocks every concurrent user while `def` handles them cleanly in AnyIO threads!",
    prepLevels: [
      { level: "Beginner", focus: "Learn ASGI vs WSGI, path/query validation with type hints, Pydantic `BaseModel`, and interactive `/docs` OpenAPI." },
      { level: "Fresher / Student", focus: "Explain `async def` vs `def` FastAPI execution behavior, HTTP status codes, and basic `Depends` auth helpers." },
      { level: "Intermediate", focus: "Use generator `yield` dependencies for DB cleanup, Pydantic v2 validators/aliases, `BackgroundTasks`, and CORS/JWT." },
      { level: "Experienced", focus: "Prevent event-loop stalls cleanly (`httpx.AsyncClient` / `asyncio.to_thread`), SQLAlchemy 2.0 async `expire_on_commit=False`, and rate limiting." },
      { level: "Advanced", focus: "Scale multi-worker Gunicorn + Uvicorn workers, streaming LLM SSE (`StreamingResponse`), Lifespan singletons, and OpenTelemetry tracing." },
    ],
    moduleSubtopics: {
      "fastapi-architecture": ["Starlette ASGI + Pydantic v2", "Lifespan startup/shutdown context", "Custom exception handlers"],
      "routing-and-dependency-injection": ["Sub-dependency DAG caching (`use_cache`)", "`yield` DB cleanup teardown", "`dependency_overrides` testing"],
      "async-programming": ["`async def` event loop vs `def` AnyIO pool", "`asyncio.to_thread()`", "Streaming SSE responses"],
      "pydantic-and-validation": ["Rust-backed Pydantic v2 validation", "Separate Input/Create vs Response schemas", "SecretStr & strict modes"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "What critical runtime difference exists in FastAPI between declaring a route with `async def` versus regular `def`?",
        answer: "FastAPI executes `async def` routes directly inside the main Uvicorn asyncio event loop (great for `await httpx`/`asyncpg`, catastrophic if blocking sync I/O freezes every client!), whereas plain `def` routes execute automatically inside AnyIO's worker threadpool so synchronous blocking libraries don't stall peer requests.",
        explanation: "Putting `time.sleep(5)` or synchronous `requests.get()` inside `async def` freezes the entire worker process serially—either switch to `def` or use async libraries / `await asyncio.to_thread()`.",
        practicalExample: "Serving synchronous scikit-learn `.predict()` inference works safely inside `def predict()`, whereas `async def chat()` streaming tokens calls `await async_llm_client` cleanly.",
        followUps: ["How large is FastAPI's default AnyIO worker threadpool (~40 threads), and what happens if 100 slow sync requests stall it?", "Compare `BackgroundTasks` vs Celery/ARQ for heavy multi-minute background jobs."],
      },
      {
        difficulty: "Medium",
        question: "How does `Depends()` with `yield` manage database connections safely, and when does per-request dependency caching run?",
        answer: "Code before `yield` runs before the endpoint handler (acquiring a DB session from the pool), the yielded session injects into the route and any sub-dependencies (cached once per request by default unless `use_cache=False`), and the `finally` block after `yield` runs deterministically after the response finishes—even if an exception occurred!",
        explanation: "Be mindful that exceptions raised *inside* `yield` dependencies after response streaming begins need careful transaction commit vs rollback cleanup.",
        practicalExample: "Calling `get_current_user` across both a permission check dependency AND the route body runs the DB lookup ONLY ONCE per HTTP request thanks to `use_cache=True`.",
        codeExample: {
          language: "python",
          title: "Safe Async DB Session Dependency With Cleanup",
          code: `async def get_db():
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise`,
        },
        followUps: ["How do you mock authentication cleanly in pytest using `app.dependency_overrides`?", "Compare deprecated `@app.on_event('startup')` with modern `lifespan` async context manager."],
      },
      {
        difficulty: "Medium",
        question: "Why should FastAPI endpoints define separate Pydantic `CreateSchema` and `ResponseSchema` (`response_model=`) instead of reusing one DB/ORM model?",
        answer: "Separating input DTOs from `response_model` strips sensitive internal columns like `password_hash`, `internal_notes`, or `tenant_billing_secret` cleanly from serialized JSON, prevents mass-assignment tampering (`is_admin=True` injected in POST bodies), and avoids leaking DB structure tightly into external API contracts.",
        explanation: "Pydantic v2's Rust core (`pydantic-core`) also strips unpermitted `response_model` fields rapidly before sending JSON over the wire.",
        practicalExample: "Setting `response_model=UserPublic` guarantees `hashed_password` never escapes `/users/me` accidentally.",
        followUps: ["What does `ConfigDict(from_attributes=True)` enable when returning SQLAlchemy/ORM instances?", "How do `Annotated` constraints clean up shared `Depends` / `Query` types?"],
      },
      {
        difficulty: "Hard",
        question: "Why do `async def` SQLAlchemy 2.0 FastAPI endpoints hit `MissingGreenlet` errors, and why set `expire_on_commit=False`?",
        answer: "Because asyncio cannot perform implicit synchronous lazy I/O when accessing an un-loaded attribute (`user.posts`) outside an `await`, SQLAlchemy raises `MissingGreenlet` cleanly instead of silently triggering N+1 blocking queries! Meanwhile after `await session.commit()`, SQLAlchemy expires object attributes by default—so accessing `user.id` while serializing triggers an unexpected refresh unless `expire_on_commit=False` + explicit `selectinload`/`joinedload` are used.",
        explanation: "In async Python, eager loading (`selectinload`) replaces lazy attribute access completely.",
        practicalExample: "Switching to `async_sessionmaker(expire_on_commit=False)` + explicit `options(selectinload(User.roles))` keeps FastAPI serialization fast and error-free.",
        followUps: ["Compare `selectinload` vs `joinedload` SQL strategies in SQLAlchemy 2.0.", "How does `asyncpg` statement cache interact with PgBouncer transaction pooling?"],
      },
      {
        difficulty: "Hard",
        question: "Why should `BackgroundTasks` in FastAPI NOT replace Celery/Dramatiq/Redis queues for critical emails, payments, or LLM processing?",
        answer: "`BackgroundTasks` executes in-process *within the same web container after flushing the HTTP response*—meaning a Kubernetes OOMKill, pod rolling-deploy scale-down, or process crash immediately loses every queued background task permanently without retries or dead-letter tracking!",
        explanation: "Reserve `BackgroundTasks` strictly for fast, low-stakes, fire-and-forget cleanup (e.g., logging telemetry), and route durable work through persistent message brokers/outbox queues.",
        practicalExample: "Sending welcome invoices or video transcoding jobs cleanly via Celery/Redis/SQS survives API pod restarts seamlessly.",
        followUps: ["How does a `StreamingResponse` stream OpenAI/LLM Server-Sent Events (SSE) without buffering chunks in NGINX?", "How do you enforce backpressure if a client disconnects mid-stream (`await request.is_disconnected()`)?"],
      },
      {
        difficulty: "Expert",
        question: "How should you size Uvicorn workers cleanly across Kubernetes pods vs single-process `uvicorn` when serving mixed HTTP APIs and ML/AI workloads?",
        answer: "Never run excessive worker processes per container exceeding allocated vCPU limits—CPU throttling stalls event loops badly! Typically run 1 Uvicorn process per pod and scale pods horizontally via Kubernetes HPA (cleanest isolation and Prometheus metrics), OR size Gunicorn+UvicornWorkers strictly to pod cores while sharing zero in-memory mutable worker globals.",
        explanation: "Loading a 2 GB PyTorch embedding model inside 4 forked Gunicorn workers per container multiplies RAM usage to 8 GB unless separated cleanly into a dedicated inference service or single-worker pod.",
        practicalExample: "Separating lightweight async FastAPI gateway pods cleanly from GPU-backed inference pods keeps autoscaling fast and predictable.",
        followUps: ["Compare `httpx.AsyncClient(app=app, transport=ASGITransport(...))` async tests against sync `TestClient` around event loop mismatches.", "How do you validate JWT JWKS keys cleanly without hitting identity provider endpoints on every request?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover FastAPI async vs sync pitfalls and Pydantic v2?", answer: "Yes, all 9 modules cover ASGI architecture, `async def` vs `def`, Pydantic v2, `Depends` cleanup, SQLAlchemy async, and testing." },
      { question: "Is FastAPI useful for AI & LLM backend interviews?", answer: "Yes, FastAPI pairs naturally with our AI Engineering (/ai-interview/ai-engineering) and Python tracks." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, start Question 1 immediately without registration." },
      { question: "Can I practice silently in Text Mode?", answer: "Yes, zero microphone or webcam setup required." },
      { question: "Are ideal model answers shown afterward?", answer: "Yes, inspect 1–10 scores on 5 criteria alongside missed concepts and model solutions." },
    ],
  },

  "/ai-interview/backend/aspnet-core": {
    directAnswer:
      "ASP.NET Core interviews focus on Kestrel's high-throughput pipeline and strict .NET backend engineering: Middleware `Use` vs `Run` execution order, Dependency Injection lifetimes (`Transient`, `Scoped`, `Singleton` captive-dependency traps), Entity Framework Core change tracking (`AsNoTracking` & split queries), Minimal APIs vs Controllers, JWT Bearer auth, and `IOptionsSnapshot` config.",
    definition:
      "This ASP.NET Core track spans 8 modules covering Kestrel architecture, DI lifetimes & middleware pipelines, MVC & Minimal APIs, EF Core optimization, auth & RBAC policies, async I/O safety, and WebApplicationFactory integration testing.",
    whyImportant:
      "Production .NET services fail subtly via Captive Dependencies (injecting a Scoped EF `DbContext` inside a Singleton), accidental sync-over-async ThreadPool starvation, or unfiltered EF Core lazy loading.",
    targetAudience:
      ".NET Backend Developers, C# Full-Stack Engineers, Enterprise Architects, and Azure Cloud Developers.",
    keyTakeaways: [
      "Understand DI Captive Dependencies immediately: never inject a `Scoped` service (like EF Core `DbContext`) into a `Singleton`—ASP.NET Core's startup Scope Validation catches it if configured, or `IServiceScopeFactory` resolves short-lived scopes explicitly.",
      "Always pair read-only EF Core queries with `.AsNoTracking()` cleanly to cut memory allocations and change-tracker overhead.",
      "Place `UseRouting` -> `UseCors` -> `UseAuthentication` -> `UseAuthorization` in exact order inside `Program.cs`!",
    ],
    practiceTip: "Pair ASP.NET Core interviews cleanly with C# internals (/ai-interview/programming/csharp) and SQL/DBMS.",
    prepLevels: [
      { level: "Beginner", focus: "Learn `Program.cs` WebApplication builder, Controllers vs Minimal APIs, DI registration, and `appsettings.json` binding." },
      { level: "Fresher / Student", focus: "Compare `Transient`, `Scoped`, and `Singleton` lifetimes, basic Middleware pipeline flow, and EF Core LINQ queries." },
      { level: "Intermediate", focus: "Fix Captive Dependency bugs, apply `.AsNoTracking()` & `.AsSplitQuery()`, `CancellationToken` propagation, and `ProblemDetails`." },
      { level: "Experienced", focus: "Design `IOptions` vs `IOptionsSnapshot` vs `IOptionsMonitor`, `IHostedService`/`BackgroundService` scoped execution, and JWT/Policy auth." },
      { level: "Advanced", focus: "Scale Kestrel/HTTP.3, output caching & RateLimiter middleware (.NET 8+), EF Core compiled queries, and `WebApplicationFactory` Testcontainers." },
    ],
    moduleSubtopics: {
      "aspdotnet-core-architecture": ["Kestrel async socket engine", "Typed `HttpClientFactory` DNS pooling", "Graceful `IHostApplicationLifetime`"],
      "dependency-injection-and-middleware": ["`Transient`/`Scoped`/`Singleton`", "Captive Dependency rejection", "Exact middleware pipeline order"],
      "entity-framework-core": ["`AsNoTracking()` read speed", "Cartesian explosion `AsSplitQuery()`", "Global query filters for multi-tenancy"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Contrast `AddTransient`, `AddScoped`, and `AddSingleton` DI lifetimes in ASP.NET Core.",
        answer: "`Transient` creates a brand-new instance every time requested; `Scoped` creates ONE shared instance per incoming HTTP request scope (standard for EF Core `DbContext` and unit-of-work state); `Singleton` creates ONE instance shared across the entire application lifetime (great for thread-safe stateless helpers, caches, or clients).",
        explanation: "Never store mutable per-user request data inside a `Singleton`!",
        practicalExample: "Registering `AppDbContext` as `Scoped` keeps all repository queries inside a single HTTP call aligned under one tracking context.",
        followUps: ["What happens if a `Singleton` takes a `Scoped` service cleanly in its constructor (Captive Dependency)?", "How does `BackgroundService` resolve a `Scoped` EF DbContext properly?"],
      },
      {
        difficulty: "Medium",
        question: "Why does `IHttpClientFactory` exist instead of instantiating `new HttpClient()` per request OR keeping one `static HttpClient` forever?",
        answer: "Disposing `new HttpClient()` per request leaks OS sockets stuck in `TIME_WAIT` (port exhaustion), whereas keeping one bare static `HttpClient` caches DNS records indefinitely and misses backend IP/load-balancer rotations! `IHttpClientFactory` (or `SocketsHttpHandler` with `PooledConnectionLifetime`) pools underlying handlers cleanly while recycling connections periodically to honor DNS TTLs.",
        explanation: "Named/Typed clients also attach Polly resilience policies cleanly (`AddStandardResilienceHandler` in .NET 8+).",
        practicalExample: "During an AWS RDS/ALB blue-green DNS switch, static bare `HttpClient` kept hitting the dead old IP until the API pod rebooted!",
        followUps: ["When can injecting a Typed Client into a Singleton still cause handler capture traps?", "Compare Polly Retry + Circuit Breaker with Hedging."],
      },
      {
        difficulty: "Medium",
        question: "When does `.AsNoTracking()` dramatically speed up EF Core queries, and when does `.AsSplitQuery()` prevent Cartesian explosions?",
        answer: "By default EF Core snapshots every fetched entity inside its Change Tracker to detect `.SaveChanges()` edits; calling `.AsNoTracking()` skips snapshot allocations and identity fix-up for read-only endpoints. Meanwhile `.AsSplitQuery()` splits multi-`Include()` 1-to-many joins into separate smaller SQL queries so joining two collections (`100 items x 50 tags`) doesn't multiply into 5,000 duplicated parent rows!",
        explanation: "Use `.AsNoTrackingWithIdentityResolution()` if read-only graphs still need shared child navigation instances deduplicated.",
        practicalExample: "Returning a dashboard list of 1,000 read-only records with DTO `.Select(...)` projections + `.AsNoTracking()` cuts GC heap allocation sharply.",
        followUps: ["Why can forgetting `AsSplitQuery` AND forgetting projections pull gigabytes across DB wires cleanly?", "What does EF Core `ExecuteUpdateAsync` / `ExecuteDeleteAsync` bypass?"],
      },
      {
        difficulty: "Hard",
        question: "Why does the order of ASP.NET Core Middleware calls inside `Program.cs` silently determine security and routing behavior?",
        answer: "ASP.NET Core middleware executes sequentially like nested Russian dolls (`await next()`). Placing `UseAuthorization()` before `UseAuthentication()` sees `HttpContext.User` still anonymous! Placing `UseCors()` after `UseResponseCaching()` returns cached headers without CORS! Standard order: ExceptionHandler -> HSTS/Https -> Routing -> CORS -> Authentication -> Authorization -> RateLimiter -> MapEndpoints.",
        explanation: "Terminal `app.Run(...)` stops the chain immediately; `app.Use(...)` runs logic both before AND after downstream `await next()` executes.",
        practicalExample: "Inserting `UseRateLimiter()` cleanly *after* `UseAuthentication()` unlocks per-user authenticated quota buckets rather than falling back only to shared corporate NAT IPs.",
        codeExample: {
          language: "csharp",
          title: "Correct Middleware Registration Order",
          code: `app.UseExceptionHandler();
app.UseRouting();
app.UseCors("WebAppPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();`,
        },
        followUps: ["Compare Action Filters / Endpoint Filters (`IEndpointFilter`) cleanly against global Middleware.", "How does `IMiddleware` unlock Scoped constructor DI vs convention-based `RequestDelegate`?"],
      },
      {
        difficulty: "Hard",
        question: "Compare `IOptions<T>`, `IOptionsSnapshot<T>`, and `IOptionsMonitor<T>` in ASP.NET Core configuration.",
        answer: "`IOptions<T>` registers as Singleton reading config once at startup (fastest, never reloads); `IOptionsSnapshot<T>` registers as Scoped recomputing bound configuration cleanly once per HTTP request when JSON/Azure App Config updates; `IOptionsMonitor<T>` is a Singleton emitting `CurrentValue` dynamically + `OnChange` callbacks even inside background services.",
        explanation: "Validate startup critical keys immediately with `.ValidateDataAnnotations().ValidateOnStart()` so misconfigured pods fail fast before serving traffic!",
        practicalExample: "Updating a feature flag threshold dynamically without restarting pods works seamlessly with `IOptionsSnapshot<T>` or `IOptionsMonitor<T>`.",
        followUps: ["Why can injecting `IOptionsSnapshot<T>` into a Singleton fail scope validation?", "How does RFC 7807/9457 `ProblemDetails` unify structured error responses?"],
      },
      {
        difficulty: "Expert",
        question: "How do you guarantee a multi-tenant EF Core SaaS database never accidentally leaks Row X from Tenant A to Tenant B?",
        answer: "Combine Global Query Filters (`modelBuilder.Entity<Order>().HasQueryFilter(e => e.TenantId == _tenantProvider.TenantId)`) injected safely via Scoped DB context per request, enforce DB-level Row-Level Security (RLS) policies in PostgreSQL/SQL Server as defense in depth (remember `IgnoreQueryFilters()` or raw SQL bypasses EF filters!), and cover cross-tenant boundaries with `WebApplicationFactory` integration tests.",
        explanation: "CRITICAL EF Core trap: never read `_tenantProvider.TenantId` into a captured local variable inside `OnModelCreating`—EF Core builds and caches the model ONLY ONCE per app lifetime! Reference a property on the `DbContext` instance itself (`this.CurrentTenantId`).",
        practicalExample: "Capturing `var id = provider.TenantId` inside `OnModelCreating` hardcodes the very first tenant across ALL future users forever until bound dynamically to `this.TenantId`!",
        followUps: ["What breaks Global Query Filters when running `.Include()` on an optional navigation?", "Compare Minimal API AOT compilation vs Controller reflection runtime overhead."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Modern ASP.NET Core (.NET 8+) and EF Core?", answer: "Yes, modules cover Minimal APIs, Middleware pipelines, DI lifetimes/Captive Dependencies, EF Core tuning, auth, and integration tests." },
      { question: "Should .NET engineers pair this with C#?", answer: "Yes, practice C# CLR, async/await, LINQ, and Span<T> at /ai-interview/programming/csharp." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type responses without a microphone?", answer: "Yes, Text-Only Mode runs silently without mic/camera access." },
      { question: "Are ideal expected answers provided?", answer: "Yes, every response receives 0–100 scoring across 5 criteria alongside missed points and model answers." },
    ],
  },

  "/ai-interview/backend/laravel": {
    directAnswer:
      "PHP Laravel interviews examine Service Container internals and production scaling: IoC dependency resolution (`bind` vs `singleton`), Eloquent ORM eager loading (`with`/`load` preventing N+1 & strict lazy loading guards), Queues & Horizon workers, Sanctum/Passport API auth, Middleware pipelines, FormRequest validation, and PHP-FPM vs Laravel Octane state hygiene.",
    definition:
      "This Laravel track covers 8 modules spanning MVC architecture, Service Container/Providers, routing & controllers, Eloquent ORM optimization, auth & Policies/Gates, Redis queues, caching, and Pest/PHPUnit feature tests.",
    whyImportant:
      "Laravel enables rapid delivery, yet scaling teams evaluate candidates strictly on preventing `Model::preventLazyLoading()` crashes, serializing massive Eloquent models inside queued jobs safely (`SerializesModels`), and securing multi-tenant policies.",
    targetAudience:
      "Laravel Backend Engineers, Full-Stack PHP+Vue/Inertia/Livewire Developers, and SaaS Product Engineers.",
    keyTakeaways: [
      "Enable `Model::preventLazyLoading(!app()->isProduction())` in dev/CI so hidden Eloquent N+1 loops raise errors immediately before production.",
      "Wrap database-driven queue dispatches cleanly with `DB::afterCommit(...)` or `->afterCommit()` on jobs so workers never read uncommitted transactions!",
      "Understand Laravel Facades cleanly as Service Container static proxies enabling seamless unit mocking (`Queue::fake()`, `Mail::fake()`, `Http::fake()`).",
    ],
    practiceTip: "Pair Laravel cleanly with PHP 8 (/ai-interview/programming/php), MySQL, and Redis tracks.",
    prepLevels: [
      { level: "Beginner", focus: "Learn Artisan CLI, `.env` vs `config()` (never call `env()` outside `config/`!), Blade XSS escaping `{{ }}`, and migrations." },
      { level: "Fresher / Student", focus: "Explain Eloquent relationships, Mass Assignment `$fillable` protection, FormRequest validation, and basic Middleware." },
      { level: "Intermediate", focus: "Eliminate N+1 with `with()`, `loadMissing()`, `withCount()`, Policies/Gates auth, and Resource API transformations." },
      { level: "Experienced", focus: "Design Redis Queues + Horizon batching, `afterCommit()` jobs, RateLimiter, Atomic Cache Locks, and Chunk/Lazy cursors." },
      { level: "Advanced", focus: "Audit Laravel Octane persistent-state leaks, DB read/write sticky connections, polymorphic indexing, and Pest Testcontainers." },
    ],
    moduleSubtopics: {
      "eloquent-orm": ["Eager `with()` vs `preventLazyLoading()`", "Cursor/Lazy vs `chunkById()`", "Mass assignment `$fillable`"],
      "queues-and-jobs": ["`afterCommit()` safety", "`WithoutOverlapping` Redis locks", "`SerializesModels` vs deleted records"],
      "security-and-testing": ["Gates/Policies IDOR checks", "`config:cache` vs `env()` null bug", "Pest/PHPUnit Fakes (`Bus::fake`)"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why does calling `env('STRIPE_KEY')` directly inside a Laravel Controller break in production when `php artisan config:cache` runs?",
        answer: "When `config:cache` caches compiled configuration arrays for production speed, Laravel STOPS parsing the `.env` file on HTTP requests—causing every direct `env()` call outside `/config/*.php` files to silently return `null`! Always read values inside `config/services.php` via `env()` and call `config('services.stripe.key')` cleanly across application code.",
        explanation: "Similarly, always prefer `FormRequest` validation + `$fillable` explicit lists rather than passing `$request->all()` blindly into `Model::create()`.",
        practicalExample: "Staging works fine without `config:cache`; production deploys run `config:cache` and crash immediately if controllers call `env()` directly!",
        followUps: ["Compare `$fillable` allowlisting vs `$guarded = []` mass-assignment risks.", "Why is `{!! $html !!}` dangerous in Blade compared to `{{ $text }}`?"],
      },
      {
        difficulty: "Medium",
        question: "How does `SerializesModels` keep Laravel Queued Jobs lightweight, and why should queued jobs use `afterCommit()`?",
        answer: "`SerializesModels` strips an entire Eloquent model instance down to just its primary key + class name + eager relations when pushing JSON onto Redis, then re-fetches fresh model state when the worker pops it. Adding `->afterCommit()` (or global `after_commit => true`) prevents fast Horizon workers from picking up jobs milliseconds before an outer `DB::transaction` finishes committing!",
        explanation: "If the model gets deleted before the worker executes, `DeleteWhenMissingModels` or `ModelNotFoundException` handling avoids stuck retry loops cleanly.",
        practicalExample: "Inside an invoice creation transaction, dispatching `GenerateInvoicePdf::dispatch($invoice)->afterCommit()` guarantees the worker finds the committed invoice cleanly.",
        codeExample: {
          language: "php",
          title: "Safe Transactional Queue Dispatch in Laravel",
          code: `DB::transaction(function () use ($user, $payload) {
    $order = Order::create([...]);
    SendReceiptEmail::dispatch($order)->afterCommit();
});`,
        },
        followUps: ["Compare `$tries` / `$backoff` vs `retryUntil()` inside failing jobs.", "How does `ShouldBeUnique` or `WithoutOverlapping` prevent double-processing race conditions?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Eloquent `chunk()`, `chunkById()`, and `lazyById()` when migrating or exporting 500,000 rows.",
        answer: "`chunk(1000)` relies on SQL `OFFSET/LIMIT`, which degrades linearly at deep offsets AND skips or duplicates rows if records are deleted or inserted mid-loop! `chunkById(1000)` and `lazyById(1000)` use indexed keyset pagination (`WHERE id > $lastId ORDER BY id LIMIT 1000`), keeping query time fast O(log N) and immune to offset drift.",
        explanation: "Always use `chunkById` or `lazyById` (or `cursor()` unbuffered PDO) whenever mutating matched records in batches.",
        practicalExample: "Updating `WHERE processed_at IS NULL` with `chunk(500)` shifts remaining unmatched offsets on every update—silently skipping half the table—whereas `chunkById()` processes 100% cleanly!",
        followUps: ["When can Eloquent's `cursor()` still cause a problem if you fire nested queries inside the loop on MySQL buffered drivers?", "How does `Model::preventLazyLoading()` catch N+1 issues safely?"],
      },
      {
        difficulty: "Hard",
        question: "Explain how Laravel's Service Container resolves dependencies cleanly, and contrast `bind()` with `singleton()` vs `scoped()` under Laravel Octane.",
        answer: "The Service Container inspects constructor type-hints via PHP Reflection recursively to auto-wire concrete classes or bound interfaces (`$app->bind` creates a fresh instance per resolve, `singleton` shares one instance for the app lifecycle). Under persistent Laravel Octane workers, `singleton` persists across *all* users permanently—so request-bound user/tenant state MUST use `scoped()` (flushed after every Octane request) instead of `singleton()`!",
        explanation: "Remembering Octane `scoped()` vs `singleton()` prevents nasty cross-customer auth/data leaks!",
        practicalExample: "Caching `TenantContext` via `$this->app->scoped(TenantContext::class)` resets cleanly between Octane Swoole/FrankenPHP requests.",
        followUps: ["How do Laravel Facades actually work under the hood cleanly (without stopping easy `Cache::shouldReceive` / `Mail::fake` tests)?", "What happens when a Service Provider runs heavy DB queries inside `register()` vs `boot()`?"],
      },
      {
        difficulty: "Hard",
        question: "How do you prevent Cache Stampedes (Thundering Herd) and Atomic Race Conditions in Laravel Redis?",
        answer: "Use `Cache::lock('key', 10)->block(5, ...)` or `Cache::flexible()` (stale-while-revalidate introduced in Laravel 11+) so only ONE worker regenerates an expired expensive query while peer concurrent traffic serves slightly stale data cleanly without overwhelming MySQL.",
        explanation: "Atomic Redis locks also guard single-use coupon redemption or double-click webhook payouts safely cleanly (`Cache::lock('order:' . $id, 10)->get(...)`).",
        practicalExample: "Home page trending queries wrapped in `Cache::flexible('home_feed', [60, 300], ...)` refresh invisibly in background after 60s instead of piling 500 concurrent requests onto Postgres!",
        followUps: ["Compare `DB::transaction` `lockForUpdate()` vs `Cache::lock()` durability cleanly.", "Compare Laravel Sanctum SPA cookie-based stateful auth vs mobile Bearer token auth."],
      },
      {
        difficulty: "Expert",
        question: "Design multi-step authorization across Controllers, FormRequests, and Eloquent Policies so nested API routes never leak IDOR/BOLA access.",
        answer: "Bind route parameters cleanly via Route Model Binding + scoped child bindings (`/projects/{project}/tasks/{task:id}` automatically enforces `$task->project_id === $project->id`), authorize resource ownership cleanly inside `TaskPolicy` (`view`/`update`) triggered via `$this->authorize()` or `can:update,task` route middleware, and verify policy return types on every nested `Collection` index via User scopes.",
        explanation: "Middleware-level `auth:sanctum` proves identity ONLY; Route Scoped Bindings + Eloquent Policies prevent Tenant A updating Tenant B's child IDs!",
        practicalExample: "Using `$project->tasks()->findOrFail($id)` OR Laravel scoped route `{task:slug}` closes nested parent-child IDOR holes cleanly in one step.",
        followUps: ["Why can Laravel's `sticky => true` option in DB Read/Write Replica configs stop 'I just saved my comment, why isn't it visible after redirect' lag bugs?", "How does Pest / PHPUnit `RefreshDatabase` transaction wrapping accelerate test suites cleanly?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Laravel Queues, Eloquent N+1, and Octane?", answer: "Yes, all 8 modules span Service Container, Eloquent optimization, Horizon queues, atomic locks, policies, and testing." },
      { question: "Should PHP backend developers also take the PHP 8 track?", answer: "Yes, combine Laravel with /ai-interview/programming/php and /ai-interview/database/mysql." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal model answers provided afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and expected model solutions." },
    ],
  },

  "/ai-interview/backend/ruby-on-rails": {
    directAnswer:
      "Ruby on Rails interviews assess pragmatic convention-over-configuration mastery alongside database and worker scale: ActiveRecord N+1 prevention (`includes`/`preload`/`eager_load`), strong parameters & Mass Assignment defense, transactional callbacks (`after_commit` vs `after_save` + Sidekiq), Russian Doll caching, Puma/GVL sizing, and zero-downtime migrations.",
    definition:
      "This Ruby on Rails track spans 8 modules covering MVC & Rack middleware, ActiveRecord query tuning, routing & REST controllers, Devise/auth security, Sidekiq/ActiveJob background jobs, fragment/Redis caching, and RSpec testing.",
    whyImportant:
      "Rails makes shipping trivial yet scaling requires strict awareness of callbacks firing inside uncommitted transactions, `strong_migrations`, ActiveRecord object bloat, and Bullet/StrictLoading checks.",
    targetAudience:
      "Rails Full-Stack Engineers, Ruby Backend Engineers, Startup Product Engineers, and SaaS Technical Leads.",
    keyTakeaways: [
      "Always trigger Sidekiq / ActiveJob emails or external webhooks inside `after_commit`—NOT `after_save` or `after_create` while DB locks hold and uncommitted rows stay invisible!",
      "Compare `includes` vs `preload` vs `eager_load` cleanly (`includes` delegates automatically unless `WHERE` filters reference the child table!).",
      "Watch Rails schema safety (`strong_migrations`): adding indexes requires `algorithm: :concurrently` inside `disable_ddl_transaction!` on live PostgreSQL tables.",
    ],
    practiceTip: "Pair Ruby on Rails cleanly with Ruby language internals (/ai-interview/programming/ruby) and PostgreSQL.",
    prepLevels: [
      { level: "Beginner", focus: "Learn MVC folder conventions, RESTful `resources`, ActiveRecord associations (`belongs_to`/`has_many`), and strong params (`permit`)." },
      { level: "Fresher / Student", focus: "Explain `before_action`, CSRF protection, migrations (`up`/`down`), scopes, and `validates` vs DB `null: false` constraints." },
      { level: "Intermediate", focus: "Fix N+1 queries cleanly (`includes`/`strict_loading`), `after_commit` Sidekiq dispatches, `pluck` vs `select`, and `find_each`." },
      { level: "Experienced", focus: "Compare `preload` vs `eager_load`, Russian Doll fragment caching, optimistic `lock_version`, and N+1 RSpec Bullet gates." },
      { level: "Advanced", focus: "Execute zero-downtime `algorithm: :concurrently` indexes, `ignored_columns` drops, Puma worker/thread tuning (`preload_app!`), and PG pooling." },
    ],
    moduleSubtopics: {
      "active-record": ["`includes` vs `preload` vs `eager_load`", "`find_each` batching & `strict_loading!`", "`after_commit` vs `after_save`"],
      "background-jobs": ["Sidekiq idempotent retries", "Small primitive args vs serialized objects", "Dead queue triage"],
      "caching-and-performance": ["Russian Doll nested fragment caching", "`touch: true` cache-key invalidation", "Rack middleware & Puma memory"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare ActiveRecord `pluck(:email)`, `select(:email)`, and `map(&:email)` when fetching 50,000 user emails.",
        answer: "`map(&:email)` instantiates 50,000 full fat `User` Ruby objects fetching ALL columns (`SELECT *`) then drops everything except email—massive RAM and GC bloat. `select(:email)` fetches only one column in SQL yet still allocates 50,000 `User` instances. `pluck(:email)` executes `SELECT email` and returns a plain lightweight Array of Strings directly!",
        explanation: "Watch one sub-gotcha cleanly: `pluck` executes SQL immediately (cannot chain `.where()` afterward), whereas `select()` returns a chainable Relation useful in SQL subqueries (`where(user_id: admin_scope.select(:id))`)!",
        practicalExample: "Replacing `.map(&:id)` with `.select(:id)` inside `Order.where(user_id: ...)` collapses two DB round-trips into one clean SQL subquery!",
        followUps: ["Why does `.exists?` beat `.present?` or `.any?` on large un-loaded ActiveRecord relations?", "When should `.find_each` iterate batches instead of `.all.each`?"],
      },
      {
        difficulty: "Medium",
        question: "Compare ActiveRecord `preload`, `eager_load`, and `includes` cleanly.",
        answer: "`preload` always emits separate `WHERE fk_id IN (...)` queries per association (safe from massive row multiplication, cannot filter child columns in `where`); `eager_load` always emits one big `LEFT OUTER JOIN` query (allowing `.where('comments.approved = true')`); `includes` defaults to `preload` automatically yet switches to `eager_load` if `references(:comments)` or SQL string filters detect child columns.",
        explanation: "Turning on `strict_loading` (`config.active_record.strict_loading_by_default = true` in dev/test) raises immediately whenever lazy loading triggers accidentally!",
        practicalExample: "Filtering recent orders alongside joined `line_items` needs explicit `eager_load(:line_items)` so Postgres recognizes `line_items` in the `WHERE` clause cleanly.",
        followUps: ["Compare `.count`, `.size`, and `.length` on an ActiveRecord association (`size` checks counter_cache or loaded array safely!).", "How do `belongs_to` default required validation vs DB foreign keys work together?"],
      },
      {
        difficulty: "Medium",
        question: "Why must Sidekiq / ActiveJob workers ALWAYS be enqueued inside `after_commit` (never `after_save` or `after_create`) and take primitive IDs instead of full model hashes?",
        answer: "`after_save` runs *while the Postgres transaction is still open and uncommitted*—fast Sidekiq threads pick up the job immediately, query the DB, and crash on `ActiveRecord::RecordNotFound`! `after_commit` fires ONLY after Postgres commits durably. Passing primitive IDs (`user.id`) guarantees compact Redis payloads and ensures jobs load fresh up-to-date DB state.",
        explanation: "Also design every Sidekiq worker to be **idempotent**: Sidekiq enforces at-least-once delivery across deploys and network blips, so re-running the same job twice must never send two invoices or double-charge wallets!",
        practicalExample: "Storing a deduplicated `billing_event_id` unique DB constraint inside `PaymentSettlementWorker` ensures safe automatic retries.",
        codeExample: {
          language: "ruby",
          title: "Safe Idempotent Sidekiq Enqueue After Commit",
          code: `class Order < ApplicationRecord
  after_commit :enqueue_fulfillment, on: :create

  private
  def enqueue_fulfillment
    FulfillOrderJob.perform_later(id) # primitive ID, runs post-commit
  end
end`,
        },
        followUps: ["What happens inside nested `ActiveRecord::Base.transaction` blocks if an inner block raises `ActiveRecord::Rollback` without `requires_new: true`?", "Why avoid putting massive base64 payloads inside Redis/Sidekiq args?"],
      },
      {
        difficulty: "Hard",
        question: "How does Russian Doll fragment caching work in Rails views (`cache`), and how do `cache_key_with_version` and `touch: true` prevent manual expiration bugs?",
        answer: "Russian Doll caching nests outer fragment caches (`<% cache @project do %>`) wrapping inner element caches (`<% cache task do %>`). Because Rails hashes BOTH template digest AND `record.updated_at` timestamp into keys, adding `belongs_to :project, touch: true` bumps `project.updated_at` automatically when any task updates—regenerating only the changed inner card + outer wrapper while keeping all unchanged sibling task caches cached in Redis!",
        explanation: "Zero manual `Rails.cache.delete` race bugs because stale keys age smoothly out of Redis LRU naturally.",
        practicalExample: "Editing 1 task inside a 100-task Kanban page renders 99 unchanged child views instantly from Redis cache!",
        followUps: ["Wait: what mass-update methods in ActiveRecord (`update_all` / `delete_all`) SKIP `touch: true` callbacks cleanly?", "Compare `Rack::Attack` throttling vs Redis sliding windows."],
      },
      {
        difficulty: "Hard",
        question: "Explain strong parameters AND database-level concurrency locking (`lock!` vs `with_lock` vs `lock_version`) cleanly in Rails.",
        answer: "`params.require(:user).permit(:name)` prevents mass-assignment parameter tampering (like injecting `role: 'admin'`). Under concurrent financial edits, `with_lock` executes `SELECT ... FOR UPDATE` inside a pessimistic transaction holding row locks until finished, whereas adding integer `lock_version` enables optimistic locking—raising `ActiveRecord::StaleObjectError` cleanly if another worker modified the row mid-form!",
        explanation: "Always enforce business constraints BOTH at ActiveRecord `validates` AND inside Postgres `NOT NULL`/`UNIQUE` indexes because `validates_uniqueness_of` races under concurrent web requests without a unique index!",
        practicalExample: "Two simultaneous signups with identical emails pass Rails' `SELECT 1` uniqueness validation cleanly in milliseconds unless blocked by `add_index :users, :email, unique: true`!",
        followUps: ["Compare `Model.update_column` vs `Model.update` regarding callbacks, validations, and `updated_at`.", "Why does `Rails` CSRF middleware verify authenticity tokens only on non-GET cookie sessions?"],
      },
      {
        difficulty: "Expert",
        question: "Detail the exact zero-downtime Postgres migration steps to add an index OR drop a legacy column safely in a live Rails cluster.",
        answer: "To add an index without blocking writes on a huge table, run `disable_ddl_transaction!` paired with `add_index :orders, :token, algorithm: :concurrently`. To drop a column safely while old Rails workers still cache `SELECT *` schema metadata in RAM during deploys: 1) Add `self.ignored_columns += ['old_col']` & deploy code; 2) Deploy cleanup migration running `remove_column :orders, :old_col`; 3) Clean up `ignored_columns` afterward.",
        explanation: "Ignoring columns cleanly one release ahead prevents ActiveRecord cached column-list crashes (`PG::UndefinedColumn`) across rolling pods!",
        practicalExample: "Enforcing `strong_migrations` gem inside CI blocks unsafe `change_column` rewrites or blocking indexes before they lock checkout tables.",
        followUps: ["Why can setting a `NOT NULL` constraint cleanly on an existing 50M-row table require `validate: false` first then `validate_check_constraint`?", "How does Puma `preload_app!` save RAM across workers via Copy-on-Write (and require closing DB connections cleanly before fork)?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover ActiveRecord N+1, Sidekiq, and Rails migrations?", answer: "Yes, all 8 modules cover MVC, ActiveRecord tuning, caching, Sidekiq/ActiveJob, security, Puma, and RSpec." },
      { question: "Should Rails engineers practice Ruby core internals too?", answer: "Yes, combine Rails with /ai-interview/programming/ruby and /ai-interview/database/postgresql." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, start Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I answer without a microphone?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers provided?", answer: "Yes, inspect 0–100 (0–4) rubric scores alongside missed points and ideal explanations." },
    ],
  },

  "/ai-interview/backend/rest-api": {
    directAnswer:
      "REST API Development interviews test contract robustness across production scale: HTTP method idempotency (`GET`/`PUT`/`DELETE` vs `POST`) and `Idempotency-Key` headers for payments, HTTP status code accuracy (400 vs 401 vs 403 vs 409 vs 422 vs 429), cursor vs offset pagination, ETag conditional caching, API versioning, and OAuth2/JWT + rate limiting.",
    definition:
      "This REST API track spans 9 modules covering HTTP RFC semantics, resource URI design, status codes, versioning trade-offs, JWT/OAuth2 auth, cursor pagination & filtering, ProblemDetails errors, rate limiting, and OpenAPI contract tests.",
    whyImportant:
      "Clean HTTP semantics protect mobile clients and payment integrations from duplicate mutations, brittle offset duplication bugs, and leaking internal stack traces across REST services.",
    targetAudience:
      "Backend API Engineers (Go, Java, Node, Python, C#), Integration Architects, and Full-Stack Developers.",
    keyTakeaways: [
      "Distinguish HTTP 401 Unauthorized (unauthenticated—who are you?) from 403 Forbidden (authenticated—not permitted!) and 409 Conflict vs 422 Unprocessable Content.",
      "Make non-idempotent `POST` payment/order endpoints safely retryable via client-supplied `Idempotency-Key` headers backed by atomic DB locks!",
      "Replace deep SQL `OFFSET` pagination (`?page=5000`) with Cursor/Keyset pagination (`?after=<opaque_token>`) so live writes never skip or duplicate items.",
    ],
    practiceTip: "Clearly separate **method safety** (read-only side-effect-free `GET`/`HEAD`) from **idempotency** (N identical calls leave identical state: `PUT`/`DELETE`, NOT naive `POST`).",
    prepLevels: [
      { level: "Beginner", focus: "Understand resource plural nouns (`/orders/{id}`), CRUD verb mapping (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), and JSON headers." },
      { level: "Fresher / Student", focus: "Contrast `PUT` (full replace, idempotent) vs `PATCH` (partial update), 2xx/4xx/5xx families, and `401` vs `403`." },
      { level: "Intermediate", focus: "Design cursor vs offset pagination, `Idempotency-Key` POST retries, versioning (URI `/v1/` vs headers), and `Retry-After` on 429." },
      { level: "Experienced", focus: "Implement ETag / `If-None-Match` (304) & `If-Match` (412 optimistic concurrency), RFC 9457 ProblemDetails, and webhook HMAC verification." },
      { level: "Advanced", focus: "Architect multi-region gateway rate limiters, backwards-compatible OpenAPI schema evolution, and BFF vs public REST security." },
    ],
    moduleSubtopics: {
      "http-methods-and-status-codes": ["Safe vs Idempotent verbs", "401 vs 403 vs 404 privacy", "409 Conflict vs 422 vs 429"],
      "pagination-and-filtering": ["Cursor/keyset vs OFFSET/LIMIT drift", "Opaque Base64 cursors", "Allowlisted `sort`/`filter` params"],
      "rate-limiting-and-security": ["`Idempotency-Key` ledger pattern", "Token Bucket `X-RateLimit` / `Retry-After`", "BOLA ownership checks"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare `PUT` vs `PATCH` and distinguish `401 Unauthorized` from `403 Forbidden` cleanly.",
        answer: "`PUT` replaces the entire target resource cleanly idempotently (omitted optional fields reset to defaults), whereas `PATCH` applies partial modifications to specific fields (`JSON Patch` or merge patch). Meanwhile `401 Unauthorized` means missing or expired authentication credentials (client must sign in), whereas `403 Forbidden` means the caller IS authenticated yet lacks permission on that specific resource.",
        explanation: "Tip on multi-tenant privacy: sometimes APIs deliberately return `404 Not Found` instead of `403` on unauthorized private UUIDs so attackers cannot even enumerate whether an ID exists!",
        practicalExample: "Returning `401` causes mobile clients to refresh expired JWT access tokens automatically cleanly, whereas `403` avoids pointless token refresh loops.",
        followUps: ["Contrast `200 OK`, `201 Created` (with `Location` header), `202 Accepted` (async job), and `204 No Content`.", "Compare `409 Conflict` vs `422 Unprocessable Content`."],
      },
      {
        difficulty: "Medium",
        question: "Why does `POST /v1/payments` need `Idempotency-Key` headers even over HTTPS, and how do you implement idempotency safely server-side?",
        answer: "If a mobile client loses connectivity right after the server charges a card yet *before* receiving the HTTP 201 response, client SDK retries would double-charge the customer! An `Idempotency-Key` header lets the server atomically record `(key, payload_hash, saved_response)` inside the same database transaction—returning the original cached response on network retries (or `422/409` if payload parameters differ for the same key!).",
        explanation: "Using an atomic DB constraint or Redis lock ensures two near-simultaneous retries don't race before the first transaction commits.",
        practicalExample: "Stripe and Razorpay payment APIs store idempotency state 24+ hours so intermittent cellular tunnels never double-bill.",
        codeExample: {
          language: "text",
          title: "Idempotent Payment Request / Response Lifecycle",
          code: `POST /v1/charges
Idempotency-Key: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d
--> Server locks/inserts idempotency record in DB txn:
    - Key new -> execute charge, persist response JSON + payload hash
    - Key exists + same hash -> replay saved HTTP 201 immediately (no re-charge!)
    - Key exists + different body -> reject 422 Idempotency parameter mismatch`,
        },
        followUps: ["What should happen if a retry arrives while the very first request is STILL mid-flight (`409 Conflict` / wait)?", "Why shouldn't client-generated idempotency keys stay stored infinitely without TTL expiry?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Offset/Page pagination (`?page=2&limit=50`) with Cursor/Keyset pagination (`?after=xyz&limit=50`).",
        answer: "Offset pagination runs `LIMIT 50 OFFSET 50000`, forcing the DB to scan & discard 50,000 rows slowly AND causing duplicated or skipped items if new records insert while users scroll! Cursor/Keyset pagination seeks directly via indexed key (`WHERE (created_at, id) < ($ts, $id) ORDER BY created_at DESC, id DESC LIMIT 50`), maintaining constant O(log N) speed and stable timelines.",
        explanation: "Wrap cursor values as opaque URL-safe Base64 tokens so API consumers never parse internal schema columns directly (and keep offset ONLY for static finite admin tables needing arbitrary `?page=42` jumps).",
        practicalExample: "Infinite-scroll activity feeds use Keyset cursors so incoming live notifications never duplicate Row #20 onto Row #21 cleanly.",
        followUps: ["Why must keyset pagination include a unique tiebreaker column like `, id` alongside timestamps?", "Compare total exact count queries vs returning `hasMore: true` (`limit + 1` trick)."],
      },
      {
        difficulty: "Hard",
        question: "How do HTTP `ETag`, `If-None-Match`, and `If-Match` enable BOTH fast caching AND optimistic concurrency lost-update prevention?",
        answer: "Servers attach an `ETag: \"v7-hash\"` header representing the resource version. For reads, clients send `If-None-Match: \"v7-hash\"`, saving bandwidth via lightweight `304 Not Modified` responses when unchanged. For writes (`PUT`/`PATCH`), clients send `If-Match: \"v7-hash\"`, causing the server to reject stale overwrites cleanly with `412 Precondition Failed` if another admin edited the record first!",
        explanation: "This turns standard HTTP conditional headers into distributed optimistic locking without custom fields!",
        practicalExample: "Two support agents opening Ticket #99 concurrently avoid silently wiping each other's status edits when enforcing `If-Match`.",
        followUps: ["Contrast strong ETags (`\"abc\"`) vs weak ETags (`W/\"abc\"`) under Gzip compression.", "Compare `Cache-Control: no-cache` (still caches—must revalidate with ETag!) vs `no-store` (never disk-caches!)."],
      },
      {
        difficulty: "Hard",
        question: "Compare URI versioning (`/v1/orders`), Header versioning (`Accept: application/vnd...`), and evolvable additive schemas cleanly.",
        answer: "URI path versioning (`/v1/...`, `/v2/...`) is immediately discoverable in logs, caches, CDNs, and OpenAPI docs (dominant public standard), whereas Media-Type/Header versioning keeps clean canonical resource URIs yet complicates browser/proxy caching without `Vary` care. Above all, maximize backwards-compatible additive evolution (new optional fields, never breaking renames) so major bumps stay rare.",
        explanation: "Whenever deprecating an endpoint, emit standard `Deprecation` / `Sunset` headers cleanly alongside usage telemetry before shutting off routes.",
        practicalExample: "Adding optional `taxBreakdown` preserves v1 clients safely; removing/renaming `amount` from cents string to float object demands a `/v2/` contract.",
        followUps: ["How does RFC 9457 (`application/problem+json`) standardize machine-readable error payloads cleanly?", "Compare `202 Accepted` async polling (`Location: /jobs/{id}`) vs blocking HTTP connections for 30-second exports."],
      },
      {
        difficulty: "Expert",
        question: "How do you sign and verify outgoing REST webhooks reliably so recipients avoid spoofing, replay attacks, and slow retry storms?",
        answer: "Sign webhook payloads using HMAC-SHA256 combining a UNIX timestamp header + raw body bytes (`t=170000,v1=hmac`), requiring receivers to compare signatures cleanly using constant-time `timingSafeEqual` and reject timestamps older than ~5 minutes (replay defense). Pair delivery with exponential backoff + jitter and expect receivers to return `200/202` immediately before slow DB work.",
        explanation: "CRITICAL signing nuance: compute HMAC over exact raw request bytes BEFORE JSON parsing—pretty-printing or key re-ordering breaks signature matches!",
        practicalExample: "Handling webhook bursts cleanly via queuing incoming verified payloads into SQS/Kafka lets receivers stay under 50ms regardless of downstream load.",
        followUps: ["Why can't you pass a static Bearer secret inside an unverified query string cleanly?", "How does rate-limiting `X-RateLimit-Remaining` + `Retry-After` coordinate well-behaved API SDK clients?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover REST idempotency, pagination, and HTTP semantics?", answer: "Yes, all 9 modules cover REST verbs/codes, cursor pagination, ETag caching, idempotency keys, OpenAPI, webhooks, and security." },
      { question: "Should I also try GraphQL and API Testing tracks?", answer: "Yes, explore /ai-interview/backend/graphql and /ai-interview/testing/api-testing." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type REST designs instead of using a mic?", answer: "Yes, Text-Only Mode runs silently without mic permissions." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, review 0–100 (0–4) rubric feedback alongside missed points and model answers." },
    ],
  },

  "/ai-interview/backend/graphql": {
    directAnswer:
      "GraphQL interviews test whether you can harness flexible declarative graphs without blowing up backend latency or security: DataLoader per-request batching & caching for N+1 queries, Cursor Connections (`edges`/`pageInfo`), schema evolution cleanly via `@deprecated`, query depth/complexity cost limits against DoS, Subscriptions, and Apollo Federation.",
    definition:
      "This GraphQL track covers 9 modules spanning GraphQL SDL schema design, queries & mutations, resolver execution, DataLoader N+1 defense, real-time subscriptions, auth & field-level permissions, Persisted Queries/caching, and testing.",
    whyImportant:
      "Giving clients arbitrary nested graph queries exposes databases immediately to cyclic N+1 SQL floods and nested query DoS bombs unless mitigated cleanly via DataLoader + cost caps.",
    targetAudience:
      "GraphQL Backend & BFF Engineers, Full-Stack React/Apollo/Relay Engineers, and Platform API Architects.",
    keyTakeaways: [
      "Understand DataLoader cleanly: it queues `load(id)` calls across one event-loop tick (`process.nextTick`/Promise microtask) into ONE batched `WHERE id IN (...)` query—and MUST be instantiated freshly PER REQUEST to stop cross-user cache leaks!",
      "Always pair GraphQL endpoints with Max Query Depth, Query Complexity/Cost scoring, and Persisted Queries (APQ/Allowlists) plus disabling Introspection in public production if desired.",
      "Note GraphQL always returns HTTP `200 OK` by convention with an `errors` array even when partial field resolution fails—design typed Union Error payloads (`type CreateOrderResult = Order | ValidationError`) for clean domain errors!",
    ],
    practiceTip: "Never instantiate DataLoader globally outside request context—explain both batching (single SQL IN query) AND caching (per-request deduplication) clearly!",
    prepLevels: [
      { level: "Beginner", focus: "Learn SDL Schema (`type`, `input`, `interface`, `union`, `!` non-null), Queries vs Mutations, and single `/graphql` endpoint." },
      { level: "Fresher / Student", focus: "Compare GraphQL over-fetching/under-fetching vs REST, resolver args `(parent, args, ctx, info)`, and basic HTTP caching gaps." },
      { level: "Intermediate", focus: "Fix GraphQL N+1 queries cleanly with per-request DataLoader, Relay Cursor Connections, and Union error modeling." },
      { level: "Experienced", focus: "Harden against nested cyclic query DoS (depth & cost limits, timeouts), field-level RBAC auth checks, and Automatic Persisted Queries." },
      { level: "Advanced", focus: "Design Apollo Federation subgraphs (`@key` entity resolution), CDN caching via GET persisted queries, and scalable WebSocket/SSE Subscriptions." },
    ],
    moduleSubtopics: {
      "n-1-problem": ["Per-request `DataLoader` batching", "Lookahead `info` field projection", "Shared loader user leak hazard"],
      "caching-and-performance": ["Why POST bypasses CDN HTTP caching", "Persisted Queries (GET + CDN)", "Depth & Cost DoS limits"],
      "schema-and-types": ["Non-null `!` blast radius traps", "Union typed domain errors", "Relay Connection spec"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare REST and GraphQL across over-fetching, CDN HTTP caching, and error semantics cleanly.",
        answer: "REST exposes distinct URIs caching natively in CDNs via URL + GET status codes, sometimes suffering multiple round-trips or over-fetching wide JSON payloads. GraphQL lets clients query exact nested fields in one round-trip over strongly typed SDL schemas, yet defaults to POST `/graphql` returning HTTP `200` with `errors`, requiring Persisted Queries (GET) or normalized client caches cleanly.",
        explanation: "Neither replaces the other universally: BFF UI aggregation loves GraphQL, while file downloads, webhooks, and heavy CDN-cached public feeds prefer REST.",
        practicalExample: "Mobile dashboard screens querying User + 3 Orders + Notifications cleanly merge 4 REST endpoints into 1 GraphQL BFF query.",
        followUps: ["When should a field in GraphQL SDL intentionally stay nullable instead of non-null (`!`)?", "Why do GraphQL Mutations accept dedicated `input` types rather than reusing output `type` objects?"],
      },
      {
        difficulty: "Medium",
        question: "How does DataLoader solve GraphQL's N+1 query explosion, and why must every HTTP request allocate fresh DataLoader instances?",
        answer: "Without DataLoader, resolving `author` across 50 `Post` nodes calls `SELECT * FROM users WHERE id = ?` 50 separate times. DataLoader intercepts `loader.load(authorId)` across one asynchronous execution tick, batches all unique IDs into ONE `batchFn(ids)` call (`WHERE id IN (...)`), and caches within that request. Storing DataLoader globally across requests would serve User A's private records cleanly out of cache to User B!",
        explanation: "Critical requirement: `batchFn(keys)` MUST return an array of results matching the EXACT length AND order of `keys` (including `null` or `Error` for missing keys)!",
        practicalExample: "Injecting `loaders: createLoaders(req.user)` cleanly inside Apollo/Yoga's per-request `context` avoids both N+1 DB kills and cross-tenant cache leaks.",
        codeExample: {
          language: "javascript",
          title: "Per-Request DataLoader Preserving Key Order",
          code: `const userLoader = new DataLoader(async (userIds) => {
  const rows = await db.users.findByIds(userIds);
  const byId = new Map(rows.map((u) => [u.id, u]));
  return userIds.map((id) => byId.get(id) ?? null); // exact length & order!
});`,
        },
        followUps: ["What happens when `DataLoader` maps a multi-column filter (`userId + status`)—why specify `cacheKeyFn`?", "Can lookahead parsing (`graphql-resolve-info`) skip fetching unrequested DB columns too?"],
      },
      {
        difficulty: "Medium",
        question: "Why does placing `!` (non-null) recklessly on nullable nested fields break partial GraphQL UI degradation?",
        answer: "In GraphQL execution semantics, if a non-null field (`author: Author!`) throws an error or resolves `null`, GraphQL MUST bubble nullification upward to the nearest nullable parent—potentially wiping out the ENTIRE `feed` or root `query` payload when just one non-critical sub-microservice fails!",
        explanation: "Reserve `!` strictly for core identity fields (`id: ID!`) and keep external-service/error-prone fields nullable cleanly so healthy UI cards still render gracefully.",
        practicalExample: "Keeping `recommendations: [Product]` nullable preserves the whole checkout page cleanly even when the ML recommender service times out!",
        followUps: ["Explain how `Union` error results (`CreateUserSuccess | EmailTakenError`) improve Mutation error handling over raw `errors[]`.", "How do you evolve/rename a GraphQL field without breaking older iOS app releases? (`@deprecated`)"],
      },
      {
        difficulty: "Hard",
        question: "How do malicious attackers exploit naive public GraphQL servers for Denial-of-Service, and what 4 layers stop them?",
        answer: "Recursive schemas (`user { friends { friends { friends ... } } }`) allow tiny 500-byte POST payloads to trigger exponential millions of resolver calls! Defend with: 1) Max Query Depth limiting; 2) Complexity/Cost weight analysis capping multiplicative `first: 1000` multipliers before execution; 3) Safelisted Persisted Queries (allowing ONLY build-time hashed query IDs in prod); 4) Rate limiting + query execution timeouts (`AbortController`).",
        explanation: "Depth limiting ALONE still fails against flat aliases (`a1: expensiveSearch, a2: expensiveSearch, ... a500: ...`)—always check Query Complexity / Alias limits too!",
        practicalExample: "Allowlisting exact hashed queries extracted during Next.js/React build turns public `/graphql` into a locked-down API rejecting arbitrary crafted introspection queries outright.",
        followUps: ["Compare Automatic Persisted Queries (APQ) against strict static Safelist Persisted Documents.", "Why should authorization checks happen inside domain/data loaders rather than just root query resolvers?"],
      },
      {
        difficulty: "Hard",
        question: "How can a GraphQL architecture leverage CDN HTTP caching (`Cache-Control`) cleanly despite GraphQL normally using HTTP POST?",
        answer: "Because HTTP CDNs (Cloudflare, Fastly) cache GET responses keyed cleanly by URL, switch public read queries to GET with Persisted Query IDs (`/graphql?extensions=...&variables=...` or hashed query hashes) paired with Apollo `@cacheControl(maxAge: ...)` dynamic header calculation—computing the minimum `maxAge` across every resolved field in the query!",
        explanation: "If ANY queried field carries `scope: PRIVATE`, the header downgrades cleanly to `Cache-Control: private, no-store` so personalized user details never land on shared public CDN edges!",
        practicalExample: "Public product catalog persisted GET queries achieve 95%+ CDN edge cache hit rates identically to REST endpoints.",
        followUps: ["Compare normalized client caches (Apollo/Relay `__typename + id`) with document caches (TanStack Query/urql default).", "Why must every object exposed in Relay/Apollo normalized cache return a stable unique `id`?"],
      },
      {
        difficulty: "Expert",
        question: "Explain how GraphQL Federation (`@key`, `_entities`, Router query planning) stitches multiple independent microservice subgraphs without creating an N+1 network bottleneck.",
        answer: "Each domain service owns its subgraph schema (e.g., `Orders` declares stub `extend type User @key(fields: \"id\")`), while a central Federation Router plans execution graphs—fetching top-level orders cleanly in step 1, collecting unique `User.id` keys, and firing ONE batched `_entities` network call to the `Users` subgraph (`__resolveReference` backed by DataLoader) to hydrate `User` fields cleanly.",
        explanation: "Unlike fragile schema stitching inside one giant Node gateway, subgraphs deploy independently using Router composition validation checks in CI!",
        practicalExample: "Adding a `LoyaltyTier` field inside the Rewards subgraph attaches directly onto `User` entities across Checkout and Profile apps with zero monolith coordination.",
        followUps: ["What happens during Federation composition if two subgraphs conflict on ownership of a non-`@shareable` field?", "How do WebSocket `graphql-ws` Subscriptions differ cleanly from HTTP SSE GraphQL over HTTP?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover GraphQL DataLoader, security DoS, and Federation?", answer: "Yes, all 9 modules cover SDL design, resolvers, DataLoader batching, complexity defense, caching, auth, subscriptions, and testing." },
      { question: "Should I pair GraphQL with REST API and Microservices?", answer: "Yes, explore /ai-interview/backend/rest-api and /ai-interview/backend/microservices." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type responses silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed concepts and model explanations." },
    ],
  },

  "/ai-interview/backend/microservices": {
    directAnswer:
      "Microservices Architecture interviews test whether you avoid building a slow, fragile 'distributed monolith': bounded-context service decomposition, synchronous gRPC/REST vs asynchronous event choreography, Saga orchestration & Transactional Outbox patterns, Circuit Breakers + bulkheads + retry jitter, API Gateways, and OpenTelemetry trace propagation.",
    definition:
      "This Microservices track spans 10 modules covering domain decomposition, sync/async IPC, API Gateways & BFFs, event-driven Kafka patterns, Saga distributed transactions, resilience patterns, service discovery, OpenTelemetry observability, and Kubernetes scaling.",
    whyImportant:
      "Splitting a clean modular monolith prematurely introduces network partitions, distributed partial failures, cascading retry storms, and stale multi-DB joins—interviewers look strictly for operational trade-off maturity.",
    targetAudience:
      "Senior Backend Engineers, Distributed Systems Developers, Tech Leads, and Platform/Solutions Architects.",
    keyTakeaways: [
      "Avoid distributed Two-Phase Commit (2PC) over wide microservices—use **Transactional Outbox + Idempotent Consumers + Sagas** (compensating rollback actions) cleanly.",
      "Never implement bare retries without Exponential Backoff + Full Jitter + Retry Budgets, or transient blips snowball into retry-storm outages!",
      "Enforce strict **database-per-service** encapsulation (never let Service B directly query Service A's internal SQL tables cleanly).",
    ],
    practiceTip: "Pair Microservices general rounds with our focused module page on Distributed Transactions & Resilience (/ai-interview/backend/microservices/distributed-transactions-resilience).",
    prepLevels: [
      { level: "Beginner", focus: "Learn monolith vs modular monolith vs microservices trade-offs, API Gateways, and basic async queues." },
      { level: "Fresher / Student", focus: "Explain database-per-service isolation, REST/gRPC vs Kafka/RabbitMQ queues, and health check endpoints." },
      { level: "Intermediate", focus: "Design Circuit Breakers (Closed/Open/Half-Open), Exponential Backoff + Jitter, Dead-Letter Queues, and correlation IDs." },
      { level: "Experienced", focus: "Implement Choreography vs Orchestration Sagas, Transactional Outbox + Debezium CDC, Bulkhead isolation, and Strangler Fig migrations." },
      { level: "Advanced", focus: "Architect mTLS service meshes, load shedding/adaptive concurrency limits, backpressure across hops, and OpenTelemetry distributed tracing." },
    ],
    moduleSubtopics: {
      "service-decomposition": ["Bounded contexts & modular monoliths", "Database-per-service isolation", "Strangler Fig gradual extraction"],
      "distributed-transactions": ["2PC blocking limits vs Sagas", "Choreography vs Orchestration", "Transactional Outbox + idempotency"],
      "resilience-and-fault-tolerance": ["Circuit Breaker state machine", "Bulkhead thread/pool isolation", "Retry storms & jitter caps"],
      "observability": ["W3C `traceparent` OpenTelemetry", "Structured JSON logs & RED metrics", "Tail-based vs head-based trace sampling"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why should teams often start with a Modular Monolith rather than jumping straight to 20 microservices on Day 1?",
        answer: "A well-structured Modular Monolith enforces clean domain boundaries in-process via fast function calls and shared ACID transactions while sparing small teams from distributed tracing, multi-repo CI/CD, eventual consistency complexity, and network tail-latency debugging until scaling bottlenecks or independent team velocity genuinely justify splitting.",
        explanation: "Splitting an unorganized tangled codebase over HTTP simply builds a far slower 'distributed monolith' where every deploy still coordinates synchronously.",
        practicalExample: "Extracting ONLY a heavy PDF/video worker or high-scale checkout service later via the Strangler Fig pattern yields real scaling wins cleanly.",
        followUps: ["Why must microservices own isolated databases/schemas instead of sharing one giant SQL schema directly?", "Explain Conway's Law in service boundary design."],
      },
      {
        difficulty: "Medium",
        question: "Why do naive fixed retries (`retry 3 times immediately`) turn minor upstream blips into full cascading outages, and how do Circuit Breakers + Jitter stop it?",
        answer: "If Service B slows under overload and 10,000 Service A callers retry 3x immediately with no delay, traffic amplifies 3x–4x directly onto the struggling downstream node (retry storm)! Adding Exponential Backoff + Full Jitter spreads retries smoothly, while a Circuit Breaker trips `OPEN` past error thresholds to fail fast cleanly without exhausting upstream pools.",
        explanation: "Pair retries strictly with **Idempotency Keys** and **per-request Retry Budgets** (e.g., max +10% extra retry volume) and retry ONLY transient errors (503/timeouts—NEVER 400 Bad Request!).",
        practicalExample: "During payment gateway browning out cleanly at 5s latency, tripping an Open Circuit returns fast graceful fallback ('Card processor busy—try UPI') protecting healthy checkout pods.",
        codeExample: {
          language: "text",
          title: "Circuit Breaker + Full Jitter Retry Defense",
          code: `CLOSED --(error% > 50% over window)--> OPEN (fail-fast immediately!)
  |                                        |
  '<--(probe succeeds)-- HALF-OPEN <--(cool-down timer expires)--'
Backoff = random(0, min(cap_ms, base_ms * 2^attempt))`,
        },
        followUps: ["Contrast Circuit Breakers with Bulkhead isolation across shared connection pools.", "When can retrying non-idempotent POSTs double-charge users?"],
      },
      {
        difficulty: "Medium",
        question: "Compare Choreography-based Sagas against Orchestration-based Sagas for a multi-service order workflow.",
        answer: "In Choreography, each service listens to domain events and emits next events independently (simple for 2–3 steps, yet turns opaque to debug across 8 steps with risk of cyclic event loops). In Orchestration, a central Saga Coordinator explicitly invokes `ReserveInventory`, `ChargePayment`, `ConfirmOrder` and runs typed compensating rollbacks cleanly (`ReleaseInventory`)—ideal for complex multi-step flows.",
        explanation: "Remember Sagas guarantee **Eventual Atomicity**, NOT Isolation (dirty/intermediate pending state IS temporarily visible unless modeled via explicit `PENDING`/`RESERVED` statuses or semantic locks!).",
        practicalExample: "Using Temporal/Cadence or an explicit OrderSaga state machine prevents losing track when Payment fails right after Inventory reservation.",
        followUps: ["Why can compensating transactions themselves fail, requiring idempotent backward recovery retries?", "Why is traditional XA Two-Phase Commit (2PC) avoided across cloud HTTP/Kafka microservices?"],
      },
      {
        difficulty: "Hard",
        question: "Explain the Strangler Fig pattern cleanly when decomposing a legacy monolith safely without risky big-bang rewrites.",
        answer: "Put an API Gateway / reverse proxy in front of the monolith, implement ONE cohesive vertical slice as a new standalone microservice (running shadow/dual-verify comparisons quietly if needed), route only that URL prefix via edge routing cleanly to the new service, and repeat incrementally until legacy routes shrink cleanly to zero.",
        explanation: "Replicating or CDC-syncing shared data initially before cutting writes avoids blocking feature delivery cleanly for 12+ months.",
        practicalExample: "Strangling `/api/v1/notifications` and `/api/v1/search` out of a 10-year Rails monolith first while keeping core billing stable.",
        followUps: ["How does an Anti-Corruption Layer (ACL) stop legacy ugly models from polluting a brand-new clean service domain?", "Compare BFF (Backend for Frontend) gateways against a single overloaded shared API gateway."],
      },
      {
        difficulty: "Hard",
        question: "How does OpenTelemetry trace context propagation (`traceparent`) trace a single user request across HTTP, Kafka queues, and Postgres cleanly?",
        answer: "The ingress gateway mints a unique `trace-id` and injects W3C `traceparent` headers (`00-<trace-id>-<span-id>-01`) into outbound HTTP/gRPC calls AND Kafka message headers. Each downstream worker extracts `traceparent` cleanly to emit child spans under the same global trace—stitching async queue hops cleanly into one flamegraph timeline.",
        explanation: "Watch sampling pitfalls cleanly: Head-based sampling (`5%` at ingress) drops slow outliers unless paired with Tail-based Collector sampling keeping 100% of error & slow-p99 traces!",
        practicalExample: "Pinpointing a 1.8s checkout latency jump immediately inside Jaeger/Tempo down to one unindexed Kafka consumer SQL lock.",
        followUps: ["Explain RED (Rate, Errors, Duration) vs USE (Utilization, Saturation, Errors) metrics cleanly.", "Why must structured JSON logs inject `trace_id`?"],
      },
      {
        difficulty: "Expert",
        question: "How do Load Shedding and Adaptive Concurrency Limits protect a microservice cleanly when sudden 10x traffic exceeds downstream capacity?",
        answer: "Unbounded request queues cause every caller to stall past SLA timeouts cleanly (Little's Law queuing collapse—wasting CPU completing requests the user already cancelled!). Enforce strict hard concurrency limits/bounded queues at ingress, check incoming `x-request-deadline` propagated budgets (drop work already past client timeout!), and shed low-priority non-critical traffic early via `503 Retry-After` so core paid checkouts stay sub-50ms.",
        explanation: "Rejecting excess 30% traffic immediately in <1ms preserves 100% healthy p99 latency on the 70% served traffic rather than crashing 100% of requests.",
        practicalExample: "Prioritizing `/checkout` and `/auth` traffic buckets cleanly ahead of background `/analytics` or recommendation panels under flash-sale load.",
        followUps: ["How does deadline propagation across 4 hops prevent 'zombie work' continuing on expired HTTP calls?", "Compare gRPC HTTP/2 protobuf contracts vs JSON REST for internal service-to-service communication."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Sagas, Transactional Outbox, and Circuit Breakers?", answer: "Yes, plus a focused module page at /ai-interview/backend/microservices/distributed-transactions-resilience." },
      { question: "Are System Design and Kubernetes tracks also linked?", answer: "Yes, combine Microservices with /ai-interview/system-design and /ai-interview/specializations/kubernetes." },
      { question: "Is Question 1 free before signing up?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type architectural explanations silently?", answer: "Yes, use Text-Only Mode cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed trade-offs and model explanations." },
    ],
  },
};
