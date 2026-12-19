// Student portal navigation. Sections that are not built yet show a "coming soon" page.
export const PORTAL_MAIN = [
  { href: "/mock-test", label: "Dashboard" },
  { href: "/mock-test/practice", label: "Practice" },
  { href: "/mock-test/mock-tests", label: "Mock Tests" },
  { href: "/mock-test/progress", label: "My Progress" },
] as const;

export const STUDY_TOOLS = [
  { href: "/mock-test/homework", label: "My Homework", sub: "Work set by your teachers" },
  { href: "/mock-test/grammar", label: "Grammar", sub: "Chapters, exercises and mock tests" },
  { href: "/mock-test/vocabulary", label: "Vocab Bank", sub: "Topic words, your list and flashcards" },
  { href: "/mock-test/tongue-twisters", label: "Tongue Twisters", sub: "Practice clear pronunciation" },
  { href: "/mock-test/typing", label: "Typing Master", sub: "Build typing speed for the exam" },
  { href: "/mock-test/study-guide", label: "Study Guide", sub: "Rules, timing and band tables" },
  { href: "/mock-test/resources", label: "Institute Material", sub: "PDFs, videos and links" },
] as const;

/** Which build phase delivers each section (shown on the coming-soon page). */
export const SECTION_INFO: Record<string, { title: string; text: string }> = {
  practice: { title: "Practice", text: "Listening, Reading, Writing and Speaking practice sets with instant marking." },
  "mock-tests": { title: "Mock Tests", text: "Full and sectional computer-style IELTS mock tests with detailed reports." },
  results: { title: "Results", text: "All your mock test and practice results in one place." },
  progress: { title: "My Progress", text: "Band trends, weak areas and study activity." },
  "study-stats": { title: "Study Centre", text: "Daily practice charts and study time by skill." },
  homework: { title: "My Homework", text: "Practice and mock tests your teachers assign to you." },
  grammar: { title: "Grammar", text: "Grammar chapters, exercises and grammar mock tests." },
  vocabulary: { title: "Vocab Bank", text: "Topic word lists, your own words and spaced-repetition flashcards." },
  "tongue-twisters": { title: "Tongue Twisters", text: "Listen, record and check your pronunciation." },
  typing: { title: "Typing Master", text: "Timed typing practice with speed and accuracy." },
  "study-guide": { title: "Study Guide", text: "How each IELTS skill works, timing, tips and band tables." },
  resources: { title: "Institute Material", text: "PDFs, videos and links shared by the academy." },
  notifications: { title: "Notifications", text: "Everything your teachers and the academy send you." },
};
