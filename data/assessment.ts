import type { AssessmentCourse, Question } from "@/lib/assessment";

// Listed in priority order: if two courses tie, the earlier one is recommended.
export const assessmentCourses: AssessmentCourse[] = [
  {
    id: "offline-focus",
    title: "IELTS Classroom Course (Sreemangal)",
    href: "/offline-batch",
    blurb: "Structured classroom preparation covering all four IELTS modules, with regular mock tests.",
    bestFor: "Learners who prefer in-person classes and a steady weekly routine.",
  },
  {
    id: "online-private",
    title: "Comprehensive IELTS Online Course",
    href: "/online/comprehensive-ielts",
    blurb: "Live online classes covering all four IELTS modules, with a personalised plan and detailed feedback.",
    bestFor: "Learners with a high target band, a close exam date or a retake in mind.",
  },
  {
    id: "online-spoken",
    title: "Spoken English Online Course",
    href: "/online/spoken-english",
    blurb: "Live online practice to build fluency, pronunciation and speaking confidence.",
    bestFor: "Learners who want to speak English confidently before or alongside IELTS.",
  },
  {
    id: "online-grammar",
    title: "শূন্য থেকে পূর্ণ — Spoken English Course",
    href: "/sreemangal/spoken-english",
    blurb: "Builds English from the basics (grammar, vocabulary and speaking) before exam-focused preparation.",
    bestFor: "Learners who need stronger fundamentals before exam-focused preparation.",
  },
  {
    id: "online-pte",
    title: "PTE guidance (talk to our counselor)",
    href: "/contact",
    blurb: "Tell us about your PTE plans and our counselor will guide you on the best way to prepare.",
    bestFor: "Learners planning to take PTE instead of IELTS.",
  },
];

export const questions: Question[] = [
  {
    id: "goal",
    topic: "Your goal",
    prompt: "What is your main goal right now?",
    options: [
      { id: "study", label: "Study abroad with an IELTS score", summary: "Your goal is an IELTS score for study abroad.", points: { "offline-focus": 2, "online-private": 2 } },
      { id: "migrate", label: "Migration or work abroad", summary: "You need an IELTS score for migration or work.", points: { "offline-focus": 2, "online-private": 2 } },
      { id: "pte", label: "Take the PTE exam instead of IELTS", summary: "You are preparing for the PTE exam.", points: { "online-pte": 20 } }, // a different exam, so this choice always wins
      { id: "speak", label: "Speak English confidently", summary: "Your main goal is confident spoken English.", points: { "online-spoken": 4 } },
      { id: "grammar", label: "Fix my English grammar basics", summary: "You want to build strong grammar basics first.", points: { "online-grammar": 4 } },
    ],
  },
  {
    id: "target",
    topic: "Target score",
    prompt: "What overall IELTS band are you aiming for?",
    options: [
      { id: "6", label: "Band 6.0", points: { "offline-focus": 1 } },
      { id: "65-7", label: "Band 6.5 – 7.0", points: { "offline-focus": 1, "online-private": 1 } },
      { id: "75", label: "Band 7.5 or higher", summary: "You are aiming for a high band score.", points: { "online-private": 3 } },
      { id: "unsure", label: "I am not sure yet", points: { "online-spoken": 1, "online-grammar": 1 } },
    ],
  },
  {
    id: "timeline",
    topic: "Timeline",
    prompt: "When do you plan to take the exam?",
    options: [
      { id: "lt1", label: "Within 1 month", summary: "Your exam is close, so focused one-to-one help pays off.", points: { "online-private": 3 } },
      { id: "1-3", label: "In 1 – 3 months", summary: "You have a few months for a structured course.", points: { "offline-focus": 2, "online-private": 1 } },
      { id: "3plus", label: "In more than 3 months", summary: "You have time to build skills steadily.", points: { "offline-focus": 2, "online-grammar": 1 } },
      { id: "none", label: "I have not decided", points: { "online-spoken": 1, "online-grammar": 1 } },
    ],
  },
  {
    id: "level",
    topic: "Current level",
    prompt: "How would you describe your English today?",
    options: [
      { id: "beginner", label: "Beginner: I understand simple sentences", level: 0, points: { "online-grammar": 3, "online-spoken": 2 } },
      { id: "intermediate", label: "Intermediate: I can handle everyday conversation", level: 1, summary: "Your English is at a good level to start IELTS training.", points: { "offline-focus": 2, "online-spoken": 1 } },
      { id: "upper", label: "Upper-intermediate: I can discuss many topics", level: 2, summary: "You already have a solid base to build on.", points: { "offline-focus": 2, "online-private": 1 } },
      { id: "advanced", label: "Advanced: I am fluent but need exam technique", level: 3, summary: "You mainly need exam technique and polishing.", points: { "online-private": 2, "offline-focus": 1 } },
    ],
  },
  {
    id: "attempt",
    topic: "Experience",
    prompt: "Have you taken IELTS before?",
    options: [
      { id: "never", label: "No, this will be my first time", summary: "As a first-time candidate, a full structured course helps most.", points: { "offline-focus": 2 } },
      { id: "below", label: "Yes, but my score was below my target", summary: "You have taken the test and need targeted improvement.", points: { "online-private": 2, "offline-focus": 1 } },
      { id: "close", label: "Yes, and I was very close to my target", summary: "You were close, so personal feedback can close the gap.", points: { "online-private": 3 } },
    ],
  },
  {
    id: "grammar",
    topic: "Grammar",
    prompt: "How confident are you with English grammar?",
    options: [
      { id: "low", label: "Not confident, I make frequent mistakes", summary: "Grammar is a clear area to strengthen.", weak: "grammar", points: { "online-grammar": 3 } },
      { id: "mid", label: "Somewhat confident", points: { "online-grammar": 1 } },
      { id: "high", label: "Very confident", points: {} },
    ],
  },
  {
    id: "speaking",
    topic: "Speaking",
    prompt: "How confident are you when speaking English?",
    options: [
      { id: "low", label: "Not confident, I hesitate a lot", summary: "Speaking confidence needs regular live practice.", weak: "speaking", points: { "online-spoken": 3 } },
      { id: "mid", label: "Somewhat confident", points: { "online-spoken": 1 } },
      { id: "high", label: "Very confident", points: {} },
    ],
  },
  {
    id: "writing",
    topic: "Writing",
    prompt: "How confident are you with English writing, such as essays and reports?",
    options: [
      { id: "low", label: "Not confident, I need a lot of feedback", summary: "Writing improves fastest with detailed personal feedback.", weak: "writing", points: { "online-private": 2, "offline-focus": 1 } },
      { id: "mid", label: "Somewhat confident", points: { "offline-focus": 1 } },
      { id: "high", label: "Very confident", points: {} },
    ],
  },
  {
    id: "style",
    topic: "Learning style",
    prompt: "How do you prefer to learn?",
    options: [
      { id: "class", label: "In a classroom with other students", summary: "You prefer learning in a classroom.", points: { "offline-focus": 4 } },
      { id: "live", label: "Live online classes", summary: "You are comfortable with live online classes.", points: { "online-spoken": 1, "online-grammar": 1, "online-pte": 1, "online-private": 1 } },
      { id: "one", label: "One-to-one with a teacher", summary: "You prefer one-to-one attention.", points: { "online-private": 4 } },
    ],
  },
  {
    id: "time",
    topic: "Study time",
    prompt: "How much time can you study each week outside class?",
    options: [
      { id: "lt5", label: "Less than 5 hours", points: { "online-grammar": 1, "online-spoken": 1 } },
      { id: "5-10", label: "5 – 10 hours", points: { "offline-focus": 1 } },
      { id: "10plus", label: "More than 10 hours", points: { "online-private": 1, "offline-focus": 1 } },
    ],
  },
];
