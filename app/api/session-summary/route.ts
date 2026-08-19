import { NextRequest, NextResponse } from "next/server";
import { generateStructured } from "@/lib/ai";
import { SessionSummarySchema } from "@/lib/schemas";
import {
  buildSessionSummarySystemPrompt,
  buildSessionSummaryPrompt,
} from "@/lib/prompts/sessionSummary";
import { Language } from "@/lib/i18n";

interface TranscriptEntry {
  question: string;
  category: string;
  answer: string;
  score: number;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const transcript: TranscriptEntry[] = body.transcript ?? [];
  const language: Language = body.language === "en" ? "en" : "vi";

  if (!Array.isArray(transcript) || transcript.length === 0) {
    return NextResponse.json({ error: "Transcript is required." }, { status: 400 });
  }

  try {
    const result = await generateStructured({
      systemInstruction: buildSessionSummarySystemPrompt(language),
      prompt: buildSessionSummaryPrompt(transcript),
      schema: SessionSummarySchema,
      maxOutputTokens: 4000,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate summary." }, { status: 502 });
  }
}
