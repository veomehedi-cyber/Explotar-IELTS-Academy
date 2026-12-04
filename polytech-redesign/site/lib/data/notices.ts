// নমুনা নোটিশ। পরে ডাটাবেস বা অ্যাডমিন প্যানেল থেকে আসবে।
export type Notice = { id: number; date: string; title: string; category: NoticeCategory; office: string; isNew?: boolean };
export type NoticeCategory = "পরীক্ষা" | "ভর্তি" | "ফলাফল" | "বৃত্তি" | "হোস্টেল" | "সাধারণ";
export const NOTICE_CATEGORIES: NoticeCategory[] = ["পরীক্ষা", "ভর্তি", "ফলাফল", "বৃত্তি", "হোস্টেল", "সাধারণ"];

export const NOTICES: Notice[] = [
  { id: 9, date: "2026-12-02", title: "৪র্থ পর্বের মিডটার্ম পরীক্ষার সময়সূচি", category: "পরীক্ষা", office: "একাডেমিক শাখা", isNew: true },
  { id: 8, date: "2026-12-01", title: "৩য় পর্বের মিডটার্ম পরীক্ষার ফলাফল প্রকাশ", category: "ফলাফল", office: "পরীক্ষা নিয়ন্ত্রণ শাখা", isNew: true },
  { id: 7, date: "2026-11-30", title: "১ম পর্বের শিক্ষার্থীদের ওরিয়েন্টেশন ক্লাস", category: "সাধারণ", office: "অধ্যক্ষের কার্যালয়" },
  { id: 6, date: "2026-11-28", title: "উপবৃত্তির আবেদন জমা দেওয়ার শেষ তারিখ", category: "বৃত্তি", office: "ছাত্রকল্যাণ শাখা" },
  { id: 5, date: "2026-11-25", title: "হোস্টেলে আসন বরাদ্দের তালিকা", category: "হোস্টেল", office: "হোস্টেল সুপারের কার্যালয়" },
  { id: 4, date: "2026-11-20", title: "৭ম পর্বের পর্ব সমাপনী পরীক্ষার ফলাফল", category: "ফলাফল", office: "BTEB" },
  { id: 3, date: "2026-11-15", title: "ভর্তি সংক্রান্ত সাধারণ নির্দেশনা", category: "ভর্তি", office: "ভর্তি কমিটি" },
  { id: 2, date: "2026-11-10", title: "ইন্ডাস্ট্রিয়াল অ্যাটাচমেন্টের প্রতিষ্ঠান বণ্টন", category: "সাধারণ", office: "একাডেমিক শাখা" },
  { id: 1, date: "2026-11-05", title: "পর্ব ফি জমা দেওয়ার বিজ্ঞপ্তি", category: "সাধারণ", office: "হিসাব শাখা" },
];
