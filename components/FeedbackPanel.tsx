"use client";

import { EvaluateAnswerResult } from "@/lib/schemas";
import { useLanguage } from "@/components/LanguageProvider";
import { SPEECH_LANG } from "@/lib/i18n";
import { speak, isSpeechSynthesisSupported } from "@/lib/speak";

interface FeedbackPanelProps {
  feedback: EvaluateAnswerResult;
  onNext: () => void;
  isLastQuestion: boolean;
}

function ScorePill({ score, label }: { score: number; label: string }) {
  const color =
    score >= 8
      ? "bg-success-bg text-success"
      : score >= 5
        ? "bg-warning-bg text-warning"
        : "bg-danger-bg text-danger";
  return (
    <span className={`text-sm font-semibold px-3 py-1 rounded-full ${color}`}>
      {label}: {score}/10
    </span>
  );
}

export default function FeedbackPanel({ feedback, onNext, isLastQuestion }: FeedbackPanelProps) {
  const { t, language } = useLanguage();
  const speechLang = SPEECH_LANG[language];

  function handleSpeak() {
    const parts = [
      feedback.strengths.join(". "),
      feedback.weaknesses.join(". "),
      feedback.suggested_improvement,
    ].filter(Boolean);
    speak(parts.join(". "), speechLang);
  }

  return (
    <div className="w-full max-w-2xl flex flex-col gap-4 bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="font-serif text-lg">{t("feedbackTitle")}</h3>
          {isSpeechSynthesisSupported() && (
            <button onClick={handleSpeak} aria-label={t("speakQuestion")} className="text-base">
              🔊
            </button>
          )}
        </div>
        <ScorePill score={feedback.score} label={t("scoreLabel")} />
      </div>

      {feedback.strengths.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-1 text-success">{t("strengthsLabel")}</h4>
          <ul className="list-disc list-inside text-sm space-y-1">
            {feedback.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {feedback.weaknesses.length > 0 && (
        <div>
          <h4 className="text-sm font-medium mb-1 text-danger">{t("weaknessesLabel")}</h4>
          <ul className="list-disc list-inside text-sm space-y-1">
            {feedback.weaknesses.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {feedback.star_check && (
        <div className="rounded-xl bg-background border border-border p-3">
          <h4 className="text-sm font-medium mb-1">{t("starCheckLabel")}</h4>
          <div className="flex gap-3 text-xs mb-1 flex-wrap">
            {(
              [
                ["situation", "starSituation"],
                ["task", "starTask"],
                ["action", "starAction"],
                ["result", "starResult"],
              ] as const
            ).map(([key, labelKey]) => (
              <span
                key={key}
                className={feedback.star_check![key] ? "text-success" : "text-muted"}
              >
                {feedback.star_check![key] ? "✓" : "✗"} {t(labelKey)}
              </span>
            ))}
          </div>
          <p className="text-sm text-muted">{feedback.star_check.notes}</p>
        </div>
      )}

      <div>
        <h4 className="text-sm font-medium mb-1">{t("suggestedImprovementLabel")}</h4>
        <p className="text-sm">{feedback.suggested_improvement}</p>
      </div>

      <div>
        <h4 className="text-sm font-medium mb-1">{t("idealAnswerLabel")}</h4>
        <p className="text-sm text-muted">{feedback.ideal_answer_sketch}</p>
      </div>

      <button
        onClick={onNext}
        className="self-start rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-6 py-3 text-sm font-medium transition-colors"
      >
        {isLastQuestion ? t("seeSummaryButton") : t("nextQuestionButton")}
      </button>
    </div>
  );
}
