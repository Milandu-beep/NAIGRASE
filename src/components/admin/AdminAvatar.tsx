import { cn } from "@/lib/utils";

export function AdminAvatar({ name, url, className = "size-10" }: { name: string; url: string | null; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={name} className={cn(className, "shrink-0 rounded-full object-cover ring-2 ring-white")} />
  ) : (
    <span className={cn(className, "grid shrink-0 place-items-center rounded-full bg-accent font-display text-sm font-bold text-white ring-2 ring-white")}>
      {initials || "A"}
    </span>
  );
}
