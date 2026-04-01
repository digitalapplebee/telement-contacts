import type { Contact } from '../model/types';

const CONTACTS_URL = 'https://jsonplaceholder.typicode.com/users';

export async function fetchContacts(signal?: AbortSignal): Promise<Contact[]> {
  const response = await fetch(CONTACTS_URL, { signal });

  if (!response.ok) {
    throw new Error('Failed to fetch contacts');
  }

  return response.json() as Promise<Contact[]>;
}
