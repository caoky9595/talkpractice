"use client";

import {
  IeltsTurn,
  IeltsCueCard,
  IeltsScoringResult,
  IeltsLevel,
  IeltsCriterionKey,
  SpeechMetrics,
} from "@/lib/ielts/schemas";
import { Language } from "@/lib/i18n";

async function postJson<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error ?? "Something went wrong. Please try again.");
  }
  return res.json() as Promise<T>;
}

export async function fetchNextQuestion(params: {
  part: 1 | 3;
  turnsInPart: IeltsTurn[];
  questionNumber: number;
  totalQuestions: number;
  cueCardTopic?: string;
  level: IeltsLevel;
  recentAverageBand: number | null;
  weakestCriterion: IeltsCriterionKey | null;
}): Promise<{ quickFeedback: string | null; question: string }> {
  return postJson<{ quickFeedback: string | null; question: string }>(
    "/api/ielts/next-question",
    params
  );
}

export async function fetchCueCard(): Promise<IeltsCueCard> {
  return postJson<IeltsCueCard>("/api/ielts/cue-card");
}

export async function fetchScoring(params: {
  part1Turns: IeltsTurn[];
  cueCard: IeltsCueCard;
  part2Answer: string;
  part2SpeechMetrics: SpeechMetrics | null;
  part3Turns: IeltsTurn[];
  language: Language;
  recentAverageBand: number | null;
}): Promise<IeltsScoringResult> {
  return postJson<IeltsScoringResult>("/api/ielts/score", params);
}
