// Typing-test maths. Pure functions, no UI.

export type CharState = "correct" | "incorrect" | "current" | "pending";

export type TypingStats = {
  /** Net words per minute: only correctly typed characters count (5 characters = 1 word). */
  wpm: number;
  /** Gross words per minute: every typed character counts. */
  grossWpm: number;
  /** Percentage of typed characters that match the target, 0 to 100. */
  accuracy: number;
  correct: number;
  incorrect: number;
  typed: number;
  seconds: number;
};

/** State of every character in the target given what has been typed so far. */
export function charStates(target: string, typed: string): CharState[] {
  return Array.from(target, (ch, i) => {
    if (i < typed.length) return typed[i] === ch ? "correct" : "incorrect";
    return i === typed.length ? "current" : "pending";
  });
}

export function computeStats(target: string, typed: string, seconds: number): TypingStats {
  let correct = 0;
  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === target[i]) correct++;
  }
  const incorrect = typed.length - correct;
  // Avoid absurd WPM in the first fraction of a second.
  const minutes = Math.max(seconds, 1) / 60;
  return {
    wpm: Math.round(correct / 5 / minutes),
    grossWpm: Math.round(typed.length / 5 / minutes),
    accuracy: typed.length === 0 ? 100 : Math.round((correct / typed.length) * 1000) / 10,
    correct,
    incorrect,
    typed: typed.length,
    seconds,
  };
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
