export type NavLink = { label: string; href: string };
export type NavItem = { label: string; href?: string; items?: NavLink[] };

export const navigation: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Free Resources",
    items: [
      { label: "IELTS Speaking", href: "/speaking" },
      { label: "IELTS Listening", href: "/listening" },
      { label: "IELTS Reading", href: "/reading" },
      { label: "IELTS Writing", href: "/writing" },
      { label: "Others", href: "/others" },
    ],
  },
  { label: "Blog", href: "/blog" },
  {
    label: "Courses",
    items: [
      { label: "All Courses", href: "/courses" },
      { label: "Online Courses", href: "/courses#online" },
      { label: "Offline Courses", href: "/offline-batch" },
    ],
  },
  { label: "Mock Test", href: "/mock-test" },
  { label: "Study Abroad", href: "/study-abroad" },
  {
    label: "Tools",
    items: [
      { label: "All tools", href: "/tools" },
      { label: "Band score calculator", href: "/tools/band-score-calculator" },
      { label: "Typing practice", href: "/tools/typing-practice" },
      { label: "Vocabulary flashcards", href: "/tools/vocabulary" },
      { label: "Free assessment", href: "/free-assessment" },
    ],
  },
  {
    label: "About",
    items: [
      { label: "About us", href: "/about" },
      { label: "Our philosophy", href: "/philosophy" },
      { label: "Study abroad counselling", href: "/study-abroad" },
      { label: "Success stories", href: "/success-stories" },
      { label: "IELTS teacher", href: "/best-ielts-teacher-in-bangladesh" },
      { label: "Test venue guide", href: "/british-council-test-venue" },
      { label: "Social links", href: "/social-links" },
    ],
  },
  { label: "Contact", href: "/contact" },
];

export const footerGroups = [
  { title: "Our location", links: [{ label: "IELTS Coaching in Sreemangal", href: "/ielts-coaching-sreemangal" }, { label: "Offline Courses", href: "/offline-batch" }, { label: "Contact & directions", href: "/contact" }] },
  {
    title: "Courses",
    links: [
      { label: "All Courses", href: "/courses" },
      { label: "Comprehensive IELTS Course", href: "/sreemangal/comprehensive-ielts" },
      { label: "IELTS Crash Course", href: "/sreemangal/ielts-crash-course" },
      { label: "Online IELTS Course", href: "/online/comprehensive-ielts" },
      { label: "Spoken English Course", href: "/sreemangal/spoken-english" },
    ],
  },
  {
    title: "Free Resources",
    links: [
      { label: "IELTS Speaking", href: "/speaking" },
      { label: "IELTS Listening", href: "/listening" },
      { label: "IELTS Reading", href: "/reading" },
      { label: "IELTS Writing", href: "/writing" },
      { label: "Others", href: "/others" },
    ],
  },
  {
    title: "Blog & Tools",
    links: [
      { label: "All articles", href: "/blog" },
      { label: "All tools", href: "/tools" },
      { label: "Band score calculator", href: "/tools/band-score-calculator" },
      { label: "Typing practice", href: "/tools/typing-practice" },
      { label: "Vocabulary flashcards", href: "/tools/vocabulary" },
      { label: "Free assessment", href: "/free-assessment" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Our philosophy", href: "/philosophy" },
      { label: "Study abroad counselling", href: "/study-abroad" },
      { label: "Success stories", href: "/success-stories" },
      { label: "IELTS teacher", href: "/best-ielts-teacher-in-bangladesh" },
      { label: "Test venue guide", href: "/british-council-test-venue" },
      { label: "Social links", href: "/social-links" },
      { label: "Privacy policy", href: "/privacy-policy" },
      { label: "Terms", href: "/terms" },
      { label: "Login", href: "/login" },
    ],
  },
];
