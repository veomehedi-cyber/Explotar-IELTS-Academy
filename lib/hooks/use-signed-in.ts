"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** True once the browser has a signed-in Supabase session (public pages are static, so this is checked client-side). */
export function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (!document.cookie.includes("sb-")) return;
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  return signedIn;
}
