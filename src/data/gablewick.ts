export type GwLang = "en" | "ar";
export type GwView =
  | "landing"
  | "home"
  | "listings"
  | "buyers"
  | "viewings"
  | "valuations"
  | "messages";

export interface GwBuyer {
  id: string;
  name: string;
  match: number;
  avatar: string;
  initials?: string;
  summary: Record<GwLang, string>;
  budget: Record<GwLang, string>;
  viewingTime: string;
  viewingNote: Record<GwLang, string>;
  status: "coming" | "invited";
  featured?: boolean;
}

export interface GwComparable {
  id: string;
  address: string;
  meta: Record<GwLang, string>;
  price: string;
  image: string;
}

export interface GwListing {
  id: string;
  address: string;
  price: number;
  status: "active" | "under_offer" | "sold";
  beds: number;
  baths: number;
  sqft: string;
  daysOnMarket: number;
  image: string;
  featured?: boolean;
}

export interface GwMessage {
  id: string;
  sender: string;
  avatar?: string;
  initials: string;
  time: string;
  preview: Record<GwLang, string>;
  body: Record<GwLang, string>;
  property: string;
  unread?: boolean;
}

export const GW_ASSETS = {
  neighborhood: "/images/gablewick-neighborhood.jpg",
  houseIso: "/images/gablewick-house-iso.jpg",
  elena: "/images/gablewick-buyer-elena.jpg",
  arjun: "/images/gablewick-buyer-arjun.jpg",
  judith: "/images/gablewick-buyer-judith.jpg",
  maya: "/images/gablewick-agent-maya.jpg",
};

export const GW_BUYERS: GwBuyer[] = [
  {
    id: "elena",
    name: "Elena Marsh",
    match: 96,
    avatar: GW_ASSETS.elena,
    summary: {
      en: "Wants a pool and a garden for two children.",
      ar: "تبحث عن مسبح وحديقة واسعة لطفليها.",
    },
    budget: { en: "Up to $1.35M", ar: "حتى $1.35M" },
    viewingTime: "10:00",
    viewingNote: {
      en: "Show the pool and garden first, her children are coming too.",
      ar: "ابدأ بعرض المسبح والحديقة أولًا لأن طفليها قادمان معها.",
    },
    status: "coming",
    featured: true,
  },
  {
    id: "arjun",
    name: "Arjun Mehta",
    match: 93,
    avatar: GW_ASSETS.arjun,
    summary: {
      en: "Works at home, asked for lots of daylight.",
      ar: "يعمل من المنزل ويهتم بوفرة الإضاءة الطبيعية.",
    },
    budget: { en: "Up to $1.30M", ar: "حتى $1.30M" },
    viewingTime: "10:40",
    viewingNote: {
      en: "Start upstairs, the study has the best morning light.",
      ar: "ابدأ بالطابق العلوي؛ غرفة المكتب تملك أفضل إضاءة صباحية.",
    },
    status: "coming",
    featured: true,
  },
  {
    id: "judith",
    name: "Judith Crane",
    match: 91,
    avatar: GW_ASSETS.judith,
    summary: {
      en: "Moving closer to her daughter on Birch Court.",
      ar: "تنتقل للسكن بالقرب من ابنتها في بيرتش كورت.",
    },
    budget: { en: "Paying in cash", ar: "الدفع نقدًا" },
    viewingTime: "11:20",
    viewingNote: {
      en: "Mention the short walk to her daughter on Birch Court.",
      ar: "أشر إلى قرب المسافة سيرًا على الأقدام من منزل ابنتها.",
    },
    status: "invited",
    featured: true,
  },
  {
    id: "callum",
    name: "Callum Reid",
    match: 84,
    avatar: "",
    initials: "CR",
    summary: { en: "Comparing two renovated homes.", ar: "يقارن بين منزلين مجددين." },
    budget: { en: "Up to $1.22M", ar: "حتى $1.22M" },
    viewingTime: "12:15",
    viewingNote: { en: "Likes quiet streets.", ar: "يفضل الشوارع الهادئة." },
    status: "invited",
  },
  {
    id: "nadia",
    name: "Nadia Bright",
    match: 81,
    avatar: "",
    initials: "NB",
    summary: { en: "First-time cash investor.", ar: "مستثمرة نقدية." },
    budget: { en: "Up to $1.25M", ar: "حتى $1.25M" },
    viewingTime: "13:00",
    viewingNote: { en: "Ask about rental yield.", ar: "اهتم بعائد الإيجار." },
    status: "invited",
  },
  {
    id: "henry",
    name: "Henry Cho",
    match: 79,
    avatar: "",
    initials: "HC",
    summary: { en: "Viewed 8 Birch Court yesterday.", ar: "عاين 8 بيرتش كورت أمس." },
    budget: { en: "Up to $1.28M", ar: "حتى $1.28M" },
    viewingTime: "14:00",
    viewingNote: { en: "Follow up on backyard size.", ar: "تابع ملاحظته حول الحديقة." },
    status: "invited",
  },
];

export const GW_COMPARABLES: GwComparable[] = [
  {
    id: "c1",
    address: "22 Alder Lane",
    meta: { en: "4 beds, 9 days", ar: "4 غرف، 9 أيام" },
    price: "$1.26M",
    image: GW_ASSETS.neighborhood,
  },
  {
    id: "c2",
    address: "7 Fern Road",
    meta: { en: "4 beds, 16 days", ar: "4 غرف، 16 يومًا" },
    price: "$1.23M",
    image: GW_ASSETS.houseIso,
  },
  {
    id: "c3",
    address: "16 Linden Row",
    meta: { en: "3 beds, 21 days", ar: "3 غرف، 21 يومًا" },
    price: "$1.21M",
    image: GW_ASSETS.neighborhood,
  },
];

export const GW_LISTINGS: GwListing[] = [
  {
    id: "12-alder",
    address: "12 Alder Lane",
    price: 1185000,
    status: "active",
    beds: 4,
    baths: 3,
    sqft: "2,860",
    daysOnMarket: 11,
    image: GW_ASSETS.neighborhood,
    featured: true,
  },
  {
    id: "22-alder",
    address: "22 Alder Lane",
    price: 1260000,
    status: "sold",
    beds: 4,
    baths: 3,
    sqft: "2,940",
    daysOnMarket: 9,
    image: GW_ASSETS.houseIso,
  },
  {
    id: "8-birch",
    address: "8 Birch Court",
    price: 1150000,
    status: "under_offer",
    beds: 3,
    baths: 2.5,
    sqft: "2,420",
    daysOnMarket: 18,
    image: GW_ASSETS.neighborhood,
  },
  {
    id: "7-fern",
    address: "7 Fern Road",
    price: 1230000,
    status: "active",
    beds: 4,
    baths: 3,
    sqft: "2,710",
    daysOnMarket: 14,
    image: GW_ASSETS.houseIso,
  },
];

export const GW_MESSAGES: GwMessage[] = [
  {
    id: "m1",
    sender: "Elena Marsh",
    avatar: GW_ASSETS.elena,
    initials: "EM",
    time: "10:12 AM",
    preview: {
      en: "Saturday at 10:00 works great for us!",
      ar: "السبت الساعة 10:00 مناسب جدًا لنا!",
    },
    body: {
      en: "Hi Maya, Saturday at 10:00 works great for us! Our two kids are excited to see the pool and garden. Could you also share the recent roof inspection?",
      ar: "مرحبًا مايا، السبت الساعة 10:00 مناسب تمامًا لنا! الأطفال متحمسون لرؤية المسبح والحديقة. هل يمكنكِ مشاركة تقرير فحص السقف؟",
    },
    property: "12 Alder Lane",
    unread: true,
  },
  {
    id: "m2",
    sender: "Henry Cho",
    initials: "HC",
    time: "Yesterday",
    preview: {
      en: "Thanks for showing 8 Birch Court yesterday.",
      ar: "شكرًا لعرض 8 بيرتش كورت بالأمس.",
    },
    body: {
      en: "Thanks for showing 8 Birch Court yesterday. If the backyard on 12 Alder Lane is larger, I would love to compare both before making an offer.",
      ar: "شكرًا لعرض 8 بيرتش كورت بالأمس. إذا كانت حديقة 12 ألدر لين أكبر، سأحب المقارنة بينهما قبل تقديم العرض.",
    },
    property: "8 Birch Court",
    unread: true,
  },
  {
    id: "m3",
    sender: "Judith Crane",
    avatar: GW_ASSETS.judith,
    initials: "JC",
    time: "2 days ago",
    preview: {
      en: "Confirming we are ready with cash proof.",
      ar: "أؤكد جاهزيتنا بإثبات الدفع النقدي.",
    },
    body: {
      en: "Hi Maya, confirming we are ready with our cash proof of funds ahead of Saturday's viewing. Looking forward to walking through!",
      ar: "مرحبًا مايا، أؤكد جاهزيتنا بإثبات القدرة النقدية قبل معاينة السبت. أتطلع لرؤية المنزل!",
    },
    property: "12 Alder Lane",
  },
];

// 38 histogram bars from $1.10M to $1.40M
export const GW_VALUATION_BARS = Array.from({ length: 38 }, (_, i) => {
  const ratio = i / 37;
  const price = Math.round((1100000 + ratio * 300000) / 5000) * 5000;
  // Bell-skewed height peaking around index 16-20 ($1.23M - $1.26M)
  const dist = Math.abs(i - 17.5);
  const height = Math.max(18, Math.round(98 * Math.exp(-(dist * dist) / 140)));
  // Probability to sell in 30 days drops gently as price increases
  const prob = Math.max(24, Math.min(94, Math.round(94 - ratio * 58)));
  return { index: i, price, height, prob };
});

export function formatUSD(amount: number): string {
  return "$" + amount.toLocaleString("en-US");
}
