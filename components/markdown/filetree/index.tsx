'use client';

import * as React from 'react';

const FileTreeComponent = React.lazy(() => import('@/components/markdown/filetree/component'));

export const FileTree = (props: any) => (
  <React.Suspense fallback={null}>
    <FileTreeComponent {...props} />
  </React.Suspense>
);
