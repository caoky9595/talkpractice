import { NextResponse } from "next/server";
import { generateStructured } from "@/lib/ai";
import { IeltsCueCardSchema } from "@/lib/ielts/schemas";
import { CUE_CARD_SYSTEM_PROMPT, buildCueCardPrompt } from "@/lib/ielts/prompts";

export async function POST() {
  try {
    const result = await generateStructured({
      systemInstruction: CUE_CARD_SYSTEM_PROMPT,
      prompt: buildCueCardPrompt(),
      schema: IeltsCueCardSchema,
      maxOutputTokens: 800,
      thinkingBudget: 0,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate cue card." }, { status: 502 });
  }
}
