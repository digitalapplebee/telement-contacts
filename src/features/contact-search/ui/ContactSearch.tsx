import styles from './ContactSearch.module.css';

interface ContactSearchProps {
  inputId: string;
  onChange: (value: string) => void;
  onClear: () => void;
  value: string;
}

export function ContactSearch({ inputId, onChange, onClear, value }: ContactSearchProps) {
  return (
    <div className={styles.search}>
      <label className={styles.label} htmlFor={inputId}>
        Search by name
      </label>

      <div className={styles.field}>
        <span className={styles.icon} aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <path
              d="M15.5 15.5L21 21M17 10.5a6.5 6.5 0 1 1-13 0a6.5 6.5 0 0 1 13 0Z"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
        </span>

        <input
          id={inputId}
          className={styles.input}
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search by name"
          aria-label="Search by name"
        />

        {value && (
          <button className={styles.clearButton} type="button" onClick={onClear} aria-label="Clear search">
            <svg viewBox="0 0 24 24" focusable="false">
              <path
                d="M7 7L17 17M17 7L7 17"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
