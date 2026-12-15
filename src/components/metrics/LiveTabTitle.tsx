'use client';
import { useEffect } from 'react';
import { useActiveUsersQuery } from '@/components/hooks/queries/useActiveUsersQuery';

const COUNT_PREFIX = /^\(\d[\d,.\s]*\)\s/;

/** "(3) Overview | Umami" for 3 visitors; the plain title for none. */
export function withVisitorCount(title: string, count: number) {
  const base = title.replace(COUNT_PREFIX, '');

  return count > 0 ? `(${count.toLocaleString()}) ${base}` : base;
}

/**
 * Shows the number of current visitors in the browser tab title, so a
 * background tab tells you when someone is on the site.
 */
export function LiveTabTitle({
  websiteId,
  refetchInterval = 30000,
}: {
  websiteId: string;
  refetchInterval?: number;
}) {
  // Shares the query (and cache) with the ActiveUsers badge.
  const { data } = useActiveUsersQuery(websiteId, { refetchInterval });
  const count = Number(data?.visitors) || 0;

  useEffect(() => {
    const apply = () => {
      const next = withVisitorCount(document.title, count);

      if (next !== document.title) {
        document.title = next;
      }
    };

    apply();

    // Next.js rewrites the title on client-side navigation: put the count back.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });

    return () => {
      observer.disconnect();
      document.title = withVisitorCount(document.title, 0);
    };
  }, [count]);

  return null;
}
