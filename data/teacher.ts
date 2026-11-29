// TODO: replace with the real teacher's details. Optional fields (photo, stats) are hidden when empty.
export const teacher = {
  name: "Lead IELTS Instructor",
  role: "IELTS Trainer · Explotar IELTS Academy",
  photo: "", // e.g. "/teacher.jpg" placed in /public. Leave empty to show initials.
  summary:
    "Guides learners through all four IELTS modules with a focus on clear strategy, regular practice and detailed feedback.",
  bio: [
    "Our lead instructor helps students understand exactly how IELTS is scored, and then builds the habits that move a score up: careful reading, accurate listening, well-organised writing and confident speaking.",
    "Classes are practical. Students work on real exam-style tasks, receive specific feedback and track their progress through regular mock tests.",
  ],
  specialties: [
    "Writing Task 1 and Task 2 feedback",
    "Speaking fluency and pronunciation",
    "Reading and Listening strategy",
    "Personal study plans for Band 7+",
  ],
  approach: [
    ["Diagnose", "Find your current level in each module."],
    ["Teach", "Strategy and skills matched to your weak areas."],
    ["Practise", "Timed, exam-style tasks every week."],
    ["Improve", "Detailed feedback and a clear next step."],
  ] as [string, string][],
  // Add verified facts only, e.g. { label: "Years teaching IELTS", value: "10+" }
  stats: [] as { label: string; value: string }[],
  faqs: [
    {
      q: "Which IELTS modules do you teach?",
      a: "All four: Listening, Reading, Writing and Speaking, for both Academic and General Training.",
    },
    {
      q: "Can I get one-to-one guidance?",
      a: "Yes. Our Online Private Batch is designed for personal, one-to-one sessions.",
    },
    {
      q: "How do I choose the right course?",
      a: "Message us on WhatsApp with your current level and target band. We will suggest the best batch.",
    },
  ],
};
