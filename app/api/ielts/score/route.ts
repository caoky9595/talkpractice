import { NextRequest, NextResponse } from "next/server";
import { generateStructured } from "@/lib/ai";
import { IeltsScoringSchema, IeltsCueCard, IeltsTurn, SpeechMetrics } from "@/lib/ielts/schemas";
import { buildScoringSystemPrompt, buildScoringPrompt } from "@/lib/ielts/prompts";
import { Language } from "@/lib/i18n";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const part1Turns: IeltsTurn[] = body.part1Turns ?? [];
  const cueCard: IeltsCueCard | null = body.cueCard ?? null;
  const part2Answer: string = typeof body.part2Answer === "string" ? body.part2Answer : "";
  const part2SpeechMetrics: SpeechMetrics | null = body.part2SpeechMetrics ?? null;
  const part3Turns: IeltsTurn[] = body.part3Turns ?? [];
  const language: Language = body.language === "en" ? "en" : "vi";
  const recentAverageBand: number | null = body.recentAverageBand ?? null;

  if (!cueCard || !part2Answer.trim() || part1Turns.length === 0 || part3Turns.length === 0) {
    return NextResponse.json({ error: "Incomplete transcript." }, { status: 400 });
  }

  try {
    const result = await generateStructured({
      systemInstruction: buildScoringSystemPrompt(language, recentAverageBand),
      prompt: buildScoringPrompt({ part1Turns, cueCard, part2Answer, part2SpeechMetrics, part3Turns }),
      schema: IeltsScoringSchema,
      maxOutputTokens: 5000,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to score the test." }, { status: 502 });
  }
}
