import { useEffect, useRef } from "react";
import { client } from "../lib/client";

/**
 * Live board: run `refresh` whenever anything on the board changes.
 *
 * - `onBoardChange` fires after every custom mutation (claim, release,
 *   deliver, save/cancel need, adjust stock). Those Lambdas write to DynamoDB
 *   directly, so the model subscriptions would never fire for them.
 * - Point and StockItem rows are created/deleted by their owner through the
 *   normal model API, so those model events are watched too.
 *
 * Bursts are debounced into one refetch.
 */
export function useLiveSubscription(refresh: () => void) {
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const call = () => {
      clearTimeout(timer);
      timer = setTimeout(() => refreshRef.current(), 150);
    };
    const handlers = { next: call, error: (err: unknown) => console.warn("live update error", err) };
    const subscriptions = [
      client.subscriptions.onBoardChange().subscribe(handlers),
      client.models.Point.onCreate().subscribe(handlers),
      client.models.Point.onUpdate().subscribe(handlers),
      client.models.Point.onDelete().subscribe(handlers),
      client.models.StockItem.onCreate().subscribe(handlers),
      client.models.StockItem.onDelete().subscribe(handlers),
    ];
    return () => {
      clearTimeout(timer);
      subscriptions.forEach((subscription) => subscription.unsubscribe());
    };
  }, []);
}
