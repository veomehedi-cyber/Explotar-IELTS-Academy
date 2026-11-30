"use client";

import { useEffect } from "react";

/** Marks the page as having its own fixed bottom bar, so the site-wide quick-action bar hides. */
export function OwnBottomBar() {
  useEffect(() => {
    document.body.dataset.ownBottomBar = "1";
    return () => {
      delete document.body.dataset.ownBottomBar;
    };
  }, []);
  return null;
}
