import { use, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

import { useHash } from './use-hash';

const suspenseBoundaries = new Set<string>();
let suspenseResolve: (() => void) | null = null;

export function useTrackSuspense(id: string) {
  useEffect(() => {
    suspenseBoundaries.add(id);

    return () => {
      suspenseBoundaries.delete(id);
      if (suspenseBoundaries.size === 0 && suspenseResolve) {
        suspenseResolve();
        suspenseResolve = null;
      }
    };
  }, [id]);
}

export function useBrowserNativeTransitions() {
  const { pathname } = useLocation();
  const currentPathname = useRef(pathname);

  const [currentViewTransition, setCurrentViewTransition] = useState<null | [Promise<void>, () => void]>(null);

  useEffect(() => {
    // @ts-ignore
    if (!('startViewTransition' in document)) {
      return;
    }

    const onPopState = () => {
      let pendingViewTransitionResolve: () => void;

      const pendingViewTransition = new Promise<void>((resolve) => {
        pendingViewTransitionResolve = resolve;
      });

      // @ts-ignore
      const pendingStartViewTransition = new Promise<void>((resolve) => {
        // @ts-ignore
        document.startViewTransition(() => {
          resolve();
          return pendingViewTransition;
        });
      });

      setCurrentViewTransition([pendingStartViewTransition, pendingViewTransitionResolve!]);
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  if (currentViewTransition && currentPathname.current !== pathname) {
    use(currentViewTransition[0]);
  }

  const transitionRef = useRef(currentViewTransition);
  useEffect(() => {
    transitionRef.current = currentViewTransition;
  }, [currentViewTransition]);

  const hash = useHash();

  useEffect(() => {
    const finishTransition = async () => {
      currentPathname.current = pathname;

      if (transitionRef.current) {
        if (suspenseBoundaries.size > 0) {
          await new Promise<void>((resolve) => {
            suspenseResolve = resolve;
          });
        }

        transitionRef.current[1]();
        transitionRef.current = null;
      }
    };

    finishTransition();
  }, [hash, pathname]);
}
