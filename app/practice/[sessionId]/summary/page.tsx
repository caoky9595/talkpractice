"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { loadSession, saveSession } from "@/lib/sessionStorage";
import { PracticeSession, SessionSummaryResult } from "@/lib/schemas";
import SessionSummaryView from "@/components/SessionSummaryView";
import { useLanguage } from "@/components/LanguageProvider";

export default function SessionSummaryPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { t } = useLanguage();

  const [session, setSession] = useState<PracticeSession | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Bumped by the retry button to re-run the fetch effect below after a
  // failure — the effect's other deps (`session`/`sessionId`) don't change
  // on their own after an error, so nothing else would ever retrigger it.
  const [retryToken, setRetryToken] = useState(0);
  // Guards against firing the summary request twice for the same session — a
  // ref (not the `loading` state) so it also survives React Strict Mode's
  // synchronous double-invoke of effects in development.
  const summaryFetchStartedRef = useRef(false);

  useEffect(() => {
    // sessionStorage is only available client-side; this is a one-time read on
    // mount/param change, not a reactive subscription to external mutations.
    const loaded = loadSession(sessionId);
    if (!loaded) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNotFound(true);
      return;
    }
    setSession(loaded);
  }, [sessionId]);

  useEffect(() => {
    if (!session || session.summary || summaryFetchStartedRef.current) return;
    if (session.answered.length === 0) {
      // Summary opened before any question was answered (e.g. a
      // bookmarked/shared link, or browser back/forward) — send them back
      // to resume rather than showing a permanently blank page.
      router.push(`/practice/${sessionId}`);
      return;
    }

    summaryFetchStartedRef.current = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);

    fetch("/api/session-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transcript: session.answered.map((a) => ({
          question: a.question.text,
          category: a.question.category,
          answer: a.answer,
          score: a.feedback.score,
        })),
        language: session.language,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? t("errorGeneric"));
        }
        return res.json() as Promise<SessionSummaryResult>;
      })
      .then((summary) => {
        const updated: PracticeSession = { ...session, summary };
        saveSession(sessionId, updated);
        setSession(updated);
      })
      .catch((err) => {
        console.error(err);
        summaryFetchStartedRef.current = false;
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
          onClick={() => router.push("/practice")}
          className="rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-6 py-3 text-sm font-medium transition-colors"
        >
          {t("startNewSessionButton")}
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-16 gap-8">
      <h1 className="font-serif text-3xl">{t("summaryTitle")}</h1>

      {loading && <p className="text-sm text-muted">{t("generatingSummary")}</p>}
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
      {session?.summary && <SessionSummaryView summary={session.summary} />}

      {session?.summary && (
        <button
          onClick={() => router.push("/practice")}
          className="rounded-full border border-border hover:border-accent/40 hover:text-accent px-6 py-3 text-sm font-medium transition-colors"
        >
          {t("startAnotherSessionButton")}
        </button>
      )}
    </main>
  );
}
