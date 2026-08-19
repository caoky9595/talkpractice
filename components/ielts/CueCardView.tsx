"use client";

import { IeltsCueCard } from "@/lib/ielts/schemas";
import { useLanguage } from "@/components/LanguageProvider";

export default function CueCardView({ cueCard }: { cueCard: IeltsCueCard }) {
  const { t } = useLanguage();

  return (
    <div className="w-full border border-border rounded-2xl p-5 bg-card shadow-sm">
      <p className="font-serif text-lg mb-3">{cueCard.topic}</p>
      <p className="text-xs text-muted mb-1">{t("ieltsCueCardPointsLabel")}</p>
      <ul className="list-disc list-inside text-sm space-y-1">
        {cueCard.points.map((p, i) => (
          <li key={i}>{p}</li>
        ))}
      </ul>
    </div>
  );
}
