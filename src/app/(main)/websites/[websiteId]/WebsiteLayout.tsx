'use client';
import type { ReactNode } from 'react';
import { WebsiteProvider } from '@/app/(main)/websites/WebsiteProvider';
import { PageBody } from '@/components/common/PageBody';
import { LiveTabTitle } from '@/components/metrics/LiveTabTitle';

export function WebsiteLayout({ websiteId, children }: { websiteId: string; children: ReactNode }) {
  return (
    <WebsiteProvider websiteId={websiteId}>
      <LiveTabTitle websiteId={websiteId} />
      <PageBody>{children}</PageBody>
    </WebsiteProvider>
  );
}
