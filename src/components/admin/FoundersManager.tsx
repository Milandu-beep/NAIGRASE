"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Field";
import { FounderAvatar } from "@/components/site/FoundersSection";
import { ImageUpload } from "./ImageUpload";
import { ConfirmButton } from "./ConfirmButton";
import { deleteFounder, saveFounder, type FounderInput } from "@/lib/actions/admin";
import { cn } from "@/lib/utils";
import type { Founder } from "@/lib/types";
import { Pencil } from "lucide-react";

export function FoundersManager({ founders }: { founders: Founder[] }) {
  const [adding, setAdding] = useState(false);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {founders.map((f) => (
          <FounderCard key={`${f.id}-${f.name}-${f.role}-${f.photo_url}`} founder={f} />
        ))}
        {adding ? (
          <FounderCard
            founder={{ name: "", role: "", bio: "", photo_url: null, sort_order: founders.length }}
            startEditing
            onDone={() => setAdding(false)}
          />
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="grid min-h-64 place-items-center rounded-3xl bg-white/60 p-6 text-center shadow-soft transition hover:bg-white hover:shadow-lift"
          >
            <span>
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-accent text-3xl text-white shadow-soft">+</span>
              <span className="mt-3 block font-display font-bold text-ink">Ajouter un fondateur</span>
            </span>
          </button>
        )}
      </div>
    </>
  );
}

function FounderCard({
  founder,
  startEditing,
  onDone,
}: {
  founder: FounderInput & { id?: string };
  startEditing?: boolean;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(!!startEditing);
  const [draft, setDraft] = useState<FounderInput>(founder);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function save() {
    setError(undefined);
    startTransition(async () => {
      const res = await saveFounder(draft);
      if (!res.ok) return setError(res.error);
      setEditing(false);
      onDone?.();
      router.refresh();
    });
  }

  if (!editing) {
    return (
      <div className="flex flex-col items-center rounded-3xl bg-white/70 p-6 text-center shadow-soft">
        <div className="opacity-80 grayscale-[30%]">
          <FounderAvatar founder={founder} className="size-24" />
        </div>
        <p className="mt-4 font-display font-bold text-ink-soft">{founder.name}</p>
        <p className="text-sm font-semibold text-ink-soft/80">{founder.role}</p>
        <p className="mt-2 line-clamp-3 text-sm text-ink-soft/80">{founder.bio}</p>
        <div className="mt-auto flex gap-2 pt-5">
          <Button size="sm" variant="outline" onClick={() => setEditing(true)}>
            <Pencil className="size-3.5" aria-hidden /> Modifier
          </Button>
          {founder.id && (
            <ConfirmButton
              onConfirm={() =>
                startTransition(async () => {
                  await deleteFounder(founder.id!);
                  router.refresh();
                })
              }
            >
              Supprimer
            </ConfirmButton>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-3xl bg-white p-6 shadow-lift ring-2 ring-brand/20")}>
      <div className="flex justify-center">
        <ImageUpload label="" folder="founders" round value={draft.photo_url} onChange={(url) => setDraft({ ...draft, photo_url: url })} />
      </div>
      <div className="mt-4 space-y-3">
        <input
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          placeholder="Nom complet"
          aria-label="Nom"
          autoFocus
          className="w-full rounded-2xl bg-surface px-4 py-3 text-center font-display text-lg font-bold text-ink outline-none focus:bg-white focus:ring-4 focus:ring-brand/10"
        />
        <Input value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value })} placeholder="Rôle (Fondateur, Coordinatrice…)" aria-label="Rôle" className="text-center" />
        <Textarea rows={4} maxLength={400} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} placeholder="Petite bio" aria-label="Bio" />
        <label className="flex items-center justify-between rounded-2xl bg-surface px-4 py-2 text-sm text-ink-soft">
          Position d&apos;affichage
          <input
            type="number"
            value={draft.sort_order}
            onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })}
            className="w-16 rounded-full bg-white px-2 py-1 text-center font-bold text-ink outline-none"
          />
        </label>
      </div>
      {error && <p className="mt-3 text-sm font-semibold text-accent-600">{error}</p>}
      <div className="mt-4 flex gap-2">
        <Button className="flex-1" onClick={save} loading={pending}>
          Enregistrer
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setDraft(founder);
            setEditing(false);
            onDone?.();
          }}
        >
          Annuler
        </Button>
      </div>
    </div>
  );
}
