import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { PORTAL_DEFAULTS, PORTAL_SETTINGS_KEY, type PortalSettings } from "./settings";

/** Portal settings merged over the defaults (one query per request). */
export const getPortalSettings = cache(async (): Promise<PortalSettings> => {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("value").eq("key", PORTAL_SETTINGS_KEY).maybeSingle();
  const v = (data?.value ?? {}) as Partial<PortalSettings>;
  return {
    ...PORTAL_DEFAULTS,
    ...v,
    sections: { ...PORTAL_DEFAULTS.sections, ...(v.sections ?? {}) },
  };
});
