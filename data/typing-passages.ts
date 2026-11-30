// Original practice passages on IELTS-style topics. Plain ASCII so every keyboard can type them.
export type Passage = { id: string; title: string; text: string };

export const passages: Passage[] = [
  {
    id: "urbanisation",
    title: "Urbanisation",
    text: "More people are moving to cities every year, searching for better jobs, schools and healthcare. This growth puts pressure on housing, transport and clean water, so governments must plan carefully for the future.",
  },
  {
    id: "technology",
    title: "Technology and education",
    text: "Technology has changed the way students learn. Online lessons, digital libraries and learning apps allow people to study at any time, although they cannot fully replace the guidance of a good teacher.",
  },
  {
    id: "environment",
    title: "The environment",
    text: "Protecting the environment is a shared responsibility. Individuals can reduce waste and save energy, while companies and governments need to invest in cleaner ways of producing power and moving goods.",
  },
  {
    id: "health",
    title: "Health and lifestyle",
    text: "A balanced diet and regular exercise are essential for good health. Many people now work at desks all day, so taking short walks and sleeping well can make a real difference to energy and concentration.",
  },
  {
    id: "travel",
    title: "Travel and culture",
    text: "Travelling to other countries helps people understand different cultures and ways of life. It can build tolerance and open the mind, but tourism must also respect local communities and natural places.",
  },
  {
    id: "work",
    title: "Work and careers",
    text: "Choosing a career is one of the most important decisions in life. Some people value a high salary, while others prefer flexible hours or meaningful work, and the best choice depends on personal goals.",
  },
];
