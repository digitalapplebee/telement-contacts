import type { Contact } from '../model/types';

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return '?';
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function getAvatarColor(name: string, alpha = 1): string {
  const hash = [...name].reduce((value, character) => {
    return character.charCodeAt(0) + ((value << 5) - value);
  }, 0);

  const hue = Math.abs(hash) % 360;

  return `hsl(${hue} 68% 46% / ${alpha})`;
}

export function filterContactsByName(contacts: Contact[], query: string): Contact[] {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return contacts;
  }

  return contacts.filter((contact) => contact.name.toLowerCase().includes(normalizedQuery));
}

export function sortContactsByPriority(contacts: Contact[], favoriteIds: Set<number>): Contact[] {
  return [...contacts].sort((left, right) => {
    const favoriteDelta = Number(favoriteIds.has(right.id)) - Number(favoriteIds.has(left.id));

    if (favoriteDelta !== 0) {
      return favoriteDelta;
    }

    return left.name.localeCompare(right.name);
  });
}
