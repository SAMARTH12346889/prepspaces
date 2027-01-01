/**
 * Deterministic single-core CPU scheduling teaching model.
 * Executable specification mirrors lab/os_workbench.py and qa/scheduler-reference.json.
 *
 * Conventions:
 * - Single CPU, positive integer bursts, non-negative integer arrivals, integer quantum > 0.
 * - Zero context-switch cost and no I/O waits.
 * - Lower numeric priority value = higher priority.
 * - Deterministic tie-breaking: arrival time, then input order.
 * - Round Robin: newly arrived jobs at a quantum boundary are admitted BEFORE
 *   requeueing the unfinished currently running job.
 * - Throughput = completed jobs / total elapsed time (including idle time from t=0).
 * - Utilization = sum(burst) / total elapsed time (observed from t=0).
 */

export const DEFAULT_OS_WORKLOAD = [
  { name: "P1", arrival: 0, burst: 6, priority: 2, color: "bg-[#3F3F46] text-white border-[#3F3F46]" },
  { name: "P2", arrival: 1, burst: 2, priority: 1, color: "bg-emerald-500 text-white border-emerald-600" },
  { name: "P3", arrival: 2, burst: 4, priority: 3, color: "bg-[#FF6B2C] text-white border-[#C2410C]" },
  { name: "P4", arrival: 4, burst: 1, priority: 2, color: "bg-amber-500 text-white border-amber-600" },
];

export const VALID_ALGORITHMS = ["fcfs", "sjf", "srtf", "priority", "rr"];

export function normalizeAlgorithm(algo) {
  const key = String(algo || "").trim().toLowerCase();
  if (!VALID_ALGORITHMS.includes(key)) {
    throw new Error(`Invalid scheduling algorithm: ${algo}`);
  }
  return key;
}

export function scheduleJobs(jobs, algorithm, quantum = 2) {
  const algo = normalizeAlgorithm(algorithm);

  if (!Array.isArray(jobs) || jobs.length === 0) {
    throw new Error("Nonempty workload required");
  }
  if (!Number.isInteger(quantum) || quantum <= 0) {
    throw new Error("Positive integer quantum required");
  }

  const seenNames = new Set();
  for (const j of jobs) {
    if (!j || typeof j.name !== "string" || j.name.length === 0) {
      throw new Error("Each process must have a nonempty name");
    }
    if (seenNames.has(j.name)) {
      throw new Error(`Duplicate process name: ${j.name}`);
    }
    seenNames.add(j.name);
    if (!Number.isInteger(j.arrival) || j.arrival < 0) {
      throw new Error(`Nonnegative integer arrival required for ${j.name}`);
    }
    if (!Number.isInteger(j.burst) || j.burst <= 0) {
      throw new Error(`Positive integer burst required for ${j.name}`);
    }
    if (j.priority !== undefined && !Number.isFinite(j.priority)) {
      throw new Error(`Finite priority required for ${j.name}`);
    }
  }

  const order = new Map(jobs.map((j, i) => [j.name, i]));
  const remaining = new Map(jobs.map((j) => [j.name, j.burst]));
  const colorByName = new Map(jobs.map((j) => [j.name, j.color || "bg-[#3F3F46] text-white border-[#3F3F46]"]));
  const priorityByName = new Map(jobs.map((j) => [j.name, j.priority ?? 0]));

  const starts = new Map();
  const completion = new Map();
  const unitNames = [];

  let current = null;
  let t = 0;
  let used = 0;
  const rrQueue = [];
  const admitted = new Set();

  const sortedByArrival = [...jobs].sort(
    (a, b) => a.arrival - b.arrival || order.get(a.name) - order.get(b.name)
  );

  const cmpBy = {
    fcfs: (a, b) => a.arrival - b.arrival || order.get(a.name) - order.get(b.name),
    sjf: (a, b) => a.burst - b.burst || a.arrival - b.arrival || order.get(a.name) - order.get(b.name),
    srtf: (a, b) =>
      remaining.get(a.name) - remaining.get(b.name) ||
      a.arrival - b.arrival ||
      order.get(a.name) - order.get(b.name),
    priority: (a, b) =>
      priorityByName.get(a.name) - priorityByName.get(b.name) ||
      a.arrival - b.arrival ||
      order.get(a.name) - order.get(b.name),
  };

  while (completion.size < jobs.length) {
    if (algo === "rr") {
      // Admit arrivals at current time BEFORE requeueing the unfinished task.
      for (const j of sortedByArrival) {
        if (j.arrival <= t && !admitted.has(j.name)) {
          rrQueue.push(j);
          admitted.add(j.name);
        }
      }
      if (current !== null && used >= quantum) {
        rrQueue.push(current);
        current = null;
        used = 0;
      }
      if (current === null && rrQueue.length > 0) {
        current = rrQueue.shift();
        used = 0;
      }
    } else {
      const available = jobs.filter((j) => j.arrival <= t && remaining.get(j.name) > 0);
      if (algo === "srtf" || algo === "priority" || current === null) {
        if (available.length > 0) {
          available.sort(cmpBy[algo]);
          current = available[0];
        } else {
          current = null;
        }
      }
    }

    if (current === null) {
      unitNames.push("IDLE");
      t += 1;
      continue;
    }

    const name = current.name;
    if (!starts.has(name)) {
      starts.set(name, t);
    }
    unitNames.push(name);
    const nextRem = remaining.get(name) - 1;
    remaining.set(name, nextRem);
    used += 1;
    t += 1;

    if (nextRem === 0) {
      completion.set(name, t);
      current = null;
      used = 0;
    }
  }

  const rows = jobs.map((j) => {
    const start = starts.get(j.name);
    const end = completion.get(j.name);
    const turnaround = end - j.arrival;
    return {
      name: j.name,
      arrival: j.arrival,
      burst: j.burst,
      priority: priorityByName.get(j.name),
      color: colorByName.get(j.name),
      start,
      completion: end,
      turnaround,
      waiting: turnaround - j.burst,
      response: start - j.arrival,
    };
  });

  const timeline = [];
  for (let i = 0; i < unitNames.length; i += 1) {
    const name = unitNames[i];
    if (timeline.length > 0 && timeline[timeline.length - 1][0] === name) {
      timeline[timeline.length - 1][2] = i + 1;
    } else {
      timeline.push([name, i, i + 1]);
    }
  }

  const unitTimeline = unitNames.map((name, time) => ({
    time,
    process: name,
    color:
      name === "IDLE"
        ? "bg-[#E5E5E5] text-[#555555] border-[#D4D4D8]"
        : colorByName.get(name),
  }));

  const avg = (field) => rows.reduce((acc, r) => acc + r[field], 0) / rows.length;
  const totalBurst = jobs.reduce((acc, j) => acc + j.burst, 0);

  return {
    algorithm: algo,
    quantum: algo === "rr" ? quantum : null,
    timeline,
    unitTimeline,
    rows,
    total: t,
    turnaround: avg("turnaround"),
    waiting: avg("waiting"),
    response: avg("response"),
    throughput: jobs.length / t,
    utilization: totalBurst / t,
  };
}

export function formatTimeline(timeline) {
  return timeline.map(([name, start, end]) => `${name}[${start},${end})`).join(", ");
}

export function formatAlgorithmLabel(algo, quantum = 2) {
  switch (normalizeAlgorithm(algo)) {
    case "fcfs":
      return "FCFS";
    case "sjf":
      return "SJF";
    case "srtf":
      return "SRTF";
    case "priority":
      return "Priority";
    case "rr":
      return `RR (q=${quantum})`;
    default:
      return algo;
  }
}

export function formatSingleResultReport(result) {
  const header = `Algorithm: ${formatAlgorithmLabel(result.algorithm, result.quantum ?? 2)} (discrete single-core teaching model; zero context-switch cost)`;
  const timelineLine = `  Timeline: ${formatTimeline(result.timeline)}`;
  const rowLines = result.rows.map(
    (r) =>
      `  ${r.name}: ST=${r.start}, CT=${r.completion}, TAT=${r.turnaround}, WT=${r.waiting}, RT=${r.response}`
  );
  const summary = `  Total=${result.total} units | Mean TAT=${result.turnaround.toFixed(2)}, WT=${result.waiting.toFixed(2)}, RT=${result.response.toFixed(2)} | Throughput=${result.throughput.toFixed(3)} jobs/unit | Utilization=${(result.utilization * 100).toFixed(1)}%`;
  return [header, timelineLine, ...rowLines, summary].join("\n");
}

export function formatBenchmarkReport(jobs = DEFAULT_OS_WORKLOAD, rrQuantum = 2) {
  const results = VALID_ALGORITHMS.map((algo) =>
    scheduleJobs(jobs, algo, algo === "rr" ? rrQuantum : 2)
  );
  const workloadDesc = jobs.map((j) => `${j.name}(${j.arrival},${j.burst},${j.priority ?? 0})`).join(", ");
  const lines = [
    "=== CPU SCHEDULING BENCHMARK REPORT (computed live from single engine) ===",
    `Workload (arrival,burst,priority; lower priority first): ${workloadDesc}`,
    "----------------------------------------------------------------------------",
    "Algorithm   Total   Mean TAT   Mean WT   Mean RT   Throughput   Utilization",
    "----------------------------------------------------------------------------",
    ...results.map((r) => {
      const label = formatAlgorithmLabel(r.algorithm, rrQuantum).padEnd(11, " ");
      const total = String(r.total).padEnd(7, " ");
      const tat = r.turnaround.toFixed(2).padEnd(10, " ");
      const wt = r.waiting.toFixed(2).padEnd(9, " ");
      const rt = r.response.toFixed(2).padEnd(9, " ");
      const tp = r.throughput.toFixed(3).padEnd(12, " ");
      const util = `${(r.utilization * 100).toFixed(1)}%`;
      return `${label} ${total} ${tat} ${wt} ${rt} ${tp} ${util}`;
    }),
    "----------------------------------------------------------------------------",
    "Note: Discrete teaching model (zero switch cost, no I/O); not Linux EEVDF.",
  ];
  return lines.join("\n");
}
