import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Lock, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";
import SiteHeader from "../Componets/SiteHeader";
import SiteFooter from "../Componets/SiteFooter";
import { useAuth } from "../context/AuthContext";
import {
  FALLBACK_PRICING_CONFIG,
  detectDefaultRegion,
  fetchMyEntitlements,
  fetchPricingConfig,
} from "../services/subscriptionService";

const COMPARISON_ROWS = [
  {
    feature: "Experience levels",
    basic: "Beginner only",
    premium: "All 4 levels (Beginner to Expert)",
  },
  {
    feature: "Interview allowance",
    basic: "5 per calendar month",
    premium: "10 total per billing period",
  },
  {
    feature: "Daily limit",
    basic: "1 interview per day",
    premium: "No daily cap (within 10 total)",
  },
  {
    feature: "Basic feedback & interview history",
    basic: true,
    premium: true,
  },
  {
    feature: "Detailed interview reports",
    basic: false,
    premium: true,
  },
  {
    feature: "Question-by-question evaluation",
    basic: false,
    premium: true,
  },
  {
    feature: "Skill-gap analysis",
    basic: false,
    premium: true,
  },
  {
    feature: "Answer improvement studio",
    basic: false,
    premium: true,
  },
  {
    feature: "Personalized improvement plan",
    basic: false,
    premium: true,
  },
  {
    feature: "Published engineering courses",
    basic: "Open to all (Phase 1)",
    premium: "Open to all (Phase 1)",
  },
];

export default function Pricing() {
  const { isAuthenticated, token } = useAuth();
  const [pricing, setPricing] = useState(FALLBACK_PRICING_CONFIG);
  const [region, setRegion] = useState(() => detectDefaultRegion());
  const [billingInterval, setBillingInterval] = useState("monthly");
  const [entitlements, setEntitlements] = useState(null);
  const [checkoutNotice, setCheckoutNotice] = useState("");

  useEffect(() => {
    let active = true;
    fetchPricingConfig().then((data) => {
      if (active && data) setPricing(data);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setEntitlements(null);
      return;
    }
    let active = true;
    fetchMyEntitlements(token).then((ent) => {
      if (active) setEntitlements(ent);
    });
    return () => {
      active = false;
    };
  }, [isAuthenticated, token]);

  const basicPlan = pricing.plans?.find((p) => p.code === "basic") || FALLBACK_PRICING_CONFIG.plans[0];
  const premiumPlan = pricing.plans?.find((p) => p.code === "premium") || FALLBACK_PRICING_CONFIG.plans[1];

  const basicPrice = basicPlan.prices?.[region]?.none || { displayAmount: region === "IN" ? "₹0" : "$0" };
  const premiumPrice =
    premiumPlan.prices?.[region]?.[billingInterval] ||
    (region === "IN"
      ? billingInterval === "yearly"
        ? { displayAmount: "₹1,999", periodLabel: "/year" }
        : { displayAmount: "₹299", periodLabel: "/month" }
      : billingInterval === "yearly"
      ? { displayAmount: "$79.99", periodLabel: "/year" }
      : { displayAmount: "$9.99", periodLabel: "/month" });

  const currentPlanCode = entitlements?.plan || null;
  const yearlySavingsNote =
    region === "IN" ? "Save ₹1,589/year vs monthly" : "Save $39.89/year vs monthly";

  const handlePremiumClick = () => {
    setCheckoutNotice(
      "Online payments are being configured and are not live yet. You have not been charged."
    );
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col antialiased font-sans selection:bg-[#FF6B2C]/20 selection:text-[#111111] overflow-x-clip">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 sm:px-6 py-12 sm:py-16 space-y-12 ps-page-enter">
        {/* Hero */}
        <section className="text-center max-w-2xl mx-auto space-y-4">
          <p className="ps-eyebrow">Pricing</p>
          <h1 className="ps-h1">Simple plans for focused interview prep</h1>
          <p className="ps-lead">
            Start free with Basic or upgrade to Premium to unlock all four experience levels, detailed reports, and the Answer Improvement Studio.
          </p>

          {/* Region & Billing Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <div
              role="group"
              aria-label="Currency and region"
              className="inline-flex items-center p-1 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5]"
            >
              <button
                type="button"
                aria-pressed={region === "IN"}
                onClick={() => setRegion("IN")}
                className={`px-3.5 py-1.5 rounded-md text-[13px] font-semibold transition-colors cursor-pointer ${
                  region === "IN" ? "bg-white text-[#111111] shadow-[0_1px_2px_rgba(17,17,17,0.08)]" : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                India (₹ INR)
              </button>
              <button
                type="button"
                aria-pressed={region === "GLOBAL"}
                onClick={() => setRegion("GLOBAL")}
                className={`px-3.5 py-1.5 rounded-md text-[13px] font-semibold transition-colors cursor-pointer ${
                  region === "GLOBAL" ? "bg-white text-[#111111] shadow-[0_1px_2px_rgba(17,17,17,0.08)]" : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                International ($ USD)
              </button>
            </div>

            <div
              role="group"
              aria-label="Billing interval"
              className="inline-flex items-center p-1 rounded-lg bg-[#F4F4F5] border border-[#E5E5E5]"
            >
              <button
                type="button"
                aria-pressed={billingInterval === "monthly"}
                onClick={() => setBillingInterval("monthly")}
                className={`px-3.5 py-1.5 rounded-md text-[13px] font-semibold transition-colors cursor-pointer ${
                  billingInterval === "monthly" ? "bg-white text-[#111111] shadow-[0_1px_2px_rgba(17,17,17,0.08)]" : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                aria-pressed={billingInterval === "yearly"}
                onClick={() => setBillingInterval("yearly")}
                className={`px-3.5 py-1.5 rounded-md text-[13px] font-semibold transition-colors cursor-pointer ${
                  billingInterval === "yearly" ? "bg-white text-[#111111] shadow-[0_1px_2px_rgba(17,17,17,0.08)]" : "text-[#555555] hover:text-[#111111]"
                }`}
              >
                Yearly
              </button>
            </div>
          </div>
        </section>

        {/* Plan Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch max-w-4xl mx-auto">
          {/* BASIC */}
          <div className="rounded-xl border border-[#E5E5E5] bg-white p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[20px] font-bold text-[#111111]">{basicPlan.name}</h2>
                {currentPlanCode === "basic" && (
                  <span className="rounded-md bg-[#F4F4F5] border border-[#E5E5E5] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#111111]">
                    Current plan
                  </span>
                )}
              </div>
              <p className="text-[14px] text-[#555555]">{basicPlan.tagline}</p>

              <div className="pt-1 flex items-baseline gap-1.5">
                <span className="text-[40px] font-bold tracking-[-0.03em] text-[#111111] tabular-nums">
                  {basicPrice.displayAmount}
                </span>
                <span className="text-[14px] text-[#6B6B6B]">forever</span>
              </div>

              <ul className="space-y-2.5 pt-2 border-t border-[#E5E5E5]">
                {(basicPlan.features || []).map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-[14px] text-[#111111]">
                    <Check size={16} className="text-[#555555] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <Link
                to={isAuthenticated ? "/interview" : "/register"}
                className="ps-btn ps-btn-secondary w-full"
              >
                <span>{isAuthenticated ? "Start Beginner Interview" : "Get Started Free"}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* PREMIUM */}
          <div className="rounded-xl border-2 border-[#111111] bg-white p-7 flex flex-col justify-between space-y-6 relative shadow-[0_8px_24px_rgba(17,17,17,0.06)]">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-[20px] font-bold text-[#111111]">{premiumPlan.name}</h2>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FFF4EE] border border-[#FFD4C0] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#C2410C]">
                    <Sparkles size={11} aria-hidden="true" />
                    <span>Full Access</span>
                  </span>
                </div>
                {currentPlanCode === "premium" && (
                  <span className="rounded-md bg-[#111111] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-white">
                    Current plan
                  </span>
                )}
              </div>
              <p className="text-[14px] text-[#555555]">{premiumPlan.tagline}</p>

              <div className="pt-1 space-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[40px] font-bold tracking-[-0.03em] text-[#111111] tabular-nums">
                    {premiumPrice.displayAmount}
                  </span>
                  <span className="text-[14px] text-[#6B6B6B]">
                    {premiumPrice.periodLabel || (billingInterval === "yearly" ? "/year" : "/month")}
                  </span>
                </div>
                <p className="text-[12px] font-medium text-[#C2410C]">
                  {billingInterval === "yearly"
                    ? yearlySavingsNote
                    : "10 interviews total across all four experience levels"}
                </p>
              </div>

              <ul className="space-y-2.5 pt-2 border-t border-[#E5E5E5]">
                {(premiumPlan.features || []).map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-[14px] text-[#111111]">
                    <Check size={16} className="text-[#C2410C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5 pt-2">
              {currentPlanCode === "premium" ? (
                <Link to="/dashboard" className="ps-btn ps-btn-primary w-full">
                  <span>Manage in Dashboard</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handlePremiumClick}
                  className="ps-btn ps-btn-primary w-full"
                >
                  <span>Upgrade Coming Soon</span>
                </button>
              )}

              {checkoutNotice && (
                <p
                  role="status"
                  aria-live="polite"
                  className="rounded-lg border border-[#FFD4C0] bg-[#FFF4EE] px-3 py-2 text-[12px] font-medium text-[#9A3412]"
                >
                  {checkoutNotice}
                </p>
              )}

              <p className="flex items-center justify-center gap-1.5 text-[12px] text-[#6B6B6B]">
                <ShieldCheck size={13} aria-hidden="true" />
                <span>Payments are not yet enabled in this preview release.</span>
              </p>
            </div>
          </div>
        </section>

        {/* Feature Comparison */}
        <section className="max-w-4xl mx-auto space-y-4">
          <h2 className="text-[20px] font-bold text-[#111111] tracking-[-0.015em]">
            Compare Basic and Premium
          </h2>
          <div className="overflow-x-auto rounded-xl border border-[#E5E5E5] bg-white">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
                  <th scope="col" className="px-5 py-3.5 font-semibold text-[#111111]">
                    Feature
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold text-[#111111]">
                    Basic
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold text-[#C2410C]">
                    Premium
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5E5]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature}>
                    <th scope="row" className="px-5 py-3.5 font-medium text-[#111111]">
                      {row.feature}
                    </th>
                    <td className="px-5 py-3.5 text-[#555555]">
                      {typeof row.basic === "boolean" ? (
                        row.basic ? (
                          <Check size={16} className="text-[#111111]" aria-label="Included" />
                        ) : (
                          <Lock size={14} className="text-[#6B6B6B]" aria-label="Premium only" />
                        )
                      ) : (
                        row.basic
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-[#111111] font-medium">
                      {typeof row.premium === "boolean" ? (
                        row.premium ? (
                          <Check size={16} className="text-[#C2410C]" aria-label="Included" />
                        ) : (
                          "—"
                        )
                      ) : (
                        row.premium
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[12px] text-[#6B6B6B]">
            Premium includes 10 total interviews per billing period across Beginner, Intermediate, Advanced, and Expert combined (not 10 per level).
          </p>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
