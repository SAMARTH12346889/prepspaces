import useModuleContent from "../hooks/useModuleContent";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Layers,
  Terminal,
  Shield,
  Server,
  Network,
  Award,
  AlertTriangle,
  Sparkles,
  Workflow,
  FileCode,
  ShieldCheck,
  RotateCcw,
  Router as RouterIcon,
  Copy,
  Check,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Cpu,
  Monitor,
  Eye,
  Radio,
  FileText,
  Key,
  Globe,
  Lock,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { NetPhase2Supplement } from "./NetworkPhase2Widgets";

const PHASE2_MOD_02_DATA = {"kicker":"Module 02 • Verified Evidence","title":"A packet capture is evidence, not omniscience","blocks":[{"type":"p","text":"OSI is a conceptual seven-layer decomposition. Real Internet implementations frequently combine presentation/session functions into application protocols and libraries. The distinction remains useful: identify what each layer guarantees and which fields an observer can inspect. Link addresses identify a particular link's endpoints; IP addresses and transport endpoints describe routing and conversations. MAC addresses are typically rewritten across routed links. IP source/destination stay unchanged under ordinary forwarding, except mechanisms such as translation, proxies or tunneling. An IPv4 router decrements TTL and updates the IPv4 header checksum."},{"type":"p","text":"The supplied fictional capture is an Ethernet/IPv4 teaching file. Client 192.0.2.10 contacts service 198.51.100.20 through next hop 192.0.2.1. The client's Ethernet destination for service traffic is the gateway's MAC address, while the IP destination remains 198.51.100.20. Packet 8 carries TCP source port 50000, destination port 80 and 62 bytes of cleartext HTTP request. The captured TCP ACK value describes received bytes, not whether a human or application has read them."},{"type":"h3","text":"Read the nested headers"},{"type":"p","text":"Open `captures/perimeter-eth0-mirror.pcap` in Wireshark (offline). Select frame 8. Expand Ethernet II → IPv4 → TCP → HTTP if HTTP decoding is enabled. Inspect source and destination at each layer. Apply display filter `frame.number == 8`; compare the encoded payload with the validated worksheet image. Use `tcp.port == 80` to show this conversation. For command-line validation without Wireshark run `python3 lab/inspect_capture.py`."},{"type":"p","text":"If TLS is in use, a passive observation normally cannot read encrypted HTTP paths, headers or request bodies. It can still inspect visible link/IP/transport headers and some protocol metadata; details depend on TLS version, extension use, capture point and keys. The offline teaching packet uses cleartext HTTP intentionally, never real user credentials."}],"visuals":[{"src":"/networks-content/assets/net02-encapsulation.svg","alt":"Client frame to gateway MAC, router removes Ethernet header and next-link framing is added; IP destination stays 198.51.100.20.","width":1200,"height":600,"badge":"Original teaching diagram (illustrative model)","caption":"Encapsulation across two routed links — Original vector teaching diagram; declared illustrative models or decoded synthetic capture, not a hardware measurement or external screenshot."},{"src":"/networks-content/assets/packet-evidence.svg","alt":"Frames 5–10 show handshake and HTTP cleartext. Frame 8 has source 192.0.2.10 to 198.51.100.20, TCP 50000 to 80, absolute seq1001 ack7001 and 62 payload bytes.","width":1200,"height":600,"badge":"Original teaching diagram (illustrative model)","caption":"Decoded packet worksheet: frame 8 — Original vector teaching diagram; declared illustrative models or decoded synthetic capture, not a hardware measurement or external screenshot."}],"downloads":[{"href":"/networks-content/captures/network-learner-lab.zip","label":"network-learner-lab.zip"},{"href":"/networks-content/captures/perimeter-eth0-mirror.pcap","label":"perimeter-eth0-mirror.pcap"},{"href":"/networks-content/lab/inspect_capture.py","label":"inspect_capture.py"},{"href":"/networks-content/qa/pcap-reference.json","label":"pcap-reference.json"}],"downloadNote":"Synthetic teaching capture (SHA-256: 6b2c4df784393f062dd788d5e7d57bb8d2bcf3852f098c5560d618e0155ea366). Unzip network-learner-lab.zip and run Python scripts from its extracted root.","qa":[{"label":"Practice","question":"A remote server has IP 198.51.100.20. Why does the frame carry a gateway MAC?","answer":"The server is outside the local prefix; Ethernet only delivers the packet to the selected link-local next hop."},{"label":"Interview","question":"How do you isolate an application timeout by layer?","answer":"Check local link and IP configuration, route/neighbor, transport establishment, then name resolution and application/TLS evidence as appropriate. A successful lower-layer check is necessary evidence, not proof of end-to-end service availability."}],"references":[{"label":"Wireshark manual","href":"https://www.wireshark.org/docs/man-pages/wireshark"},{"label":"RFC 9293","href":"https://www.rfc-editor.org/rfc/rfc9293"}]};

import { useSyncedTopic } from "../utils/navigation";

/* -------------------------------------------------------------------------- */
/* COMPUTER NETWORKS & INTERNET ENGINEERING: MODULE 2                         */
/* Network Models — OSI & TCP/IP Protocol Architecture                        */
/* MIT 6.02/6.033, Stanford CS144, UC Berkeley CS168, CMU 15-441, Princeton   */
/* -------------------------------------------------------------------------- */

export default function NetworkModels() {
  const { data: moduleData, loading, error, reload } = useModuleContent("computer-networks", "models");
  const navigate = useNavigate();

  // Navigation & Workspace State
  const [selectedTopic, setSelectedTopic] = useSyncedTopic(2);
  const [activeTab, setActiveTab] = useState("theory"); // 'theory' | 'wireshark-lab' | 'encapsulation' | 'dependencies' | 'troubleshooting' | 'quiz' | 'report'
  const [copiedCodeId, setCopiedCodeId] = useState(null);

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE COMPONENT 1: WIRESHARK PACKET INSPECTOR                       */
  /* -------------------------------------------------------------------------- */
  const [selectedPacketIdx, setSelectedPacketIdx] = useState(0);
  const [expandedHeaders, setExpandedHeaders] = useState({
    eth: true,
    ip: true,
    tcp: true,
    app: true,
  });

  const toggleHeader = (headerKey) => {
    setExpandedHeaders((prev) => ({ ...prev, [headerKey]: !prev[headerKey] }));
  };

  const samplePackets = [
    {
      id: 1,
      name: "Packet #1: TLS application data over TCP port 443 (encrypted; illustrative model)",
      summary: "192.168.1.142:54210 → 104.21.58.192:443 [PSH, ACK] Seq=1 Ack=1 Len=517",
      eth: {
        srcMac: "52:54:00:12:34:56 (Client Laptop NIC)",
        dstMac: "00:1a:2b:3c:4d:5e (Default Gateway Router)",
        type: "0x0800 (IPv4)",
        fcs: "0x3f91ba02 (Verified Valid)",
      },
      ip: {
        version: "IPv4 (Header Length: 20 bytes)",
        tos: "0x00 (DSCP: CS0, ECN: Not-ECT)",
        totalLength: "537 bytes",
        identification: "0x4b21 (19233)",
        flags: "0x02, Don't fragment (DF)",
        ttl: "64 hops",
        protocol: "6 (TCP)",
        checksum: "0x7a82 [Correct]",
        srcIp: "192.168.1.142 (Private Client LAN)",
        dstIp: "104.21.58.192 (Cloudflare CDN Edge)",
      },
      transport: {
        proto: "TCP",
        srcPort: "54210 (Ephemeral)",
        dstPort: "443 (HTTPS / TLS)",
        seq: "1 (Relative sequence number)",
        ack: "1 (Relative acknowledgment number)",
        hdrLen: "32 bytes (Options: Timestamps)",
        flags: "PSH, ACK (Push data to application socket)",
        window: "64240 bytes (Calculated window size)",
        checksum: "0x2e11 [Verified]",
        urgentPointer: "0",
      },
      app: {
        proto: "TLSv1.3 / HTTP/2",
        type: "Application Data Protocol (Encrypted Transport Record)",
        length: "485 bytes ciphertext payload",
        details: "Protected by AES-256-GCM symmetric session keys derived via ECDHE (X25519) key exchange.",
      },
    },
    {
      id: 2,
      name: "Packet #2: DNS Query over UDP Port 53",
      summary: "192.168.1.142:51234 → 1.1.1.1:53 [DNS Query: prepspaces.com A]",
      eth: {
        srcMac: "52:54:00:12:34:56 (Client Laptop NIC)",
        dstMac: "00:1a:2b:3c:4d:5e (Default Gateway Router)",
        type: "0x0800 (IPv4)",
        fcs: "0x8821bc11 (Verified Valid)",
      },
      ip: {
        version: "IPv4 (Header Length: 20 bytes)",
        tos: "0x00 (Standard Delivery)",
        totalLength: "60 bytes",
        identification: "0x12fa (4858)",
        flags: "0x00 (Fragment Allowed)",
        ttl: "64 hops",
        protocol: "17 (UDP)",
        checksum: "0x91da [Correct]",
        srcIp: "192.168.1.142",
        dstIp: "1.1.1.1 (Cloudflare Public Resolver)",
      },
      transport: {
        proto: "UDP",
        srcPort: "51234 (Ephemeral client socket)",
        dstPort: "53 (Domain Name System)",
        length: "40 bytes (Header + Payload)",
        checksum: "0x5b3a [Verified]",
      },
      app: {
        proto: "DNS (Domain Name System)",
        type: "Standard Query (0x0000)",
        details: "Transaction ID: 0x7c41 | Questions: 1 (prepspaces.com, Type: A, Class: IN)",
      },
    },
    {
      id: 3,
      name: "Packet #3: TCP 3-Way Handshake SYN Packet",
      summary: "192.168.1.142:54210 → 104.21.58.192:443 [SYN] Seq=0 Win=65535 MSS=1460",
      eth: {
        srcMac: "52:54:00:12:34:56",
        dstMac: "00:1a:2b:3c:4d:5e",
        type: "0x0800 (IPv4)",
        fcs: "0x12ac4499",
      },
      ip: {
        version: "IPv4 (Header Length: 20 bytes)",
        tos: "0x00",
        totalLength: "60 bytes",
        identification: "0x0000",
        flags: "0x02 (DF)",
        ttl: "64 hops",
        protocol: "6 (TCP)",
        checksum: "0x44fa",
        srcIp: "192.168.1.142",
        dstIp: "104.21.58.192",
      },
      transport: {
        proto: "TCP",
        srcPort: "54210",
        dstPort: "443",
        seq: "0 (ISN Generated by OS Kernel CSPRNG)",
        ack: "0",
        hdrLen: "40 bytes (Includes TCP Options)",
        flags: "SYN (Synchronize Sequence Numbers)",
        window: "65535 (Window Scale = 8 -> 16.7MB Max)",
        options: "MSS: 1460 bytes | SACK Permitted | Timestamp | Window Scale: 8",
      },
      app: {
        proto: "None (Connection Handshake Phase)",
        type: "No Application Payload in initial SYN",
        details: "Establishes buffer allocations, initial sequence numbers, and MTU bounds before data exchange.",
      },
    },
  ];

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE COMPONENT 2: ENCAPSULATION & ROUTER FRAME REPLACEMENT         */
  /* -------------------------------------------------------------------------- */
  const [encapStep, setEncapStep] = useState(0);

  const encapStages = [
    {
      stage: 0,
      layer: "Layer 7 — Application Layer (Browser)",
      pdu: "HTTP Request Data",
      description: "User types URL. Browser formats plain ASCII/binary application data: GET /api/v1/status HTTP/1.1\\r\\nHost: api.prepspaces.com\\r\\n",
      headers: "Application Data Payload (128 bytes)",
      color: "bg-[#F4F4F5] text-[#C2410C] border-[#E5E5E5]",
    },
    {
      stage: 1,
      layer: "Layer 4 — Transport Layer (TCP Encapsulation)",
      pdu: "TCP Segment",
      description: "Kernel TCP stack prepends 20-byte TCP header with Source Port 53421, Destination Port 443, Sequence Number, and Checksum.",
      headers: "[TCP Header: Ports 53421 → 443 | SEQ=1001] + [Application Payload]",
      color: "bg-[#F4F4F5] text-[#111111] border-[#D4D4D8]",
    },
    {
      stage: 2,
      layer: "Layer 3 — Internet Layer (IP Encapsulation)",
      pdu: "IPv4 Packet",
      description: "Kernel IP layer prepends 20-byte IP header with Source IP 192.168.1.50, Destination IP 93.184.216.34, Protocol=6 (TCP), and TTL=64.",
      headers: "[IP Header: 192.168.1.50 → 93.184.216.34 | TTL=64] + [TCP Segment]",
      color: "bg-[#F4F4F5] text-[#111111] border-[#D4D4D8]",
    },
    {
      stage: 3,
      layer: "Layer 2 — Data Link Layer (Ethernet Framing)",
      pdu: "Ethernet Frame",
      description: "NIC prepends 14-byte Ethernet Header (Client MAC → Gateway Router MAC) and appends 4-byte CRC/FCS trailer for error detection.",
      headers: "[Ethernet Header: Client MAC → Gateway MAC] + [IP Packet] + [FCS Trailer]",
      color: "bg-emerald-100 text-emerald-800 border-emerald-300",
    },
    {
      stage: 4,
      layer: "Router Hop — Decapsulation & Re-framing",
      pdu: "WAN Frame (Modified)",
      description: "CRITICAL CONCEPT: Router strips incoming Ethernet header/trailer, decrements TTL to 63, inspects Destination IP, and prepends a brand new Layer 2 header matching next-hop ISP router! End-to-end IP and TCP headers remain intact.",
      headers: "[NEW ISP WAN MAC Header] + [Preserved IP Packet (TTL=63)] + [New FCS Trailer]",
      color: "bg-[#FFF4EE] text-[#C2410C] border-[#FFD4C0]",
    },
    {
      stage: 5,
      layer: "Server Delivery — Decapsulation Stack",
      pdu: "Application Payload Received",
      description: "Server NIC verifies FCS → IP layer confirms destination IP → TCP layer verifies checksum and delivers stream to Port 443 socket listener (Nginx/Node).",
      headers: "Application Process receives original 128-byte HTTP payload.",
      color: "bg-[#111111] text-white border-[#111111]",
    },
  ];

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE COMPONENT 3: PROTOCOL DEPENDENCY & FAILURE SIMULATOR          */
  /* -------------------------------------------------------------------------- */
  const [failedComponent, setFailedComponent] = useState(null);

  const dependencyNodes = [
    {
      id: "phy",
      name: "Physical Link (Ethernet / Wi-Fi)",
      layer: "L1/L2",
      fails: "All network communication halts immediately. Carrier down, 0% packets transmitted.",
    },
    {
      id: "arp",
      name: "Gateway ARP Resolution",
      layer: "L2",
      fails: "Host cannot determine Gateway MAC. Local routing stalls with 'Destination Host Unreachable'.",
    },
    {
      id: "dhcp",
      name: "DHCP IP Configuration",
      layer: "L7 (L3 bootstrap)",
      fails: "Host falls back to APIPA (169.254.x.x) or has no IP/default gateway; cannot route to public Internet.",
    },
    {
      id: "dns",
      name: "Recursive DNS Resolver (UDP 53)",
      layer: "L7",
      fails: "Host can ping 8.8.8.8, but cannot resolve 'prepspaces.com'. Web browsers throw ERR_NAME_NOT_RESOLVED.",
    },
    {
      id: "tcp",
      name: "TCP Port 443 Listener on Server",
      layer: "L4",
      fails: "DNS succeeds, ping succeeds, but server kernel sends TCP RST. Browser throws 'Connection Refused'.",
    },
    {
      id: "tls",
      name: "TLS Certificate & Cryptography",
      layer: "L5/L6",
      fails: "TCP 3-way handshake finishes, but TLS Client Hello receives Alert: Certificate Expired / Untrusted CA.",
    },
  ];

  /* -------------------------------------------------------------------------- */
  /* INTERACTIVE COMPONENT 4: ASSESSMENT & QUIZ (10 QUESTIONS)                 */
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

    if (loading) {
    return <ModuleLoadingSkeleton track="networks" currentModuleId="models" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="networks" currentModuleId="models" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col font-sans selection:bg-[#FF6B2C] selection:text-white">
      <div className="flex-1 flex flex-col max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Global Navigation Bar */}
        <ModuleNav
          track="networks"
          currentModuleId="models"
        />

        {/* Module Header Card */}
        <header className="mb-8 rounded-xl border border-[#E5E5E5] bg-white/85 p-6 sm:p-8 text-[#111111]">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#F4F4F5] px-3 py-1 font-mono text-[11px] font-bold text-[#C2410C] uppercase tracking-wider">
              <Network size={12} className="text-[#FF6B2C]" />
              Course: Computer Networks & Internet Engineering
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-bold text-[#555555]">
              Module 2 of 24
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-bold text-[#555555]">
              Protocol Engineering & Wireshark Lab
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-[#111111]">
            Network Models — OSI and TCP/IP Architecture
          </h1>
          <p className="mt-3 text-sm md:text-base text-[#555555] max-w-4xl leading-relaxed">
            Master the layered protocol architecture of the Internet. Progress from the 7-layer OSI conceptual reference model to real-world TCP/IP protocol suites, header dissection in Wireshark, encapsulation mechanics, and cross-layer failure diagnostics.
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
            onClick={() => setActiveTab("wireshark-lab")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "wireshark-lab"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Search size={14} />
            <span>Interactive Wireshark Dissector</span>
          </button>

          <button
            onClick={() => setActiveTab("encapsulation")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "encapsulation"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Layers size={14} />
            <span>Encapsulation & Router Re-framing</span>
          </button>

          <button
            onClick={() => setActiveTab("dependencies")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "dependencies"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <Workflow size={14} />
            <span>Protocol Dependency Simulator</span>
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

          <button
            onClick={() => setActiveTab("report")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "report"
                ? "bg-[#111111] text-white"
                : "bg-white text-[#555555] hover:bg-white hover:text-[#111111] border border-[#E5E5E5]"
            }`}
          >
            <FileText size={14} />
            <span>Protocol Report Template</span>
          </button>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* TAB 1: CURRICULUM & DEEP THEORY (SECTIONS 2.1 - 2.8)               */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "theory" && (
          <div className="space-y-8">
            {/* Section 2.1: Why Network Models Exist */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Network size={14} />
                <span>2.1 — Why Network Models Exist</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Abstraction, Modularity & The Heterogeneity Problem
              </h2>
              <p className="mt-3 text-sm text-[#555555] leading-relaxed">
                Without standardized communication abstractions, every application would require bespoke machine code for every brand of physical network adapter, operating system, and transmission cable. Layering decomposes the overwhelming complexity of global networking into modular, loosely coupled tiers with well-defined service interfaces.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-[#E5E5E5]/80 bg-[#FAFAFA]/70 p-4">
                  <h4 className="text-xs font-bold text-[#111111]">1. Separation of Concerns</h4>
                  <p className="mt-1 text-[11px] text-[#6B6B6B] leading-normal">
                    Physical engineers optimize fiber lasers; systems programmers build reliable byte streams (TCP); web developers build REST APIs. Neither needs deep expertise in the other.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5]/80 bg-[#FAFAFA]/70 p-4">
                  <h4 className="text-xs font-bold text-[#111111]">2. Implementation Independence</h4>
                  <p className="mt-1 text-[11px] text-[#6B6B6B] leading-normal">
                    A laptop can transition seamlessly from 802.11ax Wi-Fi to a 10Gbps Ethernet dock or 5G cellular modem without restarting running web applications or active database connections.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5]/80 bg-[#FAFAFA]/70 p-4">
                  <h4 className="text-xs font-bold text-[#111111]">3. Interoperability</h4>
                  <p className="mt-1 text-[11px] text-[#6B6B6B] leading-normal">
                    Enables a Windows client on an ARM64 processor to communicate flawlessly with a Linux server on an x86_64 CPU across 15 intermediate routers running proprietary ASIC microcode.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5]/80 bg-[#FAFAFA]/70 p-4">
                  <h4 className="text-xs font-bold text-[#111111]">4. Diagnostic Isolation</h4>
                  <p className="mt-1 text-[11px] text-[#6B6B6B] leading-normal">
                    Engineers can systematically isolate whether a service outage stems from physical link failure (L1), ARP/VLAN misconfiguration (L2), bad routing (L3), or closed ports (L4).
                  </p>
                </div>
              </div>

              {/* Engineering Exercise Callout */}
              <div className="mt-6 rounded-xl border border-[#E5E5E5] bg-[#F4F4F5] p-4 text-xs">
                <strong className="text-[#111111] font-bold block mb-1">
                  Engineering Exercise: Windows Client to Linux Server Communication
                </strong>
                <p className="text-[#555555] leading-relaxed">
                  How can a Windows PC communicate with a Linux server despite divergent operating systems, kernels, and memory architectures? Because they strictly adhere to wire protocols defined by RFC standards (RFC 791 for IP, RFC 9293 for TCP). The bits transmitted over the wire follow identical byte ordering (Network Byte Order / Big Endian) regardless of native CPU endianness (Host Byte Order / Little Endian).
                </p>
              </div>
            </section>

            {/* Section 2.2: The OSI Reference Model (All 7 Layers) */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Layers size={14} />
                <span>2.2 — The OSI Reference Model (All 7 Layers)</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                In-Depth Architectural Analysis of Layers 1 through 7
              </h2>

              <div className="mt-6 space-y-4">
                {[
                  {
                    num: "Layer 7",
                    name: "Application Layer",
                    pdu: "Application Data",
                    protocols: "HTTP/3, HTTPS, DNS, SSH, SMTP, DHCP, gRPC, BGP",
                    responsibilities:
                      "Provides direct network services to user applications. Manages requests, status codes, authentication headers, and domain naming resolution.",
                    troubleshooting:
                      "Verify HTTP 4xx/5xx status codes, application error logs, API rate limiting, and DNS query resolution (dig/nslookup).",
                  },
                  {
                    num: "Layer 6",
                    name: "Presentation Layer",
                    pdu: "Data (Encoded / Transformed)",
                    protocols: "JSON, Protocol Buffers, gzip/brotli compression, TLS encryption",
                    responsibilities:
                      "Handles data formatting, character encoding (UTF-8), serialization/deserialization, cryptographic transformation, and compression.",
                    troubleshooting:
                      "Inspect character encoding mismatches, schema validation failures, and TLS handshake alert codes (e.g. Bad Certificate).",
                  },
                  {
                    num: "Layer 5",
                    name: "Session Layer",
                    pdu: "Data (Session State)",
                    protocols: "RPC session management, SOCKS5, NetBIOS dialogs",
                    responsibilities:
                      "Establishes, manages, coordinates dialogs, and checkpoints stateful recovery streams between communicating endpoint applications.",
                    troubleshooting:
                      "Diagnose session token timeouts, dropped stateful RPC tunnels, and broken long-lived connection pools.",
                  },
                  {
                    num: "Layer 4",
                    name: "Transport Layer",
                    pdu: "Segment (TCP) / Datagram (UDP)",
                    protocols: "TCP (RFC 9293), UDP (RFC 768), SCTP, QUIC",
                    responsibilities:
                      "End-to-end process-to-process communication. Port multiplexing, connection state machine (SYN/ACK/FIN), sliding window flow control, retransmissions, and congestion control (CUBIC/BBR).",
                    troubleshooting:
                      "Check listening ports with `ss -tulpn`, connection timeouts, SYN floods, RST packets, and high TCP retransmission rates.",
                  },
                  {
                    num: "Layer 3",
                    name: "Network Layer",
                    pdu: "Packet / Datagram",
                    protocols: "IPv4 (RFC 791), IPv6 (RFC 8200), ICMP, OSPF, BGP, IPsec",
                    responsibilities:
                      "Host-to-host logical addressing and inter-network routing. Hierarchical IP address space, subnet masks, longest-prefix matching, TTL decrement, and Path MTU Discovery.",
                    troubleshooting:
                      "Verify IP configuration (`ip addr`), routing table (`ip route`), default gateway reachability, and trace path hops with `traceroute`.",
                  },
                  {
                    num: "Layer 2",
                    name: "Data Link Layer",
                    pdu: "Frame",
                    protocols: "IEEE 802.3 Ethernet, IEEE 802.11 Wi-Fi, 802.1Q VLAN, ARP",
                    responsibilities:
                      "Local-link node-to-node delivery. Physical MAC addressing (48-bit EUI-48), framing, switch CAM table learning, collision/broadcast domains, and CRC/FCS error detection.",
                    troubleshooting:
                      "Inspect interface link status (`ip link`), switch port errors/discards, ARP cache table (`ip neigh`), and VLAN tagging mismatches.",
                  },
                  {
                    num: "Layer 1",
                    name: "Physical Layer",
                    pdu: "Bits / Physical Signals",
                    protocols: "1000BASE-T, 10GBASE-SR, 100GBASE-LR4, Cat6A, Single-Mode Fiber",
                    responsibilities:
                      "Transmission of raw digital bits as electrical voltages, optical pulses, or radio wave frequencies across a physical transmission medium.",
                    troubleshooting:
                      "Check physical link LEDs, optical SFP transceiver power levels (dBm), cable kinks, transceiver seating, and radio RSSI / SNR.",
                  },
                ].map((l, idx) => (
                  <div key={idx} className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA]/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-[#C2410C] px-2 py-0.5 rounded-md bg-[#F4F4F5]">
                          {l.num}
                        </span>
                        <h3 className="text-sm font-bold text-[#111111]">{l.name}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] bg-white border border-[#E5E5E5] px-2 py-0.5 rounded text-[#555555] font-bold">
                          PDU: {l.pdu}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-[#555555] space-y-1">
                      <p>
                        <strong>Key Protocols & Tech:</strong>{" "}
                        <span className="font-mono text-[#111111]">{l.protocols}</span>
                      </p>
                      <p>
                        <strong>Core Responsibilities:</strong> {l.responsibilities}
                      </p>
                      <p className="text-[11px] text-[#6B6B6B] pt-1 border-t border-[#E5E5E5]/60">
                        <strong>Troubleshooting Focus:</strong> {l.troubleshooting}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 2.3 & 2.8: TCP/IP Architecture vs OSI */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Workflow size={14} />
                <span>2.3 & 2.8 — TCP/IP Architecture vs. OSI Reference Model</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                The Internet Hourglass & Practical Differences
              </h2>
              <p className="mt-2 text-sm text-[#555555]">
                While the OSI model was conceived by committee as a formal conceptual framework, the TCP/IP suite was built pragmatically through the deployment of ARPANET and the global Internet.
              </p>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] bg-[#F4F4F5]/70 font-mono text-[#555555]">
                      <th className="py-2.5 px-3">Architectural Dimension</th>
                      <th className="py-2.5 px-3">OSI Reference Model</th>
                      <th className="py-2.5 px-3">TCP/IP Protocol Suite</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] text-[#555555]">
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">Primary Purpose</td>
                      <td className="py-2.5 px-3">Theoretical reference model for standards development</td>
                      <td className="py-2.5 px-3">Pragmatic implementation architecture of the Internet</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">Layer Count</td>
                      <td className="py-2.5 px-3">7 strict conceptual layers</td>
                      <td className="py-2.5 px-3">4 layers (Application, Transport, Internet, Link)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">Session & Presentation</td>
                      <td className="py-2.5 px-3">Dedicated, separate structural layers (L5 & L6)</td>
                      <td className="py-2.5 px-3">Absorbed directly into application code / libraries (TLS, JSON)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">Network Layer (L3)</td>
                      <td className="py-2.5 px-3">Supports both connection-oriented and connectionless</td>
                      <td className="py-2.5 px-3">Strictly connectionless datagram delivery via IP</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-bold text-[#111111]">Transport Layer (L4)</td>
                      <td className="py-2.5 px-3">Guarantees reliability at L4 in all cases</td>
                      <td className="py-2.5 px-3">Offers choice: Reliable stream (TCP) or Lightweight datagram (UDP)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 2.5: Headers, Ports & Socket Demultiplexing */}
            <section className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-2">
                <Cpu size={14} />
                <span>2.5 — Headers, Ports & Socket Demultiplexing</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                The Anatomy of Network Addressing Across Layers
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs">
                  <h4 className="font-bold text-[#111111] mb-1">Layer 2: MAC Address (48-bit)</h4>
                  <p className="text-[#555555] leading-relaxed">
                    Format: <code>00:1A:2B:3C:4D:5E</code>. First 24 bits are the Organizationally Unique Identifier (OUI) assigned to manufacturer; last 24 bits are unique device serial. Valid only on the local broadcast link.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs">
                  <h4 className="font-bold text-[#111111] mb-1">Layer 3: IP Address (32 / 128-bit)</h4>
                  <p className="text-[#555555] leading-relaxed">
                    IPv4: <code>192.168.1.1</code>. Hierarchical routing address (Network ID + Host ID). Global Internet routers forward packets by longest-prefix match on CIDR destination subnets.
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-xs">
                  <h4 className="font-bold text-[#111111] mb-1">Layer 4: Port Numbers (16-bit)</h4>
                  <p className="text-[#555555] leading-relaxed">
                    Range: 0 to 65,535. Identifies specific application processes or listening sockets on the host. Allows a single IP to run HTTP (80), HTTPS (443), and SSH (22) concurrently.
                  </p>
                </div>
              </div>
            </section>
            <NetPhase2Supplement data={PHASE2_MOD_02_DATA} />
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 2: INTERACTIVE WIRESHARK DISSECTOR                             */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "wireshark-lab" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Search size={14} />
                <span>Wireshark Protocol Analyzer Lab</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Live Packet Dissection & Header Tree Explorer
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                Select a captured network packet to expand its layered headers. Examine real-world fields, flags, checksums, and hex payload dissections.
              </p>
            </div>

            {/* Packet Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {samplePackets.map((pkt, idx) => (
                <button
                  key={pkt.id}
                  onClick={() => setSelectedPacketIdx(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                    selectedPacketIdx === idx
                      ? "bg-[#111111] text-white"
                      : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                  }`}
                >
                  {pkt.name.split(":")[0]}
                </button>
              ))}
            </div>

            {/* Active Packet Summary Banner */}
            <div className="p-3.5 rounded-xl bg-[#111111] text-emerald-400 font-mono text-xs flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-neutral-400">Illustrative Packet Model:</span>{" "}
                <strong className="text-white">{samplePackets[selectedPacketIdx].name}</strong>
              </div>
              <div className="text-[11px] text-neutral-400">{samplePackets[selectedPacketIdx].summary}</div>
            </div>

            {/* Expandable Protocol Tree (Wireshark GUI Style) */}
            <div className="space-y-3 font-mono text-xs">
              {/* Layer 2: Ethernet II */}
              <div className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden shadow-2xs">
                <button
                  onClick={() => toggleHeader("eth")}
                  className="w-full flex items-center justify-between p-3 bg-[#FAFAFA]/80 hover:bg-[#F4F4F5] text-left font-bold text-[#111111] cursor-pointer border-b border-[#E5E5E5]/60"
                >
                  <div className="flex items-center gap-2">
                    {expandedHeaders.eth ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <span>Frame (Layer 2) — Ethernet II, Src: {samplePackets[selectedPacketIdx].eth.srcMac}</span>
                  </div>
                  <span className="text-[10px] text-[#6B6B6B] font-normal">Data Link Layer</span>
                </button>
                {expandedHeaders.eth && (
                  <div className="p-3.5 bg-white text-[#555555] space-y-1 text-[11px] leading-relaxed">
                    <div>Destination MAC: {samplePackets[selectedPacketIdx].eth.dstMac}</div>
                    <div>Source MAC: {samplePackets[selectedPacketIdx].eth.srcMac}</div>
                    <div>Type: {samplePackets[selectedPacketIdx].eth.type}</div>
                    <div>Frame Check Sequence (FCS): {samplePackets[selectedPacketIdx].eth.fcs}</div>
                  </div>
                )}
              </div>

              {/* Layer 3: Internet Protocol */}
              <div className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden shadow-2xs">
                <button
                  onClick={() => toggleHeader("ip")}
                  className="w-full flex items-center justify-between p-3 bg-[#FAFAFA]/80 hover:bg-[#F4F4F5] text-left font-bold text-[#111111] cursor-pointer border-b border-[#E5E5E5]/60"
                >
                  <div className="flex items-center gap-2">
                    {expandedHeaders.ip ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <span>Internet Protocol Version 4, Src: {samplePackets[selectedPacketIdx].ip.srcIp}, Dst: {samplePackets[selectedPacketIdx].ip.dstIp}</span>
                  </div>
                  <span className="text-[10px] text-[#6B6B6B] font-normal">Network Layer</span>
                </button>
                {expandedHeaders.ip && (
                  <div className="p-3.5 bg-white text-[#555555] space-y-1 text-[11px] leading-relaxed">
                    <div>Version: {samplePackets[selectedPacketIdx].ip.version}</div>
                    <div>Type of Service: {samplePackets[selectedPacketIdx].ip.tos}</div>
                    <div>Total Length: {samplePackets[selectedPacketIdx].ip.totalLength}</div>
                    <div>Identification: {samplePackets[selectedPacketIdx].ip.identification}</div>
                    <div>Flags: {samplePackets[selectedPacketIdx].ip.flags}</div>
                    <div>Time to Live (TTL): {samplePackets[selectedPacketIdx].ip.ttl}</div>
                    <div>Protocol: {samplePackets[selectedPacketIdx].ip.protocol}</div>
                    <div>Header Checksum: {samplePackets[selectedPacketIdx].ip.checksum}</div>
                    <div>Source Address: {samplePackets[selectedPacketIdx].ip.srcIp}</div>
                    <div>Destination Address: {samplePackets[selectedPacketIdx].ip.dstIp}</div>
                  </div>
                )}
              </div>

              {/* Layer 4: Transport Layer */}
              <div className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden shadow-2xs">
                <button
                  onClick={() => toggleHeader("tcp")}
                  className="w-full flex items-center justify-between p-3 bg-[#FAFAFA]/80 hover:bg-[#F4F4F5] text-left font-bold text-[#111111] cursor-pointer border-b border-[#E5E5E5]/60"
                >
                  <div className="flex items-center gap-2">
                    {expandedHeaders.tcp ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <span>
                      {samplePackets[selectedPacketIdx].transport.proto} Protocol, Src Port:{" "}
                      {samplePackets[selectedPacketIdx].transport.srcPort}, Dst Port:{" "}
                      {samplePackets[selectedPacketIdx].transport.dstPort}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#6B6B6B] font-normal">Transport Layer</span>
                </button>
                {expandedHeaders.tcp && (
                  <div className="p-3.5 bg-white text-[#555555] space-y-1 text-[11px] leading-relaxed">
                    <div>Source Port: {samplePackets[selectedPacketIdx].transport.srcPort}</div>
                    <div>Destination Port: {samplePackets[selectedPacketIdx].transport.dstPort}</div>
                    {samplePackets[selectedPacketIdx].transport.seq && (
                      <div>Sequence Number: {samplePackets[selectedPacketIdx].transport.seq}</div>
                    )}
                    {samplePackets[selectedPacketIdx].transport.ack && (
                      <div>Acknowledgment Number: {samplePackets[selectedPacketIdx].transport.ack}</div>
                    )}
                    {samplePackets[selectedPacketIdx].transport.flags && (
                      <div>Flags: {samplePackets[selectedPacketIdx].transport.flags}</div>
                    )}
                    {samplePackets[selectedPacketIdx].transport.window && (
                      <div>Window: {samplePackets[selectedPacketIdx].transport.window}</div>
                    )}
                    {samplePackets[selectedPacketIdx].transport.options && (
                      <div>Options: {samplePackets[selectedPacketIdx].transport.options}</div>
                    )}
                  </div>
                )}
              </div>

              {/* Layer 7: Application Payload */}
              <div className="rounded-xl border border-[#E5E5E5] bg-white overflow-hidden shadow-2xs">
                <button
                  onClick={() => toggleHeader("app")}
                  className="w-full flex items-center justify-between p-3 bg-[#FAFAFA]/80 hover:bg-[#F4F4F5] text-left font-bold text-[#111111] cursor-pointer border-b border-[#E5E5E5]/60"
                >
                  <div className="flex items-center gap-2">
                    {expandedHeaders.app ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <span>Application Layer — {samplePackets[selectedPacketIdx].app.proto}</span>
                  </div>
                  <span className="text-[10px] text-[#6B6B6B] font-normal">Application Layer</span>
                </button>
                {expandedHeaders.app && (
                  <div className="p-3.5 bg-white text-[#555555] space-y-1 text-[11px] leading-relaxed">
                    <div>Type: {samplePackets[selectedPacketIdx].app.type}</div>
                    <div>Payload Inspection: {samplePackets[selectedPacketIdx].app.details}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 3: ENCAPSULATION & ROUTER RE-FRAMING                           */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "encapsulation" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Layers size={14} />
                <span>Protocol Encapsulation Pipeline</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Step-by-Step Encapsulation & Hop-by-Hop Re-framing
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                Understand how headers are wrapped on transmission, why routers replace Layer 2 frames while preserving Layer 3/4 headers, and how decapsulation occurs at the destination.
              </p>
            </div>

            {/* Stepper Selector */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {encapStages.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setEncapStep(idx)}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    encapStep === idx
                      ? "bg-[#111111] text-white"
                      : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                  }`}
                >
                  Step {idx + 1}: {s.pdu.split(" ")[0]}
                </button>
              ))}
            </div>

            {/* Active Encapsulation Visualizer Card */}
            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-3">
                <span className="text-sm font-extrabold text-[#111111] font-mono">
                  {encapStages[encapStep].layer}
                </span>
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${encapStages[encapStep].color}`}>
                  PDU: {encapStages[encapStep].pdu}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[#555555] leading-relaxed">
                {encapStages[encapStep].description}
              </p>

              <div className="rounded-xl border border-[#D4D4D8] bg-white p-4 font-mono text-xs text-[#111111] shadow-2xs">
                <div className="text-[10px] text-neutral-400 uppercase font-bold mb-1">On-the-Wire Packet Structure:</div>
                <div className="p-2.5 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5] text-[#111111] break-all">
                  {encapStages[encapStep].headers}
                </div>
              </div>

              {/* Stepper Buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={encapStep === 0}
                  onClick={() => setEncapStep((p) => Math.max(0, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-[#D4D4D8] bg-white text-xs font-bold text-[#555555] disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <span className="text-xs font-mono text-[#6B6B6B]">
                  Stage {encapStep + 1} of {encapStages.length}
                </span>
                <button
                  disabled={encapStep === encapStages.length - 1}
                  onClick={() => setEncapStep((p) => Math.min(encapStages.length - 1, p + 1))}
                  className="px-3 py-1.5 rounded-lg bg-[#111111] text-xs font-bold text-white disabled:opacity-40 cursor-pointer"
                >
                  Next Stage
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 4: PROTOCOL DEPENDENCY & FAILURE SIMULATOR                     */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "dependencies" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                <Workflow size={14} />
                <span>End-to-End Reliability Engineering</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                Protocol Dependency Chain & Failure Simulator
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                A single web request requires seamless cooperation across multiple independent protocols. Click any protocol component below to simulate its outage and examine the exact symptom and error signature.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {dependencyNodes.map((node) => {
                const isSelected = failedComponent === node.id;
                return (
                  <div
                    key={node.id}
                    onClick={() => setFailedComponent(isSelected ? null : node.id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "border-red-500 bg-red-50/70"
                        : "border-[#E5E5E5] bg-[#FAFAFA]/70 hover:border-[#D4D4D8] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-[#111111]">{node.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#E5E5E5] text-[#555555]">
                        {node.layer}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#6B6B6B]">
                      {isSelected ? (
                        <span className="text-red-700 font-bold block mt-1">FAILURE SIMULATED: {node.fails}</span>
                      ) : (
                        "Click to simulate failure at this layer"
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {failedComponent && (
              <div className="p-4 rounded-xl border border-red-300 bg-red-50 text-xs text-red-950 space-y-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <AlertTriangle size={16} className="text-red-600" />
                  <span>Failure Diagnostic Analysis</span>
                </div>
                <p>
                  When <strong>{dependencyNodes.find((n) => n.id === failedComponent)?.name}</strong> fails, all higher-layer protocols that depend on it collapse, even though their own software services are healthy.
                </p>
                <p className="font-mono text-[11px] text-red-900 bg-red-100/80 p-2.5 rounded-lg border border-red-200">
                  {dependencyNodes.find((n) => n.id === failedComponent)?.fails}
                </p>
              </div>
            )}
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
                University-Level Assessment: Network Models & Protocols
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#555555]">
                10 rigorous questions assessing OSI layers, TCP/IP differences, router frame rewriting, socket demultiplexing, and troubleshooting.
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
                  className="px-6 py-3 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-[#c2410c] disabled:opacity-50 cursor-pointer"
                >
                  Submit Assessment ({Object.keys(quizAnswers).length} / {quizQuestions.length} Answered)
                </button>
              )}
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* TAB 6: PROTOCOL REPORT TEMPLATE                                    */}
        {/* ------------------------------------------------------------------ */}
        {activeTab === "report" && (
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#C2410C] mb-1">
                  <FileText size={14} />
                  <span>Portfolio Engineering Deliverable</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#111111]">
                  Network Protocol Analysis Report Template
                </h2>
              </div>
              <button
                onClick={() =>
                  copyCode(
                    `# Network Protocol Analysis Report

## 1. Executive Summary
- **Investigator:** Network Systems Engineer
- **Target Transaction:** HTTPS GET Request to \`https://prepspaces.com\`
- **Capture Environment:** Wireshark v4.2 on Ubuntu 24.04 LTS (eth0)
- **Key Findings:** Identified complete protocol lifecycle spanning DNS (UDP 53), TCP 3-way handshake (SYN, SYN-ACK, ACK), TLS 1.3 ECDHE key exchange, and HTTP/2 stream multiplexing.

## 2. Protocol Stack Mapping
| Layer | OSI Name | Protocol Observed | PDU | Addressing / Identifier |
| :--- | :--- | :--- | :--- | :--- |
| Layer 7 | Application | HTTP/2, DNS | Data | Host: prepspaces.com |
| Layer 6 | Presentation | TLS 1.3 | Data | Cipher: TLS_AES_256_GCM_SHA384 |
| Layer 4 | Transport | TCP | Segment | Src Port: 54210, Dst Port: 443 |
| Layer 3 | Network | IPv4 | Packet | Src: 192.168.1.142, Dst: 104.21.58.192 |
| Layer 2 | Data Link | Ethernet II | Frame | Src MAC: 52:54:00:12:34:56, Dst MAC: 00:1a:2b:3c:4d:5e |
| Layer 1 | Physical | 1000BASE-T | Bits | Cat6A Twisted Pair |

## 3. Annotated Packet Trace Dissection
- **DNS Resolution:** Client sent UDP datagram to \`1.1.1.1:53\` querying A record. Response received in 12.4ms with TTL=300.
- **TCP Connection Setup:** SYN packet generated with ISN=0x7421ab, MSS=1460, Window Scale=8. SYN-ACK received in 13.8ms. ACK returned completing handshake.
- **Router Re-framing:** Layer 2 destination MAC changed from local Gateway to ISP router while IP TTL decremented from 64 to 63.

## 4. Layered Failure Diagnostic Investigation
- **Scenario:** DNS query succeeds, ping responds, but HTTPS connection hangs.
- **Isolation Methodology:**
  1. \`ping 104.21.58.192\` -> 0% packet loss (Rules out L1/L2/L3 routing failure).
  2. \`nc -zv 104.21.58.192 443\` -> Connection Succeeded (Rules out L4 port filtering).
  3. \`curl -v https://prepspaces.com\` -> Fails during TLS handshake.
  4. \`ping -s 1472 -M do 104.21.58.192\` -> Path MTU Blackhole identified! Packets with DF bit set exceeding 1420 bytes were dropped silently by intermediate VPN tunnel without ICMP Fragmentation Needed.
- **Remediation:** Configured MSS Clamping on border router: \`iptables -t mangle -A FORWARD -p tcp --tcp-flags SYN,RST SYN -j TCPMSS --clamp-mss-to-pmtu\`.`,
                    "report-copy"
                  )
                }
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-[#c2410c] cursor-pointer"
              >
                {copiedCodeId === "report-copy" ? <Check size={14} /> : <Copy size={14} />}
                <span>Copy Markdown Template</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#555555]">
              Submit this comprehensive technical document after completing Labs 1 through 4 to showcase your protocol engineering and packet dissection capabilities to prospective employers and technical reviewers.
            </p>

            <div className="rounded-xl border border-[#111111] bg-[#111111] p-5 font-mono text-xs text-neutral-300 overflow-x-auto leading-relaxed">
              <pre className="text-neutral-300">
{`# Network Protocol Analysis Report

## 1. Executive Summary
- **Investigator:** Network Systems Engineer
- **Target Transaction:** HTTPS GET Request to https://prepspaces.com
- **Capture Environment:** Wireshark v4.2 on Ubuntu 24.04 LTS (eth0)
- **Key Findings:** Identified complete protocol lifecycle spanning DNS (UDP 53),
  TCP 3-way handshake (SYN, SYN-ACK, ACK), TLS 1.3 ECDHE key exchange,
  and HTTP/2 stream multiplexing.

## 2. Protocol Stack Mapping
| Layer   | OSI Name      | Protocol Observed | PDU     | Addressing / Identifier       |
| :------ | :------------ | :---------------- | :------ | :---------------------------- |
| Layer 7 | Application   | HTTP/2, DNS       | Data    | Host: prepspaces.com          |
| Layer 6 | Presentation  | TLS 1.3           | Data    | Cipher: TLS_AES_256_GCM_SHA384 |
| Layer 4 | Transport     | TCP               | Segment | Src: 54210, Dst: 443          |
| Layer 3 | Network       | IPv4              | Packet  | Src: 192.168.1.142, Dst: ...  |
| Layer 2 | Data Link     | Ethernet II       | Frame   | MAC: 52:54:00:... → 00:1a:... |
| Layer 1 | Physical      | 1000BASE-T        | Bits    | Cat6A Twisted Pair            |`}
              </pre>
            </div>
          </div>
        )}

        {/* Footer Navigation Bar */}
        <div className="module-footer-nav mt-10 pt-6 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => navigate("/learning/networks")}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E5E5] bg-white text-xs font-bold text-[#555555] hover:border-[#E5E5E5] hover:text-[#C2410C] transition cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 1 — Introduction</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#6B6B6B]">
              Next: Module 3 — Physical Layer & Data Transmission
            </span>
            <button
              onClick={() => navigate("/learning/networks/physical")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-xs font-bold text-white hover:bg-[#c2410c] cursor-pointer"
            >
              <span>Module 3: Physical Layer</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
