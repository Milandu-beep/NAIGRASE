"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { AdminAvatar } from "./AdminAvatar";
import { ConfirmButton } from "./ConfirmButton";
import { createAdmin, removeAdmin, resetAdminPassword } from "@/lib/actions/team";
import { formatShortDateTime } from "@/lib/utils";
import type { AdminProfile } from "@/lib/admin-data";

export function TeamManager({ team, meId }: { team: AdminProfile[]; meId: string }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [created, setCreated] = useState<{ email: string; name: string; password: string } | null>(null);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const names = Object.fromEntries(team.map((a) => [a.user_id, a.display_name || a.email || "Admin"]));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(undefined);
    startTransition(async () => {
      const res = await createAdmin({ email, display_name: name });
      if (!res.ok) return setError(res.error);
      setCreated({ email, name, password: res.data!.password });
      setAdding(false);
      setEmail("");
      setName("");
      router.refresh();
    });
  }

  function reset(a: AdminProfile) {
    startTransition(async () => {
      const res = await resetAdminPassword(a.user_id);
      if (!res.ok) return setError(res.error);
      setCreated({ email: a.email ?? "", name: a.display_name, password: res.data!.password });
      router.refresh();
    });
  }

  const shareText = created
    ? `Bonjour ${created.name} 👋\nTu es maintenant admin NAIGRASE.\n\nConnexion : ${typeof window !== "undefined" ? window.location.origin : ""}/admin\nEmail : ${created.email}\nMot de passe provisoire : ${created.password}\n\nTu devras choisir ton propre mot de passe à la 1re connexion.`
    : "";

  return (
    <div className="space-y-5">
      {created && (
        <div className="rounded-[2rem] bg-brand p-6 text-white shadow-lift">
          <p className="text-sm font-bold uppercase tracking-wider text-white/70">Accès créé pour {created.name}</p>
          <p className="mt-3 text-sm text-white/80">Mot de passe provisoire (affiché une seule fois) :</p>
          <p className="mt-1 select-all rounded-2xl bg-white/15 px-4 py-3 font-mono text-2xl font-bold tracking-wider">{created.password}</p>
          <p className="mt-2 text-sm text-white/80">À la 1re connexion, {created.name} devra choisir son propre mot de passe.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-accent px-4 py-2 text-sm font-bold text-white"
            >
              Envoyer par WhatsApp
            </a>
            <button onClick={() => navigator.clipboard?.writeText(shareText)} className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold">
              Copier
            </button>
            <button onClick={() => setCreated(null)} className="rounded-full px-4 py-2 text-sm font-semibold text-white/80">
              Fermer
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {team.map((a) => (
          <div key={a.user_id} className="flex flex-col rounded-3xl bg-white p-5 shadow-soft">
            <div className="flex items-center gap-3">
              <AdminAvatar name={a.display_name || a.email || "A"} url={a.avatar_url} className="size-14" />
              <div className="min-w-0">
                <p className="truncate font-display font-bold text-ink">
                  {a.display_name || "Sans nom"} {a.user_id === meId && <span className="text-xs font-semibold text-accent-600">(toi)</span>}
                </p>
                <p className="truncate text-sm text-ink-soft">{a.email}</p>
              </div>
            </div>
            <div className="mt-4 space-y-1 text-xs text-ink-soft">
              <p>Admin depuis le {formatShortDateTime(a.created_at)}</p>
              {a.created_by && <p>Ajouté par {names[a.created_by] ?? "un admin"}</p>}
              {a.must_change_password && <p className="font-semibold text-accent-600">En attente de 1re connexion</p>}
            </div>
            {a.user_id !== meId && (
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <Button size="sm" variant="outline" onClick={() => reset(a)} loading={pending}>
                  Nouveau mot de passe
                </Button>
                <ConfirmButton confirmLabel="Retirer l'accès ?" onConfirm={() => startTransition(async () => {
                  const res = await removeAdmin(a.user_id);
                  if (!res.ok) setError(res.error);
                  router.refresh();
                })}>
                  Retirer
                </ConfirmButton>
              </div>
            )}
          </div>
        ))}

        {adding ? (
          <form onSubmit={submit} className="rounded-3xl bg-white p-5 shadow-lift ring-2 ring-brand/20">
            <p className="font-display font-bold text-ink">Nouvel admin</p>
            <div className="mt-4 space-y-3">
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Prénom (ex. Grâce)" aria-label="Prénom" autoFocus required />
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" required />
            </div>
            <p className="mt-3 text-xs text-ink-soft">Un mot de passe provisoire sera généré. Il devra être changé à la 1re connexion.</p>
            <div className="mt-4 flex gap-2">
              <Button type="submit" loading={pending} className="flex-1">
                Créer l&apos;accès
              </Button>
              <Button type="button" variant="ghost" onClick={() => setAdding(false)}>
                Annuler
              </Button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="grid min-h-48 place-items-center rounded-3xl bg-white/60 p-6 text-center shadow-soft transition hover:bg-white hover:shadow-lift"
          >
            <span>
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-3xl text-white shadow-soft">+</span>
              <span className="mt-3 block font-display font-bold text-ink">Ajouter un admin</span>
            </span>
          </button>
        )}
      </div>
      {error && <p className="rounded-2xl bg-accent-50 px-4 py-3 text-sm font-semibold text-accent-600">{error}</p>}
    </div>
  );
}
