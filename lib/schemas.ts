import { z } from "zod";
import { Language } from "@/lib/i18n";

export const QuestionSchema = z.object({
  category: z.enum(["behavioral", "technical", "role_specific"]),
  text: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  rationale: z.string(),
});

export const GenerateQuestionsSchema = z.object({
  questions: z.array(QuestionSchema).min(4).max(10),
});

export const StarCheckSchema = z.object({
  situation: z.boolean(),
  task: z.boolean(),
  action: z.boolean(),
  result: z.boolean(),
  notes: z.string(),
});

export const EvaluateAnswerSchema = z.object({
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  suggested_improvement: z.string(),
  star_check: StarCheckSchema.nullable(),
  score: z.number().min(1).max(10),
  ideal_answer_sketch: z.string(),
});

export const SessionSummarySchema = z.object({
  overall_score: z.number().min(1).max(10),
  category_scores: z.object({
    behavioral: z.number().min(1).max(10),
    technical: z.number().min(1).max(10),
    // Omitted when the session had no role_specific questions.
    role_specific: z.number().min(1).max(10).optional(),
  }),
  key_strengths: z.array(z.string()),
  key_improvement_themes: z.array(z.string()),
  summary_narrative: z.string(),
  recommended_focus_areas: z.array(z.string()),
});

export type Question = z.infer<typeof QuestionSchema>;
export type GenerateQuestionsResult = z.infer<typeof GenerateQuestionsSchema>;
export type EvaluateAnswerResult = z.infer<typeof EvaluateAnswerSchema>;
export type SessionSummaryResult = z.infer<typeof SessionSummarySchema>;

export interface AnsweredQuestion {
  question: Question;
  answer: string;
  feedback: EvaluateAnswerResult;
}

export interface PracticeSession {
  cvText: string;
  jdText: string;
  language: Language;
  questions: Question[];
  answered: AnsweredQuestion[];
  summary?: SessionSummaryResult;
}
