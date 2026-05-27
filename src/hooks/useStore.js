import { useState, useEffect, useCallback } from 'react';
import poStore from '../store/poStore';

export function useStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsub = poStore.subscribe(() => setTick((t) => t + 1));
    return unsub;
  }, []);

  return poStore;
}

export function useStoreData(selector) {
  const [data, setData] = useState(() => selector(poStore));

  useEffect(() => {
    const unsub = poStore.subscribe(() => {
      setData(selector(poStore));
    });
    return unsub;
  }, [selector]);

  return data;
}
