import { IconCalendar } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export function EventPoster({ src, title, className }: { src: string | null; title: string; className?: string }) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={`Affiche : ${title}`} className={cn("h-full w-full object-cover", className)} loading="lazy" />
    );
  }
  return (
    <div className={cn("grid h-full w-full place-items-center bg-brand-50 p-6 text-center", className)}>
      <div>
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-white text-brand shadow-soft">
          <IconCalendar className="size-7" />
        </span>
        <p className="mt-4 font-display text-lg font-bold leading-snug text-brand">{title}</p>
      </div>
    </div>
  );
}
