// Tiny blurred placeholder shown while a photo loads (brand-tinted, ~200 bytes, no extra request).
export const BLUR_PLACEHOLDER =
  "data:image/svg+xml;base64," +
  (typeof btoa === "function" ? btoa : (s: string) => Buffer.from(s).toString("base64"))(
    '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="6"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe4e6"/><stop offset="1" stop-color="#f1f5f9"/></linearGradient></defs><rect width="8" height="6" fill="url(#g)"/></svg>'
  );
