"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Field";
import { AdminAvatar } from "./AdminAvatar";
import { EditableSection, ReadRow } from "./EditableSection";
import { ImageUpload } from "./ImageUpload";
import { PasswordFields } from "./PasswordFields";
import { changeMyPassword, updateMyProfile } from "@/lib/actions/team";
import type { AdminProfile } from "@/lib/admin-data";
import { LockKeyhole, UserRound } from "lucide-react";

export function ProfileEditor({ me }: { me: AdminProfile }) {
  const router = useRouter();
  const [name, setName] = useState(me.display_name);
  const [avatar, setAvatar] = useState<string | null>(me.avatar_url);
  const [pwd, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <EditableSection
        title="Photo et prénom"
        icon={<UserRound className="size-5" />}
        onCancel={() => {
          setName(me.display_name);
          setAvatar(me.avatar_url);
        }}
        onSave={async () => {
          const res = await updateMyProfile({ display_name: name, avatar_url: avatar });
          if (res.ok) router.refresh();
          return res;
        }}
        view={
          <div className="flex items-center gap-4">
            <div className="opacity-80 grayscale-[30%]">
              <AdminAvatar name={me.display_name || me.email || "A"} url={me.avatar_url} className="size-20" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <ReadRow label="Prénom affiché">{me.display_name}</ReadRow>
              <ReadRow label="Email de connexion">{me.email}</ReadRow>
            </div>
          </div>
        }
        edit={
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
            <ImageUpload label="" folder="avatars" round value={avatar} onChange={setAvatar} />
            <div className="w-full flex-1 space-y-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-ink">Prénom affiché</span>
                <Input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
              </label>
              <p className="text-xs text-ink-soft">Le tableau de bord t&apos;accueillera avec « Bonjour {name || "…"} ».</p>
            </div>
          </div>
        }
      />

      <EditableSection
        title="Mot de passe"
        icon={<LockKeyhole className="size-5" />}
        onCancel={() => {
          setPwd("");
          setConfirm("");
        }}
        onSave={async () => {
          const res = await changeMyPassword(pwd, confirm);
          if (res.ok) {
            setPwd("");
            setConfirm("");
          }
          return res;
        }}
        view={<ReadRow label="Mot de passe">••••••••••</ReadRow>}
        edit={<PasswordFields pwd={pwd} confirm={confirm} onPwd={setPwd} onConfirm={setConfirm} />}
      />
    </div>
  );
}
