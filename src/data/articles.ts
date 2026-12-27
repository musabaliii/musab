import type { ArticleCategory, Lang } from "@/lib/i18n";

export interface Author {
  id: string;
  username?: string;
  avatarUrl?: string;
  initials: string;
  accent: string;
  name: Record<Lang, string>;
  role: Record<Lang, string>;
  bio: Record<Lang, string>;
}

export type ArticleBlock =
  | { type: "heading"; id: string; text: Record<Lang, string> }
  | { type: "paragraph"; text: Record<Lang, string> }
  | { type: "quote"; text: Record<Lang, string>; cite?: Record<Lang, string> }
  | { type: "callout"; title: Record<Lang, string>; text: Record<Lang, string> }
  | { type: "list"; items: Record<Lang, string[]> };

export interface Article {
  slug: string;
  category: ArticleCategory;
  featured?: boolean;
  publishedAt: string;
  readingTime: number;
  views: number;
  coverImage: string;
  authorId: string;
  tags: Record<Lang, string[]>;
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  excerpt: Record<Lang, string>;
  coverAlt: Record<Lang, string>;
  blocks: ArticleBlock[];
}

export const authors: Author[] = [
  {
    id: "layla",
    initials: "LM",
    accent: "bg-amber-700 text-amber-50",
    name: { ar: "ليلى المنصور", en: "Layla Al-Mansour" },
    role: { ar: "رئيسة التحرير وباحثة في تصميم المنتجات", en: "Editor-in-Chief & Product Researcher" },
    bio: {
      ar: "تكتب عن التقنية الهادئة، فلسفة الواجهات الرقمية، وكيفية بناء منتجات تحترم انتباه الإنسان.",
      en: "Writes about calm technology, interface philosophy, and building software that respects human attention.",
    },
  },
  {
    id: "tariq",
    initials: "TK",
    accent: "bg-teal-800 text-teal-50",
    name: { ar: "طارق الخالدي", en: "Tariq Al-Khalidi" },
    role: { ar: "مصمم خطوط وهويات بصرية", en: "Type Designer & Creative Director" },
    bio: {
      ar: "متخصص في المواءمة بين الحرف العربي واللاتيني وبناء الأنظمة الطباعية للمنصات الرقمية الحديثة.",
      en: "Specializes in harmonizing Arabic and Latin letterforms and typographic systems for modern digital media.",
    },
  },
  {
    id: "sara",
    initials: "SH",
    accent: "bg-stone-800 text-stone-50",
    name: { ar: "سارة حداد", en: "Sara Haddad" },
    role: { ar: "كاتبة في الثقافة الرقمية والعمل العميق", en: "Essayist on Digital Culture & Deep Work" },
    bio: {
      ar: "تستكشف علاقتنا الحديثة بالتركيز، القراءة البطيئة، وطقوس الإبداع بعيدًا عن الإشعارات المستمرة.",
      en: "Explores our evolving relationship with focus, slow reading, and creative rituals beyond constant notifications.",
    },
  },
  {
    id: "omar",
    initials: "ON",
    accent: "bg-orange-800 text-orange-50",
    name: { ar: "عمر النعيمي", en: "Omar Al-Nuaimi" },
    role: { ar: "مهندس برمجيات وناقد تقني", en: "Software Engineer & Technology Critic" },
    bio: {
      ar: "يهتم بتقاطع الذكاء الاصطناعي مع الحرفة البشرية وتطوير أدوات رقمية طويلة العمر وبسيطة.",
      en: "Focuses on the intersection of AI and human craft, advocating for durable, humane digital tools.",
    },
  },
];

export function getAuthor(id: string): Author {
  return authors.find((a) => a.id === id) ?? authors[0];
}

export const articles: Article[] = [
  {
    slug: "quiet-software-calm-interfaces",
    category: "technology",
    featured: true,
    publishedAt: "2026-12-12",
    readingTime: 7,
    views: 4820,
    coverImage: "/images/quiet-software.jpg",
    authorId: "layla",
    tags: {
      ar: ["تقنية هادئة", "واجهات المستخدم", "الانتباه"],
      en: ["Calm Tech", "Interfaces", "Attention"],
    },
    title: {
      ar: "البرمجيات الهادئة: كيف نصمم واجهات تحترم صمت الإنسان؟",
      en: "Quiet Software: Designing Interfaces That Respect Silence",
    },
    subtitle: {
      ar: "لماذا بدأ المصممون يتراجعون عن إشعارات اللفت المستمر نحو أدوات تنسحب بلطف حين ينتهي دورها.",
      en: "Why thoughtful teams are stepping back from relentless engagement loops toward tools that recede when their work is done.",
    },
    excerpt: {
      ar: "لم تعد الجودة التقنية تُقاس بعدد الدقائق التي نقضيها أمام الشاشة، بل بمدى السرعة والسكينة التي نعود بها إلى حياتنا بعد إنجاز المهمة.",
      en: "Quality software is no longer measured by minutes spent staring at a screen, but by how calmly and swiftly you return to your real life.",
    },
    coverAlt: {
      ar: "طبقات زجاجية شفافة متداخلة بألوان دافئة تعبر عن البرمجيات الهادئة",
      en: "Translucent frosted glass layers representing calm, quiet software design",
    },
    blocks: [
      {
        type: "paragraph",
        text: {
          ar: "على مدى عقد كامل، بُنيت معظم التطبيقات التي نستخدمها يوميًا وفق منطق بسيط لكنه مرهق: كلما بقي المستخدم مدة أطول داخل الشاشة، عُدّ المنتج أكثر نجاحًا. لكن النتيجة لم تكن ارتباطًا أعمق، بل إرهاقًا ذهنيًا صامتًا يتراكم مع كل إشعار أحمر وكل شريط لا ينتهي.",
          en: "For more than a decade, mainstream apps were architected around a simple yet exhausting metric: the longer someone lingered inside the interface, the more successful the product was declared. The outcome wasn't deeper connection—it was quiet cognitive fatigue compounded by every badge and infinite feed.",
        },
      },
      {
        type: "heading",
        id: "beyond-attention",
        text: {
          ar: "ما وراء اقتصاد الانتباه",
          en: "Moving Beyond the Attention Economy",
        },
      },
      {
        type: "paragraph",
        text: {
          ar: "ظهر مفهوم التقنية الهادئة أصلًا في منتصف التسعينيات، لكنه اليوم يستعيد ضرورته أكثر من أي وقت مضى. الأداة الجيدة تشبه مصباح القراءة في غرفة هادئة: تضيء المساحة عند الحاجة، ثم تختفي من وعيك تمامًا وأنت غارق في كتابك.",
          en: "The idea of calm technology surfaced in the mid-1990s, yet it feels more urgent today than ever before. A well-made tool behaves like a reading lamp in a quiet room: it illuminates the page when you need it, then disappears from conscious thought once you are absorbed in your book.",
        },
      },
      {
        type: "quote",
        text: {
          ar: "أرقى ما يمكن أن تقدّمه الواجهة الرقمية هو أن تعرف متى تتكلم، ومتى تلتزم الصمت.",
          en: "The highest courtesy an interface can offer is knowing when to speak—and when to remain silent.",
        },
        cite: {
          ar: "ملاحظات في فلسفة التصميم",
          en: "Notes on Design Philosophy",
        },
      },
      {
        type: "heading",
        id: "principles",
        text: {
          ar: "ثلاث ركائز لتصميم منتج هادئ",
          en: "Three Pillars of Calm Product Design",
        },
      },
      {
        type: "list",
        items: {
          ar: [
            "التدرج البصري بدل الصراخ: استخدم التباين والمساحات البيضاء لتوجيه العين، لا الألوان الفاقعة والنوافذ المنبثقة.",
            "احترام السياق الزمني: ليس كل تنبيه عاجلًا. اجعل الإشعارات مجمعة وقابلة للتأجيل افتراضيًا.",
            "نهايات واضحة: صمّم تجارب تمنح القارئ شعورًا بالاكتفاء والإنجاز، بدل التمرير اللانهائي الذي يسرق الإحساس بالوقت.",
          ],
          en: [
            "Visual hierarchy over urgency: guide the eye with spacing and proportion instead of loud banners and pop-ups.",
            "Respecting timing: not every update is an emergency. Default to batched summaries rather than instant interruptions.",
            "Finite endings: build reading and working flows that offer a natural sense of completion rather than endless scrolling.",
          ],
        },
      },
      {
        type: "callout",
        title: { ar: "اختبار الخمس ثوانٍ", en: "The Five-Second Test" },
        text: {
          ar: "عند مراجعة أي شاشة جديدة، اسأل نفسك: لو أُخفيت هذه الشاشة غدًا، هل سيشعر المستخدم براحة أكبر أم بحاجة حقيقية؟ كل عنصر لا يخدم القارئ بوضوح يستحق أن يُحذف.",
          en: "Whenever reviewing a new screen, ask: if this element vanished tomorrow, would the reader feel calmer or genuinely stuck? Anything that does not clearly serve the task deserves removal.",
        },
      },
      {
        type: "heading",
        id: "new-luxury",
        text: {
          ar: "الهدوء بوصفه رفاهية جديدة",
          en: "Calm as the New Craft Benchmark",
        },
      },
      {
        type: "paragraph",
        text: {
          ar: "حين تزدحم الشاشات بالذكاء والضوضاء والتنبيهات، تصبح السكينة الرقمية ميزة تنافسية نادرة. القرّاء والمستخدمون باتوا يكافئون المنصات التي تحترم أوقاتهم وتقدّم لهم وضوحًا بصريًا يريح العين والذهن معًا.",
          en: "As digital spaces grow louder and more saturated, serenity becomes a rare differentiator. Readers increasingly gravitate toward platforms that honor their focus and pair clarity of thought with restraint in form.",
        },
      },
    ],
  },
  {
    slug: "arabic-latin-typography-harmony",
    category: "design",
    publishedAt: "2026-12-08",
    readingTime: 6,
    views: 3640,
    coverImage: "/images/arabic-typography.jpg",
    authorId: "tariq",
    tags: {
      ar: ["طباعة", "خط عربي", "تصميم ثنائي اللغة"],
      en: ["Typography", "Arabic Type", "Bilingual UI"],
    },
    title: {
      ar: "تناغم الحرفين: هندسة التصميم الطباعي بين العربية واللاتينية",
      en: "Two Scripts in Harmony: Designing Bilingual Arabic & Latin Typography",
    },
    subtitle: {
      ar: "كيف نحقق توازنًا بصريًا حقيقيًا بين خط متصل انسيابي وخط منفصل قائم دون أن يطغى أحدهما على الآخر.",
      en: "Achieving authentic visual parity between a cursive, flowing script and an upright, modular one without forcing either out of character.",
    },
    excerpt: {
      ar: "التصميم ثنائي اللغة ليس مجرد نسخ الصفحة وعكس اتجاهها؛ بل حوار دقيق بين إيقاع الحرف العربي ونِسَب الحرف اللاتيني.",
      en: "Bilingual design is far more than flipping a layout mirror; it is a careful dialogue between Arabic stroke rhythm and Latin proportions.",
    },
    coverAlt: {
      ar: "تكوين تجريدي يجمع بين انسيابية الحبر العربي والشبكة الهندسية",
      en: "Abstract editorial artwork balancing sculptural Arabic ink ribbons with geometric grid forms",
    },
    blocks: [
      {
        type: "paragraph",
        text: {
          ar: "يواجه مصممو المنصات ثنائية اللغة تحديًا فريدًا قلّما تلتفت إليه القوالب الجاهزة: فالخط العربي متصل وعضوي يتنفس عموديًا من خلال الحركات والأسنان، بينما يقوم الحرف اللاتيني على إيقاع أفقي منفصل وارتفاع منتظم للحروف الصغيرة.",
          en: "Designers building bilingual publications confront a subtle craft challenge rarely solved by templates: Arabic flows cursively with rich vertical gestures, while Latin rests on a modular rhythm of separated glyphs and a uniform x-height.",
        },
      },
      {
        type: "heading",
        id: "optical-size",
        text: {
          ar: "الحجم البصري أهم من الرقم",
          en: "Optical Balance Beats Identical Pixel Sizes",
        },
      },
      {
        type: "paragraph",
        text: {
          ar: "الاعتماد على حجم الخط الرقمي نفسه (مثلاً 16px لكلا اللغتين) غالبًا ما يجعل العربية تبدو أصغر وأكثر ازدحامًا بصريًا مقارنة بالإنجليزية. المواءمة الصحيحة تعتمد على مقارنة الارتفاع البصري لوسط الحروف وضبط تباعد الأسطر بما يمنح النص العربي متنفسًا مريحًا.",
          en: "Setting both scripts to the exact same nominal font size often makes Arabic read noticeably smaller and denser than English. True harmony comes from matching visual weight and optical counter-space—and giving Arabic lines slightly more generous leading.",
        },
      },
      {
        type: "quote",
        text: {
          ar: "القراءة المريحة تبدأ قبل أن يدرك القارئ أول كلمة؛ تبدأ من توازن البياض حول السطر.",
          en: "Comfortable reading begins before the first word is parsed; it begins in the calm of the whitespace around the line.",
        },
      },
      {
        type: "heading",
        id: "rtl-layout",
        text: {
          ar: "الاتجاه ليس انعكاسًا آليًا",
          en: "Directionality Is Thoughtful, Not Mechanical",
        },
      },
      {
        type: "list",
        items: {
          ar: [
            "اعتمد الخصائص المنطقية في CSS مثل padding-inline و text-start لتعمل الهوامش بدقة في الاتجاهين.",
            "راجع الأيقونات التي تحمل دلالة زمنية أو اتجاهية مثل الأسهم، وأبقِ الرموز الكونية كالساعات وعلامات البحث ثابتة.",
            "اختر خطًا عربيًا ولاتينيًا صُمما معًا مثل IBM Plex أو أقرن خطين يشتركان في السماكة والروح الهندسية.",
          ],
          en: [
            "Use logical CSS properties such as padding-inline and text-start so spacing flows naturally in either direction.",
            "Mirror directional icons like arrows while keeping universal icons like clocks, search loupes, and play controls unflipped.",
            "Pair type families designed as true siblings, or match independent families that share stroke modulation and open counters.",
          ],
        },
      },
      {
        type: "callout",
        title: { ar: "تفصيل يصنع الفارق", en: "A Detail That Matters" },
        text: {
          ar: "لا تستخدم تباعد الأحرف (letter-spacing) مع النص العربي أبدًا؛ فالحروف العربية متصلة بطبيعتها وتفكيكها يكسر شكل الكلمة ويُضعف سهولة القراءة فورًا.",
          en: "Never apply positive letter-spacing to Arabic prose. Because Arabic letterforms connect continuously, artificial tracking breaks word shapes and harms legibility immediately.",
        },
      },
    ],
  },
  {
    slug: "deep-work-morning-rituals",
    category: "productivity",
    publishedAt: "2026-12-03",
    readingTime: 5,
    views: 4190,
    coverImage: "/images/deep-work-rituals.jpg",
    authorId: "sara",
    tags: {
      ar: ["عمل عميق", "تركيز", "عادات يومية"],
      en: ["Deep Work", "Focus", "Rituals"],
    },
    title: {
      ar: "طقوس الساعة الأولى: كيف تبني يومًا لا تحكمه الإشعارات؟",
      en: "The First-Hour Ritual: Building a Day Not Ruled by Notifications",
    },
    subtitle: {
      ar: "تأمل عملي في أهمية حماية أول ستين دقيقة من الصباح لعملٍ يحتاج إلى حضور ذهني كامل.",
      en: "A practical reflection on safeguarding your opening sixty minutes for work that truly deserves your full attention.",
    },
    excerpt: {
      ar: "الطريقة التي تبدأ بها صباحك ترسم نبرة يومك بالكامل: إما أن تبدأ مستجيبًا لطلبات الآخرين، أو صانعًا لأفكارك.",
      en: "How you spend the first hour quietly sets the register for the rest of the day: reactive to everyone else's agenda, or anchored in your own craft.",
    },
    coverAlt: {
      ar: "طاولة عمل هادئة مع دفتر مفتوح وقلم وفنجان قهوة في ضوء الصباح",
      en: "Minimalist travertine desk with an open linen notebook, fountain pen, and espresso in morning sunlight",
    },
    blocks: [
      {
        type: "paragraph",
        text: {
          ar: "حين نفتح بريدنا الإلكتروني أو تطبيقات المحادثة خلال الدقائق الأولى من الصباح، فإننا نسلّم مفاتيح تركيزنا طواعيةً لأجندات الآخرين. يبدأ اليوم بحالة استجابة متوترة، ثم نستغرب لماذا انتهت الساعات الثماني دون أن نلمس المشروع الأهم.",
          en: "The moment we open email or team chat in the first minutes of the morning, we hand the steering wheel of our attention to someone else's priorities. The day begins in reactive mode—and by evening we wonder why our most meaningful work stayed untouched.",
        },
      },
      {
        type: "heading",
        id: "why-first-hour",
        text: {
          ar: "لماذا تكفي ساعة واحدة فقط؟",
          en: "Why Just One Protected Hour Works",
        },
      },
      {
        type: "paragraph",
        text: {
          ar: "التركيز العميق ليس مسألة قسوة أو انعزال تام لساعات طويلة. في معظم المهن الإبداعية والهندسية، ستون دقيقة متصلة خالية من المقاطعة في الصباح تعادل ثلاث ساعات متقطعة بعد الظهر.",
          en: "Sustained focus does not require monastic isolation all day long. For most creative and technical work, sixty uninterrupted minutes in the morning consistently outperform three fragmented hours in the afternoon.",
        },
      },
      {
        type: "quote",
        text: {
          ar: "لسنا بحاجة إلى وقت أطول في اليوم، بل إلى مساحات أقل تشتّتًا داخل الوقت الذي نملكه أصلًا.",
          en: "Most of us do not need more hours in the day; we need fewer fractures inside the hours we already have.",
        },
      },
      {
        type: "heading",
        id: "simple-ritual",
        text: {
          ar: "إطار بسيط يمكن تطبيقه غدًا",
          en: "A Simple Ritual You Can Start Tomorrow",
        },
      },
      {
        type: "list",
        items: {
          ar: [
            "حضّر مهمتك الوحيدة في المساء السابق واكتبها في سطر واحد على دفتر ورقي.",
            "ابدأ بإشارة حسية ثابتة: كوب قهوة، ترتيب سطح المكتب، أو إضاءة هادئة.",
            "أبقِ الهاتف خارج الغرفة حتى ينتهي المؤقّت، ثم عُد إلى الرسائل بذهن صافٍ.",
          ],
          en: [
            "Choose a single concrete task the night before and write it on paper in one sentence.",
            "Anchor the start with a repeatable cue: pouring coffee, clearing the desk, or opening a single window.",
            "Keep your phone in another room until the timer ends, then open messages from a calmer place.",
          ],
        },
      },
      {
        type: "callout",
        title: { ar: "قاعدة البداية الصغيرة", en: "Start Smaller Than You Think" },
        text: {
          ar: "إذا بدت الساعة كاملة صعبة في البداية، ابدأ بـ ٢٥ دقيقة فقط يوميًا لأسبوعين. الاستمرارية الهادئة تبني عضلة التركيز أسرع بكثير من الخطط المثالية.",
          en: "If a full hour feels unrealistic right now, protect twenty-five minutes a day for two weeks. Quiet consistency strengthens focus far faster than ambitious resets.",
        },
      },
    ],
  },
  {
    slug: "digital-minimalism-courtyard",
    category: "culture",
    publishedAt: "2026-11-26",
    readingTime: 6,
    views: 3180,
    coverImage: "/images/digital-minimalism.jpg",
    authorId: "sara",
    tags: {
      ar: ["ثقافة رقمية", "بساطة", "فراغ"],
      en: ["Digital Culture", "Minimalism", "Space"],
    },
    title: {
      ar: "الفناء الرقمي: ماذا نتعلّم من العمارة الهادئة في عصر الضجيج؟",
      en: "The Digital Courtyard: What Quiet Architecture Teaches Us Online",
    },
    subtitle: {
      ar: "في البيوت القديمة كان الفناء الداخلي يصنع السكينة عبر الفراغ والضوء؛ وهكذا ينبغي أن نبني مساحاتنا الرقمية.",
      en: "Traditional courtyard homes crafted calm through open space and light—an enduring lesson for how we shape our digital lives.",
    },
    excerpt: {
      ar: "الفراغ ليس مساحةً مهدرة في المعمار ولا في الكتابة؛ بل هو الشرط الأساسي كي نشعر بالرحابة ونسمع أفكارنا.",
      en: "Empty space is never wasted in architecture or writing; it is the precondition that lets light—and clear thought—settle in.",
    },
    coverAlt: {
      ar: "فناء معماري هادئ بقوس جصي وأضواء دافئة تطل على سماء مسائية",
      en: "Serene minimalist courtyard with a plaster arched doorway opening onto a dusky teal sky",
    },
    blocks: [
      {
        type: "paragraph",
        text: {
          ar: "حين تدخل بيتًا تقليديًا مبنيًا حول فناء داخلي، أول ما تلاحظه ليس الزخرف، بل الهدوء المفاجئ الذي يفصلك عن صخب الشارع بالخارج. الجدران السميكة والسماء المفتوحة فوقك يخلقان انتقالًا تدريجيًا بين العالم المزدحم والمساحة الخاصة.",
          en: "When you step inside a traditional courtyard home, what strikes you first is not ornament—it is the sudden hush that separates you from the street outside. Thick plaster walls and an open rectangle of sky create a gentle threshold between noise and rest.",
        },
      },
      {
        type: "heading",
        id: "thresholds",
        text: {
          ar: "غياب العتبات في عالم الإنترنت",
          en: "The Vanishing Threshold Online",
        },
      },
      {
        type: "paragraph",
        text: {
          ar: "في حياتنا الرقمية اليوم، انهارت تلك العتبات تمامًا. ننتقل بلمسة إصبع واحدة من خبر عاجل إلى رسالة عمل ثم إلى صورة عائلية، فلا يجد الدماغ لحظة واحدة ليلتقط أنفاسه أو يعيد ضبط سياقه النفسي.",
          en: "Online, those architectural thresholds have largely collapsed. With a single swipe we leap from breaking news to an urgent work thread to a family photograph, leaving the mind no transitional breath between contexts.",
        },
      },
      {
        type: "quote",
        text: {
          ar: "الحياة الجيدة في الزمن الرقمي تشبه التخطيط المعماري: تختار ما تسمح له بالدخول، وتحرس جودة الفراغ بينه.",
          en: "Living well online is a lot like architecture: you curate what enters, and you guard the quality of the air between things.",
        },
      },
      {
        type: "heading",
        id: "building-courtyards",
        text: {
          ar: "كيف نصنع أفنيتنا الرقمية الصغيرة؟",
          en: "Shaping Small Courtyards of Our Own",
        },
      },
      {
        type: "list",
        items: {
          ar: [
            "اختر عددًا قليلًا من المنصات والمجلات التي تثق بذوقها بدل متابعة مئات الحسابات العشوائية.",
            "احرص على وجود مساحات قراءة مريحة خالية من الشارات والعدادات الاجتماعية الصاخبة.",
            "خصص أوقاتًا ثابتة خالية من الشاشات كي تظل الشاشة أداة لا بيئة دائمة للعيش.",
          ],
          en: [
            "Follow a small circle of journals and thinkers you genuinely trust instead of hundreds of algorithmic feeds.",
            "Seek out reading environments free of loud counters and constant social prompts.",
            "Carve out predictable screen-free intervals so devices remain tools rather than habitats.",
          ],
        },
      },
    ],
  },
  {
    slug: "human-craft-and-ai-tools",
    category: "technology",
    publishedAt: "2026-11-19",
    readingTime: 8,
    views: 5310,
    coverImage: "/images/ai-human-craft.jpg",
    authorId: "omar",
    tags: {
      ar: ["ذكاء اصطناعي", "حرفة", "هندسة"],
      en: ["AI", "Craft", "Engineering"],
    },
    title: {
      ar: "الآلة والحِرفة: أين يبقى صوت الإنسان مع صعود الذكاء الاصطناعي؟",
      en: "The Machine and the Craft: Where the Human Voice Remains",
    },
    subtitle: {
      ar: "كلما أصبحت المسودات الأولى أسرع وأرخص، ارتفعت قيمة الذوق، الحكم النقدي، والتجربة المعاشة.",
      en: "As first drafts grow faster and effortless, taste, judgment, and lived experience become more valuable than ever.",
    },
    excerpt: {
      ar: "الأدوات الذكية تعيد تشكيل سرعة الإنتاج، لكنها لا تستطيع أن تعيش دهشة الفكرة الأولى أو تتحمل مسؤولية الاختيار النهائي.",
      en: "Intelligent tools accelerate production, yet they cannot replace lived curiosity or take ownership of editorial taste.",
    },
    coverAlt: {
      ar: "قوسان منحوتان من الطين والبازلت تتشابك بينهما خطوط هندسية نحاسية مضيئة",
      en: "Handcrafted clay and basalt arches linked by fine amber brass geometric wireframe lines",
    },
    blocks: [
      {
        type: "paragraph",
        text: {
          ar: "في كل مرة تظهر أداة تغيّر طريقة عملنا الجذرية، يتكرر القلق نفسه: هل ستحل محل الحِرفة البشرية؟ لكن تاريخ الطباعة والتصوير الفوتوغرافي وبرمجيات التصميم يخبرنا بحكاية أكثر اتزانًا: الأداة تزيل الاحتكاك الآلي، ثم ترفع سقف المعيار الإبداعي.",
          en: "Whenever a transformative tool arrives, the same anxiety echoes: will it erase human craft? Yet the history of printmaking, photography, and digital design tells a calmer story—tools absorb mechanical friction and quietly raise the ceiling of what matters.",
        },
      },
      {
        type: "heading",
        id: "scarcity-of-taste",
        text: {
          ar: "وفرة الإنتاج وندرة الذوق",
          en: "Abundance of Output, Scarcity of Taste",
        },
      },
      {
        type: "paragraph",
        text: {
          ar: "حين يستطيع أي شخص توليد عشر مسودات أو عشرات النماذج الأولية خلال ثوانٍ، لا يعود السؤال: من يستطيع أن ينتج أكثر؟ بل: من يملك البصيرة لاختيار الفكرة الصادقة وتهذيبها وإزالة ما لا لزوم له؟",
          en: "When anyone can produce ten drafts or twenty interface variants in seconds, the defining question shifts from who can generate the most to who possesses the discernment to prune, refine, and stand behind what is true.",
        },
      },
      {
        type: "quote",
        text: {
          ar: "المهارة المستقبلية الأهم ليست سرعة التوليد، بل جودة السؤال وصدق الحذف.",
          en: "The rarest skill ahead is not speed of generation, but the depth of the question and the courage to edit.",
        },
      },
      {
        type: "heading",
        id: "working-well",
        text: {
          ar: "كيف نحفظ لمستنا الإنسانية؟",
          en: "Keeping Our Work Recognizably Human",
        },
      },
      {
        type: "list",
        items: {
          ar: [
            "اكتب الفكرة الأساسية ومسودتك الصوتية بنفسك قبل أن تطلب مساعدة أي أداة في المراجعة أو الهيكلة.",
            "تحقّق من كل حقيقة ومثال واقعي؛ فالثقة هي أغلى رصيد تبنيه أي منصة أو كاتب.",
            "استخدم الذكاء الاصطناعي لإزالة الملل المتكرر، لا لاختصار لحظات التفكير التي تصنع هويتك.",
          ],
          en: [
            "Sketch the core argument and voice yourself before inviting any tool to critique or reorganize.",
            "Verify every claim and example—trust remains the most durable currency a publication can earn.",
            "Delegate repetitive friction, never the reflective pauses where genuine insight takes shape.",
          ],
        },
      },
      {
        type: "callout",
        title: { ar: "الفرق بين الإتقان والتزييف", en: "Polish vs. Presence" },
        text: {
          ar: "القرّاء يميّزون بسرعة بين نص مصقول لكنه خالٍ من الروح، ونصٍ كُتب من تجربة حقيقية وتردد صادق. احتفظ بزاويتك الشخصية دائمًا.",
          en: "Readers swiftly sense the difference between frictionless prose and writing rooted in lived experience. Protect your distinct point of view.",
        },
      },
    ],
  },
  {
    slug: "modern-libraries-slow-reading",
    category: "culture",
    publishedAt: "2026-11-12",
    readingTime: 5,
    views: 2890,
    coverImage: "/images/modern-libraries.jpg",
    authorId: "tariq",
    tags: {
      ar: ["قراءة بطيئة", "مكتبات", "معرفة"],
      en: ["Slow Reading", "Libraries", "Knowledge"],
    },
    title: {
      ar: "المكتبة المعاصرة: لماذا نعود إلى القراءة الطويلة في زمن الملخصات؟",
      en: "The Modern Library: Why We Return to Long-Form Reading",
    },
    subtitle: {
      ar: "الملخصات تعطيك المعلومة السريعة، لكن القراءة المتأنية وحدها تبني فهمًا راسخًا لا يتبخر في اليوم التالي.",
      en: "Summaries hand you quick facts, yet only unhurried reading builds durable understanding that lasts beyond tomorrow.",
    },
    excerpt: {
      ar: "بين رفوف الخشب الدافئ وضوء الظهيرة المائل، نكتشف أن القراءة ليست سباقًا لجمع العناوين بل جلسة حوار طويلة مع عقل آخر.",
      en: "Among warm oak shelves and angled afternoon light, we rediscover that reading is not a race for takeaways—it is an unhurried conversation.",
    },
    coverAlt: {
      ar: "ركن قراءة معماري هادئ برفوف خشبية دافئة ومصباح جداري ناعم",
      en: "Quiet architectural reading corner with warm oak shelves, linen books, and amber wall light",
    },
    blocks: [
      {
        type: "paragraph",
        text: {
          ar: "نعيش في عصر يعدنا باختصار كل كتاب في خمس دقائق وكل مقال طويل في ثلاث نقاط سريعة. هذا مفيد أحيانًا عند البحث عن معلومة عابرة، لكنه حين يصبح عادتنا الوحيدة، يحوّل المعرفة إلى سطح لامع بلا عمق.",
          en: "We live in an era that promises every book in five minutes and every essay in three bullet points. That convenience has its place for quick lookups, yet when it becomes our default habit, knowledge flattens into a shiny surface with little root.",
        },
      },
      {
        type: "heading",
        id: "texture-of-ideas",
        text: {
          ar: "الأفكار تحتاج إلى مساحة كي تنضج",
          en: "Understanding Requires Room to Breathe",
        },
      },
      {
        type: "paragraph",
        text: {
          ar: "عندما تقرأ مقالًا متأنيًا من ألفي كلمة، أنت لا تلتقط خلاصته فقط، بل تعيش مسار التفكير الذي قاد الكاتب إليها: التردد، الأمثلة، الاستدراك، والربط بين حقول تبدو متباعدة.",
          en: "When you stay with a two-thousand-word essay, you absorb more than its conclusion. You inhabit the path of reasoning itself—the nuance, the counter-examples, and the surprising bridges across disciplines.",
        },
      },
      {
        type: "quote",
        text: {
          ar: "ملخص الكتاب يعطيك الخريطة؛ أما القراءة المتأنية فهي الرحلة التي تغيّر نظرتك إلى الطريق.",
          en: "A summary hands you the map; slow reading is the walk that changes how you see the landscape.",
        },
      },
      {
        type: "heading",
        id: "reading-sanctuary",
        text: {
          ar: "تهيئة ركن للقراءة اليومية",
          en: "Curating a Small Sanctuary for Reading",
        },
      },
      {
        type: "list",
        items: {
          ar: [
            "احتفظ بقائمة محفوظات صغيرة ومتجددة لا تتجاوز خمسة مقالات تنتظر قراءتك في نهاية الأسبوع.",
            "دوّن ملاحظة واحدة من سطرين بعد كل مقال يترك أثرًا، فهي التي تحوّل القراءة إلى معرفة شخصية.",
            "جرّب الوضع الداكن أو الفاتح بما يناسب إضاءة المكان وامنح عينيك تجربة تشبه الورق الدافئ.",
          ],
          en: [
            "Keep a lean saved queue of no more than five essays waiting for a calm weekend morning.",
            "Jot down a two-sentence reflection after each piece that resonates—it turns reading into lasting memory.",
            "Switch between warm light and restful dark modes to suit your room and soften screen fatigue.",
          ],
        },
      },
    ],
  },
];

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getFeaturedArticle(): Article {
  return articles.find((a) => a.featured) ?? articles[0];
}

export function getRelatedArticles(article: Article, limit = 3): Article[] {
  const sameCategory = articles.filter(
    (a) => a.slug !== article.slug && a.category === article.category
  );
  const others = articles.filter(
    (a) => a.slug !== article.slug && a.category !== article.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function getAdjacentArticles(slug: string): {
  prev: Article | null;
  next: Article | null;
} {
  const index = articles.findIndex((a) => a.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? articles[index - 1] : null,
    next: index < articles.length - 1 ? articles[index + 1] : null,
  };
}

export function getTableOfContents(article: Article, lang: Lang) {
  return article.blocks
    .filter((b): b is Extract<ArticleBlock, { type: "heading" }> => b.type === "heading")
    .map((b) => ({ id: b.id, text: b.text[lang] }));
}
