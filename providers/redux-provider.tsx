'use client';

import { useEffect, type ReactNode } from 'react';
import { store } from '@/store';
import { useAppDispatch } from '@/store/hooks';
import { getStoredAuthState, restoreAuth } from '@/store/slices/auth-slice';
import { getStoredSiteState, restoreSite } from '@/store/slices/site-slice';
import { Provider } from 'react-redux';

interface ReduxProviderProps {
  children: ReactNode;
}

function StoreInitializer() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const authState = getStoredAuthState();
    if (authState.accessToken) {
      dispatch(restoreAuth(authState));
    }

    const siteState = getStoredSiteState();
    if (siteState.currentSite) {
      dispatch(restoreSite(siteState));
    }
  }, [dispatch]);

  return null;
}

export function ReduxProvider({ children }: ReduxProviderProps) {
  return (
    <Provider store={store}>
      <StoreInitializer />
      {children}
    </Provider>
  );
}
