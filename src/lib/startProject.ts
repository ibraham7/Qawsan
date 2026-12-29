/** the services of src/i18n/site.ts (same keys, checked by scripts/test-site.ts) plus "other" */
export const PROJECT_TYPES = [
  { value: "website", label: "موقع إلكتروني" },
  { value: "store", label: "متجر إلكتروني" },
  { value: "app", label: "تطبيق جوال" },
  { value: "software", label: "نظام مخصص" },
  { value: "automation", label: "أتمتة وذكاء اصطناعي" },
  { value: "aiready", label: "الجاهزية للذكاء الاصطناعي" },
  { value: "branding", label: "هوية بصرية" },
  { value: "uiux", label: "تصميم واجهات UI/UX" },
  { value: "other", label: "أخرى / لست متأكدًا" },
] as const;

/** optional: does the client want to buy the work or rent it monthly? */
export const DEAL_TYPES = [
  { value: "buy", label: "شراء مرة واحدة" },
  { value: "rent", label: "إيجار شهري" },
  { value: "unsure", label: "لم يقرر بعد" },
] as const;

export const BUDGETS = [
  { value: "lt500", label: "أقل من $500" },
  { value: "500-1000", label: "$500 – $1,000" },
  { value: "1000-3000", label: "$1,000 – $3,000" },
  { value: "3000-5000", label: "$3,000 – $5,000" },
  { value: "gt5000", label: "أكثر من $5,000" },
  { value: "undecided", label: "لم أحدد الميزانية بعد" },
] as const;

export const TIMELINES = [
  { value: "asap", label: "في أقرب وقت" },
  { value: "1m", label: "خلال شهر" },
  { value: "1-3m", label: "خلال 1–3 أشهر" },
  { value: "flexible", label: "الموعد مرن" },
] as const;

export const CONTACT_METHODS = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
] as const;

export const LIMITS = {
  name: 100,
  company: 120,
  email: 254,
  whatsapp: 24,
  description: 3000,
  features: 2000,
  references: 1500,
} as const;

export interface StartProjectPayload {
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  projectType: string;
  /** "" when the client left it out */
  dealType: string;
  description: string;
  features: string;
  references: string;
  budget: string;
  timeline: string;
  contactMethod: string;
  consent: boolean;
  /** honeypot: must stay empty */
  website: string;
  /** site language the request was sent from (ar | en | tr) */
  lang?: string;
  /** ms the visitor spent on the form */
  elapsed: number;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+[1-9][0-9\s\-()]{6,20}$/;

const oneOf = (list: readonly { value: string }[], v: string) =>
  list.some((i) => i.value === v);

/** values are error codes; the form shows them in the visitor's language (form.errors in src/i18n) */
export type FieldErrors = Partial<Record<keyof StartProjectPayload, string>>;

/** Shared by the browser and the API route so both enforce the same rules. */
export function validate(p: StartProjectPayload): FieldErrors {
  const e: FieldErrors = {};
  const name = p.name.trim();
  if (name.length < 2) e.name = "name_required";
  else if (name.length > LIMITS.name) e.name = "name_long";
  if (p.company.length > LIMITS.company) e.company = "too_long";
  if (!EMAIL_RE.test(p.email.trim()) || p.email.length > LIMITS.email)
    e.email = "email";
  if (!PHONE_RE.test(p.whatsapp.trim()))
    e.whatsapp = "whatsapp";
  if (!oneOf(PROJECT_TYPES, p.projectType)) e.projectType = "project_type";
  if (p.dealType && !oneOf(DEAL_TYPES, p.dealType)) e.dealType = "deal_type";
  const d = p.description.trim();
  if (d.length < 20) e.description = "description_short";
  else if (d.length > LIMITS.description) e.description = "description_long";
  if (p.features.length > LIMITS.features) e.features = "too_long";
  if (p.references.length > LIMITS.references) e.references = "too_long";
  if (!oneOf(BUDGETS, p.budget)) e.budget = "budget";
  if (!oneOf(TIMELINES, p.timeline)) e.timeline = "timeline";
  if (!oneOf(CONTACT_METHODS, p.contactMethod)) e.contactMethod = "contact_method";
  if (!p.consent) e.consent = "consent";
  return e;
}
