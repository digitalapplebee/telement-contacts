const FAVORITES_STORAGE_KEY = 'contacts.favoriteIds';

export function readFavoriteIds(): number[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const storedValue = window.localStorage.getItem(FAVORITES_STORAGE_KEY);

    if (!storedValue) {
      return [];
    }

    const parsedValue: unknown = JSON.parse(storedValue);

    if (!Array.isArray(parsedValue)) {
      return [];
    }

    return [...new Set(parsedValue.filter((value): value is number => typeof value === 'number'))];
  } catch {
    return [];
  }
}

export function writeFavoriteIds(ids: number[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors and keep the UI responsive.
  }
}
