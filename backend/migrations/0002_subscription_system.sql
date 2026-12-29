-- PrepSpaces Phase 1 Subscription System — Cloudflare D1 (SQLite) Migration
-- Target database: prepspaces-db (binding: SUBSCRIPTIONS_DB)
-- Safe & idempotent: all statements use IF NOT EXISTS / INSERT OR IGNORE.
-- Security: NO payment card details are ever stored in any table.
-- Provider independence: payment provider IDs are nullable opaque references.

PRAGMA foreign_keys = ON;

-- 1. Plan catalog & entitlement definitions
CREATE TABLE IF NOT EXISTS subscription_plans (
  code TEXT PRIMARY KEY CHECK (code IN ('basic', 'premium')),
  name TEXT NOT NULL,
  tagline TEXT NOT NULL DEFAULT '',
  monthly_interview_limit INTEGER NOT NULL CHECK (monthly_interview_limit >= 0),
  daily_interview_limit INTEGER CHECK (daily_interview_limit IS NULL OR daily_interview_limit >= 0),
  quota_period_type TEXT NOT NULL CHECK (quota_period_type IN ('calendar_month', 'billing_period')),
  allowed_levels_json TEXT NOT NULL,
  report_tier TEXT NOT NULL CHECK (report_tier IN ('basic', 'detailed')),
  report_permissions_json TEXT NOT NULL,
  course_access_scope TEXT NOT NULL CHECK (course_access_scope IN ('selected', 'all')),
  features_json TEXT NOT NULL DEFAULT '[]',
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- 2. Provider-independent pricing configuration (minor currency units: paise / cents)
CREATE TABLE IF NOT EXISTS plan_prices (
  id TEXT PRIMARY KEY,
  plan_code TEXT NOT NULL REFERENCES subscription_plans(code) ON DELETE RESTRICT,
  region TEXT NOT NULL CHECK (region IN ('IN', 'GLOBAL')),
  currency TEXT NOT NULL CHECK (currency IN ('INR', 'USD')),
  billing_interval TEXT NOT NULL CHECK (billing_interval IN ('none', 'monthly', 'yearly')),
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  display_amount TEXT NOT NULL,
  provider_price_ref TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (plan_code, region, currency, billing_interval)
);

-- 3. User subscription records (existing users without a row automatically get Basic)
CREATE TABLE IF NOT EXISTS user_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  plan_code TEXT NOT NULL REFERENCES subscription_plans(code) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (status IN ('active', 'trialing', 'past_due', 'cancelled', 'expired', 'revoked')),
  billing_interval TEXT NOT NULL DEFAULT 'none' CHECK (billing_interval IN ('none', 'monthly', 'yearly')),
  region TEXT CHECK (region IS NULL OR region IN ('IN', 'GLOBAL')),
  currency TEXT CHECK (currency IS NULL OR currency IN ('INR', 'USD')),
  provider TEXT NOT NULL DEFAULT 'none',
  provider_customer_id TEXT,
  provider_subscription_id TEXT,
  current_period_start TEXT NOT NULL,
  current_period_end TEXT,
  cancel_at_period_end INTEGER NOT NULL DEFAULT 0 CHECK (cancel_at_period_end IN (0, 1)),
  cancelled_at TEXT,
  is_test_grant INTEGER NOT NULL DEFAULT 0 CHECK (is_test_grant IN (0, 1)),
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id
  ON user_subscriptions(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_period_end
  ON user_subscriptions(status, current_period_end);

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_subscriptions_one_active
  ON user_subscriptions(user_id)
  WHERE status IN ('active', 'trialing');

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_subscriptions_provider_sub
  ON user_subscriptions(provider, provider_subscription_id)
  WHERE provider_subscription_id IS NOT NULL;

-- 4. Payment transactions ledger (zero card details)
CREATE TABLE IF NOT EXISTS payment_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  subscription_id TEXT REFERENCES user_subscriptions(id) ON DELETE SET NULL,
  provider TEXT NOT NULL,
  provider_payment_id TEXT,
  provider_order_id TEXT,
  plan_code TEXT NOT NULL REFERENCES subscription_plans(code) ON DELETE RESTRICT,
  billing_interval TEXT NOT NULL CHECK (billing_interval IN ('monthly', 'yearly')),
  region TEXT NOT NULL CHECK (region IN ('IN', 'GLOBAL')),
  currency TEXT NOT NULL CHECK (currency IN ('INR', 'USD')),
  amount_minor INTEGER NOT NULL CHECK (amount_minor >= 0),
  status TEXT NOT NULL CHECK (status IN ('pending', 'succeeded', 'failed', 'refunded', 'disputed')),
  failure_reason TEXT,
  idempotency_key TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_id
  ON payment_transactions(user_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_transactions_provider_payment
  ON payment_transactions(provider, provider_payment_id)
  WHERE provider_payment_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_transactions_idempotency
  ON payment_transactions(idempotency_key)
  WHERE idempotency_key IS NOT NULL;

-- 5. Interview usage events (authoritative ledger for quota deductions)
-- UNIQUE(session_id) ensures duplicate start requests cannot deduct twice.
CREATE TABLE IF NOT EXISTS interview_usage_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  session_id TEXT NOT NULL UNIQUE,
  plan_code TEXT NOT NULL CHECK (plan_code IN ('basic', 'premium')),
  experience_level TEXT NOT NULL CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  status TEXT NOT NULL CHECK (status IN ('reserved', 'consumed', 'released', 'reconciled')),
  period_key TEXT NOT NULL,
  day_key TEXT NOT NULL,
  credits_used INTEGER NOT NULL DEFAULT 1 CHECK (credits_used >= 0),
  reserved_at TEXT NOT NULL,
  consumed_at TEXT,
  released_at TEXT,
  release_reason TEXT,
  reconciled_from_legacy INTEGER NOT NULL DEFAULT 0 CHECK (reconciled_from_legacy IN (0, 1)),
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_interview_usage_user_period
  ON interview_usage_events(user_id, period_key, status);

CREATE INDEX IF NOT EXISTS idx_interview_usage_user_day
  ON interview_usage_events(user_id, day_key, status);

-- 6. Interview credit adjustments (bonus credits, support refunds, promo grants)
CREATE TABLE IF NOT EXISTS interview_credit_adjustments (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  period_key TEXT NOT NULL,
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  source TEXT NOT NULL,
  reference_id TEXT,
  created_by TEXT,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_credit_adjustments_user_period
  ON interview_credit_adjustments(user_id, period_key);

CREATE UNIQUE INDEX IF NOT EXISTS idx_credit_adjustments_source_ref
  ON interview_credit_adjustments(source, reference_id)
  WHERE reference_id IS NOT NULL;

-- 7. Payment webhook event deduplication (provider-independent)
CREATE TABLE IF NOT EXISTS webhook_events (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  signature_verified INTEGER NOT NULL DEFAULT 0 CHECK (signature_verified IN (0, 1)),
  processing_status TEXT NOT NULL CHECK (processing_status IN ('received', 'processed', 'ignored', 'failed')),
  payload_sha256 TEXT NOT NULL,
  error_message TEXT,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  processed_at TEXT,
  UNIQUE (provider, provider_event_id)
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_status
  ON webhook_events(processing_status, received_at DESC);

-- Seed approved Phase 1 plans (course gating is deferred until server-side enforcement is enabled)
INSERT OR IGNORE INTO subscription_plans (
  code, name, tagline, monthly_interview_limit, daily_interview_limit, quota_period_type,
  allowed_levels_json, report_tier, report_permissions_json, course_access_scope, features_json, is_active
) VALUES
(
  'basic',
  'Basic',
  'Get started with foundational interview practice.',
  5,
  1,
  'calendar_month',
  '["beginner"]',
  'basic',
  '{"basicFeedback":true,"basicHistory":true,"detailedReport":false,"questionByQuestionEvaluation":false,"skillGapAnalysis":false,"answerImprovementStudio":false,"personalizedImprovementPlan":false}',
  'all',
  '["Beginner experience level","Up to 5 interviews per calendar month","Maximum 1 interview per day","Basic feedback & interview history","Public courses (open to all during Phase 1)"]',
  1
),
(
  'premium',
  'Premium',
  'Full interview preparation across all four experience levels.',
  10,
  NULL,
  'billing_period',
  '["beginner","intermediate","advanced","expert"]',
  'detailed',
  '{"basicFeedback":true,"basicHistory":true,"detailedReport":true,"questionByQuestionEvaluation":true,"skillGapAnalysis":true,"answerImprovementStudio":true,"personalizedImprovementPlan":true}',
  'all',
  '["All 4 experience levels unlocked","Up to 10 interviews total per billing period","Detailed interview reports","Question-by-question evaluation","Skill-gap analysis","Answer improvement studio","Personalized improvement plan","Public courses (open to all during Phase 1)"]',
  1
);

-- Seed approved Phase 1 pricing configuration (no hardcoded provider IDs)
INSERT OR IGNORE INTO plan_prices (
  id, plan_code, region, currency, billing_interval, amount_minor, display_amount, provider_price_ref, is_active
) VALUES
  ('basic_in_free', 'basic', 'IN', 'INR', 'none', 0, '₹0', NULL, 1),
  ('basic_global_free', 'basic', 'GLOBAL', 'USD', 'none', 0, '$0', NULL, 1),
  ('premium_in_monthly', 'premium', 'IN', 'INR', 'monthly', 29900, '₹299', NULL, 1),
  ('premium_in_yearly', 'premium', 'IN', 'INR', 'yearly', 199900, '₹1,999', NULL, 1),
  ('premium_global_monthly', 'premium', 'GLOBAL', 'USD', 'monthly', 999, '$9.99', NULL, 1),
  ('premium_global_yearly', 'premium', 'GLOBAL', 'USD', 'yearly', 7999, '$79.99', NULL, 1);
