import useModuleContent from "../hooks/useModuleContent";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe,
  Layers,
  Terminal,
  Shield,
  Activity,
  Play,
  RotateCcw,
  Sliders,
  Copy,
  Check,
  Server,
  Network,
  HelpCircle,
  Award,
  AlertTriangle,
  Sparkles,
  Lock,
  Workflow,
  Zap,
  Boxes,
  Compass,
  FileCode,
  ShieldCheck,
  RefreshCw,
  Router as RouterIcon,
  Wifi,
  Radio,
  Share2,
  Cpu,
  Monitor,
  HardDrive,
  Clock,
  Gauge,
  SlidersHorizontal,
  ExternalLink,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { NetPhase2Supplement } from "./NetworkPhase2Widgets";

const PHASE2_MOD_01_DATA = {"kicker":"Module 01 • Verified Evidence","title":"From a laptop to a service","blocks":[{"type":"p","text":"A home router often combines several roles (Ethernet switch, access point, IP router, DHCP service and NAT/firewall). These are logical functions, not interchangeable hardware. A switch normally forwards link-layer frames within a broadcast domain; a router chooses a next hop between IP networks. An access point connects wireless clients to the distribution system. A network interface translates software requests into link-specific transmissions. Copper Ethernet and optical Ethernet can carry the same higher-layer protocol while using different physical signaling."},{"type":"p","text":"Imagine opening a training service with a hostname. The host may look up DNS, selects a route, resolves the link-layer next hop when needed, builds a frame and transmits. Intermediate routers remove the arriving link framing and create outgoing framing while forwarding the IP packet. Server replies return via a potentially different route. The path diagram deliberately omits NAT and tunnels from its simplest example; if present, those mechanisms can change visible headers."},{"type":"h3","text":"Cost of one 1,500-byte packet"},{"type":"p","text":"Use two sequential store-and-forward links at 100 Mb/s, total distance 100 km, propagation speed 200,000 km/s, and per-link-stage queueing 0.4 ms plus processing 0.1 ms. Assume these two overhead values apply at both stages for this teaching model. Transmission per link = 12,000 bits / 100,000,000 bits/s = 0.12 ms. Total transmission = 0.24 ms. Propagation = 100 / 200,000 s = 0.50 ms. Queueing = 0.80 ms and processing = 0.20 ms. End-to-end one-way delay = **1.74 ms**. A lower speed or extra queue increases the result; a faster link does not make signals propagate faster."},{"type":"p","text":"With 100 Mb/s and measured RTT 40 ms, BDP = 100,000,000 × 0.04 = 4,000,000 bits = **500,000 bytes** (about 488 KiB). BDP approximates the amount of data in flight needed to fill that path, not a guarantee of throughput."},{"type":"p","text":"**Local lab:** From the pack root run `python3 lab/network_workbench.py delay` and `python3 lab/network_workbench.py bdp_bytes`. Recalculate with one link or a 10× larger rate. Count serialization separately from loss retransmission."}],"visuals":[{"src":"/networks-content/assets/network-hardware.webp","alt":"AI-generated overhead illustration of an Ethernet switch, router, Ethernet patch cable and connector, fiber-optic patch cable and SFP transceiver, wireless access point and network interface card.","width":1280,"height":853,"badge":"AI-generated illustrative hardware layout","caption":"AI-generated hardware illustration, not a verified product photograph. Connector shapes and cable colors are illustrative; confirm compatibility using equipment specifications."},{"src":"/networks-content/assets/net01-path.svg","alt":"Laptop sends a frame via access point or switch to a router, which reframes across the WAN toward a server.","width":1200,"height":600,"badge":"Original teaching diagram (illustrative model)","caption":"From laptop to remote service — Original vector teaching diagram; declared illustrative models or decoded synthetic capture, not a hardware measurement or external screenshot."},{"src":"/networks-content/assets/terminal-delay.svg","alt":"Local teaching model computed 1.74 ms one-way and 500000 bytes BDP.","width":1200,"height":376,"badge":"Verified local output transcript (not UI screenshot)","caption":"Delay and BDP reference output — Rendered compact transcript or selected output from actual local execution of supplied models/decoder/loopback; see qa outputs; not a UI screenshot."}],"downloads":[{"href":"/networks-content/captures/network-learner-lab.zip","label":"network-learner-lab.zip"},{"href":"/networks-content/lab/network_workbench.py","label":"network_workbench.py"}],"downloadNote":"Unzip network-learner-lab.zip and run Python 3 standard-library commands from its extracted root.","qa":[{"label":"Practice","question":"If propagation dominates, does upgrading only link bandwidth eliminate latency?","answer":"No. It reduces transmission delay, but propagation, queue and processing remain."},{"label":"Interview","question":"Why can two links with the same line rate have different goodput?","answer":"Protocol overhead, retransmissions, congestion, loss, buffering and application behavior change delivered useful bytes per second."}],"references":[{"label":"Internet protocol specifications","href":"https://www.rfc-editor.org/"},{"label":"IETF networking standards","href":"https://www.ietf.org/standards/"}]};

import { useSyncedTopic } from "../utils/navigation";

/* -------------------------------------------------------------------------- */
/* COMPUTER NETWORKS & INTERNET ENGINEERING: MODULE 1                         */
/* Introduction to Computer Networks & Internet Architecture                  */
/* MIT 6.02/6.033, Stanford CS144, UC Berkeley CS168, CMU 15-441, Princeton   */
/* -------------------------------------------------------------------------- */

export default function NetworkIntro() {
  const { data: moduleData, loading, error, reload } = useModuleContent("computer-networks", "intro");
  const navigate = useNavigate();

  // Navigation & Workspace State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(1);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'interactive-lab' | 'packet-tracer' | 'diagnostics' | 'quiz'
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE CALCULATOR 1: END-TO-END DELAY & PACKET SWITCHING              */
  /* -------------------------------------------------------------------------- */
  const [packetSizeBits, setPacketSizeBits] = useState(12000); // 1500 bytes = 12000 bits
  const [linkBandwidthMbps, setLinkBandwidthMbps] = useState(100); // 100 Mbps
  const [linkDistanceKm, setLinkDistanceKm] = useState(2500); // 2500 km
  const [propSpeedKmS, setPropSpeedKmS] = useState(200000); // 200,000 km/s in fiber
  const [queueingDelayMs, setQueueingDelayMs] = useState(2.5); // 2.5 ms
  const [processingDelayMs, setProcessingDelayMs] = useState(0.5); // 0.5 ms
  const [routerHops, setRouterHops] = useState(4); // 4 router hops

  const delayCalculations = useMemo(() => {
    const linkBps = linkBandwidthMbps * 1000000;
    // Transmission delay = L / R (in ms)
    const transDelayMs = (packetSizeBits / linkBps) * 1000;
    // Propagation delay per link = d / s (in ms)
    const propDelayPerHopMs = (linkDistanceKm / routerHops / propSpeedKmS) * 1000;
    const totalPropDelayMs = (linkDistanceKm / propSpeedKmS) * 1000;

    // Per-hop delay = transmission + propagation + queueing + processing
    const totalQueueingMs = queueingDelayMs * routerHops;
    const totalProcessingMs = processingDelayMs * routerHops;
    const totalTransmissionMs = transDelayMs * routerHops; // store and forward at each hop
    const totalEndToEndMs = totalTransmissionMs + totalPropDelayMs + totalQueueingMs + totalProcessingMs;

    // Bandwidth-Delay Product (BDP) in bits = Bandwidth (bps) * RTT (seconds)
    // Assuming symmetric RTT = 2 * totalEndToEnd
    const rttSec = (totalEndToEndMs * 2) / 1000;
    const bdpBits = linkBps * rttSec;
    const bdpKBytes = (bdpBits / 8 / 1024).toFixed(1);

    return {
      transDelayMs: transDelayMs.toFixed(3),
      totalTransmissionMs: totalTransmissionMs.toFixed(2),
      propDelayPerHopMs: propDelayPerHopMs.toFixed(2),
      totalPropDelayMs: totalPropDelayMs.toFixed(2),
      totalQueueingMs: totalQueueingMs.toFixed(2),
      totalProcessingMs: totalProcessingMs.toFixed(2),
      totalEndToEndMs: totalEndToEndMs.toFixed(2),
      bdpKBytes,
    };
  }, [packetSizeBits, linkBandwidthMbps, linkDistanceKm, propSpeedKmS, queueingDelayMs, processingDelayMs, routerHops]);

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE SIMULATOR 2: PACKET TRACER & DEVICE FORWARDING                 */
  /* -------------------------------------------------------------------------- */
  const [traceStep, setTraceStep] = useState(0);

  const packetTraceSteps = [
    {
      step: 0,
      title: "1. Application Layer (Browser)",
      device: "Client Laptop (192.168.1.50)",
      action: "Constructs HTTP GET /index.html and queries DNS for server IP (93.184.216.34).",
      pdu: "HTTP Request Data payload",
      headerInfo: "Host: example.com, User-Agent: Mozilla/5.0, Accept: text/html",
      forwardingLevel: "Application Process",
    },
    {
      step: 1,
      title: "2. Transport Layer Encapsulation",
      device: "Client OS Kernel TCP Stack",
      action: "Segments HTTP data into TCP segment. Assigns ephemeral source port (54128) and destination port (443 / 80). Sets SEQ=1, ACK=1, SYN/ACK flags.",
      pdu: "TCP Segment",
      headerInfo: "Src Port: 54128, Dst Port: 443, Seq: 100, Checksum: 0x9f4a",
      forwardingLevel: "Transport Layer (End-to-End Reliability)",
    },
    {
      step: 2,
      title: "3. Network Layer Addressing",
      device: "Client OS Kernel IP Stack",
      action: "Encapsulates TCP segment into IPv4 Packet. Examines local routing table: destination 93.184.216.34 is outside local subnet /24, so route points to Default Gateway (192.168.1.1).",
      pdu: "IP Packet",
      headerInfo: "Src IP: 192.168.1.50, Dst IP: 93.184.216.34, TTL: 64, Protocol: 6 (TCP)",
      forwardingLevel: "Network Layer (Logical Routing)",
    },
    {
      step: 3,
      title: "4. Data Link Layer (Ethernet Framing)",
      device: "Client NIC (Physical Layer)",
      action: "Kernel consults ARP table for Default Gateway IP (192.168.1.1) to find its MAC address (00:1a:2b:3c:4d:5e). Generates Ethernet Frame with Frame Check Sequence (FCS/CRC).",
      pdu: "Ethernet Frame",
      headerInfo: "Src MAC: aa:bb:cc:11:22:33, Dst MAC: 00:1a:2b:3c:4d:5e, EtherType: 0x0800 (IPv4)",
      forwardingLevel: "Data Link Layer (Local Hop Delivery)",
    },
    {
      step: 4,
      title: "5. L2 Ethernet Switch Forwarding",
      device: "Office Switch (Layer 2)",
      action: "Reads incoming frame on Port 3. Inspects Dst MAC (00:1a:2b:3c:4d:5e). Matches CAM/MAC table: forwards frame directly out Port 24 towards router without modifying IP or TCP headers.",
      pdu: "Ethernet Frame (Unmodified IP Packet)",
      headerInfo: "Switch forwards based solely on Layer 2 MAC address. Frame payload is untouched.",
      forwardingLevel: "Layer 2 MAC Forwarding (Hardware ASIC Switching)",
    },
    {
      step: 5,
      title: "6. L3 Default Gateway Router & NAT",
      device: "Border Router / Gateway (192.168.1.1)",
      action: "Receives frame, verifies FCS. Strips L2 frame header. Inspects L3 Dst IP (93.184.216.34). Performs NAT: changes Src IP to Public IP (203.0.113.88). Decrements TTL (63). Re-encapsulates into WAN fiber frame with new next-hop ISP router MAC.",
      pdu: "Modified IP Packet in WAN Frame",
      headerInfo: "New Src IP: 203.0.113.88, TTL: 63, New Dst MAC: ISP Gateway Router",
      forwardingLevel: "Layer 3 Routing & Network Address Translation (NAT)",
    },
    {
      step: 6,
      title: "7. Autonomous System (ISP Transit & Peering)",
      device: "Tier-1 / Transit Backbone Routers (BGP)",
      action: "Core optical routers perform longest-prefix match on routing tables (BGP/CIDR). Each hop decrements TTL and forwards packet across fiber optic links using statistical multiplexing.",
      pdu: "IP Datagram over MPLS / Optical Transport",
      headerInfo: "High-speed transit across autonomous systems (ASNs) via Internet Exchange Points (IXPs).",
      forwardingLevel: "Global Internet Core Packet Switching",
    },
    {
      step: 7,
      title: "8. Server Decapsulation & Response",
      device: "Web Server (93.184.216.34)",
      action: "Server NIC verifies frame CRC -> IP stack checks Dst IP -> TCP reassembles stream on Port 443 -> Nginx/HTTP server receives GET request and prepares HTTP 200 OK response payload.",
      pdu: "Decapsulated HTTP Request Stream",
      headerInfo: "Handed over to web server application process; handshake completes.",
      forwardingLevel: "Application Server Response Processing",
    },
  ];

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE SIMULATOR 3: NETWORK CLI DIAGNOSTICS TERMINAL                  */
  /* -------------------------------------------------------------------------- */
  const [activeCliCommand, setActiveCliCommand] = useState("ping");

  const cliCommandsData = moduleData?.commands || {};

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE QUIZ & ASSESSMENT (10 COMPREHENSIVE UNIVERSITY QUESTIONS)     */
  /* -------------------------------------------------------------------------- */
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizQuestions = moduleData?.quiz || [];

  const handleSelectOption = (questionId, optionIdx) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    quizQuestions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) {
        score += 1;
      }
    });
    return score;
  };

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE SIMULATOR 4: WI-FI TROUBLESHOOTING RUNBOOK                     */
  /* -------------------------------------------------------------------------- */
  const [troubleshootStep, setTroubleshootStep] = useState(1);
  const [diagnosedIssue, setDiagnosedIssue] = useState(null);

    if (loading) {
    return <ModuleLoadingSkeleton track="networks" currentModuleId="intro" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="networks" currentModuleId="intro" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col font-sans selection:bg-[#FF6B2C] selection:text-white">
      <div className="flex-1 flex flex-col max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Global Navigation Bar */}
        <ModuleNav
          track="networks"
          currentModuleId="intro"
        />

        {/* Module Header Card */}
        <header className="mb-8 rounded-xl border border-[#E5E5E5] bg-white/85 p-6 sm:p-8 text-[#111111]">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-1 font-mono text-[11px] font-bold text-[#C2410C] uppercase tracking-wider">
              <Network size={12} className="text-[#FF6B2C]" />
              Course: Computer Networks & Internet Engineering
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-bold text-[#555555]">
              Module 1 of 24
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-bold text-[#555555]">
              University Level · MIT / Stanford / Berkeley / CMU / Princeton
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#111111]">
            Introduction to Computer Networks & Internet Architecture
          </h1>
          <p className="mt-3 text-sm md:text-base text-[#555555] max-w-4xl leading-relaxed">
            Establish the core foundations of computer networking—from electrical signal encoding and local Ethernet switching to global BGP routing, TCP/IP protocol stacks, packet switching mathematics, and defensive network security.
          </p>
        </header>

        {/* Tab Navigation Controls */}
        <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-3 mb-6 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("theory")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "theory"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <BookOpen size={14} />
            <span>Curriculum & Deep Theory</span>
          </button>

          <button
            onClick={() => setActiveTab("delay-calculator")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "delay-calculator"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Gauge size={14} />
            <span>Interactive Delay & BDP Calculator</span>
          </button>

          <button
            onClick={() => setActiveTab("packet-tracer")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "packet-tracer"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Workflow size={14} />
            <span>Interactive 8-Step Packet Tracer</span>
          </button>

          <button
            onClick={() => setActiveTab("diagnostics")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "diagnostics"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Terminal size={14} />
            <span>CLI Diagnostic Toolkit</span>
          </button>

          <button
            onClick={() => setActiveTab("quiz")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "quiz"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Award size={14} />
            <span>Assessment & Quiz (10 Questions)</span>
          </button>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: CURRICULUM & DEEP THEORY (SECTIONS 1.1 - 1.12)              */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "theory" && (
          <div className="space-y-8">
            {/* Section 1.1: Networking Fundamentals */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Network size={14} />
                <span>1.1 — Networking Fundamentals</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                What is a Computer Network & Why Do Networks Exist?
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                A <strong>computer network</strong> is an interconnected collection of autonomous computing devices (hosts, servers, routers, mobile endpoints) that exchange data across physical or wireless communication channels using standardized rules called <strong>protocols</strong>. Networks transform isolated standalone computers into collaborative, fault-tolerant distributed systems.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  {
                    title: "1. Sender",
                    desc: "The originating source process generating the message data.",
                    icon: Monitor,
                  },
                  {
                    title: "2. Receiver",
                    desc: "The destination application process receiving the stream or datagram.",
                    icon: Server,
                  },
                  {
                    title: "3. Message",
                    desc: "The application payload (HTTP, video, RPC, telemetry).",
                    icon: FileCode,
                  },
                  {
                    title: "4. Transmission Medium",
                    desc: "Physical conduit (twisted pair copper, fiber optics, radio waves).",
                    icon: Radio,
                  },
                  {
                    title: "5. Protocol",
                    desc: "Formal rules governing format, timing, sequencing, and error control.",
                    icon: Workflow,
                  },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="rounded-xl border border-[#E5E5E5]/70 bg-[#FAFAFA]/70 p-4">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F4F4F5] text-[#C2410C] mb-2">
                        <Icon size={18} />
                      </div>
                      <h4 className="text-xs font-bold text-[#111111]">{item.title}</h4>
                      <p className="mt-1 text-[11px] text-[#6B6B6B] leading-normal">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4">
                <h4 className="text-xs font-bold text-[#111111] flex items-center gap-1.5">
                  <Sparkles size={14} className="text-[#C2410C]" />
                  <span>The Four Essential Characteristics of Effective Communication</span>
                </h4>
                <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs text-[#555555]">
                  <div>
                    <strong className="text-[#111111] block">1. Delivery & Addressing:</strong>
                    Data must arrive at the precise intended destination interface and application socket.
                  </div>
                  <div>
                    <strong className="text-[#111111] block">2. Accuracy & Integrity:</strong>
                    Bits must not be altered, inverted, or lost in transit without detection (CRC, checksums).
                  </div>
                  <div>
                    <strong className="text-[#111111] block">3. Timeliness:</strong>
                    Data must be delivered within bounded latency without excessive jitter or starvation.
                  </div>
                  <div>
                    <strong className="text-[#111111] block">4. Reliability & Availability:</strong>
                    Networks must gracefully recover from link cuts and hardware failures without corrupting state.
                  </div>
                </div>
              </div>
            </section>

            {/* Section 1.2: Types of Computer Networks */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Globe size={14} />
                <span>1.2 — Types of Computer Networks</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Geographic Scope, Ownership & Architecture
              </h2>
              <p className="mt-2 text-sm text-[#555555]">
                Networks are categorized by geographic span, physical media, administrative ownership, and performance characteristics:
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] bg-[#F4F4F5]/70 font-mono text-[#555555]">
                      <th className="py-2.5 px-3">Network Type</th>
                      <th className="py-2.5 px-3">Typical Range</th>
                      <th className="py-2.5 px-3">Bandwidth / Latency</th>
                      <th className="py-2.5 px-3">Key Technologies</th>
                      <th className="py-2.5 px-3">Typical Production Examples</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] text-[#555555]">
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">PAN (Personal Area)</td>
                      <td className="py-2.5 px-3">&lt; 10 meters</td>
                      <td className="py-2.5 px-3">1 - 24 Mbps · 5-20 ms</td>
                      <td className="py-2.5 px-3">Bluetooth, BLE, USB 4, Zigbee</td>
                      <td className="py-2.5 px-3">Smartphones, smartwatches, wearable sensors</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">LAN (Local Area)</td>
                      <td className="py-2.5 px-3">&lt; 1 - 2 km (building/campus)</td>
                      <td className="py-2.5 px-3">1 Gbps - 100 Gbps · &lt; 1 ms</td>
                      <td className="py-2.5 px-3">IEEE 802.3 Ethernet, Wi-Fi 6E/7, VLANs</td>
                      <td className="py-2.5 px-3">Office switches, university labs, home networks</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">MAN (Metropolitan Area)</td>
                      <td className="py-2.5 px-3">10 - 50 km (metro city)</td>
                      <td className="py-2.5 px-3">10 Gbps - 400 Gbps · 1-5 ms</td>
                      <td className="py-2.5 px-3">Metro Ethernet, Dark Fiber, DWDM rings</td>
                      <td className="py-2.5 px-3">Municipal networks, multi-campus universities</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">WAN (Wide Area)</td>
                      <td className="py-2.5 px-3">Global / Cross-Continent</td>
                      <td className="py-2.5 px-3">Variable · 10 - 250 ms RTT</td>
                      <td className="py-2.5 px-3">Submarine fiber cables, BGP, MPLS, SD-WAN</td>
                      <td className="py-2.5 px-3">The Global Public Internet, Cloud AWS/GCP backbones</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">SAN / Data Center</td>
                      <td className="py-2.5 px-3">&lt; 500 meters (facility)</td>
                      <td className="py-2.5 px-3">100 - 800 Gbps · &lt; 5 µs</td>
                      <td className="py-2.5 px-3">InfiniBand, RoCE v2, NVMe-oF, Leaf-Spine</td>
                      <td className="py-2.5 px-3">AI GPU clusters, distributed storage pools</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50 p-4 text-xs">
                  <h4 className="font-bold text-[#111111]">Intranet</h4>
                  <p className="mt-1 text-[#6B6B6B]">
                    A strictly private, authenticated enterprise network accessible only to verified corporate employees and internal microservices.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50 p-4 text-xs">
                  <h4 className="font-bold text-[#111111]">Extranet</h4>
                  <p className="mt-1 text-[#6B6B6B]">
                    A controlled private network extending access to authorized partners, vendors, and trusted external clients through secure VPN tunnels or mTLS.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/50 p-4 text-xs">
                  <h4 className="font-bold text-[#111111]">Internet</h4>
                  <p className="mt-1 text-[#6B6B6B]">
                    The worldwide decentralized network of networks, interconnected via public Internet Exchange Points (IXPs) and Autonomous Systems using BGP.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 1.3: Network Devices and Their Responsibilities */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <RouterIcon size={14} />
                <span>1.3 — Network Devices and Responsibilities</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Hardware & Software Building Blocks
              </h2>
              <p className="mt-2 text-sm text-[#555555]">
                Operating systems engineers and network architects must understand the exact layer boundaries and forwarding logic of each device:
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    name: "Network Interface Card (NIC)",
                    layer: "Layer 1 & Layer 2",
                    desc: "Hardware controller managing physical transceiver, serialization, MAC address framing, DMA ring buffers, and hardware offloads (TSO, LRO, Checksum).",
                  },
                  {
                    name: "Repeater & Legacy Hub",
                    layer: "Layer 1 (Physical)",
                    desc: "Pure electrical bit regenerators with zero intelligence. Broadcasts all electrical signals out every port, creating a single shared collision domain.",
                  },
                  {
                    name: "Layer 2 Bridge & Switch",
                    layer: "Layer 2 (Data Link)",
                    desc: "Inspects incoming Ethernet frames. Learns MAC addresses to build CAM tables. Forward frames only to the designated port, eliminating collision domains while maintaining a broadcast domain.",
                  },
                  {
                    name: "Layer 3 Router",
                    layer: "Layer 3 (Network)",
                    desc: "Interconnects separate IP subnets. Inspects destination IP addresses, decrements TTL, recomputes checksums, and selects outbound interfaces via routing tables (FIB).",
                  },
                  {
                    name: "Wireless Access Point (AP)",
                    layer: "Layer 2 Bridge",
                    desc: "Bridges IEEE 802.11 wireless radio frames onto IEEE 802.3 wired Ethernet frames, handling client association, WPA3 encryption, and roaming handoffs.",
                  },
                  {
                    name: "Next-Gen Firewall (NGFW)",
                    layer: "Layers 3 through 7",
                    desc: "Enforces security trust boundaries via stateful packet inspection (SPI), TCP session tracking, deep packet inspection (DPI), and zero-trust policies.",
                  },
                ].map((dev, idx) => (
                  <div key={idx} className="rounded-xl border border-[#E5E5E5]/80 bg-[#FAFAFA]/70 p-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-[#111111]">{dev.name}</span>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#F4F4F5] text-[#C2410C]">
                        {dev.layer}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#555555] leading-relaxed">{dev.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 1.5: Packet Switching vs Circuit Switching */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Workflow size={14} />
                <span>1.5 — Packet Switching versus Circuit Switching</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Resource Allocation & Statistical Multiplexing
              </h2>
              <p className="mt-2 text-sm text-[#555555]">
                The fundamental architectural debate that shaped the modern Internet: dedicated channels vs. on-demand statistical multiplexing.
              </p>

              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-[#111111]">Packet Switching (The Modern Internet)</h3>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Standard
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-[#555555]">
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 mt-0.5 shrink-0" />
                      <span><strong>Statistical Multiplexing:</strong> Link capacity is shared dynamically among active senders. Idle senders consume zero resources.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 mt-0.5 shrink-0" />
                      <span><strong>Store-and-Forward:</strong> Routers must receive the complete packet and verify its CRC before transmitting it on the outbound link.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 mt-0.5 shrink-0" />
                      <span><strong>No Dedicated State:</strong> Individual routers do not need to reserve state for millions of simultaneous streams, maximizing scalability.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="text-amber-600 mt-0.5 shrink-0" />
                      <span><strong>Trade-off:</strong> Subject to queueing delays, jitter, and buffer overflow packet loss during traffic bursts.</span>
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-[#111111]">Circuit Switching (Legacy PSTN Telecom)</h3>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#E5E5E5] text-[#555555]">
                      Legacy / Niche
                    </span>
                  </div>
                  <ul className="space-y-2 text-xs text-[#555555]">
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="text-[#6B6B6B] mt-0.5 shrink-0" />
                      <span><strong>Dedicated Reservation:</strong> A fixed slice of transmission capacity (FDM or TDM slot) is reserved end-to-end before data transfers.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="text-[#6B6B6B] mt-0.5 shrink-0" />
                      <span><strong>Deterministic Delay:</strong> Once established, zero queueing delay and zero jitter occur during transmission.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="text-red-500 mt-0.5 shrink-0" />
                      <span><strong>Severe Inefficiency:</strong> Silent periods during human speech or paused web downloads leave the reserved circuit completely idle.</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <CheckCircle2 size={13} className="text-red-500 mt-0.5 shrink-0" />
                      <span><strong>Setup Overhead:</strong> Requires explicit connection setup and teardown signaling (call blocking when circuits are full).</span>
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 1.6: Network Topologies & Architectures */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Boxes size={14} />
                <span>1.6 — Topologies & Data Center Architectures</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Physical Topologies vs. Modern Leaf-Spine Fabrics
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="text-xs font-bold text-[#111111]">Star Topology (Standard Office/LAN)</h4>
                  <p className="mt-1 text-[11px] text-[#555555]">
                    All devices connect to a central switch. Single link failure affects only one host. If the central switch dies, the entire subnet fails.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="text-xs font-bold text-[#111111]">Mesh Topology (WAN Core & Backbone)</h4>
                  <p className="mt-1 text-[11px] text-[#555555]">
                    High redundancy. Full mesh formula: N(N - 1) / 2 physical links. Partial mesh is used across Internet transit providers to balance cost and fault tolerance.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                  <h4 className="text-xs font-bold text-[#111111]">Leaf-Spine Fabric (Modern Cloud DC)</h4>
                  <p className="mt-1 text-[11px] text-[#555555]">
                    Every Leaf switch connects to every Spine switch. Eliminates STP blocking, provides uniform 2-hop server-to-server latency, and utilizes ECMP across all paths.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 1.7: Communication Models (OSI vs TCP/IP) */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Layers size={14} />
                <span>1.7 — Network Communication Models: OSI vs TCP/IP</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Layered Abstractions, Headers & Encapsulation
              </h2>
              <p className="mt-2 text-sm text-[#555555]">
                Layering provides modularity: changes in physical hardware (e.g. Wi-Fi to Fiber) do not require rewriting web browsers or database applications.
              </p>

              <div className="mt-6 space-y-2">
                {[
                  {
                    osi: "7. Application",
                    tcp: "Application Layer",
                    pdu: "Data / Message",
                    role: "HTTP/3, DNS, SSH, gRPC, TLS",
                    desc: "Exposes networking services to user software.",
                    color: "border-[#111111] bg-[#F4F4F5]",
                  },
                  {
                    osi: "6. Presentation",
                    tcp: "Application Layer",
                    pdu: "Data",
                    role: "JSON, Protobuf, TLS encryption, gzip",
                    desc: "Data serialization, encoding, compression, and encryption.",
                    color: "border-[#E5E5E5] bg-[#F4F4F5]",
                  },
                  {
                    osi: "5. Session",
                    tcp: "Application Layer",
                    pdu: "Data",
                    role: "RPC session state, WebSockets",
                    desc: "Coordinates dialog establishment and synchronization checkpoints.",
                    color: "border-[#E5E5E5] bg-[#F4F4F5]",
                  },
                  {
                    osi: "4. Transport",
                    tcp: "Transport Layer",
                    pdu: "Segment (TCP) / Datagram (UDP)",
                    role: "TCP (Ports, SEQ, ACK, Flow Control), UDP",
                    desc: "Process-to-process multiplexing, reassembly, congestion control.",
                    color: "border-[#D4D4D8] bg-[#FAFAFA]/40",
                  },
                  {
                    osi: "3. Network",
                    tcp: "Internet Layer",
                    pdu: "Packet / Datagram",
                    role: "IPv4, IPv6, ICMP, BGP, OSPF",
                    desc: "Logical host-to-host addressing, packet forwarding, routing tables.",
                    color: "border-[#D4D4D8] bg-[#FAFAFA]/40",
                  },
                  {
                    osi: "2. Data Link",
                    tcp: "Network Access / Link Layer",
                    pdu: "Frame",
                    role: "Ethernet (MAC addresses, 802.3), Wi-Fi (802.11), VLANs",
                    desc: "Node-to-node hop delivery on shared physical medium, FCS/CRC.",
                    color: "border-emerald-400 bg-emerald-50/40",
                  },
                  {
                    osi: "1. Physical",
                    tcp: "Network Access / Link Layer",
                    pdu: "Bits",
                    role: "100GBASE-LR4, Cat6A Copper, Radio frequencies",
                    desc: "Transmission of raw uninterpreted 1s and 0s as optical or voltage signals.",
                    color: "border-[#6B6B6B] bg-[#FAFAFA]/60",
                  },
                ].map((layer, i) => (
                  <div
                    key={i}
                    className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-3 rounded-xl border ${layer.color} text-xs`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-[#111111] w-32">{layer.osi}</span>
                      <span className="font-mono text-[#6B6B6B] hidden md:inline">({layer.tcp})</span>
                      <span className="font-bold text-[#111111]">{layer.desc}</span>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <span className="font-mono text-[10px] bg-white border border-[#E5E5E5] px-2 py-0.5 rounded text-[#555555]">
                        {layer.pdu}
                      </span>
                      <span className="font-mono text-[10px] font-bold text-[#C2410C] bg-[#F4F4F5] px-2 py-0.5 rounded">
                        {layer.role}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 1.8: Performance Metrics */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Gauge size={14} />
                <span>1.8 — Network Performance & Metrics</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Quantifying Link Performance: The 4 Delay Components
              </h2>
              <p className="mt-2 text-sm text-[#555555]">
                End-to-end packet delay across a network is expressed mathematically as:
              </p>
              <div className="mt-3 p-3 rounded-xl bg-[#111111] text-neutral-100 font-mono text-xs text-center">
                d_nodal = d_proc + d_queue + d_trans + d_prop
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs">
                  <h4 className="font-bold text-[#111111]">1. Processing Delay (d_proc)</h4>
                  <p className="mt-1 text-[#6B6B6B]">
                    Time router takes to inspect packet header, verify CRC checksum, and perform routing table lookup. Typically microseconds (&lt; 5 µs).
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs">
                  <h4 className="font-bold text-[#111111]">2. Queueing Delay (d_queue)</h4>
                  <p className="mt-1 text-[#6B6B6B]">
                    Time packet waits in router FIFO buffers for link transmission. Depends heavily on link traffic intensity (L × a / R). If intensity &gt; 1, packet loss occurs.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs">
                  <h4 className="font-bold text-[#111111]">3. Transmission Delay (d_trans)</h4>
                  <p className="mt-1 text-[#6B6B6B]">
                    Time to push all L bits of packet onto link of bandwidth R: d_trans = L / R. Function of packet length and wire speed.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs">
                  <h4 className="font-bold text-[#111111]">4. Propagation Delay (d_prop)</h4>
                  <p className="mt-1 text-[#6B6B6B]">
                    Time a bit takes to travel physical distance d at propagation speed s (speed of light in medium, ≈ 200,000 km/s): d_prop = d / s.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 1.10: Network Security Connections */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <ShieldCheck size={14} />
                <span>1.10 — Network Security Connections</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Network Attack Surface & Defensive Engineering
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-red-200/80 bg-red-50/40 p-4 text-xs">
                  <h4 className="font-bold text-red-950 flex items-center gap-1.5">
                    <AlertTriangle size={14} className="text-red-600" />
                    <span>Inherent Vulnerabilities of Base Protocols</span>
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-[#555555]">
                    <li>• <strong>Unauthenticated ARP:</strong> Allows malicious hosts to inject forged ARP replies (ARP Poisoning / Man-in-the-Middle).</li>
                    <li>• <strong>Cleartext Traffic:</strong> Unencrypted HTTP/FTP packets can be passively sniffed by any switch port mirror or rogue AP.</li>
                    <li>• <strong>IP Source Spoofing:</strong> Standard IP routing forwards by destination; ingress filtering (BCP 38) is needed to block spoofed source IPs.</li>
                    <li>• <strong>DNS Cache Poisoning:</strong> Unvalidated UDP DNS responses allow attackers to redirect web traffic to phishing servers.</li>
                  </ul>
                </div>

                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 text-xs">
                  <h4 className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <Shield size={14} className="text-emerald-700" />
                    <span>Defense-in-Depth Engineering Controls</span>
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-[#555555]">
                    <li>• <strong>Dynamic ARP Inspection (DAI) & 802.1X:</strong> Switches validate DHCP snooping bindings before forwarding ARP packets.</li>
                    <li>• <strong>Mandatory End-to-End TLS 1.3:</strong> Encrypts application payloads, provides forward secrecy, and authenticates server identities.</li>
                    <li>• <strong>VLAN Segmentation & Microsegmentation:</strong> Isolates guest Wi-Fi, employee laptops, and production database clusters.</li>
                    <li>• <strong>DNSSEC & DoH:</strong> Cryptographically signs DNS zone records and encrypts DNS queries over HTTPS.</li>
                  </ul>
                </div>
              </div>
            </section>
            <NetPhase2Supplement data={PHASE2_MOD_01_DATA} />
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: INTERACTIVE DELAY & BDP CALCULATOR                          */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "delay-calculator" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Gauge size={14} />
                <span>Interactive Mathematical Simulator</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                End-to-End Transmission, Propagation Delay & BDP Calculator
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                Adjust link bandwidth, distance, packet sizes, and router hops to observe the exact impact on transmission delay ($L/R$), propagation delay ($d/s$), and the Bandwidth-Delay Product.
              </p>
            </div>

            {/* Slider Controls */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 p-5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
              {/* Packet Size Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#111111] mb-1">
                  <span>Packet Size ($L$):</span>
                  <span className="font-mono text-[#C2410C]">{packetSizeBits} bits ({(packetSizeBits / 8).toFixed(0)} B)</span>
                </div>
                <input
                  type="range"
                  min="512"
                  max="72000"
                  step="512"
                  value={packetSizeBits}
                  onChange={(e) => setPacketSizeBits(Number(e.target.value))}
                  className="w-full accent-[#C2410C]"
                />
                <span className="text-[10px] text-[#6B6B6B]">Standard Ethernet MTU = 1500 B (12,000 bits)</span>
              </div>

              {/* Bandwidth Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#111111] mb-1">
                  <span>Link Bandwidth ($R$):</span>
                  <span className="font-mono text-[#C2410C]">{linkBandwidthMbps} Mbps</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10000"
                  step="10"
                  value={linkBandwidthMbps}
                  onChange={(e) => setLinkBandwidthMbps(Number(e.target.value))}
                  className="w-full accent-[#C2410C]"
                />
                <span className="text-[10px] text-[#6B6B6B]">10 Mbps (Home) to 10 Gbps (Core)</span>
              </div>

              {/* Total Distance Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#111111] mb-1">
                  <span>Total Fiber Distance ($d$):</span>
                  <span className="font-mono text-[#C2410C]">{linkDistanceKm} km</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="20000"
                  step="50"
                  value={linkDistanceKm}
                  onChange={(e) => setLinkDistanceKm(Number(e.target.value))}
                  className="w-full accent-[#C2410C]"
                />
                <span className="text-[10px] text-[#6B6B6B]">NYC to London ≈ 5,500 km</span>
              </div>

              {/* Intermediate Router Hops Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#111111] mb-1">
                  <span>Store-and-Forward Hops:</span>
                  <span className="font-mono text-[#C2410C]">{routerHops} router hops</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={routerHops}
                  onChange={(e) => setRouterHops(Number(e.target.value))}
                  className="w-full accent-[#C2410C]"
                />
                <span className="text-[10px] text-[#6B6B6B]">Each modeled store-and-forward link serializes the packet (L/R)</span>
              </div>

              {/* Queueing Delay Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#111111] mb-1">
                  <span>Avg Queueing Delay per Hop:</span>
                  <span className="font-mono text-[#C2410C]">{queueingDelayMs} ms</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="0.5"
                  value={queueingDelayMs}
                  onChange={(e) => setQueueingDelayMs(Number(e.target.value))}
                  className="w-full accent-[#C2410C]"
                />
                <span className="text-[10px] text-[#6B6B6B]">Buffer wait time before link is clear</span>
              </div>

              {/* Processing Delay Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#111111] mb-1">
                  <span>Processing Delay per Hop:</span>
                  <span className="font-mono text-[#C2410C]">{processingDelayMs} ms</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  step="0.1"
                  value={processingDelayMs}
                  onChange={(e) => setProcessingDelayMs(Number(e.target.value))}
                  className="w-full accent-[#C2410C]"
                />
                <span className="text-[10px] text-[#6B6B6B]">Header parsing & FIB routing lookup</span>
              </div>
            </div>

            {/* Calculated Results Display */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="p-4 rounded-xl border border-[#E5E5E5] bg-white">
                <span className="text-[10px] font-mono uppercase text-[#6B6B6B] font-bold">Total Transmission Delay</span>
                <div className="text-xl font-extrabold text-[#C2410C] font-mono mt-1">
                  {delayCalculations.totalTransmissionMs} ms
                </div>
                <p className="text-[11px] text-[#6B6B6B] mt-1">
                  Hop trans = {delayCalculations.transDelayMs} ms × {routerHops} hops
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#E5E5E5] bg-white">
                <span className="text-[10px] font-mono uppercase text-[#6B6B6B] font-bold">Total Propagation Delay</span>
                <div className="text-xl font-extrabold text-[#111111] font-mono mt-1">
                  {delayCalculations.totalPropDelayMs} ms
                </div>
                <p className="text-[11px] text-[#6B6B6B] mt-1">
                  Speed = 200,000 km/s in glass optical fiber
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#E5E5E5] bg-white">
                <span className="text-[10px] font-mono uppercase text-[#6B6B6B] font-bold">Total One-Way Latency</span>
                <div className="text-xl font-extrabold text-[#111111] font-mono mt-1">
                  {delayCalculations.totalEndToEndMs} ms
                </div>
                <p className="text-[11px] text-[#6B6B6B] mt-1">
                  Trans + Prop + {delayCalculations.totalQueueingMs}ms Queue + {delayCalculations.totalProcessingMs}ms Proc
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#E5E5E5] bg-white">
                <span className="text-[10px] font-mono uppercase text-[#6B6B6B] font-bold">Bandwidth-Delay Product</span>
                <div className="text-xl font-extrabold text-emerald-600 font-mono mt-1">
                  {delayCalculations.bdpKBytes} KB
                </div>
                <p className="text-[11px] text-[#6B6B6B] mt-1">
                  Data in flight needed to saturate link ($R \times RTT$)
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 3: INTERACTIVE 8-STEP PACKET TRACER                            */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "packet-tracer" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Workflow size={14} />
                <span>Interactive Architecture Journey</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Step-by-Step Packet Traversal: Laptop to Web Server
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                Observe how headers are attached, inspected, rewritten, and decapsulated as a request traverses switches, routers, NAT boundaries, and autonomous transit backbones.
              </p>
            </div>

            {/* Stepper Buttons */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {packetTraceSteps.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setTraceStep(idx)}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    traceStep === idx
                      ? "bg-[#111111] text-white"
                      : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                  }`}
                >
                  Step {idx + 1}
                </button>
              ))}
            </div>

            {/* Active Step Card */}
            <div className="rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3">
                <span className="text-sm font-black text-[#111111] font-mono">
                  {packetTraceSteps[traceStep].title}
                </span>
                <span className="text-xs font-bold text-[#111111] bg-[#F4F4F5] px-2.5 py-0.5 rounded-full">
                  {packetTraceSteps[traceStep].device}
                </span>
              </div>

              <div className="space-y-2 text-xs sm:text-sm text-[#555555]">
                <p>
                  <strong>Action:</strong> {packetTraceSteps[traceStep].action}
                </p>
                <p>
                  <strong>Protocol Data Unit (PDU):</strong>{" "}
                  <span className="font-mono font-bold text-[#111111]">{packetTraceSteps[traceStep].pdu}</span>
                </p>
                <p>
                  <strong>Layer / Forwarding Level:</strong>{" "}
                  <span className="font-mono text-[#111111]">{packetTraceSteps[traceStep].forwardingLevel}</span>
                </p>
              </div>

              <div className="rounded-xl border border-[#E5E5E5] bg-[#111111] p-3 font-mono text-xs text-[#6B6B6B]">
                <div className="text-[10px] text-neutral-400 uppercase font-bold mb-1">Header & Framing Payload Snapshot:</div>
                {packetTraceSteps[traceStep].headerInfo}
              </div>

              {/* Navigation controls within step */}
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={traceStep === 0}
                  onClick={() => setTraceStep((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#D4D4D8] bg-white text-xs font-bold text-[#555555] disabled:opacity-40 cursor-pointer"
                >
                  Previous Step
                </button>
                <span className="text-xs font-mono text-[#6B6B6B]">
                  Step {traceStep + 1} of {packetTraceSteps.length}
                </span>
                <button
                  disabled={traceStep === packetTraceSteps.length - 1}
                  onClick={() => setTraceStep((p) => Math.min(packetTraceSteps.length - 1, p + 1))}
                  className="px-3 py-1.5 rounded-lg bg-[#111111] text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                >
                  Next Step
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 4: CLI DIAGNOSTIC TOOLKIT                                      */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "diagnostics" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Terminal size={14} />
                <span>Hands-on Systems Engineering Toolkit</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Real-World Network Diagnostics & Triage Terminal
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                Network engineers never guess. Select a command to examine its real Linux production output, what it conclusively proves, and its analytical limitations.
              </p>
            </div>

            {/* Command Selector Buttons */}
            <div className="flex flex-wrap gap-2">
              {Object.keys(cliCommandsData).map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveCliCommand(key)}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer ${
                    activeCliCommand === key
                      ? "bg-[#111111] text-white"
                      : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                  }`}
                >
                  {cliCommandsData[key].cmd.split(" ")[0]}
                </button>
              ))}
            </div>

            {/* Terminal Window */}
            <div className="rounded-xl border border-[#111111] bg-[#111111] p-5 font-mono text-xs text-neutral-200 space-y-4">
              <div className="flex items-center justify-between border-b border-[#111111] pb-3">
                <div className="flex items-center gap-2 text-neutral-400">
                  <span className="h-3 w-3 rounded-full bg-red-500 inline-block" />
                  <span className="h-3 w-3 rounded-full bg-amber-500 inline-block" />
                  <span className="h-3 w-3 rounded-full bg-emerald-500 inline-block" />
                  <span className="ml-2 text-xs font-bold text-neutral-300">bash — Linux Networking Shell</span>
                </div>
                <button
                  onClick={() => copyCode(cliCommandsData[activeCliCommand].cmd, "cmd-copy")}
                  className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white cursor-pointer"
                >
                  {copiedCodeId === "cmd-copy" ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  <span>Copy Command</span>
                </button>
              </div>

              <div className="text-emerald-400 font-bold">$ {cliCommandsData[activeCliCommand].cmd}</div>

              <pre className="overflow-x-auto text-neutral-300 whitespace-pre leading-relaxed scrollbar-thin">
                {cliCommandsData[activeCliCommand].output}
              </pre>
            </div>

            {/* Engineering Evaluation Grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 text-xs">
                <span className="font-bold text-emerald-900 block mb-1">What This Result Conclusively Proves:</span>
                <p className="text-[#555555] leading-relaxed">{cliCommandsData[activeCliCommand].proves}</p>
              </div>
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 text-xs">
                <span className="font-bold text-amber-900 block mb-1">What This Result Does NOT Prove:</span>
                <p className="text-[#555555] leading-relaxed">{cliCommandsData[activeCliCommand].doesNotProve}</p>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 5: ASSESSMENT & QUIZ (10 QUESTIONS)                            */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "quiz" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Award size={14} />
                <span>Knowledge Assessment</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                University-Level Assessment: Computer Networks Foundations
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                10 rigorous multi-choice questions assessing protocols, delays, layered abstractions, topology tradeoffs, and network security.
              </p>
            </div>

            <div className="space-y-6">
              {quizQuestions.map((q, idx) => {
                const selectedOpt = quizAnswers[q.id];
                const isAnswered = selectedOpt !== undefined;
                const isCorrect = selectedOpt === q.correctIndex;

                return (
                  <div key={q.id} className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/60 p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs font-black text-[#111111]">
                        {idx + 1}. {q.question}
                      </span>
                      {quizSubmitted && (
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            isCorrect ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                          }`}
                        >
                          {isCorrect ? "Correct" : "Incorrect"}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedOpt === optIdx;
                        let optionStyle = "border-[#E5E5E5] bg-white hover:border-[#D4D4D8]";

                        if (quizSubmitted) {
                          if (optIdx === q.correctIndex) {
                            optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold";
                          } else if (isSelected && !isCorrect) {
                            optionStyle = "border-red-400 bg-red-50 text-red-950";
                          } else {
                            optionStyle = "border-[#E5E5E5] bg-white opacity-60";
                          }
                        } else if (isSelected) {
                          optionStyle = "border-[#C2410C] bg-[#F4F4F5] font-semibold text-[#111111]";
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer ${optionStyle}`}
                          >
                            <span className="font-mono text-neutral-400 mr-2">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <div className="mt-3 p-3 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] text-xs text-[#555555]">
                        <strong className="text-[#111111] block mb-0.5">Engineering Explanation:</strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Score & Submission Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E5E5E5]">
              {quizSubmitted ? (
                <div className="flex items-center gap-3">
                  <div className="text-lg font-black text-[#111111] font-mono">
                    Score: {calculateScore()} / {quizQuestions.length} ({((calculateScore() / quizQuestions.length) * 100).toFixed(0)}%)
                  </div>
                  <button
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D4D4D8] bg-white text-xs font-bold text-[#555555] hover:bg-[#FAFAFA] cursor-pointer"
                  >
                    <RotateCcw size={14} />
                    <span>Retake Assessment</span>
                  </button>
                </div>
              ) : (
                <button
                  disabled={Object.keys(quizAnswers).length < quizQuestions.length}
                  onClick={() => setQuizSubmitted(true)}
                  className="px-6 py-3 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-[#C2410C] disabled:opacity-50 cursor-pointer"
                >
                  Submit Assessment ({Object.keys(quizAnswers).length} / {quizQuestions.length} Answered)
                </button>
              )}
            </div>
          </div>
        )}

        {/* Footer Navigation Bar */}
        <div className="module-footer-nav mt-10 pt-6 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => navigate("/learning")}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E5E5] bg-white text-xs font-bold text-[#555555] hover:border-[#E5E5E5] hover:text-[#C2410C] transition cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>All Learning Tracks</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#6B6B6B]">
              Next: Module 2 — Network Models (OSI & TCP/IP)
            </span>
            <button
              onClick={() => navigate("/learning/networks/models")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-xs font-bold text-white hover:bg-[#C2410C] cursor-pointer"
            >
              <span>Module 2: Network Models</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
