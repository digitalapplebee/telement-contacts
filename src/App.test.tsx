import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import users from './test/fixtures/users.json';

type MockedFetch = ReturnType<typeof vi.fn>;

function createJsonResponse(data = users): Response {
  return {
    ok: true,
    json: vi.fn().mockResolvedValue(data),
  } as unknown as Response;
}

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((nextResolve, nextReject) => {
    resolve = nextResolve;
    reject = nextReject;
  });

  return { promise, resolve, reject };
}

describe('App', () => {
  let fetchMock: MockedFetch;

  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows the loading state while contacts are being fetched', async () => {
    const deferredResponse = createDeferred<Response>();
    fetchMock.mockReturnValue(deferredResponse.promise);

    render(<App />);

    expect(screen.getByText('Loading contacts')).toBeInTheDocument();

    deferredResponse.resolve(createJsonResponse());

    await screen.findByText('Leanne Graham');
  });

  it('renders the contacts list after loading', async () => {
    fetchMock.mockResolvedValue(createJsonResponse());

    render(<App />);

    expect(await screen.findByText('Leanne Graham')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sincere@april.biz' })).toBeInTheDocument();
    expect(screen.getByText('Gwenborough')).toBeInTheDocument();
  });

  it('filters contacts by the search query after debounce', async () => {
    fetchMock.mockResolvedValue(createJsonResponse());

    const user = userEvent.setup();

    render(<App />);

    await screen.findByText('Leanne Graham');

    await user.type(screen.getByRole('searchbox', { name: 'Search by name' }), 'Ervin');

    await waitFor(() => {
      expect(screen.getByText('Ervin Howell')).toBeInTheDocument();
      expect(screen.queryByText('Leanne Graham')).not.toBeInTheDocument();
    });
  });

  it('filters contacts by favorites', async () => {
    fetchMock.mockResolvedValue(createJsonResponse());
    window.localStorage.setItem('contacts.favoriteIds', JSON.stringify([2]));

    const user = userEvent.setup();

    render(<App />);

    await screen.findByText('Leanne Graham');
    await user.click(
      within(screen.getByRole('group', { name: 'Contact filters' })).getByRole('button', {
        name: /Favorites/i,
      }),
    );

    await waitFor(() => {
      expect(screen.getByText('Ervin Howell')).toBeInTheDocument();
      expect(screen.queryByText('Leanne Graham')).not.toBeInTheDocument();
    });
  });

  it('renders pagination controls when there are multiple pages', async () => {
    const paginatedUsers = Array.from({ length: 7 }, (_, index) => ({
      id: index + 1,
      name: `User ${String(index + 1).padStart(2, '0')}`,
      email: `user${index + 1}@example.com`,
      address: {
        city: `City ${index + 1}`,
      },
    }));

    fetchMock.mockResolvedValue(createJsonResponse(paginatedUsers));

    const user = userEvent.setup();

    render(<App />);

    expect(await screen.findByText('User 01')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go to page 2' })).toBeInTheDocument();
    expect(screen.queryByText('User 07')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Go to page 2' }));

    await waitFor(() => {
      expect(screen.getByText('User 07')).toBeInTheDocument();
      expect(screen.queryByText('User 01')).not.toBeInTheDocument();
    });
  });

  it('lets the user change contacts per page', async () => {
    const paginatedUsers = Array.from({ length: 7 }, (_, index) => ({
      id: index + 1,
      name: `Member ${String(index + 1).padStart(2, '0')}`,
      email: `member${index + 1}@example.com`,
      address: {
        city: `Town ${index + 1}`,
      },
    }));

    fetchMock.mockResolvedValue(createJsonResponse(paginatedUsers));

    const user = userEvent.setup();

    render(<App />);

    expect(await screen.findByText('Member 01')).toBeInTheDocument();
    expect(screen.queryByText('Member 07')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Contacts per page'), '8');

    await waitFor(() => {
      expect(screen.getByText('Member 07')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Go to page 2' })).not.toBeInTheDocument();
    });
  });

  it('persists favorite contacts after remount', async () => {
    fetchMock.mockResolvedValue(createJsonResponse());

    const user = userEvent.setup();
    const view = render(<App />);

    expect(await screen.findByText('Leanne Graham')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add Clementine Bauch to favorites' }));

    expect(window.localStorage.getItem('contacts.favoriteIds')).toBe(JSON.stringify([3]));

    view.unmount();
    render(<App />);

    expect(await screen.findByText('Clementine Bauch')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove Clementine Bauch from favorites' }),
    ).toBeInTheDocument();
  });

  it('shows an error state and retries loading', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: false,
        json: vi.fn(),
      } as unknown as Response)
      .mockResolvedValueOnce(createJsonResponse());

    const user = userEvent.setup();

    render(<App />);

    expect(await screen.findByText('Unable to load contacts')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Leanne Graham')).toBeInTheDocument();
  });
});
