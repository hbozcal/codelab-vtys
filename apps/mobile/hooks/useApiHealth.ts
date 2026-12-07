import { useCallback, useEffect, useState } from 'react';
import { appConfig } from '@/lib/config';
import { healthCheck } from '@/lib/api';

export type ApiHealthState = {
  online: boolean | null;
  checking: boolean;
  refresh: () => Promise<void>;
};

export function useApiHealth(pollMs = 45_000): ApiHealthState {
  const [online, setOnline] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(false);

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      await healthCheck();
      setOnline(true);
    } catch {
      try {
        const res = await fetch(`${appConfig.apiUrl}/api/health`, {
          method: 'GET',
        });
        setOnline(res.ok);
      } catch {
        setOnline(false);
      }
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), pollMs);
    return () => clearInterval(id);
  }, [refresh, pollMs]);

  return { online, checking, refresh };
}