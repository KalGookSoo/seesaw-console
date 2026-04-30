import { StrictMode } from 'react';
import { router } from '@/src/app/routes';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';

import '@/src/app/globals.css';

const root = document.getElementById('root');

if (!root) {
  throw new Error('Root element not found');
}

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
