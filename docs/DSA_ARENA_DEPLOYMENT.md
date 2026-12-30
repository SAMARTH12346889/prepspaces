# PrepSpaces DSA Arena — Deployment, Judge0 & Production Readiness Guide

**Branch:** `feat/dsa-arena` (isolated worktree: `projectx-dsa-arena`)  
**Policy:** Local → Staging → Manual Owner Approval → Production  
**Additional spending introduced:** ₹0

---

## 1. D1 Database Migrations (Additive & Idempotent)

Run migrations **against staging first** (never production until approved):

```bash
cd backend

# Local preview DB
npx wrangler d1 migrations apply prepspaces-db --local

# Staging D1 (after approval)
npx wrangler d1 migrations apply prepspaces-db-staging --env staging --remote

# Production D1 (ONLY after explicit owner approval)
npx wrangler d1 migrations apply prepspaces-db --env production --remote
```

Migrations added by DSA Arena:
- `migrations/0004_dsa_arena.sql` — 13 additive tables (`dsa_topics`, `dsa_problems`, `dsa_problem_languages`, `dsa_test_cases`, `dsa_submissions`, `dsa_submission_results`, `dsa_user_problem_progress`, `dsa_code_drafts`, `dsa_bookmarks`, `dsa_generation_jobs`, `dsa_problem_audit`, `dsa_execution_jobs`, `dsa_ai_hint_cache`), indexes, and 22 seeded topics.
- `migrations/0005_dsa_seed_pilot_problems.sql` — 6 pilot problems (`PS-001`..`PS-006`) across Arrays, Sliding Window (Real-World Food Delivery), Strings, Hashing (Real-World Payment Idempotency), Linked Lists, and Trees with Java, Python, C++, and JavaScript starter code, trusted drivers, reference solutions, public samples, and hidden edge/boundary tests.

---

## 2. Self-Hosted Judge0 CE Configuration

Cloudflare Workers cannot execute arbitrary student code directly. Configure a separate, isolated **Judge0 Community Edition** host (`https://github.com/judge0/judge0`) and connect via Worker secrets/vars:

| Variable | Type | Example / Notes |
|---|---|---|
| `JUDGE0_BASE_URL` | Var/Secret | `https://judge0.internal.example.com` |
| `JUDGE0_AUTH_TOKEN` | Secret | Random 32+ byte token (matches Judge0 `AUTHN_TOKEN`) |
| `JUDGE0_AUTH_HEADER` | Var | Default: `X-Auth-Token` |
| `JUDGE0_TIMEOUT_MS` | Var | Default: `15000` (clamped 2000–30000) |
| `JUDGE0_LANG_ID_JAVA` | Var (optional) | Overrides dynamic `/languages` discovery |
| `JUDGE0_LANG_ID_PYTHON` | Var (optional) | Overrides dynamic `/languages` discovery |
| `JUDGE0_LANG_ID_CPP` | Var (optional) | Overrides dynamic `/languages` discovery |
| `JUDGE0_LANG_ID_JAVASCRIPT` | Var (optional) | Overrides dynamic `/languages` discovery |
| `DSA_EXECUTION_PROVIDER` | Var | Leave unset in prod/staging (`mock` is refused in deployed envs) |

**Mandatory Judge0 Security Checklist:**
- Run Judge0 workers with **no network access** inside the sandbox (`enable_network: false` is sent per job, also enforce at firewall/container level).
- Enable `AUTHN_HEADER` / `AUTHN_TOKEN` so Judge0 is never anonymously callable.
- Never mount PrepSpaces secrets or D1 credentials into the Judge0 host.
- Restrict inbound access to Judge0 (Cloudflare Tunnel / firewall allowlist / mTLS).
- After connecting Judge0, run `POST /api/admin/dsa/problems/:id/verify` (with `x-admin-key`) on every seeded problem to verify **Java, Python, C++, and JavaScript** reference solutions end-to-end.

---

## 3. Security Testing Checklist (Against Live Judge0)

Before enabling production traffic, execute against your isolated Judge0 instance:
- Infinite loops (`while(true){}`) → must return `Time Limit Exceeded`.
- Large allocations → must return `Memory Limit Exceeded`.
- Fork bombs / process spawning → must be blocked by `max_processes_and_or_threads: 32`.
- Filesystem reads (`/etc/passwd`) and outbound network calls → must fail inside sandbox.
- Attempts to read env vars (`process.env`, `os.environ`) → must contain zero PrepSpaces secrets.
- Cross-user `GET /api/dsa/submissions/:id` → verified `404` in automated suite.
- Hidden test leakage in `GET /api/dsa/problems/:slug` & `POST /api/dsa/submissions` → verified zero leakage in automated suite.

---

## 4. Cloudflare Queues Configuration (Workers Free Plan)

Cloudflare Queues are available on the **Workers Free plan**:
- **10,000 operations/day** across the account (read + write + delete ≈ 3 ops/message → ~3,333 submissions/day free).
- **24-hour message retention** (fixed on Free plan).
- **Dead Letter Queue (DLQ)** supported (`max_retries: 3`; DLQ persists 4 days without a consumer).

Create the staging queues (do NOT run on production until approved):

```bash
npx wrangler queues create prepspaces-dsa-exec-staging
npx wrangler queues create prepspaces-dsa-dlq-staging
```

Proposed `backend/wrangler.jsonc` binding block (per environment):

```jsonc
"queues": {
  "producers": [
    {
      "queue": "prepspaces-dsa-exec-staging",
      "binding": "DSA_EXECUTION_QUEUE"
    }
  ],
  "consumers": [
    {
      "queue": "prepspaces-dsa-exec-staging",
      "max_batch_size": 5,
      "max_batch_timeout": 5,
      "max_retries": 3,
      "dead_letter_queue": "prepspaces-dsa-dlq-staging"
    },
    {
      "queue": "prepspaces-dsa-dlq-staging",
      "max_batch_size": 5,
      "max_retries": 0
    }
  ]
}
```

## 5. Cost & Infrastructure Notes (Zero-Budget Policy)

| Component | Current Cost | Production Note |
|---|---|---|
| Monaco Editor | ₹0 (MIT) | Bundled lazily in `vendor-monaco` chunk |
| Cloudflare Workers + Hono + D1 | ₹0 extra | Uses existing `SUBSCRIPTIONS_DB` binding |
| Cloudflare Queues | ₹0 (Free Plan) | 10,000 ops/day, 24h retention, DLQ included |
| AI Hints & Problem Generation | ₹0 extra | Isolated DSA caps (20 gens/day, 30 hints/user/day) on existing free-tier Gemini (`gemini-3.5-flash-lite`) with D1 caching |
| **Judge0 CE Production Host** | **Potential future cost** | Requires a Linux VM supporting privileged containers/cgroups (`isolate`). Oracle Cloud Always Free ARM/AMD or an existing VPS can run it at ₹0 if available; otherwise a ~4 GB RAM Linux VPS is required. |
