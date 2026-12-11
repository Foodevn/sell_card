import { ORDER_STATUS_LABELS } from "@/constants/orders";
import { formatDateTime } from "@/lib/format";
import type { OrderEventDto } from "@/models/dto/order.dto";

/** Lịch sử đơn, mới nhất lên đầu. */
export function OrderTimeline({ events }: { events: OrderEventDto[] }) {
  return (
    <ol className="flex flex-col">
      {[...events].reverse().map((event) => (
        <li key={`${event.status}-${event.at}`} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-3 border-b border-rule px-4 py-3 text-sm last:border-b-0 sm:px-6">
          <span className="tabular font-mono text-xs text-mute">{formatDateTime(event.at)}</span>
          <span>
            <span className="font-semibold">{ORDER_STATUS_LABELS[event.status]}</span>
            {event.note && <span className="block text-mute">{event.note}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
