"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Field";
import { cn } from "@/lib/utils";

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
  const [show, setShow] = useState(false);
  const checks = [
    { ok: pwd.length >= 8, label: "8 caractères minimum" },
    { ok: /[A-Za-z]/.test(pwd) && /\d/.test(pwd), label: "Lettres et chiffres" },
    { ok: pwd.length > 0 && pwd === confirm, label: "Les deux sont identiques" },
  ];
  return (
    <div className="space-y-3">
      <div className="relative">
        <Input type={show ? "text" : "password"} value={pwd} onChange={(e) => onPwd(e.target.value)} placeholder="Nouveau mot de passe" autoComplete="new-password" aria-label="Nouveau mot de passe" />
        <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-2 py-1 text-xs font-semibold text-brand">
          {show ? "Masquer" : "Afficher"}
        </button>
      </div>
      <Input type={show ? "text" : "password"} value={confirm} onChange={(e) => onConfirm(e.target.value)} placeholder="Confirme le mot de passe" autoComplete="new-password" aria-label="Confirmation" />
      <ul className="flex flex-wrap gap-1.5">
        {checks.map((c) => (
          <li key={c.label} className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", c.ok ? "bg-brand text-white" : "bg-surface text-ink-soft")}>
            {c.ok ? "✓" : "○"} {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
