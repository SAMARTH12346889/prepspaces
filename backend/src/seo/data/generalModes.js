/**
 * Bespoke SEO, AEO & GEO content for all 11 General & Role-Based AI Interview pages.
 */

export const GENERAL_MODES_SEO = {
  "/ai-interview/hr": {
    directAnswer:
      "HR interviews evaluate cultural alignment, career clarity, integrity, compensation expectations, and genuine motivation for the role and company. Strong candidates replace generic adjectives ('I am a hard worker') with concise 60-second pitches linking past deliverables directly to the company's current product and team goals.",
    definition:
      "This HR Interview track spans 8 structured modules covering self-introduction pitches ('Tell me about yourself'), academic/career transitions, strengths & real weaknesses, role motivation, salary negotiation framing, and notice/relocation logistics.",
    whyImportant:
      "Qualified engineers regularly miss offers after strong coding rounds because unprepared HR answers sound evasive around job switches, vague about compensation, or negative toward previous managers.",
    targetAudience:
      "Freshers, Experienced Engineers switching roles, Internship Applicants, and Career Switchers facing recruiter & HR screens.",
    keyTakeaways: [
      "Structure 'Tell me about yourself' cleanly using **Present -> Past -> Future** (current skills/focus -> 1–2 quantifiable highlights -> why THIS team next) under 60–90 seconds!",
      "Frame your Weakness honestly around a real minor growth skill already backed by concrete steps and improved habits—never disguised arrogance ('I work too hard!').",
      "Defer narrow exact salary anchors gracefully early when possible, sharing a researched range grounded in total compensation & scope rather than quoting under-market desperation.",
    ],
    practiceTip: "Speak aloud using Voice Mode on PrepSpaces—HR recruiters judge tone warmth, confidence, pacing, and low filler words immediately.",
    prepLevels: [
      { level: "Beginner", focus: "Craft a crisp 60-second Present-Past-Future introduction without reciting your entire 10th-grade biography." },
      { level: "Fresher / Student", focus: "Connect academic projects, hackathons, or internships honestly into work readiness without apologizing for lacking full-time titles." },
      { level: "Intermediate", focus: "Explain career switches, skill upgrades, and team collaboration cleanly with zero complaining about prior employers." },
      { level: "Experienced", focus: "Navigate compensation bands, equity/variable trade-offs, notice-period negotiations, and domain-shift alignment confidently." },
      { level: "Advanced", focus: "Frame senior impact motivations, scope-growth expectations, cultural bar-raising questions, and executive recruiter alignment." },
    ],
    moduleSubtopics: {
      "self-introduction": ["Present-Past-Future 60s pitch", "Eliminating rambling timelines", "Closing into the target role"],
      "strengths-and-weaknesses": ["Evidence-backed strengths", "Real non-fatal weaknesses + mitigation", "Self-awareness signals"],
      "salary-expectations": ["Market range anchoring", "Total comp (base + bonus + equity)", "Deflecting premature early numbers"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "How should you answer 'Tell me about yourself' cleanly in under 75 seconds during an HR or hiring-manager intro?",
        answer: "Use the **Present -> Past -> Future** formula cleanly: spend 20 seconds on your current role/academic focus and core technical stack, 30 seconds highlighting 1–2 measurable past achievements (metric improved or system shipped), and 20 seconds connecting specifically why THIS team's mission/product is your natural next step.",
        explanation: "Avoid reading your resume line-by-line chronologically from high school onward—recruiters already scanned your PDF and want crisp relevance.",
        practicalExample: "Starting with 'Currently I build Go/Postgres payment APIs handling 40k daily webhooks; previously I cut checkout latency 30%...' hooks attention immediately.",
        codeExample: {
          language: "framework",
          title: "75-Second Self-Introduction Blueprint",
          code: `PRESENT (20s): Role/degree focus + core 2–3 domain strengths
PAST    (30s): 1–2 concrete projects or measurable wins
FUTURE  (20s): Specific reason THIS role & company fit next`,
        },
        followUps: ["How would you tailor that 75-second intro differently for a recruiter vs a Principal Engineer?", "What common mistake turns self-introductions into 4-minute monologues?"],
      },
      {
        difficulty: "Medium",
        question: "What makes a 'What is your greatest weakness?' answer believable and constructive instead of sounding rehearsed or risky?",
        answer: "Pick a genuine, non-disqualifying skill gap (e.g., over-scoping technical refactoring early or hesitating before delegating tasks cleanly), show a brief real mistake illustrating it, and spend 70% of your answer detailing the concrete workflow fix you already follow today (such as time-boxing PR cleanup cleanly).",
        explanation: "Clichés like 'I am a perfectionist' destroy credibility immediately; equally, admitting core role-disqualifiers ('I miss deadlines constantly') raises red flags.",
        practicalExample: "Explaining how you used to spend too long polishing edge scripts before seeking early feedback—and fixed it via 15-minute midpoint design checks—builds trust cleanly.",
        followUps: ["How do you turn 'No prior professional experience in Go' into a credible positive signal?", "What if an interviewer probes deeper for a second example?"],
      },
      {
        difficulty: "Medium",
        question: "Why should candidates NEVER complain or blame previous managers/teammates when answering 'Why are you leaving your current job?'",
        answer: "Criticizing past employers signals low emotional intelligence and makes interviewers wonder if you will speak identically about THEIR company six months later. Frame departures forward around positive pull goals cleanly: seeking larger architectural scale, stronger mentorship, product engineering ownership, or aligned domain growth.",
        explanation: "Even after layoffs or difficult restructures, keep explanations factual, brief (1 sentence), and immediately pivot forward to what energizes you next.",
        practicalExample: "Say 'My current team maintains legacy systems stably, and I'm looking to build greenfield distributed services at your scale' rather than venting about leadership.",
        followUps: ["How should you explain a 6-month resume gap honestly?", "How do you explain short 8-month job tenure cleanly without sounding flighty?"],
      },
      {
        difficulty: "Hard",
        question: "How do you handle 'What are your current and expected salary expectations?' in an initial Week-1 HR screen?",
        answer: "First focus gracefully on learning full scope and band alignment ('I'd love to understand the level and team expectations first; I'm sure if we're a mutual fit we can land comfortably inside your range for this band'). If pressed to share a figure, cite a researched **market total-compensation range** cleanly based on level and location rather than anchoring solely on your prior underpaid base.",
        explanation: "Always anchor on Total Compensation (Base + Performance Bonus + Equity/ESOPs + Benefits) rather than dropping numbers hastily before passing technical interviews!",
        practicalExample: "Asking politely 'Could you share the compensation band budgeted for this L4/SDE-2 level?' flips discovery cleanly toward transparency.",
        followUps: ["What factors beyond base salary warrant negotiation cleanly once a written offer lands?", "How do you ask about ESOP strike prices, vesting cliffs, and liquidity fairly?"],
      },
      {
        difficulty: "Hard",
        question: "How do you deliver a genuinely specific 'Why this company and why should we hire you?' answer rather than swapping any company's name into one script?",
        answer: "Connect TWO researched specifics about the company (a public engineering blog architecture problem, recent product launch, or customer domain constraint) directly onto TWO verifiable strengths from your past delivery ('I solved similar webhook idempotency issues handling payment retries at scale—so I can ramp quickly on your merchant gateway roadmap').",
        explanation: "Generic praise ('because you are a fast-growing market leader with great culture') fails instantly.",
        practicalExample: "Referencing a real tech blog article on Razorpay reconciliation or Swiggy dispatch immediately separates serious applicants cleanly.",
        followUps: ["What smart questions should YOU ask HR vs a Hiring Manager in the closing 5 minutes?", "Why does saying 'No questions, everything was clear!' leave a weak impression?"],
      },
      {
        difficulty: "Expert",
        question: "How would you handle an unexpected ethical conflict or urgent competing commitment ethically during late-stage offer timelines?",
        answer: "Communicate proactively, transparently, and respectfully early cleanly without playing aggressive bluff games—inform active pipelines honestly when another offer deadline approaches (`'I'm very excited about your team; I hold an offer expiring Thursday—could we fit the final loop cleanly by Tuesday?'`), and honor signed commitments cleanly rather than ghosting or reneging casually.",
        explanation: "Recruiting circles are small; calm transparent timelines accelerate fast hiring decisions without burning bridges.",
        practicalExample: "Notifying recruiters 5 days before an exploding deadline cleanly lets hiring panels expedite final debriefs smoothly.",
        followUps: ["How should a fresher compare two competing offers across learning slope, mentorship, and brand vs raw starting CTC?", "What red flags can respectful candidate questions uncover before accepting?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces score voice clarity and filler words for HR rounds?", answer: "Yes! Voice Mode captures pacing, confidence, structured clarity, and communication phrasing with 0–100 (0–4) rubric feedback." },
      { question: "Are HR questions helpful for campus freshers and experienced hires?", answer: "Yes, select Entry for fresher HR screens or Mid/Senior for compensation and job-switch rounds." },
      { question: "Should I pair HR with Behavioral and Communication tracks?", answer: "Yes, explore /ai-interview/behavioral, /ai-interview/communication, and /guides/hr-and-behavioral-interview-questions." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, try Question 1 immediately in browser Voice or Text mode." },
      { question: "Does PrepSpaces store my audio recordings?", answer: "No, audio is processed transiently in-session for transcription and scoring and is not permanently archived." },
    ],
  },

  "/ai-interview/behavioral": {
    directAnswer:
      "Behavioral interviews evaluate how you actually handled real engineering conflict, failure, ambiguity, ownership, and cross-team trade-offs using past evidence rather than hypothetical ideals. Strong answers follow the **STAR** framework tightly weighted toward **YOUR concrete Actions (~55%)** and measurable **Results (~20%)**.",
    definition:
      "This Behavioral track spans 8 structured modules covering STAR story craftsmanship, teamwork, technical conflict resolution, handling production outages/failures, tight-deadline ambiguity, adaptability, and cross-functional communication.",
    whyImportant:
      "Engineers frequently confuse behavioral rounds by rambling for 3 minutes on 'Situation' background context, using 'we' without explaining what *they personally* did, or picking trivial 'fake failure' stories.",
    targetAudience:
      "All Software, Data, Cloud & Product Candidates—especially FAANG, Atlassian, Amazon LP, and Senior Engineering loops.",
    keyTakeaways: [
      "Rebalance your STAR timing strictly: ~15% Situation, ~10% Task, **~55% Your Concrete Actions**, and **~20% Quantified Result + Reflection**!",
      "Always say **'I'** for your own investigations, trade-offs, PRs, and tough conversations rather than hiding behind vague `'we'` team summaries.",
      "Prepare a **5-Story Matrix** (Peak Technical Win, Mistake/Outage & Learning, Disagreement with Manager/Peer, Tight Deadline Ambiguity, Unblock/Mentoring) adaptable cleanly across 25+ questions.",
    ],
    practiceTip: "Pair Behavioral overview rounds cleanly with our dedicated STAR Method Story Workshop (/ai-interview/behavioral/star-method).",
    prepLevels: [
      { level: "Beginner", focus: "Learn the 4 STAR sections (Situation, Task, Action, Result) and build stories strictly from real labs, projects, or hackathons." },
      { level: "Fresher / Student", focus: "Eliminate vague 'we did everything' wording cleanly; highlight debugging steps, teamwork splits, and measurable project gains." },
      { level: "Intermediate", focus: "Master telling failure/outage stories honestly without blaming teammates, focusing cleanly on systemic guardrails added afterward." },
      { level: "Experienced", focus: "Demonstrate disagreement-and-commit maturity, pushing back on unrealistic scopes using data, and cross-team alignment." },
      { level: "Advanced", focus: "Tell Staff-level organizational influence stories—resolving ambiguous architecture splits, org trade-offs, and durable cultural changes." },
    ],
    moduleSubtopics: {
      "star-method": ["Time split: 15% S / 10% T / 55% A / 20% R", "Replacing vague 'we' with crisp 'I'", "Closing with concrete learning takeaways"],
      "conflict-resolution": ["Disagreeing with data not ego", "Empathizing with peer constraints", "Disagree & Commit post-decision"],
      "handling-failure": ["Real personal mistake (not humblebrag!)", "Ownership + blast containment", "Systemic prevention guardrails"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why do interviewers specifically probe 'Tell me about a time you disagreed with a teammate or manager'—and what ruins most answers?",
        answer: "Interviewers watch whether you argue ego-driven battles, surrender passively without voicing risks, OR frame differing viewpoints respectfully using data/user impact! Two extremes fail immediately: either claiming 'We never disagree' (unbelievable!) OR painting the peer as an incompetent villain while bragging how you proved them stupid.",
        explanation: "Show empathy for *why* your peer held their constraint (deadline pressure vs long-term tech debt), describe testing a small compromise/benchmark cleanly, and show how you supported the chosen decision fully.",
        practicalExample: "Comparing Postgres JSONB vs normalized tables via a 2-hour benchmark cleanly turned a 3-day debate into shared consensus.",
        codeExample: {
          language: "framework",
          title: "STAR Behavioral Time Budget (~2 Minutes Total)",
          code: `S - Situation (15% ~15-20s): Context, scale, constraint
T - Task      (10% ~15s):    Your exact responsibility
A - Action    (55% ~60-75s): 'I evaluated X vs Y, wrote Z, coordinated W'
R - Result    (20% ~20-25s): Quantified impact + 1 systemic lesson learned`,
        },
        followUps: ["What happens in 'Disagree and Commit' if leadership still picks Option B over your Option A?", "Why shouldn't behavioral conflict stories rely strictly on trivial formatting/tabs-vs-spaces squabbles?"],
      },
      {
        difficulty: "Medium",
        question: "What separates a strong 'Tell me about a mistake or production outage you caused' story from a career-limiting red flag?",
        answer: "Strong stories pick a **real substantial mistake** (e.g., forgetting a missing migration lock check or missing a negative cache test), take immediate zero-excuse ownership, detail calm blast-radius containment (instant rollback/hotfix), quantify real impact cleanly, and prove systemic process safeguards added afterward (automated CI linter/playbook)—NOT 'Wait, I can't think of any mistakes' or blaming QA!",
        explanation: "Choosing a minor 'I worked too late' fake mistake fails integrity checks immediately on FAANG / Amazon LP bars.",
        practicalExample: "Owning an unindexed deletion query that stalled checkout for 6 minutes—and immediately shipping automated `strong_migrations` CI lint gates afterward—scores top marks.",
        followUps: ["Why does adding 'I'll be more careful next time' sound weak compared to engineering automated systemic guardrails?", "How would you deliver bad news transparently to leadership mid-outage?"],
      },
      {
        difficulty: "Medium",
        question: "How can a fresher or student answer behavioral conflict & ownership questions convincingly without enterprise work experience?",
        answer: "Draw cleanly from capstone engineering projects, open-source pull requests, competitive team hackathons, or internship bugs! Interviewers care completely about **how you think and collaborate**—handling a teammate vanishing 48 hours before capstone demo, cutting buggy feature scope gracefully to deliver stable tests on time, or debugging nasty group merge conflicts.",
        explanation: "Treat college capstone work cleanly with production seriousness rather than dismissing it apologetically.",
        practicalExample: "Explaining how you redesigned a capstone REST schema midway when teammate schedules slipped cleanly proves ownership and prioritization.",
        followUps: ["How do you turn one hackathon project story cleanly across 3 different behavioral prompts?", "What makes quantified college/OSS results stand out (e.g., users tested, query speedup, test coverage)?"],
      },
      {
        difficulty: "Hard",
        question: "Tell me about a time you delivered high-stakes results under massive ambiguity when requirements were incomplete or shifting weekly.",
        answer: "Highlight proactive clarification rather than waiting passively blocked: break down knowns vs high-risk unknowns cleanly, identify the top 2–3 product stakeholders to run crisp 20-minute prototype alignment checks, implement reversible minimal slices (Feature Flags / clean interfaces) locking non-ambiguous infra first while isolating changing business rules behind clean adapters.",
        explanation: "Waiting 3 weeks politely for someone else to finish a 20-page PRD doc fails 'Ownership & Bias for Action' signals cleanly.",
        practicalExample: "Shipping an initial schema + mock feature-flagged checkout flow in Week 1 let PMs click and converge ambiguous refund rules cleanly 3 weeks early.",
        followUps: ["Contrast **Reversible Two-Way Door** decisions (ship fast!) against **Irreversible One-Way Door** decisions (measure twice!).", "When has 'fast shipping' created painful tech debt you later cleaned up?"],
      },
      {
        difficulty: "Hard",
        question: "Explain how to answer 'Tell me about a time you went above and beyond your immediate job scope' without sounding like a martyr who burns out.",
        answer: "Frame impact cleanly around **spotting a chronic shared bottleneck** harming multiple teams—automated developer onboarding, flaky CI triage, or repeated customer support alerts—quantifying wasted engineering hours, fixing the root cause cleanly *alongside* normal deliverables (often by carving 10% automation time or leading a quick cross-team fix), and measuring measurable hours saved across peers afterward.",
        explanation: "Leverage multiplying peer output beats 'I stayed awake 36 hours manually clicking dashboards'!",
        practicalExample: "Writing one automated Docker seed + test script that shaved new-hire local setup from 2 days to 10 minutes across 18 hires.",
        followUps: ["How do you verify a side automation effort didn't slip your primary committed sprint goals?", "How do you earn buy-in from peers who resist new workflow tooling?"],
      },
      {
        difficulty: "Expert",
        question: "Describe answering a tough follow-up probe: 'Looking back cleanly with hindsight, what would you do DIFFERENTLY if facing that situation again?'",
        answer: "Never reply defensively ('Nothing, I handled it perfectly cleanly!'). Offer one genuine architectural or communication refinement grounded directly in that outcome: e.g., involving Security/DBRE at RFC draft day 1 instead of PR review week 3, instrumenting p99 error budgets before beta launch, or negotiating explicit SLA rollback limits with external partners upfront.",
        explanation: "Every seasoned Staff+ engineer spots clear 20/20 hindsight improvements—calm reflection demonstrates zero-ego continuous growth!",
        practicalExample: "Acknowledging cleanly how scheduling a 15-minute early architecture sanity check with the Infra team would have saved a week of Terraform rework later.",
        followUps: ["How do you prevent behavioral answers from drifting past 3 minutes cleanly under follow-up interruptions?", "Prepare a story on scaling mentoring across junior teammates effectively."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces grade STAR clarity and completeness automatically?", answer: "Yes, every response scores 0–4 (0–100) across Relevance, Depth, Clarity, Accuracy, and Communication—checking specifically for Actions and quantified Results." },
      { question: "Are STAR Method and Amazon LP subtopic workshops included?", answer: "Yes, explore /ai-interview/behavioral/star-method and /ai-interview/companies/amazon/leadership-principles-behavioral." },
      { question: "Can I practice speaking STAR stories in Voice Mode?", answer: "Yes! Speaking stories aloud reveals rambling intros immediately, with optional zero-permission Text-Only Mode too." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 immediately without an account." },
      { question: "Where can I read written behavioral guides first?", answer: "Visit /guides/hr-and-behavioral-interview-questions free anytime." },
    ],
  },

  "/ai-interview/managerial": {
    directAnswer:
      "Engineering & Project Managerial interviews test delivery predictability, team execution, conflict mediation, hiring & performance feedback, resource prioritization, and stakeholder negotiation. Candidates succeed by explaining concrete management systems (retrospectives, blameless postmortems, clear RACI ownership, scope/timeline trade-offs) rather than abstract leadership slogans.",
    definition:
      "This Managerial track covers 7 modules spanning team delivery management, sprint risk & resource allocation, cross-team dependency management, hard performance conversations, stakeholder expectation alignment, incident command, and engineering accountability.",
    whyImportant:
      "Senior engineers moving into EM/Tech Lead roles often fail because they still try jumping into hero-coding every bug themselves instead of multiplying team throughput and protecting psychological safety.",
    targetAudience:
      "Engineering Managers (EMs), Tech Leads, Scrum/Delivery Leads, and Senior Engineers stepping into people/project ownership.",
    keyTakeaways: [
      "Protect the classic Iron Triangle (Scope vs Time vs Resources/Quality) explicitly—never silently sacrifice automated tests or pile brutal overtime just to appease unrealistic dates without executive trade-off alignment!",
      "Deliver direct constructive feedback promptly (SBI: **Situation -> Behavior -> Impact**) privately in 1:1s while coaching clear improvement milestones rather than bottling surprises until annual reviews.",
      "Run **Blameless Postmortems** focusing on missing guardrails (`CI checks`, `runbooks`, `canary gates`) rather than shaming individuals cleanly after P1 incidents.",
    ],
    practiceTip: "Clearly show HOW you balance strategic delegation & mentorship vs knowing when to roll up sleeves cleanly during true P1 emergencies.",
    prepLevels: [
      { level: "Beginner", focus: "Understand Agile/Scrum vs Kanban flow, clear ticket estimation & breaking down risks, and transparent status reporting." },
      { level: "Fresher / Student", focus: "Explain delegating capstone project work fairly, resolving unresponsive group peers constructively, and demo planning." },
      { level: "Intermediate", focus: "Lead sprint trade-offs cleanly (cutting nice-to-have scope early to preserve quality), code-review culture, and cross-team dependency syncs." },
      { level: "Experienced", focus: "Conduct direct performance feedback (SBI/coaching plans), run blameless incident reviews, protect tech-debt 15–20% engineering budgets, and hiring rubrics." },
      { level: "Advanced", focus: "Align multi-quarter product/platform roadmaps with VP stakeholders, handle reorganizations empathetically, retain high-performers, and design team topologies." },
    ],
    moduleSubtopics: {
      "team-management": ["Psychological safety & 1:1 coaching cadence", "SBI structured feedback & PIP fairness", "Multiplying team autonomy vs micromanagement"],
      "stakeholder-management": ["Scope vs Timeline executive negotiation", "Communicating delays proactively BEFORE deadline week", "Tech-debt vs feature ROI pitching"],
      "delivery-and-accountability": ["DORA flow bottlenecks & WIP limits", "Blameless postmortem action tracking", "Managing cross-team API contracts"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "A critical feature deadline slips halfway through the sprint due to unexpected legacy API complexity. How do you manage stakeholders and the team?",
        answer: "Communicate transparently **the moment risk surfaces** (never silently hope for miracles on Thursday night!), present clear trade-off options cleanly to PM/leadership (**Option A**: ship clean MVP core flows on date + fast follow-up PR; **Option B**: move non-critical admin exports cleanly to next sprint; **Option C**: extend deadline 5 days cleanly keeping automated tests intact), and avoid burning team trust with rushed untested hack workarounds.",
        explanation: "Simply dumping extra engineers late onto an already late software project commonly slows delivery further (Brooks' Law!).",
        practicalExample: "De-scoping CSV bulk export to Phase 2 early kept core customer launch right on schedule with zero post-launch hotfix fires.",
        followUps: ["Why does cutting QA/automated testing under pressure almost always delay the REAL stable launch date even further?", "Explain Brooks' Law in practical team scaling."],
      },
      {
        difficulty: "Medium",
        question: "How do you run an effective, non-defensive 1:1 coaching conversation with a capable engineer whose PR reviews or communication recently slipped?",
        answer: "Hold it promptly privately in regular 1:1s cleanly using **SBI + Curiosity**: cite specific observable facts (`Situation/Behavior`: last 3 sprint reviews stalled over missing context & sharp tone) and team impact (`Impact`), ask genuinely first with curiosity what blockers/stressors are occurring (burnout? unclear specs? external context?), co-create concrete small measurable expectations over the next 2–4 weeks, and document clear follow-ups transparently.",
        explanation: "Waiting 6 months cleanly to blindside an engineer during annual calibration destroys trust AND wastes months of recoverable alignment.",
        practicalExample: "Discovering an engineer was silently drowning under undocumented on-call interruptions let you rebalance pager rotations while coaching clean PR checklists.",
        codeExample: {
          language: "framework",
          title: "SBI + Co-Created Action Plan Coaching Framework",
          code: `1. Situation  -> Specific meeting / PR / sprint context
2. Behavior   -> Observable facts (never vague personality labels)
3. Impact     -> Effect on team reliability, peers, or users
4. Listen     -> Ask open diagnostic questions before jumping to fix
5. Commitment -> Clear 2-week measurable checkpoint & support`,
        },
        followUps: ["How do you distinguish an individual skill/effort gap cleanly from a broken team process/clarity gap?", "When does coaching formally transition into clear structured performance documentation?"],
      },
      {
        difficulty: "Medium",
        question: "Two talented senior engineers inside your team are deadlocked over competing architectures (REST vs GraphQL, or Kafka vs Postgres Queue) blocking sprint kickoff for 4 days. How do you intervene cleanly?",
        answer: "Avoid taking sides by gut feel OR delaying indefinitely! Gather both in a concise 45-minute RFC review anchored strictly around shared evaluation criteria (6-month ops maintenance cost, existing team fluency, p99 SLA, reversibility!), run a time-boxed **1-day spike/prototype** testing real riskiest assumptions if needed, designate one clear Decision Driver (RAPID/DACI), commit crisply, and verify BOTH back the final path professionally.",
        explanation: "Letting healthy technical debate turn into chronic blocked sprint morale signals missing facilitation.",
        practicalExample: "Asking both leads to score options explicitly against 'Ops burden for an 8-person team without dedicated SRE' resolved a deadlock toward Postgres queues in 30 minutes cleanly!",
        followUps: ["How do you stop quieter strong engineers from getting talked over by loud vocal peers in architecture meetings?", "Contrast Consensus-seeking with Clear Decision Ownership."],
      },
      {
        difficulty: "Hard",
        question: "Product leadership constantly rejects engineering requests for 'Tech Debt Refactoring Sprints.' How do you pitch reliability and cleanup work so stakeholders fund it gladly?",
        answer: "Stop pitching abstract 'clean code refactoring' sprints! Translate technical pain cleanly into **Business Risk & Delivery Velocity Impact**: show concrete metrics ('flaky billing tests added 4 hours delay per release; 3 recent outages traced cleanly to module X costing $Y support load'), propose continuous incremental **15–20% engineering capacity allocation** paired alongside feature roadmaps rather than scary multi-month feature-freeze rewrites!",
        explanation: "Framing cleanup as faster safe feature delivery + reduced outage churn aligns PM, Finance, and Engineering incentives cleanly.",
        practicalExample: "Proposing '2 days per sprint splitting the checkout monolith cleanly alongside every payment feature' gained immediate PM buy-in without halting roadmaps.",
        followUps: ["Why do massive 'Big Bang 6-Month Rewrite' promises almost always blow budgets and introduce brand-new bugs?", "Track one engineering productivity metric responsibly without per-line/commit Goodhart gaming!"],
      },
      {
        difficulty: "Hard",
        question: "After a major P1 outage triggered by an accidental junior engineer's production CLI mistake, how do you lead the Blameless Postmortem cleanly?",
        answer: "Keep safety explicit upfront: treat human mistakes cleanly as **symptoms of weak tooling guardrails**, NOT root causes! Walk timelines chronologically (Detection -> Mitigation -> Root Cause), praise fast escalation transparency explicitly so people never hide future bugs, ask 'How did production systems allow ONE engineer's CLI command to drop active tables without RBAC guardrails, peer reviews, or confirmations?', and assign concrete engineering owners & due dates to top action items!",
        explanation: "Punishing people after accidental mistakes doesn't prevent errors—it ONLY guarantees next time employees hide failures longer making outages far worse!",
        practicalExample: "Converting a bad staging-vs-prod terminal paste incident cleanly into strict prod read-only defaults + MFA confirmation prompts prevented recurrences team-wide.",
        followUps: ["How do you track postmortem action items cleanly so they don't rot undone in Jira backlogs?", "How do you calm angry enterprise customers externally without blaming junior devs?"],
      },
      {
        difficulty: "Expert",
        question: "How do you transition effectively from being the team's 'Top Hands-On Coder' to a high-leverage Engineering Manager without losing technical credibility OR hogging the best coding tasks?",
        answer: "Shift mindset cleanly from **personal PR count** to **team clarity, multiplier leverage, and system quality**: keep hands-on involvement intentionally strictly in **architecture RFC reviews, pairing/debugging tricky blockers, prototyping early risky spikes, or non-blocking internal scripts**—explicitly handing glamorous visible feature/system leads over to senior/mid engineers so they grow! Maintain technical sharpness via code reading, postmortem reviews, and honest curiosity without rewriting teammates' PRs late at night.",
        explanation: "Competing directly with direct reports for flagship technical projects starves growth AND pushes top talent to leave!",
        practicalExample: "Delegating lead design of a major migration cleanly to an ambitious SDE-2 while coaching their RFC behind the scenes produced an immediate promotion cleanly.",
        followUps: ["How do you prevent **Burnout** on high performers who voluntarily say 'yes' to every urgent emergency cleanly?", "Design a structured fair Technical Hiring Rubric evaluating signal cleanly beyond 'gut culture vibes'."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Managerial conflict, delivery trade-offs, and postmortems?", answer: "Yes, all 7 modules span sprint trade-offs, coaching/SBI feedback, stakeholder pitching, resource balancing, incident leadership, and accountability." },
      { question: "Should Tech Leads pair Managerial with Leadership and Behavioral tracks?", answer: "Yes, explore /ai-interview/leadership and /ai-interview/behavioral cleanly." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type managerial case answers silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed leadership signals and model answers." },
    ],
  },

  "/ai-interview/leadership": {
    directAnswer:
      "Technical Leadership & Staff+ interviews test org-scale influence without formal authority: setting pragmatic technical direction across multiple teams, driving alignment across conflicting VP/PM priorities, building high-trust engineering culture & RFC processes, steering high-stakes crisis command cleanly, and demonstrating multi-quarter business-aligned system strategy.",
    definition:
      "This Leadership track spans 6 modules covering Staff/Principal vision, influencing without authority, executive strategic thinking, engineering mentorship/sponsorship, crisis command, and measurable organizational impact.",
    whyImportant:
      "At Staff, Principal, and Director tiers, solving isolated algorithms stops differentiating candidates—panels evaluate whether your decisions unblocked 5 teams cleanly and scaled standards years forward.",
    targetAudience:
      "Staff Engineers, Principal Architects, Engineering Directors, Team Leads, and Senior Engineers targeting L6+/Staff loops.",
    keyTakeaways: [
      "Distinguish **Management authority** from **Staff Leadership** cleanly: influencing across peer teams via clear written RFCs, shared pain alignment, working reference prototypes, and zero-ego listening!",
      "Always pair bold technical standards with **Pragmatic Adoption Ramps** (golden paths & self-service templates making the safe standard the *easiest* path cleanly rather than policing teams angrily!).",
      "Frame mentoring cleanly at Staff scale—not just fixing 1 bug for 1 dev, but establishing scalable design review norms, onboarding playbooks, and sponsoring underrepresented talent into high-impact projects.",
    ],
    practiceTip: "Anchor every leadership answer cleanly around **Business Outcome + Multi-Team Scope + Organizational Leverage** rather than isolated solo heroics.",
    prepLevels: [
      { level: "Beginner", focus: "Understand taking ownership beyond personal tickets, speaking up politely on shared quality gaps, and leading small team initiatives." },
      { level: "Fresher / Student", focus: "Lead capstone clubs/hackathons cleanly, mentor peers openly, and coordinate project integration without micromanaging." },
      { level: "Intermediate", focus: "Author persuasive technical design RFCs, resolve multi-person architecture blocks, and model blameless ownership cleanly." },
      { level: "Experienced", focus: "Influence peer teams cleanly without direct reporting lines, steer multi-service migrations gradually (Golden Paths), and navigate crisis bridges." },
      { level: "Advanced", focus: "Set multi-year platform architecture strategy aligned cleanly with revenue/cost KPIs, sponsor future senior leaders, and resolve executive org friction." },
    ],
    moduleSubtopics: {
      "strategic-thinking": ["Multi-quarter technical vision vs hype", "Golden Paths over brittle mandates", "Aligning platform work to business ROI"],
      "crisis-management": ["ICS Incident Commander delegation", "Executive comms cadence under stress", "Post-crisis systemic resilience investments"],
      "organizational-impact": ["Influencing cleanly without authority", "Mentoring vs Sponsoring talent", "RFC culture & scaling architectural taste"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare **Management Authority** (EM) with **Technical Leadership** (Staff Engineer) when trying to standardize observability across 4 independent product squads.",
        answer: "An EM uses direct organizational reporting/prioritization levers cleanly inside their team, whereas a Staff Engineer leads **without reporting authority**: listening directly to each squad's current pain points (slow incident triage!), building ONE drop-in reference OpenTelemetry starter template solving THEIR actual debug problems immediately ('Make the right thing the easy Golden Path!'), pairing directly on Team #1's migration to prove real ROI cleanly, and co-authoring lightweight RFC alignment with peer EMs rather than issuing ivory-tower mandates.",
        explanation: "Ivory-tower PDF policy memos ignored by busy teams are the fastest way to fail Staff-level influence checks.",
        practicalExample: "Providing a pre-instrumented service template that cut production debug time by 70% got all 4 teams adopting voluntarily within one quarter cleanly!",
        followUps: ["What should you do cleanly when Squad #3 still pushes back citing urgent Q4 feature pressure?", "Contrast **Mentoring** (giving private advice) vs **Sponsoring** (putting your reputation behind assigning stretch projects)."],
      },
      {
        difficulty: "Medium",
        question: "Walk through leading Incident Command cleanly during a multi-team revenue-down P1 outage when 15 anxious engineers and 2 executives jump onto one chaotic Zoom bridge.",
        answer: "Step immediately into structured **Incident Command System (ICS)** roles cleanly: 1) Assign ONE **Incident Commander** (coordinates strategy, does NOT touch terminals personally!) + ONE **Comms Lead** updating status pages/execs every 15 minutes cleanly + focused **Tech Leads** debugging specific domain hypotheses quietly in threads; 2) Prioritize **Mitigation FIRST** (rollback/traffic shift/feature flag off ahead of deep forensics!); 3) Silence side chatter cleanly while capping active debuggers; 4) Schedule blameless RCA strictly *after* system recovery.",
        explanation: "Preventing 10 cooks simultaneously editing production YAML/feature flags stops outages from compounding catastrophically!",
        practicalExample: "Splitting executive stakeholder Slack updates away from live engineering triage kept responders calm and halved time-to-mitigation cleanly.",
        followUps: ["How do you know when to call off chasing a clever hotfix and simply execute a known-clean 5-minute full rollback?", "What makes an effective executive outage update template (`Impact / Current Mitigation / Next Update ETA`)?"],
      },
      {
        difficulty: "Medium",
        question: "When an enthusiastic team wants to adopt a trendy brand-new technology (Rust rewrite or bleeding-edge DB), how do you guide engineering judgment objectively?",
        answer: "Apply **Innovation Tokens** cleanly cleanly without crushing morale: audit concrete problems existing tools actually fail to fix today, compare 3-year total cost of ownership (hiring pool, team on-call familiarity, debugging maturity, ecosystem libraries, migration blast radius!), check if spending scarce 'innovation budget' steals focus from core product differentiation, and propose a bounded low-risk **2-week Spike** or reject cleanly with transparent criteria written inside an open ADR/RFC.",
        explanation: "Celebrating curiosity while steering complexity conservatively toward where your company genuinely differentiates earns massive trust cleanly!",
        practicalExample: "Channeling Rust adoption strictly onto one genuinely CPU-bound telemetry parser while keeping standard CRUD teams productive on Go/Postgres saved months cleanly.",
        followUps: ["Explain McKinley's **'Choose Boring Technology' / Innovation Tokens** framework clearly cleanly.", "How do you document final architectural trade-offs cleanly via ADRs (Architecture Decision Records) for engineers joining 2 years later?"],
      },
      {
        difficulty: "Hard",
        question: "How do you diagnose and reverse declining engineering velocity across a 40-person org without blaming developers for 'working slowly'?",
        answer: "Examine full **Systemic Bottlenecks (DORA + Developer Friction)**: run structured anonymous dev-productivity listening sessions + inspect actual metrics cleanly (PR review wait latency > 24h? 45-minute flaky CI loops? Unclear shifting PM requirements forcing mid-sprint rework? Fragile shared staging blocks? Too much undocumented legacy monolith cognitive load?). Tackle top systemic friction ruthlessly first rather than cracking down artificially on hours logged!",
        explanation: "In 9 out of 10 orgs, sluggish shipping reflects waiting queues, brittle environments, and unclear boundaries—NOT lazy engineers!",
        practicalExample: "Cutting slow staging lockups + flaky CI + establishing 4-hour PR review SLAs doubled deploy frequency cleanly within 6 weeks.",
        followUps: ["Why can grading engineering teams crudely by lines-of-code or raw PR count actively ruin code quality and teamwork cleanly (Goodhart's Law)?", "Compare **SPACE framework** multi-dimensional metrics cleanly."],
      },
      {
        difficulty: "Hard",
        question: "Share how a leader navigates saying **NO** gracefully to a powerful VP's pet technical request without damaging long-term executive trust.",
        answer: "Align upfront on the VP's genuine **underlying business objective** ('You want faster enterprise client onboarding cleanly before Q3'), quantify objectively why the specific requested technical shortcut fails that exact goal or risks severe security/compliance fallout (`SOC2 / data corruption`), present concrete **YES, IF / Alternative Options** hitting their business goal cleanly (`Option B delivers onboarding in 2 weeks safely using existing tenant pipelines`), letting leadership own informed priority trade-offs cleanly without defensive confrontation!",
        explanation: "Principals align business intent + constraints cleanly so executives feel partnered with rather than lectured by engineering.",
        practicalExample: "Saying 'Here are 3 options to hit your Q3 sales target safely without bypassing customer tenant encryption...' turned tension cleanly into executive alignment.",
        followUps: ["What happens if an executive STILL insists knowingly on accepting bounded risk legally within policy?", "How do you manage upward communication cleanly across conflicting engineering vs sales goals?"],
      },
      {
        difficulty: "Expert",
        question: "How do you design an RFC & Architecture Review process that keeps high quality bars across growing teams WITHOUT turning into a slow bureaucratic committee bottleneck?",
        answer: "Keep RFCs strictly proportional to **Reversibility & Blast Radius**: minor local module choices ship freely via PR review; ONLY cross-team API contracts, persistent DB schemas, security models, or irreversible choices write lightweight **1–2 page RFCs** capped with explicit **5-day async comment SLA**! Focus reviews strictly on clear alternatives considered, failure recovery, data contracts, and operational ownership—empowering senior authors to merge cleanly once blockers resolve without waiting on weekly calendar rituals!",
        explanation: "Lightweight asynchronous RFCs + weekly optional 30-min deep-dive Architecture Office Hours preserve rapid startup velocity alongside cross-team sanity.",
        practicalExample: "Moving from slow bi-weekly Architecture Review Board approval gates to 2-page async RFCs with clear 'Two-Way Door' exemptions cut project kickoff wait times cleanly by 80%.",
        codeExample: {
          language: "framework",
          title: "Pragmatic 2-Page Engineering RFC Outline",
          code: `1. Context & Goal      -> What measurable constraint triggers change?
2. Non-Goals           -> Explicitly out-of-scope items
3. Proposed Design     -> Data contracts, failure paths, SLAs
4. Alternatives        -> Why Option B & Option C were rejected cleanly
5. Rollout & Rollback  -> Reversible migration, metrics, and alert gates`,
        },
        followUps: ["How do you keep senior engineers actively developing technical depth alongside leadership coordination?", "Compare designing for **Conway's Law** (aligning org teams cleanly to decoupled service boundaries)."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover Staff/Principal influence, RFCs, and Incident Command?", answer: "Yes, all 6 modules span leadership principles, strategic judgment, mentoring/sponsoring, crisis command, and multi-team influence." },
      { question: "Should candidates pair Leadership with System Design and Managerial tracks?", answer: "Yes, combine cleanly with /ai-interview/system-design and /ai-interview/managerial." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, try Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type strategic leadership answers silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed strategic signals and model answers." },
    ],
  },

  "/ai-interview/communication": {
    directAnswer:
      "Technical Communication interviews test whether you explain complex systems clearly across audiences—distilling dense engineering details into executive bottom-line summaries (**BLUF: Bottom Line Up Front**), moderating pacing without rapid filler words ('um', 'like'), summarizing requirements clearly before answering, and flexing depth smoothly between non-technical PMs and Staff engineers.",
    definition:
      "This Communication Skills track spans 6 structured modules covering verbal clarity, audience-adapted explanations, structured presentation (BLUF / PREP), active listening & clarification, stakeholder diplomacy, and live pressure composure.",
    whyImportant:
      "Brilliant engineers frequently lose senior offers cleanly solely because interviewers cannot follow scattered jumping explanations—communication clarity accounts directly for 20% of PrepSpaces' 5-criteria evaluation rubric!",
    targetAudience:
      "Non-native/ESL Engineers boosting spoken confidence, Freshers practicing clear speech, Client-Facing Consultants, and Senior Architects presenting to executives.",
    keyTakeaways: [
      "Always lead with **BLUF (Bottom Line Up Front)**: state your core conclusion/answer in sentence 1 *before* diving into supporting technical steps—preventing listeners from zoning out mid-story!",
      "Pause silently for 1.5–2 seconds cleanly while gathering thoughts instead of flooding sentences with `'um'`, `'like'`, or `'basically you know'`!",
      "Confirm subtle ambiguities politely *first* ('Do you want me to optimize primarily for latency or memory?') rather than rambling down the wrong path cleanly for 4 minutes!",
    ],
    practiceTip: "Use Voice Mode directly here—PrepSpaces actively measures crisp clarity, concise vocabulary, and low spoken filler-word density cleanly!",
    prepLevels: [
      { level: "Beginner", focus: "Slow down rapid nervous speech cleanly; practice pausing calmly cleanly between sentences instead of rushing fillers." },
      { level: "Fresher / Student", focus: "Learn 3-part answer framing (Conclusion -> 2 Reasons -> Quick Example) cleanly across technical and HR questions." },
      { level: "Intermediate", focus: "Master active listening—paraphrase multi-part interviewer prompts accurately before diving in, and transition cleanly between points." },
      { level: "Experienced", focus: "Translate dense architecture trade-offs cleanly into business/user risk terms for Product Managers without condescending jargon." },
      { level: "Advanced", focus: "Deliver sharp executive **BLUF** briefings, de-escalate heated stakeholder meetings diplomatically, and present live architecture pitches cleanly." },
    ],
    moduleSubtopics: {
      "verbal-communication": ["BLUF (Bottom Line Up Front)", "Pacing & silent thinking pauses", "Eliminating filler words naturally"],
      "presentation-skills": ["PREP (Point-Reason-Example-Point)", "Top-down executive vs deep-dive switching", "Signposting structured answers"],
      "active-listening": ["Clarifying constraints before coding", "Paraphrasing ambiguous client goals", "Welcoming interviewer hints gracefully"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Explain **BLUF (Bottom Line Up Front)** and show how it improves explaining technical slowdowns to a non-technical Product Manager.",
        answer: "Engineers naturally speak chronologically ('First Redis restarted, then PgBouncer filled queues...'), burying the conclusion until minute 3 while stakeholders panic! **BLUF** delivers the executive conclusion + user impact FIRST in sentence 1 ('Checkout API latency tripled for Android users after 2 PM due to a database cache reset; rolling back restores normal speed within 10 minutes'), then layers succinct supporting technical context cleanly if requested.",
        explanation: "Leading with conclusion + impact respects busy listeners AND lets technical peers drill cleanly into specifics at your next breath!",
        practicalExample: "Using BLUF during Friday incident updates keeps executives calm and stops interrupting technical investigators.",
        codeExample: {
          language: "framework",
          title: "PREP & BLUF Concise Speaking Pattern",
          code: `P / BLUF : Core direct answer in 1 crisp sentence
R        : 2–3 high-signal technical reasons or trade-offs
E        : Concrete production metric, bug, or architectural case
P        : Crisp tie-back summary inviting follow-up questions`,
        },
        followUps: ["How would you explain API Rate Limiting cleanly using an everyday physical analogy to a finance stakeholder?", "How do you signpost structure cleanly when answering a multi-part question (`'I'll cover 3 areas: first... second... third...'`)?"],
      },
      {
        difficulty: "Medium",
        question: "Mid-interview, you catch yourself blanking completely on an exact term or realize halfway through your answer that your initial assumption was flawed! What should you do cleanly?",
        answer: "Never ramble panicked jargon trying to hide blanking! Pause calmly cleanly: if forgetting a specific name, describe the *precise mechanism* cleanly ('Wait—the exact pattern name escapes me right now, it's the approach using monotonic counters across leases...'). If catching a mid-answer flaw, stop openly with zero ego ('Actually, looking closer at concurrent writes, that naive check races—let me pivot cleanly onto optimistic versioning instead!').",
        explanation: "Calm self-correction mid-flight actually **scores positively** because interviewers simulate live daily PR/architecture pairing!",
        practicalExample: "Pausing calmly to pivot cleanly onto a thread-safe solution turns an almost-bug into strong engineering maturity.",
        followUps: ["Why does replacing `'um / uh / basically'` with deliberate 1-second silent breaths make answers sound immediately 2x more senior?", "How do you confirm whether an interviewer wants deeper detail vs moving cleanly to the next module?"],
      },
      {
        difficulty: "Medium",
        question: "An interviewer interrupts gently halfway through your walkthrough asking a subtle hint ('Wait—what happens if 10,000 requests hit that same hot key?'). How do you respond cleanly?",
        answer: "Greet hints warmly cleanly rather than acting defensive or stubbornly sticking to your slide! Acknowledge directly ('Great catch—single-shard hot keys would saturate that Redis node! Let's mitigate that cleanly by splitting reads across local in-process caches or salted sub-shards...'), integrate cleanly, and resume calmly.",
        explanation: "In engineering interviews, welcoming hints probes coachability cleanly—defensiveness fails collaborative culture bars immediately!",
        practicalExample: "Adapting smoothly to an interviewer's 'What if network drops mid-webhook?' turns passive defense into engaging peer collaboration.",
        followUps: ["How do you spot subtle cues in voice or text interviews when you've explained enough detail cleanly (`checkin: Does that level of detail match what you're looking for?`)?", "How do you avoid over-explaining basic terms to senior engineers without skipping essentials?"],
      },
      {
        difficulty: "Hard",
        question: "Two teammates present conflicting metrics in a heated meeting with stakeholders watching. How do you communicate diplomatically to resolve confusion cleanly?",
        answer: "Separate **shared shared goals** cleanly from **metric definition differences** without embarrassing either presenter: `'Both numbers are valuable signals—before deciding next steps, let's verify briefly whether Report A counts raw gross signups while Report B filters verified active accounts so everyone evaluates apples-to-apples.'` Summarize agreed next owners cleanly before ending.",
        explanation: "Neutral curiosity keeps egos safe while immediately resolving false discrepancies professionally.",
        practicalExample: "Spotting timezone UTC vs IST cutoff differences calmly saved 30 minutes of defensive cross-team finger-pointing.",
        followUps: ["Contrast **Assertive Diplomatic Pushback** cleanly against **Passive** or **Aggressive** responses.", "What turns async Slack/email architecture write-ups into crystal-clear readable notes?"],
      },
      {
        difficulty: "Hard",
        question: "How do you deliver a clear, honest 'I don't know yet' on an advanced obscure topic without ending your momentum negatively?",
        answer: "State boundary honesty cleanly, connect adjacent foundational reasoning, and describe exactly how you'd verify it practically: `'I haven't configured Cilium eBPF policies directly in production yet, though based on Linux netfilter/iptables packet pipelines I'd expect X—how I'd validate quickly would be profiling staging pod egress throughput first.'`",
        explanation: "Bluffing confidently wrong facts fails Trust/Technical Accuracy scores immediately; calm grounded reasoning earns immediate credibility!",
        practicalExample: "Candidates who admit unfamiliar sub-tools cleanly while reasoning accurately from core CS fundamentals still pass senior panels routinely.",
        followUps: ["Compare giving an honest bounded guess clearly labeled as hypothesis vs flat `'Nope, never heard of it'` silence.", "How do you summarize multi-minute technical designs cleanly in 20 final seconds?"],
      },
      {
        difficulty: "Expert",
        question: "Explain how adapting communication depth smoothly across **C-Suite Executives**, **Product Managers**, and **Principal Engineers** prevents cross-functional disconnect.",
        answer: "Align communication directly to each listener's **decision model**: speak to **Principal Engineers** in system invariants, p99 tail latencies, CAP/PACELC failure modes, and schema boundaries; speak to **Product Managers** in user UX friction, experiment release sequencing, scope trade-offs, and reversible feature flags; speak to **Executives** cleanly in customer SLA reliability, unit economics/cloud margins, quarterly timeline predictability, and top-level risk containment!",
        explanation: "Dumping Kubernetes YAML internals onto a CFO or pitching vague business buzzwords to Staff systems engineers both miss trust immediately.",
        practicalExample: "Tailoring ONE cloud security audit into three clean layers (exec SLA summary, PM launch blocker sheet, SRE Terraform PR list) unlocked budget cleanly in one meeting.",
        followUps: ["How can PrepSpaces Voice feedback highlight unnecessary hedging phrases (`'just maybe'`, `'kind of'`) cleanly?", "What makes technical documentation crisp for distributed async remote teams?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces check spoken fluency and filler words automatically?", answer: "Yes! Voice Mode captures clarity, structured progression, pacing, and low filler density across 0–100 scoring." },
      { question: "Can non-native speakers practice calmly without embarrassment?", answer: "Yes—practice privately on-demand 24/7 in Voice Mode OR switch silently anytime to Text-Only Mode." },
      { question: "Should I pair Communication with HR and Behavioral tracks?", answer: "Yes, combine cleanly with /ai-interview/hr and /ai-interview/behavioral." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately without creating an account." },
      { question: "Are ideal model structured answers shown afterward?", answer: "Yes, inspect covered points, missed signals, and ideal model answers on your scorecard." },
    ],
  },

  "/ai-interview/aptitude": {
    directAnswer:
      "Aptitude & Logical Reasoning interviews assess quantitative intuition, probability/combinatorics, rate/work ratios, data interpretation, and clean verbal step-by-step problem solving under tight time limits—critical in campus online assessments (TCS NQT, Infosys, Accenture, Capgemini) and analytical case interviews.",
    definition:
      "This Aptitude track covers 6 modules spanning numerical ability (percentages, profit/ratio, speed-time-distance), logical deduction/syllogisms, quantitative probability/permutations, verbal comprehension, analytical puzzles, and chart/table data interpretation.",
    whyImportant:
      "Fast mental checks (`percentage reversals`, `conditional Bayes ratios`, `relative speed`, `base-rate fallacies`) eliminate careless traps in campus placements AND analytics estimation interviews!",
    targetAudience:
      "Campus Placement Freshers, Interns, Data/Business Analyst Candidates, and TCS/Infosys/Wipro/Accenture/Deloitte Applicants.",
    keyTakeaways: [
      "Watch **Percentage Base Trap** cleanly: increasing a price by `25%` then decreasing by `25%` does NOT return to `100` (`100 -> 125 -> 93.75`! Net `-6.25%`).",
      "Check units consistently first cleanly across Time/Speed/Work (`km/hr * 5/18 = m/s`, **Harmonic Mean** `2xy/(x+y)`—NEVER plain `(x+y)/2`—for equal-distance round trips!).",
      "Avoid **Base-Rate Fallacy** in probability: a `99%` accurate test on a `0.1%` rare event STILL produces mostly false positives (`Bayes' Theorem`)!",
    ],
    practiceTip: "Speak your step-by-step equations aloud cleanly on PrepSpaces—interviewers care more about organized elimination and unit sanity checks than memorized shortcuts!",
    prepLevels: [
      { level: "Beginner", focus: "Master ratios, percentage fractions (`1/8 = 12.5%`, `1/6 = 16.67%`), profit/margin, and simple vs compound interest intuition." },
      { level: "Fresher / Student", focus: "Solve Time-Speed-Distance (trains/boats), Time & Work LCM efficiency rates, averages/mixtures, and syllogisms cleanly." },
      { level: "Intermediate", focus: "Compute Permutations/Combinations cleanly (circular/identical/at-least-one complements `1 - P(none)`), conditional probability, and Data Interpretation." },
      { level: "Experienced", focus: "Tackle Expected Value betting puzzles, Bayes Theorem medical/fraud base-rate problems, and rapid Fermi guesstimation sanity bounds." },
      { level: "Advanced", focus: "Combine multi-constraint logic deduction puzzles, Pigeonhole Principle proofs cleanly, and multi-table analytics percentage growth vs percentage-point nuances." },
    ],
    moduleSubtopics: {
      "numerical-ability": ["Fractional percentages & compounding", "Ratio/Weighted Mixtures alligation", "Divisibility & remainders cleanly"],
      "quantitative-aptitude": ["Time & Work LCM rates", "Speed Harmonic Mean (`2uv/(u+v)`)", "Permutations `1 - Complement` probability"],
      "data-interpretation": ["Percentage change vs Percentage-Point jump", "Weighted averages & Simpson mix", "Order-of-magnitude Fermi estimation"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "A commuter drives to office at `60 km/hr` and returns the exact same route at `40 km/hr`. Why is the true average speed NOT `50 km/hr`, and how do you compute it?",
        answer: "Because you spend MORE time moving slowly at `40 km/hr` than fast at `60 km/hr` over identical distance! Average speed equals `Total Distance / Total Time`, giving the **Harmonic Mean** `2*u*v / (u + v) = (2 * 60 * 40) / (60 + 40) = 4800 / 100 = 48 km/hr`!",
        explanation: "Letting route distance equal convenient LCM `120 km` shows intuitively: `2 hrs going + 3 hrs returning = 240 km / 5 hrs = 48 km/hr`!",
        practicalExample: "Catching weighted time traps cleanly prevents reporting skewed naive unweighted averages in telemetry benchmarks too!",
        codeExample: {
          language: "framework",
          title: "Sanity Check: Equal Distance Average Speed",
          code: `Assume distance D = LCM(60, 40) = 120 km
  Outbound time = 120 / 60 = 2 hr
  Return time   = 120 / 40 = 3 hr
  Avg Speed     = 240 km / (2 + 3) hr = 48 km/hr (NOT 50!)`,
        },
        followUps: ["What if the driver instead spent *equal TIME* (1 hour at 60, 1 hour at 40)? (`50 km/hr` Arithmetic Mean!)", "If product price rises 25%, by what % must it drop cleanly to return to original price? (`20%`!)"],
      },
      {
        difficulty: "Medium",
        question: "Pipe A fills a tank in 12 hours, Pipe B fills in 15 hours, and Drain Pipe C empties full tank in 20 hours. Opening all three together fills the tank in how many hours?",
        answer: "Assign tank capacity cleanly via `LCM(12, 15, 20) = 60 units`: Pipe A adds `+5 units/hr`, Pipe B adds `+4 units/hr`, Drain C removes `-3 units/hr`. Net rate together = `5 + 4 - 3 = +6 units/hr`, filling 60 units cleanly in `60 / 6 = 10 hours`!",
        explanation: "LCM unit modeling replaces messy fraction addition (`1/12 + 1/15 - 1/20`) cleanly in 10 seconds with zero fraction arithmetic errors.",
        practicalExample: "Use exact same rate-unit framing cleanly for distributed producer-consumer queue backlog buildup math (`enqueue/sec - drain/sec`).",
        followUps: ["If Drain C only opens AFTER A & B run alone for 4 hours, how long to finish?", "What if net drain rate exceeds fill rate cleanly (`<= 0` never fills)?"],
      },
      {
        difficulty: "Medium",
        question: "You roll two fair 6-sided dice. What is the probability of rolling a sum >= 9, OR getting at least ONE 6?",
        answer: "Count ordered pairs out of `36` cleanly: Sum >= 9 covers `(3,6),(4,5),(4,6),(5,4),(5,5),(5,6),(6,3),(6,4),(6,5),(6,6)` -> `10/36 = 5/18`. For 'at least ONE 6', use the **Complement Rule (`1 - P(no 6)`)**: `1 - (5/6)*(5/6) = 1 - 25/36 = 11/36` cleanly without double-counting `(6,6)`!",
        explanation: "Always think `Complement (1 - None)` immediately on `'at least one'` probability prompts cleanly avoiding inclusion-exclusion overlaps!",
        practicalExample: "Computing `'chance at least one server out of 3 fails'` uses `1 - (0.99)^3` instantaneously cleanly.",
        followUps: ["How many distinct 4-letter PINs can be built from `A,B,C,D,E` without repetition vs with repetition?", "In a room of 5 people shaking hands once each, how many handshakes occur cleanly (`C(5,2) = 10`)?"],
      },
      {
        difficulty: "Hard",
        question: "A fraud detector catches 99% of real fraud (`Sensitivity`) and falsely flags ONLY 1% of honest users (`False Positive`). If real fraud prevalence (`Base Rate`) is `0.1%` (1 in 1,000 transactions), what % of flagged alerts are ACTUALLY real fraud?!",
        answer: "Apply **Bayes' / Natural Frequency Count** cleanly over 100,000 transactions: `0.1%` real fraud = **100 fraud cases** (99 flagged truly!). Meanwhile `99,900` honest cases x `1%` false positive rate = **999 false alarms**! Total flagged = `99 + 999 = 1,098`, so real fraud precision is ONLY `99 / 1,098` (**~9.0%**—91% of flags are false alarms!!).",
        explanation: "Never confuse `P(Flag | Fraud) = 99%` with `P(Fraud | Flag) = 9%` (**Base-Rate Fallacy** / Prosecuting Confusion!).",
        practicalExample: "Understanding Bayes Precision cleanly explains why rare security/medical screeners need high specificity or confirmation stages!",
        followUps: ["Distinguish cleanly between a conversion rate jumping **'+5%' (relative lift)** vs **'+5 percentage points'** (absolute delta!).", "How does conditional expectation handle Monty Hall switching doors (`2/3` win vs `1/3`)?"],
      },
      {
        difficulty: "Hard",
        question: "In a syllogism prompt: 'All Backend Engineers read SQL. Some SQL readers learn Rust. No Python learner dislikes coffee.' Does 'Some Backend Engineers learn Rust' necessarily follow?",
        answer: "**No — Does NOT necessarily follow!** Draw mental Venn circles: `Backend Engineers` sit strictly inside `SQL Readers`, while `Rust Learners` intersect *some part* of `SQL Readers`—that overlap can sit cleanly completely *outside* the inner `Backend Engineers` circle! Only conclusions holding in **100% of valid Venn diagrams** follow logically cleanly.",
        explanation: "Testing minimal counter-example Venn layouts catches subtle `'Some A are B -> Some C are A'` leaps immediately cleanly.",
        practicalExample: "Same logical discipline checks edge preconditions in code specifications cleanly without implicit converse fallacies (`If A -> B` never proves `If B -> A`!).",
        followUps: ["State the **Contrapositive** cleanly of `'If server crashes -> page alerts'` (`'If page does NOT alert -> server did NOT crash'`).", "Spot the error cleanly in `'5 machines take 5 min to make 5 parts -> 100 machines make 100 parts in ___ min?'` (`5 min`!)."],
      },
      {
        difficulty: "Expert",
        question: "Estimate calmly in 60 seconds cleanly (Fermi Estimation): roughly how many EV charging stations or coffee cups are consumed daily in a metro city of 10 million people?",
        answer: "Structure explicit clean segmented bounds rather than guessing random huge numbers: **1)** Start at Population = `10M`; **2)** Segment households/demographics (~40% working/adult commuters = `4M` relevant adults, ~50% drink coffee/tea habits -> ~`2M` coffee drinkers, say 1–1.5 cups/day weighted by workdays vs cafe purchases -> ~`2M–3M` total cups, or isolate cafe commercial demand specifically ~`15%` buying outside -> ~`300k–400k` commercial cups/day); **3)** State assumptions transparently and run 1 sanity cross-check (`5,000 cafes x 70 cups/day = 350k`—matches cleanly!).",
        explanation: "Product/Analytics interviewers test clean MECE top-down decomposition + bottom-up sanity cross-checks, NEVER whether exact trivia equals 342k vs 365k.",
        practicalExample: "Estimating daily API traffic (`DAU x sessions/day x requests/session + peak 3x multiplier`) cleanly in System Design uses exact Fermi math!",
        followUps: ["How would you refine that Fermi number quickly using one concrete data sanity bound?", "Compare **Pigeonhole Principle**: prove 2 people in a city of 10M share identical hair count cleanly."],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover TCS/Infosys-style Quantitative Aptitude & Reasoning?", answer: "Yes, all 6 modules cover numerical math, ratios/rates, probability, logical syllogisms, data interpretation, and step-by-step estimation." },
      { question: "Should campus candidates pair Aptitude with Freshers and Company tracks?", answer: "Yes, explore /ai-interview/freshers, /companies/tcs, /infosys, and /accenture." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type step-by-step math work silently?", answer: "Yes, click Use text instead cleanly anytime." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, review 0–100 (0–4) rubric feedback alongside step-by-step derivations." },
    ],
  },

  "/ai-interview/resume-based": {
    directAnswer:
      "Resume-Based interviews deep-dive directly into every skill badge, internship, metric (`reduced latency 40%`), and project claim printed on YOUR CV. Interviewers ruthlessly expose 'resume stuffing' by drilling 3 layers deep into one skill line—separating real engineers who built/debugged metrics from candidates who only copy-pasted tutorial keywords.",
    definition:
      "This Resume-Based track spans 6 structured modules covering education/foundation verification, skill-stack depth probes, work experience impact validation, technical projects architecture defense, handling missing edge skills honestly, and career narrative coherence.",
    whyImportant:
      "Putting `'Kubernetes / Kafka / Microservices'` calmly on your CV invites immediate grilling on Pod OOMs or Kafka partition ordering—even if your real work was a simple Docker Compose college app!",
    targetAudience:
      "Every Candidate with a Technical CV—Freshers, Mid-Level Engineers, Career Switchers, and Senior Applicants.",
    keyTakeaways: [
      "Audit every single keyword on your resume ruthlessly: **if you cannot survive 3 progressively deeper follow-up questions on a bullet or skill badge, remove or qualify it (`familiarity with...`) immediately**!",
      "Write & speak resume impact bullets using **Action + Architecture Choice + Quantified Outcome** (`'Added Redis lookaside + Postgres composite index, cutting checkout p99 from 900ms to 110ms'`).",
      "Always know **WHY** your team chose technology A over B (SQL vs Mongo, REST vs gRPC) and what broke cleanly in staging/production!",
    ],
    practiceTip: "Treat PrepSpaces Resume-Based rounds as a ruthlessness pre-screen—pick your claimed modules & project stack and test defending every choice aloud cleanly!",
    prepLevels: [
      { level: "Beginner", focus: "Trim noisy padding buzzwords from your resume; align bullet ordering strictly to job relevance and measurable outcomes." },
      { level: "Fresher / Student", focus: "Defend top 2 academic/personal projects cleanly end-to-end (schema, auth, hosting, testing, what you'd improve today)." },
      { level: "Intermediate", focus: "Back every `'Improved speed by X%'` metric with exact BEFORE/AFTER profiling mechanics—never vague invented guesses!" },
      { level: "Experienced", focus: "Connect prior work decisions cleanly across scale constraints, team cross-ownership, cost wins, and trade-offs rejected cleanly." },
      { level: "Advanced", focus: "Defend multi-year principal ownership, architectural turnarounds, failed experiments cleanly, and mentoring footprint behind resume bullets." },
    ],
    moduleSubtopics: {
      "skills-verification": ["Surviving 3-level drill-down probes", "Removing un-defendable buzzwords", "Explaining alternatives rejected"],
      "resume-claims-verification": ["Proving metrics ('How did you measure 40%?')", "Separating 'I built' vs 'Team built'", "Honest scope boundaries"],
      "technical-projects": ["Database schema & API choices", "Auth & Edge Failure handling", "Scale bottlenecks cleanly"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why do seasoned interviewers drill 3 layers deep into ONE random skill like `'Docker'` or `'Redis'` printed in small font on your Resume?",
        answer: "Resume Skills boxes are routinely stuffed with 25 tutorial buzzwords candidates ran once (`'Hello World'`). Drilling 3 layers deep (`1) What did you cache? -> 2) What eviction policy / invalidation strategy did you pick? -> 3) What happened when keys expired under traffic spike?`) immediately calibrates honesty and real production ownership vs superficial listing!",
        explanation: "Honest tiering on your CV (`Proficient: Java, PostgreSQL, Spring Boot | Familiar: Docker, Redis`) invites fair questions cleanly instead of inviting brutal grilling on toy tools.",
        practicalExample: "Removing unused `'Kubernetes'` clutter while doubling down cleanly on well-mastered `'PostgreSQL indexing + Docker Compose'` flipped interviews cleanly from defensive guessing to crisp mastery.",
        followUps: ["What happens cleanly if you honestly admit `'I mainly configured local Docker Compose dev workflows, haven't run multi-cluster K8s prod yet'`?", "How should you handle claiming `'AWS'` when you only clicked 1 EC2/S3 bucket?"],
      },
      {
        difficulty: "Medium",
        question: "Your resume claims `'Optimized API latency by 45%'`—how do you defend that exact metric convincingly when pressed `'How did you actually measure it?'`?",
        answer: "Never freeze or admit you rounded a random guess! Walk cleanly through the **exact bottleneck diagnosed -> profiling tool -> fix shipped -> before/after metric**: `'Lighthouse/Datadog APM showed our `/orders` endpoint spending 420ms in an N+1 Hibernate lazy loop over 30 items. Adding `@EntityGraph` + a composite `(user_id, created_at)` Postgres index dropped p95 server execution cleanly from 520ms to ~280ms across 7 days of prod telemetry!'`",
        explanation: "If it was a personal local project rather than prod traffic, cite exact honest load test numbers (`k6 100-VU local benchmark`) cleanly—never invent millions of fictional prod users!",
        practicalExample: "Citing exact before/after `EXPLAIN ANALYZE` or k6 measurements turns vague resume claims into instant credibility.",
        codeExample: {
          language: "framework",
          title: "Defending Any Resume Metric Bullet Cleanly",
          code: `1. Baseline  -> Where latency/errors showed (Datadog/EXPLAIN/k6)
2. RootCause -> Exact mechanism bottleneck (N+1 loop, missing index, lock)
3. Change    -> Concrete PR trade-off applied
4. Outcome   -> Before -> After p95/throughput delta verified post-deploy`,
        },
        followUps: ["What breaks trust immediately if someone claims `'Built a 1M-user scalable app'` for a localhost student project?", "Why prefer **`X-Y-Z` Google Resume Formula** (`Accomplished X as measured by Y by doing Z`) cleanly?"],
      },
      {
        difficulty: "Medium",
        question: "When an interviewer asks `'Which bullet on your internship/job was mainly YOUR own work vs your team's shared effort?'`, how do you respond smoothly?",
        answer: "Give clear gracious credit cleanly to peers for adjacent components while spotlighting exact modules, schemas, or debugging sprints **you owned directly** (`'Our 4-person squad owned the overall billing revamp: Sarah built the React checkout UI while I personally designed the webhook Postgres idempotency table, SQS retry handler, and integration test suite.'`).",
        explanation: "Claiming solo authorship over an entire 10-person platform raises immediate skepticism; concise surgical ownership earns huge respect cleanly.",
        practicalExample: "Naming the exact PRs/tables/SLAs you personally wrote lets interviewers probe comfortably right inside your deepest strength zone!",
        followUps: ["How do you talk cleanly about proprietary company projects under NDA without spilling private client secrets?", "How do you bridge non-tech prior job roles seamlessly into software engineering resumes?"],
      },
      {
        difficulty: "Hard",
        question: "An interviewer spots a **12-month career gap** or **2 short 7-month stints** cleanly on your CV and probes `'Walk me through that transition honestly.'` How do you respond?",
        answer: "Stay calm, direct, non-defensive, and brief (~25 seconds): state factual truth cleanly (layoff/company shutdown/health/caregiving/focused study or early role-scope mismatch), immediately highlight concrete technical growth built meanwhile (open-source contributions, structured systems coursework, built projects), and pivot forward smoothly to why THIS target role matches long-term goals.",
        explanation: "Over-apologizing or giving long dramatic excuses sounds defensive; calm transparency closes concerns cleanly immediately.",
        practicalExample: "'After my startup ran out of runway 7 months in, I spent 3 months rebuilding distributed queue skills cleanly and am now looking for an established profitable platform team.'",
        followUps: ["How do you explain switching careers into tech cleanly without sounding like you regret everything prior?", "Why is tailored Resume ordering (Projects above Education for experienced hires; Projects + Skills crisp for Freshers) critical?"],
      },
      {
        difficulty: "Hard",
        question: "Why should your Resume-Based preparation identify the **weakest spot on your CV** BEFORE interviews even start?",
        answer: "Experienced interviewers scan CVs specifically looking for mismatches (`claims Senior Microservices, yet all 3 past apps used single SQLite/monolith`) or abrupt drops/stale stacks (`last hands-on coding 3 years ago?`). Preparing honest, clear bridges ahead of time stops you getting caught off-guard cleanly—either updating stale gaps with a clean recent project OR framing architecture/review currency transparently.",
        explanation: "Self-auditing your CV like a skeptical Hiring Manager exposes weak spots weeks before live interviews cleanly!",
        practicalExample: "Realizing a 2-year management streak left coding rusty led to building two sharp concurrent Go microservices beforehand so technical verification flowed cleanly.",
        followUps: ["Compare putting a GitHub repository link cleanly that actually contains broken READMEs/hardcoded secrets vs spotless polished top-2 pinned repos!", "What turns an open-source 'fixed typo in README' resume boast into an embarrassment?"],
      },
      {
        difficulty: "Expert",
        question: "Suppose an interviewer asks about a critical design on your CV: `'Given what you know today, why was THAT implementation on your resume actually flawed at higher scale?'`",
        answer: "Demonstrate fierce zero-ego growth cleanly! Acknowledge valid 10x scale limits in your original shipped design (`'Shipping synchronous email + PDF rendering inline inside the web POST handler worked fine cleanly at 500 users/day under time-to-market pressure—at 50k users/day, slow SMTP sockets would exhaust FPM/Node threads, so today I'd introduce an Outbox + background SQS worker queue cleanly!'`).",
        explanation: "Every V1 production architecture carries intentional time-to-market compromises; defending every past choice blindly as 'perfect forever' signals stagnation!",
        practicalExample: "Critiquing your own past V1 database indexing or polling loop cleanly with zero defensiveness often swings hiring committees strongly to `'Strong Hire'`.",
        followUps: ["How do you pair Resume-Based prep cleanly with Project-Based deep dives?", "What questions about THEIR engineering stack show you inspected their technical challenges ahead of time?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces help verify resume metrics and skills honestly?", answer: "Yes, all 6 modules drill claims verification, project trade-offs, skills depth, work gaps, and architectural retrospectives." },
      { question: "Should candidates pair Resume-Based with Project-Based and HR tracks?", answer: "Yes, explore /ai-interview/project-based, /ai-interview/hr, and /ai-interview/behavioral." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, try Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type explanations cleanly without a mic?", answer: "Yes, Text-Only Mode runs completely silently." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback alongside missed defense points and model approaches." },
    ],
  },

  "/ai-interview/project-based": {
    directAnswer:
      "Project-Based interviews take ONE real project from your portfolio or work history and examine its end-to-end engineering reality cleanly: architecture & data flow, database schema & indexing choices, auth & edge security (rate limits/IDOR/validation), toughest bug encountered & root cause, testing coverage, and concrete 100x scaling bottlenecks.",
    definition:
      "This Project-Based track spans 7 modules covering end-to-end architecture walkthroughs, justified tech-stack trade-offs, database/API implementation specifics, production/staging debugging stories, latency bottlenecks, security hardening, and V2 scaling roadmaps.",
    whyImportant:
      "Especially for freshers, career-switchers, and product engineers, ONE deeply understood real project cleanly outperforms ten shallow tutorial clones built blindly from YouTube without understanding why tools exist.",
    targetAudience:
      "CS Freshers, Interns, Full-Stack Builders, Boot-camp/Self-Taught Engineers, and Senior Engineers walking through past flagship launches.",
    keyTakeaways: [
      "Rehearse a crisp **3-Minute Architecture Walkthrough** cleanly: Problem Solved -> Users/Flow -> Core Tech Stack (+ *WHY* over alternatives!) -> Data Schema & Auth -> Hardest Bug Fixed -> What breaks at 100x scale.",
      "Stop saying `'We used MongoDB because it is fast'` or `'We used Redis because everyone uses it'`—tie EVERY tool directly to concrete access patterns (`ACID ledger relations` vs `flexible schema`, `sliding window limits`)!",
      "Prepare **TWO concrete real bugs/failures** inside your project (`race condition`, `CORS cookie blocking`, `OOM image buffer`, `SQL N+1`) proving you actually fought real systems instead of copy-pasting boilerplate!",
    ],
    practiceTip: "Pair Project-Based deep dives cleanly with System Design (/ai-interview/system-design) and Cybersecurity so you spot hidden auth/IDOR/scaling holes beforehand!",
    prepLevels: [
      { level: "Beginner", focus: "Draw & narrate clean Request -> Backend -> Database flows on paper without rambling through UI styling minutiae." },
      { level: "Fresher / Student", focus: "Justify SQL vs NoSQL, JWT vs Cookie session choices, password hashing (`Argon2`/`bcrypt`), and 1 real bug debugged cleanly." },
      { level: "Intermediate", focus: "Walk through exact DB indexing, API validation/pagination, error retries/idempotency, and automated CI unit/integration tests." },
      { level: "Experienced", focus: "Detail deployment zero-downtime rollouts, observability/alert metrics, caching invalidation races, and blast-radius trade-offs." },
      { level: "Advanced", focus: "Evaluate multi-tenant security isolation, cost per transaction at scale, 100x sharding bottlenecks, and real V1->V2 evolutionary refactors." },
    ],
    moduleSubtopics: {
      "project-architecture": ["3-min Problem-Flow-Stack overview", "Justifying Postgres vs NoSQL", "Sync HTTP vs Async Queues"],
      "challenges-and-trade-offs": ["Real nasty bug root-cause story", "Where current V1 bottlenecks at 100x", "Security threats (IDOR/CSRF/XSS)"],
      "security": ["Auth token storage & rotation", "Tenant authorization inside queries", "Secret env hygiene & rate limiting"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Give a crisp 2-minute overview of a technical project: what structure prevents candidates from rambling through folder names cleanly?",
        answer: "Use **Context -> Architecture Flow -> Justified Stack -> One Deep Trade-Off**: 1) 20s on WHAT real problem it solves & who uses it; 2) 45s tracing one core user write/read request across Frontend -> API -> Cache/Queue -> Database; 3) 35s explaining WHY you picked Postgres/Redis/React over alternatives cleanly; 4) 20s inviting deep-dives ('Happy to dive deeper into our auth model, webhook retries, or the scaling bottleneck we hit!').",
        explanation: "Giving interviewers an explicit 'pick-your-own-adventure' hook turns interviews smoothly into confident showcase conversations!",
        practicalExample: "Starting a capstone explanation with 'It's an event booking app ensuring zero double-booked seats using Postgres `SELECT FOR UPDATE` locks...' immediately grabs engineering respect.",
        codeExample: {
          language: "framework",
          title: "2-Minute Project Walkthrough Flow",
          code: `1. Problem (20s):  Real domain pain solved + target users
2. DataFlow (45s): Request -> Auth -> Service -> DB/Queue write path
3. Choices (35s):  WHY tool X vs Y cleanly (ACID, latency, cost)
4. Hooks (20s):    Offer 2 interesting deep dives (hardest bug / scale)`,
        },
        followUps: ["Why should you spend <10% time explaining basic login/signup CRUD while rushing into your core differentiator?", "What makes `'Wait, why didn't you just use SQLite/cron instead of Kafka here?'` a common over-engineering trap?"],
      },
      {
        difficulty: "Medium",
        question: "Why did you choose your primary database (e.g., PostgreSQL vs MongoDB) in your flagship project—what specific access pattern or failure prevented choosing the other?",
        answer: "Anchor cleanly on concrete **data relationships, transaction needs, and query shapes**: e.g., `'Because orders, tickets, inventory seat holds, and double-entry refunds required strict relational ACID transactions and `UNIQUE` constraint locks across tables cleanly, PostgreSQL beat document MongoDB—while dynamic event-attribute metadata fits cleanly in one `JSONB` GIN-indexed column!'`",
        explanation: "Never fall back on vague clichés like `'NoSQL scales better'` cleanly—modern PostgreSQL handles enormous scale when indexed/partitioned properly, while document stores shine when nested tree documents evolve per-tenant independently.",
        practicalExample: "Explaining specifically how `CHECK (seats_left >= 0)` + row locking solved double-booking races without race conditions.",
        followUps: ["Show two core tables/collections from your project—what indexes did you add and why?", "Where would N+1 queries happen on your main list endpoint if left unchecked?"],
      },
      {
        difficulty: "Medium",
        question: "Walk cleanly through the toughest production or development bug you solved inside your project—how did you isolate root cause rather than guessing?",
        answer: "Describe: 1) Observed misleading symptom (e.g., `'Auth cookies vanished silently only in Safari/deployed HTTPS while working locally on localhost'`); 2) Systematic isolation steps (checked DevTools Network headers, compared `SameSite=None; Secure` & CORS `Access-Control-Allow-Credentials`, inspected reverse-proxy TLS header forwarding); 3) Surgical root-cause fix + regression test preventing it permanently!",
        explanation: "Systematic diagnostics (`logs -> isolate minimal reproducer -> verify hypothesis -> regression test`) matter 10x more than dramatic late-night coding boasts!",
        practicalExample: "Catching a webhook signature mismatch caused by `express.json()` parsing & re-stringifying raw request bytes differently from Stripe's raw HMAC buffer.",
        followUps: ["How did you verify that bug fix didn't break other endpoints cleanly?", "Why does keeping un-logged bare `catch (e) {}` blocks make debugging ten times harder?"],
      },
      {
        difficulty: "Hard",
        question: "Walk cleanly through your project's authentication & security boundaries: if an attacker holds a valid User A account, could they read or delete User B's resources (`BOLA/IDOR`)?",
        answer: "Trace EVERY sensitive mutation & fetch route explicitly: `'JWT/session auth validates `req.userId` in middleware, AND every repository query passes `WHERE id = $1 AND owner_id = $2` strictly derived from the verified server token rather than trusting `userId` in the JSON body—plus strict Zod/Pydantic payload schemas stripping internal fields cleanly, rate-limiting auth endpoints, and storing hashed Argon2/bcrypt secrets cleanly.'`",
        explanation: "Also confirm passwords aren't encrypted reversibly, `.env` secrets aren't tracked in Git history, and uploaded files validate magic bytes & serve isolated.",
        practicalExample: "Catching that `/api/invoices/42` checked only login without verifying `invoice.userId === session.userId` before launch.",
        followUps: ["Where do XSS or CSRF risks still exist in your frontend/API flow (`HttpOnly` cookies vs `localStorage` tokens)?", "How do you validate third-party webhook authenticity securely?"],
      },
      {
        difficulty: "Hard",
        question: "Suppose tomorrow morning **100x simultaneous traffic** hits your project cleanly—what are the FIRST THREE components that crash or bottleneck, and how would you scale them?",
        answer: "Identify actual architecture breaking points honestly cleanly without saying `'just spin up Kubernetes'`! Typical 3 bottlenecks: 1) **Primary Database connection exhaustion & unindexed slow list/count queries** -> add PgBouncer pooling, covering indexes, cursor pagination, and Read Replicas; 2) **Synchronous slow external work inline inside HTTP requests** (emails, image thumbnails, LLM calls) -> offload cleanly to async Redis/SQS queues; 3) **Repeated expensive read computations** -> add Redis lookaside caching with Stampede singleflight & CDN edge caching!",
        explanation: "Pointing straight at YOUR exact current synchronous bottleneck earns immediate Staff-level realism points.",
        practicalExample: "Recognizing that inline PDF invoice generation inside `/checkout` times out Node pods above 30 concurrent users -> extract immediately to a worker queue.",
        followUps: ["Wait: if your app stores sessions or rate-limit maps strictly in an in-memory Node `Map()`, what breaks cleanly when scaling from 1 server to 3 horizontal replicas?", "How would you verify scaling improvements objectively before launch (`k6` / load tests)?"],
      },
      {
        difficulty: "Expert",
        question: "How did you verify correctness cleanly across your project (Unit vs Integration vs E2E testing), and what critical failure paths remained untested cleanly until fixed?",
        answer: "Balance fast pure domain **Unit Tests** (price math, permission guards, validators) cleanly with realistic **Integration Tests** (against ephemeral PostgreSQL/Redis containers checking real transactions, constraints, and API status codes/BOLA auth cleanly) plus a handful of **Critical E2E Happy-Path smokes**—and name explicit edge paths checked cleanly (`concurrent double-booking race tests`, `webhook retries`, `upstream 500 timeouts`).",
        explanation: "Mocking away your entire database cleanly with fake `jest.fn()` returns in unit tests hides real SQL syntax, lock, and constraint bugs completely!",
        practicalExample: "Running a parallel `Promise.all` integration test hitting `POST /reserve` twice simultaneously proved Postgres `UNIQUE` constraints prevented double-booking reliably.",
        followUps: ["What CI checks run automatically on PRs cleanly before deploying this project?", "If rebuilding this exact project from scratch cleanly in 1 week today, what would you simplify right away?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces test real project architecture & scaling defense?", answer: "Yes, all 7 modules drill problem framing, database/stack trade-offs, security/BOLA checks, debugging stories, testing, and 100x bottlenecks." },
      { question: "Are Project-Based interviews helpful for Freshers and Senior devs alike?", answer: "Yes—Pick Entry for capstone/portfolio defense or Mid/Senior for production architecture & trade-off depth." },
      { question: "Should I pair Project-Based with Resume-Based and System Design?", answer: "Yes, explore /ai-interview/resume-based and /ai-interview/system-design cleanly." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, answer Question 1 immediately in browser Voice or Text mode." },
      { question: "Can I type project architectures silently?", answer: "Yes, click Use text instead cleanly anytime." },
    ],
  },

  "/ai-interview/internship": {
    directAnswer:
      "Internship interviews evaluate core CS potential, structured problem solving, debugging curiosity, and coachability rather than years of production trivia: arrays/strings/hashmaps & recursion fundamentals, clear OOP/OS/DBMS concepts, clean capstone walkthroughs, honest learning mindset when stuck, and genuine interest in the engineering team.",
    definition:
      "This Internship Interview track covers 6 modules spanning programming fundamentals, core CS basics (OS/DBMS/Networks), structured problem breakdown, academic project defense, fast learning & coachability, and intern behavioral prompts.",
    whyImportant:
      "Intern candidates rarely fail simply because they forgot an obscure framework flag—they fail by coding silently without talking, claiming zero flaws in broken college code, or panicking when receiving an interviewer hint!",
    targetAudience:
      "B.Tech/BS/MS Students, First-Time Internship Applicants, Summer Analyst/SDE Intern Candidates, and Off-Campus Applicants.",
    keyTakeaways: [
      "Think out loud collaboratively: start cleanly with brute-force logic + complexity BEFORE optimizing—interviewers love coaching candidates who explain clearly and take hints gracefully!",
      "Nail the **Core 4 CS Pillars**: OOP polymorphism, HashMap vs Array lookups, Process vs Thread + Deadlocks, and Primary Key + SQL Joins + `ACID` basics.",
      "Frame your academic project honestly cleanly—knowing ONE database/auth/UI problem you personally debugged thoroughly shines cleanly over flashy team projects where you touched only CSS.",
    ],
    practiceTip: "Select Entry level cleanly here and pair Internship drills with DSA (/ai-interview/specializations/data-structures-algorithms) and Python or Java tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Build calm habits explaining array/string loops, basic HashMap counts, and clean 60-second student introductions aloud." },
      { level: "Fresher / Student", focus: "Explain OOP classes/interfaces, stack vs heap recursion memory, SQL `INNER` vs `LEFT JOIN`, and HTTP GET vs POST." },
      { level: "Intermediate", focus: "Talk through Brute Force -> Optimized Two-Pointer/Hash/Tree BFS cleanly while testing empty/duplicate edge cases proactively." },
      { level: "Experienced", focus: "Stand out on competitive SWE Intern loops cleanly explaining Big-O trade-offs, thread-safety basics, REST APIs, and taking hints cleanly." },
      { level: "Advanced", focus: "Target top FAANG/FinTech summer intern offers cleanly blending strong DSA fluency, clean modular OOP/LLD, and high-agency behavioral curiosity." },
    ],
    moduleSubtopics: {
      "programming-fundamentals": ["Stack vs Heap variables & recursion", "HashMap O(1) vs linear array", "Pass-by-value / reference clarity"],
      "cs-fundamentals": ["Process vs Thread basics", "SQL Joins & Primary/Foreign Keys", "DNS -> TCP -> HTTP browser flow"],
      "learning-ability": ["Welcoming interviewer hints warmly", "Explaining debugging steps systematically", "Curiosity questions at interview close"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Why do software internship interviewers ask you to narrate a simple Brute-Force solution first instead of sitting silent for 5 minutes searching for the optimal trick?",
        answer: "Speaking a working Brute-Force (`O(N^2)`) solution out loud in 30 seconds immediately demonstrates you understand the problem, locks down an upper complexity bound cleanly, exposes duplicate work naturally (`'Wait—the inner loop repeats lookups we could cache inside a HashSet in O(1)!'`), and opens room for friendly interviewer collaboration instead of awkward dead silence!",
        explanation: "If you get stuck partway toward optimal, having clear Brute-Force scaffolding already proved baseline logic cleanly!",
        practicalExample: "Explaining nested `O(N^2)` Two-Sum first then pivoting naturally cleanly to `'Storing complements inside a HashMap drops this to O(N)'` flows seamlessly.",
        followUps: ["What 3 tiny edge test cases should you check aloud before calling a problem solved?", "What should you say if the interviewer gives you a subtle hint (`'Consider sorting first'`)?"],
      },
      {
        difficulty: "Medium",
        question: "Compare **Stack memory** vs **Heap memory** cleanly when tracing a recursive function like Factorial or Tree DFS.",
        answer: "Each function/recursive call pushes a private **Stack Frame** onto the thread's fixed Call Stack holding local variables and return address—auto-freed instantly upon returning (yet overflowing with `StackOverflowError` if recursion runs too deep without hitting base cases!). **Heap memory** stores dynamically allocated objects/arrays/trees persisting across function returns until garbage-collected or manually freed.",
        explanation: "Knowing stack frame space explains why Tree DFS still costs `O(Height)` auxiliary space even without allocating arrays!",
        practicalExample: "Forgetting the base case (`if (!node) return`) or processing a 200,000-node skewed linked list recursively blows up default JVM/Python recursion stacks cleanly until rewritten iteratively.",
        followUps: ["Contrast `O(1)` vs `O(log N)` vs `O(N)` vs `O(N log N)` clearly with simple real search/sort examples.", "When does an `ArrayList` resizing append STILL stay `O(1)` amortized?"],
      },
      {
        difficulty: "Medium",
        question: "Explain clearly what happens behind the scenes cleanly from pressing Enter on `https://prepspaces.com` until pixels show on your laptop.",
        answer: "1) Browser checks caches then triggers **DNS resolution** (`Root -> TLD -> Authoritative`) translating domain -> IP address; 2) Opens **TCP 3-way handshake** (`SYN, SYN-ACK, ACK`) + **TLS handshake** verifying certificates & establishing encrypted keys; 3) Sends **HTTP `GET /` request** cleanly; 4) Server/CDN returns HTML -> Browser parses **DOM + CSSOM** -> Render Tree -> Layout -> Paint & interactive JavaScript hydration!",
        explanation: "Every clear layer-by-layer hop (DNS -> TCP -> TLS -> HTTP -> DOM) proves real web fundamentals without needing enterprise years!",
        practicalExample: "Debugging why a slow local college website hangs cleanly separates 'DNS stall' vs 'slow backend SQL' immediately.",
        followUps: ["Compare HTTP `GET` vs `POST`, and `TCP` reliable ordering vs `UDP` speed cleanly.", "What happens when a server returns `404` vs `500` status code cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "Explain **Process vs Thread** AND **Primary Key vs Foreign Key** cleanly like explaining to a sharp peer intern.",
        answer: "A **Process** is an independent running program owning private isolated memory (like separate Chrome tabs), whereas **Threads** live inside ONE process sharing global heap/memory while keeping independent execution stacks cleanly (faster switching, needs locks on shared variables!). Meanwhile in SQL databases, a **Primary Key** uniquely identifies each row (`NON-NULL + UNIQUE`), while a **Foreign Key** links a child row reliably to a parent Primary Key maintaining referential integrity (`you can't insert an Order for a deleted non-existent User!`).",
        explanation: "Crisp zero-jargon analogies paired with accurate constraints score way higher than reciting textbook definitions robotically.",
        practicalExample: "Showing how shared threads mutating a shared counter lose updates without locks makes concurrency click immediately.",
        followUps: ["Compare `INNER JOIN` vs `LEFT JOIN` cleanly on `Students` and `Grades` tables.", "What does **ACID** stand for cleanly in relational databases?"],
      },
      {
        difficulty: "Hard",
        question: "An interviewer spots a clear flaw inside your college project (e.g., plaintext passwords or missing pagination loading all 10k rows) or asks `'Tell me about a time you learned a brand-new stack fast under deadline.'` How do you turn this into a strong signal?",
        answer: "Own project gaps cleanly without excuses (`'True—our 48-hour hackathon prototype loaded everything into memory cleanly to test UX fast; moving beyond prototype, I'd switch straight to `bcrypt` + cursor pagination'`). For rapid learning, walk through breaking a new library down systematically: reading official quickstart docs -> building one minimal isolated toy endpoint cleanly *before* plugging into main team repo -> debugging real error traces directly rather than endlessly watching 10-hour tutorials.",
        explanation: "High-agency interns ship minimal working prototypes quickly cleanly without getting paralyzed inside tutorial hell!",
        practicalExample: "Learning TypeScript or Docker cleanly across a weekend sprint by converting one tiny module incrementally and reading compiler errors directly.",
        followUps: ["What smart questions should an intern candidate ask interviewers at the end of an internship loop?", "How do you ask cleanly for guidance when blocked as an intern without either spinning stuck for 2 days OR pinging every 5 minutes?"],
      },
      {
        difficulty: "Expert",
        question: "Suppose you get two different internship offers (or multiple domain tracks)—how do you demonstrate authentic passion and clarity when asked `'Why do you want THIS engineering internship cleanly over dozens of others?'`",
        answer: "Focus authentically on three tangible signals: 1) **Real engineering craft / mentorship curiosity** ('I read your engineering team ships real production PRs with mentorship code reviews rather than isolated throwaway toy intern projects'); 2) **Direct excitement for the problem space** (mentioning an exact product workflow you actually tested/used before the interview!); 3) **Concrete contribution mindset** ('With my Java/Python API & SQL experience, I want to ramp fast cleanly in Week 1 and earn full-time return impact').",
        explanation: "Actually trying the company's app or reading one official engineering post immediately separates top-5% intern applicants!",
        practicalExample: "Testing a product signup/checkout flow beforehand and noting one cool UX engineering detail shows unmistakable genuine interest.",
        followUps: ["How can you frame hackathons, open-source bugfixes, or teaching assistantship clearly as workplace collaboration proof?", "What common mistakes make intern applicants lose easy offers after strong coding?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces tailor Internship interviews for students cleanly?", answer: "Yes, all 6 modules match intern expectations across DSA reasoning, CS fundamentals, project defense, fast learning, and coachability." },
      { question: "Should intern candidates pair this with Fresher & Programming tracks?", answer: "Yes, combine cleanly with /ai-interview/freshers, /specializations/data-structures-algorithms, and your main language." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, test Question 1 immediately without creating an account." },
      { question: "Can I type answers silently in campus hostels/libraries?", answer: "Yes, Text-Only Mode runs completely silently without needing mic or camera access." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, review 0–100 (0–4) rubric feedback alongside missed basics and ideal model answers." },
    ],
  },

  "/ai-interview/freshers": {
    directAnswer:
      "Fresher & Campus Placement interviews assess solid mastery over core computer science fundamentals before niche frameworks: OOP pillars (Encapsulation, Inheritance, Runtime Polymorphism vs Overloading), DSA basics (Arrays, Strings, Linked Lists, Trees, Sorting), SQL Joins/Normalization/ACID, OS processes/deadlocks, Networks URL->HTTP flow, and crisp capstone project + HR confidence.",
    definition:
      "This Fresher Interview track covers 8 structured campus-placement modules spanning programming fundamentals, OOP design contracts, foundational DSA, DBMS & SQL, OS internals, Computer Networks, capstone project defense, and campus HR clarity.",
    whyImportant:
      "Campus hiring drives (both global product SDE-1 and Indian IT Digital/Prime/Ninja loops) routinely reject students who cram exotic frameworks yet freeze on virtual dispatch vs overloading, SQL `GROUP BY` + `HAVING`, or Coffman deadlock prevention!",
    targetAudience:
      "Final-Year B.Tech/BCA/MCA/CS Graduates, Off-Campus Job Seekers, and SDE-1 / Graduate Engineer Trainees (GET).",
    keyTakeaways: [
      "Master **Runtime Polymorphism (Method Overriding / Dynamic Dispatch)** cleanly vs Compile-Time Overloading—knowing interface/abstract class differences and `equals`/`==` in your main language!",
      "Pair **DBMS Basics** (`1NF-3NF`, `PK/FK`, `INNER/LEFT JOIN`, `HAVING vs WHERE`, `ACID` + Indexing) cleanly with **OS/Networks** (`Process vs Thread`, `Deadlock 4 conditions`, `DNS -> TCP -> TLS -> HTTP`).",
      "Prepare **1 Deep Capstone Project Walkthrough + 3 STAR Stories** without apologizing for having '0 years experience'—highlight clean engineering thinking cleanly!",
    ],
    practiceTip: "Pair Fresher tracks cleanly with PrepSpaces Operating Systems, Networks, SQL/DBMS, and company campus mocks (TCS, Infosys, Zoho, Amazon)!",
    prepLevels: [
      { level: "Beginner", focus: "Lock down syntax basics cleanly in one chosen primary language (Java/Python/C++), variables/loops/functions, and clean 60s intro." },
      { level: "Fresher / Student", focus: "Drill the Core CS Quartet: OOP pillars + polymorphism, Arrays/HashMaps/LinkedLists/Trees, SQL Joins/Normalization, and Processes/Deadlocks/TCP." },
      { level: "Intermediate", focus: "Solve medium campus coding patterns aloud (Two-Pointer, Sliding Window, BFS/DFS, Basic DP) + write multi-table SQL aggregates cleanly." },
      { level: "Experienced", focus: "Polish SDE-1 Product Company depth: Memory leaks/GC basics, REST idempotency/status codes, concurrency race safety, and clean LLD classes." },
      { level: "Advanced", focus: "Crack top Digital/Prime & Product Off-Campus SDE-1 bars blending crisp DSA optimization, deep CS internals, and high-ownership project defenses." },
    ],
    moduleSubtopics: {
      "oop": ["4 Pillars + Abstract Class vs Interface", "Compile-time Overloading vs Runtime Overriding", "Composition over fragile deep Inheritance"],
      "dbms": ["`WHERE` vs `HAVING`, `DELETE` vs `TRUNCATE`", "Normalization 1NF-3NF & ACID", "Joins & B+Tree Index basics"],
      "os": ["Process vs Thread & Context Switch", "Deadlock 4 Coffman conditions", "Virtual Memory paging intuition"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "Compare **Compile-Time Polymorphism (Method Overloading)** vs **Runtime Polymorphism (Method Overriding)**, and contrast an Abstract Class with an Interface cleanly.",
        answer: "**Method Overloading** resolves at compile time based on distinct parameter types/counts inside the same class cleanly, whereas **Method Overriding** subclasses a parent/interface method resolved dynamically at runtime through vtable/dynamic dispatch based on the actual object instantiated! An **Interface** defines clean behavioral capabilities across unrelated classes (`Comparable`, `PaymentGateway`), whereas an **Abstract Class** shares partial base state + common template implementation across tightly related entities (`AbstractVehicle`).",
        explanation: "Pair polymorphism cleanly with **Composition over Inheritance**: favor injecting `Engine` cleanly rather than building rigid 5-level `Bird -> FlyingBird -> FastBird` inheritance trees!",
        practicalExample: "Defining `interface PaymentProcessor { pay(); }` lets Checkout swap `StripeProcessor` vs `RazorpayProcessor` cleanly at runtime without `if/else` sprawl.",
        followUps: ["Compare **Encapsulation** (bundling state + hiding invalid direct mutations via controlled methods) cleanly vs **Abstraction** (exposing essential behavior while hiding messy implementation).", "What breaks if someone declares a static method intending polymorphic overriding cleanly? (`Static methods hide, they don't dynamically dispatch!`.)"],
      },
      {
        difficulty: "Medium",
        question: "Compare SQL **`DELETE`**, **`TRUNCATE`**, and **`DROP`**—and distinguish **`WHERE`** vs **`HAVING`** cleanly for campus DBMS rounds.",
        answer: "`DELETE` removes specific filtered rows (`WHERE`) row-by-row logged fully inside transactions (rollback-safe, triggers fire, slower on full tables); `TRUNCATE` quickly deallocates ALL table pages resetting identity counters cleanly while keeping the table schema intact (DDL/minimal logging); `DROP` destroys data, indexes, and the entire table schema permanently! Separately, **`WHERE`** filters raw rows BEFORE `GROUP BY`, whereas **`HAVING`** filters aggregated groups (`HAVING COUNT(*) > 5`) AFTER grouping!",
        explanation: "Never write `HAVING country = 'IN'` when `WHERE country = 'IN'` works—`WHERE` reduces rows early before grouping runs!",
        practicalExample: "Cleaning old expired rows preserves valid users via `DELETE ... WHERE`, while clearing an entire temporary staging table instantly uses `TRUNCATE TABLE` cleanly.",
        codeExample: {
          language: "sql",
          title: "WHERE (Pre-Group) vs HAVING (Post-Group)",
          code: `SELECT dept_id, AVG(salary) AS avg_sal
FROM employees
WHERE active = true          -- filters individual rows first
GROUP BY dept_id
HAVING AVG(salary) > 80000;  -- filters grouped averages afterward`,
        },
        followUps: ["What is the difference between a **Unique Key** and a **Primary Key** (`NULL` behavior)?", "Briefly explain all 4 letters of **ACID** transactions cleanly."],
      },
      {
        difficulty: "Medium",
        question: "Compare an **Array (`ArrayList`/`vector`)** vs a **Linked List** across random index access, cache locality, and mid-insertions.",
        answer: "An **Array** stores elements contiguously in memory enabling true `O(1)` random index access (`arr[i]`) and blazing **CPU L1/L2 cache spatial locality**, whereas inserting or deleting at index `0`/middle requires `O(N)` shifting (and occasional `O(N)` resize growth amortized `O(1)` at end). A **Linked List** scatters heap nodes connected by `next/prev` pointers allowing `O(1)` pointer splice *once positioned cleanly at a node*, yet requires `O(N)` traversal to find positions, extra pointer memory overhead, and poor cache locality!",
        explanation: "In modern hardware, `ArrayList` / `std::vector` routinely beats `LinkedList` even on moderate mid-insertions cleanly because sequential cache-line memory shifts run astronomically faster than pointer-chasing RAM!",
        practicalExample: "Choosing contiguous dynamic arrays by default and reserving linked nodes cleanly for LRU caches (`HashMap + Doubly Linked List`!) proves practical intuition.",
        followUps: ["How does a **HashMap** + **Doubly Linked List** implement an `O(1)` LRU Cache cleanly?", "Compare **TCP** vs **UDP** cleanly for real applications."],
      },
      {
        difficulty: "Hard",
        question: "Explain **Virtual Memory** & **Paging** AND name the 4 **Deadlock** conditions cleanly cleanly for CS core panels.",
        answer: "**Virtual Memory** assigns each process private virtual addresses mapped safely into physical RAM frames via OS **Page Tables** + hardware MMU/TLB—protecting processes from trampling peer memory and allowing programs larger than physical RAM via disk swap demand paging cleanly. **Deadlock** requires 4 simultaneous conditions (Coffman): **Mutual Exclusion**, **Hold & Wait**, **No Preemption**, and **Circular Wait**—breaking ANY ONE (e.g., global lock ordering breaking Circular Wait) stops deadlocks completely!",
        explanation: "Note **Thrashing** occurs when working sets exceed physical RAM, leaving the OS swapping disk pages constantly while CPU drops idle.",
        practicalExample: "Explaining why two threads locking `(LockA -> LockB)` vs `(LockB -> LockA)` freeze forever cleanly makes concurrency intuitive.",
        followUps: ["What is a **Mutex** vs a **Counting Semaphore** cleanly?", "Compare **HTTP** vs **HTTPS (TLS)** briefly."],
      },
      {
        difficulty: "Hard",
        question: "Freshers commonly hear `'You have zero work experience—how do we know you can build reliable real software cleanly?'` How do you answer confidently?",
        answer: "Never apologize defensively! Highlight concrete engineering habits proven across your academic/open-source/internship work: **1) Real debugging persistence** (describe isolating a tough bug cleanly via logs/profilers); **2) Collaborative code standards** (Git PR workflows, modular clean separation, SQL constraints & unit tests written cleanly); **3) Fast autonomous learning** (picking up an unfamiliar framework cleanly cleanly inside days from docs and shipping end-to-end!).",
        explanation: "Companies hiring freshers invest explicitly in slope & curiosity rather than expecting 5 years of Kubernetes scars.",
        practicalExample: "Walking proudly cleanly through automated tests + schema design on your capstone project bridges cleanly into Day-1 SDE-1 contribution.",
        followUps: ["What makes explaining `'My favorite project took 3 weeks'` far better when adding `'...and here is what failed first and how I fixed it cleanly'`?", "Compare REST vs GraphQL or SQL vs NoSQL briefly cleanly."],
      },
      {
        difficulty: "Expert",
        question: "In an off-campus or product fresher coding/design check: `'Design a clean basic URL Shortener (`prepspaces.com/s/ab12`) cleanly explaining DB keys, Base62, and 301 vs 302 redirects.'`",
        answer: "Generate unique numeric IDs (auto-increment sequence/Snowflake/counter range) and encode them cleanly into compact 7-char **Base62** (`[a-zA-Z0-9]` = `62^7 = ~3.5 trillion` short links!), storing `(short_code PK/indexed, long_url, created_at)` in Postgres/DB fronted by Redis cache-aside for viral redirects! Use **HTTP `301 Moved Permanently`** cleanly if maximum browser/CDN caching speed matters and URLs never change, vs **`302 Found` / `307`** whenever click analytics MUST hit your backend server cleanly before redirecting!",
        explanation: "Explaining the real `301` browser-caches-skipping-analytics vs `302` hit-counting nuance cleanly wows fresher interviews immediately!",
        practicalExample: "Picking `302` on tracked marketing links preserves click counts accurately rather than losing hits silently to aggressive Chrome `301` local caching.",
        followUps: ["How would you prevent two users colliding if shortening URLs via MD5/SHA prefixes (`first 7 chars`) instead of counters?", "Why shouldn't sequential auto-increment IDs be exposed visibly without offsetting or obfuscating slightly if privacy matters?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces cover OOP, DBMS, OS, Networks, and HR together for freshers?", answer: "Yes! All 8 modules map directly onto classic campus & off-campus SDE-1 rounds." },
      { question: "Can freshers test Question 1 free before signing in?", answer: "Yes, select Entry level and start Question 1 free right away in browser Voice or Text mode." },
      { question: "Which guides & companies should campus applicants practice next?", answer: "Read /guides/interview-questions-for-freshers and practice /ai-interview/companies/tcs, /infosys, /zoho, and /amazon." },
      { question: "Can I type responses silently from a library or dorm?", answer: "Yes, Text-Only Mode needs zero microphone or webcam setup." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, every response receives 0–100 scoring across 5 criteria alongside missed points and ideal answers." },
    ],
  },

  "/ai-interview/experienced-professionals": {
    directAnswer:
      "Experienced & Senior Engineer interviews shift cleanly away from textbook definitions toward high-stakes architectural trade-offs, production reliability under scale, mentoring & technical leadership, ambiguity navigation, cost/SLA optimization, and debugging haunting real distributed incidents cleanly.",
    definition:
      "This Experienced Professionals track spans 7 modules covering deep production system design, large-scale troubleshooting/postmortems, architectural evolution & migrations, scalability trade-offs, cross-team technical leadership, and senior behavioral/managerial depth.",
    whyImportant:
      "Mid/Senior/Staff candidates fail loops most often when giving junior textbook answers (`'Just add Redis!'`) without addressing cache stampedes, split-brain writes, data migration downtime, operational burden, and business alignment!",
    targetAudience:
      "SDE-2, Senior Software Engineers (3–8+ YoE), Staff/Principal Candidates, and Tech Leads.",
    keyTakeaways: [
      "Answer every senior architectural prompt explicitly through **Failure Modes & Constraints**: read/write ratio, p99 budgets, data consistency tolerance, zero-downtime migration path, and operational complexity cost!",
      "Tell **High-Leverage Ownership Stories** showcasing cross-team RFC alignment, preventing silent technical outages via systemic tooling, and unblocking peer squads cleanly.",
      "Demonstrate **Production Debugging Instinct**: quantify blast radius -> stop the bleeding cleanly (rollback/feature-flag/load-shedding) -> inspect telemetry signals systematically -> drive blameless permanent fixes.",
    ],
    practiceTip: "Set Experience Level cleanly to **Mid** or **Senior** and pair this mode with System Design and Microservices tracks!",
    prepLevels: [
      { level: "Beginner", focus: "Bridge transitioning from feature coder into end-to-end service owner cleanly thinking about logs, alerts, and edge retries." },
      { level: "Fresher / Student", focus: "Preview what engineering teams evaluate beyond syntax once candidates hold real production systems responsibility." },
      { level: "Intermediate", focus: "Target SDE-2 mastery: clean REST/gRPC APIs, DB indexing/locking safety, caching invalidation, and zero-downtime DB schema changes." },
      { level: "Experienced", focus: "Target Senior SDE/L5 depth: distributed Outbox/Saga resilience, tail-latency triage, cost optimization, capacity math, and engineering mentorship." },
      { level: "Advanced", focus: "Target Staff/Principal L6+ scope: multi-region DR strategy, modular monolith vs microservices pragmatism, org RFC governance, and P1 Incident Command." },
    ],
    moduleSubtopics: {
      "architecture": ["Iterative evolution vs risky big-bang rewrites", "Boring tech vs Innovation Tokens", "Backwards-compatible API/DB evolution"],
      "production-troubleshooting": ["Triage: Blast containment -> Signals -> RCA", "Tail-latency p99 queue collapse", "Graceful degradation & load shedding"],
      "technical-leadership": ["Multi-team RFC buy-in without authority", "Mentoring via design reviews", "Business ROI & tech-debt balance"],
    },
    questions: [
      {
        difficulty: "Easy",
        question: "How does a Senior Engineer's answer to `'How do we scale our read-heavy API?'` differ crisply from a junior developer's `'Add Redis'`?",
        answer: "A junior names Redis casually; a Senior checks upstream first cleanly: 1) Are queries simply missing **DB indexes / N+1 fixes** (`10x gain zero extra infrastructure!`)? 2) Does adding **CDN Edge HTTP caching** eliminate origin hits completely for public data? 3) If deploying Redis lookaside cache, what happens on **invalidation races, thundering-herd stampedes** when hot keys expire, bounded `maxmemory-lfu` eviction, and **graceful fallback** if Redis degrades without knocking down Postgres simultaneously?",
        explanation: "Every added distributed layer introduces new failure modes cleanly—fix simple indexing & N+1 waste before increasing infrastructure complexity!",
        practicalExample: "Eliminating one unindexed ORM N+1 loop + adding a 30s CDN `Cache-Control` dropped DB CPU from 88% to 12% cleanly without deploying a single new cache cluster.",
        followUps: ["When can Read Replicas introduce subtle broken UX right after a user edits their own profile (`read-your-own-writes` consistency)?", "How do you measure cleanly whether caching actually reduced cost vs hiding bad SQL?"],
      },
      {
        difficulty: "Medium",
        question: "Every Friday afternoon, a production checkout service suffers sporadic 8-second p99 stalls despite CPU sitting below 30%. How do you diagnose cleanly systematically?",
        answer: "Never reboot blindly wiping forensic evidence! Correlate trace timelines across 4 clues: 1) **OpenTelemetry distributed traces** cleanly splitting app work vs DB wait vs downstream payment gateway HTTP wait; 2) **Runtime GC/Event-Loop pauses** (Stop-the-World Gen2/G1 mixed GC or Node event-loop delay?); 3) **Database lock queues / PgBouncer / HikariCP pool exhaustion** (dozens of requests waiting cleanly on one unindexed DDL or external HTTP call held inside `@Transactional`!); 4) **Upstream noisy neighbor / NAT throttling**.",
        explanation: "Low CPU + high p99 screams **Waiting/Blocking on Locks, Pools, GC, or Slow Synchronous Upstream I/O**!",
        practicalExample: "Checking trace spans pinpointed a synchronous email provider timeout held inside an active DB transaction locking the entire 15-connection HikariCP pool every 20 minutes!",
        followUps: ["Why must external third-party HTTP/LLM calls NEVER execute inside open relational database transactions?", "Compare **Load Shedding** cleanly vs queuing everything indefinitely (Little's Law latency spiral)."],
      },
      {
        difficulty: "Medium",
        question: "A legacy core service has zero tests, tightly coupled schemas, and deploys manually once a month. How do you modernize it cleanly without halting feature work for 6 months?",
        answer: "Reject risky Big-Bang 6-month rewrites cleanly! Apply evolutionary containment: **1) Pin Behavior Contracts** first by writing golden Black-Box HTTP/Integration tests around top revenue API endpoints BEFORE refactoring internals; **2) Automate CI & Safe Observability** (structured trace IDs + RED alerts); **3) Carve incremental slices** via **Expand-and-Contract** DB changes and **Strangler Fig** routing ONLY when domain boundaries demand extraction—keeping continuous value shipping cleanly every sprint!",
        explanation: "Big-bang rewrites routinely slip 2x deadlines while reproducing old weird edge-case bugs nobody documented cleanly.",
        practicalExample: "Adding Testcontainers API contract tests over the legacy payment path unlocked safe weekly automated deploys within 3 weeks instead of stalling product roadmaps.",
        followUps: ["How do you build **Anti-Corruption Layers** cleanly so legacy messy schemas don't leak directly into clean extracted services?", "When IS a clean greenfield replacement actually justified cleanly?"],
      },
      {
        difficulty: "Hard",
        question: "Walk through executing a **Zero-Downtime Database Primary Migration** (e.g., splitting a huge monolithic table cleanly across services OR upgrading PG major versions) cleanly under live traffic.",
        answer: "Execute multi-phase **Dual-Sync + Shadow Verify -> Canary Cutover**: 1) Stand up target schema + Logical CDC/Dual-Write replication streaming live changes from Source -> Target cleanly; 2) Backfill historical records throttled smoothly in batches; 3) Run continuous **Shadow Read Verification** comparing Source vs Target responses async logging diffs silently without user impact; 4) Once parity hits 100%, switch reads progressively (`1% -> 100%` via feature flags); 5) Pause writes briefly (~seconds if needed for clean ledger monotonicity) OR run dual-write cutover -> verify -> keep reverse CDC sync warm briefly for instant safe rollback!",
        explanation: "Keeping an instant rollback reverse-sync option saves careers cleanly if subtle edge corruption emerges 2 hours after cutover!",
        practicalExample: "Dual-reading & diffing shadow queries caught a timezone truncation discrepancy cleanly BEFORE shifting a single customer write onto the new cluster.",
        followUps: ["Why is bidirectional Active-Active live write conflict resolution across regions dangerous for financial ledgers without strong partitioning/consensus?", "How do feature flags cleanly separate deploying code safely from flipping customer traffic?"],
      },
      {
        difficulty: "Hard",
        question: "Describe an architecture or product choice where you **deliberately accepted technical trade-offs or simpler 'worse-is-better' architecture** cleanly to hit a critical business outcome.",
        answer: "Senior engineering prizes **context-appropriate simplicity** over over-engineered resume-driven architecture! Show clearly how evaluating team size (6 engineers!), traffic scale (`500 RPS`), and delivery runway led you to skip premature 12-microservice/Kafka splits—shipping a well-modularized Postgres + transactional job table monolith in 3 weeks cleanly while isolating strict interfaces cleanly so extracting high-load bottlenecks 18 months later stayed painless.",
        explanation: "Knowing **WHEN NOT to use Kubernetes/Kafka/GraphQL/Microservices** distinguishes true pragmatic Senior/Staff judgment immediately!",
        practicalExample: "Using PostgreSQL `FOR UPDATE SKIP LOCKED` cleanly as a durable task queue at `<200 jobs/sec` saved months of Kafka operational overhead until throughput justified migrating cleanly later.",
        followUps: ["When DID scale eventually force upgrading out of that simple V1 approach cleanly?", "How do you prevent 'temporary pragmatic shortcuts' from rotting permanently cleanly (`TODO` expiry / debt budgeting)?"],
      },
      {
        difficulty: "Expert",
        question: "Explain how you balance **Multi-Region High Availability (Active-Passive vs Active-Active)** cleanly across RTO/RPO cost, DNS TTL staleness, and write consistency.",
        answer: "First validate true business RTO/RPO ROI cleanly (multi-AZ inside ONE region already beats single-host failures cheaply cleanly at ~99.99% SLA; multi-region multiplies cloud egress/DB complexity dramatically!). For true region failure defense: **Active-Passive Warm Standby** keeps synchronous local writes fast (`low latency`) + async cross-region replication accepting tiny RPO seconds cleanly via health-checked DNS/Global Anycast shift; **Active-Active** lowers regional read/write latency globally ONLY by accepting explicit partition rules—partitioning users cleanly by **Home Region** (single-writer-region per user shard!) or CRDTs rather than risking destructive cross-ocean distributed write locks on every checkout!",
        explanation: "Highlighting **Home-Region User Pinning** solves global latency cleanly *without* hitting speed-of-light cross-ocean consensus taxes on every single request!",
        practicalExample: "Routing EU tenants cleanly to `eu-central` primary and APAC tenants cleanly to `ap-south` primary keeps writes fast while reserving cross-region metadata sync strictly for global auth routing.",
        codeExample: {
          language: "framework",
          title: "Senior Architectural Review Trade-Off Matrix",
          code: `Scale & Consistency : Home-region pinned primary vs global cross-ocean consensus
Failure & Blast     : Async replica RPO lag vs manual failover runbook safety
Cost & Simplicity   : Multi-AZ HA ($1x) vs Warm Standby (~1.4x) vs Active-Active (~2.5x+)`,
        },
        followUps: ["Why do global clients sometimes ignore short DNS TTL=30s values cleanly unless paired with Global Anycast IP / CloudFront origin failover?", "How do you run **Chaos GameDays** validating region failover without causing real customer downtime?"],
      },
    ],
    faqs: [
      { question: "Does PrepSpaces test senior production troubleshooting & architecture trade-offs?", answer: "Yes, all 7 modules focus strictly on experienced engineering challenges: tail-latency triage, migrations, pragmatism, multi-region HA, and technical leadership." },
      { question: "Should Experienced candidates combine this with Company & System Design tracks?", answer: "Yes, explore /ai-interview/system-design, /backend/microservices, and target company tracks under /ai-interview/companies/google or /amazon." },
      { question: "Can I practice in Senior difficulty mode?", answer: "Yes! Select Senior experience level inside /interview for deeper trade-off follow-ups." },
      { question: "Is Question 1 free before signing in?", answer: "Yes, try Question 1 immediately in browser Voice or Text mode." },
      { question: "Are ideal expected answers shown afterward?", answer: "Yes, inspect 0–100 (0–4) rubric feedback covering Relevance, Depth, Technical Accuracy, Clarity, and Communication." },
    ],
  },
};
