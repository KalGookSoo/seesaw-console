import { useCallback, useRef, useState } from 'react';

export const FetchStatus = {
  IDLE: 0,
  PENDING: 1,
  SUCCESS: 2,
  ERROR: 3
} as const;

export type FetchStatus = (typeof FetchStatus)[keyof typeof FetchStatus];

export type UseFetchResponse = {
  status: FetchStatus;
  executeFetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  abort: () => void;
};

export const useFetch = (): UseFetchResponse => {
  const [status, setStatus] = useState<FetchStatus>(FetchStatus.IDLE);
  const controllerRef = useRef<AbortController | null>(null);

  const abort = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  const executeFetch = useCallback(async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    if (controllerRef.current) {
      return new Response(null, { status: 429, statusText: 'Too Many Requests' });
    }

    const controller = new AbortController();
    controllerRef.current = controller;

    const externalSignal = init?.signal;
    const onAbort = () => controller.abort();

    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener('abort', onAbort, { once: true });
      }
    }

    setStatus(FetchStatus.PENDING);
    try {
      const res = await fetch(input, { ...init, signal: controller.signal });

      if (res.ok) {
        setStatus(FetchStatus.SUCCESS);
      } else {
        setStatus(FetchStatus.ERROR);
      }

      return res;
    } catch (error) {
      setStatus(FetchStatus.ERROR);
      throw error;
    } finally {
      controllerRef.current = null;
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onAbort);
      }
    }
  }, []);

  return {
    status,
    executeFetch,
    abort
  };
};
