// Scoring for the free assessment quiz. Pure functions, no UI.

export type CourseId =
  | "offline-focus"
  | "online-private"
  | "online-pte"
  | "online-spoken"
  | "online-grammar";

export type Skill = "grammar" | "speaking" | "writing";

export type AssessmentCourse = {
  id: CourseId;
  title: string;
  href: string;
  blurb: string;
  bestFor: string;
};

export type AnswerOption = {
  id: string;
  label: string;
  /** Short sentence used in the "why this course" list when this answer pushed the result. */
  summary?: string;
  points: Partial<Record<CourseId, number>>;
  /** Self-reported level, 0 (foundation) to 3 (advanced). Only set on the level question. */
  level?: number;
  /** Skill this answer suggests needs extra attention. */
  weak?: Skill;
};

export type Question = {
  id: string;
  topic: string;
  prompt: string;
  options: AnswerOption[];
};

export type Answers = Record<string, string>;

export type AssessmentResult = {
  top: AssessmentCourse;
  alternatives: AssessmentCourse[];
  reasons: string[];
  levelLabel: string;
  focus: Skill[];
  scores: Record<CourseId, number>;
};

const LEVELS = ["Foundation", "Intermediate", "Upper-intermediate", "Advanced"] as const;

export function evaluate(
  questions: readonly Question[],
  courses: readonly AssessmentCourse[],
  answers: Answers
): AssessmentResult {
  const scores = Object.fromEntries(courses.map((c) => [c.id, 0])) as Record<CourseId, number>;
  const chosen: { option: AnswerOption }[] = [];
  let level = 1;
  const focus = new Set<Skill>();

  for (const q of questions) {
    const option = q.options.find((o) => o.id === answers[q.id]);
    if (!option) continue;
    chosen.push({ option });
    for (const [id, pts] of Object.entries(option.points) as [CourseId, number][]) {
      scores[id] += pts;
    }
    if (option.level !== undefined) level = option.level;
    if (option.weak) focus.add(option.weak);
  }

  // Highest score wins; ties fall back to the order courses are listed in.
  const ranked = courses
    .map((course, index) => ({ course, index, score: scores[course.id] }))
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const top = ranked[0].course;
  const alternatives = ranked
    .slice(1)
    .filter((r) => r.score > 0)
    .slice(0, 2)
    .map((r) => r.course);

  const reasons = chosen
    .filter(({ option }) => (option.points[top.id] ?? 0) >= 2 && option.summary)
    .map(({ option }) => option.summary as string)
    .slice(0, 4);

  return {
    top,
    alternatives,
    reasons,
    levelLabel: LEVELS[Math.min(Math.max(level, 0), LEVELS.length - 1)],
    focus: Array.from(focus),
    scores,
  };
}
