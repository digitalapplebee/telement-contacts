import type { CSSProperties, ReactNode } from 'react';
import { getAvatarColor, getInitials } from '../../lib/contactPresentation';
import type { Contact } from '../../model/types';
import styles from './ContactCard.module.css';

interface ContactCardProps {
  action?: ReactNode;
  contact: Contact;
  isFavorite: boolean;
}

function renderEmail(email: string) {
  return email.split(/([@._+-])/g).map((part, index) => (
    <span key={`${part}-${index}`}>
      {part}
      {/@|\.|_|-|\+/.test(part) ? <wbr /> : null}
    </span>
  ));
}

export function ContactCard({ action, contact, isFavorite }: ContactCardProps) {
  const accentColor = getAvatarColor(contact.name);
  const cardStyle = {
    '--contact-accent': accentColor,
    '--contact-accent-soft': getAvatarColor(contact.name, 0.16),
    '--contact-accent-muted': getAvatarColor(contact.name, 0.08),
  } as CSSProperties;

  return (
    <article className={`${styles.card} ${isFavorite ? styles.favorite : ''}`} style={cardStyle}>
      <div className={styles.header}>
        <div
          className={styles.avatar}
          style={{ backgroundColor: accentColor }}
          aria-hidden="true"
        >
          {getInitials(contact.name)}
        </div>

        <div className={styles.identity}>
          <h3 className={styles.name}>{contact.name}</h3>

          <a
            className={styles.email}
            href={`mailto:${contact.email}`}
            title={contact.email}
            aria-label={contact.email}
          >
            {renderEmail(contact.email)}
          </a>
        </div>

        {action ? <div className={styles.action}>{action}</div> : null}
      </div>

      <div className={styles.footer}>
        <div className={styles.meta}>
          <span className={styles.metaLabel}>City</span>
          <p className={styles.city}>{contact.address.city}</p>
        </div>
      </div>
    </article>
  );
}
