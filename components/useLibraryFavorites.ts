import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';
import {
  LIBRARY_FAVORITES_KEY,
  readFavorites,
  waitForFavoriteWrites,
  queueFavoriteWrite,
} from '@/lib/library-discovery';

function toggleId(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids];
}
export function useLibraryFavorites(enabled: boolean) {
  const [ids, setIds] = useState<string[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, retry] = useState(0);
  const generation = useRef<symbol | undefined>(undefined);
  useEffect(() => {
    if (!enabled) return;
    const token = Symbol();
    generation.current = token;
    waitForFavoriteWrites()
      .then(() => {
        if (token === generation.current) setState('loading');
        return AsyncStorage.getItem(LIBRARY_FAVORITES_KEY);
      })
      .then(readFavorites)
      .then((saved) => {
        if (token === generation.current) {
          setIds(saved);
          setState('ready');
        }
      })
      .catch(() => {
        if (token === generation.current) setState('error');
      });
    return () => {
      generation.current = undefined;
    };
  }, [enabled, attempt]);

  function toggle(id: string) {
    if (state !== 'ready') return;
    const token = generation.current;
    setIds((old) => toggleId(old, id));
    queueFavoriteWrite(async () => {
      const saved = readFavorites(
        await AsyncStorage.getItem(LIBRARY_FAVORITES_KEY),
      );
      await AsyncStorage.setItem(
        LIBRARY_FAVORITES_KEY,
        JSON.stringify(toggleId(saved, id)),
      );
    }).catch(() => {
      if (generation.current === token) {
        setIds((old) => toggleId(old, id));
        setState('error');
      }
    });
  }
  return { ids, state, toggle, reload: () => retry((a) => a + 1) };
}
