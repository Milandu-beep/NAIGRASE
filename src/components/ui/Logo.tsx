import { cn } from "@/lib/utils";

export const LOGO_SRC = process.env.NEXT_PUBLIC_LOGO_URL || "/logo.png";

/** Logo NAIGRASE affiché en entier (object-contain, jamais rogné). */
export function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={LOGO_SRC} alt="NAIGRASE" className={cn("h-10 w-auto object-contain", className)} />
  );
}
