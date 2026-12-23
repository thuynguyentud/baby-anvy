import { liveQuery } from 'dexie';
import { type DependencyList, useEffect, useState } from 'react';

type Result<T> = { value: T } | { error: unknown } | null;

/** Runs a database query and re-runs it when the data changes. Undefined while loading. */
export function useLive<T>(query: () => Promise<T>, deps: DependencyList): T | undefined {
  const [result, setResult] = useState<Result<T>>(null);
  useEffect(() => {
    setResult(null);
    const subscription = liveQuery(query).subscribe({
      next: (value) => setResult({ value }),
      error: (error: unknown) => setResult({ error }),
    });
    return () => subscription.unsubscribe();
  }, deps);
  if (result && 'error' in result) throw result.error;
  return result?.value;
}
