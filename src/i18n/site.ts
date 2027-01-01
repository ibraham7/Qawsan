/**
 * What Qawsan offers, in one place: the services, the sectors, buying or renting, how to order and
 * the common questions. The home page, the footer, the project form, the structured data, llms.txt
 * and the assistant's knowledge all have to say the same thing; scripts/test-site.ts checks it.
 *
 * No prices, city or opening hours here until the owner supplies them, and no promised results.
 */
import type { Locale } from "./locales";

/** also the values of the project form's "project type" (src/lib/startProject.ts) */
export const SERVICE_KEYS = ["website", "store", "app", "software", "automation", "aiready", "branding", "uiux"] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

export const DEAL_KEYS = ["buy", "rent"] as const;
export type DealKey = (typeof DEAL_KEYS)[number];

export interface SiteCopy {
  services: {
    label: string;
    title1: string;
    title2: string;
    lead: string;
    order: string;
    list: Record<ServiceKey, { name: string; text: string }>;
  };
  sectors: { label: string; items: string[]; clinics: string };
  deals: {
    nav: string;
    title1: string;
    title2: string;
    lead: string;
    rows: { includes: string; suits: string; end: string };
    list: Record<DealKey, { name: string; includes: string; suits: string; end: string; cta: string }>;
    note: string;
  };
  order: { title: string; steps: string[] };
  faq: { title1: string; title2: string; items: { q: string; a: string }[] };
  /** two sentences that describe Qawsan to search engines and AI assistants */
  summary: string;
}

const ar: SiteCopy = {
  services: {
    label: "خدماتنا",
    title1: "ماذا نبني",
    title2: "لعملك؟",
    lead: "من موقع بسيط إلى نظام كامل، مهما كان قطاعك. اختر ما يشبه حاجتك، ونكمل التفاصيل معًا.",
    order: "اطلب هذه الخدمة",
    list: {
      website: { name: "المواقع الإلكترونية", text: "موقع يعرّف بعملك ويعمل على كل الأجهزة، بالعربية وبلغات أخرى إن أردت." },
      store: { name: "المتاجر الإلكترونية", text: "متجر تعرض فيه منتجاتك، وتستقبل طلبات عملائك وتتابعها." },
      app: { name: "تطبيقات الجوال", text: "تطبيق لعملك أو لفكرتك. نبدأ بنسخة أولى مركّزة ثم نوسّعها." },
      software: { name: "الأنظمة المخصصة", text: "نظام مصمّم حول طريقة عملك، بصلاحيات لكل موظف وتقارير واضحة." },
      automation: { name: "الأتمتة والذكاء الاصطناعي", text: "نربط أدواتك ونؤتمت المهام المتكررة، ونضيف مساعدًا ذكيًا حيث يفيد عملك." },
      aiready: { name: "الجاهزية للذكاء الاصطناعي", text: "نرتّب معلومات موقعك لتقرأها أدوات الذكاء الاصطناعي ومحركات البحث بوضوح. لا نعدك بأنها سترشّحك." },
      branding: { name: "الهوية البصرية", text: "شعار وألوان وخطوط بدليل استخدام واضح، تُطبَّق على موقعك ومنشوراتك." },
      uiux: { name: "تصميم الواجهات UI/UX", text: "شاشات واضحة وسهلة الاستخدام، نصمّمها قبل أن نبدأ البرمجة." },
    },
  },
  sectors: {
    label: "نبني لكل القطاعات، ومنها",
    items: ["المتاجر والتجارة", "المطاعم والمقاهي", "التعليم", "الصحة والعيادات", "العقارات", "الخدمات المهنية", "الجمعيات والمراكز", "المشاريع الناشئة"],
    clinics: "للعيادات",
  },
  deals: {
    nav: "شراء أو إيجار",
    title1: "اشترِ مرة واحدة،",
    title2: "أو استأجر شهريًا.",
    lead: "بعض الأعمال، والمواقع أولها، يمكنك شراؤها مرة واحدة أو استئجارها باشتراك شهري. هذا هو الفرق بينهما.",
    rows: { includes: "ماذا يشمل", suits: "لمن يناسب", end: "ماذا يحدث في النهاية" },
    list: {
      buy: {
        name: "شراء مرة واحدة",
        includes: "التصميم والبرمجة والتسليم. تدفع على دفعات مكتوبة في الاتفاق، أولها عند البدء. في المواقع، أول سنة استضافة ودومين ضمن السعر، ومن السنة الثانية تصبح الاستضافة والدومين والصيانة خدمة سنوية اختيارية.",
        suits: "لمن يريد أن يملك العمل، ويفضّل أن يدفع تكلفته مرة واحدة.",
        end: "بعد التسليم واكتمال الدفع يصبح العمل ملكك. يمكننا متابعة الاستضافة والصيانة، أو تتولاها أنت.",
        cta: "أريد الشراء",
      },
      rent: {
        name: "إيجار شهري",
        includes: "رسوم تأسيس تُدفع مرة واحدة، ثم اشتراك شهري يشمل الاستضافة والدومين والصيانة والدعم.",
        suits: "لمن يفضّل توزيع التكلفة على أشهر، وأن نتولى نحن المتابعة التقنية.",
        end: "تختار عقد سنة برسوم تأسيس أقل، أو اشتراكًا بدون التزام برسوم تأسيس أعلى. والإيجار ليس شراءً. نتفق كتابةً قبل البدء على ما يحدث بعد انتهائه، ومنه مصير الموقع والدومين والمحتوى.",
        cta: "أريد الإيجار",
      },
    },
    note: "لا يناسب الإيجار كل المشاريع. إن لم تكن متأكدًا، اكتب لنا ما تحتاجه ونقترح عليك الأنسب.",
  },
  order: {
    title: "كيف تطلب؟",
    steps: [
      "اكتب لنا ما تحتاجه في نموذج المشروع.",
      "نتواصل معك بالطريقة التي تختارها لنفهم التفاصيل.",
      "نرسل لك اقتراحًا يوضح العمل والمدة والتكلفة.",
      "نبدأ بعد اتفاق مكتوب.",
    ],
  },
  faq: {
    title1: "أسئلة",
    title2: "قبل أن نبدأ.",
    items: [
      { q: "هل تعملون مع قطاع محدد؟", a: "لا. نبني البرمجيات لكل القطاعات: المتاجر والمطاعم والتعليم والعقارات والخدمات وغيرها. العيادات قطاع واحد منها، ولها صفحة خاصة في الموقع." },
      { q: "هل أحتاج إلى تصميم أو هوية جاهزة؟", a: "لا. يمكننا أن نبدأ معك من الفكرة ونجهّز الهوية والتصميم، أو أن نبني على ما لديك." },
      { q: "كم يكلّف المشروع وكم يستغرق؟", a: "يختلف ذلك بحسب حجم العمل. نحدد التكلفة والمدة بعد أن نفهم مشروعك، ونكتبهما في الاتفاق قبل أن نبدأ." },
      { q: "ما معنى الجاهزية للذكاء الاصطناعي؟", a: "أن تكون معلومات عملك مرتبة ومكتوبة بطريقة تستطيع أدوات مثل ChatGPT ومحركات البحث قراءتها وفهمها. هذا يسهّل عليها أن تعرف من أنت، لكن لا أحد يستطيع أن يضمن أنها ستذكرك أو ترشّحك." },
      { q: "بأي لغات تعملون؟", a: "نتواصل ونبني بالعربية والإنجليزية والتركية، ويمكن إضافة لغات أخرى إلى مشروعك." },
    ],
  },
  summary:
    "قوسان (Qawsan Studio) تبني البرمجيات لكل القطاعات: مواقع ومتاجر إلكترونية وتطبيقات جوال وأنظمة مخصصة، وأتمتة وذكاء اصطناعي، وهوية بصرية وتصميم واجهات. تبدأ معك من الفكرة وتنتهي بمنتج يعمل.",
};

const en: SiteCopy = {
  services: {
    label: "Services",
    title1: "What can we build",
    title2: "for your business?",
    lead: "From a simple website to a full system, whatever your sector. Pick what is closest to your need and we work out the details together.",
    order: "Request this service",
    list: {
      website: { name: "Websites", text: "A site that presents your business and works on every device, in your language and others if you like." },
      store: { name: "Online stores", text: "A store that shows your products and lets you receive and follow your customers' orders." },
      app: { name: "Mobile apps", text: "An app for your business or your idea. We start with a focused first version, then extend it." },
      software: { name: "Custom systems", text: "A system designed around the way you work, with permissions for each person and clear reports." },
      automation: { name: "Automation and AI", text: "We connect your tools, automate repetitive tasks and add a smart assistant where it helps your work." },
      aiready: { name: "AI readiness", text: "We organise your site's information so AI assistants and search engines can read it clearly. We don't promise they will recommend you." },
      branding: { name: "Brand identity", text: "Logo, colours and fonts with a clear usage guide, applied to your website and posts." },
      uiux: { name: "UI/UX design", text: "Clear, easy-to-use screens, designed before any code is written." },
    },
  },
  sectors: {
    label: "We build for every sector, including",
    items: ["Shops and retail", "Restaurants and cafés", "Education", "Health and clinics", "Real estate", "Professional services", "Associations and centres", "Startups"],
    clinics: "For clinics",
  },
  deals: {
    nav: "Buy or rent",
    title1: "Buy it once,",
    title2: "or rent it monthly.",
    lead: "Some work, websites first of all, can be bought once or rented with a monthly subscription. Here is the difference.",
    rows: { includes: "What it includes", suits: "Who it suits", end: "What happens at the end" },
    list: {
      buy: {
        name: "Buy once",
        includes: "Design, development and delivery. You pay in instalments written into the agreement, the first one at the start. For websites, the first year of hosting and domain is included in the price; from the second year, hosting, domain and maintenance are an optional yearly service.",
        suits: "Anyone who wants to own the work and prefers to pay for it once.",
        end: "After delivery and full payment the work is yours. We can keep looking after hosting and maintenance, or you can do it yourself.",
        cta: "I want to buy",
      },
      rent: {
        name: "Rent monthly",
        includes: "A one-time setup fee, then a monthly subscription that covers hosting, domain, maintenance and support.",
        suits: "Anyone who prefers to spread the cost over months and leave the technical side to us.",
        end: "Choose a one-year contract with a lower setup fee, or no commitment with a higher one. Renting is not buying. Before we start we agree in writing on what happens when it ends, including the site, the domain and the content.",
        cta: "I want to rent",
      },
    },
    note: "Renting does not suit every project. If you are not sure, tell us what you need and we will suggest the better fit.",
  },
  order: {
    title: "How to order",
    steps: [
      "Tell us what you need in the project form.",
      "We contact you the way you choose to understand the details.",
      "We send you a proposal that sets out the work, the timeline and the cost.",
      "We start after a written agreement.",
    ],
  },
  faq: {
    title1: "Questions",
    title2: "before we start.",
    items: [
      { q: "Do you work with one particular sector?", a: "No. We build software for every sector: shops, restaurants, education, real estate, services and more. Clinics are one of them and have their own page on this site." },
      { q: "Do I need a ready design or brand?", a: "No. We can start with you from the idea and prepare the identity and design, or build on what you already have." },
      { q: "How much does a project cost and how long does it take?", a: "It depends on the size of the work. We set the cost and timeline after we understand your project, and write both into the agreement before we start." },
      { q: "What does AI readiness mean?", a: "That your business information is organised and written so tools like ChatGPT and search engines can read and understand it. It makes it easier for them to know who you are, but nobody can guarantee they will mention or recommend you." },
      { q: "Which languages do you work in?", a: "We communicate and build in Arabic, English and Turkish, and other languages can be added to your project." },
    ],
  },
  summary:
    "Qawsan (Qawsan Studio) builds software for every sector: websites, online stores, mobile apps, custom systems, automation and AI, brand identity and UI/UX design. It starts with you from the idea and ends with a working product.",
};

const tr: SiteCopy = {
  services: {
    label: "Hizmetler",
    title1: "İşiniz için",
    title2: "ne geliştirelim?",
    lead: "Sektörünüz ne olursa olsun, basit bir web sitesinden eksiksiz bir sisteme kadar. İhtiyacınıza en yakın olanı seçin, ayrıntıları birlikte netleştirelim.",
    order: "Bu hizmeti isteyin",
    list: {
      website: { name: "Web siteleri", text: "İşinizi tanıtan, her cihazda çalışan bir site; Türkçe ve isterseniz başka dillerde." },
      store: { name: "Online mağazalar", text: "Ürünlerinizi sergilediğiniz, müşterilerinizin siparişlerini alıp takip ettiğiniz bir mağaza." },
      app: { name: "Mobil uygulamalar", text: "İşiniz veya fikriniz için bir uygulama. Odaklı bir ilk sürümle başlar, sonra genişletiriz." },
      software: { name: "Özel sistemler", text: "Çalışma şeklinize göre tasarlanmış, her çalışana ayrı yetki ve net raporlar sunan bir sistem." },
      automation: { name: "Otomasyon ve yapay zekâ", text: "Araçlarınızı birbirine bağlar, tekrar eden işleri otomatikleştirir, işinize yarayan yere akıllı bir asistan ekleriz." },
      aiready: { name: "Yapay zekâya hazırlık", text: "Sitenizdeki bilgileri, yapay zekâ asistanları ve arama motorları net okuyabilsin diye düzenleriz. Sizi önereceklerine söz vermeyiz." },
      branding: { name: "Marka kimliği", text: "Net bir kullanım rehberiyle logo, renk ve yazı tipleri; web sitenize ve paylaşımlarınıza uygulanır." },
      uiux: { name: "UI/UX tasarımı", text: "Kod yazılmadan önce tasarlanan, anlaşılır ve kullanımı kolay ekranlar." },
    },
  },
  sectors: {
    label: "Her sektör için geliştiriyoruz, örneğin",
    items: ["Mağazalar ve ticaret", "Restoran ve kafeler", "Eğitim", "Sağlık ve klinikler", "Gayrimenkul", "Profesyonel hizmetler", "Dernek ve merkezler", "Yeni girişimler"],
    clinics: "Klinikler için",
  },
  deals: {
    nav: "Satın alma veya kiralama",
    title1: "Bir kez satın alın",
    title2: "ya da aylık kiralayın.",
    lead: "Başta web siteleri olmak üzere bazı işleri bir kez satın alabilir veya aylık abonelikle kiralayabilirsiniz. Aradaki fark şöyle.",
    rows: { includes: "Neleri kapsar", suits: "Kime uygun", end: "Sonunda ne olur" },
    list: {
      buy: {
        name: "Tek seferlik satın alma",
        includes: "Tasarım, geliştirme ve teslim. İlki başlangıçta olmak üzere, anlaşmada yazılı taksitlerle ödersiniz. Web sitelerinde ilk yılın barındırma ve alan adı fiyata dahildir; ikinci yıldan itibaren barındırma, alan adı ve bakım isteğe bağlı yıllık bir hizmettir.",
        suits: "İşin sahibi olmak ve bedelini bir kez ödemek isteyenlere.",
        end: "Teslim ve ödemenin tamamlanmasından sonra iş sizin olur. Barındırma ve bakımı biz sürdürebiliriz ya da siz üstlenebilirsiniz.",
        cta: "Satın almak istiyorum",
      },
      rent: {
        name: "Aylık kiralama",
        includes: "Bir kez ödenen kurulum ücreti, ardından barındırma, alan adı, bakım ve desteği kapsayan aylık abonelik.",
        suits: "Maliyeti aylara yaymak ve teknik takibi bize bırakmak isteyenlere.",
        end: "Daha düşük kurulum ücretiyle bir yıllık sözleşmeyi ya da daha yüksek kurulum ücretiyle taahhütsüz aboneliği seçersiniz. Kiralama satın alma değildir. Bittiğinde ne olacağını (site, alan adı ve içerik dahil) başlamadan önce yazılı olarak kararlaştırırız.",
        cta: "Kiralamak istiyorum",
      },
    },
    note: "Kiralama her projeye uygun değildir. Emin değilseniz neye ihtiyacınız olduğunu yazın, size uygun olanı önerelim.",
  },
  order: {
    title: "Nasıl sipariş verilir?",
    steps: [
      "Neye ihtiyacınız olduğunu proje formunda yazın.",
      "Ayrıntıları anlamak için seçtiğiniz yoldan size ulaşırız.",
      "İşi, süreyi ve maliyeti açıklayan bir teklif göndeririz.",
      "Yazılı anlaşmadan sonra başlarız.",
    ],
  },
  faq: {
    title1: "Başlamadan önce",
    title2: "sorular.",
    items: [
      { q: "Belirli bir sektörle mi çalışıyorsunuz?", a: "Hayır. Her sektör için yazılım geliştiriyoruz: mağazalar, restoranlar, eğitim, gayrimenkul, hizmetler ve diğerleri. Klinikler bunlardan biridir ve sitede kendi sayfası vardır." },
      { q: "Hazır bir tasarıma veya markaya ihtiyacım var mı?", a: "Hayır. Sizinle fikir aşamasından başlayıp kimliği ve tasarımı hazırlayabilir ya da elinizdekinin üzerine kurabiliriz." },
      { q: "Bir proje ne kadara mal olur ve ne kadar sürer?", a: "İşin büyüklüğüne göre değişir. Projenizi anladıktan sonra maliyeti ve süreyi belirler, başlamadan önce ikisini de anlaşmaya yazarız." },
      { q: "Yapay zekâya hazırlık ne demek?", a: "İşletme bilgilerinizin, ChatGPT gibi araçların ve arama motorlarının okuyup anlayabileceği şekilde düzenlenmesi demektir. Kim olduğunuzu anlamalarını kolaylaştırır; ancak sizden söz edeceklerini veya sizi önereceklerini kimse garanti edemez." },
      { q: "Hangi dillerde çalışıyorsunuz?", a: "Arapça, İngilizce ve Türkçe iletişim kurar ve geliştiririz; projenize başka diller de eklenebilir." },
    ],
  },
  summary:
    "Qawsan (Qawsan Studio) her sektör için yazılım geliştirir: web siteleri, online mağazalar, mobil uygulamalar, özel sistemler, otomasyon ve yapay zekâ, marka kimliği ve UI/UX tasarımı. Sizinle fikirden başlar, çalışan bir ürünle bitirir.",
};

export const SITE: Record<Locale, SiteCopy> = { ar, en, tr };
