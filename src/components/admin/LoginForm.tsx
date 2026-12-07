"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { Button } from "@/components/ui/Button";
import { Field, FormError, Input } from "@/components/ui/Field";
import { PasswordInput } from "@/components/ui/PasswordInput";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(undefined);
        if (!isSupabaseConfigured) return setError("Supabase n'est pas encore configuré (voir README).");
        const form = new FormData(e.currentTarget);
        setPending(true);
        // Connexion dans le navigateur : la session est écrite directement dans les cookies,
        // elle reste donc valable sur toutes les pages de l'espace admin.
        const { error } = await createClient().auth.signInWithPassword({
          email: String(form.get("email") ?? "").trim(),
          password: String(form.get("password") ?? ""),
        });
        if (error) {
          setPending(false);
          return setError("Email ou mot de passe incorrect.");
        }
        // Vérifie que la session est bien gardée avant d'ouvrir l'espace admin.
        if (!document.cookie.includes("auth-token")) {
          setPending(false);
          return setError(
            "Connexion réussie, mais ton navigateur bloque les cookies de ce site : la session ne peut pas être gardée. Autorise les cookies (Chrome › Paramètres › Paramètres des sites › Cookies tiers et données de sites) ou ouvre le site dans Chrome directement plutôt que depuis une autre application.",
          );
        }
        const check = await fetch("/api/admin/session", { cache: "no-store", credentials: "same-origin" })
          .then((r) => r.json())
          .catch(() => ({ ok: false, reason: "network" }));
        if (!check.ok) {
          setPending(false);
          return setError(`Connexion réussie, mais le serveur ne reçoit pas la session (code : ${check.reason}). Envoie ce code au support technique.`);
        }
        router.replace(next.startsWith("/admin") && !next.startsWith("/admin/login") ? next : "/admin");
        router.refresh();
      }}
    >
      <Field label="Email" id="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Mot de passe" id="password">
        <PasswordInput id="password" name="password" autoComplete="current-password" required />
      </Field>
      <FormError>{error}</FormError>
      <Button type="submit" size="lg" className="w-full" loading={pending}>
        Se connecter
      </Button>
    </form>
  );
}
