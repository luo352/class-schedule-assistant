import { useCallback, useState } from 'react';

interface UseRetryOptions {
  maxRetries?: number;
  initialDelay?: number;
  backoffMultiplier?: number;
}

export function useRetry<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  options: UseRetryOptions = {}
): [T, { retries: number; isRetrying: boolean }] {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    backoffMultiplier = 2
  } = options;

  const [retries, setRetries] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);

  const executeWithRetry = useCallback(async (...args: Parameters<T>): Promise<ReturnType<T>> => {
    let attempt = 0;
    let delay = initialDelay;

    while (attempt <= maxRetries) {
      try {
        if (attempt > 0) {
          setIsRetrying(true);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        const result = await fn(...args);
        setRetries(attempt);
        setIsRetrying(false);
        return result;
      } catch (error) {
        if (attempt >= maxRetries) {
          setRetries(attempt);
          setIsRetrying(false);
          throw error;
        }
        attempt++;
        delay *= backoffMultiplier;
      }
    }

    throw new Error('Max retries exceeded');
  }, [fn, maxRetries, initialDelay, backoffMultiplier]);

  return [executeWithRetry as T, { retries, isRetrying }];
}