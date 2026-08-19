"use client";

import { useState } from "react";
import { Question } from "@/lib/schemas";
import { useLanguage } from "@/components/LanguageProvider";
import { SPEECH_LANG } from "@/lib/i18n";
import { speak, isSpeechSynthesisSupported } from "@/lib/speak";
import VoiceAnswerInput from "@/components/VoiceAnswerInput";

const CATEGORY_LABEL_KEYS: Record<Question["category"], "categoryBehavioral" | "categoryTechnical" | "categoryRoleSpecific"> = {
  behavioral: "categoryBehavioral",
  technical: "categoryTechnical",
  role_specific: "categoryRoleSpecific",
};

const DIFFICULTY_LABEL_KEYS: Record<Question["difficulty"], "difficultyEasy" | "difficultyMedium" | "difficultyHard"> = {
  easy: "difficultyEasy",
  medium: "difficultyMedium",
  hard: "difficultyHard",
};

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onSubmit: (answerText: string) => void;
  submitting: boolean;
}

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  onSubmit,
  submitting,
}: QuestionCardProps) {
  const { t, language } = useLanguage();
  const [answer, setAnswer] = useState("");
  const speechLang = SPEECH_LANG[language];

  return (
    <div className="w-full max-w-2xl flex flex-col gap-4 bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="flex items-center gap-2 text-xs text-muted">
        <span className="font-medium text-accent">
          {t("questionOf", { current: questionNumber, total: totalQuestions })}
        </span>
        <span>&middot;</span>
        <span className="rounded-full bg-background px-2 py-0.5 border border-border">
          {t(CATEGORY_LABEL_KEYS[question.category])}
        </span>
        <span className="rounded-full bg-background px-2 py-0.5 border border-border">
          {t(DIFFICULTY_LABEL_KEYS[question.difficulty])}
        </span>
      </div>

      <div className="flex items-start gap-2">
        <h2 className="font-serif text-xl flex-1">{question.text}</h2>
        {isSpeechSynthesisSupported() && (
          <button
            onClick={() => speak(question.text, speechLang)}
            title={t("speakQuestion")}
            className="text-lg shrink-0 mt-0.5"
            aria-label={t("speakQuestion")}
          >
            🔊
          </button>
        )}
      </div>
      <p className="text-xs text-muted italic">{question.rationale}</p>

      <VoiceAnswerInput
        value={answer}
        onChange={setAnswer}
        placeholder={t("answerPlaceholder")}
        lang={speechLang}
      />

      <button
        onClick={() => onSubmit(answer)}
        disabled={submitting || !answer.trim()}
        className="self-start rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-6 py-3 text-sm font-medium disabled:opacity-50 transition-colors"
      >
        {submitting ? t("evaluatingAnswer") : t("submitAnswerButton")}
      </button>
    </div>
  );
}
