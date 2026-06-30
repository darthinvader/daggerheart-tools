import { useEffect, useRef } from 'react';

/** Keeps a ref aligned with the latest value without updating refs during render. */
export function useSyncRef<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}
