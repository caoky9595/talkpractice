"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SpeechMetrics } from "@/lib/ielts/schemas";

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

// A gap this long between recognized-speech events while the mic is on is
// treated as a hesitation pause for fluency metrics — fine-grained, tuned to
// catch real hesitation without flagging normal breathing micro-pauses.
const HESITATION_PAUSE_MS = 1500;

// A silence this long means the candidate is actually done talking, not just
// pausing mid-thought — used to auto-advance in continuous mode.
const DEFAULT_END_OF_TURN_SILENCE_MS = 3000;

function emptyMetrics(): SpeechMetrics {
  return {
    wordCount: 0,
    activeDurationSeconds: 0,
    wordsPerMinute: 0,
    pauseCount: 0,
    longestPauseSeconds: 0,
    totalPauseSeconds: 0,
  };
}

interface UseSpeechRecognitionOptions {
  lang: string;
  onResult: (transcript: string) => void;
  // Fires whenever accumulated pace/hesitation metrics change (after each
  // listening session ends). Metrics accumulate across multiple start/stop
  // cycles for the same mounted instance; they reset only when the caller
  // unmounts this hook (e.g. moving on to a new question).
  onMetricsUpdate?: (metrics: SpeechMetrics) => void;
  // Enables a hands-free flow: once the candidate has said something and
  // then gone silent for `silenceMs`, recognition stops itself and
  // `onAutoSubmit` fires with the final metrics snapshot — so the caller can
  // submit automatically instead of requiring an explicit stop-then-submit
  // click every turn.
  autoAdvance?: { onAutoSubmit: (metrics: SpeechMetrics) => void; silenceMs?: number };
}

export function useSpeechRecognition({
  lang,
  onResult,
  onMetricsUpdate,
  autoAdvance,
}: UseSpeechRecognitionOptions) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  // Recreating the recognition instance should only happen when `lang`
  // changes, but the callbacks close over caller state and are new function
  // references on most renders — route calls through refs so the effect
  // below can depend on `lang` alone without going stale.
  const onResultRef = useRef(onResult);
  const onMetricsUpdateRef = useRef(onMetricsUpdate);
  const autoAdvanceRef = useRef(autoAdvance);
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);
  useEffect(() => {
    onMetricsUpdateRef.current = onMetricsUpdate;
  }, [onMetricsUpdate]);
  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  const metricsRef = useRef<SpeechMetrics>(emptyMetrics());
  const sessionStartRef = useRef(0);
  const lastActivityRef = useRef(0);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingAutoSubmitRef = useRef(false);
  // The gap between session start and the first recognized result is normal
  // reading/thinking time, not hesitation — only count pauses that occur
  // once the candidate has actually started speaking.
  const hasHeardSpeechRef = useRef(false);
  // `onend` and `onerror` can both fire for the same recognition session (an
  // error is typically followed by an `end` event per the Web Speech spec) —
  // guard so the elapsed duration isn't added to the metrics twice.
  const sessionFinalizedRef = useRef(true);

  useEffect(() => {
    if (!isSpeechRecognitionSupported()) return;
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Ctor!();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    function clearSilenceTimer() {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
    }

    function scheduleSilenceCheck() {
      if (!autoAdvanceRef.current) return;
      clearSilenceTimer();
      const silenceMs = autoAdvanceRef.current.silenceMs ?? DEFAULT_END_OF_TURN_SILENCE_MS;
      silenceTimerRef.current = setTimeout(() => {
        if (metricsRef.current.wordCount > 0) {
          pendingAutoSubmitRef.current = true;
          recognitionRef.current?.stop();
        }
      }, silenceMs);
    }

    recognition.onresult = (event) => {
      const now = performance.now();
      if (hasHeardSpeechRef.current) {
        const gap = now - lastActivityRef.current;
        if (gap >= HESITATION_PAUSE_MS) {
          metricsRef.current.pauseCount += 1;
          metricsRef.current.totalPauseSeconds += gap / 1000;
          metricsRef.current.longestPauseSeconds = Math.max(
            metricsRef.current.longestPauseSeconds,
            gap / 1000
          );
        }
      }
      hasHeardSpeechRef.current = true;
      lastActivityRef.current = now;
      scheduleSilenceCheck();

      let finalText = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalText += event.results[i][0].transcript;
        }
      }
      if (finalText) {
        metricsRef.current.wordCount += finalText.trim().split(/\s+/).filter(Boolean).length;
        onResultRef.current(finalText);
      }
    };

    function finalizeSession() {
      if (sessionFinalizedRef.current) return;
      sessionFinalizedRef.current = true;
      clearSilenceTimer();
      const now = performance.now();
      metricsRef.current.activeDurationSeconds += (now - sessionStartRef.current) / 1000;
      metricsRef.current.wordsPerMinute =
        metricsRef.current.activeDurationSeconds > 0
          ? metricsRef.current.wordCount / (metricsRef.current.activeDurationSeconds / 60)
          : 0;
      const snapshot = { ...metricsRef.current };
      onMetricsUpdateRef.current?.(snapshot);
      setIsListening(false);
      if (pendingAutoSubmitRef.current) {
        pendingAutoSubmitRef.current = false;
        autoAdvanceRef.current?.onAutoSubmit(snapshot);
      }
    }

    recognition.onend = finalizeSession;
    recognition.onerror = finalizeSession;

    recognitionRef.current = recognition;

    return () => {
      clearSilenceTimer();
      // Detach the handlers before discarding the instance — otherwise a
      // late `onresult`/`onend` from this now-abandoned instance can still
      // fire and write into whatever component/state is mounted next (e.g.
      // the next question's answer box), since these closures capture
      // shared setter functions rather than anything scoped to this instance.
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onerror = null;
      recognition.stop();
      recognitionRef.current = null;
      // Don't wait on the old instance's async `onend` — it may fire late or
      // not at all once discarded, leaving the UI stuck showing "Listening"
      // (e.g. when `lang` changes because the user switched UI language
      // mid-recording).
      setIsListening(false);
    };
  }, [lang]);

  const start = useCallback(() => {
    if (!recognitionRef.current) return;
    const now = performance.now();
    sessionStartRef.current = now;
    lastActivityRef.current = now;
    hasHeardSpeechRef.current = false;
    sessionFinalizedRef.current = false;
    recognitionRef.current.start();
    setIsListening(true);
  }, []);

  const stop = useCallback(() => {
    if (!recognitionRef.current) return;
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    recognitionRef.current.stop();
    setIsListening(false);
  }, []);

  // Like `stop`, but defers `onAutoSubmit` (with the finalized metrics
  // snapshot) instead of just stopping — for a manual "Submit" click that
  // wants the real speech metrics rather than whatever was last snapshotted,
  // which can still be null if the candidate never paused long enough to
  // trigger a natural finalize before clicking submit.
  const stopAndSubmit = useCallback(() => {
    if (!recognitionRef.current) return;
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    pendingAutoSubmitRef.current = true;
    recognitionRef.current.stop();
  }, []);

  return {
    isSupported: isSpeechRecognitionSupported(),
    isListening,
    start,
    stop,
    stopAndSubmit,
  };
}
