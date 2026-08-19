import { NextRequest, NextResponse } from "next/server";
import { generateStructured } from "@/lib/ai";
import { IeltsNextQuestionSchema, IeltsTurn, IeltsLevel, IeltsCriterionKey } from "@/lib/ielts/schemas";
import {
  buildPart1SystemPrompt,
  buildPart3SystemPrompt,
  buildNextQuestionPrompt,
} from "@/lib/ielts/prompts";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const part: 1 | 3 = body.part === 3 ? 3 : 1;
  const turnsInPart: IeltsTurn[] = body.turnsInPart ?? [];
  const questionNumber: number = body.questionNumber ?? 1;
  const totalQuestions: number = body.totalQuestions ?? 4;
  const cueCardTopic: string | undefined = body.cueCardTopic;
  const level: IeltsLevel = body.level ?? "auto";
  const recentAverageBand: number | null = body.recentAverageBand ?? null;
  const weakestCriterion: IeltsCriterionKey | null = body.weakestCriterion ?? null;

  try {
    const result = await generateStructured({
      systemInstruction:
        part === 1
          ? buildPart1SystemPrompt(level, recentAverageBand)
          : buildPart3SystemPrompt(level, recentAverageBand, weakestCriterion),
      prompt: buildNextQuestionPrompt({ turnsInPart, questionNumber, totalQuestions, cueCardTopic }),
      schema: IeltsNextQuestionSchema,
      maxOutputTokens: 1000,
      // A hard 0 let the model lose track of the conversation and repeat a
      // near-identical question — a small budget lets it check history first.
      thinkingBudget: 512,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate next question." }, { status: 502 });
  }
}
