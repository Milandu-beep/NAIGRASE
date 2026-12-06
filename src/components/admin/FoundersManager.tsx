"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Modal";
import { FounderAvatar } from "@/components/site/FoundersSection";
import { ImageUpload } from "./ImageUpload";
import { ConfirmButton } from "./ConfirmButton";
import { deleteFounder, saveFounder, type FounderInput } from "@/lib/actions/admin";
import type { Founder } from "@/lib/types";

const empty: FounderInput = { name: "", role: "", bio: "", photo_url: null, sort_order: 0 };

export function FoundersManager({ founders }: { founders: Founder[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<FounderInput | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError(undefined);
    startTransition(async () => {
      const res = await saveFounder(editing);
      if (!res.ok) return setError(res.error);
      setEditing(null);
      router.refresh();
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      const res = await deleteFounder(id);
      if (!res.ok) setError(res.error);
      router.refresh();
    });
  }

  return (
    <>
      <div className="mb-5">
        <Button variant="accent" onClick={() => setEditing({ ...empty, sort_order: founders.length })}>
          + Ajouter un fondateur
        </Button>
      </div>
      {error && !editing && <p className="mb-4 text-sm text-accent-600">{error}</p>}

      {founders.length === 0 ? (
        <p className="rounded-3xl border border-line bg-white p-10 text-center text-ink-soft shadow-soft">Aucun fondateur pour le moment.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {founders.map((f) => (
            <div key={f.id} className="flex flex-col items-center rounded-3xl border border-line bg-white p-6 text-center shadow-soft">
              <FounderAvatar founder={f} className="size-24" />
              <p className="mt-4 font-display font-bold text-ink">{f.name}</p>
              <p className="text-sm font-semibold text-accent-600">{f.role}</p>
              <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{f.bio}</p>
              <div className="mt-auto flex gap-2 pt-5">
                <Button size="sm" variant="outline" onClick={() => setEditing({ ...f })}>
                  Modifier
                </Button>
                <ConfirmButton onConfirm={() => remove(f.id)}>Supprimer</ConfirmButton>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Modifier le fondateur" : "Nouveau fondateur"}>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <ImageUpload
              label="Photo"
              folder="founders"
              round
              value={editing.photo_url}
              onChange={(url) => setEditing({ ...editing, photo_url: url })}
            />
            <Field label="Nom" id="f-name">
              <Input id="f-name" required value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </Field>
            <Field label="Rôle" id="f-role">
              <Input id="f-role" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value })} placeholder="Fondateur, Coordinatrice…" />
            </Field>
            <Field label="Petite bio" id="f-bio">
              <Textarea id="f-bio" rows={4} maxLength={400} value={editing.bio} onChange={(e) => setEditing({ ...editing, bio: e.target.value })} />
            </Field>
            <Field label="Ordre d'affichage" id="f-order" hint="(0 = en premier)">
              <Input id="f-order" type="number" value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} className="max-w-32" />
            </Field>
            <FormError>{error}</FormError>
            <Button type="submit" className="w-full" size="lg" loading={pending}>
              Enregistrer
            </Button>
          </form>
        )}
      </Modal>
    </>
  );
}
