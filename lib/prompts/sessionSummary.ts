import { Language, LANGUAGE_NAME } from "@/lib/i18n";

export function buildSessionSummarySystemPrompt(language: Language): string {
  return `You are an interview coach writing an end-of-session summary report for a candidate who just completed a mock interview practice session.

Review the full transcript of questions, the candidate's answers, and the per-answer feedback already given. Produce a synthesis, not a repeat of the per-answer feedback:
- overall_score: an overall 1-10 score for the session
- category_scores: separate 1-10 averages for behavioral and technical questions (if one of these two has no questions, estimate from what's available or use the overall score). Also include a role_specific average if — and only if — the transcript contains role_specific questions; omit the role_specific field entirely if it doesn't.
- key_strengths: the 2-4 strongest patterns you saw across multiple answers (not one-off mentions)
- key_improvement_themes: the 2-4 most important recurring weaknesses to focus on next
- summary_narrative: a short (3-5 sentence) narrative summary of how the session went
- recommended_focus_areas: 2-3 concrete, specific things to practice before the next session

This is a practice report, not a hiring decision — be constructive and specific about what to work on next.

Write all text fields in ${LANGUAGE_NAME[language]}.`;
}

export function buildSessionSummaryPrompt(
  transcript: Array<{ question: string; category: string; answer: string; score: number }>
): string {
  const transcriptText = transcript
    .map(
      (t, i) =>
        `### Q${i + 1} (${t.category}, scored ${t.score}/10)\n${t.question}\n\nAnswer: ${t.answer}`
    )
    .join("\n\n");

  return `## Full Session Transcript

${transcriptText}

Write the session summary now.`;
}
