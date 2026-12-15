import { act, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LiveTabTitle, withVisitorCount } from './LiveTabTitle';

const mocks = vi.hoisted(() => ({ visitors: 0 as number | undefined, options: vi.fn() }));

vi.mock('@/components/hooks/queries/useActiveUsersQuery', () => ({
  useActiveUsersQuery: (websiteId: string, options: unknown) => {
    mocks.options(websiteId, options);
    return { data: mocks.visitors === undefined ? undefined : { visitors: mocks.visitors } };
  },
}));

beforeEach(() => {
  document.title = 'Overview | Umami';
  mocks.options.mockReset();
});

afterEach(() => {
  document.title = '';
});

test('withVisitorCount adds, replaces and removes the prefix', () => {
  expect(withVisitorCount('Overview | Umami', 3)).toBe('(3) Overview | Umami');
  expect(withVisitorCount('(3) Overview | Umami', 12)).toBe('(12) Overview | Umami');
  expect(withVisitorCount('(1,204) Overview | Umami', 0)).toBe('Overview | Umami');
  expect(withVisitorCount('(beta) Release notes', 0)).toBe('(beta) Release notes');
});

test('shows the live count and polls the active-users query', () => {
  mocks.visitors = 5;
  render(<LiveTabTitle websiteId="site-1" />);

  expect(document.title).toBe('(5) Overview | Umami');
  expect(mocks.options).toHaveBeenCalledWith('site-1', { refetchInterval: 30000 });
});

test('leaves the title alone with no visitors or no data', () => {
  mocks.visitors = 0;
  const view = render(<LiveTabTitle websiteId="site-1" />);
  expect(document.title).toBe('Overview | Umami');
  view.unmount();

  mocks.visitors = undefined;
  render(<LiveTabTitle websiteId="site-1" />);
  expect(document.title).toBe('Overview | Umami');
});

test('puts the count back after the page changes the title', async () => {
  mocks.visitors = 2;
  render(<LiveTabTitle websiteId="site-1" />);

  act(() => {
    document.title = 'Realtime | Umami';
  });

  await waitFor(() => expect(document.title).toBe('(2) Realtime | Umami'));
});

test('restores the plain title on unmount', () => {
  mocks.visitors = 4;
  const view = render(<LiveTabTitle websiteId="site-1" />);
  expect(document.title).toBe('(4) Overview | Umami');

  view.unmount();
  expect(document.title).toBe('Overview | Umami');
});
