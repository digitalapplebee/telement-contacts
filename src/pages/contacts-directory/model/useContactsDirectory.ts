import { useEffect, useState } from 'react';
import { readFavoriteIds, writeFavoriteIds } from '../../../features/favorite-contact';
import { fetchContacts, filterContactsByName, sortContactsByPriority } from '../../../entities/contact';
import { useDebouncedValue } from '../../../shared/lib/hooks/useDebouncedValue';
import type { Contact } from '../../../entities/contact';

export type DirectoryLoadState = 'loading' | 'success' | 'error';
export type DirectoryFilter = 'all' | 'favorites' | 'others';

const DEFAULT_PAGE_SIZE = 6;
const BASE_PAGE_SIZE_OPTIONS = [4, 6, 8] as const;

interface ContactsDirectoryState {
  activeFilter: DirectoryFilter;
  currentPage: number;
  errorMessage: string;
  favoriteCount: number;
  favoriteIdsSet: Set<number>;
  filterCounts: Record<DirectoryFilter, number>;
  loadState: DirectoryLoadState;
  onGoToNextPage: () => void;
  onGoToPage: (page: number) => void;
  onGoToPreviousPage: () => void;
  onRetry: () => void;
  onToggleFavorite: (id: number) => void;
  otherCount: number;
  pageCount: number;
  paginatedContacts: Contact[];
  pageEnd: number;
  pageSize: number;
  pageSizeOptions: readonly number[];
  pageStart: number;
  query: string;
  resultCount: number;
  setActiveFilter: (filter: DirectoryFilter) => void;
  setPageSize: (size: number) => void;
  setQuery: (value: string) => void;
  totalCount: number;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

export function useContactsDirectory(): ContactsDirectoryState {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loadState, setLoadState] = useState<DirectoryLoadState>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<DirectoryFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => readFavoriteIds());
  const debouncedQuery = useDebouncedValue(query, 300);

  const loadContacts = async (signal?: AbortSignal) => {
    setLoadState('loading');
    setErrorMessage('');

    try {
      const nextContacts = await fetchContacts(signal);
      setContacts(nextContacts);
      setLoadState('success');
    } catch (error) {
      if (isAbortError(error)) {
        return;
      }

      setErrorMessage('The directory could not be loaded. Please try again.');
      setLoadState('error');
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    void loadContacts(controller.signal);

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    writeFavoriteIds(favoriteIds);
  }, [favoriteIds]);

  const favoriteIdsSet = new Set(favoriteIds);
  const searchedContacts = filterContactsByName(contacts, debouncedQuery);
  const filterCounts = {
    all: searchedContacts.length,
    favorites: searchedContacts.filter((contact) => favoriteIdsSet.has(contact.id)).length,
    others: searchedContacts.filter((contact) => !favoriteIdsSet.has(contact.id)).length,
  } satisfies Record<DirectoryFilter, number>;
  const filteredContacts = searchedContacts.filter((contact) => {
    if (activeFilter === 'favorites') {
      return favoriteIdsSet.has(contact.id);
    }

    if (activeFilter === 'others') {
      return !favoriteIdsSet.has(contact.id);
    }

    return true;
  });
  const visibleContacts = sortContactsByPriority(filteredContacts, favoriteIdsSet);
  const pageSizeOptions = Array.from(
    new Set([...BASE_PAGE_SIZE_OPTIONS, ...(contacts.length > 0 ? [contacts.length] : [])]),
  ).sort((left, right) => left - right);
  const pageCount = Math.ceil(visibleContacts.length / pageSize);
  const resolvedCurrentPage = pageCount === 0 ? 1 : Math.min(currentPage, pageCount);
  const pageStartIndex = (resolvedCurrentPage - 1) * pageSize;
  const paginatedContacts = visibleContacts.slice(pageStartIndex, pageStartIndex + pageSize);
  const favoriteCount = contacts.filter((contact) => favoriteIdsSet.has(contact.id)).length;
  const otherCount = contacts.length - favoriteCount;

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, pageSize, query]);

  useEffect(() => {
    if (pageCount === 0 && currentPage !== 1) {
      setCurrentPage(1);
      return;
    }

    if (pageCount > 0 && currentPage > pageCount) {
      setCurrentPage(pageCount);
    }
  }, [currentPage, pageCount]);

  const handleToggleFavorite = (id: number) => {
    setFavoriteIds((currentIds) => {
      if (currentIds.includes(id)) {
        return currentIds.filter((currentId) => currentId !== id);
      }

      return [...currentIds, id];
    });
  };

  return {
    activeFilter,
    currentPage: resolvedCurrentPage,
    errorMessage,
    favoriteCount,
    favoriteIdsSet,
    filterCounts,
    loadState,
    onGoToNextPage: () => {
      setCurrentPage((page) => Math.min(page + 1, pageCount || 1));
    },
    onGoToPage: (page) => {
      setCurrentPage(page);
    },
    onGoToPreviousPage: () => {
      setCurrentPage((page) => Math.max(page - 1, 1));
    },
    onRetry: () => {
      void loadContacts();
    },
    onToggleFavorite: handleToggleFavorite,
    otherCount,
    pageCount,
    paginatedContacts,
    pageEnd: visibleContacts.length === 0 ? 0 : Math.min(pageStartIndex + pageSize, visibleContacts.length),
    pageSize,
    pageSizeOptions,
    pageStart: visibleContacts.length === 0 ? 0 : pageStartIndex + 1,
    query,
    resultCount: visibleContacts.length,
    setActiveFilter,
    setPageSize: (size) => {
      if (Number.isInteger(size) && size > 0) {
        setPageSize(size);
      }
    },
    setQuery,
    totalCount: contacts.length,
  };
}
