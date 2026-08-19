import { z } from "zod";
import { Language } from "@/lib/i18n";

export type IeltsPart = 1 | 2 | 3;

export type IeltsLevel = "beginner" | "intermediate" | "advanced" | "auto";

// Real speech-timing signal captured client-side from the Web Speech API
// while the candidate used voice input — pace and hesitation pauses, as
// opposed to inferring "fluency" from text content alone.
export const SpeechMetricsSchema = z.object({
  wordCount: z.number(),
  activeDurationSeconds: z.number(),
  wordsPerMinute: z.number(),
  pauseCount: z.number(),
  longestPauseSeconds: z.number(),
  totalPauseSeconds: z.number(),
});
export type SpeechMetrics = z.infer<typeof SpeechMetricsSchema>;

export const IeltsTurnSchema = z.object({
  role: z.enum(["examiner", "candidate"]),
  text: z.string(),
  // Feedback about this specific answer (candidate turns only), generated
  // alongside the next examiner question so it costs no extra API call.
  quickFeedback: z.string().nullable().optional(),
  // Null/absent if the candidate typed this turn instead of speaking it.
  speechMetrics: SpeechMetricsSchema.nullable().optional(),
});
export type IeltsTurn = z.infer<typeof IeltsTurnSchema>;

export const IeltsCueCardSchema = z.object({
  topic: z.string(),
  points: z.array(z.string()).min(3).max(5),
});
export type IeltsCueCard = z.infer<typeof IeltsCueCardSchema>;

export const IeltsNextQuestionSchema = z.object({
  quickFeedback: z.string().nullable(),
  question: z.string(),
});
export type IeltsNextQuestionResult = z.infer<typeof IeltsNextQuestionSchema>;

const IeltsCriterionSchema = z.object({
  band: z.number().min(1).max(9),
  feedback: z.string(),
});

export const IELTS_CRITERION_KEYS = [
  "fluency_and_coherence",
  "lexical_resource",
  "grammatical_range_and_accuracy",
  "pronunciation",
] as const;
export type IeltsCriterionKey = (typeof IELTS_CRITERION_KEYS)[number];

// Official IELTS band descriptor names — kept in English regardless of UI
// language, matching how they're referred to internationally (like "STAR").
export const IELTS_CRITERION_LABELS: Record<IeltsCriterionKey, string> = {
  fluency_and_coherence: "Fluency and Coherence",
  lexical_resource: "Lexical Resource",
  grammatical_range_and_accuracy: "Grammatical Range and Accuracy",
  pronunciation: "Pronunciation",
};

export const IeltsScoringSchema = z.object({
  overall_band: z.number().min(1).max(9),
  criteria: z.object({
    fluency_and_coherence: IeltsCriterionSchema,
    lexical_resource: IeltsCriterionSchema,
    grammatical_range_and_accuracy: IeltsCriterionSchema,
    pronunciation: IeltsCriterionSchema,
  }),
  key_strengths: z.array(z.string()),
  key_improvement_areas: z.array(z.string()),
  summary_narrative: z.string(),
});
export type IeltsScoringResult = z.infer<typeof IeltsScoringSchema>;

export const PART1_QUESTION_COUNT = 4;
export const PART3_QUESTION_COUNT = 4;

export interface IeltsSession {
  uiLanguage: Language;
  level: IeltsLevel;
  weakestCriterion: IeltsCriterionKey | null;
  recentAverageBand: number | null;
  part1Turns: IeltsTurn[];
  cueCard: IeltsCueCard | null;
  part2Started: boolean;
  part2Answer: string | null;
  part2SpeechMetrics: SpeechMetrics | null;
  part3Turns: IeltsTurn[];
  scoring?: IeltsScoringResult;
}

export type IeltsStage =
  | "part1_awaiting_question"
  | "part1_answering"
  | "part2_loading_cue_card"
  | "part2_prep"
  | "part2_speaking"
  | "part3_awaiting_question"
  | "part3_answering"
  | "done";

function countExaminerTurns(turns: IeltsTurn[]): number {
  return turns.filter((t) => t.role === "examiner").length;
}

function lastTurn(turns: IeltsTurn[]): IeltsTurn | undefined {
  return turns[turns.length - 1];
}

export function getIeltsStage(session: IeltsSession): IeltsStage {
  const part1ExaminerCount = countExaminerTurns(session.part1Turns);

  if (part1ExaminerCount < PART1_QUESTION_COUNT) {
    const last = lastTurn(session.part1Turns);
    return !last || last.role === "candidate" ? "part1_awaiting_question" : "part1_answering";
  }
  if (lastTurn(session.part1Turns)?.role !== "candidate") {
    return "part1_answering";
  }

  if (!session.cueCard) return "part2_loading_cue_card";
  if (!session.part2Started) return "part2_prep";
  if (session.part2Answer === null) return "part2_speaking";

  const part3ExaminerCount = countExaminerTurns(session.part3Turns);
  if (part3ExaminerCount < PART3_QUESTION_COUNT) {
    const last = lastTurn(session.part3Turns);
    return !last || last.role === "candidate" ? "part3_awaiting_question" : "part3_answering";
  }
  if (lastTurn(session.part3Turns)?.role !== "candidate") {
    return "part3_answering";
  }

  return "done";
}
