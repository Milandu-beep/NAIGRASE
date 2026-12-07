"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { IconImage } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

/** Upload d'image vers le bucket Supabase "media". Renvoie l'URL publique. */
export function ImageUpload({
  value,
  onChange,
  folder,
  label,
  aspect = "aspect-[4/5]",
  round,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
  folder: "posters" | "founders" | "avatars";
  label: string;
  aspect?: string;
  round?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) return setError("Choisis une image (JPG, PNG, WebP).");
    if (file.size > 5 * 1024 * 1024) return setError("Image trop lourde (5 Mo max).");
    setBusy(true);
    setError(undefined);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${folder}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("media").upload(path, file, {
        cacheControl: "31536000",
        contentType: file.type,
      });
      if (upErr) throw upErr;
      onChange(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
    } catch (e) {
      setError((e as Error).message || "Échec de l'upload.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {label && <p className="mb-1.5 text-sm font-semibold text-ink">{label}</p>}
      <div className={cn("relative overflow-hidden border-2 border-dashed border-brand/20 bg-brand-50", round ? "size-32 rounded-full" : `${aspect} w-full max-w-xs rounded-3xl`)}>
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="grid h-full w-full place-items-center text-brand">
            <span className="flex flex-col items-center gap-2 text-sm font-semibold">
              <IconImage className="size-8" /> {busy ? "Envoi…" : "Choisir une image"}
            </span>
          </button>
        )}
        {busy && <div className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-semibold text-brand">Envoi…</div>}
      </div>
      <div className="mt-2 flex gap-3 text-sm font-semibold">
        <button type="button" className="text-brand hover:underline" onClick={() => input.current?.click()}>
          {value ? "Changer" : "Téléverser"}
        </button>
        {value && (
          <button type="button" className="text-ink-soft hover:underline" onClick={() => onChange(null)}>
            Retirer
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-accent-600">{error}</p>}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
