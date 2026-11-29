import { successStories as featured } from "./home";

export type Story = {
  id: string;
  name: string;
  score: number; // overall band
  detail: string;
  image?: string;
  // true = placeholder entry. The card shows an "Example" tag until you replace it
  // with a real student's result and set sample to false (or delete the entry).
  sample?: boolean;
};

// The first three come from the existing home-page data.
const fromHome: Story[] = featured.map((s, i) => ({
  id: `home-${i + 1}`,
  name: s.name,
  score: parseFloat(s.score),
  detail: s.detail,
  image: s.image,
}));

// TODO: replace these placeholders with real student results (name, band, optional photo).
const placeholders: Story[] = [
  { id: "sample-1", name: "Student name", score: 7.5, detail: "Overall IELTS · Academic", sample: true },
  { id: "sample-2", name: "Student name", score: 7.0, detail: "Overall IELTS · General Training", sample: true },
  { id: "sample-3", name: "Student name", score: 8.0, detail: "Overall IELTS · Academic", sample: true },
  { id: "sample-4", name: "Student name", score: 6.5, detail: "Overall IELTS · Academic", sample: true },
  { id: "sample-5", name: "Student name", score: 7.5, detail: "Overall IELTS · Academic", sample: true },
];

export const stories: Story[] = [...fromHome, ...placeholders];
