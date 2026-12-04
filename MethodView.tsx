"use client";

// Вкладка «Методика»: все формулы, пороги, правила и роль ИИ.

import type { Dict } from "@/lib/i18n";

export default function MethodView({ t }: { t: Dict }) {
  return (
    <section className="mt-8">
      <h1 className="border-b-2 border-ink pb-3 font-serif text-3xl">{t.method.title}</h1>
      <div className="mt-2 divide-y divide-line">
        {t.method.sections.map((s) => (
          <div key={s.title} className="grid gap-2 py-5 md:grid-cols-[220px_1fr] md:gap-8">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted">{s.title}</h3>
            <p className="max-w-3xl text-sm leading-relaxed">{s.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
