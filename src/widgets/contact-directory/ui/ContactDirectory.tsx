import { ContactCard, type Contact } from '../../../entities/contact';
import { ContactSearch } from '../../../features/contact-search';
import { FavoriteContactButton } from '../../../features/favorite-contact';
import styles from './ContactDirectory.module.css';

type DirectoryLoadState = 'loading' | 'success' | 'error';
type DirectoryFilter = 'all' | 'favorites' | 'others';

interface ContactDirectoryProps {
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
  searchInputId: string;
  setActiveFilter: (filter: DirectoryFilter) => void;
  setPageSize: (size: number) => void;
  setQuery: (value: string) => void;
  totalCount: number;
}

const statLabels = {
  favorites: 'Favorites',
  others: 'Others',
  total: 'Total',
} as const;

export function ContactDirectory({
  activeFilter,
  currentPage,
  errorMessage,
  favoriteCount,
  favoriteIdsSet,
  filterCounts,
  loadState,
  onGoToNextPage,
  onGoToPage,
  onGoToPreviousPage,
  onRetry,
  onToggleFavorite,
  otherCount,
  pageCount,
  paginatedContacts,
  pageEnd,
  pageSize,
  pageSizeOptions,
  pageStart,
  query,
  resultCount,
  searchInputId,
  setActiveFilter,
  setPageSize,
  setQuery,
  totalCount,
}: ContactDirectoryProps) {
  const sectionTitles = {
    all: 'All contacts',
    favorites: 'Favorite contacts',
    others: 'Other contacts',
  } satisfies Record<DirectoryFilter, string>;

  const filterOptions = [
    { count: filterCounts.all, label: 'All', value: 'all' },
    { count: filterCounts.favorites, label: 'Favorites', value: 'favorites' },
    { count: filterCounts.others, label: 'Others', value: 'others' },
  ] as const;

  return (
    <div className={styles.layout}>
      <section className={styles.hero}>
        <div className={styles.heroHeader}>
          <div className={styles.headingBlock}>
            <h1 className={styles.title}>Contacts</h1>
          </div>
        </div>

        <section className={styles.stats} aria-label="Directory statistics">
          <article className={styles.statCard}>
            <span className={styles.statLabel}>{statLabels.total}</span>
            <strong className={styles.statValue}>{totalCount}</strong>
          </article>
          <article className={styles.statCard}>
            <span className={styles.statLabel}>{statLabels.favorites}</span>
            <strong className={styles.statValue}>{favoriteCount}</strong>
          </article>
          <article className={styles.statCard}>
            <span className={styles.statLabel}>{statLabels.others}</span>
            <strong className={styles.statValue}>{otherCount}</strong>
          </article>
        </section>

        <div className={styles.searchPanel}>
          <ContactSearch
            inputId={searchInputId}
            onChange={setQuery}
            onClear={() => setQuery('')}
            value={query}
          />

          <div className={styles.filterBar}>
            <span className={styles.filterLabel}>Filter</span>
            <div className={styles.filterGroup} role="group" aria-label="Contact filters">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  className={`${styles.filterButton} ${activeFilter === option.value ? styles.filterButtonActive : ''}`}
                  type="button"
                  aria-pressed={activeFilter === option.value}
                  onClick={() => setActiveFilter(option.value)}
                >
                  <span>{option.label}</span>
                  <span className={styles.filterCount}>{option.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.listPanel} aria-live="polite">
        <header className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>{sectionTitles[activeFilter]}</h2>

          <div className={styles.sectionControls}>
            <label className={styles.pageSizeControl}>
              <span className={styles.pageSizeLabel}>Per page</span>
              <select
                className={styles.pageSizeSelect}
                aria-label="Contacts per page"
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            {resultCount > 0 && (
              <span className={styles.sectionMeta}>
                Showing {pageStart}-{pageEnd} of {resultCount}
              </span>
            )}
          </div>
        </header>

        {loadState === 'loading' && (
          <div className={styles.stateCard} role="status">
            <div className={styles.loadingPulse} aria-hidden="true">
              <span className={styles.loadingDot} />
              <span className={styles.loadingDot} />
              <span className={styles.loadingDot} />
            </div>
            <h3 className={styles.stateTitle}>Loading contacts</h3>
            <p className={styles.stateText}>Fetching the latest directory records.</p>
          </div>
        )}

        {loadState === 'error' && (
          <div className={styles.stateCard} role="alert">
            <h3 className={styles.stateTitle}>Unable to load contacts</h3>
            <p className={styles.stateText}>{errorMessage}</p>
            <button className={styles.retryButton} type="button" onClick={onRetry}>
              Try again
            </button>
          </div>
        )}

        {loadState === 'success' && resultCount === 0 && (
          <div className={styles.stateCard} role="status">
            <h3 className={styles.stateTitle}>Nothing found</h3>
            <p className={styles.stateText}>Clear the search field or try a different name.</p>
          </div>
        )}

        {loadState === 'success' && resultCount > 0 && (
          <>
            <div className={styles.grid}>
              {paginatedContacts.map((contact) => (
                <ContactCard
                  key={contact.id}
                  action={
                    <FavoriteContactButton
                      contactName={contact.name}
                      isFavorite={favoriteIdsSet.has(contact.id)}
                      onClick={() => onToggleFavorite(contact.id)}
                    />
                  }
                  contact={contact}
                  isFavorite={favoriteIdsSet.has(contact.id)}
                />
              ))}
            </div>

            {pageCount > 1 && (
              <nav className={styles.pagination} aria-label="Pagination">
                <button
                  className={styles.paginationButton}
                  type="button"
                  onClick={onGoToPreviousPage}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>

                <div className={styles.pageList}>
                  {Array.from({ length: pageCount }, (_, index) => {
                    const page = index + 1;

                    return (
                      <button
                        key={page}
                        className={`${styles.pageNumber} ${currentPage === page ? styles.pageNumberActive : ''}`}
                        type="button"
                        aria-current={currentPage === page ? 'page' : undefined}
                        aria-label={`Go to page ${page}`}
                        onClick={() => onGoToPage(page)}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                <button
                  className={styles.paginationButton}
                  type="button"
                  onClick={onGoToNextPage}
                  disabled={currentPage === pageCount}
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
