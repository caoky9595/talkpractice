"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { loadIeltsSession, saveIeltsSession } from "@/lib/ielts/sessionStorage";
import {
  IeltsSession,
  IeltsTurn,
  SpeechMetrics,
  getIeltsStage,
  PART1_QUESTION_COUNT,
  PART3_QUESTION_COUNT,
} from "@/lib/ielts/schemas";
import { fetchNextQuestion, fetchCueCard } from "@/lib/ielts/api";
import { useLanguage } from "@/components/LanguageProvider";
import { SPEECH_LANG } from "@/lib/i18n";
import { speak, isSpeechSynthesisSupported } from "@/lib/speak";
import { isSpeechRecognitionSupported } from "@/lib/useSpeechRecognition";
import VoiceAnswerInput, { VoiceAnswerInputHandle } from "@/components/VoiceAnswerInput";
import CueCardView from "@/components/ielts/CueCardView";

const PREP_SECONDS = 60;
// Part 2 is a long-form monologue (up to 2 minutes) with naturally longer
// thinking pauses than a quick Part 1/3 Q&A turn, so give it more silence
// before treating a pause as "the candidate is actually done talking".
const PART2_END_OF_TURN_SILENCE_MS = 5000;

function withQuickFeedbackOnLastTurn(turns: IeltsTurn[], quickFeedback: string | null): IeltsTurn[] {
  if (!quickFeedback || turns.length === 0) return turns;
  return turns.map((turn, i) => (i === turns.length - 1 ? { ...turn, quickFeedback } : turn));
}

export default function IeltsSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const speechLang = SPEECH_LANG.en; // IELTS Speaking is always practiced in English

  const [session, setSession] = useState<IeltsSession | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState("");
  const [answerMetrics, setAnswerMetrics] = useState<SpeechMetrics | null>(null);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [prepSecondsLeft, setPrepSecondsLeft] = useState(PREP_SECONDS);
  const [speakingSeconds, setSpeakingSeconds] = useState(0);
  // Bumped by the retry button to re-run the fetch effect below after a
  // failure — the effect's other dep (`stage`) doesn't change on its own
  // after an error, so nothing else would ever retrigger it.
  const [retryToken, setRetryToken] = useState(0);
  // True while a manual Submit click is waiting on the mic to finish
  // finalizing its metrics snapshot (see handleManualSubmit below) — kept
  // separate from `submittingAnswer` so it doesn't make handleAutoSubmit's
  // own guard reject the deferred submission it's waiting for.
  const [awaitingVoiceFinalize, setAwaitingVoiceFinalize] = useState(false);
  const fetchingRef = useRef(false);
  const voiceInputRef = useRef<VoiceAnswerInputHandle>(null);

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

  const stage = session ? getIeltsStage(session) : null;

  function persist(updated: IeltsSession) {
    saveIeltsSession(sessionId, updated);
    setSession(updated);
  }

  // Fetch whatever the current stage needs from the AI (next question / cue card),
  // guarded by a ref so a stage value is only ever fetched once.
  useEffect(() => {
    if (!session || !stage || fetchingRef.current) return;

    async function run() {
      fetchingRef.current = true;
      setLoading(true);
      setError(null);
      try {
        if (stage === "part1_awaiting_question") {
          const { quickFeedback, question } = await fetchNextQuestion({
            part: 1,
            turnsInPart: session!.part1Turns,
            questionNumber: session!.part1Turns.length / 2 + 1,
            totalQuestions: PART1_QUESTION_COUNT,
            level: session!.level,
            recentAverageBand: session!.recentAverageBand,
            weakestCriterion: session!.weakestCriterion,
          });
          persist({
            ...session!,
            part1Turns: [
              ...withQuickFeedbackOnLastTurn(session!.part1Turns, quickFeedback),
              { role: "examiner", text: question },
            ],
          });
        } else if (stage === "part2_loading_cue_card") {
          // Part 1 just ended, so no further "next question" call happens
          // for it — piggyback one more call in parallel purely to get
          // quickFeedback on that last answer (the returned "next question"
          // itself is discarded); shown on the Part 2 prep screen below
          // since there's no Part 1 screen left to show it on.
          const [cueCard, lastFeedback] = await Promise.all([
            fetchCueCard(),
            fetchNextQuestion({
              part: 1,
              turnsInPart: session!.part1Turns,
              questionNumber: PART1_QUESTION_COUNT + 1,
              totalQuestions: PART1_QUESTION_COUNT,
              level: session!.level,
              recentAverageBand: session!.recentAverageBand,
              weakestCriterion: session!.weakestCriterion,
            }),
          ]);
          persist({
            ...session!,
            cueCard,
            part1Turns: withQuickFeedbackOnLastTurn(session!.part1Turns, lastFeedback.quickFeedback),
          });
        } else if (stage === "part3_awaiting_question") {
          const { quickFeedback, question } = await fetchNextQuestion({
            part: 3,
            turnsInPart: session!.part3Turns,
            questionNumber: session!.part3Turns.length / 2 + 1,
            totalQuestions: PART3_QUESTION_COUNT,
            cueCardTopic: session!.cueCard?.topic,
            level: session!.level,
            recentAverageBand: session!.recentAverageBand,
            weakestCriterion: session!.weakestCriterion,
          });
          persist({
            ...session!,
            part3Turns: [
              ...withQuickFeedbackOnLastTurn(session!.part3Turns, quickFeedback),
              { role: "examiner", text: question },
            ],
          });
        } else if (stage === "done") {
          router.push(`/ielts/${sessionId}/summary`);
        }
      } catch (err) {
        console.error(err);
        setError(t("errorGeneric"));
      } finally {
        fetchingRef.current = false;
        setLoading(false);
      }
    }

    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, retryToken]);

  // Reset the answer box (and the submit guard below) whenever we move to a
  // new answer-collecting stage.
  useEffect(() => {
    if (stage === "part1_answering" || stage === "part3_answering" || stage === "part2_speaking") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnswer("");
      setAnswerMetrics(null);
      setSubmittingAnswer(false);
      setAwaitingVoiceFinalize(false);
    }
  }, [stage, session?.part1Turns.length, session?.part3Turns.length, session?.part2Started]);

  // Prep countdown for Part 2 (soft — auto-advances but user can also skip early).
  useEffect(() => {
    if (stage !== "part2_prep") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrepSecondsLeft(PREP_SECONDS);
    const interval = setInterval(() => {
      setPrepSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(interval);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [stage]);

  useEffect(() => {
    if (stage === "part2_prep" && prepSecondsLeft === 0) {
      handleStartSpeaking();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prepSecondsLeft, stage]);

  // Speaking timer for Part 2 — visual only, does not force submission.
  useEffect(() => {
    if (stage !== "part2_speaking") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSpeakingSeconds(0);
    const interval = setInterval(() => setSpeakingSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [stage]);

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

  if (!session || !stage) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-muted">{t("loadingText")}</p>
      </main>
    );
  }

  function handleStartSpeaking() {
    persist({ ...session!, part2Started: true });
  }

  function handleSubmitPart1Or3(answerText: string, metrics: SpeechMetrics | null) {
    setSubmittingAnswer(true);
    if (stage === "part1_answering") {
      persist({
        ...session!,
        part1Turns: [...session!.part1Turns, { role: "candidate", text: answerText, speechMetrics: metrics }],
      });
    } else if (stage === "part3_answering") {
      persist({
        ...session!,
        part3Turns: [...session!.part3Turns, { role: "candidate", text: answerText, speechMetrics: metrics }],
      });
    }
  }

  function handleSubmitPart2(answerText: string, metrics: SpeechMetrics | null) {
    setSubmittingAnswer(true);
    persist({ ...session!, part2Answer: answerText, part2SpeechMetrics: metrics });
  }

  // Called by continuous mode once the candidate has said something and then
  // gone quiet for a few seconds. Takes the metrics snapshot as a direct
  // argument (rather than reading the `answerMetrics` state) because it's
  // invoked from inside the same tick that finalizes those metrics — the
  // state update wouldn't be visible yet if we read it via closure here.
  function handleAutoSubmit(metrics: SpeechMetrics) {
    if (submittingAnswer || !answer.trim()) return;
    setAwaitingVoiceFinalize(false);
    if (stage === "part1_answering" || stage === "part3_answering") {
      handleSubmitPart1Or3(answer, metrics);
    } else if (stage === "part2_speaking") {
      handleSubmitPart2(answer, metrics);
    }
  }

  // Manual "Submit" click: if the mic is still listening, `answerMetrics` in
  // state may still be null (it's only populated once the mic finalizes) —
  // stop it first and let `handleAutoSubmit` above submit once the real
  // metrics snapshot is ready, instead of persisting a null-metrics answer.
  function handleManualSubmit(onImmediateSubmit: () => void) {
    if (voiceInputRef.current?.isListening) {
      setAwaitingVoiceFinalize(true);
      voiceInputRef.current.stopAndSubmit();
    } else {
      onImmediateSubmit();
    }
  }

  const lastPart1Turn = session.part1Turns[session.part1Turns.length - 1];
  const part1WrapUpFeedback = lastPart1Turn?.role === "candidate" ? lastPart1Turn.quickFeedback : null;

  const currentQuestion =
    stage === "part1_answering"
      ? session.part1Turns[session.part1Turns.length - 1]?.text
      : stage === "part3_answering"
        ? session.part3Turns[session.part3Turns.length - 1]?.text
        : null;

  const relevantTurns = stage.startsWith("part1")
    ? session.part1Turns
    : stage.startsWith("part3")
      ? session.part3Turns
      : [];
  const priorCandidateTurn =
    relevantTurns.length >= 2 ? relevantTurns[relevantTurns.length - 2] : null;
  const quickFeedbackToShow =
    priorCandidateTurn?.role === "candidate" ? priorCandidateTurn.quickFeedback : null;

  const partLabel =
    stage.startsWith("part1") ? t("ieltsPart1Label") : stage.startsWith("part3") ? t("ieltsPart3Label") : t("ieltsPart2Label");

  const questionNumber = stage.startsWith("part1")
    ? Math.ceil(session.part1Turns.length / 2)
    : stage.startsWith("part3")
      ? Math.ceil(session.part3Turns.length / 2)
      : null;

  const totalForPart = stage.startsWith("part1")
    ? PART1_QUESTION_COUNT
    : stage.startsWith("part3")
      ? PART3_QUESTION_COUNT
      : null;

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-16 gap-6">
      <div className="w-full max-w-2xl flex items-center justify-between text-xs">
        <span className="font-medium text-accent">{partLabel}</span>
        {questionNumber !== null && totalForPart !== null && (
          <span className="text-muted">{t("ieltsQuestionOf", { current: questionNumber, total: totalForPart })}</span>
        )}
      </div>

      {error && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm text-danger">{error}</p>
          <button
            onClick={() => setRetryToken((n) => n + 1)}
            className="rounded-full border border-border hover:border-accent/40 hover:text-accent px-4 py-2 text-xs font-medium transition-colors"
          >
            {t("retryButton")}
          </button>
        </div>
      )}

      {loading && !currentQuestion && !session.cueCard && (
        <p className="text-sm text-muted">{t("ieltsGeneratingNext")}</p>
      )}

      {(stage === "part1_answering" || stage === "part3_answering") && currentQuestion && (
        <div className="w-full max-w-2xl flex flex-col gap-4 bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
          {quickFeedbackToShow && (
            <div className="rounded-xl bg-warning-bg px-4 py-3">
              <p className="text-xs font-medium text-warning mb-1">{t("ieltsQuickFeedbackLabel")}</p>
              <p className="text-sm text-foreground">{quickFeedbackToShow}</p>
            </div>
          )}

          <div className="flex items-start gap-2">
            <h2 className="font-serif text-xl flex-1">{currentQuestion}</h2>
            {isSpeechSynthesisSupported() && (
              <button
                onClick={() => speak(currentQuestion, speechLang)}
                aria-label={t("speakQuestion")}
                className="text-lg shrink-0 mt-0.5"
              >
                🔊
              </button>
            )}
          </div>

          {isSpeechRecognitionSupported() && (
            <p className="text-xs text-muted">{t("ieltsContinuousModeHint")}</p>
          )}

          <VoiceAnswerInput
            ref={voiceInputRef}
            value={answer}
            onChange={setAnswer}
            placeholder={t("ieltsYourAnswerPlaceholder")}
            lang={speechLang}
            rows={5}
            onMetricsChange={setAnswerMetrics}
            continuousMode={{ onAutoSubmit: handleAutoSubmit }}
          />

          <button
            onClick={() => handleManualSubmit(() => handleSubmitPart1Or3(answer, answerMetrics))}
            disabled={!answer.trim() || submittingAnswer || awaitingVoiceFinalize}
            className="self-start rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-6 py-3 text-sm font-medium disabled:opacity-50 transition-colors"
          >
            {t("ieltsSubmitButton")}
          </button>
        </div>
      )}

      {stage === "part2_prep" && session.cueCard && (
        <div className="w-full max-w-2xl flex flex-col gap-4 items-center">
          {part1WrapUpFeedback && (
            <div className="w-full rounded-xl bg-warning-bg px-4 py-3">
              <p className="text-xs font-medium text-warning mb-1">{t("ieltsQuickFeedbackLabel")}</p>
              <p className="text-sm text-foreground">{part1WrapUpFeedback}</p>
            </div>
          )}
          <CueCardView cueCard={session.cueCard} />
          <p className="text-sm text-muted">
            {t("ieltsPrepTitle")}: <span className="text-accent font-medium">{prepSecondsLeft}s</span>
          </p>
          <button
            onClick={handleStartSpeaking}
            className="rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-6 py-3 text-sm font-medium transition-colors"
          >
            {t("ieltsPrepDone")}
          </button>
        </div>
      )}

      {stage === "part2_speaking" && session.cueCard && (
        <div className="w-full max-w-2xl flex flex-col gap-4">
          <CueCardView cueCard={session.cueCard} />
          <p className="text-xs text-muted">
            {t("ieltsSpeakingTimeLabel")}: {speakingSeconds}s
          </p>

          {isSpeechRecognitionSupported() && (
            <p className="text-xs text-muted">{t("ieltsContinuousModeHint")}</p>
          )}

          <VoiceAnswerInput
            ref={voiceInputRef}
            value={answer}
            onChange={setAnswer}
            placeholder={t("ieltsYourAnswerPlaceholder")}
            lang={speechLang}
            rows={8}
            onMetricsChange={setAnswerMetrics}
            continuousMode={{ onAutoSubmit: handleAutoSubmit, silenceMs: PART2_END_OF_TURN_SILENCE_MS }}
          />

          <button
            onClick={() => handleManualSubmit(() => handleSubmitPart2(answer, answerMetrics))}
            disabled={!answer.trim() || submittingAnswer || awaitingVoiceFinalize}
            className="self-start rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-6 py-3 text-sm font-medium disabled:opacity-50 transition-colors"
          >
            {t("ieltsSubmitButton")}
          </button>
        </div>
      )}
    </main>
  );
}
