// The content of the one-page "AI readiness" report: can ChatGPT, Google and other assistants read this
// company's website and act on it? Worded for any kind of business, in Arabic or Turkish. Built from the
// audit stored on the company (nothing is fetched here). What the audit read in the markup is stated as
// fact; what it merely did not find is worded as "not found in the pages we read". It never promises
// that an assistant will recommend the company.

import { AI_CHECKS, aiLevel } from "../discovery/aiready.ts";
import type { AiCheck, AiReady } from "../discovery/aiready.ts";

export type ReportLang = "ar" | "tr";

interface Item {
    code: AiCheck;
    title: string;
    why: string;
}

export interface AiReportModel {
    lang: ReportLang;
    dir: "rtl" | "ltr";
    score: number;
    level: "weak" | "medium" | "good";
    verdict: string;
    /** to fix, most important first */
    fixes: Item[];
    passed: string[];
    /** checks that could not be judged */
    unknown: string[];
    pages: number;
    date: string;
    t: Labels;
}

export interface Labels {
    heading: (name: string) => string;
    checkedOn: string;
    outOf: string;
    intro: string;
    fixes: string;
    noFixes: string;
    passed: string;
    unknown: string;
    next: string;
    nextText: string;
    pagesRead: (n: number) => string;
    footer: string;
    studio: string;
}

type Text = Record<AiCheck, { fix: string; why: string; ok: string }>;

const AR: Text = {
    readable: { fix: "نص الصفحة لا يظهر إلا بعد تشغيل جافاسكربت", why: "كثير من برامج الذكاء الاصطناعي تقرأ الصفحة كما يرسلها السيرفر، فترى صفحة شبه فارغة.", ok: "نص الموقع مقروء مباشرة" },
    allowed: { fix: "الموقع يمنع دخول برامج البحث", why: "إعدادات الموقع تطلب من هذه البرامج عدم قراءته، فلا يظهر محتواه في إجاباتها.", ok: "برامج البحث مسموح لها بقراءة الموقع" },
    identity: { fix: "لا يوجد تعريف منظم بالشركة (Schema)", why: "هو وصف مخفي عن الزائر يخبر البرامج باسمكم ونشاطكم ووسائل التواصل دون تخمين.", ok: "يوجد تعريف منظم بالشركة" },
    services: { fix: "لم نجد خدماتكم أو منتجاتكم مكتوبة بوضوح", why: "البرنامج يقارن بين الشركات بحسب ما تقدمه، وما هو داخل صورة قد لا يُقرأ.", ok: "الخدمات أو المنتجات مذكورة" },
    contact: { fix: "لم نجد رقمًا أو بريدًا مكتوبًا", why: "حتى لو وجدكم المساعد، لن يستطيع إعطاء الزبون طريقة للوصول إليكم.", ok: "وسيلة التواصل واضحة" },
    action: { fix: "لم نجد طريقة طلب أو حجز من الموقع", why: "نموذج أو رابط حجز واضح يختصر الطريق بين السؤال والطلب.", ok: "توجد طريقة للطلب أو الحجز" },
    hours: { fix: "لم نجد ساعات العمل", why: "سؤال «مين فاتح الآن؟» لا يمكن الإجابة عنه بدونها.", ok: "ساعات العمل مكتوبة" },
    address: { fix: "لم نجد العنوان", why: "أسئلة «الأقرب إليّ» تعتمد على عنوان مكتوب.", ok: "العنوان مكتوب" },
    prices: { fix: "لم نجد أسعارًا أو نطاقًا للسعر", why: "الزبون يسأل المساعد عن السعر. إن كان نشر الأسعار غير مسموح في مجالكم فتجاهلوا هذه النقطة.", ok: "توجد أسعار أو نطاق سعر" },
    faq: { fix: "لم نجد أسئلة شائعة مع إجاباتها", why: "الأسئلة المكتوبة بصيغة الزبون يسهل على المساعد استخدامها في إجابته.", ok: "توجد أسئلة شائعة" },
};

const TR: Text = {
    readable: { fix: "Sayfa metni yalnızca JavaScript çalışınca görünüyor", why: "Birçok yapay zekâ aracı sayfayı sunucudan geldiği hâliyle okur ve neredeyse boş bir sayfa görür.", ok: "Site metni doğrudan okunabiliyor" },
    allowed: { fix: "Site, arama botlarının girişini engelliyor", why: "Site ayarları bu araçlardan sayfayı okumamalarını istiyor; içeriğiniz yanıtlarda yer almaz.", ok: "Arama botları siteyi okuyabiliyor" },
    identity: { fix: "Şirketi tanıtan yapılandırılmış veri (Schema) yok", why: "Ziyaretçinin görmediği bu tanım; adınızı, faaliyetinizi ve iletişim bilgilerinizi araçlara net olarak bildirir.", ok: "Şirketi tanıtan yapılandırılmış veri var" },
    services: { fix: "Hizmet veya ürünlerinizi açıkça yazılı bulamadık", why: "Araçlar şirketleri sundukları hizmete göre karşılaştırır; görsel içindeki yazı okunmayabilir.", ok: "Hizmetler veya ürünler yazılı" },
    contact: { fix: "Yazılı bir telefon veya e-posta bulamadık", why: "Asistan sizi bulsa bile müşteriye size ulaşacağı bir yol veremez.", ok: "İletişim bilgisi açık" },
    action: { fix: "Siteden talep veya randevu yolu bulamadık", why: "Açık bir form ya da randevu bağlantısı, sorudan talebe giden yolu kısaltır.", ok: "Talep veya randevu yolu var" },
    hours: { fix: "Çalışma saatlerini bulamadık", why: "“Şu an kim açık?” sorusu bu bilgi olmadan yanıtlanamaz.", ok: "Çalışma saatleri yazılı" },
    address: { fix: "Adresi bulamadık", why: "“Bana en yakın” soruları yazılı bir adrese dayanır.", ok: "Adres yazılı" },
    prices: { fix: "Fiyat veya fiyat aralığı bulamadık", why: "Müşteri asistana fiyatı da sorar. Sektörünüzde fiyat yayımlamak yasaksa bu maddeyi dikkate almayın.", ok: "Fiyat veya fiyat aralığı var" },
    faq: { fix: "Sık sorulan sorular bölümü bulamadık", why: "Müşterinin diliyle yazılmış soru ve yanıtları asistanlar kolayca kullanır.", ok: "Sık sorulan sorular var" },
};

const L: Record<ReportLang, Labels & { verdict: Record<"weak" | "medium" | "good", string>; blocked: (names: string) => string }> = {
    ar: {
        heading: (n) => `هل يفهم الذكاء الاصطناعي موقع ${n}؟`,
        checkedOn: "تاريخ الفحص",
        outOf: "من 100",
        intro: "صار كثير من الزبائن يسألون ChatGPT وGoogle قبل أن يختاروا شركة. فحصنا موقعكم كما تقرأه هذه البرامج: هل تصل إليه، وهل تجد فيه ما تحتاجه لتجيب عن سؤال زبون؟",
        verdict: { weak: "الموقع صعب على برامج الذكاء الاصطناعي", medium: "الموقع مفهوم جزئيًا وتنقصه معلومات", good: "الموقع واضح لبرامج الذكاء الاصطناعي" },
        blocked: (n) => `الممنوع حاليًا: ${n}.`,
        fixes: "ما يحتاج إلى تحسين",
        noFixes: "لم نجد نقصًا في الفحص الآلي، وهذا ممتاز.",
        passed: "ما يعمل جيدًا",
        unknown: "لم نستطع الحكم عليه",
        next: "الخطوة التالية",
        nextText: "نقترح البدء بأول نقطتين أعلاه، ثم إعادة الفحص للتأكد من النتيجة. يسعدنا شرح أي نقطة لكم دون أي التزام.",
        pagesRead: (n) => `عدد الصفحات المقروءة: ${n}`,
        footer: "فحص آلي لعدد محدود من صفحات الموقع وقت إعداد التقرير، وقد توجد معلومات في صفحات لم نقرأها. تحسين هذه النقاط يسهّل قراءة الموقع، ولا يضمن أن يرشّحكم أي برنامج.",
        studio: "استوديو قوسان",
    },
    tr: {
        heading: (n) => `Yapay zekâ ${n} sitesini anlayabiliyor mu?`,
        checkedOn: "Kontrol tarihi",
        outOf: "/ 100",
        intro: "Birçok müşteri bir şirket seçmeden önce ChatGPT’ye ve Google’a soruyor. Sitenizi bu araçların okuduğu şekilde inceledik: Siteye ulaşabiliyorlar mı ve bir müşterinin sorusunu yanıtlayacak bilgiyi bulabiliyorlar mı?",
        verdict: { weak: "Site, yapay zekâ araçları için zor okunuyor", medium: "Site kısmen anlaşılıyor, eksik bilgiler var", good: "Site, yapay zekâ araçları için anlaşılır" },
        blocked: (n) => `Şu an engellenenler: ${n}.`,
        fixes: "İyileştirilmesi gerekenler",
        noFixes: "Otomatik kontrolde eksik bulmadık; bu çok iyi.",
        passed: "İyi durumda olanlar",
        unknown: "Değerlendiremediklerimiz",
        next: "Sonraki adım",
        nextText: "Yukarıdaki ilk iki maddeyle başlamanızı, ardından sonucu görmek için kontrolü tekrarlamanızı öneririz. Herhangi bir maddeyi hiçbir yükümlülük olmadan açıklamaktan memnuniyet duyarız.",
        pagesRead: (n) => `Okunan sayfa sayısı: ${n}`,
        footer: "Bu rapor, hazırlandığı anda sitenin sınırlı sayıda sayfasının otomatik kontrolüdür; okumadığımız sayfalarda bilgi bulunabilir. Bu iyileştirmeler sitenin okunmasını kolaylaştırır, herhangi bir aracın sizi önereceğini garanti etmez.",
        studio: "Qawsan Studio",
    },
};

export function buildAiReport(c: { site_ai?: AiReady | null; site_checked_at: string | null }, lang: ReportLang): AiReportModel | null {
    const ai = c.site_ai;
    if (!ai || !c.site_checked_at) return null;
    const text = lang === "tr" ? TR : AR;
    const { verdict, blocked, ...t } = L[lang];
    const level = aiLevel(ai.score);
    return {
        lang,
        dir: lang === "ar" ? "rtl" : "ltr",
        score: ai.score,
        level,
        verdict: verdict[level],
        fixes: AI_CHECKS.filter((k) => ai.checks[k] === "missing").map((code) => ({
            code,
            title: text[code].fix,
            why: code === "allowed" && ai.blocked.length ? `${text[code].why} ${blocked(ai.blocked.join(lang === "ar" ? "، " : ", "))}` : text[code].why,
        })),
        passed: AI_CHECKS.filter((k) => ai.checks[k] === "ok").map((k) => text[k].ok),
        // named by what was looked for; "ok" wording would claim it was found
        unknown: AI_CHECKS.filter((k) => ai.checks[k] === "unknown").map((k) => TOPIC[lang][k]),
        pages: ai.pages,
        date: c.site_checked_at.slice(0, 10),
        t,
    };
}

const TOPIC: Record<ReportLang, Record<AiCheck, string>> = {
    ar: { readable: "قراءة النص", allowed: "السماح لبرامج البحث", identity: "تعريف الشركة", services: "الخدمات", contact: "وسيلة التواصل", action: "طريقة الطلب", hours: "ساعات العمل", address: "العنوان", prices: "الأسعار", faq: "الأسئلة الشائعة" },
    tr: { readable: "Metnin okunması", allowed: "Bot izinleri", identity: "Şirket tanımı", services: "Hizmetler", contact: "İletişim bilgisi", action: "Talep yolu", hours: "Çalışma saatleri", address: "Adres", prices: "Fiyatlar", faq: "Sık sorulan sorular" },
};
