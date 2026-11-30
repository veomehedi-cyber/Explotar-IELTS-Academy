import { Calculator, BookOpen, ClipboardCheck, Keyboard, type LucideIcon } from "lucide-react";

export type Tool = {
  href: string;
  title: string;
  description: string;
  tag: string;
  Icon: LucideIcon;
};

export const tools: Tool[] = [
  {
    href: "/tools/band-score-calculator",
    title: "Band Score Calculator",
    description: "Convert raw Listening and Reading scores to bands and get your overall IELTS band.",
    tag: "Calculator",
    Icon: Calculator,
  },
  {
    href: "/tools/typing-practice",
    title: "Typing Practice",
    description: "A timed typing test with live WPM, accuracy and error highlighting. Great for computer-delivered IELTS.",
    tag: "Practice",
    Icon: Keyboard,
  },
  {
    href: "/tools/vocabulary",
    title: "Vocabulary Flashcards",
    description: "Learn academic words with Bangla meanings, example sentences and pronunciation audio.",
    tag: "Vocabulary",
    Icon: BookOpen,
  },
  {
    href: "/free-assessment",
    title: "Free Course Assessment",
    description: "Answer 10 quick questions and find the Explotar course that fits you best.",
    tag: "Quiz",
    Icon: ClipboardCheck,
  },
];
