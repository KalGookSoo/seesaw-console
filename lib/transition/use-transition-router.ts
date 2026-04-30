import { startTransition, useCallback, useMemo } from 'react';
import { useNavigate, type NavigateOptions } from 'react-router-dom';

import { useSetFinishViewTransition } from './transition-context';

export type TransitionOptions = {
  onTransitionReady?: () => void;
};

type NavigateOptionsWithTransition = NavigateOptions & TransitionOptions;

export type TransitionRouter = {
  push: (href: string, options?: NavigateOptionsWithTransition) => void;
  replace: (href: string, options?: NavigateOptionsWithTransition) => void;
  back: () => void;
  forward: () => void;
};

export function useTransitionRouter() {
  const navigate = useNavigate();
  const finishViewTransition = useSetFinishViewTransition();

  const triggerTransition = useCallback(
    (cb: () => void, { onTransitionReady }: TransitionOptions = {}) => {
      // @ts-ignore - document.startViewTransition is not in all type definitions yet
      if (document.startViewTransition) {
        // @ts-ignore
        const transition = document.startViewTransition(
          () =>
            new Promise<void>((resolve) => {
              startTransition(() => {
                cb();
                finishViewTransition(() => resolve);
              });
            })
        );

        if (onTransitionReady) {
          transition.ready.then(onTransitionReady);
        }
      } else {
        cb();
      }
    },
    [finishViewTransition]
  );

  const push = useCallback(
    (href: string, { onTransitionReady, ...options }: NavigateOptionsWithTransition = {}) => {
      triggerTransition(() => navigate(href, { ...options, replace: false }), {
        onTransitionReady
      });
    },
    [triggerTransition, navigate]
  );

  const replace = useCallback(
    (href: string, { onTransitionReady, ...options }: NavigateOptionsWithTransition = {}) => {
      triggerTransition(() => navigate(href, { ...options, replace: true }), {
        onTransitionReady
      });
    },
    [triggerTransition, navigate]
  );

  const back = useCallback(() => {
    triggerTransition(() => navigate(-1));
  }, [triggerTransition, navigate]);

  const forward = useCallback(() => {
    triggerTransition(() => navigate(1));
  }, [triggerTransition, navigate]);

  return useMemo<TransitionRouter>(
    () => ({
      push,
      replace,
      back,
      forward
    }),
    [push, replace, back, forward]
  );
}
