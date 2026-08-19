import { z } from "zod";
import { generateStructuredWithGemini } from "./gemini";
import { generateStructuredWithGroq } from "./groq";

// Calls Gemini first; if it fails for any reason (quota, overload, truncation)
// and a Groq key is configured, retries the same call against Groq. This lets
// the app run on the combined free-tier capacity of both providers instead of
// being capped by whichever one is used alone.
export async function generateStructured<T extends z.ZodType>(params: {
  systemInstruction: string;
  prompt: string;
  schema: T;
  maxOutputTokens: number;
  thinkingBudget?: number;
}): Promise<z.infer<T>> {
  try {
    return await generateStructuredWithGemini(params);
  } catch (geminiError) {
    if (!process.env.GROQ_API_KEY) {
      throw geminiError;
    }
    console.error("Gemini call failed, falling back to Groq:", geminiError);
    return await generateStructuredWithGroq(params);
  }
}
