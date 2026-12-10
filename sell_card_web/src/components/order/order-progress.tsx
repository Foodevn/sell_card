import { ORDER_PROGRESS, ORDER_PROGRESS_LABELS, ORDER_STATUS_LABELS, type OrderStatus } from "@/constants/orders";
import { cx, formatDateTime } from "@/lib/format";
import type { OrderEventDto } from "@/models/dto/order.dto";

// Thanh tiến trình đơn: Đã đặt -> Đang đóng gói -> Đang giao -> Đã giao, mỗi bước kèm thời điểm.
// Đơn đã hủy / hoàn trả: hiện thêm dòng báo kèm lý do.

export function OrderProgress({ status, events }: { status: OrderStatus; events: OrderEventDto[] }) {
  const reached = new Map(events.map((event) => [event.status, event]));
  const ended = status === "cancelled" || status === "returned" ? reached.get(status) : undefined;

  return (
    <div className="flex flex-col gap-4">
      <ol className="grid grid-cols-4">
        {ORDER_PROGRESS.map((step, index) => {
          const event = reached.get(step);
          const current = step === status;
          return (
            <li key={step} className="flex flex-col gap-2">
              <div className="flex items-center" aria-hidden="true">
                <span
                  className={cx(
                    "size-3.5 flex-none border-2",
                    event ? "border-ink bg-ink" : "border-rule bg-cell",
                    current && "border-accent bg-accent",
                  )}
                />
                {index < ORDER_PROGRESS.length - 1 && (
                  <span className={cx("h-0.5 flex-1", reached.has(ORDER_PROGRESS[index + 1]) ? "bg-ink" : "bg-rule")} />
                )}
              </div>
              <div className="pr-2">
                <p className={cx("text-xs leading-snug sm:text-sm", event ? "font-semibold" : "text-mute")}>
                  {ORDER_PROGRESS_LABELS[step]}
                  {current && <span className="sr-only"> (bước hiện tại)</span>}
                  {!event && <span className="sr-only"> (chưa tới)</span>}
                </p>
                {event && <p className="tabular font-mono text-[11px] text-mute sm:text-xs">{formatDateTime(event.at)}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {ended && (
        <p className="border-l-[3px] border-sold bg-cell px-3 py-2.5 text-sm">
          <span className="font-semibold">{ORDER_STATUS_LABELS[ended.status]}</span> lúc {formatDateTime(ended.at)}
          {ended.note && <>: {ended.note}</>}
        </p>
      )}
    </div>
  );
}
