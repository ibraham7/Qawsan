/**
 * Copy of the clinics page (/clinics): what Qawsan builds for clinics, then the Qawsan Clinic demo
 * as an example of its work. Only what the demo really does: no customer quotes, no numbers, no
 * promised results, no price. The clinic management system is NOT offered to clinics inside
 * Türkiye (health ministry registration is unresolved), and the page has to keep saying so.
 */
import type { Locale } from "./locales";

const ar = {
  metaTitle: "مواقع للعيادات | قوسان — Qawsan Studio",
  metaDescription:
    "قوسان تبني للعيادات مواقع واضحة بأكثر من لغة، مع نموذج طلب موعد وهوية بصرية متناسقة. وفي الصفحة نظام Qawsan Clinic كنموذج تجريبي من عملنا.",
  eyebrow: "للعيادات",
  title1: "موقع لعيادتك،",
  title2: "واضح وسهل الوصول.",
  lead: "نبني للعيادات مواقع يجد فيها المريض بسرعة من أنتم، وما خدماتكم، وكيف يطلب موعدًا.",
  contact: "احكِ لنا عن عيادتك",
  seeDemo: "شاهد نموذجًا من عملنا",
  webTitle: "ماذا نبني لعيادتك",
  web: [
    ["موقع العيادة", "صفحات تعرّف بالعيادة وفريقها وخدماتها، وتعمل على الجوال والكمبيوتر."],
    ["طلب موعد", "نموذج يرسل منه المريض طلب موعد، مع زر واتساب وخريطة للوصول."],
    ["أكثر من لغة", "بالتركية والعربية والإنجليزية، وبلغات أخرى إن احتجت."],
    ["هوية بصرية", "شعار وألوان وخطوط متناسقة على الموقع والمنشورات."],
    ["معلومات سهلة القراءة", "نرتّب معلومات العيادة لتقرأها محركات البحث وأدوات الذكاء الاصطناعي بوضوح، دون وعد بترتيب أو ترشيح."],
    ["شراء أو إيجار", "يمكنك شراء الموقع مرة واحدة أو استئجاره شهريًا."],
  ],
  dealsLink: "ما الفرق بين الشراء والإيجار؟",
  systemTitle: "نموذج من عملنا: Qawsan Clinic",
  systemLead: "نظام لإدارة عيادات الأسنان بواجهة عربية وتركية، نعرضه هنا كنسخة تجريبية لترى كيف نصمّم الأنظمة ونبنيها.",
  notice: "لا نقدّم هذا النظام حاليًا للعيادات داخل تركيا. النسخة التجريبية للاطلاع فقط، فلا تُدخل فيها بيانات مرضى حقيقية.",
  tryDemo: "افتح النسخة التجريبية",
  features: [
    ["المواعيد", "تقويم يومي وأسبوعي وشهري."],
    ["ملف المريض ومخطط الأسنان", "لكل مريض ملفه وحالة كل سن."],
    ["المدفوعات", "الفواتير والأقساط والمبالغ المستحقة."],
    ["المخزون والمختبر", "تنبيه عند نقص المواد، ومتابعة حالات المختبر."],
    ["خطط العلاج", "خطط تتحول إلى فواتير."],
    ["الموظفون والصلاحيات", "صلاحيات لكل موظف، وسجل لما يحدث."],
  ],
  shotsNote: "لقطات من النسخة التجريبية، والبيانات فيها وهمية.",
  shots: ["المواعيد", "المدفوعات", "ملف المريض"],
  steps: ["افتح النسخة التجريبية", "اضغط «تجربة النظام»", "اختر «المالك» وتصفّح"],
  endTitle: "نبدأ بما تحتاجه عيادتك",
  endText: "اكتب لنا عن عيادتك وما تريد أن يجده المريض في موقعك، ونعاود التواصل معك باقتراح واضح.",
};

export type ClinicsCopy = typeof ar;

const en: ClinicsCopy = {
  metaTitle: "Websites for clinics | Qawsan Studio",
  metaDescription:
    "Qawsan builds clear websites for clinics in more than one language, with an appointment request form and a consistent identity. The page also shows the Qawsan Clinic system as a demo of our work.",
  eyebrow: "For clinics",
  title1: "A website for your clinic,",
  title2: "clear and easy to reach.",
  lead: "We build clinic websites where patients quickly find who you are, what you offer and how to request an appointment.",
  contact: "Tell us about your clinic",
  seeDemo: "See an example of our work",
  webTitle: "What we build for your clinic",
  web: [
    ["Clinic website", "Pages that present the clinic, its team and its services, on phones and computers."],
    ["Appointment requests", "A form patients use to request an appointment, with a WhatsApp button and a map."],
    ["More than one language", "In Turkish, Arabic and English, and other languages if you need them."],
    ["Brand identity", "Logo, colours and fonts that match across the website and your posts."],
    ["Information that is easy to read", "We organise the clinic's information so search engines and AI assistants can read it clearly, with no promise of ranking or recommendation."],
    ["Buy or rent", "You can buy the website once or rent it monthly."],
  ],
  dealsLink: "What is the difference between buying and renting?",
  systemTitle: "An example of our work: Qawsan Clinic",
  systemLead: "A dental clinic management system with an Arabic and Turkish interface, shown here as a demo so you can see how we design and build systems.",
  notice: "We do not currently offer this system to clinics inside Türkiye. The demo is for viewing only, so do not enter real patient data in it.",
  tryDemo: "Open the demo",
  features: [
    ["Appointments", "Daily, weekly and monthly calendar."],
    ["Patient file and dental chart", "A file for each patient and the state of every tooth."],
    ["Payments", "Invoices, instalments and outstanding amounts."],
    ["Stock and lab", "Low-stock alerts and follow-up of lab cases."],
    ["Treatment plans", "Plans that turn into invoices."],
    ["Staff and permissions", "Permissions for each staff member and an activity log."],
  ],
  shotsNote: "Screenshots from the demo. All data in them is made up.",
  shots: ["Appointments", "Payments", "Patient file"],
  steps: ["Open the demo", "Press the system trial button", "Choose the owner account and look around"],
  endTitle: "We start with what your clinic needs",
  endText: "Tell us about your clinic and what patients should find on your website, and we will get back to you with a clear proposal.",
};

const tr: ClinicsCopy = {
  metaTitle: "Klinikler için web siteleri | Qawsan Studio",
  metaDescription:
    "Qawsan, klinikler için birden fazla dilde, randevu talep formu ve tutarlı bir marka kimliğiyle anlaşılır web siteleri geliştirir. Sayfada çalışmalarımızdan bir örnek olarak Qawsan Clinic demosu da yer alır.",
  eyebrow: "Klinikler için",
  title1: "Kliniğiniz için",
  title2: "anlaşılır, kolay ulaşılan bir site.",
  lead: "Hastaların kim olduğunuzu, hangi hizmetleri verdiğinizi ve nasıl randevu isteyeceklerini hızla bulduğu klinik siteleri geliştiriyoruz.",
  contact: "Kliniğinizi anlatın",
  seeDemo: "Çalışmamızdan bir örnek görün",
  webTitle: "Kliniğiniz için neler geliştiriyoruz",
  web: [
    ["Klinik web sitesi", "Kliniği, ekibini ve hizmetlerini tanıtan, telefonda ve bilgisayarda çalışan sayfalar."],
    ["Randevu talebi", "Hastanın randevu isteyebildiği bir form, WhatsApp düğmesi ve yol tarifi için harita."],
    ["Birden fazla dil", "Türkçe, Arapça ve İngilizce; gerekirse başka diller."],
    ["Marka kimliği", "Web sitesinde ve paylaşımlarda birbiriyle uyumlu logo, renk ve yazı tipleri."],
    ["Kolay okunan bilgiler", "Klinik bilgilerini, arama motorları ve yapay zekâ asistanları net okuyabilsin diye düzenleriz; sıralama veya öneri sözü vermeyiz."],
    ["Satın alma veya kiralama", "Siteyi bir kez satın alabilir ya da aylık kiralayabilirsiniz."],
  ],
  dealsLink: "Satın alma ile kiralama arasındaki fark nedir?",
  systemTitle: "Çalışmalarımızdan bir örnek: Qawsan Clinic",
  systemLead: "Arapça ve Türkçe arayüzlü bir diş kliniği yönetim sistemi. Sistemleri nasıl tasarlayıp geliştirdiğimizi görebilmeniz için burada demo olarak gösteriyoruz.",
  notice: "Bu sistemi şu anda Türkiye'deki kliniklere sunmuyoruz. Demo yalnızca inceleme amaçlıdır; lütfen gerçek hasta bilgisi girmeyin.",
  tryDemo: "Demoyu açın",
  features: [
    ["Randevular", "Günlük, haftalık ve aylık takvim."],
    ["Hasta dosyası ve diş şeması", "Her hastanın dosyası ve her dişin durumu."],
    ["Ödemeler", "Fatura, taksit ve ödenmemiş tutarlar."],
    ["Stok ve laboratuvar", "Azalan stok uyarısı ve laboratuvar işlerinin takibi."],
    ["Tedavi planları", "Faturaya dönüşen planlar."],
    ["Personel ve yetkiler", "Her personel için ayrı yetki ve işlem kaydı."],
  ],
  shotsNote: "Demodan ekran görüntüleri. İçindeki veriler örnektir.",
  shots: ["Randevular", "Ödemeler", "Hasta dosyası"],
  steps: ["Demoyu açın", "«Sistem denemesi»ne tıklayın", "«Sahibi»ni seçip gezin"],
  endTitle: "Kliniğinizin ihtiyacından başlarız",
  endText: "Bize kliniğinizi ve hastaların sitenizde ne bulması gerektiğini yazın; size net bir teklifle dönelim.",
};

export const CLINICS: Record<Locale, ClinicsCopy> = { ar, en, tr };
