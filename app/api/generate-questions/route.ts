import { NextRequest, NextResponse } from "next/server";
import { generateStructured } from "@/lib/ai";
import { GenerateQuestionsSchema } from "@/lib/schemas";
import {
  buildGenerateQuestionsSystemPrompt,
  buildGenerateQuestionsPrompt,
} from "@/lib/prompts/generateQuestions";
import { Language } from "@/lib/i18n";

const MAX_INPUT_CHARS = 15000;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const cvText: string = typeof body.cvText === "string" ? body.cvText : "";
  const jdText: string = typeof body.jdText === "string" ? body.jdText : "";
  const language: Language = body.language === "en" ? "en" : "vi";

  if (!cvText.trim() || !jdText.trim()) {
    return NextResponse.json(
      { error: "Both CV text and job description text are required." },
      { status: 400 }
    );
  }

  if (cvText.length + jdText.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      {
        error: `Combined CV and job description text is too long (max ${MAX_INPUT_CHARS} characters). Please trim it down.`,
      },
      { status: 400 }
    );
  }

  try {
    const result = await generateStructured({
      systemInstruction: buildGenerateQuestionsSystemPrompt(language),
      prompt: buildGenerateQuestionsPrompt(cvText, jdText),
      schema: GenerateQuestionsSchema,
      maxOutputTokens: 6000,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate questions." }, { status: 502 });
  }
}
