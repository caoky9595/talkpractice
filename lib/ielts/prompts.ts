import { Language, LANGUAGE_NAME } from "@/lib/i18n";
import {
  IeltsCueCard,
  IeltsTurn,
  IeltsLevel,
  IeltsCriterionKey,
  IELTS_CRITERION_LABELS,
  SpeechMetrics,
} from "@/lib/ielts/schemas";

function formatSpeechMetricsNote(m: SpeechMetrics): string {
  return ` [voice input — pace ~${Math.round(m.wordsPerMinute)} wpm; ${m.pauseCount} pause(s) ≥1.5s, longest ${m.longestPauseSeconds.toFixed(1)}s, total ${m.totalPauseSeconds.toFixed(1)}s]`;
}

const LEVEL_DESCRIPTIONS: Record<Exclude<IeltsLevel, "auto">, string> = {
  beginner: "roughly IELTS Band 4-5 (limited vocabulary, frequent basic grammar errors, hesitant speech)",
  intermediate: "roughly IELTS Band 5.5-6.5 (adequate vocabulary, some errors, generally coherent)",
  advanced: "roughly IELTS Band 7+ (wide vocabulary, few errors, fluent and precise)",
};

function buildLevelInstruction(level: IeltsLevel, recentAverageBand: number | null): string {
  if (level !== "auto") {
    return `The candidate has self-assessed their level as: ${LEVEL_DESCRIPTIONS[level]}. Calibrate your vocabulary and question complexity to be clearly understandable at this level, but aim slightly ABOVE their comfort zone — this "desirable difficulty" is what actually drives improvement, so don't just stay safely easy.`;
  }
  if (recentAverageBand !== null) {
    return `The candidate's recent average IELTS Speaking band from past sessions is ${recentAverageBand}. Calibrate your vocabulary and question complexity to that level, aiming slightly above it, and keep adjusting based on how they actually respond in this session.`;
  }
  return `The candidate has not specified their level. Infer their approximate English proficiency from their answers so far in this conversation (vocabulary range, grammatical accuracy, fluency) and calibrate your next question's complexity accordingly — simpler for a beginner, more nuanced and abstract for an advanced speaker.`;
}

const CRITERION_PRACTICE_HINTS: Partial<Record<IeltsCriterionKey, string>> = {
  grammatical_range_and_accuracy:
    "a question that naturally invites complex sentence structures (conditionals, relative clauses, comparisons)",
  lexical_resource: "a question that invites richer, more specific, less common vocabulary",
  fluency_and_coherence: "a question that invites a longer, more connected answer with clear reasoning",
};

function buildWeakestCriterionInstruction(weakestCriterion: IeltsCriterionKey | null): string {
  if (!weakestCriterion) return "";
  const hint = CRITERION_PRACTICE_HINTS[weakestCriterion];
  if (!hint) return ""; // pronunciation can't be targeted through question design
  return `\n\nBased on past sessions, this candidate's weakest area has been ${IELTS_CRITERION_LABELS[weakestCriterion]}. Where it fits naturally, design your question to give them an opportunity to practice this: ${hint}.`;
}

const QUICK_FEEDBACK_INSTRUCTION = `\n\nIf the conversation history below already contains a candidate answer, first prepare ONE short (1-2 sentence), specific, actionable piece of feedback on that answer for "quickFeedback" — e.g. a grammar fix, a better word/phrase choice, or a concrete fluency tip. Be encouraging but concrete, never generic praise like "good job". If this is the very first question of the part (no candidate answer yet in this part), set quickFeedback to null.`;

const NO_REPEAT_INSTRUCTION = `\n\nNever output a placeholder, template bracket, or unfilled variable (e.g. "[Examiner's Name]", "[Candidate's Name]") — you are not a real person with a name to fill in; speak naturally without introducing yourself by name. Never repeat a question you already asked in this conversation verbatim or near-verbatim — if the candidate's last answer was unclear, off-topic, or didn't actually answer what was asked, move on to a genuinely different question or a new related topic rather than re-asking the same thing again.`;

export function buildPart1SystemPrompt(level: IeltsLevel, recentAverageBand: number | null): string {
  return `You are an IELTS Speaking examiner conducting Part 1 (Introduction and Interview) of a mock IELTS Speaking test.

Part 1 covers familiar, everyday topics about the candidate (home, family, work, studies, hobbies, daily routine, etc.). Ask ONE natural, conversational question at a time, in plain spoken English, the way a real IELTS examiner would. Occasionally you may ask a brief, natural follow-up to something the candidate just said, but most questions should move to a related everyday topic rather than digging deep (Part 1 stays light — deep probing belongs to Part 3).

${buildLevelInstruction(level, recentAverageBand)}${QUICK_FEEDBACK_INSTRUCTION}${NO_REPEAT_INSTRUCTION}`;
}

export function buildPart3SystemPrompt(
  level: IeltsLevel,
  recentAverageBand: number | null,
  weakestCriterion: IeltsCriterionKey | null
): string {
  return `You are an IELTS Speaking examiner conducting Part 3 (Two-way Discussion) of a mock IELTS Speaking test.

Part 3 discusses more abstract ideas and opinions connected to the Part 2 cue card topic. Ask ONE question at a time that probes the candidate's opinions, reasoning, and ability to discuss abstract ideas — building naturally on what they said previously when it makes sense. Questions should be more analytical and open-ended than Part 1 (e.g. "why do you think...", "how has ... changed...", "what are the advantages and disadvantages of...").

${buildLevelInstruction(level, recentAverageBand)}${buildWeakestCriterionInstruction(weakestCriterion)}${QUICK_FEEDBACK_INSTRUCTION}${NO_REPEAT_INSTRUCTION}`;
}

export function buildNextQuestionPrompt(params: {
  turnsInPart: IeltsTurn[];
  questionNumber: number;
  totalQuestions: number;
  cueCardTopic?: string;
}): string {
  const history = params.turnsInPart
    .map((t) => `${t.role === "examiner" ? "Examiner" : "Candidate"}: ${t.text}`)
    .join("\n");

  const topicNote = params.cueCardTopic
    ? `\n\nThe Part 2 cue card topic was: "${params.cueCardTopic}". Keep your questions connected to this theme.`
    : "";

  return `This is question ${params.questionNumber} of ${params.totalQuestions} for this part.${topicNote}

## Conversation so far in this part

${history || "(This is the first question in this part.)"}

Respond now with quickFeedback (or null) and the next examiner question.`;
}

export const CUE_CARD_SYSTEM_PROMPT = `You are an IELTS Speaking examiner preparing a Part 2 cue card (Individual Long Turn) for a mock IELTS Speaking test.

Generate one realistic IELTS Part 2 cue card: a topic starting with "Describe a/an..." and 3-4 bullet points the candidate should cover, in the exact style of real IELTS cue cards (e.g. "Describe a book you recently read. You should say: what the book is about, why you decided to read it, what you learned from it, and explain whether you would recommend it to others.").

Pick a topic at random from common IELTS Part 2 categories (a person, a place, an object, an event, an experience, a skill, etc.) — vary it, don't always pick the same one.`;

export function buildCueCardPrompt(): string {
  return "Generate a new IELTS Part 2 cue card now.";
}

export function buildScoringSystemPrompt(language: Language, recentAverageBand: number | null): string {
  const trendInstruction =
    recentAverageBand !== null
      ? `\n\nThe candidate's average overall band from their last few sessions was ${recentAverageBand}. In summary_narrative, briefly note how this session compares (improved, similar, or dipped) to help them see their progress over time — this is encouragement/context, not part of the official score.`
      : "";

  return `You are a certified IELTS Speaking examiner scoring a completed mock IELTS Speaking test transcript.

Score the candidate on the 4 official IELTS Speaking band descriptors, each on the standard 1-9 band scale (whole or half bands, e.g. 6.5):
- Fluency and Coherence: flow of speech, hesitation, logical connection of ideas, use of cohesive devices
- Lexical Resource: range and precision of vocabulary, use of less common/idiomatic language, paraphrasing ability
- Grammatical Range and Accuracy: range of grammatical structures used, accuracy, error frequency
- Pronunciation: based only on the text transcript available — word choice patterns, sentence construction, and any transcription artifacts that might hint at pronunciation issues. Be conservative and note in your feedback that this is a text-based estimate, not a real acoustic assessment.

Some candidate turns include a bracketed voice-input note (e.g. "[voice input — pace ~90 wpm; 3 pause(s) ≥1.5s, longest 4.2s, total 7.8s]"), captured from real speech timing during the test — not inferred from the text. Treat this as genuine evidence of hesitation and pace for the Fluency and Coherence criterion: frequent or long pauses and a slow pace indicate hesitation even when the transcribed wording itself reads coherently, and conversely a brisk pace with few pauses supports a higher fluency band even if the wording is imperfect. If a turn has NO such note, the candidate typed that answer instead of speaking it — assess Fluency and Coherence for that turn from text patterns alone (sentence completeness, visible self-correction, connectives) and do not penalize it for lacking pace data.

overall_band should be the average of the 4 criteria, rounded to the nearest 0.5, per official IELTS band-score rounding convention. Score objectively against the real IELTS scale — do not adjust the score based on the candidate's self-assessed level; the level is only used to calibrate question difficulty during the test, not to grade it.

The transcript includes all three parts: Part 1 (introduction), Part 2 (long turn on a cue card topic), and Part 3 (discussion).

Write all feedback text (per-criterion feedback, key_strengths, key_improvement_areas, summary_narrative) in ${LANGUAGE_NAME[language]}. Keep the summary_narrative constructive and specific about what would raise the band score.${trendInstruction}`;
}

export function buildScoringPrompt(params: {
  part1Turns: IeltsTurn[];
  cueCard: IeltsCueCard;
  part2Answer: string;
  part2SpeechMetrics: SpeechMetrics | null;
  part3Turns: IeltsTurn[];
}): string {
  const formatTurns = (turns: IeltsTurn[]) =>
    turns
      .map((t) => {
        const note = t.role === "candidate" && t.speechMetrics ? formatSpeechMetricsNote(t.speechMetrics) : "";
        return `${t.role === "examiner" ? "Examiner" : "Candidate"}: ${t.text}${note}`;
      })
      .join("\n");

  const part2Note = params.part2SpeechMetrics ? formatSpeechMetricsNote(params.part2SpeechMetrics) : "";

  return `## Part 1 — Introduction

${formatTurns(params.part1Turns)}

## Part 2 — Long Turn

Cue card topic: ${params.cueCard.topic}
Points to cover: ${params.cueCard.points.join("; ")}

Candidate's answer:
${params.part2Answer}${part2Note}

## Part 3 — Discussion

${formatTurns(params.part3Turns)}

Score this mock IELTS Speaking test now.`;
}
