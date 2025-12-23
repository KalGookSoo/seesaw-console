'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { Sidebar } from '@/components/sidebar';

export default function Documents({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const segments = pathname.split('/').filter((segment) => segment !== '');
  return (
    <div className="flex items-start gap-10 pt-10">
      <Sidebar />
      <div className="flex-1 md:flex-6">
        <section className="min-w-0 flex-3">
          <div className="flex items-start gap-10">
            <section className="flex-3">
              <div className="pb-5">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    {segments.map((segment, index) => {
                      const href = `/${segments.slice(0, index + 1).join('/')}`;
                      const isLast = index === segments.length - 1;
                      return (
                        <React.Fragment key={segment}>
                          <BreadcrumbSeparator />
                          <BreadcrumbItem>
                            {isLast ? <BreadcrumbPage>{segment}</BreadcrumbPage> : <BreadcrumbLink href={href}>{segment}</BreadcrumbLink>}
                          </BreadcrumbItem>
                        </React.Fragment>
                      );
                    })}
                  </BreadcrumbList>
                </Breadcrumb>
              </div>

              {children}
            </section>
          </div>
        </section>
      </div>
    </div>
  );
}
