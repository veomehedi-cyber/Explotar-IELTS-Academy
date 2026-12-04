// পর্বভিত্তিক বিষয়। এখানে কেবল কম্পিউটার টেকনোলজির নমুনা দেওয়া আছে।
// BTEB প্রবিধান দেখে প্রতিটি টেকনোলজির আসল বিষয় ও বিষয় কোড বসাতে হবে।
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
export const BN_ORD = ["", "১ম", "২য়", "৩য়", "৪র্থ", "৫ম", "৬ষ্ঠ", "৭ম", "৮ম"];
export const INDUSTRIAL_SEMESTER = 8;

export type Subject = { name: string; kind: "তত্ত্ব" | "তত্ত্ব + ব্যবহারিক" | "ব্যবহারিক" };

export const SUBJECTS: Record<string, Record<number, Subject[]>> = {
  computer: {
    1: [
      { name: "বাংলা-১", kind: "তত্ত্ব" }, { name: "ইংরেজি-১", kind: "তত্ত্ব" }, { name: "গণিত-১", kind: "তত্ত্ব" },
      { name: "পদার্থবিজ্ঞান-১", kind: "তত্ত্ব + ব্যবহারিক" }, { name: "কম্পিউটার অফিস অ্যাপ্লিকেশন", kind: "তত্ত্ব + ব্যবহারিক" }, { name: "বেসিক ইলেকট্রিসিটি", kind: "তত্ত্ব + ব্যবহারিক" },
    ],
    4: [
      { name: "ডাটা স্ট্রাকচার অ্যান্ড অ্যালগরিদম", kind: "তত্ত্ব + ব্যবহারিক" }, { name: "ডিজিটাল ইলেকট্রনিক্স", kind: "তত্ত্ব + ব্যবহারিক" },
      { name: "ওয়েব ডিজাইন অ্যান্ড ডেভেলপমেন্ট", kind: "তত্ত্ব + ব্যবহারিক" }, { name: "কম্পিউটার আর্কিটেকচার", kind: "তত্ত্ব + ব্যবহারিক" },
      { name: "গণিত-৪", kind: "তত্ত্ব" }, { name: "বিজনেস কমিউনিকেশন", kind: "তত্ত্ব" },
    ],
  },
};

export type SyllabusFile = { subject: string; file: string };
// মিডটার্ম সিলেবাস: টেকনোলজি → পর্ব → ফাইল। ফাইল public/syllabus/ ফোল্ডারে রাখতে হবে।
export const MIDTERM_SYLLABUS: Record<string, Record<number, SyllabusFile[]>> = {
  computer: {
    4: [
      { subject: "ডাটা স্ট্রাকচার অ্যান্ড অ্যালগরিদম", file: "#" },
      { subject: "ডিজিটাল ইলেকট্রনিক্স", file: "#" },
      { subject: "ওয়েব ডিজাইন অ্যান্ড ডেভেলপমেন্ট", file: "#" },
      { subject: "কম্পিউটার আর্কিটেকচার", file: "#" },
      { subject: "গণিত-৪", file: "#" },
    ],
  },
};
