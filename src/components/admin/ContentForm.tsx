"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input, Textarea } from "@/components/ui/Field";
import { saveContent } from "@/lib/actions/admin";
import type { ContentKey, SiteContent } from "@/lib/types";

const texts: { key: ContentKey; label: string; rows: number }[] = [
  { key: "hero_description", label: "Description courte (Accueil)", rows: 3 },
  { key: "cest_quoi", label: "C'EST QUOI ? (La Structure)", rows: 4 },
  { key: "vision", label: "NOTRE VISION", rows: 6 },
  { key: "mission", label: "NOTRE MISSION", rows: 6 },
];

const contacts: { key: ContentKey; label: string; placeholder: string; type?: string }[] = [
  { key: "contact_phone", label: "Téléphone", placeholder: "+243 81 000 00 00", type: "tel" },
  { key: "whatsapp", label: "Numéro WhatsApp", placeholder: "+243 81 000 00 00", type: "tel" },
  { key: "contact_email", label: "Email", placeholder: "contact@naigrase.org", type: "email" },
  { key: "facebook", label: "Facebook (lien)", placeholder: "https://facebook.com/…", type: "url" },
  { key: "instagram", label: "Instagram (lien)", placeholder: "https://instagram.com/…", type: "url" },
  { key: "tiktok", label: "TikTok (lien)", placeholder: "https://tiktok.com/@…", type: "url" },
  { key: "youtube", label: "YouTube (lien)", placeholder: "https://youtube.com/@…", type: "url" },
];

export function ContentForm({ content }: { content: SiteContent }) {
  const router = useRouter();
  const [values, setValues] = useState<SiteContent>(content);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const set = (k: ContentKey, v: string) => {
    setSaved(false);
    setValues((s) => ({ ...s, [k]: v }));
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    startTransition(async () => {
      const res = await saveContent(values);
      if (!res.ok) return setError(res.error);
      setSaved(true);
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <section className="space-y-5 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-7">
        <h2 className="font-display text-lg font-bold text-ink">Textes</h2>
        {texts.map((t) => (
          <Field key={t.key} label={t.label} id={t.key}>
            <Textarea id={t.key} rows={t.rows} value={values[t.key]} onChange={(e) => set(t.key, e.target.value)} />
          </Field>
        ))}
      </section>

      <section className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-7">
        <h2 className="font-display text-lg font-bold text-ink">Contact & réseaux sociaux</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {contacts.map((c) => (
            <Field key={c.key} label={c.label} id={c.key}>
              <Input id={c.key} type={c.type} value={values[c.key]} placeholder={c.placeholder} onChange={(e) => set(c.key, e.target.value)} />
            </Field>
          ))}
        </div>
      </section>

      <div className="sticky bottom-20 flex items-center gap-4 lg:bottom-6">
        <Button type="submit" size="lg" loading={pending} className="shadow-lift">
          Enregistrer les modifications
        </Button>
        {saved && <span className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-brand shadow-soft">Enregistré ✓</span>}
      </div>
      <FormError>{error}</FormError>
    </form>
  );
}
