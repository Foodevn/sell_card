import { orderNote } from "@shared/lib/auto-notes";
import type { OrderEventDto } from "@shared/models/dto/order.dto";
import { useMessages } from "@/i18n/messages";

/** Lịch sử đơn, mới nhất lên đầu. */
export function OrderTimeline({ events }: { events: OrderEventDto[] }) {
  const t = useMessages();
  return (
    <ol className="flex flex-col">
      {[...events].reverse().map((event) => (
        <li key={`${event.status}-${event.at}`} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-3 border-b border-rule px-4 py-3 text-sm last:border-b-0 sm:px-6">
          <span className="tabular font-mono text-xs text-mute">{t.format.dateTime(event.at)}</span>
          <span>
            <span className="font-semibold">{t.orderStatuses[event.status]}</span>
            {event.note && <span className="block text-mute">{orderNote(event.note, t)}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
