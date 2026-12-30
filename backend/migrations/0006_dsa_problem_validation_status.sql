-- PrepSpaces DSA Arena — Additive Validation Status Columns (Phase 4 Part E)
-- Strictly additive & non-destructive. Keeps existing `status` workflow intact while
-- distinguishing content validation from multi-language execution verification.

ALTER TABLE dsa_problems ADD COLUMN validation_status TEXT NOT NULL DEFAULT 'draft'
  CHECK (validation_status IN (
    'draft',
    'content_validated',
    'awaiting_execution_validation',
    'execution_verified',
    'published'
  ));

ALTER TABLE dsa_problems ADD COLUMN validated_languages_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE dsa_problems ADD COLUMN validation_notes TEXT;

CREATE INDEX IF NOT EXISTS idx_dsa_problems_validation_status
  ON dsa_problems(status, validation_status);

-- Normalize PS-006 (Trees beginner) to `standard` so Trees cleanly carries 2 standard + 2 real_world.
-- All 6 existing pilot problems have JS tested locally, while Java/Python/C++ await live Judge0 execution.
UPDATE dsa_problems
SET problem_type = 'standard'
WHERE id = 'prob_max_depth';

UPDATE dsa_problems
SET validation_status = 'awaiting_execution_validation',
    validated_languages_json = '["javascript"]',
    validation_notes = 'JavaScript reference solution validated locally in Node. Java, Python, and C++ await Judge0 CE execution.'
WHERE id IN (
  'prob_two_sum',
  'prob_delivery_window',
  'prob_valid_palindrome',
  'prob_payment_dups',
  'prob_reverse_list',
  'prob_max_depth'
);

-- Honest language verification: no problem language has been executed inside isolated Judge0 CE yet.
UPDATE dsa_problem_languages
SET is_verified = 0
WHERE problem_id IN (
  'prob_two_sum',
  'prob_delivery_window',
  'prob_valid_palindrome',
  'prob_payment_dups',
  'prob_reverse_list',
  'prob_max_depth'
);
