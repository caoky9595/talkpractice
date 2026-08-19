"use client";

import Link from "next/link";
import CVJDForm from "@/components/CVJDForm";
import { useLanguage } from "@/components/LanguageProvider";

export default function PracticePage() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen flex flex-col items-center px-6 py-16 gap-10">
      <Link href="/" className="self-start text-sm text-muted hover:text-accent transition-colors">
        {t("backToHome")}
      </Link>
      <div className="max-w-2xl text-center flex flex-col gap-2">
        <h1 className="font-serif text-3xl">{t("intakeTitle")}</h1>
        <p className="text-sm text-muted leading-relaxed">{t("intakeSubtitle")}</p>
      </div>
      <CVJDForm />
    </main>
  );
}
