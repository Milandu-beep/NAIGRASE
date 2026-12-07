"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { PasswordFields } from "./PasswordFields";
import { SignOutButton } from "./SignOutButton";
import { changeMyPassword } from "@/lib/actions/team";
import { LockKeyhole } from "lucide-react";

export function FirstLoginPassword({ name }: { name: string }) {
  const router = useRouter();
  const [pwd, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <main className="grid min-h-dvh place-items-center bg-surface px-4 py-10">
      <div className="w-full max-w-md">
        <Logo className="mx-auto h-10" />
        <div className="mt-8 rounded-[2rem] bg-white p-6 shadow-lift sm:p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand"><LockKeyhole className="size-6" aria-hidden /></span>
          <h1 className="mt-3 font-display text-2xl font-bold text-ink">Bienvenue {name}</h1>
          <p className="mt-2 text-ink-soft">
            Tu t&apos;es connecté avec un mot de passe provisoire. Choisis ton propre mot de passe pour accéder à l&apos;espace admin.
          </p>
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setError(undefined);
              startTransition(async () => {
                const res = await changeMyPassword(pwd, confirm);
                if (!res.ok) return setError(res.error);
                router.refresh();
              });
            }}
          >
            <PasswordFields pwd={pwd} confirm={confirm} onPwd={setPwd} onConfirm={setConfirm} />
            {error && <p className="rounded-2xl bg-accent-50 px-4 py-3 text-sm font-semibold text-accent-600">{error}</p>}
            <Button type="submit" size="lg" className="w-full" loading={pending}>
              Enregistrer et continuer
            </Button>
          </form>
        </div>
        <div className="mt-4 text-center">
          <SignOutButton className="text-sm font-semibold text-ink-soft hover:text-ink">Se déconnecter</SignOutButton>
        </div>
      </div>
    </main>
  );
}
