"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { loadIeltsSession, saveIeltsSession } from "@/lib/ielts/sessionStorage";
import { IeltsSession } from "@/lib/ielts/schemas";
import { fetchScoring } from "@/lib/ielts/api";
import { appendIeltsHistory } from "@/lib/ielts/history";
import { useLanguage } from "@/components/LanguageProvider";
import ScoreReport from "@/components/ielts/ScoreReport";

export default function IeltsSummaryPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { t } = useLanguage();

  const [session, setSession] = useState<IeltsSession | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Bumped by the retry button to re-run the fetch effect below after a
  // failure — the effect's other deps (`session`/`sessionId`) don't change
  // on their own after an error, so nothing else would ever retrigger it.
  const [retryToken, setRetryToken] = useState(0);
  // Guards against firing fetchScoring twice for the same session — a ref
  // (not the `loading` state) so it also survives React Strict Mode's
  // synchronous double-invoke of effects in development.
  const scoringFetchStartedRef = useRef(false);

  useEffect(() => {
    // sessionStorage is only available client-side; this is a one-time read on
    // mount/param change, not a reactive subscription to external mutations.
    const loaded = loadIeltsSession(sessionId);
    if (!loaded) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNotFound(true);
      return;
    }
    setSession(loaded);
  }, [sessionId]);

  useEffect(() => {
    if (!session || session.scoring || scoringFetchStartedRef.current) return;
    if (!session.cueCard || session.part2Answer === null) {
      // Summary opened before the test was actually finished (e.g. a
      // bookmarked/shared link, or browser back/forward) — send them back
      // to resume rather than showing a permanently blank page.
      router.push(`/ielts/${sessionId}`);
      return;
    }

    scoringFetchStartedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    fetchScoring({
      part1Turns: session.part1Turns,
      cueCard: session.cueCard,
      part2Answer: session.part2Answer,
      part2SpeechMetrics: session.part2SpeechMetrics,
      part3Turns: session.part3Turns,
      language: session.uiLanguage,
      recentAverageBand: session.recentAverageBand,
    })
      .then((scoring) => {
        const updated: IeltsSession = { ...session, scoring };
        saveIeltsSession(sessionId, updated);
        setSession(updated);
        appendIeltsHistory(scoring, Date.now());
      })
      .catch((err) => {
        console.error(err);
        scoringFetchStartedRef.current = false;
        setError(t("errorGeneric"));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, sessionId, retryToken]);

  if (notFound) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-6">
        <p className="text-sm text-muted">{t("sessionNotFound")}</p>
        <button
          onClick={() => router.push("/ielts")}
          className="rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-6 py-3 text-sm font-medium transition-colors"
        >
          {t("startNewSessionButton")}
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-16 gap-8">
      <h1 className="font-serif text-3xl">{t("ieltsScoreTitle")}</h1>

      {loading && <p className="text-sm text-muted">{t("ieltsGeneratingScore")}</p>}
      {error && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-danger">{error}</p>
          <button
            onClick={() => setRetryToken((n) => n + 1)}
            className="rounded-full border border-border hover:border-accent/40 hover:text-accent px-6 py-3 text-sm font-medium transition-colors"
          >
            {t("retryButton")}
          </button>
        </div>
      )}
      {session?.scoring && <ScoreReport scoring={session.scoring} />}

      {session?.scoring && (
        <button
          onClick={() => router.push("/ielts")}
          className="rounded-full border border-border hover:border-accent/40 hover:text-accent px-6 py-3 text-sm font-medium transition-colors"
        >
          {t("ieltsStartAnotherButton")}
        </button>
      )}
    </main>
  );
}
