import { getLucideIcon } from "../utils/iconMap";
import useModuleContent from "../hooks/useModuleContent";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Database,
  Globe,
  HelpCircle,
  Layers,
  Lightbulb,
  MessageSquare,
  Network,
  Play,
  RefreshCw,
  Server,
  Shield,
  ShieldAlert,
  Sparkles,
  Terminal,
  Workflow,
  Zap,
  Sliders,
  AlertTriangle,
  Building2,
  Boxes,
  Copy,
  Activity,
  Award,
  Radio,
  FileCode,
  Share2,
  Lock,
  Search,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import ModuleNav from "./ModuleNav";
import PracticeCTA from "./PracticeCTA";
import { useSyncedTopic } from "../utils/navigation";
import { CloudPhase6Supplement } from "./CloudPhase6Widgets";

const PHASE6_CLOUD_MOD_02_DATA = {
  "module": 2,
  "kicker": "Phase 6 Supplement · Module 02",
  "title": "Trace a private cloud network",
  "liveDemo": {
    "href": "/cloud-content/demos/02-network-trace.html",
    "label": "Live Simulation: 02-network-trace.html"
  },
  "blocks": [
    {
      "type": "p",
      "text": "Compare inbound, private, outbound and inspection routes. This supplement adds practical evidence to the existing course rather than replacing its theory."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud02-architecture.svg",
      "alt": "Internet → LB → private app; NAT and endpoint",
      "width": 1200,
      "height": 660,
      "badge": "Illustrative Architecture Diagram (Model)",
      "caption": "Original illustrative diagram; not measured or vendor artwork."
    },
    {
      "type": "p",
      "text": "**Interactive practice:** [Open Network path simulator](/cloud-content/demos/02-network-trace.html). No cloud account is required; the model uses synthetic data."
    },
    {
      "type": "h3",
      "text": "Follow packets, not just service icons"
    },
    {
      "type": "p",
      "text": "Design an illustrative VPC with CIDR 10.20.0.0/16. Use dedicated public ingress subnets, private application subnets and isolated data subnets. Example ranges: 10.20.10.0/24 public, 10.20.20.0/24 application and 10.20.30.0/24 inspection/data example. Non-overlapping subnets are a prerequisite for clear routing. Real workloads need explicit route table association, return routes, policy and working next hops."
    },
    {
      "type": "p",
      "text": "A load balancer accepts HTTPS on port 443; it forwards only to healthy app targets on a private service port such as 8080. The application does not need a public address. A NAT service can provide outbound connections to external destinations without making a private application directly reachable from the internet. In the fixed exercise, a private endpoint provides a separate service route to object storage. Actual provider endpoint routing and network-policy semantics differ. NAT and gateways are not firewalls and must not substitute for security policies."
    },
    {
      "type": "p",
      "text": "Route lookup uses longest-prefix matching in the conventional IPv4 model. If 10.20.30.0/24, 10.20.0.0/16 and 0.0.0.0/0 all match a destination of 10.20.30.15, the /24 route is most specific. This exercise models an inspection next hop, not a default AWS VPC configuration; deploying inspection needs provider-supported route targets and symmetric return behavior."
    },
    {
      "type": "h3",
      "text": "Guided troubleshooting"
    },
    {
      "type": "p",
      "text": "Choose Internet → public HTTPS load balancer. With the modeled ingress rule enabled, the path is allowed. Disable it and observe the block. Choose direct inbound to the private app: it is blocked even if HTTPS ingress is allowed at the public load balancer. Switch to private app → internet and remove the NAT route. The path is blocked because no route matches 203.0.113.10 (documentation-only address). Re-enable NAT. Select inspection: /24 overrides /16. Select private storage and disable the endpoint; this private-only path is unavailable. In production an alternative public endpoint might exist and must be governed deliberately."
    },
    {
      "type": "p",
      "text": "Use this troubleshooting sequence: source and destination → DNS resolution → route selection → network controls → target listener → health check → return path. A packet path model cannot prove TCP or TLS success."
    },
    {
      "type": "h3",
      "text": "Interview and practice"
    },
    {
      "type": "ol",
      "items": [
        "Why does a public subnet not automatically make every instance public? **Answer:** Routing alone is insufficient; address assignment, inbound rules and listeners matter.",
        "Which route wins for 10.20.30.15? **Answer:** /24 under longest-prefix matching.",
        "Can a successful health check guarantee an application request succeeds? **Answer:** No; health checks may be shallow, and application dependencies can fail.",
        "Design two zones and two app subnets. **Answer:** Use distinct non-overlapping ranges, resilient ingress, least-privilege app access, and zone-aware egress/endpoint choices."
      ]
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud02-lab.webp",
      "alt": "Module 02 Cloud Networking: VPCs, Subnets & Gateways: Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 1100,
      "height": 959,
      "badge": "Actual Standalone Lab Capture (Not a Live Cloud Console)",
      "caption": "Actual desktop Chromium screenshot of the supplied standalone educational lab in its default scenario."
    },
    {
      "type": "figure",
      "src": "/cloud-content/assets/cloud02-mobile.webp",
      "alt": "Module 02 Cloud Networking: VPCs, Subnets & Gateways: Actual mobile Chromium screenshot of the supplied standalone educational lab in its default scenario.",
      "width": 390,
      "height": 1488,
      "badge": "Actual Standalone Lab Capture (Not a Live Cloud Console)",
      "caption": "Actual mobile Chromium screenshot of the supplied standalone educational lab in its default scenario."
    }
  ],
  "downloads": [
    {
      "href": "/cloud-content/fixtures/cloud-learner-lab.zip",
      "label": "cloud-learner-lab.zip"
    },
    {
      "href": "/cloud-content/qa/engine-test-results.txt",
      "label": "qa/engine-test-results.txt"
    },
    {
      "href": "/cloud-content/qa/browser-results.json",
      "label": "qa/browser-results.json"
    }
  ],
  "downloadNote": "Interactive lab runs purely in your browser using deterministic local fixtures (no cloud account, credentials, billing API, or real provisioning). Synthetic USD rates and recovery timings are illustrative educational models — not live provider quotes or guarantees.",
  "qa": [],
  "references": [
    {
      "label": "AWS VPC route tables",
      "href": "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Route_Tables.html"
    },
    {
      "label": "AWS internet gateways",
      "href": "https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html"
    }
  ]
};

/* -------------------------------------------------------------------------- */
/* CLOUD COMPUTING MODULE 2: CLOUD NETWORKING                                 */
/* Weeks 3–4: From Packets to a Production-Grade VPC/VNet                      */
/* Theory: Stanford CS144, Kurose & Ross, IETF RFCs (9293, 1034, 9110, 8446) */
/* -------------------------------------------------------------------------- */


export default function CloudNetworking() {
  const { data: moduleData, loading, error, reload } = useModuleContent("cloud", "networking");
  const navigate = useNavigate();

  const [selectedTopic, setSelectedTopic] = useSyncedTopic(25);
  const [showDetails, setShowDetails] = useState(true);
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  // CIDR Calculator State
  const [cidrInput, setCidrInput] = useState("10.20.0.0/20");

  // Packet Simulator State
  const [packetScenarioIndex, setPacketScenarioIndex] = useState(0);
  const [packetSelection, setPacketSelection] = useState(null);
  const [packetScore, setPacketScore] = useState(0);
  const [packetHistory, setPacketHistory] = useState({});

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const networkingTopics = moduleData?.topics || [];

  const currentTopic = networkingTopics[selectedTopic] || networkingTopics[0] || {};
  const CurrentIcon = getLucideIcon(currentTopic?.icon, Network);
  const topicNumber = String(selectedTopic + 1).padStart(2, "0");

  const nextTopic = () => {
    setSelectedTopic((prev) => (prev < networkingTopics.length - 1 ? prev + 1 : 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousTopic = () => {
    setSelectedTopic((prev) => (prev > 0 ? prev - 1 : networkingTopics.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 7 Packet Game Scenarios
  const packetGameScenarios = moduleData?.scenarios || [];

  const handlePacketGameAnswer = (scenario, option) => {
    const isFirstTry = packetHistory[scenario.id] === undefined;
    setPacketSelection(option.id);
    setPacketHistory((prev) => ({
      ...prev,
      [scenario.id]: { optionId: option.id, isCorrect: option.isCorrect },
    }));

    if (isFirstTry && option.isCorrect) {
      setPacketScore((prev) => prev + 15);
    }
  };

  // CIDR Math Helper
  const parseCidr = (cidrStr) => {
    try {
      const parts = cidrStr.trim().split("/");
      if (parts.length !== 2) return null;
      const ip = parts[0];
      const prefix = parseInt(parts[1], 10);
      if (isNaN(prefix) || prefix < 0 || prefix > 32) return null;

      const octets = ip.split(".").map((o) => parseInt(o, 10));
      if (octets.length !== 4 || octets.some((o) => isNaN(o) || o < 0 || o > 255)) return null;

      const totalIps = Math.pow(2, 32 - prefix);
      const usableIps = Math.max(0, totalIps - 5); // Cloud reserved 5

      // Calculate Subnet Mask
      let maskBits = (0xffffffff << (32 - prefix)) >>> 0;
      const maskOctets = [
        (maskBits >>> 24) & 255,
        (maskBits >>> 16) & 255,
        (maskBits >>> 8) & 255,
        maskBits & 255,
      ];
      const subnetMask = maskOctets.join(".");

      return {
        ip,
        prefix,
        totalIps: totalIps.toLocaleString(),
        usableIps: usableIps.toLocaleString(),
        subnetMask,
        hostBits: 32 - prefix,
      };
    } catch (e) {
      return null;
    }
  };

  const cidrData = parseCidr(cidrInput);

    if (loading) {
    return <ModuleLoadingSkeleton track="cloud" currentModuleId="networking" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="cloud" currentModuleId="networking" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] antialiased selection:bg-[#FF6B2C] selection:text-white">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 md:px-8">
        {/* TOP NAVIGATION & MODULE SWITCHER */}
        <ModuleNav
          track="cloud"
          currentModuleId="networking"
        />

        {/* HERO BANNER */}
        <div className="mb-8 overflow-hidden rounded-xl border border-[#27272a] bg-[#111111] p-6 text-white md:p-9 relative">

          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between relative z-10">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#111111] border border-[#111111] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#FF6B2C] mb-3">
                <Network size={13} />
                <span>Cloud Networking & VPC/VNet Engineering</span>
              </div>

              <h1 className="text-2xl font-black tracking-tight text-white md:text-4xl lg:text-5xl">
                From Packets to a Production-Grade VPC
              </h1>

              <p className="mt-3 text-xs md:text-sm leading-relaxed text-neutral-300 max-w-2xl">
                A cloud engineer who understands compute but does not understand networking cannot diagnose production incidents. Master packet encapsulation, TCP handshakes, DNS hierarchy, CIDR arithmetic, routing tables, NAT gateways, and multi-tier VPC security.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center min-w-[120px]">
                <div className="font-mono text-2xl font-black text-[#FF6B2C]">12</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">Deep Sections</div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center min-w-[120px]">
                <div className="font-mono text-2xl font-black text-emerald-400">10.20/16</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">VPC Blueprint</div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center min-w-[120px]">
                <div className="font-mono text-2xl font-black text-amber-400">7</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">Packet Scenarios</div>
              </div>
            </div>
          </div>
        </div>

        {/* MAIN INTERACTIVE COURSE CONTAINER */}
        <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white">
          {/* TOP CONTROLS & MODULE TITLE */}
          <div className="border-b border-[#E5E5E5] bg-[#faf8f4]/70 px-6 py-5 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#C2410C]">
                  Cloud Networking Curriculum
                </p>
                <h2 className="text-xl md:text-2xl font-black text-[#111111]">
                  {currentTopic.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <span className="rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-1.5 font-mono text-xs font-bold text-[#555555]">
                  Topic {topicNumber} / {networkingTopics.length}
                </span>

                <span className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] px-3.5 py-1.5 font-mono text-xs font-bold text-[#C2410C]">
                  {currentTopic.category}
                </span>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-[280px_1fr] lg:grid-cols-[320px_1fr]">
            {/* SIDEBAR NAVIGATION */}
            <aside className="border-b border-[#E5E5E5] bg-[#faf8f4]/50 p-4 md:border-b-0 md:border-r">
              <div className="mb-3 px-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#6B6B6B]">
                  Networking Topics
                </h3>
              </div>

              <div className="space-y-1.5">
                {networkingTopics.map((topic, index) => {
                  const Icon = getLucideIcon(topic.icon, Network);
                  const active = selectedTopic === index;

                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setSelectedTopic(index)}
                      className={`group flex w-full items-start gap-3 rounded-xl px-3.5 py-3 text-left transition-all ${
                        active
                          ? "bg-[#111111] text-white font-bold shadow-[0_4px_16px_rgba(249,115,22,0.25)]"
                          : "text-[#555555] hover:bg-[#F4F4F5] hover:text-[#111111]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-white text-[#555555] border border-[#E5E5E5] group-hover:border-[#D4D4D8] group-hover:text-[#C2410C]"
                        }`}
                      >
                        <Icon size={15} />
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono text-[10px] ${
                              active ? "text-white/80" : "text-neutral-400"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="text-xs font-bold truncate">
                            {topic.shortTitle.replace(/^\d+\.\s*/, "")}
                          </span>
                        </div>
                        <span
                          className={`mt-0.5 block text-[10px] truncate ${
                            active ? "text-[#6B6B6B]" : "text-neutral-400"
                          }`}
                        >
                          {topic.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick links */}
              <div className="mt-6 border-t border-[#E5E5E5] pt-4 px-2 space-y-2">
                <button
                  onClick={() => setSelectedTopic(11)} // Packet Simulator Game
                  className="flex w-full items-center justify-between rounded-xl border border-red-200 bg-red-50/70 p-2.5 text-xs font-bold text-red-800 hover:bg-red-100 transition"
                >
                  <span className="flex items-center gap-2">
                    <ShieldAlert size={14} className="text-red-600" />
                    Play Packet Game
                  </span>
                  <span className="rounded-full bg-red-200 px-2 py-0.5 text-[10px]">Interactive</span>
                </button>

                <button
                  onClick={() => setSelectedTopic(5)} // CIDR Math
                  className="flex w-full items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 text-xs font-bold text-amber-800 hover:bg-amber-100 transition"
                >
                  <span className="flex items-center gap-2">
                    <Terminal size={14} className="text-amber-600" />
                    CIDR Calculator
                  </span>
                  <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px]">Math Tool</span>
                </button>
              </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="min-w-0 p-5 md:p-8">
              {/* SUMMARY CARD */}
              <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-white">
                    <Lightbulb size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                      Core Networking Invariant
                    </h4>
                    <p className="mt-1 text-sm md:text-base leading-relaxed text-[#111111] font-medium">
                      {currentTopic.summary}
                    </p>
                  </div>
                </div>
              </div>

              {/* VISUAL DIAGRAM OR INTERACTIVE ENGINE */}
              <div className="mt-6">
                <VisualNetworkingDiagram
                  type={currentTopic.diagramType}
                  topic={currentTopic}
                  cidrInput={cidrInput}
                  setCidrInput={setCidrInput}
                  cidrData={cidrData}
                  packetGameScenarios={packetGameScenarios}
                  packetScenarioIndex={packetScenarioIndex}
                  setPacketScenarioIndex={setPacketScenarioIndex}
                  packetSelection={packetSelection}
                  handlePacketGameAnswer={handlePacketGameAnswer}
                  packetScore={packetScore}
                  packetHistory={packetHistory}
                  copyCode={copyCode}
                  copiedCodeId={copiedCodeId}
                />
              </div>

              {/* IN-DEPTH THEORY SECTION */}
              <section className="mt-8 rounded-xl border border-[#E5E5E5] bg-white">
                <div className="border-b border-[#E5E5E5] px-6 py-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen size={18} className="text-[#FF6B2C]" />
                    <h3 className="font-bold text-[#111111]">
                      In-Depth Systems & Protocol Theory
                    </h3>
                  </div>

                  <span className="font-mono text-xs text-neutral-400">Stanford CS144 & IETF RFC Standards</span>
                </div>

                <div className="space-y-4 px-6 py-6 text-sm md:text-[15px] leading-relaxed text-[#555555]">
                  {currentTopic.theory.map((para, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#FF6B2C]" />
                      <p>{para}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* ARCHITECTURAL PRINCIPLES */}
              <section className="mt-6 rounded-xl border border-[#E5E5E5] bg-white overflow-hidden">
                <div
                  onClick={() => setShowDetails((prev) => !prev)}
                  className="flex items-center justify-between border-b border-[#E5E5E5] px-6 py-4 cursor-pointer hover:bg-[#FAFAFA] transition"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-[#FF6B2C]" />
                    <h3 className="font-bold text-[#111111]">
                      Core Networking Invariants & Key Rules
                    </h3>
                  </div>
                  {showDetails ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>

                {showDetails && (
                  <div className="p-6 space-y-3 border-b border-[#E5E5E5]">
                    {currentTopic.keyPoints.map((pt, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs md:text-sm text-[#555555]">
                        <span className="font-mono text-xs font-bold text-[#C2410C]">{`0${i + 1}`}</span>
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* SENIOR ARCHITECT DECISION */}
              {currentTopic.architectDecision && (
                <section className="mt-6 rounded-xl border border-[#27272a] bg-[#111111] p-6 text-white">
                  <div className="flex items-center gap-2 text-[#FF6B2C] mb-2 font-mono text-xs font-bold uppercase tracking-wider">
                    <Shield size={16} />
                    <span>Senior Architect Decision Rationale</span>
                  </div>
                  <p className="text-sm md:text-[15px] text-neutral-300 leading-relaxed">
                    {currentTopic.architectDecision}
                  </p>
                </section>
              )}

              {/* INTERVIEW QUESTIONS */}
              {currentTopic.interviewQuestions && currentTopic.interviewQuestions.length > 0 && (
                <section className="mt-6 rounded-xl border border-[#E5E5E5] bg-white p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <MessageSquare size={18} className="text-[#FF6B2C]" />
                    <h3 className="font-bold text-[#111111]">
                      Technical Interview & Systems Defense Questions
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {currentTopic.interviewQuestions.map((qa, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-[#E5E5E5] bg-[#faf8f4]/60 p-4"
                      >
                        <div className="flex items-start gap-2 text-sm font-bold text-[#111111]">
                          <span className="text-[#C2410C] font-mono">Q:</span>
                          <span>{qa.q}</span>
                        </div>
                        <div className="mt-2.5 flex items-start gap-2 text-xs md:text-sm leading-relaxed text-[#555555] pl-4 border-l-2 border-[#E5E5E5]">
                          <span className="text-neutral-400 font-mono">A:</span>
                          <span>{qa.a}</span>
                        </div>
                        <PracticeCTA
                          topic="cloud"
                          role="cloud"
                          question={qa.q}
                          ctaId={`module_q_cloudnetworking_${index}`}
                          variant="inline-question"
                          label="Practice this question out loud with AI"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* BOTTOM NAVIGATION */}
              <div className="module-footer-nav mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5E5] pt-6">
                <button
                  type="button"
                  onClick={previousTopic}
                  className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-5 py-2.5 text-xs md:text-sm font-bold text-[#555555] hover:border-[#E5E5E5] hover:text-[#FF6B2C] transition"
                >
                  <ArrowLeft size={16} />
                  <span>Previous: {selectedTopic === 0 ? "Last Topic" : networkingTopics[selectedTopic - 1].shortTitle}</span>
                </button>

                <button
                  type="button"
                  onClick={nextTopic}
                  className="flex items-center gap-2 rounded-xl bg-[#111111] hover:bg-[#C2410C] px-6 py-2.5 text-xs md:text-sm font-bold text-white transition hover:scale-105 active:scale-95"
                >
                  <span>Next: {selectedTopic === networkingTopics.length - 1 ? "Overview" : networkingTopics[selectedTopic + 1].shortTitle}</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </main>
          </div>
        </div>
        <CloudPhase6Supplement data={PHASE6_CLOUD_MOD_02_DATA} />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* VISUAL NETWORKING DIAGRAM DISPATCHER                                       */
/* -------------------------------------------------------------------------- */

function VisualNetworkingDiagram({
  type,
  topic,
  cidrInput,
  setCidrInput,
  cidrData,
  packetGameScenarios,
  packetScenarioIndex,
  setPacketScenarioIndex,
  packetSelection,
  handlePacketGameAnswer,
  packetScore,
  packetHistory,
  copyCode,
  copiedCodeId,
}) {
  switch (type) {
    case "full-networking-flow":
      return <FullNetworkingFlowDiagram />;

    case "packet-encapsulation":
      return <PacketEncapsulationDiagram />;

    case "tcp-handshake":
      return <TcpHandshakeDiagram />;

    case "dns-resolution-tree":
      return <DnsResolutionDiagram />;

    case "tls-handshake":
      return <TlsHandshakeDiagram />;

    case "cidr-calculator":
      return (
        <CidrCalculatorDiagram
          cidrInput={cidrInput}
          setCidrInput={setCidrInput}
          cidrData={cidrData}
        />
      );

    case "route-table-simulator":
      return <RouteTableSimulatorDiagram />;

    case "security-group-chain":
      return <SecurityGroupChainDiagram />;

    case "load-balancer-routing":
      return <LoadBalancerRoutingDiagram />;

    case "hybrid-connectivity-diagram":
      return <HybridConnectivityDiagram />;

    case "production-vpc-blueprint":
      return <ProductionVpcBlueprintDiagram copyCode={copyCode} copiedCodeId={copiedCodeId} />;

    case "packet-game-simulator":
    default:
      return (
        <PacketTroubleshootingGame
          packetGameScenarios={packetGameScenarios}
          packetScenarioIndex={packetScenarioIndex}
          setPacketScenarioIndex={setPacketScenarioIndex}
          packetSelection={packetSelection}
          handlePacketGameAnswer={handlePacketGameAnswer}
          packetScore={packetScore}
          packetHistory={packetHistory}
        />
      );
  }
}

/* -------------------------------------------------------------------------- */
/* INDIVIDUAL VISUAL NETWORKING DIAGRAMS                                      */
/* -------------------------------------------------------------------------- */

function FullNetworkingFlowDiagram() {
  const [activeHop, setActiveHop] = useState(0);

  const hops = [
    { title: "1. User Browser", desc: "Initiates HTTPS GET to https://shop.example.com", proto: "HTTPS / TLS" },
    { title: "2. DNS Resolver", desc: "Route 53 resolves shop.example.com to Edge Anycast IP", proto: "DNS UDP:53" },
    { title: "3. Edge CDN", desc: "CloudFront edge point of presence terminates TLS, checks cache", proto: "TCP:443" },
    { title: "4. Internet Gateway (IGW)", desc: "Software-defined gateway translating VPC public IPs", proto: "IP Packet" },
    { title: "5. Application Load Balancer", desc: "Inspects HTTP Host/Path, health checks, forwards to target group", proto: "Layer 7 HTTP" },
    { title: "6. Private App VMs (Multi-AZ)", desc: "Executes business logic in private subnets with no public IP", proto: "TCP:8080" },
    { title: "7. Private PostgreSQL DB", desc: "Isolated data tier accepting connections strictly from App Security Group", proto: "TCP:5432" },
    { title: "8. Outbound NAT Gateway", desc: "Translates outbound calls to external Stripe API; blocks inbound", proto: "SNAT / PAT" },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            End-To-End Systems Flow
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            The Complete Packet Journey Through a Cloud Network
          </h4>
        </div>
        <span className="text-xs text-[#6B6B6B]">Click any hop to inspect</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-4">
        {hops.map((hop, idx) => (
          <div
            key={idx}
            onClick={() => setActiveHop(idx)}
            className={`cursor-pointer rounded-xl border p-3 transition ${
              activeHop === idx
                ? "border-[#111111] bg-[#F4F4F5]"
                : "border-[#E5E5E5] bg-[#FAFAFA]/60 hover:bg-[#F4F4F5]"
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-[10px] font-bold text-neutral-400">0{idx + 1}</span>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white border border-[#E5E5E5] text-[#C2410C]">
                {hop.proto}
              </span>
            </div>
            <div className="text-xs font-bold text-[#111111] truncate">{hop.title}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="font-mono text-xs font-bold text-[#C2410C]">{hops[activeHop].title}</span>
          <span className="font-mono text-[11px] text-[#6B6B6B]">Protocol: {hops[activeHop].proto}</span>
        </div>
        <p className="text-xs md:text-sm text-[#555555] leading-relaxed">{hops[activeHop].desc}</p>
      </div>
    </div>
  );
}

function PacketEncapsulationDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Layered Encapsulation
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            How Protocols Wrap Data Like Russian Matryoshka Dolls
          </h4>
        </div>
      </div>

      {/* Nested Visual Boxes */}
      <div className="rounded-xl border-2 border-[#111111] bg-[#111111] p-4 text-white">
        <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-2">
          <span>Ethernet Frame (Link Layer)</span>
          <span>Source MAC: 00:1A:2B:3C:4D:5E → Next-Hop Router MAC</span>
        </div>

        <div className="rounded-xl border-2 border-[#3F3F46] bg-[#111111]/80 p-4">
          <div className="flex items-center justify-between text-xs font-mono text-neutral-300 mb-2">
            <span>IP Header (Network Layer)</span>
            <span>Src IP: 10.20.10.15 → Dst IP: 203.0.113.25 • TTL: 64</span>
          </div>

          <div className="rounded-lg border-2 border-amber-500 bg-amber-950/80 p-4">
            <div className="flex items-center justify-between text-xs font-mono text-amber-300 mb-2">
              <span>TCP Header (Transport Layer)</span>
              <span>Src Port: 52148 → Dst Port: 443 • Seq: 1042 • ACK</span>
            </div>

            <div className="rounded-md border-2 border-emerald-400 bg-emerald-900/90 p-4 text-center">
              <span className="font-mono text-xs font-bold text-emerald-200 block">
                Application Payload (HTTP / TLS Layer)
              </span>
              <span className="font-mono text-[11px] text-emerald-300 mt-1 block">
                GET /api/checkout HTTP/1.1 (Encrypted Ciphertext)
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid md:grid-cols-3 gap-3 text-xs text-[#555555]">
        <div className="p-3 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5]">
          <strong className="text-[#111111] block mb-1">Switches (Layer 2):</strong>
          Inspect only the outer Ethernet Frame Header (MAC address) to forward frames to local physical switch ports.
        </div>
        <div className="p-3 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5]">
          <strong className="text-[#111111] block mb-1">Routers (Layer 3):</strong>
          Strip Ethernet frame, inspect the IP Header destination, determine the next hop via route tables, and re-encapsulate with a new MAC.
        </div>
        <div className="p-3 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5]">
          <strong className="text-[#111111] block mb-1">Host OS (Layer 4):</strong>
          Inspects the TCP Port number (e.g. 443) and dispatches the payload to the specific socket listening process.
        </div>
      </div>
    </div>
  );
}

function TcpHandshakeDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            RFC 9293 Transport State
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            The TCP 3-Way Handshake (SYN → SYN-ACK → ACK)
          </h4>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8 relative py-4">
        {/* Client Column */}
        <div className="text-center">
          <div className="rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] py-2 px-3 font-mono text-xs font-bold text-[#111111] inline-block mb-6">
            Client Browser (10.20.1.5)
          </div>
          <div className="space-y-12 text-xs font-mono">
            <div className="text-[#6B6B6B]">CLOSED</div>
            <div className="text-amber-600 font-bold">SYN_SENT</div>
            <div className="text-emerald-600 font-bold">ESTABLISHED (Can send data)</div>
          </div>
        </div>

        {/* Server Column */}
        <div className="text-center">
          <div className="rounded-xl border border-[#D4D4D8] bg-[#F4F4F5] py-2 px-3 font-mono text-xs font-bold text-[#111111] inline-block mb-6">
            Cloud Server (10.20.50.10:443)
          </div>
          <div className="space-y-12 text-xs font-mono">
            <div className="text-[#6B6B6B]">LISTEN (Port 443)</div>
            <div className="text-amber-600 font-bold">SYN_RCVD</div>
            <div className="text-emerald-600 font-bold">ESTABLISHED (Connection Ready)</div>
          </div>
        </div>

        {/* Arrows overlay */}
        <div className="absolute inset-0 flex flex-col justify-around pointer-events-none pt-16 pb-4">
          <div className="flex items-center justify-between px-16 text-[#C2410C] font-mono text-[11px] font-bold">
            <span>1. SYN (seq=100) ──────────────────────────▶</span>
          </div>
          <div className="flex items-center justify-between px-16 text-[#111111] font-mono text-[11px] font-bold">
            <span>◀────────────────────────── 2. SYN-ACK (seq=300, ack=101)</span>
          </div>
          <div className="flex items-center justify-between px-16 text-emerald-600 font-mono text-[11px] font-bold">
            <span>3. ACK (ack=301) ──────────────────────────▶</span>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] p-3 text-xs text-[#111111]">
        <strong>Flow Control vs Congestion Control:</strong> Flow control protects the receiver from buffer overflow using the Receive Window (`rwnd`). Congestion control protects the physical internet pipes from bottleneck drops using the Congestion Window (`cwnd`).
      </div>
    </div>
  );
}

function DnsResolutionDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            RFC 1034 Namespace Resolution
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Hierarchical Recursive DNS Resolution Flow
          </h4>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
          <div className="font-mono text-xs font-bold text-[#111111]">
            Step 1: Laptop → Recursive Resolver
          </div>
          <span className="text-xs text-[#6B6B6B]">"Where is api.example.com?"</span>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
          <div className="font-mono text-xs font-bold text-[#111111]">
            Step 2: Resolver → Root Nameserver (.)
          </div>
          <span className="text-xs text-[#6B6B6B]">"I don't know api.example.com, ask the .com TLD server."</span>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 p-3 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]">
          <div className="font-mono text-xs font-bold text-[#111111]">
            Step 3: Resolver → .com TLD Nameserver
          </div>
          <span className="text-xs text-[#6B6B6B]">"Ask example.com's authoritative nameserver (ns-1.awsdns.com)."</span>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 p-3 rounded-xl border border-emerald-300 bg-emerald-50">
          <div className="font-mono text-xs font-bold text-emerald-900">
            Step 4: Resolver → Route 53 Authoritative Nameserver
          </div>
          <span className="text-xs font-mono font-bold text-emerald-700">"api.example.com is 203.0.113.25 (TTL: 300s)"</span>
        </div>
      </div>
    </div>
  );
}

function TlsHandshakeDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            RFC 8446 Cryptography
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            TLS 1.3 Fast 1-RTT Handshake Architecture
          </h4>
        </div>
      </div>

      <div className="space-y-3 text-xs font-mono">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-3">
          <span className="font-bold text-[#C2410C] block">1. ClientHello (1-RTT begins):</span>
          <span>Supported Cipher Suites + Diffie-Hellman Key Share + SNI (shop.example.com)</span>
        </div>

        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-3">
          <span className="font-bold text-[#111111] block">2. ServerHello (1-RTT completes):</span>
          <span>Chosen Cipher (AES-256-GCM) + Server Key Share + Digital Certificate + Finished</span>
        </div>

        <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-3">
          <span className="font-bold text-emerald-800 block">3. Symmetric Encryption Established:</span>
          <span>Both client & server derive identical symmetric session keys. All HTTP GET/POST data is encrypted with Perfect Forward Secrecy.</span>
        </div>
      </div>
    </div>
  );
}

function CidrCalculatorDiagram({ cidrInput, setCidrInput, cidrData }) {
  const commonCidrs = ["10.20.0.0/16", "10.20.0.0/20", "10.20.1.0/24", "10.20.10.0/28"];

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Classless Inter-Domain Routing Math Engine
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Interactive Subnet Calculator & Cloud Address Allocator
          </h4>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#555555]">Enter CIDR:</span>
          <input
            type="text"
            value={cidrInput}
            onChange={(e) => setCidrInput(e.target.value)}
            className="w-36 rounded-lg border border-[#E5E5E5] bg-[#F4F4F5] px-2.5 py-1 font-mono text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
            placeholder="10.20.0.0/20"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className="text-xs text-[#6B6B6B] self-center">Presets:</span>
        {commonCidrs.map((c) => (
          <button
            key={c}
            onClick={() => setCidrInput(c)}
            className="rounded-lg bg-[#F4F4F5] hover:bg-[#E5E5E5] border border-[#E5E5E5] px-2.5 py-1 font-mono text-xs font-semibold text-[#111111]"
          >
            {c}
          </button>
        ))}
      </div>

      {cidrData ? (
        <div className="grid gap-3 md:grid-cols-4">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-center">
            <span className="font-mono text-[10px] text-[#6B6B6B] uppercase block">Total Addresses</span>
            <div className="text-lg font-black text-[#111111] font-mono mt-0.5">{cidrData.totalIps}</div>
            <span className="text-[10px] text-neutral-400">2^{cidrData.hostBits} total blocks</span>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-3 text-center">
            <span className="font-mono text-[10px] text-[#C2410C] uppercase block font-bold">Usable Host IPs</span>
            <div className="text-lg font-black text-[#C2410C] font-mono mt-0.5">{cidrData.usableIps}</div>
            <span className="text-[10px] text-[#C2410C]">Minus 5 Cloud Reserved</span>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-center">
            <span className="font-mono text-[10px] text-[#6B6B6B] uppercase block">Subnet Mask</span>
            <div className="text-sm font-bold text-[#111111] font-mono mt-1">{cidrData.subnetMask}</div>
            <span className="text-[10px] text-neutral-400">Dotted Decimal Mask</span>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-center">
            <span className="font-mono text-[10px] text-[#6B6B6B] uppercase block">Recommended Tier</span>
            <div className="text-sm font-bold text-emerald-800 mt-1">
              {cidrData.prefix <= 16 ? "VPC Supernet" : cidrData.prefix <= 20 ? "Major Subnet" : cidrData.prefix <= 24 ? "App/DB Subnet" : "Micro Cluster"}
            </div>
            <span className="text-[10px] text-neutral-400">Architecture sizing</span>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
          Invalid CIDR notation. Enter a valid IPv4 address and prefix length between /0 and /32 (e.g. 10.20.0.0/20).
        </div>
      )}

      <div className="mt-4 rounded-xl bg-[#F4F4F5] p-3 text-xs text-[#555555] border border-[#E5E5E5]">
        <strong>AWS / Azure 5 Reserved Addresses:</strong> .0 (Network address), .1 (VPC Virtual Router), .2 (DNS Server mapping), .3 (Future expansion), and .255 (Network Broadcast).
      </div>
    </div>
  );
}

function RouteTableSimulatorDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Software-Defined Routing
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Route Table Resolution & Longest Prefix Match (LPM)
          </h4>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead>
            <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[#6B6B6B]">
              <th className="py-2.5 px-3">Destination CIDR</th>
              <th className="py-2.5 px-3">Next Hop Target</th>
              <th className="py-2.5 px-3">Priority / Specificity</th>
              <th className="py-2.5 px-3">Purpose</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E5] text-[#111111]">
            <tr className="hover:bg-[#F4F4F5]">
              <td className="py-2.5 px-3 font-bold text-amber-700">10.20.10.0/24</td>
              <td className="py-2.5 px-3">vpc-peering-0812</td>
              <td className="py-2.5 px-3 font-bold text-emerald-600">Longest Match (/24)</td>
              <td className="py-2.5 px-3 font-sans text-[#555555]">Direct partner VPC microservice</td>
            </tr>
            <tr className="hover:bg-[#F4F4F5]">
              <td className="py-2.5 px-3 font-bold text-[#111111]">10.20.0.0/16</td>
              <td className="py-2.5 px-3">local</td>
              <td className="py-2.5 px-3">Medium (/16)</td>
              <td className="py-2.5 px-3 font-sans text-[#555555]">All internal VPC communication</td>
            </tr>
            <tr className="hover:bg-[#F4F4F5]">
              <td className="py-2.5 px-3 font-bold text-[#555555]">0.0.0.0/0</td>
              <td className="py-2.5 px-3">nat-gateway-01ab</td>
              <td className="py-2.5 px-3">Default (/0)</td>
              <td className="py-2.5 px-3 font-sans text-[#555555]">Catch-all for outbound public Internet</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SecurityGroupChainDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Defense-In-Depth Firewall Chaining
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Security Group Chaining Architecture (Zero Hardcoded IPs)
          </h4>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Tier 1: ALB */}
        <div className="rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-[#111111]">sg-alb (Public Ingress)</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <div className="space-y-1.5 text-xs font-mono">
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-emerald-700 block">Inbound: Port 443</span>
              <span className="text-[#6B6B6B] text-[10px]">Source: 0.0.0.0/0 (Internet)</span>
            </div>
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-[#C2410C] block">Outbound: Port 8080</span>
              <span className="text-[#6B6B6B] text-[10px]">Target: sg-app-servers</span>
            </div>
          </div>
        </div>

        {/* Tier 2: App */}
        <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F4F4F5] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-[#C2410C]">sg-app (Private Compute)</span>
            <span className="h-2 w-2 rounded-full bg-[#FF6B2C]" />
          </div>
          <div className="space-y-1.5 text-xs font-mono">
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-emerald-700 block">Inbound: Port 8080</span>
              <span className="text-[#6B6B6B] text-[10px]">Source: sg-alb ONLY</span>
            </div>
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-[#C2410C] block">Outbound: Port 5432</span>
              <span className="text-[#6B6B6B] text-[10px]">Target: sg-database</span>
            </div>
          </div>
        </div>

        {/* Tier 3: DB */}
        <div className="rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-[#111111]">sg-db (Isolated Data)</span>
            <span className="h-2 w-2 rounded-full bg-[#3F3F46]" />
          </div>
          <div className="space-y-1.5 text-xs font-mono">
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-emerald-700 block">Inbound: Port 5432</span>
              <span className="text-[#6B6B6B] text-[10px]">Source: sg-app ONLY</span>
            </div>
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-red-700 block">Inbound from Internet:</span>
              <span className="text-[#6B6B6B] text-[10px]">DENIED (Implicit)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoadBalancerRoutingDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Layer 7 vs Layer 4
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Application Load Balancer (ALB) Path-Based Routing
          </h4>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F4F4F5] px-6 py-2.5 text-center">
          <span className="font-mono text-xs font-bold text-[#C2410C] block">
            ALB Ingress Listener (shop.example.com:443)
          </span>
          <span className="text-[10px] text-[#6B6B6B]">Evaluates URL Path Rules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full text-xs font-mono">
          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-center">
            <span className="text-[#111111] font-bold block">Path: /api/orders*</span>
            <span className="text-[#6B6B6B] text-[10px]">→ Target Group: Checkout Microservice</span>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-center">
            <span className="text-[#111111] font-bold block">Path: /search*</span>
            <span className="text-[#6B6B6B] text-[10px]">→ Target Group: Search Cluster</span>
          </div>

          <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-center">
            <span className="text-[#111111] font-bold block">Default Rule: /*</span>
            <span className="text-[#6B6B6B] text-[10px]">→ Target Group: Web App Frontends</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function HybridConnectivityDiagram() {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Enterprise Hybrid Cloud
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            IPsec Site-to-Site VPN vs. Dedicated Direct Connect / ExpressRoute
          </h4>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-[#111111]">IPsec Site-to-Site VPN</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">Encrypted</span>
          </div>
          <p className="text-xs text-[#555555] mb-3">
            Encrypted IPsec tunnel routed across the public Internet. Fast setup, capped at 1.25 Gbps per tunnel, variable internet latency.
          </p>
          <div className="text-[11px] font-mono text-[#555555] bg-white p-2 rounded border border-[#E5E5E5]">
            On-Prem (10.10.0.0/16) ──[Encrypted Tunnel over Web]──▶ Virtual Private Gateway
          </div>
        </div>

        <div className="rounded-xl border-2 border-[#E5E5E5] bg-[#F4F4F5] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-xs font-bold text-[#C2410C]">Dedicated Direct Connect / ExpressRoute</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">Dedicated Circuit</span>
          </div>
          <p className="text-xs text-[#555555] mb-3">
            Dedicated 1Gbps – 100Gbps physical cross-connect fiber. Ultra-low latency, zero internet jitter. NOT encrypted by default.
          </p>
          <div className="text-[11px] font-mono text-[#555555] bg-white p-2 rounded border border-[#E5E5E5]">
            On-Prem Router ──[Private Telecom Fiber Cross-Connect]──▶ Direct Connect Location
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductionVpcBlueprintDiagram({ copyCode, copiedCodeId }) {
  const terraformCode = `# Production Multi-AZ VPC Blueprint (10.20.0.0/16)
resource "aws_vpc" "main" {
  cidr_block           = "10.20.0.0/16"
  enable_dns_hostnames = true
  tags = { Name = "production-vpc" }
}

# AZ-A & AZ-B Subnet Allocation
# Public Tier (ALBs & NAT Gateways)
resource "aws_subnet" "public_az_a" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.20.0.0/20"
  availability_zone = "us-east-1a"
}

# Private App Tier (Compute Instances)
resource "aws_subnet" "app_az_a" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.20.16.0/20"
  availability_zone = "us-east-1a"
}

# Private Database Tier (Isolated)
resource "aws_subnet" "db_az_a" {
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.20.32.0/20"
  availability_zone = "us-east-1a"
}`;

  return (
    <div className="overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
            Capstone Infrastructure Blueprint
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            Production-Grade Multi-AZ VPC (10.20.0.0/16)
          </h4>
        </div>

        <button
          onClick={() => copyCode(terraformCode, "vpc-tf")}
          className="flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-1 text-xs font-mono font-bold text-[#C2410C]"
        >
          <Copy size={13} />
          {copiedCodeId === "vpc-tf" ? "Copied Terraform!" : "Copy Terraform"}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        {/* AZ-A */}
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4">
          <span className="font-mono text-xs font-bold text-[#C2410C] block mb-2">
            Availability Zone A (us-east-1a)
          </span>
          <div className="space-y-2 text-xs font-mono">
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-emerald-700 font-bold block">Public Subnet: 10.20.0.0/20</span>
              <span className="text-[#6B6B6B] text-[10px]">ALB Listener + NAT Gateway A (0.0.0.0/0 → IGW)</span>
            </div>
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-[#111111] font-bold block">Private App Subnet: 10.20.16.0/20</span>
              <span className="text-[#6B6B6B] text-[10px]">App VM 1 & 2 (0.0.0.0/0 → NAT Gateway A)</span>
            </div>
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-[#111111] font-bold block">Private DB Subnet: 10.20.32.0/20</span>
              <span className="text-[#6B6B6B] text-[10px]">Primary PostgreSQL (Local Route Only)</span>
            </div>
          </div>
        </div>

        {/* AZ-B */}
        <div className="rounded-xl border border-[#D4D4D8] bg-[#FAFAFA]/60 p-4">
          <span className="font-mono text-xs font-bold text-[#111111] block mb-2">
            Availability Zone B (us-east-1b)
          </span>
          <div className="space-y-2 text-xs font-mono">
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-emerald-700 font-bold block">Public Subnet: 10.20.48.0/20</span>
              <span className="text-[#6B6B6B] text-[10px]">ALB Listener + NAT Gateway B (0.0.0.0/0 → IGW)</span>
            </div>
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-[#111111] font-bold block">Private App Subnet: 10.20.64.0/20</span>
              <span className="text-[#6B6B6B] text-[10px]">App VM 3 & 4 (0.0.0.0/0 → NAT Gateway B)</span>
            </div>
            <div className="p-2 rounded bg-white border border-[#E5E5E5]">
              <span className="text-[#111111] font-bold block">Private DB Subnet: 10.20.80.0/20</span>
              <span className="text-[#6B6B6B] text-[10px]">Standby DB Replica (Local Route Only)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PacketTroubleshootingGame({
  packetGameScenarios,
  packetScenarioIndex,
  setPacketScenarioIndex,
  packetSelection,
  handlePacketGameAnswer,
  packetScore,
  packetHistory,
}) {
  const currentScenario = packetGameScenarios[packetScenarioIndex];
  const historyForCurrent = packetHistory[currentScenario.id];

  return (
    <div className="overflow-hidden rounded-xl border-2 border-[#E5E5E5] bg-white p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C] flex items-center gap-1.5">
            <ShieldAlert size={14} className="text-red-500" />
            Live Packet Failure Game
          </span>
          <h4 className="text-base font-bold text-[#111111]">
            "You are the Network Architect" Production Crisis Game
          </h4>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] px-3 py-1 text-xs font-mono font-bold text-[#C2410C]">
            Score: {packetScore} / 90
          </div>

          <div className="flex gap-1">
            {packetGameScenarios.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => setPacketScenarioIndex(idx)}
                className={`h-7 w-7 rounded-lg font-mono text-xs font-bold transition ${
                  packetScenarioIndex === idx
                    ? "bg-[#111111] text-white"
                    : packetHistory[s.id]
                    ? packetHistory[s.id].isCorrect
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : "bg-red-100 text-red-800 border border-red-300"
                    : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-4 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
        <h5 className="font-bold text-[#111111] text-sm mb-1">{currentScenario.title}</h5>
        <p className="text-xs md:text-sm text-[#555555] leading-relaxed">{currentScenario.context}</p>
      </div>

      <div className="mb-4">
        <h6 className="font-bold text-[#111111] text-xs md:text-sm">{currentScenario.question}</h6>
      </div>

      <div className="space-y-2.5">
        {currentScenario.options.map((opt) => {
          const isSelected = historyForCurrent?.optionId === opt.id;
          let btnStyle = "border-[#E5E5E5] hover:border-[#D4D4D8] bg-white";

          if (isSelected) {
            btnStyle = opt.isCorrect
              ? "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold"
              : "border-red-500 bg-red-50 text-red-950 font-bold";
          }

          return (
            <div key={opt.id}>
              <button
                type="button"
                onClick={() => handlePacketGameAnswer(currentScenario, opt)}
                className={`w-full text-left rounded-xl border-2 p-3.5 text-xs md:text-sm transition flex items-start gap-3 ${btnStyle}`}
              >
                <span className="font-mono font-bold text-neutral-400">{opt.id}.</span>
                <span className="flex-1">{opt.text}</span>
              </button>

              {isSelected && (
                <div
                  className={`mt-2 rounded-lg p-3 text-xs leading-relaxed border ${
                    opt.isCorrect
                      ? "bg-emerald-100/70 border-emerald-300 text-emerald-900"
                      : "bg-red-100/70 border-red-300 text-red-900"
                  }`}
                >
                  <strong className="block mb-1 font-bold">{opt.verdict}</strong>
                  <span>{opt.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex justify-between items-center border-t border-[#E5E5E5] pt-4">
        <button
          disabled={packetScenarioIndex === 0}
          onClick={() => setPacketScenarioIndex((prev) => prev - 1)}
          className="rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-xs font-bold text-[#555555] disabled:opacity-40"
        >
          Previous Scenario
        </button>

        <span className="font-mono text-xs text-neutral-400">
          Scenario {packetScenarioIndex + 1} of {packetGameScenarios.length}
        </span>

        <button
          disabled={packetScenarioIndex === packetGameScenarios.length - 1}
          onClick={() => setPacketScenarioIndex((prev) => prev + 1)}
          className="rounded-lg bg-[#111111] px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40"
        >
          Next Scenario
        </button>
      </div>
    </div>
  );
}
