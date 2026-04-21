// hooks/useNetworkStatus.ts
// Network connectivity detection using fetch-based polling
// (expo-network or @react-native-community/netinfo can be swapped in for native builds)

import { useState, useEffect, useRef, useCallback } from 'react';

interface NetworkStatus {
  isOnline: boolean;
  isChecking: boolean;
  lastChecked: Date | null;
  recheck: () => Promise<void>;
}

const CHECK_URL = 'https://www.google.com/generate_204';
const POLL_INTERVAL_MS = 15000; // recheck every 15s
const CHECK_TIMEOUT_MS = 5000;

async function checkConnectivity(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
    const response = await fetch(CHECK_URL, {
      method: 'HEAD',
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    return response.ok || response.status === 204;
  } catch {
    return false;
  }
}

export function useNetworkStatus(): NetworkStatus {
  const [isOnline, setIsOnline] = useState(true);
  const [isChecking, setIsChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const recheck = useCallback(async () => {
    setIsChecking(true);
    const online = await checkConnectivity();
    setIsOnline(online);
    setLastChecked(new Date());
    setIsChecking(false);
  }, []);

  useEffect(() => {
    recheck();
    intervalRef.current = setInterval(recheck, POLL_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [recheck]);

  return { isOnline, isChecking, lastChecked, recheck };
}
