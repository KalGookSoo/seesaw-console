import { useCallback, useEffect, useRef, useState } from 'react';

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
  abortController: AbortController | null;
  abort: () => void;
};

export const useFetch = (): UseFetchResponse => {
  const [status, setStatus] = useState<FetchStatus>(FetchStatus.IDLE);
  const controllerRef = useRef<AbortController | null>(null);

  const abort = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  const executeFetch = useCallback(async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const controller = new AbortController();
    controllerRef.current = controller;
    const externalSignal: AbortSignal | null | undefined = init?.signal;
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        const onAbort = (): void => controller.abort();
        externalSignal.addEventListener('abort', onAbort, { once: true });
      }
    }

    setStatus(FetchStatus.PENDING);
    try {
      const res = await fetch(input, { ...init, signal: controller.signal });
      if (res.ok) {
        setStatus(FetchStatus.SUCCESS);
        controllerRef.current = null;
      } else {
        setStatus(FetchStatus.ERROR);
      }
      return res;
    } catch (error) {
      setStatus(FetchStatus.ERROR);
      controllerRef.current?.abort();
      controllerRef.current = null;
      throw error;
    }
  }, []);

  useEffect(() => {
    if (status === FetchStatus.ERROR) {
      controllerRef.current?.abort();
    }
  }, [status]);

  return {
    status,
    executeFetch,
    abortController: controllerRef.current,
    abort
  };
};
