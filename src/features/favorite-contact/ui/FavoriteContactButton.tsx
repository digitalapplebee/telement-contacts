import styles from './FavoriteContactButton.module.css';

interface FavoriteContactButtonProps {
  contactName: string;
  isFavorite: boolean;
  onClick: () => void;
}

export function FavoriteContactButton({
  contactName,
  isFavorite,
  onClick,
}: FavoriteContactButtonProps) {
  const ariaLabel = isFavorite
    ? `Remove ${contactName} from favorites`
    : `Add ${contactName} to favorites`;

  return (
    <button
      className={`${styles.button} ${isFavorite ? styles.active : ''}`}
      type="button"
      aria-label={ariaLabel}
      aria-pressed={isFavorite}
      onClick={onClick}
    >
      <span className={styles.icon} aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path
            d="M12 4.75L14.24 9.3L19.26 10.03L15.63 13.57L16.48 18.57L12 16.21L7.52 18.57L8.37 13.57L4.74 10.03L9.76 9.3L12 4.75Z"
            fill="currentColor"
          />
        </svg>
      </span>
    </button>
  );
}
