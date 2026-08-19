"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";

export default function Home() {
  const { t } = useLanguage();

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-96 w-[36rem] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(closest-side, var(--accent), transparent)" }}
      />

      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 gap-10 relative">
        <div className="flex flex-col items-center gap-5 max-w-2xl">
          <span className="text-xs font-medium tracking-wide uppercase text-accent">
            AI Practice Studio
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl leading-tight text-balance">
            {t("homeTitle")}
          </h1>
          <p className="text-base text-muted leading-relaxed">{t("homeSubtitle")}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-2xl">
          <Link
            href="/practice"
            className="group flex flex-col gap-3 bg-card border border-border rounded-2xl p-6 text-left shadow-sm hover:shadow-md hover:border-accent/40 transition-all"
          >
            <span className="text-2xl">💼</span>
            <span className="font-serif text-lg">{t("homeInterviewCardTitle")}</span>
            <span className="text-sm text-muted leading-relaxed">{t("homeInterviewCardDesc")}</span>
            <span className="mt-1 text-sm font-medium text-accent group-hover:translate-x-0.5 transition-transform">
              →
            </span>
          </Link>
          <Link
            href="/ielts"
            className="group flex flex-col gap-3 bg-card border border-border rounded-2xl p-6 text-left shadow-sm hover:shadow-md hover:border-accent/40 transition-all"
          >
            <span className="text-2xl">🗣️</span>
            <span className="font-serif text-lg">{t("homeIeltsCardTitle")}</span>
            <span className="text-sm text-muted leading-relaxed">{t("homeIeltsCardDesc")}</span>
            <span className="mt-1 text-sm font-medium text-accent group-hover:translate-x-0.5 transition-transform">
              →
            </span>
          </Link>
        </div>

        <p className="text-xs text-muted max-w-md">{t("homeDisclaimer")}</p>
      </main>

      <footer className="text-center text-xs text-muted px-6 py-8 border-t border-border relative">
        <p className="max-w-md mx-auto">{t("footerDisclaimer")}</p>
      </footer>
    </div>
  );
}
