"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/lib/types";
import { Check } from "lucide-react";

/**
 * Bloc d'information « verrouillé » : affiché en grisé tant qu'on n'a pas cliqué sur Modifier.
 * En mode édition, le bloc s'illumine et propose Enregistrer / Annuler.
 */
export function EditableSection({
  title,
  icon,
  view,
  edit,
  onEdit,
  onSave,
  onCancel,
  className,
  locked,
}: {
  title: string;
  icon?: React.ReactNode;
  view: React.ReactNode;
  edit: React.ReactNode;
  onEdit?: () => void;
  onSave: () => Promise<ActionResult<unknown>>;
  onCancel?: () => void;
  className?: string;
  locked?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [flash, setFlash] = useState(false);

  async function save() {
    setSaving(true);
    setError(undefined);
    const res = await onSave();
    setSaving(false);
    if (!res.ok) return setError(res.error);
    setEditing(false);
    setFlash(true);
    setTimeout(() => setFlash(false), 1800);
  }

  return (
    <section
      className={cn(
        "rounded-3xl p-5 transition-all duration-300 sm:p-6",
        editing ? "bg-white shadow-lift ring-2 ring-brand/20" : "bg-white/70 shadow-soft",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl text-lg", editing ? "bg-brand text-white" : "bg-surface text-ink-soft")}>
              {icon}
            </span>
          )}
          <h2 className={cn("truncate font-display text-base font-bold", editing ? "text-ink" : "text-ink-soft")}>{title}</h2>
          {flash && <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand inline-flex items-center gap-1"><Check className="size-3.5" aria-hidden /> Enregistré</span>}
        </div>
        {!editing && (
          <button
            type="button"
            disabled={!!locked}
            title={locked}
            onClick={() => {
              onEdit?.();
              setEditing(true);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand transition hover:bg-brand hover:text-white disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z" />
            </svg>
            Modifier
          </button>
        )}
      </header>

      {editing ? (
        <div className="mt-5">
          {edit}
          {error && <p className="mt-4 rounded-2xl bg-accent-50 px-4 py-3 text-sm font-medium text-accent-600">{error}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={save} loading={saving}>
              Enregistrer
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                onCancel?.();
                setError(undefined);
                setEditing(false);
              }}
            >
              Annuler
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 select-none text-ink-soft [&_*]:text-inherit" aria-disabled>
          {view}
        </div>
      )}
    </section>
  );
}

/** Ligne « libellé : valeur » pour les vues verrouillées. */
export function ReadRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-surface px-4 py-3">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] opacity-70">{label}</p>
      <div className="mt-0.5 font-medium">{children || <span className="italic opacity-60">Non renseigné</span>}</div>
    </div>
  );
}
