import type { SupabaseClient } from "@supabase/supabase-js";

/** Checks the 6-digit code from the authenticator app. Returns a message to show, or null when it is right. */
export async function verifyTwoStepCode(supabase: SupabaseClient, factorId: string, code: string): Promise<string | null> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    if (!error) return null;
    // Mobile networks can change the phone's IP address between the two steps: ask again.
    if (/ip address/i.test(error.message)) continue;
    if (/invalid|expired/i.test(error.message)) return "That code is not right. Wait for a new code and try again.";
    if (/rate limit|too many/i.test(error.message)) return "Too many attempts. Please wait a few minutes and try again.";
    return error.message;
  }
  return "Your internet connection is changing. Please try again.";
}
