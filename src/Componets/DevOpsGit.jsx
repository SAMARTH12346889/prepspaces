import useModuleContent from "../hooks/useModuleContent";
import AccordionPanel from "./AccordionPanel";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Terminal,
  GitBranch,
  GitCommit,
  GitMerge,
  GitPullRequest,
  Tag,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Play,
  RotateCcw,
  Sliders,
  ChevronDown,
  ChevronUp,
  FileCode,
  Lock,
  Layers,
  Activity,
  History,
  Boxes,
  BookOpen,
  Check,
  Eye,
  Flame,
  Search,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { useSyncedTopic } from "../utils/navigation";
import { DevOpsPhase7Supplement } from "./DevOpsPhase7Widgets";

const PHASE7_DEVOPS_MOD_02_DATA = {
  "module": 2,
  "kicker": "Phase 7 Supplement · Module 02",
  "title": "See commit history, staging and merge conflicts",
  "liveDemo": {
    "href": "/devops-content/demos/02-git.html",
    "label": "Live Simulation: 02-git.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Stage a change, commit, branch, diverge, merge and resolve an explicit conflict. This supplement extends the existing course; it does not replace its theory, quizzes or existing exercises."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops02-architecture.svg",
      "alt": "See commit history, staging and merge conflicts: original illustrative diagram",
      "width": 1200,
      "height": 620,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original teaching visual; not vendor artwork, measured production data or an actual console."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Git history visualizer](/devops-content/demos/02-git.html). Synthetic data only; no system, cluster or cloud resource changes."
    },
    {
      "type": "p",
      "text": "**Download:** [Local DevOps engineering labs and instructions](/devops-content/fixtures/devops-learner-lab.zip)."
    },
    {
      "type": "h3",
      "text": "Git is a graph of snapshots, not a collection of filenames"
    },
    {
      "type": "p",
      "text": "A commit records a tree snapshot and parent references. A branch is a movable reference to a commit; HEAD typically points to the checked-out branch. The working tree holds edited files, the index contains the staged snapshot, and committing records that staged snapshot. Editing after staging does not automatically update the index. Remote repositories are separate; commit is local, and push/pull synchronize according to configured strategy and access."
    },
    {
      "type": "p",
      "text": "A fast-forward merge updates the target branch reference when its current tip is an ancestor of the source tip. No merge commit is necessary. When histories diverge, Git generally performs a three-way merge using the common ancestor and the two tip snapshots. If both edit the same content in incompatible ways, Git may require manual resolution. Rebase instead replays changes on another base and generally creates new commit identities; do not rewrite shared history without team agreement. A revert records a new inverse change rather than removing shared history."
    },
    {
      "type": "h3",
      "text": "Interactive Git conflict exercise"
    },
    {
      "type": "p",
      "text": "The original browser graph tracks a single training file with snapshots and commit parents. It uses identifiers C0, C1 rather than actual hashes and a simple conflict rule for divergent modifications; not Git's real line-level merge implementation."
    },
    {
      "type": "ol",
      "items": [
        "Create branch feature at C0 and switch to it.",
        "Edit file to \"feature change\", stage, commit C1. Switch to main.",
        "Edit to \"main change\", stage, commit C2. Now main and feature diverged from C0.",
        "Merge feature into main. The model reports a conflict because both branch tips changed the same training file differently.",
        "Type \"resolved both\" and resolve. C3 records C2 and C1 as parents. Check table and graph, rather than only the branch name.",
        "Reset and repeat without a main-side commit; the merge can fast-forward."
      ]
    },
    {
      "type": "p",
      "text": "An unstaged edit or a clean index must be considered before switching/merging. The model deliberately blocks switching with dirty state, while actual Git may permit safe switches in some cases."
    },
    {
      "type": "h3",
      "text": "Run real Git locally"
    },
    {
      "type": "p",
      "text": "The downloaded Bash script uses git init in a disposable directory, configures a local fictional identity, performs fast-forward and divergent conflicting merges, resolves the conflict, checks two parents and prints the real git log graph. No remote or real user credentials. Compare with the browser graph; actual hash values vary."
    },
    {
      "type": "h3",
      "text": "Interview checks"
    },
    {
      "type": "ul",
      "items": [
        "What is a conflict? **Answer:** Git cannot automatically reconcile changes under the selected merge strategy; resolve, review, stage and commit.",
        "Why is a file after git add not necessarily the same content that git commit records? **Answer:** Later edits may be unstaged.",
        "Explain rollback after a shared bad commit. **Answer:** Prefer a reviewable revert commit when appropriate; coordinate if data or dependent changes need separate recovery."
      ]
    },
    {
      "type": "h3",
      "text": "Demo screenshots"
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops02-lab.webp",
      "alt": "Git repository model with commit and branch state",
      "width": 1100,
      "height": 1230,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Git repository model with commit and branch state. Captured from the supplied interactive training model; not production telemetry."
    },
    {
      "type": "figure",
      "src": "/devops-content/assets/devops02-merge-conflict.webp",
      "alt": "Git model with unresolved merge conflict and two diverging histories",
      "width": 1100,
      "height": 1287,
      "badge": "Actual Standalone Lab Capture (Not Production Telemetry)",
      "caption": "Git model with unresolved merge conflict and two diverging histories. Captured from the supplied interactive training model; not production telemetry."
    }
  ],
  "downloads": [
    {
      "href": "/devops-content/fixtures/devops-learner-lab.zip",
      "label": "devops-learner-lab.zip"
    },
    {
      "href": "/devops-content/qa/engine-test-results.txt",
      "label": "qa/engine-test-results.txt"
    },
    {
      "href": "/devops-content/qa/browser-results.json",
      "label": "qa/browser-results.json"
    }
  ],
  "downloadNote": "Interactive lab runs purely in your browser using deterministic local fixtures (no real shell, host filesystem, container runtime, cluster, cloud credentials, or backend execution). Simulated outputs are educational models — not production telemetry or security certifications.",
  "qa": [],
  "references": [
    {
      "label": "Git branching and merging",
      "href": "https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging.html"
    }
  ]
};

export default function DevOpsGit() {
  const { data: moduleData, loading, error, reload } = useModuleContent("devops", "git");
  const navigate = useNavigate();

  // Navigation & UI State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'dag-lab' | 'conflict-lab' | 'pr-review' | 'mastery'
  const [openMasteryIndex, setOpenMasteryIndex] = useState(null);

  // =========================================================================
  // SIMULATOR 1: INTERACTIVE GIT DAG & HISTORY VISUALIZER
  // =========================================================================
  const initialCommits = [
    { id: "c1", hash: "a1b2c3d", message: "docs: add project README", branch: "main", parent: null },
    { id: "c2", hash: "4e5f6a7", message: "chore: ignore local and generated files", branch: "main", parent: "c1" },
    { id: "c3", hash: "8b9c0d1", message: "feat: add memory telemetry check", branch: "main", parent: "c2" },
  ];

  const [dagCommits, setDagCommits] = useState(initialCommits);
  const [activeBranch, setActiveBranch] = useState("main");
  const [branches, setBranches] = useState(["main", "feature/disk-check"]);
  const [tags, setTags] = useState([{ name: "v1.0.0", commitId: "c3" }]);
  const [dagLog, setDagLog] = useState([
    "Initialized git repository on main",
    "Committed c1: docs: add project README",
    "Committed c2: chore: ignore local and generated files",
    "Committed c3: feat: add memory telemetry check",
    "Tagged c3 as v1.0.0 (Release v1.0.0)",
  ]);

  const handleDagCommit = (customMsg) => {
    const newId = `c${dagCommits.length + 1}`;
    const randomHex = Math.random().toString(16).substring(2, 9);
    const parentCommit = dagCommits.filter((c) => c.branch === activeBranch).slice(-1)[0] || dagCommits.slice(-1)[0];
    const msg = customMsg || (activeBranch === "main" ? `feat: update system diagnostics [${newId}]` : `feat(disk): add configurable threshold [${newId}]`);

    const newCommit = {
      id: newId,
      hash: randomHex,
      message: msg,
      branch: activeBranch,
      parent: parentCommit ? parentCommit.id : null,
    };

    setDagCommits([...dagCommits, newCommit]);
    setDagLog((prev) => [`[${activeBranch}] commit ${randomHex} - "${msg}"`, ...prev.slice(0, 9)]);
  };

  const handleCreateBranch = (branchName) => {
    if (!branches.includes(branchName)) {
      setBranches([...branches, branchName]);
      setActiveBranch(branchName);
      setDagLog((prev) => [`Switched to new branch '${branchName}' (HEAD -> ${branchName})`, ...prev.slice(0, 9)]);
    }
  };

  const handleSwitchBranch = (branchName) => {
    setActiveBranch(branchName);
    setDagLog((prev) => [`Switched to branch '${branchName}'`, ...prev.slice(0, 9)]);
  };

  const handleMergeFeature = () => {
    if (activeBranch !== "main") {
      setDagLog((prev) => ["Error: Must be on main branch to merge a feature branch.", ...prev.slice(0, 9)]);
      return;
    }
    const featureCommits = dagCommits.filter((c) => c.branch !== "main");
    if (featureCommits.length === 0) {
      setDagLog((prev) => ["No unmerged feature commits found.", ...prev.slice(0, 9)]);
      return;
    }

    const newId = `c${dagCommits.length + 1}`;
    const randomHex = Math.random().toString(16).substring(2, 9);
    const mergeCommit = {
      id: newId,
      hash: randomHex,
      message: `Merge branch 'feature/disk-check' into main`,
      branch: "main",
      parent: "c3", // multi-parent in DAG representation
      isMerge: true,
    };

    setDagCommits([...dagCommits, mergeCommit]);
    setDagLog((prev) => [
      `Integrated feature branch via 3-way merge commit ${randomHex}. main is now at ${randomHex}`,
      ...prev.slice(0, 9),
    ]);
  };

  const handleRebase = () => {
    if (activeBranch === "main") {
      setDagLog((prev) => ["Error: Cannot rebase main onto feature branch. Switch to feature branch first.", ...prev.slice(0, 9)]);
      return;
    }
    setDagLog((prev) => [
      `Replaying commits of '${activeBranch}' onto tip of 'main'... (Commit SHAs recalculated)`,
      `Linear history preserved. No merge commit created.`,
      ...prev.slice(0, 9),
    ]);
  };

  const handleAddTag = (tagName) => {
    const currentTip = dagCommits.filter((c) => c.branch === activeBranch).slice(-1)[0] || dagCommits.slice(-1)[0];
    if (currentTip) {
      setTags([...tags.filter((t) => t.name !== tagName), { name: tagName, commitId: currentTip.id }]);
      setDagLog((prev) => [`Created annotated tag '${tagName}' pointing to ${currentTip.hash}`, ...prev.slice(0, 9)]);
    }
  };

  const handleResetDag = () => {
    setDagCommits(initialCommits);
    setActiveBranch("main");
    setBranches(["main", "feature/disk-check"]);
    setTags([{ name: "v1.0.0", commitId: "c3" }]);
    setDagLog(["Reset DAG visualizer to initial state"]);
  };

  // =========================================================================
  // SIMULATOR 2: INTERACTIVE MERGE CONFLICT RESOLUTION SANDBOX
  // =========================================================================
  const rawConflictCode = `#!/usr/bin/env bash
# linux-admin.sh - System Health Check

check_disk() {
<<<<<<< HEAD
    # Production main branch: Hardcoded 80% warning threshold
    local THRESHOLD=80
    echo "Evaluating disk root filesystem against default threshold of 80%..."
=======
    # feature/configurable-threshold branch: Environment override
    local THRESHOLD="\${DISK_ALERT_THRESHOLD:-85}"
    echo "Evaluating disk root filesystem against dynamic threshold of \${THRESHOLD}%..."
>>>>>>> feature/configurable-threshold
    local USAGE=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
    if [ "$USAGE" -ge "$THRESHOLD" ]; then
        echo "[CRITICAL] Disk usage is at \${USAGE}% (Exceeds \${THRESHOLD}%)"
        return 1
    fi
    echo "[OK] Disk usage is at \${USAGE}%"
    return 0
}`;

  const [conflictEditorContent, setConflictEditorContent] = useState(rawConflictCode);
  const [conflictStatus, setConflictStatus] = useState("unresolved"); // 'unresolved' | 'resolved' | 'aborted'
  const [conflictFeedback, setConflictFeedback] = useState(null);

  const handleAcceptHead = () => {
    const resolved = `#!/usr/bin/env bash
# linux-admin.sh - System Health Check

check_disk() {
    # Production main branch: Hardcoded 80% warning threshold
    local THRESHOLD=80
    echo "Evaluating disk root filesystem against default threshold of 80%..."
    local USAGE=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
    if [ "$USAGE" -ge "$THRESHOLD" ]; then
        echo "[CRITICAL] Disk usage is at \${USAGE}% (Exceeds \${THRESHOLD}%)"
        return 1
    fi
    echo "[OK] Disk usage is at \${USAGE}%"
    return 0
}`;
    setConflictEditorContent(resolved);
  };

  const handleAcceptIncoming = () => {
    const resolved = `#!/usr/bin/env bash
# linux-admin.sh - System Health Check

check_disk() {
    # feature/configurable-threshold branch: Environment override
    local THRESHOLD="\${DISK_ALERT_THRESHOLD:-85}"
    echo "Evaluating disk root filesystem against dynamic threshold of \${THRESHOLD}%..."
    local USAGE=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
    if [ "$USAGE" -ge "$THRESHOLD" ]; then
        echo "[CRITICAL] Disk usage is at \${USAGE}% (Exceeds \${THRESHOLD}%)"
        return 1
    fi
    echo "[OK] Disk usage is at \${USAGE}%"
    return 0
}`;
    setConflictEditorContent(resolved);
  };

  const handleAcceptCombined = () => {
    const resolved = `#!/usr/bin/env bash
# linux-admin.sh - System Health Check

check_disk() {
    # SRE Best Practice: Configurable threshold with safe 80% default fallback
    local THRESHOLD="\${DISK_ALERT_THRESHOLD:-80}"
    echo "Evaluating disk root filesystem against threshold of \${THRESHOLD}%..."
    local USAGE=$(df / | awk 'NR==2 {print $5}' | tr -d '%')
    if [ "$USAGE" -ge "$THRESHOLD" ]; then
        echo "[CRITICAL] Disk usage is at \${USAGE}% (Exceeds \${THRESHOLD}%)"
        return 1
    fi
    echo "[OK] Disk usage is at \${USAGE}%"
    return 0
}`;
    setConflictEditorContent(resolved);
  };

  const handleVerifyConflictResolution = () => {
    if (
      conflictEditorContent.includes("<<<<<<<") ||
      conflictEditorContent.includes("=======") ||
      conflictEditorContent.includes(">>>>>>>")
    ) {
      setConflictFeedback({
        type: "error",
        msg: "Git syntax check failed! Unresolved conflict markers (<<<<<<<, =======, >>>>>>>) still exist in the file. Delete all conflict markers before staging.",
      });
      return;
    }

    setConflictStatus("resolved");
    setConflictFeedback({
      type: "success",
      msg: "Conflict cleanly resolved! All markers stripped. Ready to execute: git add linux-admin.sh && git commit (or git merge --continue). Tests pass cleanly.",
    });
  };

  const handleAbortMerge = () => {
    setConflictEditorContent(rawConflictCode);
    setConflictStatus("aborted");
    setConflictFeedback({
      type: "warning",
      msg: "Merge cleanly aborted via 'git merge --abort'. Working tree restored to pre-merge commit state.",
    });
  };

  // =========================================================================
  // SIMULATOR 3: CODE REVIEW & PRODUCTION RISK TRIAGE GAMEDAY
  // =========================================================================
  const prScenarios = [
    {
      id: "pr-1",
      prTitle: "PR #14: Add automated remediation loop for dead services",
      author: "alex-dev (Junior DevOps Engineer)",
      targetBranch: "main",
      sourceBranch: "feature/auto-heal-services",
      diffSnippet: `+ # Auto-restart loop
+ while true; do
+   if ! systemctl is-active --quiet nginx; then
+     echo "[ALERT] Nginx is down! Restarting immediately..."
+     systemctl restart nginx
+   fi
+   sleep 1
+ done`,
      riskSummary: "Bash infinite loop restarting a failing service every 1 second without backoff or limits.",
      question: "As an SRE Senior Reviewer following Google Engineering practices, what is your review decision?",
      options: [
        {
          id: "opt-a",
          label: "Approve and Merge: It keeps Nginx running at all times automatically.",
          correct: false,
          explanation: "Dangerous in production! If Nginx is crashing due to a bad config or port conflict, restarting it every second creates a CPU storm, masks the crash loop, and prevents maintenance downtime."
        },
        {
          id: "opt-b",
          label: "Request Changes: Keep script read-only by default, rely on systemd Restart=always with RestartSec=5s, or add rate-limiting/circuit breakers.",
          correct: true,
          explanation: "Correct! SRE review doctrine requires read-only defaults. Process supervision belongs in systemd unit files with exponential backoff, not ad-hoc unconstrained while-loops in bash scripts."
        },
        {
          id: "opt-c",
          label: "Approve with Nit: Ask to change sleep 1 to sleep 2.",
          correct: false,
          explanation: "Insufficient. A 2-second sleep does not fix the architectural flaw of bypassing systemd supervision."
        }
      ]
    },
    {
      id: "pr-2",
      prTitle: "PR #15: Add cloud backup upload script",
      author: "sam-cloud (Cloud Engineer)",
      targetBranch: "main",
      sourceBranch: "feature/s3-backup",
      diffSnippet: `Commit 1: "feat: add s3 backup script"
+ export AWS_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
+ export AWS_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
+ aws s3 sync /var/backups s3://corp-ops-backups/

Commit 2: "chore: remove secrets and add to .gitignore"
- export AWS_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
- export AWS_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
+ # Read from environment variables
+ aws s3 sync /var/backups s3://corp-ops-backups/`,
      riskSummary: "AWS credentials were committed to repository history in Commit 1, then deleted in Commit 2.",
      question: "The author claims .gitignore now excludes .env and the secret is deleted. How should you respond?",
      options: [
        {
          id: "opt-a",
          label: "Approve: The secret is deleted from the latest commit so it is no longer visible in the working tree.",
          correct: false,
          explanation: "Catastrophic misconception! Git preserves full immutable snapshot history. Anyone cloning the repo or inspecting 'git log -p' or commit 1 can read the cleartext AWS Secret Key."
        },
        {
          id: "opt-b",
          label: "Block PR & Trigger Security Incident: Immediately revoke/rotate the AWS IAM key, inspect AWS CloudTrail for unauthorized usage, and scrub git history via git-filter-repo.",
          correct: true,
          explanation: "Authoritative security doctrine: A secret once committed to git must be assumed compromised. Deleting it in a later commit is completely ineffective. Immediate revocation & rotation is mandatory."
        },
        {
          id: "opt-c",
          label: "Ask author to rebase and squash both commits into one.",
          correct: false,
          explanation: "While squashing cleans local history, if this branch was pushed to GitHub remote, the commit may already be cached, indexed, or cloned. Key revocation is always step #1."
        }
      ]
    },
    {
      id: "pr-3",
      prTitle: "PR #16: Modernize CLI flags for Linux administration toolkit",
      author: "jordan-dev (Tools Engineer)",
      targetBranch: "main",
      sourceBranch: "refactor/cli-flags",
      diffSnippet: `- ./linux-admin.sh --check-disk --threshold 80
+ ./linux-admin.sh -d -t 80
- # Note: Long flags --check-disk and --threshold have been deleted.`,
      riskSummary: "Existing CLI flags were deleted and replaced with short options without backward compatibility.",
      question: "According to Semantic Versioning 2.0.0, what release tag must this change require if merged?",
      options: [
        {
          id: "opt-a",
          label: "Increment PATCH (e.g., v1.0.1) because it is a simple syntax cleanup.",
          correct: false,
          explanation: "PATCH is strictly reserved for backward-compatible bug fixes that do not modify the public API."
        },
        {
          id: "opt-b",
          label: "Increment MINOR (e.g., v1.1.0) because new flags were added.",
          correct: false,
          explanation: "MINOR requires backward compatibility. If existing automated cron jobs calling '--check-disk' break, it is not backward compatible."
        },
        {
          id: "opt-c",
          label: "Increment MAJOR (e.g., v2.0.0) because removing documented flags breaks existing automation and consumers of the public CLI API.",
          correct: true,
          explanation: "Exact SemVer requirement: Removing or renaming documented public interfaces/flags is a breaking change requiring a MAJOR version increment (or maintaining deprecated alias flags)."
        }
      ]
    },
    {
      id: "pr-4",
      prTitle: "PR #17: Force-pushed rebase on shared staging branch",
      author: "pat-ops (Infra Engineer)",
      targetBranch: "staging",
      sourceBranch: "staging",
      diffSnippet: `[remote rejected] staging -> staging (non-fast-forward)
$ git push --force origin staging
-> Forced update successful. Replaced 14 commits with rebased SHAs.`,
      riskSummary: "Force-pushing a rebased branch to a shared environment where 5 other engineers are actively collaborating.",
      question: "Why does the SRE engineering doctrine strictly prohibit git push --force on shared branches?",
      options: [
        {
          id: "opt-a",
          label: "It breaks Git servers permanently and requires reinstalling git on GitHub.",
          correct: false,
          explanation: "GitHub handles force-pushes natively, but downstream developers' local repositories will suffer divergent history conflicts."
        },
        {
          id: "opt-b",
          label: "Rebasing recalculates commit hashes; force-pushing overwrites the remote graph, causing colleagues' local branches to diverge and risking silent code loss.",
          correct: true,
          explanation: "Correct! Rewriting published history forces collaborators to reconcile divergent DAG histories. Work based on overwritten commits can be silently lost during careless merges."
        },
        {
          id: "opt-c",
          label: "Force-pushing converts all text files to binary blobs.",
          correct: false,
          explanation: "Force-push only moves remote reference pointers; it does not change file serialization."
        }
      ]
    }
  ];

  const [selectedPrIndex, setSelectedPrIndex] = useState(0);
  const [prDecisions, setPrDecisions] = useState({});

  const handlePrDecision = (prId, optionId) => {
    setPrDecisions((prev) => ({ ...prev, [prId]: optionId }));
  };

  // =========================================================================
  // TOPIC CURRICULUM DATA (10 COMPREHENSIVE TOPICS)
  // =========================================================================
  const topics = moduleData?.topics || [];
  const currentTopic = topics[selectedTopic] || topics[0] || {};

  // =========================================================================
  // MASTERY ASSESSMENT QUESTIONS (12 IN-DEPTH QUESTIONS)
  // =========================================================================
  const masteryQuestions = moduleData?.quiz || [];

    if (loading) {
    return <ModuleLoadingSkeleton track="devops" currentModuleId="git" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="devops" currentModuleId="git" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased selection:bg-[#111111] selection:text-white">
      {/* Background ambient lighting */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        {/* TOP NAVIGATION & MODULE SWITCHER */}
        <ModuleNav
          track="devops"
          currentModuleId="git"
        />

        {/* HERO SECTION */}
        <div className="rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-10 mb-10">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 text-xs font-bold text-[#555555] mb-3">
              <GitPullRequest size={14} />
              <span>University-Informed Engineering Workflow & Version Control</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#111111] leading-tight">
              Module 2 — Git & Engineering Workflow
            </h1>
            <p className="mt-4 text-base sm:text-lg text-[#555555] leading-relaxed font-sans">
              Every important change should be <strong className="text-[#111111] font-semibold">traceable</strong>,{" "}
              <strong className="text-[#111111] font-semibold">reviewable</strong>,{" "}
              <strong className="text-[#111111] font-semibold">testable</strong>, and{" "}
              <strong className="text-[#111111] font-semibold">recoverable</strong>. Grounded in university coursework
              from <span className="font-semibold text-[#111111]">MIT (6.005)</span>,{" "}
              <span className="font-semibold text-[#111111]">Stanford (CS107/CS194)</span>,{" "}
              <span className="font-semibold text-[#111111]">Cambridge</span>, Google Engineering Practices, and SemVer 2.0.0.
            </p>
          </div>

          {/* TAB BAR NAVIGATION */}
          <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E5E5E5] pb-3">
            {[
              { id: "theory", label: "Curriculum & Theory (10 Topics)", icon: BookOpen },
              { id: "dag-lab", label: "Lab 1: Interactive Git DAG Visualizer", icon: GitCommit },
              { id: "conflict-lab", label: "Lab 2: Merge Conflict Sandbox", icon: GitMerge },
              { id: "pr-review", label: "Lab 3: SRE Code Review GameDay", icon: Eye },
              { id: "mastery", label: "Mastery Assessment (12 Questions)", icon: ShieldCheck },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? "bg-[#111111] text-white"
                      : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]/80 border border-[#E5E5E5]"
                  }`}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =================================================================== */}
        {/* TAB 1: THEORY & CURRICULUM TOPICS (10 TOPICS)                       */}
        {/* =================================================================== */}
        {activeTab === "theory" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
            {/* LEFT TOPIC SELECTOR */}
            <div className="lg:col-span-4 space-y-2.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#6B6B6B] px-2 block">
                Syllabus Topics
              </span>
              {topics.map((t, idx) => {
                const isSelected = selectedTopic === idx;
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTopic(idx)}
                    className={`w-full text-left p-4 rounded-xl transition-all border ${
                      isSelected
                        ? "bg-[#111111] text-white border-[#27272a] shadow-stone-900/10"
                        : "bg-white text-[#111111] border-[#E5E5E5]/80 hover:bg-white hover:border-[#E5E5E5]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`font-mono text-xs font-bold ${
                          isSelected ? "text-[#C2410C]" : "text-[#555555]"
                        }`}
                      >
                        Topic {t.number}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                          isSelected
                            ? "bg-white/10 text-neutral-300"
                            : "bg-[#F4F4F5] text-[#555555] border border-[#E5E5E5]"
                        }`}
                      >
                        {t.badge}
                      </span>
                    </div>
                    <div className="font-bold text-sm leading-snug">{t.title}</div>
                  </button>
                );
              })}
            </div>

            {/* RIGHT DETAIL VIEW */}
            <div className="lg:col-span-8 space-y-6">
              <div className="rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#E5E5E5]">
                  <div>
                    <span className="font-mono text-xs font-bold uppercase text-[#C2410C] tracking-wider">
                      Topic {currentTopic?.number}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-1">
                      {currentTopic?.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-bold bg-[#F4F4F5] text-[#555555] border border-[#E5E5E5] px-3 py-1 rounded-full">
                    {currentTopic?.badge}
                  </span>
                </div>

                <p className="mt-5 text-sm sm:text-base text-[#555555] leading-relaxed font-sans bg-[#FAFAFA] p-4 rounded-xl border border-[#E5E5E5]">
                  {currentTopic?.summary}
                </p>

                {/* Subsections */}
                <div className="mt-8 space-y-6">
                  {currentTopic?.details?.map((detail, dIdx) => (
                    <div key={dIdx} className="border-l-2 border-[#111111] pl-4 py-1">
                      <h3 className="text-base font-bold text-[#111111]">{detail.heading}</h3>
                      <p className="mt-2 text-xs sm:text-sm text-[#555555] leading-relaxed whitespace-pre-line font-sans">
                        {detail.body}
                      </p>
                    </div>
                  ))}
                </div>

                {/* CODE DEMONSTRATION SNIPPET */}
                <div className="mt-8">
                  <div className="flex items-center justify-between bg-[#111111] text-neutral-300 px-4 py-2 rounded-t-xl text-xs font-mono">
                    <span className="flex items-center gap-2">
                      <Terminal size={14} className="text-[#C2410C]" />
                      Production Git CLI Reference
                    </span>
                    <span className="text-[10px] text-neutral-400">bash / zsh</span>
                  </div>
                  <pre className="p-4 bg-[#111111] text-neutral-100 text-xs font-mono rounded-b-xl overflow-x-auto border-t border-[#111111] leading-relaxed">
                    <code>{currentTopic?.codeSnippet}</code>
                  </pre>
                </div>
              </div>

              {/* NEXT / PREV BUTTONS */}
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={selectedTopic === 0}
                  onClick={() => setSelectedTopic(selectedTopic - 1)}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-bold text-[#555555] hover:bg-[#FAFAFA] disabled:opacity-40 transition"
                >
                  <ArrowLeft size={14} /> Previous Topic
                </button>
                <button
                  disabled={selectedTopic === topics.length - 1}
                  onClick={() => setSelectedTopic(selectedTopic + 1)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white hover:bg-[#111111] disabled:opacity-40 transition"
                >
                  Next Topic <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: LAB 1 - INTERACTIVE GIT DAG & HISTORY VISUALIZER             */}
        {/* =================================================================== */}
        {activeTab === "dag-lab" && (
          <div className="rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-10 mb-16 space-y-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 text-xs font-bold text-[#555555] mb-2">
                <GitCommit size={14} />
                <span>Lab 1: Directed Acyclic Graph (DAG) Engine</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111]">
                Interactive Git DAG & History Visualizer
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#555555] leading-relaxed">
                As taught in <strong className="text-[#111111] font-semibold">MIT 6.005</strong>, Git history is not a
                collection of loose files, but a Directed Acyclic Graph of immutable commit snapshots. Experience how
                branches (pointers), commits, merges, and tags evolve in real time.
              </p>
            </div>

            {/* CONTROLS TOOLBAR */}
            <div className="bg-[#FAFAFA] border border-[#E5E5E5] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-[#6B6B6B]">Active Branch (HEAD):</span>
                  <div className="flex gap-2">
                    {branches.map((b) => (
                      <button
                        key={b}
                        onClick={() => handleSwitchBranch(b)}
                        className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition ${
                          activeBranch === b
                            ? "bg-[#111111] text-white"
                            : "bg-white text-[#555555] border border-[#D4D4D8] hover:bg-[#F4F4F5]"
                        }`}
                      >
                        {activeBranch === b ? `* ${b}` : b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResetDag}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D4D4D8] bg-white text-xs font-bold text-[#555555] hover:bg-[#F4F4F5] transition"
                  >
                    <RotateCcw size={12} />
                    <span>Reset DAG</span>
                  </button>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E5E5E5]">
                <button
                  onClick={() => handleDagCommit()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] text-white text-xs font-mono font-bold hover:bg-[#262626] transition"
                >
                  <GitCommit size={14} className="text-[#C2410C]" />
                  <span>git commit -m "..."</span>
                </button>
                <button
                  onClick={() => handleCreateBranch("feature/disk-check")}
                  disabled={branches.includes("feature/disk-check")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#D4D4D8] text-[#111111] text-xs font-mono font-bold hover:bg-[#F4F4F5] disabled:opacity-40 transition"
                >
                  <GitBranch size={14} className="text-[#C2410C]" />
                  <span>git switch -c feature/disk-check</span>
                </button>
                <button
                  onClick={handleMergeFeature}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] text-white text-xs font-mono font-bold hover:bg-[#111111] transition"
                >
                  <GitMerge size={14} />
                  <span>git merge feature/disk-check</span>
                </button>
                <button
                  onClick={handleRebase}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#D4D4D8] text-[#111111] text-xs font-mono font-bold hover:bg-[#F4F4F5] transition"
                >
                  <Sliders size={14} className="text-amber-600" />
                  <span>git rebase origin/main</span>
                </button>
                <button
                  onClick={() => handleAddTag(`v1.1.${dagCommits.length}`)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#D4D4D8] text-[#111111] text-xs font-mono font-bold hover:bg-[#F4F4F5] transition"
                >
                  <Tag size={14} className="text-emerald-600" />
                  <span>git tag -a v1.1.{dagCommits.length}</span>
                </button>
              </div>
            </div>

            {/* VISUAL DAG DISPLAY */}
            <div className="rounded-xl border border-[#27272a] bg-[#111111] p-6 text-white space-y-6">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 border-b border-[#111111] pb-3">
                <span className="flex items-center gap-2">
                  <Activity size={14} className="text-[#C2410C]" />
                  Commit Graph Topological View
                </span>
                <span>{dagCommits.length} Snapshots in Graph</span>
              </div>

              {/* Commit Nodes Visualizer */}
              <div className="overflow-x-auto py-4">
                <div className="flex items-center gap-4 min-w-[600px]">
                  {dagCommits.map((c, i) => {
                    const isHead = (c.branch === activeBranch && i === dagCommits.length - 1) || (activeBranch === "main" && c.branch === "main" && i === dagCommits.filter(x => x.branch === "main").slice(-1)[0]?.id);
                    const tagObj = tags.find((t) => t.commitId === c.id);
                    const isMerge = c.isMerge;

                    return (
                      <div key={c.id} className="flex items-center gap-3">
                        <div
                          className={`relative rounded-xl p-3 border text-xs font-mono min-w-[170px] transition-all ${
                            c.branch === "main"
                              ? "bg-[#111111] border-[#3F3F46] text-neutral-200"
                              : "bg-[#111111] border-[#111111] text-[#6B6B6B]"
                          }`}
                        >
                          {/* HEAD pointer badge */}
                          {c.branch === activeBranch && (
                            <span className="absolute -top-3 left-2 bg-[#111111] text-white font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                              HEAD -&gt; {activeBranch}
                            </span>
                          )}

                          {/* Tag badge */}
                          {tagObj && (
                            <span className="absolute -bottom-2.5 right-2 bg-emerald-600 text-white font-bold text-[9px] px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Tag size={10} /> {tagObj.name}
                            </span>
                          )}

                          <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-neutral-400">
                            <span className="text-[#C2410C]">[{c.hash}]</span>
                            <span className="text-[10px] text-[#6B6B6B]">{c.branch}</span>
                          </div>
                          <div className="mt-1 text-xs font-semibold truncate text-white">
                            {c.message}
                          </div>
                          {isMerge && (
                            <span className="inline-block mt-1 text-[10px] text-amber-400 font-bold">
                              ★ 3-Way Merge
                            </span>
                          )}
                        </div>

                        {i < dagCommits.length - 1 && (
                          <div className="text-[#555555] font-bold text-lg select-none">
                            →
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* TERMINAL ACTION LOG */}
              <div className="rounded-xl bg-black/60 p-4 font-mono text-xs text-neutral-300 space-y-1 border border-[#111111]">
                <span className="text-[10px] uppercase font-bold text-[#6B6B6B] block mb-1">
                  Git Engine Command Execution Log:
                </span>
                {dagLog.map((logLine, lIdx) => (
                  <div key={lIdx} className="text-neutral-400 flex items-start gap-2">
                    <span className="text-[#C2410C] select-none">$</span>
                    <span className={lIdx === 0 ? "text-emerald-400 font-bold" : ""}>{logLine}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: LAB 2 - INTERACTIVE MERGE CONFLICT RESOLUTION SANDBOX        */}
        {/* =================================================================== */}
        {activeTab === "conflict-lab" && (
          <div className="rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-10 mb-16 space-y-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 text-xs font-bold text-[#555555] mb-2">
                <GitMerge size={14} />
                <span>Lab 2: Conflict Mechanics & Remediation</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111]">
                Merge Conflict Resolution Sandbox
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#555555] leading-relaxed">
                When two branches modify the same line concurrently, Git halts and inserts conflict markers:{" "}
                <code className="bg-[#F4F4F5] px-1 py-0.5 rounded text-[#C2410C] font-mono">&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD</code>,{" "}
                <code className="bg-[#F4F4F5] px-1 py-0.5 rounded text-[#555555] font-mono">=======</code>, and{" "}
                <code className="bg-[#F4F4F5] px-1 py-0.5 rounded text-[#111111] font-mono">&gt;&gt;&gt;&gt;&gt;&gt;&gt; feature</code>.
                Learn to systematically resolve conflicts, eliminate markers, and verify syntax.
              </p>
            </div>

            {/* PRESET RESOLUTION ACTIONS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                onClick={handleAcceptHead}
                className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-left transition"
              >
                <div className="font-bold text-xs text-[#111111] flex items-center gap-1.5">
                  <Check size={14} className="text-[#C2410C]" />
                  <span>Accept Current (HEAD)</span>
                </div>
                <p className="text-[11px] text-[#555555] mt-1">
                  Keeps production main's hardcoded 80% threshold check.
                </p>
              </button>

              <button
                onClick={handleAcceptIncoming}
                className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#F4F4F5] text-left transition"
              >
                <div className="font-bold text-xs text-[#111111] flex items-center gap-1.5">
                  <Check size={14} className="text-[#111111]" />
                  <span>Accept Incoming (Feature)</span>
                </div>
                <p className="text-[11px] text-[#555555] mt-1">
                  Adopts dynamic environment variable override with 85% fallback.
                </p>
              </button>

              <button
                onClick={handleAcceptCombined}
                className="p-4 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] hover:bg-[#F4F4F5] text-left transition"
              >
                <div className="font-bold text-xs text-[#111111] flex items-center gap-1.5">
                  <Sparkles size={14} className="text-[#C2410C]" />
                  <span>Accept SRE Best Practice</span>
                </div>
                <p className="text-[11px] text-[#111111] mt-1">
                  Combines both: dynamic env override with safe 80% production default.
                </p>
              </button>
            </div>

            {/* CODE EDITOR CONTAINER */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-[#555555]">
                <span className="font-bold text-[#111111] flex items-center gap-2">
                  <FileCode size={14} className="text-[#C2410C]" />
                  File: linux-admin-toolkit/linux-admin.sh (In Conflict)
                </span>
                <span className="text-[11px] text-[#555555]">You can edit the code directly below</span>
              </div>

              <textarea
                value={conflictEditorContent}
                onChange={(e) => setConflictEditorContent(e.target.value)}
                rows={18}
                className="w-full rounded-xl border border-[#3F3F46] bg-[#111111] p-5 font-mono text-xs text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#111111]/15 leading-relaxed"
                spellCheck="false"
              />

              {/* VALIDATION & VERIFY BUTTONS */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleVerifyConflictResolution}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition"
                  >
                    <CheckCircle2 size={16} />
                    <span>Verify Resolution & Complete Merge (git merge --continue)</span>
                  </button>
                  <button
                    onClick={handleAbortMerge}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#D4D4D8] bg-white px-4 py-2.5 text-xs font-bold text-[#555555] hover:bg-[#F4F4F5] transition"
                  >
                    <RotateCcw size={14} />
                    <span>Abort Merge (git merge --abort)</span>
                  </button>
                </div>
              </div>

              {/* FEEDBACK STATUS */}
              {conflictFeedback && (
                <div
                  className={`mt-4 p-4 rounded-xl border text-xs sm:text-sm font-sans flex items-start gap-3 ${
                    conflictFeedback.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : conflictFeedback.type === "error"
                      ? "bg-rose-50 border-rose-200 text-rose-800"
                      : "bg-amber-50 border-amber-200 text-amber-800"
                  }`}
                >
                  {conflictFeedback.type === "success" ? (
                    <CheckCircle2 size={18} className="shrink-0 text-emerald-600 mt-0.5" />
                  ) : (
                    <AlertTriangle size={18} className="shrink-0 text-rose-600 mt-0.5" />
                  )}
                  <div>
                    <span className="font-bold block mb-0.5">
                      {conflictFeedback.type === "success" ? "Verification Succeeded" : "Conflict Notice"}
                    </span>
                    {conflictFeedback.msg}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: LAB 3 - SRE CODE REVIEW & PRODUCTION RISK TRIAGE GAMEDAY     */}
        {/* =================================================================== */}
        {activeTab === "pr-review" && (
          <div className="rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-10 mb-16 space-y-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 text-xs font-bold text-[#555555] mb-2">
                <Eye size={14} />
                <span>Lab 3: Google-Grade Peer Code Review</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111]">
                SRE Code Review & Production Risk Triage GameDay
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#555555] leading-relaxed">
                As detailed in <strong className="text-[#111111] font-semibold">Google's Engineering Practices</strong>,
                code review is the primary defense against production outages, secret leaks, and breaking changes.
                Evaluate 4 real-world Pull Requests and make the professional engineering decision.
              </p>
            </div>

            {/* SCENARIO SELECTOR */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {prScenarios.map((sc, sIdx) => {
                const isSelected = selectedPrIndex === sIdx;
                const isDecided = prDecisions[sc.id] !== undefined;
                return (
                  <button
                    key={sc.id}
                    onClick={() => setSelectedPrIndex(sIdx)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? "bg-[#111111] text-white border-[#111111]"
                        : "bg-[#FAFAFA] border-[#E5E5E5] text-[#111111] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                      <span className={isSelected ? "text-[#C2410C] font-bold" : "text-[#6B6B6B] font-bold"}>
                        Case #{sIdx + 1}
                      </span>
                      {isDecided && (
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-bold">
                          Reviewed
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-xs truncate">{sc.prTitle}</div>
                  </button>
                );
              })}
            </div>

            {/* ACTIVE PR REVIEW CARD */}
            {(() => {
              const currentPr = prScenarios[selectedPrIndex];
              const decision = prDecisions[currentPr.id];

              return (
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50 p-6 sm:p-8 space-y-6">
                  {/* PR Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E5E5]">
                    <div>
                      <div className="flex items-center gap-2">
                        <GitPullRequest size={16} className="text-[#C2410C]" />
                        <h3 className="text-lg font-bold text-[#111111]">{currentPr.prTitle}</h3>
                      </div>
                      <span className="text-xs text-[#6B6B6B] font-mono mt-1 block">
                        Author: {currentPr.author} • Target: <span className="font-bold text-[#111111]">{currentPr.targetBranch}</span> ← Source:{" "}
                        <span className="font-bold text-[#111111]">{currentPr.sourceBranch}</span>
                      </span>
                    </div>
                    <span className="text-xs font-mono font-bold bg-amber-100 text-amber-900 border border-amber-300 px-3 py-1 rounded-full">
                      Risk: {currentPr.riskSummary}
                    </span>
                  </div>

                  {/* PR Diff Preview */}
                  <div>
                    <span className="text-xs font-mono font-bold uppercase text-[#6B6B6B] block mb-2">
                      Pull Request Changes (Unified Diff):
                    </span>
                    <pre className="p-4 rounded-xl bg-[#111111] text-xs font-mono overflow-x-auto text-neutral-200 border border-[#111111] leading-relaxed">
                      <code>{currentPr.diffSnippet}</code>
                    </pre>
                  </div>

                  {/* Question & Options */}
                  <div className="space-y-4 pt-2">
                    <span className="text-sm font-bold text-[#111111] block">
                      {currentPr.question}
                    </span>

                    <div className="space-y-2.5">
                      {currentPr.options.map((opt) => {
                        const isChosen = decision === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => handlePrDecision(currentPr.id, opt.id)}
                            className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm font-sans transition-all ${
                              isChosen
                                ? opt.correct
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                                  : "bg-rose-50 border-rose-300 text-rose-900"
                                : "bg-white border-[#E5E5E5] text-[#111111] hover:bg-[#F4F4F5]"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold font-mono ${
                                  isChosen
                                    ? opt.correct
                                      ? "bg-emerald-600 text-white border-emerald-600"
                                      : "bg-rose-600 text-white border-rose-600"
                                    : "border-[#D4D4D8] text-[#6B6B6B] bg-[#FAFAFA]"
                                }`}
                              >
                                {opt.id.slice(-1).toUpperCase()}
                              </span>
                              <div className="space-y-1">
                                <span className="font-semibold block">{opt.label}</span>
                                {isChosen && (
                                  <p
                                    className={`text-xs mt-2 pt-2 border-t leading-relaxed ${
                                      opt.correct
                                        ? "border-emerald-200 text-emerald-800 font-sans"
                                        : "border-rose-200 text-rose-800 font-sans"
                                    }`}
                                  >
                                    <strong className="font-bold">
                                      {opt.correct ? "✓ SRE Approval Justification: " : "✗ Production Risk: "}
                                    </strong>
                                    {opt.explanation}
                                  </p>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 5: MASTERY ASSESSMENT (12 ARCHITECTURAL QUESTIONS)              */}
        {/* =================================================================== */}
        {activeTab === "mastery" && (
          <div className="rounded-xl border border-[#E5E5E5]/80 bg-white p-6 sm:p-10 mb-16 space-y-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 text-xs font-bold text-[#555555] mb-2">
                <ShieldCheck size={14} />
                <span>Final Mastery Assessment</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#111111]">
                12-Question Engineering Workflow Assessment
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-[#555555] leading-relaxed">
                Before advancing to automated testing and CI/CD pipelines, demonstrate complete mastery over Git
                internals, DAG history topology, merge conflicts, pull request lifecycles, and SemVer 2.0.0.
              </p>
            </div>

            <div className="space-y-4">
              {masteryQuestions.map((mq, idx) => {
                const isOpen = openMasteryIndex === idx;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/40 overflow-hidden transition"
                  >
                    <button
                      onClick={() => setOpenMasteryIndex(isOpen ? null : idx)}
                      className="w-full text-left p-4 sm:p-5 flex items-center justify-between text-xs sm:text-sm font-bold text-[#111111] hover:text-[#C2410C]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-mono text-xs text-[#C2410C] font-bold">Q{idx + 1}.</span>
                        <span>{mq.q}</span>
                      </span>
                      {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <AccordionPanel isOpen={Boolean(isOpen)}>
                      <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-[#555555] leading-relaxed border-t border-[#E5E5E5]/60 bg-white space-y-3">
                        <div className="space-y-1.5 pt-2">
                          <span className="font-mono text-[10px] font-bold uppercase text-neutral-400 block">
                            Key Options & Evaluation:
                          </span>
                          {mq.options.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className={`p-2.5 rounded-lg text-xs font-mono flex items-start gap-2 ${
                                oIdx === mq.correctIndex
                                  ? "bg-emerald-50 text-emerald-900 border border-emerald-200 font-semibold"
                                  : "text-[#6B6B6B]"
                              }`}
                            >
                              <span>{oIdx === mq.correctIndex ? "✓" : "•"}</span>
                              <span>{opt}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-[#E5E5E5]">
                          <span className="font-mono text-[10px] font-bold uppercase text-[#C2410C] block mb-1">
                            Authoritative Engineering & SRE Answer:
                          </span>
                          <p className="text-[#555555] font-sans">{mq.a}</p>
                        </div>
                      </div>
                    </AccordionPanel>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BOTTOM CURRICULUM FOOTER */}
        <div className="rounded-xl border border-[#27272a] bg-[#111111] p-8 md:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-6 mb-16">
          <div>
            <span className="font-mono text-xs font-bold text-[#C2410C] uppercase tracking-wider">
              DevOps & SRE Track • Module 2 Complete
            </span>
            <h3 className="text-2xl font-black text-white mt-1">
              Git & Engineering Workflow Completed
            </h3>
            <p className="text-xs md:text-sm text-neutral-300 mt-2 max-w-2xl leading-relaxed">
              You understand Git history as a Directed Acyclic Graph, atomic commit hygiene, 3-way merges vs rebase
              safety, systematic conflict resolution, Google-grade code reviews, and SemVer 2.0.0 release packaging.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/learning/devops/linux")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-200 hover:bg-[#3F3F46] transition"
            >
              ← Module 1: Linux
            </button>
            <button
              onClick={() => navigate("/learning")}
              className="rounded-xl border border-[#3F3F46] bg-[#262626] px-4 py-2.5 text-xs font-bold text-neutral-200 hover:bg-[#3F3F46] transition"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate("/learning/devops/docker")}
              className="rounded-xl bg-[#111111] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#111111] transition flex items-center gap-1.5"
            >
              <span>Next: Module 3 — Docker</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
        <DevOpsPhase7Supplement data={PHASE7_DEVOPS_MOD_02_DATA} />
      </div>
    </div>
  );
}
