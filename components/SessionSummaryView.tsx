"use client";

import { SessionSummaryResult } from "@/lib/schemas";
import { useLanguage } from "@/components/LanguageProvider";
import { SPEECH_LANG } from "@/lib/i18n";
import { speak, isSpeechSynthesisSupported } from "@/lib/speak";

export default function SessionSummaryView({ summary }: { summary: SessionSummaryResult }) {
  const { t, language } = useLanguage();
  const speechLang = SPEECH_LANG[language];

  return (
    <div className="w-full max-w-2xl flex flex-col gap-6">
      <div className="flex flex-col items-center gap-1 bg-card border border-border rounded-2xl py-8 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="font-serif text-5xl text-accent">{summary.overall_score}/10</span>
          {isSpeechSynthesisSupported() && (
            <button
              onClick={() => speak(summary.summary_narrative, speechLang)}
              className="text-xl"
              aria-label={t("speakQuestion")}
            >
              🔊
            </button>
          )}
        </div>
        <span className="text-sm text-muted">{t("overallScoreLabel")}</span>
      </div>

      <div className="flex gap-6 justify-center text-sm flex-wrap">
        <span className="rounded-full bg-card border border-border px-4 py-1.5">
          {t("behavioralScoreLabel")}: {summary.category_scores.behavioral}/10
        </span>
        <span className="rounded-full bg-card border border-border px-4 py-1.5">
          {t("technicalScoreLabel")}: {summary.category_scores.technical}/10
        </span>
        {summary.category_scores.role_specific !== undefined && (
          <span className="rounded-full bg-card border border-border px-4 py-1.5">
            {t("roleSpecificScoreLabel")}: {summary.category_scores.role_specific}/10
          </span>
        )}
      </div>

      <p className="text-sm leading-relaxed text-center text-muted">{summary.summary_narrative}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="text-sm font-medium mb-2 text-success">{t("keyStrengthsLabel")}</h3>
          <ul className="list-disc list-inside text-sm space-y-1">
            {summary.key_strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="text-sm font-medium mb-2 text-danger">{t("improvementThemesLabel")}</h3>
          <ul className="list-disc list-inside text-sm space-y-1">
            {summary.key_improvement_themes.map((theme, i) => (
              <li key={i}>{theme}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="text-sm font-medium mb-2">{t("focusAreasLabel")}</h3>
        <ul className="list-disc list-inside text-sm space-y-1">
          {summary.recommended_focus_areas.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
