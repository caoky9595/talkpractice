import { NextRequest, NextResponse } from "next/server";
import { generateStructured } from "@/lib/ai";
import { EvaluateAnswerSchema } from "@/lib/schemas";
import {
  buildEvaluateAnswerSystemPrompt,
  buildEvaluateAnswerPrompt,
} from "@/lib/prompts/evaluateAnswer";
import { Language } from "@/lib/i18n";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const questionText: string = typeof body.questionText === "string" ? body.questionText : "";
  const category: string = typeof body.category === "string" ? body.category : "";
  const answerText: string = typeof body.answerText === "string" ? body.answerText : "";
  const language: Language = body.language === "en" ? "en" : "vi";

  if (!questionText.trim() || !answerText.trim()) {
    return NextResponse.json(
      { error: "Question and answer text are required." },
      { status: 400 }
    );
  }

  try {
    const result = await generateStructured({
      systemInstruction: buildEvaluateAnswerSystemPrompt(language),
      prompt: buildEvaluateAnswerPrompt(questionText, category, answerText),
      schema: EvaluateAnswerSchema,
      maxOutputTokens: 2000,
      // A hard 0 caused the model to skip planning and emit fragmented
      // strengths/weaknesses (one sentence split across several array
      // entries) — a small budget keeps latency low while still letting it
      // plan the list before writing.
      thinkingBudget: 512,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to evaluate answer." }, { status: 502 });
  }
}
