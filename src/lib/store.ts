"use client";

import { useSyncExternalStore } from "react";

/**
 * Store kecil berasaskan localStorage untuk data mock (tahap FE sahaja).
 * Hook mengembalikan:
 *   undefined = belum hydrate
 *   null      = tiada data
 *   T         = ada data
 */
export function createPersistedStore<T>(key: string) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedValue: T | null = null;
  // Fallback dalam memori jika localStorage disekat (mod peribadi dsb.)
  let memory: { value: T | null } | null = null;

  function read(): T | null {
    if (memory) return memory.value;
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return cachedValue;
    }
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cachedValue = raw ? (JSON.parse(raw) as T) : null;
      } catch {
        cachedValue = null;
      }
    }
    return cachedValue;
  }

  function subscribe(callback: () => void) {
    listeners.add(callback);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) callback();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(callback);
      window.removeEventListener("storage", onStorage);
    };
  }

  function set(value: T | null) {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      memory = { value };
    }
    listeners.forEach((l) => l());
  }

  function useValue(): T | null | undefined {
    return useSyncExternalStore(subscribe, read, () => undefined);
  }

  return { useValue, get: read, set };
}
