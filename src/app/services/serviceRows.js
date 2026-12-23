import { SERVICES } from "@/lib/offer";
import { trackAttrs } from "@/lib/trackAttrs";

export function serviceRows(entry, withIds = false) {
  return SERVICES.map((service) => ({
    id: withIds ? service.id : undefined,
    href: service.href,
    title: service.name,
    text: service.question,
    symbol: service.symbol,
    color: service.color,
    track: trackAttrs("service_select", { service: service.id, entry }),
  }));
}
