import { useCallback, useEffect, useMemo, useState } from "react";
import { client } from "../lib/client";
import type { NeedRow, PickupRow, PointRow, StockRow } from "../lib/types";
import { useLiveSubscription } from "./useLiveSubscription";

type Page<T> = { data: T[]; nextToken?: string | null };

/** Follow nextToken until the whole list is loaded (demo-scale data). */
async function listAll<T>(fetchPage: (nextToken?: string | null) => Promise<Page<T>>): Promise<T[]> {
  const rows: T[] = [];
  let token: string | null | undefined;
  do {
    const page = await fetchPage(token);
    rows.push(...page.data);
    token = page.nextToken;
  } while (token);
  return rows;
}

export type Board = {
  points: PointRow[];
  stock: StockRow[];
  needs: NeedRow[];
  pickups: PickupRow[];
  pointById: Map<string, PointRow>;
  needById: Map<string, NeedRow>;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

/**
 * The whole shared board in one place: points, stock, needs and pickups.
 * Every screen derives its view from this, and it refetches on live events.
 */
export function useBoard(): Board {
  const [points, setPoints] = useState<PointRow[]>([]);
  const [stock, setStock] = useState<StockRow[]>([]);
  const [needs, setNeeds] = useState<NeedRow[]>([]);
  const [pickups, setPickups] = useState<PickupRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const [p, s, n, k] = await Promise.all([
        listAll((nextToken) => client.models.Point.list({ nextToken, limit: 1000 })),
        listAll((nextToken) => client.models.StockItem.list({ nextToken, limit: 1000 })),
        listAll((nextToken) => client.models.Need.list({ nextToken, limit: 1000 })),
        listAll((nextToken) => client.models.Pickup.list({ nextToken, limit: 1000 })),
      ]);
      setPoints(p);
      setStock(s);
      setNeeds(n);
      setPickups(k);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the board.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);
  useLiveSubscription(() => void refresh());

  const pointById = useMemo(() => new Map(points.map((p) => [p.id, p])), [points]);
  const needById = useMemo(() => new Map(needs.map((n) => [n.id, n])), [needs]);

  return { points, stock, needs, pickups, pointById, needById, loading, error, refresh };
}
