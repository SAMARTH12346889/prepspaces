import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_OS_WORKLOAD,
  VALID_ALGORITHMS,
  scheduleJobs,
  formatBenchmarkReport,
  formatSingleResultReport,
} from "../src/Componets/osSchedulerEngine.js";

const packRefPath =
  process.env.SCHEDULER_REF_JSON ||
  path.resolve(
    "C:/Users/Samarth/.gemini/antigravity/brain/e781807c-9358-42bc-bb17-b1a1a0680ece/scratch/os-pack/qa/scheduler-reference.json"
  );

const ref = JSON.parse(fs.readFileSync(packRefPath, "utf8"));

// 1. Exact parity against qa/scheduler-reference.json across all 5 algorithms
for (const algo of VALID_ALGORITHMS) {
  const expected = ref[algo];
  const actual = scheduleJobs(DEFAULT_OS_WORKLOAD, algo, expected.quantum ?? 2);

  assert.equal(actual.algorithm, expected.algorithm, `${algo}: algorithm mismatch`);
  assert.equal(actual.quantum, expected.quantum, `${algo}: quantum mismatch`);
  assert.deepEqual(actual.timeline, expected.timeline, `${algo}: timeline mismatch`);
  assert.equal(actual.total, expected.total, `${algo}: total mismatch`);
  assert.ok(Math.abs(actual.turnaround - expected.turnaround) < 1e-9, `${algo}: turnaround mismatch`);
  assert.ok(Math.abs(actual.waiting - expected.waiting) < 1e-9, `${algo}: waiting mismatch`);
  assert.ok(Math.abs(actual.response - expected.response) < 1e-9, `${algo}: response mismatch`);
  assert.ok(Math.abs(actual.throughput - expected.throughput) < 1e-9, `${algo}: throughput mismatch`);
  assert.ok(Math.abs(actual.utilization - expected.utilization) < 1e-9, `${algo}: utilization mismatch`);

  assert.equal(actual.rows.length, expected.rows.length, `${algo}: rows length mismatch`);
  for (let i = 0; i < expected.rows.length; i += 1) {
    const er = expected.rows[i];
    const ar = actual.rows[i];
    for (const k of ["name", "arrival", "burst", "start", "completion", "turnaround", "waiting", "response"]) {
      assert.equal(ar[k], er[k], `${algo}: row ${er.name}.${k} mismatch`);
    }
  }
}

// 2. Explicit spot checks required by Phase 1 spec
const srtf = scheduleJobs(DEFAULT_OS_WORKLOAD, "srtf");
assert.deepEqual(srtf.timeline, [
  ["P1", 0, 1],
  ["P2", 1, 3],
  ["P3", 3, 4],
  ["P4", 4, 5],
  ["P3", 5, 8],
  ["P1", 8, 13],
]);
assert.equal(srtf.turnaround, 5.5);
assert.equal(srtf.waiting, 2.25);
assert.equal(srtf.response, 0.25);
assert.equal(srtf.total, 13);
assert.equal(srtf.utilization, 1.0);
assert.ok(!srtf.timeline.some(([n]) => n === "IDLE"), "SRTF must have no idle interval at 3-4");

const rr2 = scheduleJobs(DEFAULT_OS_WORKLOAD, "rr", 2);
assert.deepEqual(rr2.timeline, [
  ["P1", 0, 2],
  ["P2", 2, 4],
  ["P3", 4, 6],
  ["P1", 6, 8],
  ["P4", 8, 9],
  ["P3", 9, 11],
  ["P1", 11, 13],
]);
assert.equal(rr2.turnaround, 7.5);
assert.equal(rr2.waiting, 4.25);
assert.equal(rr2.response, 1.75);
assert.equal(rr2.total, 13);
assert.equal(rr2.utilization, 1.0);

// 3. Idle intervals and future arrivals
for (const algo of VALID_ALGORITHMS) {
  const idleRes = scheduleJobs(
    [
      { name: "late", arrival: 3, burst: 2, priority: 1 },
      { name: "later", arrival: 7, burst: 1, priority: 1 },
    ],
    algo,
    2
  );
  assert.deepEqual(idleRes.timeline[0], ["IDLE", 0, 3], `${algo}: expected leading IDLE [0,3)`);
  assert.equal(idleRes.total, 8, `${algo}: expected total 8`);
  assert.equal(idleRes.utilization, 3 / 8, `${algo}: expected utilization 3/8`);
}

// 4. Stable arrival / input tie-breaks
for (const algo of VALID_ALGORITHMS) {
  const tied = scheduleJobs(
    [
      { name: "first", arrival: 0, burst: 1, priority: 1 },
      { name: "second", arrival: 0, burst: 1, priority: 1 },
    ],
    algo,
    2
  );
  assert.deepEqual(tied.timeline, [
    ["first", 0, 1],
    ["second", 1, 2],
  ]);
}

// 5. Multiple quantum values produce valid consistent traces
for (const q of [1, 2, 3, 4]) {
  const r = scheduleJobs(DEFAULT_OS_WORKLOAD, "rr", q);
  assert.equal(r.total, 13);
  assert.equal(r.utilization, 1.0);
  assert.ok(r.rows.every((row) => row.turnaround === row.waiting + row.burst));
}

// 6. Invalid inputs rejected
for (const bad of [
  [],
  [{ name: "bad", arrival: 0, burst: 0 }],
  [{ name: "bad", arrival: -1, burst: 2 }],
  [{ name: "dup", arrival: 0, burst: 1 }, { name: "dup", arrival: 1, burst: 1 }],
]) {
  assert.throws(() => scheduleJobs(bad, "rr", 2));
}
assert.throws(() => scheduleJobs(DEFAULT_OS_WORKLOAD, "rr", 0));
assert.throws(() => scheduleJobs(DEFAULT_OS_WORKLOAD, "unknown", 2));

// 7. Terminal text derives from exact same computed result (no stale numbers!)
const report = formatBenchmarkReport(DEFAULT_OS_WORKLOAD, 2);
assert.ok(report.includes("5.50") && report.includes("2.25") && report.includes("0.25"), "SRTF metrics missing");
assert.ok(report.includes("7.50") && report.includes("4.25") && report.includes("1.75"), "RR metrics missing");
assert.ok(!report.includes("0.286") && !report.includes("7.25") && !report.includes("4.00"), "Stale numbers leaked");
const srtfReport = formatSingleResultReport(srtf);
assert.ok(srtfReport.includes("P1[0,1), P2[1,3), P3[3,4), P4[4,5), P3[5,8), P1[8,13)"));

// 8. Seeded randomized invariant test (25 workloads x 5 algos = 125 cases, mirrors test_workbench.py)
let seed = 2601;
function randInt(min, max) {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return min + (seed % (max - min));
}

for (let i = 0; i < 25; i += 1) {
  const count = randInt(1, 7);
  const jobs = Array.from({ length: count }, (_, k) => ({
    name: `J${k}`,
    arrival: randInt(0, 7),
    burst: randInt(1, 7),
    priority: randInt(1, 4),
  }));
  for (const algo of VALID_ALGORITHMS) {
    const res = scheduleJobs(jobs, algo, 2);
    const trace = res.timeline.flatMap(([n, a, b]) => Array(b - a).fill(n));
    assert.equal(trace.length, res.total);
    for (const j of jobs) {
      const ran = trace.filter((n) => n === j.name).length;
      assert.equal(ran, j.burst, `${algo}: burst count mismatch for ${j.name}`);
      assert.ok(trace.indexOf(j.name) >= j.arrival, `${algo}: ran before arrival for ${j.name}`);
    }
    for (const r of res.rows) {
      assert.equal(r.turnaround, r.waiting + r.burst);
      assert.ok(r.response >= 0 && r.waiting >= 0);
    }
  }
}

console.log(
  "PASS: osSchedulerEngine matches qa/scheduler-reference.json (5 algorithms), SRTF/RR spec, idle/tie/quantum/invalid cases, report consistency, and 125 randomized invariant cases."
);
