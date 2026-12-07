import { HandHeart, MessagesSquare, Mic, Music, PencilRuler, Sparkles, type LucideIcon } from "lucide-react";
import type { EventCategory } from "@/lib/types";

const ICONS: Record<EventCategory, LucideIcon> = {
  conference: Mic,
  atelier: PencilRuler,
  echange: MessagesSquare,
  priere: HandHeart,
  concert: Music,
  autre: Sparkles,
};

/** Icône du type d'activité (remplace les emojis). */
export function CategoryIcon({ category, className = "inline-block size-4 shrink-0 align-[-0.15em]" }: { category: string; className?: string }) {
  const Icon = ICONS[category as EventCategory] ?? Sparkles;
  return <Icon className={className} aria-hidden strokeWidth={1.9} />;
}
