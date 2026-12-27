"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  formatUSD,
  GW_ASSETS,
  GW_BUYERS,
  GW_COMPARABLES,
  GW_LISTINGS,
  GW_MESSAGES,
  GW_VALUATION_BARS,
  type GwLang,
  type GwView,
} from "@/data/gablewick";

function GablewickLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.5 10.75 12 4l8.5 6.75v8.25a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 19v-8.25Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20.5v-6a2.5 2.5 0 0 1 5 0v6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SparkleIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2c.3 4.8 3.2 7.7 8 8-4.8.3-7.7 3.2-8 8-.3-4.8-3.2-7.7-8-8 4.8-.3 7.7-3.2 8-8Z" />
      <path d="M19 15c.15 2.1 1.4 3.35 3.5 3.5-2.1.15-3.35 1.4-3.5 3.5-.15-2.1-1.4-3.35-3.5-3.5 2.1-.15 3.35-1.4 3.5-3.5Z" opacity="0.7" />
    </svg>
  );
}

function ArrowIcon({
  className = "h-4 w-4",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} ${flip ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function RefreshIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </svg>
  );
}

function ChevronRight({
  className = "h-4 w-4",
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`${className} ${flip ? "rotate-180" : ""}`} aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export function GablewickApp() {
  const [lang, setLang] = useState<GwLang>("en");
  const isAr = lang === "ar";
  const [view, setView] = useState<GwView>("landing");

  // Live reactive property & workflow states
  const [currentPrice, setCurrentPrice] = useState(1185000);
  const [barIndex, setBarIndex] = useState(17); // $1,240,000 target
  const [priceUpdated, setPriceUpdated] = useState(false);

  const [selectedBuyerId, setSelectedBuyerId] = useState("elena");
  const [invitedAll, setInvitedAll] = useState(false);
  const [editingInvite, setEditingInvite] = useState(false);
  const [inviteText, setInviteText] = useState(
    "Hi Elena, a home with a pool and a big garden is now for sale on Alder Lane. Would you like to see it this Saturday at 10:00?"
  );

  const [calendarAdded, setCalendarAdded] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [selectedMessageId, setSelectedMessageId] = useState(GW_MESSAGES[0].id);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? "rtl" : "ltr";
    document.body.setAttribute("data-dir", isAr ? "rtl" : "ltr");
  }, [lang, isAr]);

  const selectedBar = GW_VALUATION_BARS[barIndex] ?? GW_VALUATION_BARS[17];
  const priceDelta = selectedBar.price - currentPrice;
  const commission = Math.round(currentPrice * 0.025);

  const featuredBuyers = useMemo(() => GW_BUYERS.filter((b) => b.featured), []);
  const otherBuyers = useMemo(() => GW_BUYERS.filter((b) => !b.featured), []);
  const selectedBuyer =
    featuredBuyers.find((b) => b.id === selectedBuyerId) ?? featuredBuyers[0];

  useEffect(() => {
    if (selectedBuyer.id === "elena") {
      setInviteText(
        isAr
          ? "مرحبًا إيلينا، منزل بمسبح وحديقة واسعة معروض الآن للبيع في ألدر لين. هل يناسبكِ معاينته هذا السبت الساعة 10:00؟"
          : "Hi Elena, a home with a pool and a big garden is now for sale on Alder Lane. Would you like to see it this Saturday at 10:00?"
      );
    } else if (selectedBuyer.id === "arjun") {
      setInviteText(
        isAr
          ? "مرحبًا أرجون، مكتب الطابق العلوي في 12 ألدر لين مليء بالضوء الطبيعي الصباحي. هل يناسبك السبت 10:40؟"
          : "Hi Arjun, the upstairs study at 12 Alder Lane gets remarkable morning daylight. Could you stop by Saturday at 10:40?"
      );
    } else {
      setInviteText(
        isAr
          ? "مرحبًا جوديث، منزل 12 ألدر لين يبعد دقائق سيرًا على الأقدام عن بيرتش كورت. هل تودّين معاينته السبت 11:20؟"
          : "Hi Judith, 12 Alder Lane is just a short walk to Birch Court. Would Saturday at 11:20 work for a private walkthrough?"
      );
    }
  }, [selectedBuyer.id, isAr]);

  const handleSetPrice = () => {
    setCurrentPrice(selectedBar.price);
    setPriceUpdated(true);
    setTimeout(() => {
      setView("buyers");
    }, 850);
  };

  const handleInviteAll = () => {
    setInvitedAll(true);
    setTimeout(() => {
      setView("viewings");
    }, 850);
  };

  const handleAiSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = aiQuery.trim().toLowerCase();
    if (!q) return;
    if (q.includes("price") || q.includes("alder") || q.includes("سعر") || q.includes("ألدر")) {
      setAiReply(
        isAr
          ? "منزل 12 ألدر لين مقوّم بأقل من السوق بـ $55,000. ثلاثة منازل مشابهة بيعت هذا الشهر بين $1.21M و$1.26M. أنصح برفع السعر إلى $1,240,000."
          : "12 Alder Lane is priced roughly $55,000 below recent nearby sales ($1.21M–$1.26M). Raising to $1,240,000 keeps a 78% chance to sell within 30 days."
      );
    } else if (q.includes("buyer") || q.includes("elena") || q.includes("مشتري") || q.includes("إيلينا")) {
      setAiReply(
        isAr
          ? "لديك 3 مشترين بتطابق أعلى من 90%: إيلينا مارش (96%)، أرجون ميهتا (93%)، وجوديث كرين (91% نقدًا). جميعهم جاهزون لمعاينة السبت."
          : "Three buyers exceed 90% match: Elena Marsh (96%), Arjun Mehta (93%), and Judith Crane (91%, cash). All three are lined up for Saturday."
      );
    } else {
      setAiReply(
        isAr
          ? `إجمالي محفظتك النشطة $16.4M عبر 14 عقارًا للبيع و5 تحت العرض، ومتوسط مدة البيع 23 يومًا.`
          : `Your active portfolio totals $16.4M across 14 homes for sale and 5 under offer, with a 23-day average time to sell.`
      );
    }
    setAiQuery("");
  };

  const navItems: Array<{ id: Exclude<GwView, "landing">; label: Record<GwLang, string> }> = [
    { id: "home", label: { en: "Home", ar: "الرئيسية" } },
    { id: "listings", label: { en: "Listings", ar: "العقارات" } },
    { id: "buyers", label: { en: "Buyers", ar: "المشترون" } },
    { id: "viewings", label: { en: "Viewings", ar: "المعاينات" } },
    { id: "valuations", label: { en: "Valuations", ar: "التقييم" } },
    { id: "messages", label: { en: "Messages", ar: "الرسائل" } },
  ];

  const resetDemo = () => {
    setCurrentPrice(1185000);
    setBarIndex(17);
    setPriceUpdated(false);
    setInvitedAll(false);
    setCalendarAdded(false);
    setAiReply(null);
    setView("landing");
  };

  const activeMessage =
    GW_MESSAGES.find((m) => m.id === selectedMessageId) ?? GW_MESSAGES[0];

  return (
    <div className="min-h-screen px-3 py-4 sm:px-6 sm:py-7 lg:px-10">
      {/* Main Floating Window Frame (faithful to Dribbble showcase) */}
      <div className="gw-shell relative mx-auto min-h-[680px] max-w-[1280px] overflow-hidden rounded-[28px] sm:min-h-[720px] sm:rounded-[34px]">
        {/* Top Navigation Bar */}
        {view === "landing" ? (
          <header className="relative z-30 flex items-center justify-between px-6 py-6 sm:px-10 sm:py-7">
            <button
              type="button"
              onClick={() => setView("landing")}
              className="inline-flex items-center gap-2.5 text-[#111315]"
            >
              <GablewickLogo className="h-5 w-5" />
              <span className="text-[17px] font-semibold tracking-tight">
                {isAr ? "غابلويك" : "Gablewick"}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(isAr ? "en" : "ar")}
                className="rounded-full bg-white/80 px-3.5 py-2 text-xs font-medium text-[#111315] shadow-sm ring-1 ring-black/5 backdrop-blur-md transition hover:bg-white"
              >
                {isAr ? "EN" : "عربي"}
              </button>
              <button
                type="button"
                onClick={() => setView("home")}
                className="rounded-full bg-white/90 px-5 py-2 text-xs font-semibold text-[#111315] shadow-sm ring-1 ring-black/5 backdrop-blur-md transition hover:bg-white"
              >
                {isAr ? "تسجيل الدخول" : "Log in"}
              </button>
            </div>
          </header>
        ) : (
          <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-9 sm:py-6">
            <button
              type="button"
              onClick={() => setView("landing")}
              className="inline-flex items-center gap-2 text-[#111315]"
            >
              <GablewickLogo className="h-5 w-5" />
              <span className="text-[16px] font-semibold tracking-tight">
                {isAr ? "غابلويك" : "Gablewick"}
              </span>
            </button>

            <nav
              className="gw-glass flex flex-wrap items-center gap-1 rounded-full p-1.5"
              aria-label="Workspace navigation"
            >
              {navItems.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 sm:px-4 ${
                      active
                        ? "bg-[#111315] text-white shadow-sm"
                        : "text-[#475569] hover:text-[#111315]"
                    }`}
                  >
                    {item.label[lang]}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang(isAr ? "en" : "ar")}
                className="rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-[#111315] ring-1 ring-black/5 transition hover:bg-white"
              >
                {isAr ? "EN" : "عربي"}
              </button>
              <button
                type="button"
                onClick={resetDemo}
                title={isAr ? "إعادة ضبط العرض" : "Reset demo"}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-[#475569] ring-1 ring-black/5 transition hover:bg-white hover:text-[#111315]"
              >
                <RefreshIcon className="h-3.5 w-3.5" />
              </button>
              <img
                src={GW_ASSETS.maya}
                alt="Maya"
                className="h-8 w-8 rounded-full object-cover ring-2 ring-white shadow-sm"
              />
            </div>
          </header>
        )}

        {/* ==================== 1. LANDING VIEW ==================== */}
        {view === "landing" && (
          <section className="gw-animate-in relative flex min-h-[610px] flex-col justify-between px-6 pt-10 pb-10 sm:min-h-[640px] sm:px-12 sm:pt-16 sm:pb-12">
            {/* Full-bleed aerial neighborhood hero */}
            <div className="pointer-events-none absolute inset-0 -top-24 overflow-hidden">
              <img
                src={GW_ASSETS.neighborhood}
                alt="Sunlit modern architectural neighborhood"
                className={`h-full w-full object-cover object-center ${
                  isAr ? "scale-x-[-1]" : ""
                }`}
              />
              <div
                className={`absolute inset-0 ${
                  isAr ? "gw-hero-fade-rtl" : "gw-hero-fade-ltr"
                }`}
              />
              <div className="gw-hero-fade-bottom absolute inset-0" />
            </div>

            <div className="relative z-10 mt-auto max-w-xl pt-20 sm:pt-28">
              <h1 className="text-[46px] font-semibold leading-[1.03] tracking-[-0.03em] text-[#111315] sm:text-[68px]">
                {isAr ? (
                  <>
                    سعّره بدقة.
                    <br />
                    بِعه أسرع.
                  </>
                ) : (
                  <>
                    Price it right.
                    <br />
                    Sell it sooner.
                  </>
                )}
              </h1>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#475569] sm:text-base">
                {isAr
                  ? "مساحة العمل الذكية للوسطاء العقاريين. يقيّم عقاراتك، يجد المشترين الأنسب، وينظّم كل معاينة."
                  : "The AI workspace for real estate agents. It values your listings, finds the right buyers and plans every viewing."}
              </p>
            </div>

            <div className="relative z-10 mt-10 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setView("valuations")}
                className="gw-glass inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm font-medium text-[#111315] transition hover:bg-white"
              >
                <span className="text-[10px]">▶</span>
                <span>{isAr ? "شاهد كيف يعمل" : "See how it works"}</span>
              </button>
              <button
                type="button"
                onClick={() => setView("home")}
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#111315] px-7 text-sm font-medium text-white shadow-lg shadow-black/15 transition hover:bg-[#1e293b]"
              >
                <span>{isAr ? "افتح عقاراتي" : "Open my listings"}</span>
                <ArrowIcon className="h-4 w-4" flip={isAr} />
              </button>
            </div>
          </section>
        )}

        {/* ==================== 2. HOME DASHBOARD ==================== */}
        {view === "home" && (
          <section className="gw-animate-in relative min-h-[620px] px-5 pt-2 pb-7 sm:px-9">
            {/* Full-bleed aerial neighborhood backdrop */}
            <div className="pointer-events-none absolute inset-x-0 -top-20 bottom-0 overflow-hidden">
              <img
                src={GW_ASSETS.neighborhood}
                alt="12 Alder Lane neighborhood"
                className={`h-full w-full object-cover object-center ${
                  isAr ? "scale-x-[-1]" : ""
                }`}
              />
              <div
                className={`absolute inset-0 ${
                  isAr ? "gw-hero-fade-rtl" : "gw-hero-fade-ltr"
                }`}
              />
              <div className="gw-hero-fade-bottom absolute inset-0" />
            </div>

            <div className="relative z-10 grid gap-6 lg:grid-cols-12 lg:items-stretch">
              {/* Left & Center Hero Metric + Interactive Pins */}
              <div className="flex min-h-[540px] flex-col justify-between lg:col-span-8">
                <div className="max-w-sm pt-2">
                  <p className="text-sm font-medium text-[#475569]">
                    {isAr ? "صباح الخير، مايا" : "Good morning, Maya"}
                  </p>
                  <p className="mt-1 text-[52px] font-semibold leading-none tracking-[-0.035em] text-[#111315] sm:text-[64px]">
                    $16.4M
                  </p>
                  <p className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span>{isAr ? "قيمة العقارات المعروضة" : "in homes for sale"}</span>
                    <span className="font-semibold text-[#0F766E]">
                      ↗ {isAr ? "8% هذا الشهر" : "8% this month"}
                    </span>
                  </p>
                </div>

                {/* Floating Price Callout Pins on the neighborhood */}
                <div className="relative my-8 h-52 w-full sm:h-64">
                  <button
                    type="button"
                    onClick={() => setView("valuations")}
                    className="gw-pin-light gw-float-delayed absolute top-2 end-6 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#111315] transition hover:scale-105 sm:end-16"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" />
                    <span>$1.32M {isAr ? "مُباع" : "sold"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("valuations")}
                    className="gw-pin gw-float absolute top-16 start-8 flex items-center gap-3 rounded-2xl px-4 py-2.5 text-start text-white transition hover:scale-[1.03] sm:start-[30%]"
                  >
                    <div>
                      <p className="text-[11px] text-white/70">12 Alder Lane</p>
                      <p className="text-lg font-semibold leading-tight tracking-tight">
                        {formatUSD(currentPrice)}
                      </p>
                    </div>
                    <div className="flex -space-x-2 rtl:space-x-reverse">
                      <img
                        src={GW_ASSETS.elena}
                        alt="Elena"
                        className="h-7 w-7 rounded-full object-cover ring-2 ring-[#111315]"
                      />
                      <img
                        src={GW_ASSETS.arjun}
                        alt="Arjun"
                        className="h-7 w-7 rounded-full object-cover ring-2 ring-[#111315]"
                      />
                      <img
                        src={GW_ASSETS.judith}
                        alt="Judith"
                        className="h-7 w-7 rounded-full object-cover ring-2 ring-[#111315]"
                      />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("listings")}
                    className="gw-pin-light gw-float-delayed absolute bottom-2 end-10 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#111315] transition hover:scale-105 sm:end-20"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
                    <span>$1.15M {isAr ? "عرض" : "offer"}</span>
                  </button>
                </div>

                {/* Bottom Row: KPIs + AI Prompt Pill */}
                <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex items-end gap-7 sm:gap-9">
                    <div>
                      <p className="text-2xl font-semibold tracking-tight text-[#111315] sm:text-3xl">
                        14
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {isAr ? "للبيع" : "For sale"}
                      </p>
                    </div>
                    <div>
                      <p className="text-2xl font-semibold tracking-tight text-[#111315] sm:text-3xl">
                        5
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {isAr ? "تحت العرض" : "Under offer"}
                      </p>
                    </div>
                    <div>
                      <p className="text-2xl font-semibold tracking-tight text-[#111315] sm:text-3xl">
                        23 <span className="text-lg font-medium">{isAr ? "يومًا" : "days"}</span>
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        {isAr ? "متوسط البيع" : "Time to sell"}
                      </p>
                    </div>
                  </div>

                  <div className="relative w-full sm:max-w-xs">
                    {aiReply && (
                      <div className="gw-card mb-2 rounded-2xl p-3 text-xs leading-relaxed text-[#334155]">
                        <div className="mb-1 flex items-center justify-between text-[#0F766E]">
                          <span className="inline-flex items-center gap-1 font-semibold">
                            <SparkleIcon className="h-3 w-3" />
                            Gablewick AI
                          </span>
                          <button
                            type="button"
                            onClick={() => setAiReply(null)}
                            className="text-[#94a3b8] hover:text-[#111315]"
                          >
                            ×
                          </button>
                        </div>
                        {aiReply}
                      </div>
                    )}
                    <form
                      onSubmit={handleAiSubmit}
                      className="gw-glass flex items-center gap-2 rounded-full py-2 ps-4 pe-2"
                    >
                      <SparkleIcon className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <input
                        type="text"
                        value={aiQuery}
                        onChange={(e) => setAiQuery(e.target.value)}
                        placeholder={
                          isAr
                            ? "اسأل عن أي عقار أو مشتري..."
                            : "Ask about any home, buyer or street"
                        }
                        className="w-full bg-transparent text-xs text-[#111315] placeholder:text-[#64748B] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111315] text-white transition hover:bg-[#0F766E]"
                        aria-label="Ask AI"
                      >
                        <ArrowIcon className="h-3.5 w-3.5" flip={isAr} />
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Right Floating AI Suggests Card */}
              <aside className="lg:col-span-4">
                <div className="gw-glass flex h-full flex-col justify-between rounded-[26px] p-5 sm:p-6">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                      <SparkleIcon className="h-3.5 w-3.5" />
                      <span>{isAr ? "يقترح الذكاء الاصطناعي" : "AI suggests"}</span>
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-[-0.02em] text-[#111315]">
                      {isAr
                        ? "ارفع سعر 12 ألدر لين"
                        : "Raise the price of 12 Alder Lane"}
                    </h2>

                    <div className="mt-4 overflow-hidden rounded-2xl bg-[#f1f5f9]">
                      <img
                        src={GW_ASSETS.neighborhood}
                        alt="12 Alder Lane"
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </div>

                    <p className="mt-3.5 text-xs leading-relaxed text-[#64748B]">
                      {isAr
                        ? "بيعت ثلاثة منازل مشابهة في الجوار بسعر أعلى هذا الشهر."
                        : "Three similar homes nearby sold for more this month."}
                    </p>

                    <button
                      type="button"
                      onClick={() => setView("valuations")}
                      className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#111315] text-xs font-semibold text-white transition hover:bg-[#0F766E]"
                    >
                      <span>{isAr ? "عرض السعر الجديد" : "See the new price"}</span>
                      <ArrowIcon className="h-3.5 w-3.5" flip={isAr} />
                    </button>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-black/5 pt-4">
                    <button
                      type="button"
                      onClick={() => setView("messages")}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl p-2 text-start transition hover:bg-black/[0.03]"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e2e8f0] text-xs font-semibold text-[#334155]">
                          HC
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-[#111315]">
                            {isAr ? "اتصل بهنري تشو" : "Call Henry Cho"}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            {isAr ? "عاين 8 بيرتش كورت أمس" : "He viewed 8 Birch Court yesterday"}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#94a3b8]" flip={isAr} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setView("viewings")}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl p-2 text-start transition hover:bg-black/[0.03]"
                    >
                      <div className="flex items-center gap-2.5">
                        <img
                          src={GW_ASSETS.judith}
                          alt="Judith"
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                        <div>
                          <p className="text-xs font-semibold text-[#111315]">
                            {isAr ? "تأكيد معاينة الأحد" : "Confirm Sunday"}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            {isAr ? "مشتريان لم يردّا بعد" : "Two buyers have not replied"}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#94a3b8]" flip={isAr} />
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          </section>
        )}

        {/* ==================== 3. VALUATIONS VIEW ==================== */}
        {view === "valuations" && (
          <section className="gw-animate-in px-5 pt-2 pb-8 sm:px-9">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-8">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setView("home")}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#111315] shadow-sm ring-1 ring-black/5 transition hover:bg-[#111315] hover:text-white"
                      aria-label="Back"
                    >
                      <ArrowIcon className="h-4 w-4" flip={!isAr} />
                    </button>
                    <h1 className="text-2xl font-semibold tracking-tight text-[#111315] sm:text-3xl">
                      12 Alder Lane
                    </h1>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#64748B]">
                    <span>{isAr ? "4 غرف" : "4 beds"}</span>
                    <span>·</span>
                    <span>{isAr ? "3 حمامات" : "3 baths"}</span>
                    <span>·</span>
                    <span>2,860 sq ft</span>
                  </div>
                </div>

                {/* Isolated Isometric 3D House with Value Callouts */}
                <div className="relative mx-auto my-4 w-full max-w-2xl">
                  <img
                    src={GW_ASSETS.houseIso}
                    alt="12 Alder Lane isometric house"
                    className="gw-iso-mask mx-auto aspect-[16/9] w-full object-contain mix-blend-multiply"
                  />

                  <div className="pointer-events-none hidden sm:block">
                    <div className="absolute top-[14%] start-2 text-start">
                      <p className="text-[11px] font-medium text-[#64748B]">
                        {isAr ? "سقف معدني جديد" : "New metal roof"}
                      </p>
                      <p className="text-base font-semibold text-[#111315]">+$21,000</p>
                    </div>
                    <div className="absolute bottom-[28%] start-0 text-start">
                      <p className="text-[11px] font-medium text-[#64748B]">
                        {isAr ? "واجهة زجاجية" : "Glass front"}
                      </p>
                      <p className="text-base font-semibold text-[#111315]">+$38,000</p>
                    </div>
                    <div className="absolute top-[22%] end-4 text-end">
                      <p className="text-[11px] font-medium text-[#64748B]">
                        {isAr ? "مسبح خاص" : "Pool"}
                      </p>
                      <p className="text-base font-semibold text-[#111315]">+$62K</p>
                    </div>
                  </div>
                </div>

                {/* Interactive Valuation Histogram Slider */}
                <div className="pt-4">
                  <div className="relative pt-10">
                    {/* Floating Probability Badge above active bar */}
                    <div
                      className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-full bg-[#111315] px-3.5 py-1.5 text-[11px] font-semibold whitespace-nowrap text-white shadow-lg transition-all duration-150"
                      style={{
                        left: `${(barIndex / (GW_VALUATION_BARS.length - 1)) * 100}%`,
                      }}
                    >
                      {isAr
                        ? `${selectedBar.prob}% فرصة بيع خلال 30 يومًا`
                        : `${selectedBar.prob}% chance to sell in 30 days`}
                    </div>

                    <div
                      className="flex h-24 items-end gap-[3px] sm:gap-1"
                      role="group"
                      aria-label="Interactive price distribution"
                    >
                      {GW_VALUATION_BARS.map((bar) => {
                        const isSelected = bar.index === barIndex;
                        const isBefore = bar.index < barIndex;
                        return (
                          <button
                            key={bar.index}
                            type="button"
                            onClick={() => {
                              setBarIndex(bar.index);
                              setPriceUpdated(false);
                            }}
                            title={`${formatUSD(bar.price)} (${bar.prob}%)`}
                            className={`flex-1 rounded-t-sm transition-all duration-150 ${
                              isSelected
                                ? "bg-[#111315] ring-2 ring-[#111315]/20"
                                : isBefore
                                  ? "bg-[#14b8a6]/65 hover:bg-[#0f766e]"
                                  : "bg-[#cbd5e1]/80 hover:bg-[#94a3b8]"
                            }`}
                            style={{
                              height: `${isSelected ? 100 : bar.height}%`,
                            }}
                          />
                        );
                      })}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-[#64748B]">
                      <span>$1.1M</span>
                      <span className="font-semibold text-[#111315]">
                        {isAr ? "الحالي" : "Now"} {formatUSD(currentPrice)}
                      </span>
                      <span>$1.4M</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Suggested Price Card */}
              <aside className="lg:col-span-4">
                <div className="gw-card flex h-full flex-col justify-between rounded-[26px] p-6">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E]">
                      <SparkleIcon className="h-3.5 w-3.5" />
                      <span>{isAr ? "السعر المقترح" : "Suggested price"}</span>
                    </p>
                    <p className="mt-2 text-[42px] font-semibold leading-none tracking-[-0.03em] text-[#111315]">
                      {formatUSD(selectedBar.price)}
                    </p>
                    <p
                      className={`mt-2.5 text-xs font-semibold ${
                        priceDelta >= 0 ? "text-[#0F766E]" : "text-amber-700"
                      }`}
                    >
                      {priceDelta >= 0 ? "↗ +" : "↘ -"}
                      {formatUSD(Math.abs(priceDelta))}{" "}
                      {isAr
                        ? priceDelta >= 0
                          ? "أعلى من سعرك الحالي"
                          : "أقل من سعرك الحالي"
                        : priceDelta >= 0
                          ? "above your price"
                          : "below your price"}
                    </p>

                    <div className="mt-7 border-t border-black/5 pt-5">
                      <p className="mb-3 text-xs font-medium text-[#64748B]">
                        {isAr ? "عقارات مشابهة بيعت هذا الشهر" : "Sold nearby this month"}
                      </p>
                      <div className="space-y-3">
                        {GW_COMPARABLES.map((comp) => (
                          <div
                            key={comp.id}
                            className="flex items-center justify-between gap-3 rounded-2xl bg-[#f8faf9] p-2.5"
                          >
                            <div className="flex items-center gap-3">
                              <img
                                src={comp.image}
                                alt={comp.address}
                                className="h-11 w-12 shrink-0 rounded-xl object-cover"
                              />
                              <div>
                                <p className="text-xs font-semibold text-[#111315]">
                                  {comp.address}
                                </p>
                                <p className="text-[11px] text-[#64748B]">
                                  {comp.meta[lang]}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-[#111315]">
                              {comp.price}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSetPrice}
                    className={`mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition-all duration-300 ${
                      priceUpdated
                        ? "bg-[#0F766E]"
                        : "bg-[#111315] hover:bg-[#1e293b]"
                    }`}
                  >
                    {priceUpdated ? (
                      <>
                        <CheckIcon className="h-4 w-4" />
                        <span>{isAr ? "تم تحديث السعر" : "Price updated"}</span>
                      </>
                    ) : (
                      <span>
                        {isAr
                          ? `اعتماد السعر ${formatUSD(selectedBar.price)}`
                          : `Set price to ${formatUSD(selectedBar.price)}`}
                      </span>
                    )}
                  </button>
                </div>
              </aside>
            </div>
          </section>
        )}

        {/* ==================== 4. BUYERS VIEW ==================== */}
        {view === "buyers" && (
          <section className="gw-animate-in px-5 pt-2 pb-8 sm:px-9">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#111315] sm:text-4xl">
                  {isAr ? "ثلاثة مشترين يناسبون هذا المنزل" : "Three people want this home"}
                </h1>

                {/* 3 Featured Portrait Match Cards */}
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {featuredBuyers.map((buyer) => {
                    const selected = buyer.id === selectedBuyer.id;
                    return (
                      <button
                        key={buyer.id}
                        type="button"
                        onClick={() => setSelectedBuyerId(buyer.id)}
                        className={`gw-card group overflow-hidden rounded-[22px] text-start transition-all duration-200 ${
                          selected
                            ? "ring-2 ring-[#111315]"
                            : "hover:-translate-y-0.5"
                        }`}
                      >
                        <div className="relative aspect-[3/3.3] w-full overflow-hidden bg-[#e2e8f0]">
                          <img
                            src={buyer.avatar}
                            alt={buyer.name}
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                          <span className="absolute top-3 start-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#111315] shadow-sm backdrop-blur-md">
                            {buyer.match}% {isAr ? "تطابق" : "match"}
                          </span>
                        </div>
                        <div className="p-4">
                          <h2 className="text-base font-semibold text-[#111315]">
                            {buyer.name}
                          </h2>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                            {buyer.summary[lang]}
                          </p>
                          <p className="mt-3 text-xs font-semibold text-[#0F766E]">
                            {buyer.budget[lang]}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Others who may fit */}
                <div className="mt-6">
                  <p className="mb-3 text-xs font-medium text-[#64748B]">
                    {isAr ? "مشترون آخرون محتملون" : "Others who may fit"}
                  </p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {otherBuyers.map((buyer) => (
                      <div
                        key={buyer.id}
                        className="gw-card flex items-center justify-between rounded-2xl px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e2e8f0] text-[11px] font-semibold text-[#334155]">
                            {buyer.initials}
                          </span>
                          <div>
                            <p className="text-xs font-semibold text-[#111315]">
                              {buyer.name}
                            </p>
                            <p className="text-[11px] text-[#64748B]">
                              {buyer.match}% {isAr ? "تطابق" : "match"}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm text-[#94a3b8]">+</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Saturday Viewings Invite Card */}
              <aside className="lg:col-span-4">
                <div className="gw-card flex h-full flex-col justify-between rounded-[26px] p-5 sm:p-6">
                  <div>
                    <div className="overflow-hidden rounded-2xl bg-[#f1f5f9]">
                      <img
                        src={GW_ASSETS.neighborhood}
                        alt="12 Alder Lane"
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                    <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[#111315]">
                      <span>12 Alder Lane</span>
                      <span>{formatUSD(currentPrice)}</span>
                    </div>

                    <p className="mt-5 text-xs font-medium text-[#64748B]">
                      {isAr ? "معاينات السبت" : "Saturday viewings"}
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {featuredBuyers.map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBuyerId(b.id)}
                          className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-semibold transition ${
                            selectedBuyer.id === b.id
                              ? "border-[#111315] bg-[#111315] text-white"
                              : "border-black/10 bg-[#f8faf9] text-[#111315]"
                          }`}
                        >
                          <img
                            src={b.avatar}
                            alt={b.name}
                            className="h-5 w-5 rounded-full object-cover"
                          />
                          <span>{b.viewingTime}</span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-5 rounded-2xl bg-[#f8faf9] p-4">
                      <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0F766E]">
                        <SparkleIcon className="h-3 w-3" />
                        <span>
                          {isAr
                            ? `رسالة مكتوبة لـ ${selectedBuyer.name.split(" ")[0]}`
                            : `Written for ${selectedBuyer.name.split(" ")[0]}`}
                        </span>
                      </p>

                      {editingInvite ? (
                        <textarea
                          rows={4}
                          value={inviteText}
                          onChange={(e) => setInviteText(e.target.value)}
                          className="mt-2 w-full rounded-xl border border-black/10 bg-white p-2.5 text-xs leading-relaxed text-[#111315] focus:outline-none"
                        />
                      ) : (
                        <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                          {inviteText}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => setEditingInvite((v) => !v)}
                        className="mt-2 text-[11px] font-semibold text-[#0F766E] hover:underline"
                      >
                        {editingInvite
                          ? isAr
                            ? "حفظ الرسالة"
                            : "Save message"
                          : isAr
                            ? "تعديل الرسالة"
                            : "Edit message"}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleInviteAll}
                    className={`mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition-all duration-300 ${
                      invitedAll
                        ? "bg-[#0F766E]"
                        : "bg-[#111315] hover:bg-[#1e293b]"
                    }`}
                  >
                    {invitedAll ? (
                      <>
                        <CheckIcon className="h-4 w-4" />
                        <span>{isAr ? "تمت دعوة الثلاثة" : "All three invited"}</span>
                      </>
                    ) : (
                      <>
                        <span>{isAr ? "دعوة الثلاثة معًا" : "Invite all three"}</span>
                        <ArrowIcon className="h-3.5 w-3.5" flip={isAr} />
                      </>
                    )}
                  </button>
                </div>
              </aside>
            </div>
          </section>
        )}

        {/* ==================== 5. VIEWINGS VIEW ==================== */}
        {view === "viewings" && (
          <section className="gw-animate-in relative flex min-h-[600px] flex-col justify-between px-5 pt-6 pb-8 sm:px-9">
            {/* Soft right-side house hero */}
            <div className="pointer-events-none absolute inset-x-0 -top-20 bottom-0 overflow-hidden">
              <img
                src={GW_ASSETS.neighborhood}
                alt="12 Alder Lane"
                className={`h-full w-full object-cover object-right opacity-85 ${
                  isAr ? "scale-x-[-1]" : ""
                }`}
              />
              <div
                className={`absolute inset-0 ${
                  isAr ? "gw-hero-fade-rtl" : "gw-hero-fade-ltr"
                }`}
              />
              <div className="gw-hero-fade-bottom absolute inset-0" />
            </div>

            <div className="relative z-10 flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-lg">
                <h1 className="text-[42px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#111315] sm:text-[58px]">
                  {isAr ? (
                    <>
                      السبت
                      <br />
                      جاهز الآن.
                    </>
                  ) : (
                    <>
                      Saturday
                      <br />
                      is ready.
                    </>
                  )}
                </h1>
                <p className="mt-4 text-sm text-[#475569]">
                  {isAr
                    ? `منزل 12 ألدر لين متاح بسعر ${formatUSD(currentPrice)} وتمت دعوة المشترين الثلاثة.`
                    : `12 Alder Lane is live at ${formatUSD(currentPrice)} and all three buyers are invited.`}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="gw-glass rounded-2xl px-4 py-3 text-center">
                  <p className="text-[11px] text-[#64748B]">
                    {isAr ? "البيع المتوقع" : "Likely sold by"}
                  </p>
                  <p className="mt-0.5 text-xl font-semibold text-[#111315]">
                    12 June
                  </p>
                </div>
                <div className="gw-glass rounded-2xl px-4 py-3 text-center">
                  <p className="text-[11px] text-[#64748B]">
                    {isAr ? "عمولتك المتوقعة" : "Your commission"}
                  </p>
                  <p className="mt-0.5 text-xl font-semibold text-[#111315]">
                    {formatUSD(commission)}
                  </p>
                </div>
              </div>
            </div>

            {/* Viewing Timeline Cards */}
            <div className="relative z-10 mt-10 grid gap-4 sm:grid-cols-3">
              {featuredBuyers.map((buyer) => (
                <div key={buyer.id} className="gw-glass rounded-[22px] p-5">
                  <p className="text-lg font-semibold tracking-tight text-[#111315]">
                    {buyer.viewingTime}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={buyer.avatar}
                        alt={buyer.name}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                      <span className="text-sm font-semibold text-[#111315]">
                        {buyer.name}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        buyer.status === "coming" || invitedAll
                          ? "bg-[#0F766E]/12 text-[#0F766E]"
                          : "bg-black/5 text-[#475569]"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {buyer.status === "coming" || invitedAll
                        ? isAr
                          ? "مؤكد"
                          : "Coming"
                        : isAr
                          ? "مدعو"
                          : "Invited"}
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                    {buyer.viewingNote[lang]}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom Action Bar */}
            <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4">
              <p className="text-xs font-medium text-[#475569]">
                {isAr
                  ? "لا تنسَ إحضار مفتاح الباب الأمامي وثلاث نسخ من المخطط."
                  : "Bring the front door key and three floor plans."}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setView("home")}
                  className="gw-glass h-10 rounded-full px-4 text-xs font-semibold text-[#111315] hover:bg-white"
                >
                  {isAr ? "عرض الاتجاهات" : "Get directions"}
                </button>
                <button
                  type="button"
                  onClick={() => setCalendarAdded(true)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-xs font-semibold text-white transition ${
                    calendarAdded ? "bg-[#0F766E]" : "bg-[#111315] hover:bg-[#1e293b]"
                  }`}
                >
                  {calendarAdded ? (
                    <>
                      <CheckIcon className="h-3.5 w-3.5" />
                      <span>{isAr ? "تمت الإضافة" : "Added"}</span>
                    </>
                  ) : (
                    <span>{isAr ? "إضافة إلى التقويم" : "Add to calendar"}</span>
                  )}
                </button>
              </div>
            </div>
          </section>
        )}

        {/* ==================== 6. LISTINGS VIEW ==================== */}
        {view === "listings" && (
          <section className="gw-animate-in px-5 pt-2 pb-10 sm:px-9">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-[#111315]">
                  {isAr ? "العقارات النشطة" : "Your listings"}
                </h1>
                <p className="mt-1 text-sm text-[#64748B]">
                  {isAr
                    ? "إجمالي المحفظة $16.4M عبر 14 عقارًا."
                    : "$16.4M active portfolio across 14 properties."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView("valuations")}
                className="rounded-full bg-[#111315] px-5 py-2.5 text-xs font-semibold text-white"
              >
                {isAr ? "فتح تقييم 12 ألدر لين" : "Open 12 Alder Lane Valuation"}
              </button>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {GW_LISTINGS.map((item) => {
                const livePrice = item.id === "12-alder" ? currentPrice : item.price;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView("valuations")}
                    className="gw-card group overflow-hidden rounded-[22px] text-start transition hover:-translate-y-0.5"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f1f5f9]">
                      <img
                        src={item.image}
                        alt={item.address}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span
                        className={`absolute top-3 start-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${
                          item.status === "sold"
                            ? "bg-[#111315]/85 text-white"
                            : item.status === "under_offer"
                              ? "bg-amber-100/95 text-amber-800"
                              : "bg-white/90 text-[#0F766E]"
                        }`}
                      >
                        {item.status === "sold"
                          ? isAr
                            ? "مُباع"
                            : "Sold"
                          : item.status === "under_offer"
                            ? isAr
                              ? "تحت العرض"
                              : "Under offer"
                            : isAr
                              ? "متاح"
                              : "Active"}
                      </span>
                    </div>
                    <div className="p-4">
                      <p className="text-lg font-semibold text-[#111315]">
                        {formatUSD(livePrice)}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-[#334155]">
                        {item.address}
                      </p>
                      <p className="mt-2 text-[11px] text-[#64748B]">
                        {item.beds} {isAr ? "غرف" : "bd"} · {item.baths}{" "}
                        {isAr ? "حمام" : "ba"} · {item.sqft} sq ft
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ==================== 7. MESSAGES VIEW ==================== */}
        {view === "messages" && (
          <section className="gw-animate-in px-5 pt-2 pb-10 sm:px-9">
            <h1 className="text-3xl font-semibold tracking-tight text-[#111315]">
              {isAr ? "الرسائل" : "Messages"}
            </h1>
            <div className="mt-6 grid gap-5 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-5">
                {GW_MESSAGES.map((msg) => {
                  const active = msg.id === activeMessage.id;
                  return (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => setSelectedMessageId(msg.id)}
                      className={`gw-card flex w-full items-start gap-3 rounded-2xl p-4 text-start transition ${
                        active ? "ring-2 ring-[#111315]" : "hover:bg-white"
                      }`}
                    >
                      {msg.avatar ? (
                        <img
                          src={msg.avatar}
                          alt={msg.sender}
                          className="h-10 w-10 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e2e8f0] text-xs font-semibold text-[#334155]">
                          {msg.initials}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#111315]">
                            {msg.sender}
                          </span>
                          <span className="text-[11px] text-[#94a3b8]">
                            {msg.time}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-[#0F766E]">
                          {msg.property}
                        </p>
                        <p className="mt-1 truncate text-xs text-[#64748B]">
                          {msg.preview[lang]}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="gw-card flex flex-col justify-between rounded-[26px] p-6 lg:col-span-7">
                <div>
                  <div className="flex items-center justify-between border-b border-black/5 pb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-[#111315]">
                        {activeMessage.sender}
                      </h2>
                      <p className="text-xs text-[#0F766E]">
                        {activeMessage.property}
                      </p>
                    </div>
                    <span className="text-xs text-[#94a3b8]">
                      {activeMessage.time}
                    </span>
                  </div>
                  <p className="mt-6 max-w-xl rounded-2xl bg-[#f8faf9] p-5 text-sm leading-relaxed text-[#334155]">
                    {activeMessage.body[lang]}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4">
                  <button
                    type="button"
                    onClick={() => setView("viewings")}
                    className="rounded-full bg-[#111315] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0F766E]"
                  >
                    {isAr ? "تأكيد موعد المعاينة" : "Confirm viewing slot"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("buyers")}
                    className="text-xs font-semibold text-[#0F766E] hover:underline"
                  >
                    {isAr ? "عرض ملف المشتري" : "View buyer match"}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Subtle footer note outside the frame */}
      <footer className="mx-auto mt-4 flex max-w-[1280px] flex-wrap items-center justify-between gap-2 px-2 text-xs text-[#64748B]">
        <span>
          {isAr
            ? "Gablewick — لوحة تحكم عقارية ذكية · تصميم مصعب الابراهيمي"
            : "Gablewick — AI Real Estate Dashboard · Designed by Musab Al-Ibrahimi"}
        </span>
        <Link
          href="/ar"
          className="font-medium text-[#0F766E] underline-offset-4 hover:underline"
        >
          {isAr ? "العودة إلى منصة مدار" : "Back to Midar Journal"}
        </Link>
      </footer>
    </div>
  );
}
