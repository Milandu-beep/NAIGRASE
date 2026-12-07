"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, Textarea } from "@/components/ui/Field";
import { EditableSection, ReadRow } from "./EditableSection";
import { saveContent } from "@/lib/actions/admin";
import type { ContentKey, SiteContent } from "@/lib/types";
import { Eye, Hand, Phone, Sprout, Target } from "lucide-react";

const texts: { key: ContentKey; label: string; icon: React.ReactNode; rows: number }[] = [
  { key: "hero_description", label: "Phrase d'accueil", icon: <Hand className="size-5" />, rows: 3 },
  { key: "cest_quoi", label: "C'EST QUOI ?", icon: <Sprout className="size-5" />, rows: 4 },
  { key: "vision", label: "NOTRE VISION", icon: <Eye className="size-5" />, rows: 6 },
  { key: "mission", label: "NOTRE MISSION", icon: <Target className="size-5" />, rows: 6 },
];

const contacts: { key: ContentKey; label: string; placeholder: string; type?: string }[] = [
  { key: "contact_phone", label: "Téléphone", placeholder: "+243 81 000 00 00", type: "tel" },
  { key: "whatsapp", label: "WhatsApp", placeholder: "+243 81 000 00 00", type: "tel" },
  { key: "contact_email", label: "Email", placeholder: "contact@naigrase.org", type: "email" },
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/…", type: "url" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/…", type: "url" },
  { key: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@…", type: "url" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@…", type: "url" },
];

export function ContentForm({ content }: { content: SiteContent }) {
  const router = useRouter();
  const [saved, setSaved] = useState<SiteContent>(content);
  const [draft, setDraft] = useState<SiteContent>(content);
  const set = (k: ContentKey, v: string) => setDraft((s) => ({ ...s, [k]: v }));

  const save = (keys: ContentKey[]) => async () => {
    const values = Object.fromEntries(keys.map((k) => [k, draft[k]])) as Partial<SiteContent>;
    const res = await saveContent(values);
    if (res.ok) {
      setSaved((s) => ({ ...s, ...values }));
      router.refresh();
    }
    return res;
  };
  const reset = (keys: ContentKey[]) => () =>
    setDraft((d) => ({ ...d, ...Object.fromEntries(keys.map((k) => [k, saved[k]])) }));

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        {texts.map((t) => (
          <EditableSection
            key={t.key}
            title={t.label}
            icon={t.icon}
            onSave={save([t.key])}
            onCancel={reset([t.key])}
            view={<p className="whitespace-pre-line leading-relaxed">{saved[t.key] || <em>Non renseigné</em>}</p>}
            edit={<Textarea rows={t.rows} value={draft[t.key]} onChange={(e) => set(t.key, e.target.value)} autoFocus />}
          />
        ))}
      </div>

      <EditableSection
        title="Contact et réseaux sociaux"
        icon={<Phone className="size-5" />}
        onSave={save(contacts.map((c) => c.key))}
        onCancel={reset(contacts.map((c) => c.key))}
        view={
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {contacts.map((c) => (
              <ReadRow key={c.key} label={c.label}>
                <span className="break-all">{saved[c.key]}</span>
              </ReadRow>
            ))}
          </div>
        }
        edit={
          <div className="grid gap-3 sm:grid-cols-2">
            {contacts.map((c) => (
              <label key={c.key} className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">{c.label}</span>
                <Input type={c.type} value={draft[c.key]} placeholder={c.placeholder} onChange={(e) => set(c.key, e.target.value)} />
              </label>
            ))}
          </div>
        }
      />
    </div>
  );
}
