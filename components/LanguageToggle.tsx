"use client";

import { useLanguage } from "@/components/LanguageProvider";

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="fixed top-4 right-4 flex rounded-full border border-border bg-card overflow-hidden text-xs font-medium z-10 shadow-sm">
      <button
        onClick={() => setLanguage("vi")}
        className={`px-3 py-1.5 transition-colors ${
          language === "vi" ? "bg-accent text-accent-foreground" : "text-muted hover:text-foreground"
        }`}
      >
        VI
      </button>
      <button
        onClick={() => setLanguage("en")}
        className={`px-3 py-1.5 transition-colors ${
          language === "en" ? "bg-accent text-accent-foreground" : "text-muted hover:text-foreground"
        }`}
      >
        EN
      </button>
    </div>
  );
}
