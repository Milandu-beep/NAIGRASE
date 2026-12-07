import { formatPrice, lowestPrice } from "@/lib/utils";
import type { PublicEvent } from "@/lib/types";

/** « Gratuit », « 10 000 CDF » ou « Dès 10 000 CDF » selon les billets de l'activité. */
export function priceText(event: PublicEvent) {
  if (!event.requires_reservation) return "Entrée libre";
  if (!event.is_paid) return "Gratuit";
  const low = lowestPrice(event.ticket_types);
  if (!low) return "Gratuit";
  const several = event.ticket_types.filter((t) => Number(t.price) > 0).length > 1;
  return `${several ? "Dès " : ""}${formatPrice(Number(low.price), low.currency)}`;
}
