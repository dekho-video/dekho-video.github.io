import React from 'react';

function safeRead<T>(key: string): T | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw != null) return JSON.parse(raw) as T;
  } catch (e) { /* file:// or privacy mode: no storage */ }
  return undefined;
}

function safeWrite(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
}

export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = React.useState<T>(() => {
    const stored = safeRead<T>(key);
    return stored === undefined ? initial : stored;
  });
  const set = React.useCallback((next: T | ((prev: T) => T)) => {
    setValue((prev: T) => {
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
      safeWrite(key, resolved);
      return resolved;
    });
  }, [key]);
  return [value, set] as const;
}

export function FileCard(props: { children?: React.ReactNode }) {
  return React.createElement('div', { className: 'file-card' }, props.children);
}

export function FileRouter(props: { children?: React.ReactNode }) {
  return React.createElement(React.Fragment, null, props.children);
}
