import { useCallback, useEffect, useState } from 'react';
import { fetchProgressResilient } from '@/lib/api';

export function useProgressMap() {
  const [map, setMap] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [stale, setStale] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const { data, stale: isStale } = await fetchProgressResilient();
      const next: Record<string, boolean> = {};
      for (const item of data.items) {
        if (item.completedAt) {
          next[`${item.track}:${item.slug}`] = true;
        }
      }
      setMap(next);
      setStale(isStale);
    } catch {
      setMap({});
      setStale(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { map, loading, stale, reload };
}