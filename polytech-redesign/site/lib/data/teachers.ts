// নমুনা শিক্ষক তালিকা। আসল নাম, পদবি, ছবি ও যোগাযোগ প্রতিষ্ঠান থেকে নিতে হবে।
export type Teacher = { id: number; name: string; designation: string; tech: string | null; phone?: string; email?: string };

const designations = ["চিফ ইন্সট্রাক্টর", "ইন্সট্রাক্টর", "জুনিয়র ইন্সট্রাক্টর"];
const techs = ["civil", "electrical", "mechanical", "power", "electronics", "computer", "rac", "mining", "tourism"];

export const TEACHERS: Teacher[] = [
  { id: 1, name: "অধ্যক্ষের নাম", designation: "অধ্যক্ষ", tech: null },
  { id: 2, name: "উপাধ্যক্ষের নাম", designation: "উপাধ্যক্ষ", tech: null },
  ...techs.flatMap((t, i) =>
    designations.map((d, j) => ({ id: 10 + i * 3 + j, name: "শিক্ষকের নাম", designation: d, tech: t }))
  ),
];
