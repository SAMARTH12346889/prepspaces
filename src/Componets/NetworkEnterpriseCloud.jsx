import useModuleContent from "../hooks/useModuleContent";
import ModuleLoadingSkeleton from "./ModuleLoadingSkeleton";
import ModuleErrorState from "./ModuleErrorState";
import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Server,
  Shield,
  Layers,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  RefreshCw,
  Play,
  Terminal,
  Network,
  Cloud,
  Cpu,
  Lock,
  Unlock,
  Globe,
  FileText,
  HelpCircle,
  Database,
  Share2,
  HardDrive,
  Eye,
  Sliders,
  Zap,
} from "lucide-react";
import ModuleNav from "./ModuleNav";
import { NetPhase2Supplement } from "./NetworkPhase2Widgets";

const PHASE2_MOD_16_DATA = {"kicker":"Module 16 • Verified Evidence","title":"Reachability is a conjunction of routing and policy","blocks":[{"type":"p","text":"Use fictional VPC 10.60.0.0/16. Public ingress/load balancer subnets in two availability zones are 10.60.0.0/24 and 10.60.1.0/24; private application subnets 10.60.10.0/24 and 10.60.11.0/24; isolated database subnets 10.60.20.0/24 and 10.60.21.0/24. Only ingress is exposed to intended public client traffic. The load balancer routes to app targets; app reaches the database over the required service port, not arbitrarily. Private egress to required dependencies is deliberate: NAT, approved proxy or private endpoints as appropriate. Exact route-table, security-group and ACL semantics depend on the cloud provider."},{"type":"h3","text":"Health checks and failure domains"},{"type":"p","text":"A TCP health probe can pass while a downstream dependency fails. Conversely, an overly deep check that rejects every target when a noncritical shared dependency is unavailable can worsen an outage. Choose readiness checks appropriate to the traffic contract and separately observe dependency health. Test one target unhealthy, recovery, and an availability-zone loss inside a no-cost simulation. Record which requests failed, duration and whether alternate capacity is sufficient."},{"type":"h3","text":"Worked encapsulation example"},{"type":"p","text":"A tunnel adds 50 bytes of outer Ethernet (14), IPv4 (20), UDP (8) and VXLAN (8) overhead worked relative to the inner Ethernet frame. Under a common MTU convention, a 1,500-byte inner L3 packet plus its 14-byte inner Ethernet header, UDP 8, VXLAN 8 and outer IPv4 20 requires **1,550-byte outer IP MTU**. Outer Ethernet framing adds another 14 bytes outside the IP packet. VLAN tags, IPv6 outer headers, encryption and other options can add more. State the accounting boundary; don't double-count or call every platform exactly 50 bytes of L3 overhead."}],"visuals":[{"src":"/networks-content/assets/net16-vpc.svg","alt":"Public ingress in two zones, private app in two zones, isolated DB in two zones; client to ingress to app to DB only.","width":1200,"height":600,"badge":"Original teaching diagram (illustrative model)","caption":"Multi-tier VPC in two failure domains — Original vector teaching diagram; declared illustrative models or decoded synthetic capture, not a hardware measurement or external screenshot."}],"downloads":[],"qa":[{"label":"Practice","question":"A private app can reach the database, but the database is reachable directly from public clients too. Is this desired?","answer":"No; prove the allowed app-to-DB path and deny direct public access using explicit cloud policy and routing."},{"label":"Interview","question":"How do redundancy and resilience differ?","answer":"Redundant components provide alternatives; resilience also requires independent failure domains, capacity, correct failover behavior, monitoring and recovery tests."}],"references":[{"label":"RFC 7348 VXLAN","href":"https://www.rfc-editor.org/rfc/rfc7348"},{"label":"NIST SP 800-207","href":"https://csrc.nist.gov/pubs/sp/800/207/final"}]};


export default function NetworkEnterpriseCloud() {
  const { data: moduleData, loading, error, reload } = useModuleContent("computer-networks", "enterprise-cloud");
  const navigate = useNavigate();

  // Navigation tabs
  const [activeTab, setActiveTab] = useState("curriculum"); // curriculum | simulators | lab | quiz | audit

  // Checklist state (0/8)
  const [checkedItems, setCheckedItems] = useState({});
  const toggleCheck = (idx) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Clipboard copy helper
  const [copiedKey, setCopiedKey] = useState(null);
  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // ==========================================
  // SIMULATOR 1: Leaf-Spine & ECMP Visualizer
  // ==========================================
  const [spineFailure, setSpineFailure] = useState(null); // null | "spine1" | "spine2"
  const [ecmpFlows, setEcmpFlows] = useState([
    { id: "flow-1", src: "Leaf-1 (Compute 10.1.1.5)", dst: "Leaf-3 (DB 10.3.1.20)", hash: 0, spine: "Spine-1", status: "Active" },
    { id: "flow-2", src: "Leaf-1 (Compute 10.1.1.6)", dst: "Leaf-3 (DB 10.3.1.20)", hash: 1, spine: "Spine-2", status: "Active" },
    { id: "flow-3", src: "Leaf-2 (App 10.2.1.10)", dst: "Leaf-3 (Storage 10.3.1.99)", hash: 0, spine: "Spine-1", status: "Active" },
    { id: "flow-4", src: "Leaf-2 (App 10.2.1.11)", dst: "Leaf-3 (Storage 10.3.1.99)", hash: 1, spine: "Spine-2", status: "Active" },
  ]);
  const [lastEcmpAction, setLastEcmpAction] = useState("All links operational. ECMP distributing flows 50/50 across spines.");

  const toggleSpineFailure = (spineId) => {
    if (spineFailure === spineId) {
      setSpineFailure(null);
      setEcmpFlows((prev) =>
        prev.map((f) => ({
          ...f,
          spine: f.hash === 0 ? "Spine-1" : "Spine-2",
          status: "Active",
        }))
      );
      setLastEcmpAction(`${spineId === "spine1" ? "Spine-1" : "Spine-2"} restored. BGP/ECMP converged; balanced traffic resumed.`);
    } else {
      setSpineFailure(spineId);
      const remainingSpine = spineId === "spine1" ? "Spine-2" : "Spine-1";
      setEcmpFlows((prev) =>
        prev.map((f) => ({
          ...f,
          spine: remainingSpine,
          status: "Re-routed via " + remainingSpine,
        }))
      );
      setLastEcmpAction(`ALERT: ${spineId === "spine1" ? "Spine-1" : "Spine-2"} link down! ECMP converged instantly; 100% traffic shifted to ${remainingSpine} with zero packet loss.`);
    }
  };

  // ==========================================
  // SIMULATOR 2: Cloud VPC Subnet & Route Table Engine
  // ==========================================
  const [selectedVpcTest, setSelectedVpcTest] = useState("internet-to-alb");
  const vpcTestScenarios = {
    "internet-to-alb": {
      name: "Internet Client -> Public ALB (HTTPS :443)",
      routePath: "Internet -> Internet Gateway (IGW) -> Public Subnet A (10.20.1.0/24) -> ALB Interface",
      routeDecision: "Match 0.0.0.0/0 route to IGW. Public IP reachable.",
      sgDecision: "Security Group 'sg-alb': Inbound TCP 443 from 0.0.0.0/0 -> PERMIT.",
      result: "ALLOWED",
      details: "TLS handshake succeeds. ALB terminates TLS and proxies to private app instances.",
      color: "emerald",
    },
    "internet-to-app": {
      name: "Internet Client -> Direct to Private App Instance (TCP :8080)",
      routePath: "Internet -> Attempts direct connection to 10.20.11.15",
      routeDecision: "No Public IP on App Instance. Private Route Table has no route to IGW.",
      sgDecision: "App Security Group only permits ingress from 'sg-alb'.",
      result: "BLOCKED",
      details: "Packet dropped at cloud perimeter. Private subnet is completely inaccessible directly from the internet.",
      color: "rose",
    },
    "internet-to-db": {
      name: "Internet Client -> Direct to Private Database (PostgreSQL :5432)",
      routePath: "Internet -> Attempts direct connection to 10.20.21.50",
      routeDecision: "Private DB Subnet has no IGW route and no NAT Gateway route.",
      sgDecision: "DB Security Group 'sg-db': Only allows port 5432 from 'sg-app'.",
      result: "BLOCKED",
      details: "Zero direct reachability. Subnet isolation + Security Group enforcement prevents external exposure.",
      color: "rose",
    },
    "app-to-db-ok": {
      name: "App Instance -> Database (TCP :5432 PostgreSQL)",
      routePath: "App Subnet A (10.20.11.15) -> Local VPC Route -> DB Subnet A (10.20.21.50)",
      routeDecision: "Destination 10.20.21.50 matches local VPC CIDR (10.20.0.0/16) -> Forwarded.",
      sgDecision: "DB SG: Permit TCP 5432 where source = 'sg-app' -> MATCH & PERMIT.",
      result: "ALLOWED",
      details: "Application queries PostgreSQL database securely over internal cloud network backbone.",
      color: "emerald",
    },
    "app-to-db-ssh": {
      name: "App Instance -> Database (SSH :22 Port Probe)",
      routePath: "App Subnet A (10.20.11.15) -> Local VPC Route -> DB Subnet A (10.20.21.50)",
      routeDecision: "Local route allows packet to reach database network interface (ENI).",
      sgDecision: "DB SG: Port 22 is NOT in ingress allow-list -> REJECT (Silent Drop).",
      result: "BLOCKED",
      details: "Security group stateful filter drops unauthorized SSH probe. Lateral movement contained.",
      color: "rose",
    },
    "app-to-internet-outbound": {
      name: "App Instance -> Outbound Package Repo (apt/yum update)",
      routePath: "App Instance (10.20.11.15) -> Private Route Table (0.0.0.0/0 -> NAT Gateway 10.20.1.20) -> IGW -> Public Mirror",
      routeDecision: "Route table forwards 0.0.0.0/0 to NAT Gateway in Public Subnet. NAT rewrites to Elastic IP.",
      sgDecision: "App SG Outbound: Allow all egress. NAT Gateway manages return state.",
      result: "ALLOWED",
      details: "Outbound updates succeed via SNAT without exposing app instances to unsolicited inbound connections.",
      color: "emerald",
    },
    "db-to-internet-outbound": {
      name: "Database -> Direct Outbound Internet Connection",
      routePath: "DB Subnet (10.20.21.50) -> Route Table lookup for external IP",
      routeDecision: "DB Route Table has ONLY local route (10.20.0.0/16). No route for 0.0.0.0/0.",
      sgDecision: "Kernel drops packet: Network is unreachable (no default gateway).",
      result: "BLOCKED",
      details: "Strict isolation: Even if an attacker executes code on DB, it cannot phone home to an external C2 server.",
      color: "rose",
    },
  };

  // ==========================================
  // SIMULATOR 3: L4 vs L7 Load Balancing & Health Checks
  // ==========================================
  const [lbMode, setLbMode] = useState("L7"); // L4 | L7
  const [lbAlgorithm, setLbAlgorithm] = useState("round-robin"); // round-robin | weighted | least-conn
  const [checkType, setCheckType] = useState("deep"); // shallow (TCP 8080) | deep (HTTP /healthz)
  const [app2DbConnected, setApp2DbConnected] = useState(true);
  const [requestLog, setRequestLog] = useState([]);

  // Compute backend health based on check type
  const backends = useMemo(() => {
    return [
      { id: "app-1", ip: "10.20.11.10", zone: "us-east-1a", weight: 3, conns: 42, tcpStatus: "UP", dbStatus: "UP" },
      { id: "app-2", ip: "10.20.11.20", zone: "us-east-1a", weight: 2, conns: 12, tcpStatus: "UP", dbStatus: app2DbConnected ? "UP" : "DOWN" },
      { id: "app-3", ip: "10.20.12.30", zone: "us-east-1b", weight: 1, conns: 8, tcpStatus: "UP", dbStatus: "UP" },
    ].map((b) => {
      let isHealthy = true;
      if (checkType === "shallow") {
        isHealthy = b.tcpStatus === "UP"; // TCP syn-ack always OK
      } else {
        isHealthy = b.tcpStatus === "UP" && b.dbStatus === "UP"; // Deep /healthz tests DB connectivity
      }
      return { ...b, healthy: isHealthy };
    });
  }, [checkType, app2DbConnected]);

  const sendLbRequest = () => {
    const eligible = backends.filter((b) => b.healthy);
    if (eligible.length === 0) {
      setRequestLog((prev) => [
        { time: new Date().toLocaleTimeString(), backend: "None", status: "503 Service Unavailable (All backends unhealthy)", type: "error" },
        ...prev.slice(0, 5),
      ]);
      return;
    }

    let chosen;
    if (lbAlgorithm === "least-conn") {
      chosen = [...eligible].sort((a, b) => a.conns - b.conns)[0];
    } else if (lbAlgorithm === "weighted") {
      const totalWeight = eligible.reduce((acc, curr) => acc + curr.weight, 0);
      const rand = Math.random() * totalWeight;
      let cum = 0;
      chosen = eligible[0];
      for (const b of eligible) {
        cum += b.weight;
        if (rand <= cum) {
          chosen = b;
          break;
        }
      }
    } else {
      // Round robin random simulation
      chosen = eligible[Math.floor(Math.random() * eligible.length)];
    }

    const isFailureOnBackend = !app2DbConnected && chosen.id === "app-2" && checkType === "shallow";
    const statusMsg = isFailureOnBackend
      ? "500 Internal Error (App-2 accepted TCP but failed DB query!)"
      : `200 OK (${lbMode === "L7" ? "TLS terminated at ALB -> HTTP/1.1 forwarded" : "TCP Pass-through"})`;

    setRequestLog((prev) => [
      {
        time: new Date().toLocaleTimeString(),
        backend: `${chosen.id} (${chosen.ip})`,
        status: statusMsg,
        type: isFailureOnBackend ? "error" : "success",
      },
      ...prev.slice(0, 5),
    ]);
  };

  // ==========================================
  // SIMULATOR 4: VXLAN Overlay & MTU Inspector
  // ==========================================
  const [underlayMtu, setUnderlayMtu] = useState(1500); // 1500 (Standard) vs 1600 (Jumbo) vs 9000
  const [tenantPayload, setTenantPayload] = useState(1460); // Standard MSS

  const vxlanCalculations = useMemo(() => {
    // Inner frame: 14 (Ethernet) + 20 (IP) + 20 (TCP) + payload = 54 + payload
    const innerFrameSize = 14 + 40 + tenantPayload; // 1514
    // VXLAN Overhead: Outer Ethernet (14) + Outer IP (20) + Outer UDP (8) + VXLAN Header (8) = 50 bytes
    const totalOverlayPacket = innerFrameSize + 50;
    const isExceeded = totalOverlayPacket > underlayMtu;
    return {
      innerFrameSize,
      overhead: 50,
      totalOverlayPacket,
      isExceeded,
      status: isExceeded
        ? "PACKET DROPPED / FRAGMENTED: VXLAN total packet exceeds underlay MTU! Requires Jumbo frames on physical switches."
        : "HEALTHY: Underlay MTU accommodates 50-byte VXLAN encapsulation header without fragmentation.",
    };
  }, [underlayMtu, tenantPayload]);

  // ==========================================
  // SIMULATOR 5: Zero-Trust Bastion & Posture Sandbox
  // ==========================================
  const [ztManagedDevice, setZtManagedDevice] = useState(true);
  const [ztMfaPassed, setZtMfaPassed] = useState(true);
  const [ztRole, setZtRole] = useState("sre"); // "sre" | "frontend_dev" | "guest"
  const [ztAccessTarget, setZtAccessTarget] = useState("prod-db"); // "prod-db" | "staging-app" | "metrics"
  const [ztLog, setZtLog] = useState([]);

  const testZeroTrustAccess = () => {
    const timestamp = new Date().toLocaleTimeString();
    if (!ztManagedDevice) {
      setZtLog((prev) => [
        { time: timestamp, result: "DENIED", reason: "Device Posture Check Failed: Unmanaged laptop without MDM compliance certificate.", target: ztAccessTarget },
        ...prev.slice(0, 4),
      ]);
      return;
    }
    if (!ztMfaPassed) {
      setZtLog((prev) => [
        { time: timestamp, result: "DENIED", reason: "Authentication Failed: FIDO2 WebAuthn / MFA token challenge missing.", target: ztAccessTarget },
        ...prev.slice(0, 4),
      ]);
      return;
    }
    if (ztAccessTarget === "prod-db" && ztRole !== "sre") {
      setZtLog((prev) => [
        { time: timestamp, result: "DENIED", reason: `RBAC Least-Privilege Policy: Role '${ztRole}' is not authorized to access Production Database. Requires 'sre' entitlement.`, target: ztAccessTarget },
        ...prev.slice(0, 4),
      ]);
      return;
    }

    setZtLog((prev) => [
      {
        time: timestamp,
        result: "GRANTED",
        reason: `Authorized session issued. Temporary 15-minute mTLS certificate provisioned via Identity-Aware Bastion. Session audited.`,
        target: ztAccessTarget,
      },
      ...prev.slice(0, 4),
    ]);
  };

  // ==========================================
  // QUIZ STATE (10 Questions)
  // ==========================================
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const quizQuestions = moduleData?.quiz || [];

  const handleQuizSelect = (qId, optionIdx) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const calculateScore = () => {
    let score = 0;
    quizQuestions.forEach((q) => {
      if (quizAnswers[q.id] === q.correct) score++;
    });
    return score;
  };

  const resetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  // Copyable Markdown SRE Cloud Architecture Audit Template
  const cloudAuditReportTemplate = `# PRODUCTION CLOUD & ENTERPRISE NETWORK ARCHITECTURE AUDIT REPORT
**Environment:** Production Multi-Tier Cloud VPC (AWS / Azure / GCP)
**Auditor:** Principal Infrastructure & Cloud Networking SRE
**Standard:** NIST SP 800-207 Zero-Trust Architecture & CIS Cloud Benchmarks
**Date:** ${new Date().toISOString().split("T")[0]}

## 1. EXECUTIVE SUMMARY
- **Virtual Network Address Space:** 10.20.0.0/16
- **Availability Zone Redundancy:** Multi-AZ deployed across 2 independent zones (Zone A, Zone B)
- **Perimeter Security Model:** Public Ingress Tier -> Private App Tier -> Isolated Database Tier
- **Zero-Trust Posture:** Enforced via Security Group chaining (least privilege) and Identity-Aware Bastion.

---

## 2. SUBNETTING & ROUTING ARCHITECTURE
| Tier | Subnet CIDR | Availability Zone | Route Table Target (0.0.0.0/0) | Public IP Assigned |
| :--- | :--- | :--- | :--- | :--- |
| Public Ingress A | 10.20.1.0/24 | us-east-1a | Internet Gateway (igw-0a1b2c3d) | Yes (ALB ENI) |
| Public Ingress B | 10.20.2.0/24 | us-east-1b | Internet Gateway (igw-0a1b2c3d) | Yes (ALB ENI) |
| Private App A | 10.20.11.0/24 | us-east-1a | NAT Gateway A (nat-09f8e7d6) | No |
| Private App B | 10.20.12.0/24 | us-east-1b | NAT Gateway B (nat-05a4b3c2) | No |
| Private DB A | 10.20.21.0/24 | us-east-1a | None (Local VPC 10.20.0.0/16 only) | No |
| Private DB B | 10.20.22.0/24 | us-east-1b | None (Local VPC 10.20.0.0/16 only) | No |
| Management Bastion | 10.20.31.0/24 | us-east-1a | Dedicated Corporate Transit Gateway | No |

---

## 3. SECURITY GROUP & ACCESS CONTROL POLICY
- **sg-alb (Public Ingress):**
  - Inbound: TCP 443 from 0.0.0.0/0 (Internet)
  - Outbound: TCP 8080 to sg-app only
- **sg-app (Application Tier):**
  - Inbound: TCP 8080 from sg-alb only
  - Outbound: TCP 5432 to sg-db; TCP 443 via NAT Gateway for OS security patches
- **sg-db (Database Tier):**
  - Inbound: TCP 5432 (PostgreSQL) from sg-app only
  - Outbound: Deny all external internet egress (no route to NAT GW or IGW)
- **sg-bastion (Administrative Access):**
  - Inbound: Mutual TLS + WebAuthn FIDO2 MFA from corporate IdP
  - Direct database SSH/RDP from public internet: PROHIBITED.

---

## 4. DATA CENTER UNDERLAY & OVERLAY DESIGN
- **Fabric Architecture:** 2-Spine / 3-Leaf Clos topology with 100GbE uplinks.
- **Routing Protocol:** eBGP underlay with Equal-Cost Multi-Path (ECMP) 5-tuple hashing.
- **Overlay Protocol:** VXLAN with EVPN control plane (24-bit VNI segmentation).
- **MTU Verification:** Physical switch underlay configured for Jumbo Frames (9000 bytes) to accommodate 50-byte VXLAN encapsulation without fragmentation.

---

## 5. AUDIT SIGN-OFF & CERTIFICATION
- [x] Zero public IP addresses assigned to Application or Database instances.
- [x] All database access strictly conditioned on SG membership references rather than CIDR blocks.
- [x] Deep health checks (/healthz) configured to monitor downstream database pool availability.
- [x] RTO target < 15 minutes; RPO target < 1 minute validated via automated disaster recovery drill.
`;

    if (loading) {
    return <ModuleLoadingSkeleton track="networks" currentModuleId="enterprise-cloud" />;
  }

  if (error || !moduleData) {
    return <ModuleErrorState track="networks" currentModuleId="enterprise-cloud" error={error} onRetry={reload} />;
  }
return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] font-sans">
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ModuleNav
        track="networks"
        currentModuleId="enterprise-cloud"
      />

        {/* Breadcrumb Header */}
        <div className="flex items-center gap-2 text-xs font-mono text-[#555555] mb-4">
          <span>COMPUTER NETWORKS &amp; INTERNET ENGINEERING</span>
          <span>/</span>
          <span className="text-[#C2410C] font-semibold">MODULE 16</span>
        </div>

        {/* Hero Section */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5] mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold">
              <Cloud size={14} />
              <span>Advanced Architecture &amp; Cloud Engineering</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#555555]">
              <span>STANFORD CS144</span>
              <span>•</span>
              <span>UC BERKELEY CS168</span>
              <span>•</span>
              <span>MIT 6.033</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#111111] tracking-tight mb-3">
            Enterprise, Data Center &amp; Cloud Networking
          </h1>
          <p className="text-[#555555] text-sm sm:text-base max-w-4xl leading-relaxed mb-6">
            Modern enterprise workloads span campus LANs, branch SD-WANs, high-throughput leaf-spine data centers, and multi-zone cloud virtual private clouds (VPCs). Master ECMP fabric routing, Layer 4/7 load balancing, health failovers, public/private subnet architectures, VXLAN encapsulation, and Zero-Trust access control.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E5E5E5] text-xs font-mono">
            <div className="bg-[#FAFAFA] p-3 rounded-xl border border-[#E5E5E5]">
              <span className="text-[#555555] block text-[11px]">DATA CENTER FABRIC</span>
              <span className="font-bold text-[#111111]">Leaf-Spine &amp; ECMP</span>
            </div>
            <div className="bg-[#FAFAFA] p-3 rounded-xl border border-[#E5E5E5]">
              <span className="text-[#555555] block text-[11px]">OVERLAY ENCAPSULATION</span>
              <span className="font-bold text-[#111111]">VXLAN (24-bit VNI)</span>
            </div>
            <div className="bg-[#FAFAFA] p-3 rounded-xl border border-[#E5E5E5]">
              <span className="text-[#555555] block text-[11px]">CLOUD VIRTUAL NETWORKS</span>
              <span className="font-bold text-[#111111]">3-Tier Multi-AZ VPC</span>
            </div>
            <div className="bg-[#FAFAFA] p-3 rounded-xl border border-[#E5E5E5]">
              <span className="text-[#555555] block text-[11px]">SECURITY PARADIGM</span>
              <span className="font-bold text-[#C2410C]">NIST Zero Trust (ZTA)</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 border-b border-[#E5E5E5]">
          {[
            { id: "curriculum", label: "Curriculum & Theory", icon: FileText },
            { id: "simulators", label: "Interactive Simulators (5)", icon: Sliders },
            { id: "lab", label: "Hands-on Multi-Tier VPC Lab", icon: Terminal },
            { id: "quiz", label: "Knowledge Check (10)", icon: HelpCircle },
            { id: "audit", label: "SRE Audit Report", icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-[#111111] text-white"
                    : "bg-white text-[#555555] border border-[#E5E5E5] hover:bg-[#FAFAFA]"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ========================================================= */}
        {/* TAB 1: CURRICULUM & THEORY                                */}
        {/* ========================================================= */}
        {activeTab === "curriculum" && (
          <div className="space-y-8">
            {/* Section 16.1 & 16.2: Modern Enterprise & Architecture */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex items-center gap-2 text-[#C2410C] text-xs font-mono font-bold mb-2">
                <Network size={16} />
                <span>SECTION 16.1 — 16.2</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mb-4">
                The Modern Enterprise Network: Campus, Branch &amp; SD-WAN
              </h2>
              <p className="text-[#555555] text-sm sm:text-base leading-relaxed mb-4">
                Enterprise networks are no longer monolithic local area networks confined to a single headquarters. An enterprise architecture integrates multiple logical and physical domains:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
                    <Layers size={16} className="text-[#C2410C]" />
                    <span>Campus 3-Tier Hierarchical Design</span>
                  </h3>
                  <ul className="text-xs text-[#555555] space-y-1.5 leading-relaxed">
                    <li><strong>Access Layer:</strong> Connects end-user workstations, Wi-Fi 6 access points, printers, and IoT devices. Enforces 802.1X port security and VLAN tagging.</li>
                    <li><strong>Distribution Layer:</strong> Aggregates access switches, performs inter-VLAN routing (SVIs), policy enforcement, and summarization.</li>
                    <li><strong>Core Layer:</strong> The high-speed backbone designed for raw packet switching throughput without CPU-intensive filtering.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
                    <Globe size={16} className="text-[#C2410C]" />
                    <span>Branch Offices &amp; SD-WAN Edge</span>
                  </h3>
                  <ul className="text-xs text-[#555555] space-y-1.5 leading-relaxed">
                    <li><strong>Path Optimization:</strong> Software-Defined WAN continuously measures link latency, jitter, and packet loss across multiple uplinks (MPLS, fiber broadband, 5G cellular).</li>
                    <li><strong>Application-Aware Steering:</strong> Routes interactive VoIP and video conferencing over low-jitter links while bulk file transfers use low-cost broadband.</li>
                    <li><strong>Zero-Touch Provisioning (ZTP):</strong> Branch routers securely bootstrap via cloud controllers, downloading IPsec tunnel configs and policy rules automatically.</li>
                  </ul>
                </div>
              </div>

              {/* Data Center Leaf-Spine */}
              <div className="p-5 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] mb-6">
                <h3 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
                  <Server size={16} className="text-[#C2410C]" />
                  <span>Data Center Leaf-Spine (Clos) Architecture</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed mb-3">
                  Traditional 3-tier tree designs suffer from STP link blocking and severe oversubscription for modern east-west server-to-server traffic (e.g., distributed databases, Hadoop/Spark, Kubernetes microservices).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#111111] block mb-1">Every Leaf Connects to Every Spine</span>
                    <span className="text-[#555555]">No leaf-to-leaf or spine-to-spine connections. East-west traffic is strictly 2 hops away.</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#111111] block mb-1">Non-Blocking ECMP Fabric</span>
                    <span className="text-[#555555]">Equal-Cost Multi-Path distributes flows across all spines simultaneously. STP is completely disabled.</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#111111] block mb-1">Horizontal Linear Scale</span>
                    <span className="text-[#555555]">Add leaf switches to add server racks; add spine switches to increase total east-west bandwidth.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 16.3: Redundancy, High Availability & Failover */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex items-center gap-2 text-[#C2410C] text-xs font-mono font-bold mb-2">
                <Activity size={16} />
                <span>SECTION 16.3 — 16.4</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mb-4">
                Redundancy, High Availability &amp; Service Continuity (RTO / RPO)
              </h2>
              <p className="text-[#555555] text-sm sm:text-base leading-relaxed mb-4">
                Redundancy means having duplicate hardware; resilience means the system continues to serve traffic correctly when a failure occurs. A poorly designed redundant architecture often creates a false sense of security through shared failure domains.
              </p>

              <div className="overflow-x-auto mb-6">
                <table className="w-full text-xs text-left border border-[#E5E5E5] rounded-xl overflow-hidden">
                  <thead className="bg-[#F4F4F5] text-[#555555] font-bold uppercase text-[11px]">
                    <tr>
                      <th className="p-3">Failure Scenario</th>
                      <th className="p-3">Hidden Shared Dependency (Failure Domain)</th>
                      <th className="p-3">True Resilient Engineering Mitigation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] text-[#555555]">
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Dual Core Routers</td>
                      <td className="p-3 text-rose-600">Both routers plugged into the same power distribution unit (PDU)</td>
                      <td className="p-3 text-emerald-700">Dual independent electrical circuits (A/B power feeds) with UPS backup</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Redundant ISP Circuits</td>
                      <td className="p-3 text-rose-600">Both fiber lines exit the building through the same underground conduit</td>
                      <td className="p-3 text-emerald-700">Physical route diversity: one conduit north, one conduit south, plus 5G backup</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Redundant Cloud App Instances</td>
                      <td className="p-3 text-rose-600">Both virtual machines deployed in the same Availability Zone (same datacenter)</td>
                      <td className="p-3 text-emerald-700">Multi-AZ deployment across independent physical data centers with private links</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-[#111111]">Active-Passive Firewalls</td>
                      <td className="p-3 text-rose-600">Corrupted state synchronization crashes the standby unit immediately upon failover</td>
                      <td className="p-3 text-emerald-700">Stateless health checks, automated canary failover drills, and isolated sync links</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* RTO vs RPO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                <div>
                  <h4 className="font-bold text-[#111111] text-sm mb-1">Recovery Time Objective (RTO)</h4>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    The maximum tolerable duration of system downtime after an incident occurs. For example, an RTO of 15 minutes requires automated DNS failover, pre-warmed standby compute instances, and automated route re-convergence.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold text-[#111111] text-sm mb-1">Recovery Point Objective (RPO)</h4>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    The maximum acceptable data loss measured in time. An RPO of 1 minute means transaction data must be continuously synchronized across availability zones (synchronous or semi-synchronous replication).
                  </p>
                </div>
              </div>
            </div>

            {/* Section 16.5: Load Balancing & Reverse Proxies */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex items-center gap-2 text-[#C2410C] text-xs font-mono font-bold mb-2">
                <Sliders size={16} />
                <span>SECTION 16.5</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mb-4">
                Load Balancers, Reverse Proxies &amp; Health Checks
              </h2>
              <p className="text-[#555555] text-sm sm:text-base leading-relaxed mb-4">
                Load balancers distribute traffic across pools of compute instances to prevent hotspots and ensure high availability. Reverse proxies act as intermediaries that terminate client sessions, enforce security policies, and route requests.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-sm mb-2">Layer 4 Load Balancing (Transport)</h3>
                  <ul className="text-xs text-[#555555] space-y-1.5 leading-relaxed">
                    <li>Operates strictly at Layer 4 (TCP/UDP, IP 5-tuple).</li>
                    <li>Does not terminate TLS or parse application payloads; acts as a fast packet forwarder (using direct server return or source NAT).</li>
                    <li><strong>Advantages:</strong> Ultra-low latency, millions of requests per second per node, transparent TCP connection handoff.</li>
                    <li><strong>Examples:</strong> AWS NLB, Linux IPVS / Keepalived, HAProxy in TCP mode.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-sm mb-2">Layer 7 Load Balancing (Application)</h3>
                  <ul className="text-xs text-[#555555] space-y-1.5 leading-relaxed">
                    <li>Operates at Layer 7 (HTTP/HTTPS, gRPC, WebSockets).</li>
                    <li>Terminates TLS, examines host headers, URL paths (e.g. <code>/api</code> vs <code>/static</code>), query parameters, and session cookies.</li>
                    <li><strong>Advantages:</strong> Intelligent routing, cookie-based session stickiness, gzip/brotli compression, rate limiting, and web application firewall (WAF) inspection.</li>
                    <li><strong>Examples:</strong> NGINX, Envoy, AWS ALB, Traefik, HAProxy in HTTP mode.</li>
                  </ul>
                </div>
              </div>

              {/* Shallow vs Deep Health Checks */}
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                <h3 className="font-bold text-[#111111] text-sm mb-2 flex items-center gap-2">
                  <AlertTriangle size={16} className="text-amber-600" />
                  <span>The Pitfall of Shallow vs. Deep Health Checks</span>
                </h3>
                <p className="text-xs text-[#555555] leading-relaxed mb-2">
                  A common cause of partial production outages is a load balancer health check configured as a shallow TCP handshake on port 8080:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-amber-200">
                    <span className="font-bold text-rose-700 block mb-1">Shallow TCP Check (Port 8080)</span>
                    <span className="text-[#555555]">Kernel acknowledges TCP SYN. But application threads are deadlocked or PostgreSQL connection pool is exhausted! LB continues routing traffic &rarr; User sees 500/503 errors.</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-amber-200">
                    <span className="font-bold text-emerald-700 block mb-1">Deep HTTP Check (GET /healthz)</span>
                    <span className="text-[#555555]">Application code executes, queries database read-replica and Redis cache. If pool fails, returns HTTP 503 &rarr; LB automatically deregisters backend cleanly.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 16.6: Cloud Virtual Networks */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex items-center gap-2 text-[#C2410C] text-xs font-mono font-bold mb-2">
                <Cloud size={16} />
                <span>SECTION 16.6 — 16.7</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mb-4">
                Cloud Virtual Networks: VPCs, Route Tables, Security Groups &amp; Egress
              </h2>
              <p className="text-[#555555] text-sm sm:text-base leading-relaxed mb-4">
                Cloud infrastructure decouples physical hardware from logical networks using software-defined overlays. In AWS (VPC), Azure (VNet), and GCP (VPC), network isolation is achieved through CIDR planning, route table associations, and distributed firewall rules.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-xs mb-2">Route Tables vs Firewalls</h3>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    A route table only specifies <em>where packets should go</em> (next hop: Internet Gateway, NAT Gateway, Transit Gateway, or Peering Connection). It does <strong>not</strong> grant security authorization. Traffic must also be explicitly permitted by security group filters.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-xs mb-2">Stateful Security Groups</h3>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Attached directly to elastic network interfaces (ENIs). If an inbound connection is allowed (e.g. TCP 443), return outbound traffic is automatically tracked and allowed regardless of outbound rules. Evaluated at the hypervisor.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-xs mb-2">Stateless Network ACLs</h3>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Evaluated at the subnet boundary. Operates statelessly: outbound ephemeral return ports (1024–65535) must be explicitly permitted in both directions. Functions as a secondary defense-in-depth barrier.
                  </p>
                </div>
              </div>

              {/* Cloud Egress Architecture */}
              <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                <h3 className="font-bold text-[#111111] text-sm mb-2">Controlled Outbound Egress (NAT Gateways &amp; Private Endpoints)</h3>
                <p className="text-xs text-[#555555] leading-relaxed mb-3">
                  Private workloads frequently require outbound access for operating system security updates, external API calls, or container image pulls. Direct internet access is strictly forbidden by least-privilege principles.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#111111] block mb-1">Managed NAT Gateways</span>
                    <span className="text-[#555555]">Performs Source Network Address Translation (SNAT). Private instances reach external endpoints via Elastic IP; external internet users cannot initiate unsolicited inbound connections.</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-[#E5E5E5]">
                    <span className="font-bold text-[#111111] block mb-1">Cloud Private Endpoints (PrivateLink)</span>
                    <span className="text-[#555555]">Enables private instances to access cloud-native services (S3, DynamoDB, Azure Blob) entirely over internal cloud backbones without traversing the public internet or requiring a NAT Gateway.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 16.8: Overlays, Tunnels and VXLAN */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex items-center gap-2 text-[#C2410C] text-xs font-mono font-bold mb-2">
                <Zap size={16} />
                <span>SECTION 16.8</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mb-4">
                Network Virtualization, Overlays &amp; VXLAN Encapsulation
              </h2>
              <p className="text-[#555555] text-sm sm:text-base leading-relaxed mb-4">
                Virtual Extensible LAN (RFC 7348) is the industry standard for multi-tenant data center and cloud networking. It encapsulates Layer 2 Ethernet frames inside Layer 4 UDP packets, allowing virtual machines or containers across different physical racks to communicate as if they were on the exact same local Ethernet switch.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-sm mb-2">Core VXLAN Concepts</h3>
                  <ul className="text-xs text-[#555555] space-y-2 leading-relaxed">
                    <li><strong>VTEP (VXLAN Tunnel Endpoint):</strong> The component (hypervisor virtual switch or physical switch ASIC) that encapsulates outgoing frames and decapsulates incoming packets.</li>
                    <li><strong>VNI (VXLAN Network Identifier):</strong> A 24-bit identifier supporting up to 16,777,216 logical broadcast domains, completely breaking the 4,096 limit of IEEE 802.1Q VLANs.</li>
                    <li><strong>Underlay:</strong> The physical IP network providing IP reachability between VTEPs using BGP and ECMP.</li>
                    <li><strong>Overlay:</strong> The tenant virtual network carried inside the encapsulated tunnels.</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <h3 className="font-bold text-[#111111] text-sm mb-2">Encapsulation &amp; MTU Overhead</h3>
                  <p className="text-xs text-[#555555] leading-relaxed mb-2">
                    VXLAN adds a fixed 50 bytes of overhead to every frame:
                  </p>
                  <div className="font-mono text-[11px] bg-[#111111] text-neutral-200 p-2.5 rounded-xl space-y-1">
                    <div>Outer Ethernet Header: 14 bytes</div>
                    <div>Outer IPv4 Header:     20 bytes</div>
                    <div>Outer UDP Header:      8 bytes (Dst Port: 4789)</div>
                    <div>VXLAN Header:          8 bytes (contains 24-bit VNI)</div>
                    <div className="text-[#C2410C] font-bold border-t border-[#3F3F46] pt-1">Total Overhead: 50 bytes</div>
                  </div>
                  <p className="text-[11px] text-amber-700 mt-2 font-medium">
                    Critical requirement: If tenant workloads transmit 1500-byte packets, physical switch ports must be configured for an underlay MTU of at least 1550 bytes (or 9000-byte Jumbo frames) to prevent silent drops or fragmentation!
                  </p>
                </div>
              </div>
            </div>

            {/* Section 16.9: Zero Trust Architecture */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex items-center gap-2 text-[#C2410C] text-xs font-mono font-bold mb-2">
                <Shield size={16} />
                <span>SECTION 16.9</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#111111] mb-4">
                Zero Trust Network Architecture (NIST SP 800-207)
              </h2>
              <p className="text-[#555555] text-sm sm:text-base leading-relaxed mb-4">
                Traditional enterprise security relied on the "castle-and-moat" model: anything inside the office firewall or corporate VPN was trusted. Zero Trust rejects this premise with three foundational tenets:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <span className="font-bold text-[#111111] block text-xs mb-1">1. Verify Explicitly</span>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Always authenticate and authorize based on all available data points: user identity, device health posture, geolocation, and behavioral anomalies.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <span className="font-bold text-[#111111] block text-xs mb-1">2. Use Least-Privilege Access</span>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Limit user and service access with Just-In-Time (JIT) and Just-Enough-Access (JEA) models, using short-lived credentials and role-based policies.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                  <span className="font-bold text-[#111111] block text-xs mb-1">3. Assume Breach</span>
                  <p className="text-xs text-[#555555] leading-relaxed">
                    Minimize blast radius by segmenting access by network, user, devices, and application awareness. Encrypt all sessions in transit and verify integrity.
                  </p>
                </div>
              </div>
            </div>
            <NetPhase2Supplement data={PHASE2_MOD_16_DATA} />
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: INTERACTIVE SIMULATORS (5)                         */}
        {/* ========================================================= */}
        {activeTab === "simulators" && (
          <div className="space-y-8">
            {/* SIMULATOR 1: Leaf-Spine & ECMP Fabric */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold mb-2">
                    <Server size={14} />
                    <span>SIMULATOR 1</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Leaf-Spine Clos Fabric &amp; ECMP Flow Visualizer
                  </h3>
                  <p className="text-[#555555] text-xs sm:text-sm">
                    Observe how Equal-Cost Multi-Path distributes 5-tuple flows across spines and handles link failures with zero packet drops.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleSpineFailure("spine1")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      spineFailure === "spine1"
                        ? "bg-rose-600 text-white hover:bg-rose-700"
                        : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                    }`}
                  >
                    {spineFailure === "spine1" ? "Restore Spine-1" : "Fail Spine-1"}
                  </button>
                  <button
                    onClick={() => toggleSpineFailure("spine2")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      spineFailure === "spine2"
                        ? "bg-rose-600 text-white hover:bg-rose-700"
                        : "bg-[#F4F4F5] text-[#555555] hover:bg-[#E5E5E5]"
                    }`}
                  >
                    {spineFailure === "spine2" ? "Restore Spine-2" : "Fail Spine-2"}
                  </button>
                </div>
              </div>

              {/* Topology Graphic */}
              <div className="p-5 rounded-xl bg-[#111111] text-white mb-4">
                <div className="text-[11px] font-mono text-neutral-400 mb-3 flex items-center justify-between">
                  <span>DATA CENTER CLOS TOPOLOGY (2 SPINES, 3 LEAVES)</span>
                  <span className="text-[#C2410C]">LATENCY: STRICTLY 2 HOPS</span>
                </div>

                {/* Spines Row */}
                <div className="flex justify-center gap-8 sm:gap-16 mb-8">
                  <div
                    className={`px-6 py-3 rounded-xl border text-center transition ${
                      spineFailure === "spine1"
                        ? "bg-rose-950/80 border-rose-500 text-rose-300"
                        : "bg-[#262626] border-[#3F3F46] text-neutral-100"
                    }`}
                  >
                    <span className="font-bold text-xs sm:text-sm block">SPINE-1 (100GbE)</span>
                    <span className="text-[10px] font-mono block">
                      {spineFailure === "spine1" ? "LINK DOWN (0 Gbps)" : "OPERATIONAL (200 Gbps)"}
                    </span>
                  </div>

                  <div
                    className={`px-6 py-3 rounded-xl border text-center transition ${
                      spineFailure === "spine2"
                        ? "bg-rose-950/80 border-rose-500 text-rose-300"
                        : "bg-[#262626] border-[#3F3F46] text-neutral-100"
                    }`}
                  >
                    <span className="font-bold text-xs sm:text-sm block">SPINE-2 (100GbE)</span>
                    <span className="text-[10px] font-mono block">
                      {spineFailure === "spine2" ? "LINK DOWN (0 Gbps)" : "OPERATIONAL (200 Gbps)"}
                    </span>
                  </div>
                </div>

                {/* Leaves Row */}
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-[#262626]/90 border border-[#3F3F46]">
                    <span className="font-bold text-xs block text-neutral-200">LEAF-1</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Compute Rack A</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#262626]/90 border border-[#3F3F46]">
                    <span className="font-bold text-xs block text-neutral-200">LEAF-2</span>
                    <span className="text-[10px] text-neutral-400 font-mono">App Rack B</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#262626]/90 border border-[#3F3F46]">
                    <span className="font-bold text-xs block text-neutral-200">LEAF-3</span>
                    <span className="text-[10px] text-neutral-400 font-mono">Storage &amp; DB Rack</span>
                  </div>
                </div>
              </div>

              {/* Status Alert Banner */}
              <div className="p-3 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-xs font-mono mb-4 text-[#555555] flex items-center gap-2">
                <Activity size={16} className="text-[#C2410C]" />
                <span>{lastEcmpAction}</span>
              </div>

              {/* ECMP Active Flows Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border border-[#E5E5E5] rounded-xl overflow-hidden">
                  <thead className="bg-[#F4F4F5] text-[#555555] font-bold uppercase text-[11px]">
                    <tr>
                      <th className="p-2.5">Flow ID</th>
                      <th className="p-2.5">Source Workload</th>
                      <th className="p-2.5">Destination</th>
                      <th className="p-2.5">5-Tuple Hash</th>
                      <th className="p-2.5">Active Transit Path</th>
                      <th className="p-2.5">Convergence Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] text-[#555555] font-mono text-[11px]">
                    {ecmpFlows.map((f) => (
                      <tr key={f.id}>
                        <td className="p-2.5 font-bold text-[#111111]">{f.id}</td>
                        <td className="p-2.5">{f.src}</td>
                        <td className="p-2.5">{f.dst}</td>
                        <td className="p-2.5">hash % 2 = {f.hash}</td>
                        <td className="p-2.5 font-bold text-[#C2410C]">{f.spine}</td>
                        <td className="p-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            {f.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SIMULATOR 2: Cloud VPC Subnet & Route Table Engine */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold mb-2">
                  <Cloud size={14} />
                  <span>SIMULATOR 2</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#111111]">
                  Multi-Tier Cloud VPC Subnet &amp; Route Table Tracer
                </h3>
                <p className="text-[#555555] text-xs sm:text-sm">
                  Test traffic paths through public subnets, NAT gateways, and isolated database tiers with stateful security groups.
                </p>
              </div>

              {/* Scenario Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-6">
                {Object.entries(vpcTestScenarios).map(([key, sc]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedVpcTest(key)}
                    className={`p-3 rounded-xl text-left border text-xs transition cursor-pointer ${
                      selectedVpcTest === key
                        ? "bg-[#F4F4F5] border-[#E5E5E5] font-bold text-[#111111]"
                        : "bg-[#FAFAFA] border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="truncate pr-2">{sc.name}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                          sc.result === "ALLOWED"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {sc.result}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Evaluation Card */}
              {(() => {
                const active = vpcTestScenarios[selectedVpcTest];
                return (
                  <div
                    className={`p-5 rounded-xl border ${
                      active.result === "ALLOWED"
                        ? "bg-emerald-50/50 border-emerald-200"
                        : "bg-rose-50/50 border-rose-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-bold text-sm text-[#111111]">{active.name}</span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          active.result === "ALLOWED"
                            ? "bg-emerald-600 text-white"
                            : "bg-rose-600 text-white"
                        }`}
                      >
                        VERDICT: {active.result}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs font-mono">
                      <div className="p-2.5 rounded-xl bg-white border border-[#E5E5E5]">
                        <span className="text-[#555555] block text-[10px]">PACKET HOP PATH:</span>
                        <span className="text-[#111111] font-semibold">{active.routePath}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-[#E5E5E5]">
                        <span className="text-[#555555] block text-[10px]">ROUTE TABLE EVALUATION:</span>
                        <span className="text-[#111111]">{active.routeDecision}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-[#E5E5E5]">
                        <span className="text-[#555555] block text-[10px]">SECURITY GROUP &amp; NACL FILTER:</span>
                        <span className="text-[#111111]">{active.sgDecision}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-[#E5E5E5] text-[#555555]">
                        <span className="text-[#555555] block text-[10px]">ENGINEERING RATIONALE:</span>
                        <span>{active.details}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* SIMULATOR 3: L4 vs L7 Load Balancing & Health Checks */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold mb-2">
                    <Sliders size={14} />
                    <span>SIMULATOR 3</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Layer 4 vs. Layer 7 Load Balancing &amp; Health Probe Engine
                  </h3>
                  <p className="text-[#555555] text-xs sm:text-sm">
                    Simulate shallow TCP checks vs deep HTTP health checks when downstream database connections fail.
                  </p>
                </div>
                <button
                  onClick={sendLbRequest}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-[#27272A] transition cursor-pointer"
                >
                  <Play size={14} />
                  <span>Send Test Request</span>
                </button>
              </div>

              {/* Controls Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-xs">
                <div>
                  <label className="block text-[#555555] font-bold mb-1">Balancing Mode</label>
                  <select
                    value={lbMode}
                    onChange={(e) => setLbMode(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#D4D4D8] bg-white font-mono"
                  >
                    <option value="L7">Layer 7 (ALB / Envoy / NGINX)</option>
                    <option value="L4">Layer 4 (NLB / IPVS)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#555555] font-bold mb-1">Algorithm</label>
                  <select
                    value={lbAlgorithm}
                    onChange={(e) => setLbAlgorithm(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#D4D4D8] bg-white font-mono"
                  >
                    <option value="round-robin">Round Robin</option>
                    <option value="weighted">Weighted Round Robin</option>
                    <option value="least-conn">Least Connections</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#555555] font-bold mb-1">Health Check Probe</label>
                  <select
                    value={checkType}
                    onChange={(e) => setCheckType(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#D4D4D8] bg-white font-mono"
                  >
                    <option value="deep">Deep HTTP (GET /healthz)</option>
                    <option value="shallow">Shallow TCP (Port 8080)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#555555] font-bold mb-1">App-2 DB Pool Status</label>
                  <button
                    onClick={() => setApp2DbConnected((prev) => !prev)}
                    className={`w-full p-2 rounded-xl font-bold transition cursor-pointer ${
                      app2DbConnected
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-rose-100 text-rose-800 border border-rose-300"
                    }`}
                  >
                    {app2DbConnected ? "DB Pool Healthy" : "DB Pool Exhausted"}
                  </button>
                </div>
              </div>

              {/* Backend Pool Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {backends.map((b) => (
                  <div
                    key={b.id}
                    className={`p-4 rounded-xl border text-xs ${
                      b.healthy
                        ? "bg-emerald-50/50 border-emerald-200"
                        : "bg-rose-50/60 border-rose-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-[#111111]">{b.id}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          b.healthy ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
                        }`}
                      >
                        {b.healthy ? "IN SERVICE" : "OUT OF SERVICE"}
                      </span>
                    </div>
                    <div className="space-y-1 font-mono text-[11px] text-[#555555]">
                      <div>IP: {b.ip} ({b.zone})</div>
                      <div>Weight: {b.weight} | Conns: {b.conns}</div>
                      <div>TCP Port 8080: <span className="text-emerald-700 font-bold">{b.tcpStatus}</span></div>
                      <div>
                        DB Connection:{" "}
                        <span className={b.dbStatus === "UP" ? "text-emerald-700 font-bold" : "text-rose-700 font-bold"}>
                          {b.dbStatus}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Request Trace Log */}
              <div>
                <h4 className="text-xs font-bold text-[#111111] uppercase font-mono mb-2">Real-Time Load Balancer Request Dispatch Log</h4>
                <div className="bg-[#111111] rounded-xl p-4 font-mono text-[11px] text-neutral-300 max-h-48 overflow-y-auto space-y-1">
                  {requestLog.length === 0 ? (
                    <span className="text-[#555555]">Click &apos;Send Test Request&apos; above to generate simulated HTTP requests...</span>
                  ) : (
                    requestLog.map((log, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between py-1 border-b border-[#111111] ${
                          log.type === "error" ? "text-rose-400 font-bold" : "text-emerald-400"
                        }`}
                      >
                        <span>[{log.time}] Target: {log.backend}</span>
                        <span>{log.status}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* SIMULATOR 4: VXLAN Overlay & MTU Inspector */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold mb-2">
                  <Zap size={14} />
                  <span>SIMULATOR 4</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-[#111111]">
                  VXLAN Packet Encapsulation &amp; MTU Inspector
                </h3>
                <p className="text-[#555555] text-xs sm:text-sm">
                  Examine the exact 50-byte header structure of VXLAN packets and diagnose why standard 1500-byte MTUs cause packet drops.
                </p>
              </div>

              {/* Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] mb-6 text-xs">
                <div>
                  <label className="block text-[#555555] font-bold mb-1">
                    Physical Underlay Switch MTU: <span className="font-mono text-[#C2410C]">{underlayMtu} bytes</span>
                  </label>
                  <input
                    type="range"
                    min="1400"
                    max="9000"
                    step="50"
                    value={underlayMtu}
                    onChange={(e) => setUnderlayMtu(Number(e.target.value))}
                    className="w-full accent-[#111111]"
                  />
                  <div className="flex justify-between text-[10px] text-[#555555] mt-1 font-mono">
                    <span>1500 (Standard)</span>
                    <span>1600 (VXLAN Safe)</span>
                    <span>9000 (Jumbo)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[#555555] font-bold mb-1">
                    Inner Tenant VM Payload: <span className="font-mono text-[#C2410C]">{tenantPayload} bytes</span>
                  </label>
                  <input
                    type="range"
                    min="500"
                    max="1460"
                    step="20"
                    value={tenantPayload}
                    onChange={(e) => setTenantPayload(Number(e.target.value))}
                    className="w-full accent-[#111111]"
                  />
                  <div className="flex justify-between text-[10px] text-[#555555] mt-1 font-mono">
                    <span>500 (Small)</span>
                    <span>1000</span>
                    <span>1460 (Max TCP MSS)</span>
                  </div>
                </div>
              </div>

              {/* Encapsulation Structure */}
              <div className="p-4 rounded-xl bg-[#111111] text-white font-mono text-xs mb-4">
                <div className="text-[10px] text-neutral-400 mb-3 uppercase">Encapsulated Wire Frame Dissection</div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] mb-3">
                  <span className="p-2 bg-[#111111]/80 rounded border border-[#3F3F46]">Outer Eth (14B)</span>
                  <span>+</span>
                  <span className="p-2 bg-[#111111]/80 rounded border border-[#3F3F46]">Outer IP (20B)</span>
                  <span>+</span>
                  <span className="p-2 bg-[#9A3412]/80 rounded border border-[#111111]">UDP Port 4789 (8B)</span>
                  <span>+</span>
                  <span className="p-2 bg-[#111111] rounded border border-[#111111]">VXLAN VNI: 10420 (8B)</span>
                  <span>+</span>
                  <span className="p-2 bg-[#3F3F46] rounded border border-[#6B6B6B]">
                    Inner Frame ({vxlanCalculations.innerFrameSize}B)
                  </span>
                  <span>=</span>
                  <span className="p-2 bg-[#262626] rounded font-bold text-[#C2410C]">
                    {vxlanCalculations.totalOverlayPacket} Bytes Total
                  </span>
                </div>
              </div>

              {/* Status Alert */}
              <div
                className={`p-4 rounded-xl border text-xs font-mono flex items-start gap-3 ${
                  vxlanCalculations.isExceeded
                    ? "bg-rose-50 border-rose-300 text-rose-800"
                    : "bg-emerald-50 border-emerald-300 text-emerald-800"
                }`}
              >
                {vxlanCalculations.isExceeded ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
                <div>
                  <span className="font-bold block">
                    {vxlanCalculations.isExceeded ? "MTU VIOLATION DETECTED" : "MTU VERIFICATION PASSED"}
                  </span>
                  <span>{vxlanCalculations.status}</span>
                </div>
              </div>
            </div>

            {/* SIMULATOR 5: Zero-Trust Bastion & Posture Sandbox */}
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold mb-2">
                    <Shield size={14} />
                    <span>SIMULATOR 5</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#111111]">
                    Zero-Trust Access &amp; Device Posture Evaluator
                  </h3>
                  <p className="text-[#555555] text-xs sm:text-sm">
                    Simulate NIST SP 800-207 access control with device posture checks, MFA verification, and least-privilege RBAC.
                  </p>
                </div>
                <button
                  onClick={testZeroTrustAccess}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-[#C2410C] transition cursor-pointer"
                >
                  <Lock size={14} />
                  <span>Evaluate Access Request</span>
                </button>
              </div>

              {/* Inputs Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6 p-4 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5] text-xs">
                <div>
                  <label className="block text-[#555555] font-bold mb-1">Corporate MDM Posture</label>
                  <button
                    onClick={() => setZtManagedDevice((prev) => !prev)}
                    className={`w-full p-2 rounded-xl font-bold transition cursor-pointer ${
                      ztManagedDevice
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-rose-100 text-rose-800 border border-rose-300"
                    }`}
                  >
                    {ztManagedDevice ? "Compliant (MDM Active)" : "Non-Compliant (Personal)"}
                  </button>
                </div>

                <div>
                  <label className="block text-[#555555] font-bold mb-1">FIDO2 MFA Token</label>
                  <button
                    onClick={() => setZtMfaPassed((prev) => !prev)}
                    className={`w-full p-2 rounded-xl font-bold transition cursor-pointer ${
                      ztMfaPassed
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                        : "bg-rose-100 text-rose-800 border border-rose-300"
                    }`}
                  >
                    {ztMfaPassed ? "MFA Verified" : "MFA Missing"}
                  </button>
                </div>

                <div>
                  <label className="block text-[#555555] font-bold mb-1">Authenticated Role</label>
                  <select
                    value={ztRole}
                    onChange={(e) => setZtRole(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#D4D4D8] bg-white font-mono"
                  >
                    <option value="sre">sre (Site Reliability Engineer)</option>
                    <option value="frontend_dev">frontend_dev (UI Developer)</option>
                    <option value="contractor">contractor (External Vendor)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#555555] font-bold mb-1">Requested Target</label>
                  <select
                    value={ztAccessTarget}
                    onChange={(e) => setZtAccessTarget(e.target.value)}
                    className="w-full p-2 rounded-xl border border-[#D4D4D8] bg-white font-mono"
                  >
                    <option value="prod-db">Production PostgreSQL DB</option>
                    <option value="staging-app">Staging Web App Server</option>
                    <option value="metrics">Grafana Metrics Dashboard</option>
                  </select>
                </div>
              </div>

              {/* Real-time Zero Trust Log */}
              <div>
                <h4 className="text-xs font-bold text-[#111111] uppercase font-mono mb-2">Zero-Trust Identity-Aware Bastion Audit Trail</h4>
                <div className="bg-[#111111] rounded-xl p-4 font-mono text-[11px] text-neutral-300 max-h-48 overflow-y-auto space-y-1">
                  {ztLog.length === 0 ? (
                    <span className="text-[#555555]">Click &apos;Evaluate Access Request&apos; above to simulate an access verification...</span>
                  ) : (
                    ztLog.map((log, idx) => (
                      <div
                        key={idx}
                        className={`p-2 rounded-xl border mb-1 ${
                          log.result === "GRANTED"
                            ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                            : "bg-rose-950/40 border-rose-800 text-rose-300"
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold mb-1">
                          <span>[{log.time}] Target: {log.target}</span>
                          <span className="uppercase">{log.result}</span>
                        </div>
                        <div className="text-[10px] text-neutral-400">{log.reason}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: HANDS-ON MULTI-TIER VPC LAB                        */}
        {/* ========================================================= */}
        {activeTab === "lab" && (
          <div className="space-y-8">
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold mb-2">
                    <Terminal size={14} />
                    <span>LAB 16.1</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111]">
                    Design &amp; Audit a Multi-Tier Cloud Application Network
                  </h2>
                </div>
                <div className="text-xs font-mono bg-[#F4F4F5] px-3 py-1.5 rounded-xl border border-[#E5E5E5]">
                  ESTIMATED TIME: 90–120 MINS
                </div>
              </div>

              <p className="text-[#555555] text-sm sm:text-base leading-relaxed mb-6">
                In this lab, you design and document a production-grade 3-tier cloud virtual network (10.20.0.0/16) across 2 Availability Zones. The architecture hosts a public HTTPS load balancer, private application servers, and an isolated database tier with zero public exposure.
              </p>

              {/* Subnetting Table */}
              <h3 className="font-bold text-[#111111] text-sm mb-3">1. Subnet CIDR Allocation Table</h3>
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-xs text-left border border-[#E5E5E5] rounded-xl overflow-hidden">
                  <thead className="bg-[#F4F4F5] text-[#555555] font-bold uppercase text-[11px]">
                    <tr>
                      <th className="p-3">Subnet Name</th>
                      <th className="p-3">CIDR Block</th>
                      <th className="p-3">Availability Zone</th>
                      <th className="p-3">Route to 0.0.0.0/0</th>
                      <th className="p-3">Allocated Resources</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] text-[#555555] font-mono text-[11px]">
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">public-ingress-1a</td>
                      <td className="p-3">10.20.1.0/24</td>
                      <td className="p-3">us-east-1a</td>
                      <td className="p-3 text-emerald-700 font-bold">Internet Gateway (igw)</td>
                      <td className="p-3">Application Load Balancer ENI</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">public-ingress-1b</td>
                      <td className="p-3">10.20.2.0/24</td>
                      <td className="p-3">us-east-1b</td>
                      <td className="p-3 text-emerald-700 font-bold">Internet Gateway (igw)</td>
                      <td className="p-3">Application Load Balancer ENI</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">private-app-1a</td>
                      <td className="p-3">10.20.11.0/24</td>
                      <td className="p-3">us-east-1a</td>
                      <td className="p-3 text-amber-700 font-bold">NAT Gateway 1a (nat-gw)</td>
                      <td className="p-3">Node.js / Go Web App Instance 1</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">private-app-1b</td>
                      <td className="p-3">10.20.12.0/24</td>
                      <td className="p-3">us-east-1b</td>
                      <td className="p-3 text-amber-700 font-bold">NAT Gateway 1b (nat-gw)</td>
                      <td className="p-3">Node.js / Go Web App Instance 2</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">private-db-1a</td>
                      <td className="p-3">10.20.21.0/24</td>
                      <td className="p-3">us-east-1a</td>
                      <td className="p-3 text-[#555555] font-bold">NONE (Local VPC Only)</td>
                      <td className="p-3">PostgreSQL Primary Instance</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">private-db-1b</td>
                      <td className="p-3">10.20.22.0/24</td>
                      <td className="p-3">us-east-1b</td>
                      <td className="p-3 text-[#555555] font-bold">NONE (Local VPC Only)</td>
                      <td className="p-3">PostgreSQL Standby Replica</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Security Policy Matrix */}
              <h3 className="font-bold text-[#111111] text-sm mb-3">2. Ingress &amp; Egress Security Group Matrix</h3>
              <div className="overflow-x-auto mb-6">
                <table className="w-full text-xs text-left border border-[#E5E5E5] rounded-xl overflow-hidden">
                  <thead className="bg-[#F4F4F5] text-[#555555] font-bold uppercase text-[11px]">
                    <tr>
                      <th className="p-3">Security Group</th>
                      <th className="p-3">Direction</th>
                      <th className="p-3">Protocol / Port</th>
                      <th className="p-3">Authorized Source / Destination</th>
                      <th className="p-3">Rule Policy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5E5] text-[#555555] font-mono text-[11px]">
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">sg-alb</td>
                      <td className="p-3">Inbound</td>
                      <td className="p-3">TCP 443 (HTTPS)</td>
                      <td className="p-3">0.0.0.0/0 (Internet)</td>
                      <td className="p-3 text-emerald-700 font-bold">PERMIT</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">sg-alb</td>
                      <td className="p-3">Outbound</td>
                      <td className="p-3">TCP 8080</td>
                      <td className="p-3">sg-app (Application Security Group)</td>
                      <td className="p-3 text-emerald-700 font-bold">PERMIT</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">sg-app</td>
                      <td className="p-3">Inbound</td>
                      <td className="p-3">TCP 8080</td>
                      <td className="p-3">sg-alb (Load Balancer SG only)</td>
                      <td className="p-3 text-emerald-700 font-bold">PERMIT</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">sg-app</td>
                      <td className="p-3">Outbound</td>
                      <td className="p-3">TCP 5432</td>
                      <td className="p-3">sg-db (Database SG only)</td>
                      <td className="p-3 text-emerald-700 font-bold">PERMIT</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">sg-db</td>
                      <td className="p-3">Inbound</td>
                      <td className="p-3">TCP 5432 (Postgres)</td>
                      <td className="p-3">sg-app (App SG only; no CIDRs)</td>
                      <td className="p-3 text-emerald-700 font-bold">PERMIT</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-[#111111]">sg-db</td>
                      <td className="p-3">Outbound</td>
                      <td className="p-3">ALL</td>
                      <td className="p-3">0.0.0.0/0 (Internet)</td>
                      <td className="p-3 text-rose-700 font-bold">DENY ALL</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Validation Checklist (0/8) */}
              <div className="p-5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-[#111111] text-sm flex items-center gap-2">
                    <CheckCircle2 size={16} className="text-[#C2410C]" />
                    <span>Lab Completion Checklist ({Object.values(checkedItems).filter(Boolean).length}/8)</span>
                  </h3>
                  <span className="text-xs font-mono text-[#555555]">TRACK PROGRESS</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    "I have designed public subnets in at least two availability zones.",
                    "Application servers are in private subnets with no public IPs assigned.",
                    "Database servers are in separate subnets with no route to the Internet Gateway.",
                    "Database Security Group explicitly references the App SG ID instead of an IP CIDR.",
                    "Deep HTTP /healthz checks are configured on the ALB rather than shallow TCP checks.",
                    "Outbound private instance traffic routes via a managed NAT Gateway.",
                    "Underlay switch MTU is verified >= 1550 bytes to accommodate VXLAN encapsulation.",
                    "Zero-Trust bastion with MFA and session logging is specified for administrative access.",
                  ].map((task, idx) => (
                    <label
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#E5E5E5] cursor-pointer hover:border-[#E5E5E5] transition"
                    >
                      <input
                        type="checkbox"
                        checked={!!checkedItems[idx]}
                        onChange={() => toggleCheck(idx)}
                        className="mt-0.5 rounded text-[#C2410C] focus:ring-[#111111]/15"
                      />
                      <span className={checkedItems[idx] ? "line-through text-[#555555]" : "text-[#555555]"}>
                        {task}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: KNOWLEDGE CHECK (10 QUESTIONS)                     */}
        {/* ========================================================= */}
        {activeTab === "quiz" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold mb-2">
                    <HelpCircle size={14} />
                    <span>ASSESSMENT</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111]">
                    Module 16 Knowledge Check: Enterprise, Data Center &amp; Cloud Networking
                  </h2>
                </div>
                {quizSubmitted && (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold font-mono px-3 py-1.5 rounded-xl bg-[#F4F4F5] text-[#555555]">
                      SCORE: {calculateScore()} / {quizQuestions.length} ({Math.round((calculateScore() / quizQuestions.length) * 100)}%)
                    </span>
                    <button
                      onClick={resetQuiz}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F4F5] hover:bg-[#E5E5E5] text-xs font-bold text-[#555555] transition cursor-pointer"
                    >
                      <RefreshCw size={14} />
                      <span>Retake Quiz</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                {quizQuestions.map((q, qIdx) => {
                  const selected = quizAnswers[q.id];
                  const isAnswered = selected !== undefined;
                  const isCorrect = selected === q.correct;

                  return (
                    <div key={q.id} className="p-5 rounded-xl bg-[#FAFAFA] border border-[#E5E5E5]">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <span className="font-bold text-[#111111] text-sm">
                          {qIdx + 1}. {q.question}
                        </span>
                        {quizSubmitted && (
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                              isCorrect ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {isCorrect ? "CORRECT" : "INCORRECT"}
                          </span>
                        )}
                      </div>

                      <div className="space-y-2 mb-3">
                        {q.options.map((opt, optIdx) => {
                          const isOptionSelected = selected === optIdx;
                          let btnStyle = "bg-white border-[#E5E5E5] text-[#555555] hover:bg-[#F4F4F5]";

                          if (quizSubmitted) {
                            if (optIdx === q.correct) {
                              btnStyle = "bg-emerald-100 border-emerald-400 text-emerald-900 font-bold";
                            } else if (isOptionSelected) {
                              btnStyle = "bg-rose-100 border-rose-400 text-rose-900";
                            } else {
                              btnStyle = "bg-white border-[#E5E5E5] text-[#555555] opacity-60";
                            }
                          } else if (isOptionSelected) {
                            btnStyle = "bg-[#111111] text-white font-semibold border-[#111111]";
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleQuizSelect(q.id, optIdx)}
                              className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition cursor-pointer ${btnStyle}`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs opacity-60">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                <span>{opt}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-3 rounded-xl bg-[#F4F4F5] border border-[#E5E5E5] text-xs text-[#111111] leading-relaxed font-sans">
                          <strong>Rationale:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted && (
                <div className="mt-8 text-center">
                  <button
                    onClick={() => setQuizSubmitted(true)}
                    disabled={Object.keys(quizAnswers).length === 0}
                    className="px-6 py-2.5 rounded-xl bg-[#111111] text-white font-bold text-sm hover:bg-[#27272A] transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Submit All 10 Answers
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: SRE AUDIT REPORT                                   */}
        {/* ========================================================= */}
        {activeTab === "audit" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E5E5]">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F4F5] text-[#555555] text-xs font-semibold mb-2">
                    <Shield size={14} />
                    <span>SRE PRODUCTION DELIVERABLE</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#111111]">
                    Production Cloud Architecture &amp; Security Audit Report
                  </h2>
                </div>
                <button
                  onClick={() => handleCopy(cloudAuditReportTemplate, "audit-report")}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-bold hover:bg-[#C2410C] transition cursor-pointer"
                >
                  {copiedKey === "audit-report" ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedKey === "audit-report" ? "Copied Markdown!" : "Copy Audit Plan"}</span>
                </button>
              </div>

              <p className="text-[#555555] text-xs sm:text-sm leading-relaxed mb-6">
                Use this portfolio-grade SRE cloud audit template for enterprise architecture reviews, SOC2 compliance audits, and security sign-offs.
              </p>

              <div className="bg-[#111111] rounded-xl p-5 border border-[#111111] font-mono text-[11px] text-neutral-300 max-h-96 overflow-y-auto leading-relaxed whitespace-pre-wrap">
                {cloudAuditReportTemplate}
              </div>
            </div>
          </div>
        )}

        {/* Footer Navigation Bar */}
        <div className="module-footer-nav mt-10 pt-6 border-t border-[#E5E5E5] flex flex-wrap items-center justify-between gap-4">
          <button
            onClick={() => {
              navigate("/learning/networks/firewalls");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E5E5E5] bg-white text-xs font-bold text-[#555555] hover:border-[#E5E5E5] hover:text-[#C2410C] transition cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Previous: Module 15 — Network Services, Firewalls &amp; Access Control</span>
          </button>

          <button
            onClick={() => {
              navigate("/learning/networks/threat-modeling");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111111] text-xs font-bold text-white hover:bg-[#111111] transition cursor-pointer"
          >
            <span>Next: Module 17 — Security &amp; Threat Modeling</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
