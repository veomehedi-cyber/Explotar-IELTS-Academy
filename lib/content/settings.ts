// Editable site texts stored in the site_settings table (one JSON row per section).
// Pure defaults live here so the site still renders if a row is missing.
import { load } from "./db";

export type HomeBatchSection = {
  enabled: boolean;
  eyebrow: string;
  badge: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  buttonText: string;
  buttonLink: string;
  footnote: string;
};

export const HOME_BATCH_DEFAULTS: HomeBatchSection = {
  enabled: true,
  eyebrow: "Upcoming batch schedule",
  badge: "Admission open",
  title: "নতুন ব্যাচে ভর্তি চলছে!",
  subtitle: "Choose Your Batch. Start Your Journey. Build Your Future.",
  statusLabel: "Enrolling",
  buttonText: "View all batches & enroll",
  buttonLink: "/admission",
  footnote: "Special Admission Offers Available for Selected Batches!",
};

export const HOME_BATCH_KEY = "home_batch_section";

export async function getHomeBatchSection(): Promise<HomeBatchSection> {
  const row = await load<{ value: Partial<HomeBatchSection> } | null>(
    "settings:home_batch_section",
    (db) => db.from("site_settings").select("value").eq("key", HOME_BATCH_KEY).maybeSingle(),
    null
  );
  return { ...HOME_BATCH_DEFAULTS, ...(row?.value ?? {}) };
}
