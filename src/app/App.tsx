import { ContactsDirectoryPage } from '../pages/contacts-directory';
import styles from './App.module.css';

export function App() {
  return (
    <div className={styles.app}>
      <ContactsDirectoryPage />
    </div>
  );
}

export default App;
