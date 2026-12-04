const DIGITS = "০১২৩৪৫৬৭৮৯";
export const bnNum = (v: number | string) => String(v).replace(/[0-9]/g, (d) => DIGITS[Number(d)]);
const MONTHS = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
export const bnDay = (iso: string) => bnNum(iso.slice(8, 10));
export const bnMonth = (iso: string) => MONTHS[Number(iso.slice(5, 7)) - 1];
export const bnDate = (iso: string) => `${bnDay(iso)} ${bnMonth(iso)} ${bnNum(iso.slice(0, 4))}`;
/** বাংলা অঙ্ককে ইংরেজি অঙ্কে বদলায় (ফর্ম ইনপুটের জন্য) */
export const toAsciiDigits = (s: string) => s.replace(/[০-৯]/g, (d) => String(DIGITS.indexOf(d)));
