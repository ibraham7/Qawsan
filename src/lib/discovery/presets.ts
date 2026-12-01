// Ready-made batches of Google Maps searches ("expanded fetch"). One Google search returns at most 60 places around
// one centre, so to cover a big city we repeat the search with different words, districts and languages. The
// results are de-duplicated by place id on the server, so overlapping searches add nothing twice.
// This file only holds the lists and the pure planning / running logic; the page does the spending.

import { pagesFor } from "./places.ts";
import type { Lang } from "./places.ts";
import type { Outcome } from "./multicity.ts";

export interface PresetSearch {
    /** short name shown while it runs */
    label: string;
    type: string;
    keywords: string;
    country: string;
    city: string;
    language: Lang;
}

export interface Preset {
    id: string;
    title: string;
    note: string;
    searches: PresetSearch[];
}

/** every preset search asks for the maximum (3 pages of 20) */
export const PRESET_MAX = 60;
/** Google requests one preset search can use at most */
export const REQUESTS_PER_SEARCH = pagesFor(PRESET_MAX);

const TR = "Türkiye";
const s = (label: string, type: string, city: string, language: Lang, country = TR): PresetSearch => ({ label, type, keywords: "", country, city, language });

export const PRESETS: Preset[] = [
    {
        id: "gaziantep",
        title: "غازي عنتاب كاملة",
        note: "10 عمليات بحث بصيغ تركية وعربية وبالأحياء، لتغطية أكبر عدد من عيادات الأسنان.",
        searches: [
            s("diş kliniği · Şehitkamil", "diş kliniği", "Şehitkamil, Gaziantep", "tr"),
            s("diş kliniği · Şahinbey", "diş kliniği", "Şahinbey, Gaziantep", "tr"),
            s("ağız ve diş sağlığı polikliniği", "ağız ve diş sağlığı polikliniği", "Gaziantep", "tr"),
            s("implant diş hekimi", "implant diş hekimi", "Gaziantep", "tr"),
            s("ortodonti", "ortodonti", "Gaziantep", "tr"),
            s("çocuk diş hekimi", "çocuk diş hekimi", "Gaziantep", "tr"),
            s("estetik diş hekimliği", "estetik diş hekimliği", "Gaziantep", "tr"),
            s("عيادة أسنان", "عيادة أسنان", "Gaziantep", "ar"),
            s("دكتور أسنان سوري", "دكتور أسنان سوري", "Gaziantep", "ar"),
            s("زراعة وتقويم أسنان", "زراعة وتقويم أسنان", "Gaziantep", "ar"),
        ],
    },
    {
        id: "arab-cities",
        title: "مدن الجالية العربية",
        note: "عيادات أسنان عربية في أورفا وهاتاي وكيليس وأضنة ومرسين وأحياء إسطنبول العربية (بحث عربي).",
        searches: [
            s("Şanlıurfa", "عيادة أسنان", "Şanlıurfa", "ar"),
            s("Hatay", "عيادة أسنان", "Hatay", "ar"),
            s("Kilis", "عيادة أسنان", "Kilis", "ar"),
            s("Adana", "عيادة أسنان", "Adana", "ar"),
            s("Mersin", "عيادة أسنان", "Mersin", "ar"),
            s("Fatih · Istanbul", "عيادة أسنان", "Fatih, Istanbul", "ar"),
            s("Esenyurt · Istanbul", "عيادة أسنان", "Esenyurt, Istanbul", "ar"),
            s("Başakşehir · Istanbul", "عيادة أسنان", "Başakşehir, Istanbul", "ar"),
            s("Sultanbeyli · Istanbul", "عيادة أسنان", "Sultanbeyli, Istanbul", "ar"),
        ],
    },
];

/** Google requests a whole preset can use at most */
export const presetRequests = (p: Preset) => p.searches.length * REQUESTS_PER_SEARCH;

export interface BatchPlan {
    /** the searches that fit in the remaining monthly allowance, in order */
    runnable: PresetSearch[];
    /** the ones left out because the allowance would run out */
    skipped: PresetSearch[];
    /** most Google requests the runnable searches can use */
    requests: number;
}

/**
 * Which searches fit. Each one can use up to REQUESTS_PER_SEARCH requests, so a search is only started when that many
 * are still available; the rest are skipped (never started halfway). `left` null = allowance unknown: nothing runs.
 */
export function planBatch(searches: PresetSearch[], left: number | null): BatchPlan {
    if (left === null || left < REQUESTS_PER_SEARCH) return { runnable: [], skipped: [...searches], requests: 0 };
    const fit = Math.min(searches.length, Math.floor(left / REQUESTS_PER_SEARCH));
    return { runnable: searches.slice(0, fit), skipped: searches.slice(fit), requests: fit * REQUESTS_PER_SEARCH };
}

export interface BatchRun {
    outcomes: Outcome[];
    /** set when a search failed: the later ones were not run (a key or quota problem would repeat) */
    failed?: { label: string; message: string };
}

/** Runs the searches one after the other; stops at the first failure and keeps what was already found. */
export async function runBatch(searches: PresetSearch[], run: (s: PresetSearch) => Promise<Outcome>, onProgress?: (done: number, current: PresetSearch) => void): Promise<BatchRun> {
    const outcomes: Outcome[] = [];
    for (let i = 0; i < searches.length; i++) {
        onProgress?.(i, searches[i]);
        try {
            outcomes.push(await run(searches[i]));
        } catch (e) {
            return { outcomes, failed: { label: searches[i].label, message: e instanceof Error ? e.message : String(e) } };
        }
    }
    return { outcomes };
}
