"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";

interface FileUploadButtonProps {
  onExtracted: (text: string) => void;
}

export default function FileUploadButton({ onExtracted }: FileUploadButtonProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/extract-text", { method: "POST", body: formData });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Upload failed");
      }
      const data: { text: string } = await res.json();
      onExtracted(data.text);
    } catch (err) {
      console.error(err);
      setError(t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        className="self-start text-xs text-muted hover:text-accent underline decoration-dotted underline-offset-2 disabled:opacity-50 transition-colors"
      >
        {loading ? t("uploadingFile") : t("uploadFileButton")}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        onChange={handleFileChange}
        className="hidden"
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
