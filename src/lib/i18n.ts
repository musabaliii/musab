export type Lang = "ar" | "en";

export const locales: Lang[] = ["ar", "en"];

export function isValidLang(value: string): value is Lang {
  return value === "ar" || value === "en";
}

export function getDir(lang: Lang): "rtl" | "ltr" {
  return lang === "ar" ? "rtl" : "ltr";
}

export const categories = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "technology", ar: "تقنية", en: "Technology" },
  { id: "design", ar: "تصميم", en: "Design" },
  { id: "culture", ar: "ثقافة", en: "Culture" },
  { id: "productivity", ar: "إنتاجية", en: "Productivity" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];
export type ArticleCategory = Exclude<CategoryId, "all">;

export interface Dictionary {
  brand: {
    name: string;
    otherName: string;
    tagline: string;
    description: string;
  };
  nav: {
    home: string;
    articles: string;
    about: string;
    search: string;
    saved: string;
    switchLang: string;
    switchLangTitle: string;
    lightMode: string;
    darkMode: string;
    openMenu: string;
    closeMenu: string;
  };
  home: {
    editionLabel: string;
    heroHeadline: string;
    heroSubtitle: string;
    featuredBadge: string;
    readArticle: string;
    browseArchive: string;
    exploreTopics: string;
    latestHeading: string;
    latestSubheading: string;
    noArticles: string;
    allArticlesCta: string;
    minRead: string;
    views: string;
    editorPicks: string;
    manifestoQuote: string;
    manifestoAuthor: string;
  };
  archive: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    sortLabel: string;
    sortLatest: string;
    sortPopular: string;
    sortShortest: string;
    savedOnly: string;
    gridView: string;
    listView: string;
    resultsCount: (count: number) => string;
    emptyTitle: string;
    emptySubtitle: string;
    resetFilters: string;
  };
  article: {
    backToArticles: string;
    tableOfContents: string;
    publishedOn: string;
    readingTime: string;
    save: string;
    saved: string;
    share: string;
    linkCopied: string;
    keyTakeaway: string;
    tags: string;
    writtenBy: string;
    previousArticle: string;
    nextArticle: string;
    relatedHeading: string;
    relatedSubheading: string;
  };
  about: {
    eyebrow: string;
    title: string;
    lead: string;
    missionTitle: string;
    missionBody1: string;
    missionBody2: string;
    stats: Array<{ value: string; label: string }>;
    valuesTitle: string;
    values: Array<{ title: string; description: string }>;
    teamTitle: string;
    teamSubtitle: string;
    contactTitle: string;
    contactSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendButton: string;
    contactSuccess: string;
    contactError: string;
  };
  newsletter: {
    eyebrow: string;
    title: string;
    subtitle: string;
    placeholder: string;
    button: string;
    note: string;
    success: string;
    error: string;
  };
  searchModal: {
    placeholder: string;
    hint: string;
    noResults: string;
    quickTopics: string;
    articlesLabel: string;
    escClose: string;
  };
  footer: {
    aboutText: string;
    exploreTitle: string;
    topicsTitle: string;
    connectTitle: string;
    copyright: string;
    builtWith: string;
  };
}

const ar: Dictionary = {
  brand: {
    name: "مدار",
    otherName: "Midar",
    tagline: "منصة مقالات في التقنية والتصميم والثقافة",
    description:
      "مقالات تحريرية متأنية بالعربية والإنجليزية حول التقنية الهادئة، التصميم المعاصر، الثقافة الرقمية، وصناعة العمل العميق.",
  },
  nav: {
    home: "الرئيسية",
    articles: "المقالات",
    about: "عن مدار",
    search: "بحث",
    saved: "المحفوظات",
    switchLang: "EN",
    switchLangTitle: "التبديل إلى الإنجليزية",
    lightMode: "الوضع الفاتح",
    darkMode: "الوضع الداكن",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
  },
  home: {
    editionLabel: "العدد ٠٤ · شتاء ٢٠٢٦",
    heroHeadline: "أفكارٌ تُقرأ على مهل",
    heroSubtitle:
      "منصة تحريرية ثنائية اللغة تستكشف تقاطع التقنية والتصميم والثقافة المعاصرة بروح هادئة وعمقٍ بعيد عن ضجيج الأخبار اليومية.",
    featuredBadge: "مقال العدد",
    readArticle: "اقرأ المقال",
    browseArchive: "تصفّح الأرشيف",
    exploreTopics: "التصنيفات",
    latestHeading: "أحدث المقالات",
    latestSubheading: "قراءات مختارة كتبها مصممون ومهندسون وباحثون بعناية.",
    noArticles: "لا توجد مقالات في هذا التصنيف حاليًا.",
    allArticlesCta: "عرض جميع المقالات",
    minRead: "دقائق قراءة",
    views: "قراءة",
    editorPicks: "اختيارات التحرير",
    manifestoQuote:
      "أفضل ما نصنعه في العصر الرقمي ليس ما يسرق انتباهنا أطول وقت، بل ما يعيدنا إلى أفكارنا بوضوحٍ أعمق.",
    manifestoAuthor: "هيئة تحرير مدار",
  },
  archive: {
    eyebrow: "الأرشيف التحريري",
    title: "كل المقالات",
    subtitle:
      "ابحث في مقالاتنا بالعربية أو الإنجليزية، صفّها حسب التصنيف، أو عُد إلى قائمتك المحفوظة للقراءة لاحقًا.",
    searchPlaceholder: "ابحث عن عنوان أو فكرة أو كاتب...",
    sortLabel: "الترتيب",
    sortLatest: "الأحدث",
    sortPopular: "الأكثر قراءة",
    sortShortest: "الأسرع قراءة",
    savedOnly: "المحفوظات فقط",
    gridView: "عرض شبكي",
    listView: "عرض قائمة",
    resultsCount: (count: number) =>
      count === 0
        ? "لا توجد نتائج"
        : count === 1
          ? "مقال واحد"
          : count === 2
            ? "مقالان"
            : `${count} مقالات`,
    emptyTitle: "لم نجد مقالات مطابقة",
    emptySubtitle: "جرّب تعديل كلمات البحث أو إزالة الفلاتر الحالية.",
    resetFilters: "إعادة ضبط الفلاتر",
  },
  article: {
    backToArticles: "العودة إلى المقالات",
    tableOfContents: "محتويات المقال",
    publishedOn: "نُشر في",
    readingTime: "مدة القراءة",
    save: "حفظ للقراءة",
    saved: "محفوظ",
    share: "مشاركة الرابط",
    linkCopied: "تم نسخ الرابط",
    keyTakeaway: "خلاصة الفكرة",
    tags: "الوسوم",
    writtenBy: "بقلم",
    previousArticle: "المقال السابق",
    nextArticle: "المقال التالي",
    relatedHeading: "قراءات ذات صلة",
    relatedSubheading: "مقالات قد تثير اهتمامك في السياق نفسه.",
  },
  about: {
    eyebrow: "عن المنصة",
    title: "مساحة هادئة للكتابة العربية والإنجليزية المعاصرة",
    lead: "تأسست مدار لتكون بديلًا متأنيًا عن المحتوى السريع: مقالات مصممة بعناية تضع جودة القراءة واحترام وقت القارئ في المقام الأول.",
    missionTitle: "رسالتنا التحريرية",
    missionBody1:
      "نؤمن بأن الفكرة الجيدة تستحق إخراجًا بصريًا يليق بها، وأن القراءة باللغة العربية يمكن أن تتمتع بالانسيابية والجماليات نفسها التي نألفها في أفضل المجلات العالمية.",
    missionBody2:
      "لذلك ننشر كل مقال بنسختين متكافئتين بالعربية والإنجليزية، لا بوصفهما ترجمة حرفية، بل صياغة طبيعية تحترم إيقاع كل لغة وذائقة قرّائها.",
    stats: [
      { value: "٢", label: "لغتان متكافئتان" },
      { value: "+١٢٠٠٠", label: "قارئ شهريًا" },
      { value: "٦", label: "مقالات معمّقة بالعدد" },
      { value: "٠", label: "إعلانات مزعجة" },
    ],
    valuesTitle: "مبادئنا",
    values: [
      {
        title: "الهدوء قبل السرعة",
        description:
          "ننشر أقل لكن بعمق أكبر. نفضّل المقال الذي يبقى أثره شهرًا على الخبر الذي يُنسى بعد ساعة.",
      },
      {
        title: "الوضوح في التصميم",
        description:
          "الخطوط المريحة، التباعد المدروس، والوضعان الفاتح والداكن كلها قرارات تخدم تجربة القراءة الطويلة.",
      },
      {
        title: "توازن اللغتين",
        description:
          "دعم أصيل لاتجاه الكتابة من اليمين إلى اليسار والعكس، مع صياغة تحريرية طبيعية لكل لغة.",
      },
    ],
    teamTitle: "الكتّاب وهيئة التحرير",
    teamSubtitle: "أصوات تجمع بين الممارسة العملية والكتابة التأملية.",
    contactTitle: "تواصل معنا",
    contactSubtitle:
      "هل لديك فكرة مقال، ملاحظة تحريرية، أو رغبة في المساهمة؟ يسعدنا سماع صوتك.",
    nameLabel: "الاسم الكامل",
    namePlaceholder: "مثال: ليلى المنصور",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "you@example.com",
    messageLabel: "رسالتك",
    messagePlaceholder: "اكتب فكرتك أو سؤالك باختصار...",
    sendButton: "إرسال الرسالة",
    contactSuccess: "شكرًا لتواصلك! استلمنا رسالتك وسنعود إليك قريبًا.",
    contactError: "يرجى تعبئة جميع الحقول والتأكد من صحة البريد الإلكتروني.",
  },
  newsletter: {
    eyebrow: "النشرة البريدية",
    title: "رسالة واحدة كل أسبوعين",
    subtitle:
      "أبرز مقالاتنا المختارة وملاحظات حول التصميم والتقنية الهادئة، مباشرةً إلى بريدك دون أي ضجيج.",
    placeholder: "أدخل بريدك الإلكتروني",
    button: "اشترك الآن",
    note: "يمكنك إلغاء الاشتراك في أي وقت. لا نشارك بريدك مع أي طرف.",
    success: "أهلًا بك في مدار! تم تسجيل بريدك في النشرة البريدية بنجاح.",
    error: "يرجى إدخال عنوان بريد إلكتروني صحيح.",
  },
  searchModal: {
    placeholder: "ابحث في مقالات مدار...",
    hint: "ابدأ الكتابة للبحث في العناوين والوسوم وأسماء الكتّاب",
    noResults: "لا توجد مقالات تطابق بحثك.",
    quickTopics: "تصنيفات سريعة",
    articlesLabel: "النتائج",
    escClose: "ESC للإغلاق",
  },
  footer: {
    aboutText:
      "مدار منصة مقالات ثنائية اللغة تُعنى بالتقنية الهادئة، التصميم، الثقافة الرقمية، وصناعة العمل العميق.",
    exploreTitle: "استكشف",
    topicsTitle: "التصنيفات",
    connectTitle: "القراءة",
    copyright: "© ٢٠٢٦ مدار (Midar). جميع الحقوق محفوظة.",
    builtWith: "صُممت بـ Next.js بعناية لقراءة هادئة.",
  },
};

const en: Dictionary = {
  brand: {
    name: "Midar",
    otherName: "مدار",
    tagline: "An editorial journal on technology, design & culture",
    description:
      "Thoughtful bilingual essays in Arabic and English exploring calm technology, contemporary design, digital culture, and deep work.",
  },
  nav: {
    home: "Home",
    articles: "Articles",
    about: "About",
    search: "Search",
    saved: "Saved",
    switchLang: "عربي",
    switchLangTitle: "Switch to Arabic",
    lightMode: "Light mode",
    darkMode: "Dark mode",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  home: {
    editionLabel: "Issue 04 · Winter 2026",
    heroHeadline: "Ideas worth reading slowly",
    heroSubtitle:
      "A bilingual editorial platform exploring the intersection of technology, design, and modern culture—free from the noise of the daily feed.",
    featuredBadge: "Cover Story",
    readArticle: "Read Essay",
    browseArchive: "Browse Archive",
    exploreTopics: "Topics",
    latestHeading: "Latest Essays",
    latestSubheading: "Curated long-form pieces written by designers, engineers, and researchers.",
    noArticles: "No essays found in this topic yet.",
    allArticlesCta: "View all articles",
    minRead: "min read",
    views: "reads",
    editorPicks: "Editor's Selection",
    manifestoQuote:
      "The finest things we build in the digital age are not the ones that capture our attention longest, but the ones that return us to our thoughts with clarity.",
    manifestoAuthor: "Midar Editorial Board",
  },
  archive: {
    eyebrow: "Editorial Archive",
    title: "All Articles",
    subtitle:
      "Search essays in English or Arabic, filter by discipline, or revisit your saved reading list anytime.",
    searchPlaceholder: "Search titles, ideas, tags, or authors...",
    sortLabel: "Sort",
    sortLatest: "Latest",
    sortPopular: "Most read",
    sortShortest: "Quickest read",
    savedOnly: "Saved only",
    gridView: "Grid view",
    listView: "List view",
    resultsCount: (count: number) =>
      count === 0 ? "No results" : count === 1 ? "1 essay" : `${count} essays`,
    emptyTitle: "No matching articles",
    emptySubtitle: "Try adjusting your search keywords or clearing active filters.",
    resetFilters: "Reset filters",
  },
  article: {
    backToArticles: "Back to articles",
    tableOfContents: "On this page",
    publishedOn: "Published",
    readingTime: "Reading time",
    save: "Save essay",
    saved: "Saved",
    share: "Share link",
    linkCopied: "Link copied",
    keyTakeaway: "Key Takeaway",
    tags: "Topics",
    writtenBy: "Written by",
    previousArticle: "Previous essay",
    nextArticle: "Next essay",
    relatedHeading: "Related Reading",
    relatedSubheading: "More essays exploring similar threads.",
  },
  about: {
    eyebrow: "About Midar",
    title: "A quiet space for contemporary Arabic & English writing",
    lead: "Midar was created as a deliberate counterweight to fast content: thoughtfully typeset essays that put reading comfort and respect for attention first.",
    missionTitle: "Editorial Mission",
    missionBody1:
      "We believe strong ideas deserve considered presentation—and that reading in Arabic should feel just as fluid, poised, and typographically refined as the world's finest print journals.",
    missionBody2:
      "Every essay is published in equal Arabic and English editions: not as literal word-for-word translation, but crafted naturally to honor the rhythm and nuance of each language.",
    stats: [
      { value: "2", label: "Equal languages" },
      { value: "12k+", label: "Monthly readers" },
      { value: "6", label: "In-depth essays per issue" },
      { value: "0", label: "Intrusive ads" },
    ],
    valuesTitle: "Principles",
    values: [
      {
        title: "Calm over speed",
        description:
          "We publish less, with greater care. We favor an essay remembered next month over a headline forgotten by noon.",
      },
      {
        title: "Clarity in design",
        description:
          "Measured line lengths, refined typography, and balanced light and dark themes exist to serve sustained reading.",
      },
      {
        title: "True bilingual craft",
        description:
          "Native RTL and LTR layouts paired with natural editorial prose in both Arabic and English.",
      },
    ],
    teamTitle: "Writers & Editors",
    teamSubtitle: "Practitioners who blend hands-on craft with reflective writing.",
    contactTitle: "Get in Touch",
    contactSubtitle:
      "Have a pitch, editorial note, or collaboration in mind? We would love to hear from you.",
    nameLabel: "Full name",
    namePlaceholder: "e.g. Layla Al-Mansour",
    emailLabel: "Email address",
    emailPlaceholder: "you@example.com",
    messageLabel: "Message",
    messagePlaceholder: "Share your essay pitch or question briefly...",
    sendButton: "Send message",
    contactSuccess: "Thank you for reaching out. We received your message and will reply soon.",
    contactError: "Please fill out every field and provide a valid email address.",
  },
  newsletter: {
    eyebrow: "The Dispatch",
    title: "One thoughtful letter, every two weeks",
    subtitle:
      "Our favorite new essays and field notes on design and calm technology, delivered quietly to your inbox.",
    placeholder: "Enter your email address",
    button: "Subscribe",
    note: "Unsubscribe anytime. We never share your email.",
    success: "Welcome to Midar! You are now subscribed to the dispatch.",
    error: "Please enter a valid email address.",
  },
  searchModal: {
    placeholder: "Search Midar essays...",
    hint: "Start typing to filter by title, tag, category, or author",
    noResults: "No essays match your search.",
    quickTopics: "Quick topics",
    articlesLabel: "Results",
    escClose: "ESC to close",
  },
  footer: {
    aboutText:
      "Midar is a bilingual journal dedicated to calm technology, contemporary design, digital culture, and deep work.",
    exploreTitle: "Explore",
    topicsTitle: "Topics",
    connectTitle: "Reading",
    copyright: "© 2026 Midar (مدار). All rights reserved.",
    builtWith: "Crafted with Next.js for calm reading.",
  },
};

export function getDictionary(lang: Lang): Dictionary {
  return lang === "ar" ? ar : en;
}

export function getCategoryLabel(categoryId: string, lang: Lang): string {
  const found = categories.find((c) => c.id === categoryId);
  return found ? found[lang] : categoryId;
}

export function formatDate(isoDate: string, lang: Lang): string {
  const date = new Date(isoDate + "T00:00:00Z");
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-nu-latn" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}
