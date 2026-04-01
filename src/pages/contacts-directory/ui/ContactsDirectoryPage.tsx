import { useId } from 'react';
import { ContactDirectory } from '../../../widgets/contact-directory';
import { useContactsDirectory } from '../model/useContactsDirectory';
import styles from './ContactsDirectoryPage.module.css';

export function ContactsDirectoryPage() {
  const searchInputId = useId();
  const directory = useContactsDirectory();

  return (
    <main className={styles.page}>
      <ContactDirectory searchInputId={searchInputId} {...directory} />
    </main>
  );
}
