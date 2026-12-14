import { useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { defaultHomeLayout, HomeLayoutRepository } from '@/lib/home-layout';

import {
  LayoutRepository,
  PROGRESS_LAYOUT_KEY,
  PROGRESS_WIDGET_LAYOUT,
  defaultProgressLayout,
  type WidgetLayout,
} from '@/lib/widget-layout';
const progressRepository = new LayoutRepository(
  AsyncStorage,
  PROGRESS_LAYOUT_KEY,
  PROGRESS_WIDGET_LAYOUT,
);
export function useProgressLayout() {
  return useLayout(progressRepository, defaultProgressLayout);
}
const repository = new HomeLayoutRepository(AsyncStorage);

export function useHomeLayout() {
  return useLayout(repository, defaultHomeLayout);
}
function useLayout<Id extends string>(
  repository: LayoutRepository<Id>,
  defaults: () => WidgetLayout<Id>,
) {
  const [customized, setCustomized] = useState(false);
  const [layout, setLayout] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const mounted = useRef(false);
  const busy = useRef(false);

  async function load() {
    if (busy.current) return;
    busy.current = true;
    try {
      const saved = await repository.read();
      if (mounted.current) {
        setLayout(saved ?? defaults());
        setCustomized(saved !== null);
        setLoadError(false);
      }
    } catch {
      if (mounted.current) setLoadError(true);
    } finally {
      busy.current = false;
      if (mounted.current) setLoading(false);
    }
  }
  useEffect(() => {
    let current = true;
    mounted.current = true;
    busy.current = true;
    void repository
      .read()
      .then(
        (saved) => {
          if (current) {
            setLayout(saved ?? defaults());
            setCustomized(saved !== null);
            setLoadError(false);
          }
        },
        () => {
          if (current) setLoadError(true);
        },
      )
      .finally(() => {
        if (current) {
          busy.current = false;
          setLoading(false);
        }
      });
    return () => {
      current = false;
      mounted.current = false;
    };
  }, [repository, defaults]);

  async function save(next: WidgetLayout<Id>) {
    if (busy.current) return false;
    busy.current = true;
    setSaving(true);
    setSaveError(false);
    try {
      const clean = await repository.save(next);
      if (mounted.current) {
        setLayout(clean);
        setCustomized(true);
        setLoadError(false);
      }
      return true;
    } catch {
      if (mounted.current) setSaveError(true);
      return false;
    } finally {
      busy.current = false;
      if (mounted.current) setSaving(false);
    }
  }
  return {
    layout,
    customized,
    loading,
    saving,
    loadError,
    saveError,
    load: () => {
      setLoading(true);
      return load();
    },
    save,
    clearSaveError: () => setSaveError(false),
  };
}
