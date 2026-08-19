import Groq, { APIError } from "groq-sdk";
import { z } from "zod";

export const GROQ_MODEL = "openai/gpt-oss-20b";

// Constructed lazily (not at module load) so importing this file never
// throws when GROQ_API_KEY isn't set — Gemini-only usage must keep working.
let groqClient: Groq | null = null;

function getGroqClient(): Groq | null {
  if (!process.env.GROQ_API_KEY) return null;
  if (!groqClient) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
}

export async function generateStructuredWithGroq<T extends z.ZodType>(params: {
  systemInstruction: string;
  prompt: string;
  schema: T;
  maxOutputTokens: number;
  // gpt-oss models spend part of max_completion_tokens on internal reasoning
  // before writing the JSON, same failure mode as Gemini's thinking budget.
  // Reuse the caller's thinkingBudget hint: 0 -> "low" effort, otherwise "medium".
  thinkingBudget?: number;
}): Promise<z.infer<T>> {
  const groq = getGroqClient();
  if (!groq) {
    throw new Error("GROQ_API_KEY is not configured — cannot use Groq.");
  }

  const jsonSchema = z.toJSONSchema(params.schema) as Record<string, unknown>;
  delete jsonSchema.$schema;

  // gpt-oss occasionally omits a required field despite strict:true, which
  // Groq catches server-side and rejects with json_validate_failed. This is a
  // model flake (observed ~1 in 4 calls), not a schema problem, so retry once.
  const MAX_ATTEMPTS = 2;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await groq.chat.completions.create({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: params.systemInstruction },
          { role: "user", content: params.prompt },
        ],
        max_completion_tokens: params.maxOutputTokens,
        reasoning_effort: params.thinkingBudget === 0 ? "low" : "medium",
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "response",
            strict: true,
            schema: jsonSchema,
          },
        },
      });

      const choice = response.choices[0];
      if (choice?.finish_reason === "length") {
        throw new Error(
          "Groq response was cut off before finishing (hit max_completion_tokens) — increase maxOutputTokens."
        );
      }

      const text = choice?.message?.content;
      if (!text) {
        throw new Error("Groq returned an empty response.");
      }

      return params.schema.parse(JSON.parse(text));
    } catch (err) {
      const isSchemaFlake =
        err instanceof APIError && (err.error as { error?: { code?: string } } | undefined)?.error?.code === "json_validate_failed";
      if (!isSchemaFlake || attempt === MAX_ATTEMPTS) {
        throw err;
      }
    }
  }
  throw new Error("unreachable");
}
