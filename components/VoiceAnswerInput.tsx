"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { useSpeechRecognition } from "@/lib/useSpeechRecognition";
import { useLanguage } from "@/components/LanguageProvider";
import type { SpeechMetrics } from "@/lib/ielts/schemas";

interface VoiceAnswerInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  lang: string;
  rows?: number;
  onMetricsChange?: (metrics: SpeechMetrics) => void;
  // Hands-free mode: the mic starts automatically when this component
  // mounts, and `onAutoSubmit` fires once the candidate has said something
  // and then paused for a few seconds — mimicking a real spoken
  // conversation instead of requiring a manual stop-then-submit click every
  // turn. The caller should still render its own manual submit button as a
  // fallback (e.g. if recognition isn't supported, or the candidate prefers
  // to type and review before sending).
  continuousMode?: { onAutoSubmit: (metrics: SpeechMetrics) => void; silenceMs?: number };
}

export interface VoiceAnswerInputHandle {
  isListening: boolean;
  // Stops the mic and defers submission until the final speech-metrics
  // snapshot is ready, instead of submitting immediately with whatever
  // (possibly null) metrics are currently in state.
  stopAndSubmit: () => void;
}

const VoiceAnswerInput = forwardRef<VoiceAnswerInputHandle, VoiceAnswerInputProps>(function VoiceAnswerInput(
  { value, onChange, placeholder, lang, rows = 8, onMetricsChange, continuousMode },
  ref
) {
  const { t } = useLanguage();

  // Mirrors `value` so `onResult` always accumulates onto the latest text
  // even if two results fire before React re-renders — reading `value`
  // itself here would use whatever was current at the last render.
  const valueRef = useRef(value);
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const { isSupported, isListening, start, stop, stopAndSubmit } = useSpeechRecognition({
    lang,
    onResult: (transcript) => {
      const next = valueRef.current ? `${valueRef.current} ${transcript}` : transcript;
      valueRef.current = next;
      onChange(next);
    },
    onMetricsUpdate: onMetricsChange,
    autoAdvance: continuousMode,
  });

  useImperativeHandle(ref, () => ({ isListening, stopAndSubmit }), [isListening, stopAndSubmit]);

  useEffect(() => {
    if (continuousMode && isSupported) {
      start();
    }
    // Auto-start once per mount only — this component remounts fresh for
    // each new question, so this gives every question its own mic session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="border border-border rounded-xl p-3 text-sm bg-transparent resize-y focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-shadow"
      />

      {isSupported && (
        <button
          type="button"
          onClick={() => (isListening ? stop() : start())}
          className={`self-start rounded-full px-4 py-2 text-sm font-medium border transition-colors ${
            isListening
              ? "border-danger/40 bg-danger-bg text-danger"
              : "border-border hover:border-accent/40 hover:text-accent"
          }`}
        >
          {isListening ? `🔴 ${t("listeningIndicator")}` : `🎤 ${t("startRecording")}`}
        </button>
      )}
    </div>
  );
});

export default VoiceAnswerInput;
