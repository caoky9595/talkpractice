"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { loadSession, saveSession } from "@/lib/sessionStorage";
import { PracticeSession, EvaluateAnswerResult } from "@/lib/schemas";
import QuestionCard from "@/components/QuestionCard";
import FeedbackPanel from "@/components/FeedbackPanel";
import { useLanguage } from "@/components/LanguageProvider";

export default function PracticeSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { t } = useLanguage();

  const [session, setSession] = useState<PracticeSession | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFeedback, setPendingFeedback] = useState<EvaluateAnswerResult | null>(null);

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

  const allAnswered = session ? session.answered.length >= session.questions.length : false;

  // Redirect once all questions are answered AND the last feedback panel has
  // been dismissed — not immediately, otherwise the final question's feedback
  // (already fetched into pendingFeedback) never gets a chance to render.
  // Navigation is a side effect and must not run directly in the render body
  // (React 19 flags this).
  useEffect(() => {
    if (allAnswered && !pendingFeedback) {
      router.push(`/practice/${sessionId}/summary`);
    }
  }, [allAnswered, pendingFeedback, sessionId, router]);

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

  if (!session || (allAnswered && !pendingFeedback)) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-muted">{t("loadingText")}</p>
      </main>
    );
  }

  const currentIndex = session.answered.length;
  const currentQuestion = session.questions[currentIndex];

  async function handleAnswerSubmit(answerText: string) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/evaluate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: currentQuestion.text,
          category: currentQuestion.category,
          answerText,
          language: session!.language,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? t("errorGeneric"));
      }

      const feedback: EvaluateAnswerResult = await res.json();
      const updated: PracticeSession = {
        ...session!,
        answered: [...session!.answered, { question: currentQuestion, answer: answerText, feedback }],
      };
      saveSession(sessionId, updated);
      setSession(updated);
      setPendingFeedback(feedback);
    } catch (err) {
      console.error(err);
      setError(t("errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  }

  function handleNext() {
    setPendingFeedback(null);
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-16 gap-8">
      {!pendingFeedback && (
        <QuestionCard
          question={currentQuestion}
          questionNumber={currentIndex + 1}
          totalQuestions={session.questions.length}
          onSubmit={handleAnswerSubmit}
          submitting={submitting}
        />
      )}

      {error && <p className="text-sm text-danger">{error}</p>}

      {pendingFeedback && (
        <FeedbackPanel feedback={pendingFeedback} onNext={handleNext} isLastQuestion={allAnswered} />
      )}
    </main>
  );
}
