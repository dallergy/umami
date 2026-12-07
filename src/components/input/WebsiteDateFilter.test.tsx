import { fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { render } from '@/test/render';
import { WebsiteDateFilter } from './WebsiteDateFilter';

const mocks = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('@/components/hooks', async () => {
  const { useKeyboardShortcuts } = await import('@/components/hooks/useKeyboardShortcuts');

  return {
    useKeyboardShortcuts,
    useDateRange: () => ({
      dateRange: {
        value: '7day',
        startDate: new Date('2026-11-30T00:00:00Z'),
        endDate: new Date('2026-12-06T23:59:59Z'),
      },
      isAllTime: false,
      isCustomRange: false,
    }),
    useDateRangeQuery: () => ({
      startDate: new Date('2025-01-01T00:00:00Z'),
      endDate: new Date('2026-12-06T00:00:00Z'),
    }),
    useLocale: () => ({ locale: 'en-US' }),
    useMessages: () => ({
      t: (value: string) => value,
      labels: new Proxy({}, { get: (_target, key) => String(key) }),
    }),
    useNavigation: () => ({
      router: { push: mocks.push },
      updateParams: (params: Record<string, unknown>) => JSON.stringify(params),
      query: {},
    }),
  };
});

beforeEach(() => {
  mocks.push.mockReset();
});

test('"?" opens a dialog that lists every active shortcut', async () => {
  render(<WebsiteDateFilter websiteId="site-1" shortcuts realtimeHref="/rt" />);

  fireEvent.keyDown(window, { key: '?' });

  const help = await screen.findByTestId('shortcut-help');
  const rows = within(help)
    .getAllByRole('term')
    .map(term => term.textContent);
  expect(rows).toEqual(['←', '→', 'd', 'e', 'h', 'w', 'm', 'l', 't', 'y', 'a', 'c', 'r', '?']);
  expect(within(help).getByText('thisMonth')).toBeInTheDocument();
  expect(within(help).getByText('realtime')).toBeInTheDocument();
});

test('listed shortcuts still work', () => {
  render(<WebsiteDateFilter websiteId="site-1" shortcuts />);

  fireEvent.keyDown(window, { key: 'm' });
  expect(mocks.push).toHaveBeenLastCalledWith(
    JSON.stringify({ date: '0month', unit: undefined, page: undefined }),
  );

  fireEvent.keyDown(window, { key: 'ArrowLeft' });
  expect(mocks.push).toHaveBeenLastCalledWith(JSON.stringify({ offset: -1 }));
});

test('no shortcuts or help when shortcuts are off', () => {
  render(<WebsiteDateFilter websiteId="site-1" />);

  fireEvent.keyDown(window, { key: '?' });
  expect(screen.queryByTestId('shortcut-help')).not.toBeInTheDocument();
});
