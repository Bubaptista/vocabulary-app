import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  deleteDoc, 
  query, 
  orderBy,
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { db } from '../firebase';

// Get the user's words collection reference
const getUserWordsCollection = (userId) => {
  return collection(db, 'users', userId, 'words');
};

export const firebaseStorage = {
  // Subscribe to real-time updates
  subscribeToWords: (userId, callback) => {
    const wordsRef = getUserWordsCollection(userId);
    const q = query(wordsRef, orderBy('createdAt', 'desc'));
    
    return onSnapshot(q, (snapshot) => {
      const words = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(words);
    }, (error) => {
      console.error('Error subscribing to words:', error);
      callback([]);
    });
  },

  // Get all words (one-time fetch)
  getWords: async (userId) => {
    try {
      const wordsRef = getUserWordsCollection(userId);
      const q = query(wordsRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting words from Firebase:', error);
      return [];
    }
  },

  // Add or update a word
  saveWord: async (userId, word) => {
    try {
      const wordRef = doc(db, 'users', userId, 'words', word.id);
      await setDoc(wordRef, {
        word: word.word,
        language: word.language,
        translation: word.translation,
        examplePhrase: word.examplePhrase || '',
        createdAt: word.createdAt,
        updatedAt: word.updatedAt,
      });
      return true;
    } catch (error) {
      console.error('Error saving word to Firebase:', error);
      return false;
    }
  },

  // Delete a word
  deleteWord: async (userId, wordId) => {
    try {
      const wordRef = doc(db, 'users', userId, 'words', wordId);
      await deleteDoc(wordRef);
      return true;
    } catch (error) {
      console.error('Error deleting word from Firebase:', error);
      return false;
    }
  },

  // Import multiple words (batch operation)
  importWords: async (userId, words) => {
    try {
      const batch = writeBatch(db);
      
      words.forEach(word => {
        const wordRef = doc(db, 'users', userId, 'words', word.id);
        batch.set(wordRef, {
          word: word.word,
          language: word.language,
          translation: word.translation,
          examplePhrase: word.examplePhrase || '',
          createdAt: word.createdAt,
          updatedAt: word.updatedAt,
        });
      });
      
      await batch.commit();
      return true;
    } catch (error) {
      console.error('Error importing words to Firebase:', error);
      return false;
    }
  },

  // Migrate from localStorage to Firebase
  migrateFromLocalStorage: async (userId) => {
    try {
      const localData = localStorage.getItem('vocab_words');
      if (!localData) return { migrated: 0 };
      
      const localWords = JSON.parse(localData);
      if (!Array.isArray(localWords) || localWords.length === 0) {
        return { migrated: 0 };
      }

      // Get existing Firebase words to avoid duplicates
      const existingWords = await firebaseStorage.getWords(userId);
      const existingIds = new Set(existingWords.map(w => w.id));
      
      // Filter out words that already exist
      const newWords = localWords.filter(w => !existingIds.has(w.id));
      
      if (newWords.length > 0) {
        await firebaseStorage.importWords(userId, newWords);
      }
      
      // Clear localStorage after successful migration
      localStorage.removeItem('vocab_words');
      
      return { migrated: newWords.length, total: localWords.length };
    } catch (error) {
      console.error('Error migrating from localStorage:', error);
      return { migrated: 0, error: error.message };
    }
  }
};

// Local storage fallback (for offline or non-authenticated users)
export const localStorage_Storage = {
  getWords: () => {
    try {
      const data = localStorage.getItem('vocab_words');
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return [];
    }
  },

  saveWords: (words) => {
    try {
      localStorage.setItem('vocab_words', JSON.stringify(words));
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  },
};
