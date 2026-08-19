"use client";

import { IeltsScoringResult, IELTS_CRITERION_KEYS, IELTS_CRITERION_LABELS } from "@/lib/ielts/schemas";
import { useLanguage } from "@/components/LanguageProvider";

const CRITERIA = IELTS_CRITERION_KEYS.map((key) => ({ key, label: IELTS_CRITERION_LABELS[key] }));

function BandPill({ band }: { band: number }) {
  const color = band >= 7 ? "bg-success-bg text-success" : band >= 5 ? "bg-warning-bg text-warning" : "bg-danger-bg text-danger";
  return <span className={`text-sm font-semibold px-3 py-1 rounded-full ${color}`}>{band}</span>;
}

export default function ScoreReport({ scoring }: { scoring: IeltsScoringResult }) {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-2xl flex flex-col gap-6">
      <div className="flex flex-col items-center gap-1 bg-card border border-border rounded-2xl py-8 shadow-sm">
        <span className="font-serif text-5xl text-accent">{scoring.overall_band}</span>
        <span className="text-sm text-muted">{t("ieltsOverallBandLabel")}</span>
      </div>

      <div className="flex flex-col gap-3">
        {CRITERIA.map(({ key, label }) => (
          <div key={key} className="bg-card border border-border rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium">{label}</span>
              <BandPill band={scoring.criteria[key].band} />
            </div>
            <p className="text-sm text-muted">{scoring.criteria[key].feedback}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted italic">{t("ieltsPronunciationCaveat")}</p>

      <p className="text-sm leading-relaxed text-center text-muted">{scoring.summary_narrative}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="text-sm font-medium mb-2 text-success">{t("ieltsKeyStrengthsLabel")}</h3>
          <ul className="list-disc list-inside text-sm space-y-1">
            {scoring.key_strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="bg-card border border-border rounded-2xl p-5">
          <h3 className="text-sm font-medium mb-2 text-danger">{t("ieltsKeyImprovementLabel")}</h3>
          <ul className="list-disc list-inside text-sm space-y-1">
            {scoring.key_improvement_areas.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
