"use client";

import { PasswordInput } from "@/components/ui/PasswordInput";
import { cn } from "@/lib/utils";
import { Check, Circle } from "lucide-react";

export function PasswordFields({
  pwd,
  confirm,
  onPwd,
  onConfirm,
}: {
  pwd: string;
  confirm: string;
  onPwd: (v: string) => void;
  onConfirm: (v: string) => void;
}) {
  const checks = [
    { ok: pwd.length >= 8, label: "8 caractères minimum" },
    { ok: /[A-Za-z]/.test(pwd) && /\d/.test(pwd), label: "Lettres et chiffres" },
    { ok: pwd.length > 0 && pwd === confirm, label: "Les deux sont identiques" },
  ];
  return (
    <div className="space-y-3">
      <PasswordInput value={pwd} onChange={(e) => onPwd(e.target.value)} placeholder="Nouveau mot de passe" autoComplete="new-password" aria-label="Nouveau mot de passe" />
      <PasswordInput value={confirm} onChange={(e) => onConfirm(e.target.value)} placeholder="Confirme le mot de passe" autoComplete="new-password" aria-label="Confirmation" />
      <ul className="flex flex-wrap gap-1.5">
        {checks.map((c) => (
          <li key={c.label} className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", c.ok ? "bg-brand text-white" : "bg-surface text-ink-soft")}>
            {c.ok ? <Check className="inline size-3.5" aria-hidden /> : <Circle className="inline size-3" aria-hidden />} {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
