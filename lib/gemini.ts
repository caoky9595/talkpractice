import { GoogleGenAI, FinishReason } from "@google/genai";
import { z } from "zod";

export const genai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const GEMINI_MODEL = "gemini-3.1-flash-lite";

export async function generateStructuredWithGemini<T extends z.ZodType>(params: {
  systemInstruction: string;
  prompt: string;
  schema: T;
  maxOutputTokens: number;
  // Gemini 2.5's internal "thinking" tokens count against maxOutputTokens.
  // For frequent, narrow-schema calls (e.g. per-answer feedback) that don't
  // need deep reasoning, pass 0 to keep the full budget for the JSON output
  // itself and cut latency. Omit to let the model decide (better quality on
  // the larger, once-per-session calls).
  thinkingBudget?: number;
}): Promise<z.infer<T>> {
  const response = await genai.models.generateContent({
    model: GEMINI_MODEL,
    contents: params.prompt,
    config: {
      systemInstruction: params.systemInstruction,
      responseMimeType: "application/json",
      responseJsonSchema: z.toJSONSchema(params.schema),
      maxOutputTokens: params.maxOutputTokens,
      thinkingConfig:
        params.thinkingBudget !== undefined ? { thinkingBudget: params.thinkingBudget } : undefined,
    },
  });

  if (response.candidates?.[0]?.finishReason === FinishReason.MAX_TOKENS) {
    throw new Error(
      "Gemini response was cut off before finishing (hit maxOutputTokens) — increase maxOutputTokens or reduce thinkingBudget."
    );
  }

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  return params.schema.parse(JSON.parse(text));
}
