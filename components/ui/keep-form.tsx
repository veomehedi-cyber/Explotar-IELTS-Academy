"use client";

import { useEffect, useRef } from "react";

/**
 * A <form> that keeps what the person typed after its action has run. React 19 empties every form
 * when the action ends, even when the action returned an error, so the text would be lost.
 * The listener is a native one because React switches its own events off while it does this.
 */
export function KeepForm(props: Omit<React.ComponentProps<"form">, "ref"> & { ref?: React.RefObject<HTMLFormElement | null> }) {
  const own = useRef<HTMLFormElement>(null);
  const ref = props.ref ?? own;
  useEffect(() => {
    const form = ref.current;
    const keep = (e: Event) => e.preventDefault();
    form?.addEventListener("reset", keep);
    return () => form?.removeEventListener("reset", keep);
  }, [ref]);
  return <form {...props} ref={ref} />;
}
