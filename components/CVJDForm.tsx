"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveSession } from "@/lib/sessionStorage";
import { GenerateQuestionsResult } from "@/lib/schemas";
import { useLanguage } from "@/components/LanguageProvider";
import FileUploadButton from "@/components/FileUploadButton";

export default function CVJDForm() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [cvText, setCvText] = useState("");
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!cvText.trim() || !jdText.trim()) {
      setError(t("errorBothRequired"));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cvText, jdText, language }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? t("errorGeneric"));
      }

      const data: GenerateQuestionsResult = await res.json();
      const sessionId = crypto.randomUUID();
      saveSession(sessionId, {
        cvText,
        jdText,
        language,
        questions: data.questions,
        answered: [],
      });
      router.push(`/practice/${sessionId}`);
    } catch (err) {
      console.error(err);
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-6 w-full max-w-2xl bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="cv" className="font-medium text-sm">
          {t("cvLabel")}
        </label>
        <textarea
          id="cv"
          value={cvText}
          onChange={(e) => setCvText(e.target.value)}
          rows={10}
          placeholder={t("cvPlaceholder")}
          className="border border-border rounded-xl p-3 text-sm bg-transparent resize-y focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-shadow"
        />
        <FileUploadButton onExtracted={setCvText} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="jd" className="font-medium text-sm">
          {t("jdLabel")}
        </label>
        <textarea
          id="jd"
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          rows={10}
          placeholder={t("jdPlaceholder")}
          className="border border-border rounded-xl p-3 text-sm bg-transparent resize-y focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-shadow"
        />
        <FileUploadButton onExtracted={setJdText} />
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="self-start rounded-full bg-accent hover:bg-accent-hover text-accent-foreground px-6 py-3 text-sm font-medium disabled:opacity-50 transition-colors"
      >
        {loading ? t("generatingQuestions") : t("startSessionButton")}
      </button>
    </form>
  );
}
