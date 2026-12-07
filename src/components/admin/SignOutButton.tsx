"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

/** Déconnexion côté navigateur : les cookies de session sont effacés à coup sûr. */
export function SignOutButton({ className, children = "Déconnexion" }: { className?: string; children?: React.ReactNode }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      className={className}
      onClick={async () => {
        setPending(true);
        await createClient().auth.signOut();
        router.replace("/admin/login");
        router.refresh();
      }}
    >
      {children}
    </button>
  );
}
