/**
 * Copy of the dental clinics page (/clinics). Only what the Qawsan Clinic demo really does:
 * no customer quotes, no numbers, no promised results, no price.
 */
import type { Locale } from "./locales";

const ar = {
  metaTitle: "نظام إدارة عيادات الأسنان | Qawsan Clinic",
  metaDescription:
    "المواعيد وملفات المرضى ومخطط الأسنان والمدفوعات والمخزون في نظام واحد، بواجهة عربية وتركية. جرّب النسخة التجريبية بلا تسجيل.",
  eyebrow: "لعيادات الأسنان",
  title1: "عيادتك كلها",
  title2: "في شاشة واحدة.",
  lead: "Qawsan Clinic يجمع المواعيد وملفات المرضى والمدفوعات في مكان واحد، بواجهة عربية وتركية.",
  tryDemo: "جرّب النظام بلا تسجيل",
  contact: "تواصل معنا",
  featuresTitle: "ماذا يفعل النظام",
  features: [
    ["المواعيد", "تقويم يومي وأسبوعي وشهري."],
    ["ملف المريض ومخطط الأسنان", "لكل مريض ملفه وحالة كل سن."],
    ["المدفوعات", "الفواتير والأقساط والمبالغ المستحقة."],
    ["المخزون والمختبر", "تنبيه عند نقص المواد، ومتابعة حالات المختبر."],
    ["خطط العلاج", "خطط بالأسعار تتحول إلى فواتير."],
    ["الموظفون والصلاحيات", "صلاحيات لكل موظف، وسجل لما يحدث."],
  ],
  shotsTitle: "من داخل النظام",
  shotsNote: "لقطات من النسخة التجريبية، والبيانات فيها وهمية.",
  shots: ["المواعيد", "المدفوعات", "ملف المريض"],
  stepsTitle: "جرّبه بنفسك",
  steps: ["افتح النسخة التجريبية", "اضغط «تجربة النظام»", "اختر «المالك» وتصفّح"],
  visitTitle: "نحن في غازي عنتاب",
  visitText: "إذا كانت عيادتك في عنتاب، يمكننا زيارتك وعرض النظام عليك. ونجهّزه باسم عيادتك.",
  visitCta: "اطلب عرضًا للنظام",
};

export type ClinicsCopy = typeof ar;

const en: ClinicsCopy = {
  metaTitle: "Dental clinic management system | Qawsan Clinic",
  metaDescription:
    "Appointments, patient files, dental chart, payments and stock in one system, with an Arabic and Turkish interface. Try the demo without signing up.",
  eyebrow: "For dental clinics",
  title1: "Your whole clinic",
  title2: "on one screen.",
  lead: "Qawsan Clinic keeps appointments, patient files and payments in one place. The system's interface is in Arabic and Turkish.",
  tryDemo: "Try the demo, no sign-up",
  contact: "Contact us",
  featuresTitle: "What the system does",
  features: [
    ["Appointments", "Daily, weekly and monthly calendar."],
    ["Patient file and dental chart", "A file for each patient and the state of every tooth."],
    ["Payments", "Invoices, instalments and outstanding amounts."],
    ["Stock and lab", "Low-stock alerts and follow-up of lab cases."],
    ["Treatment plans", "Priced plans that turn into invoices."],
    ["Staff and permissions", "Permissions for each staff member and an activity log."],
  ],
  shotsTitle: "Inside the system",
  shotsNote: "Screenshots from the demo. All data in them is made up.",
  shots: ["Appointments", "Payments", "Patient file"],
  stepsTitle: "Try it yourself",
  steps: ["Open the demo", "Press the system trial button", "Choose the owner account and look around"],
  visitTitle: "We are in Gaziantep",
  visitText: "If your clinic is in Gaziantep, we can visit and show you the system. We set it up under your clinic's name.",
  visitCta: "Ask for a walkthrough",
};

const tr: ClinicsCopy = {
  metaTitle: "Diş kliniği yönetim sistemi | Qawsan Clinic",
  metaDescription:
    "Randevular, hasta dosyaları, diş şeması, ödemeler ve stok tek sistemde. Arapça ve Türkçe arayüz. Kayıt olmadan deneyin.",
  eyebrow: "Diş klinikleri için",
  title1: "Tüm kliniğiniz",
  title2: "tek ekranda.",
  lead: "Qawsan Clinic randevuları, hasta dosyalarını ve ödemeleri tek yerde toplar. Arayüz Türkçe ve Arapça.",
  tryDemo: "Kayıt olmadan deneyin",
  contact: "Bize ulaşın",
  featuresTitle: "Sistem ne yapar",
  features: [
    ["Randevular", "Günlük, haftalık ve aylık takvim."],
    ["Hasta dosyası ve diş şeması", "Her hastanın dosyası ve her dişin durumu."],
    ["Ödemeler", "Fatura, taksit ve ödenmemiş tutarlar."],
    ["Stok ve laboratuvar", "Azalan stok uyarısı ve laboratuvar işlerinin takibi."],
    ["Tedavi planları", "Faturaya dönüşen fiyatlı tedavi planları."],
    ["Personel ve yetkiler", "Her personel için ayrı yetki ve işlem kaydı."],
  ],
  shotsTitle: "Sistemin içinden",
  shotsNote: "Deneme sürümünden ekran görüntüleri. İçindeki veriler örnektir.",
  shots: ["Randevular", "Ödemeler", "Hasta dosyası"],
  stepsTitle: "Kendiniz deneyin",
  steps: ["Demoyu açın", "«Sistem denemesi»ne tıklayın", "«Sahibi»ni seçip gezin"],
  visitTitle: "Gaziantep'teyiz",
  visitText: "Kliniğiniz Gaziantep'teyse gelip sistemi gösterebiliriz. Sistemi kliniğinizin adıyla hazırlarız.",
  visitCta: "Tanıtım isteyin",
};

export const CLINICS: Record<Locale, ClinicsCopy> = { ar, en, tr };
