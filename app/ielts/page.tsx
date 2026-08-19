"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { saveIeltsSession } from "@/lib/ielts/sessionStorage";
import { IeltsLevel, IELTS_CRITERION_LABELS } from "@/lib/ielts/schemas";
import {
  loadIeltsHistory,
  getRecentAverageBand,
  getWeakestCriterion,
  IeltsHistoryEntry,
} from "@/lib/ielts/history";

const LEVELS: Array<{ value: IeltsLevel; labelKey: "ieltsLevelBeginner" | "ieltsLevelIntermediate" | "ieltsLevelAdvanced" | "ieltsLevelAuto" }> = [
  { value: "beginner", labelKey: "ieltsLevelBeginner" },
  { value: "intermediate", labelKey: "ieltsLevelIntermediate" },
  { value: "advanced", labelKey: "ieltsLevelAdvanced" },
  { value: "auto", labelKey: "ieltsLevelAuto" },
];

export default function IeltsIntroPage() {
  const { t, language } = useLanguage();
  const router = useRouter();
  const [level, setLevel] = useState<IeltsLevel>("auto");
  const [history, setHistory] = useState<IeltsHistoryEntry[]>([]);

  useEffect(() => {
    // localStorage is only available client-side; this is a one-time read on
    // mount, not a reactive subscription to external mutations.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHistory(loadIeltsHistory());
  }, []);

  const recentAverageBand = getRecentAverageBand(history);
  const weakestCriterion = getWeakestCriterion(history);

  function handleStart() {
    const sessionId = crypto.randomUUID();
    saveIeltsSession(sessionId, {
      uiLanguage: language,
      level,
      weakestCriterion,
      recentAverageBand,
      part1Turns: [],
      cueCard: null,
      part2Started: false,
      part2Answer: null,
      part2SpeechMetrics: null,
      part3Turns: [],
    });
    router.push(`/ielts/${sessionId}`);
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6 py-16 gap-6">
      <Link href="/" className="self-start text-sm text-muted hover:text-accent transition-colors">
        {t("backToHome")}
      </Link>
      <h1 className="font-serif text-3xl max-w-xl">{t("ieltsIntroTitle")}</h1>
      <p className="text-sm text-muted max-w-xl leading-relaxed">{t("ieltsIntroSubtitle")}</p>
      <p className="text-xs text-muted max-w-md">{t("ieltsIntroDisclaimer")}</p>

      {recentAverageBand !== null && weakestCriterion && (
        <p className="text-xs text-accent bg-accent/10 rounded-full px-4 py-1.5 max-w-md">
          {t("ieltsHistoryHint", {
            band: recentAverageBand,
            criterion: IELTS_CRITERION_LABELS[weakestCriterion],
          })}
        </p>
      )}

      <div className="flex flex-col gap-2 w-full max-w-sm bg-card border border-border rounded-2xl p-5 shadow-sm">
        <p className="text-sm font-medium">{t("ieltsLevelPickerTitle")}</p>
        <div className="flex flex-col gap-2">
          {LEVELS.map(({ value, labelKey }) => (
            <button
              key={value}
              type="button"
              onClick={() => setLevel(value)}
              className={`rounded-xl border px-4 py-2 text-sm text-left transition-colors ${
                level === value
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-border hover:border-accent/40"
              }`}
            >
              {t(labelKey)}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleStart}
        className="rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-8 py-3 text-sm font-medium transition-colors"
      >
        {t("ieltsStartButton")}
      </button>
    </main>
  );
}
