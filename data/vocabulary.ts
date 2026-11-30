// IELTS-friendly academic vocabulary with Bangla meanings and original example sentences.
export type VocabWord = {
  id: string;
  word: string;
  pos: "noun" | "verb" | "adjective";
  bangla: string;
  example: string;
};

export const vocabulary: VocabWord[] = [
  { id: "mitigate", word: "mitigate", pos: "verb", bangla: "প্রশমিত করা, কমিয়ে আনা", example: "Planting trees can mitigate the effects of air pollution." },
  { id: "substantial", word: "substantial", pos: "adjective", bangla: "যথেষ্ট, উল্লেখযোগ্য", example: "The company made a substantial profit this year." },
  { id: "fluctuate", word: "fluctuate", pos: "verb", bangla: "ওঠানামা করা", example: "Fuel prices fluctuate depending on the global market." },
  { id: "contemporary", word: "contemporary", pos: "adjective", bangla: "সমসাময়িক, আধুনিক", example: "Contemporary art often challenges traditional ideas." },
  { id: "inevitable", word: "inevitable", pos: "adjective", bangla: "অনিবার্য", example: "Some change is inevitable as technology develops." },
  { id: "comprehensive", word: "comprehensive", pos: "adjective", bangla: "বিস্তৃত, সম্পূর্ণ", example: "The report gives a comprehensive view of the problem." },
  { id: "sustainable", word: "sustainable", pos: "adjective", bangla: "টেকসই", example: "Cities need sustainable ways to manage waste." },
  { id: "emphasise", word: "emphasise", pos: "verb", bangla: "জোর দেওয়া", example: "Teachers should emphasise the importance of regular practice." },
  { id: "alleviate", word: "alleviate", pos: "verb", bangla: "লাঘব করা, উপশম করা", example: "New bus routes may alleviate traffic congestion." },
  { id: "controversial", word: "controversial", pos: "adjective", bangla: "বিতর্কিত", example: "The new tax policy is highly controversial." },
  { id: "consequence", word: "consequence", pos: "noun", bangla: "ফলাফল, পরিণতি", example: "Poor diet can have serious consequences for health." },
  { id: "advocate", word: "advocate", pos: "verb", bangla: "সমর্থন করা, পক্ষে কথা বলা", example: "Many experts advocate longer breaks for young students." },
  { id: "diminish", word: "diminish", pos: "verb", bangla: "হ্রাস পাওয়া, কমে যাওয়া", example: "The value of old equipment will diminish over time." },
  { id: "enhance", word: "enhance", pos: "verb", bangla: "উন্নত করা, বৃদ্ধি করা", example: "Good lighting can enhance the quality of a workspace." },
  { id: "crucial", word: "crucial", pos: "adjective", bangla: "অত্যন্ত গুরুত্বপূর্ণ", example: "Sleep is crucial for concentration and memory." },
  { id: "distinct", word: "distinct", pos: "adjective", bangla: "স্বতন্ত্র, আলাদা", example: "The two languages have distinct sounds." },
  { id: "phenomenon", word: "phenomenon", pos: "noun", bangla: "ঘটনা, প্রপঞ্চ", example: "Online shopping is a relatively new phenomenon." },
  { id: "hypothesis", word: "hypothesis", pos: "noun", bangla: "অনুমান, প্রকল্প", example: "The scientists tested their hypothesis in the laboratory." },
  { id: "ambiguous", word: "ambiguous", pos: "adjective", bangla: "দ্ব্যর্থক, অস্পষ্ট", example: "The question was ambiguous, so I asked for help." },
  { id: "conserve", word: "conserve", pos: "verb", bangla: "সংরক্ষণ করা", example: "We must conserve water during the dry season." },
  { id: "deteriorate", word: "deteriorate", pos: "verb", bangla: "অবনতি হওয়া, খারাপ হয়ে যাওয়া", example: "Air quality can deteriorate quickly in crowded cities." },
  { id: "feasible", word: "feasible", pos: "adjective", bangla: "সম্ভবপর, বাস্তবসম্মত", example: "It is not feasible to finish the project in one week." },
  { id: "implement", word: "implement", pos: "verb", bangla: "বাস্তবায়ন করা", example: "The school will implement the new timetable next month." },
  { id: "incentive", word: "incentive", pos: "noun", bangla: "প্রণোদনা, উৎসাহ", example: "Tax benefits are an incentive to buy electric cars." },
  { id: "notion", word: "notion", pos: "noun", bangla: "ধারণা", example: "The notion that money brings happiness is debated." },
  { id: "overcome", word: "overcome", pos: "verb", bangla: "অতিক্রম করা, জয় করা", example: "She worked hard to overcome her fear of public speaking." },
  { id: "prevalent", word: "prevalent", pos: "adjective", bangla: "প্রচলিত, বহুল প্রচলিত", example: "Smartphone use is prevalent among teenagers." },
  { id: "reluctant", word: "reluctant", pos: "adjective", bangla: "অনিচ্ছুক", example: "Many people are reluctant to change their habits." },
  { id: "scarce", word: "scarce", pos: "adjective", bangla: "দুষ্প্রাপ্য, অপ্রতুল", example: "Clean water is scarce in some regions." },
  { id: "widespread", word: "widespread", pos: "adjective", bangla: "ব্যাপক, বহুল বিস্তৃত", example: "There is widespread support for the new library." },
];
