import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../contexts/AuthContext';
import { firebaseStorage, localStorage_Storage } from '../utils/firebaseStorage';
import { storage } from '../utils/storage';

export function useVocabulary() {
  const { user, isAuthenticated } = useAuth();
  const [words, setWords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle', 'syncing', 'synced', 'offline'

  // Subscribe to Firebase or load from localStorage
  useEffect(() => {
    let unsubscribe = null;

    const loadWords = async () => {
      setIsLoading(true);
      
      if (isAuthenticated && user) {
        setSyncStatus('syncing');
        
        // Check for localStorage data to migrate
        const migration = await firebaseStorage.migrateFromLocalStorage(user.uid);
        if (migration.migrated > 0) {
          console.log(`Migrated ${migration.migrated} words from localStorage to Firebase`);
        }
        
        // Subscribe to real-time updates
        unsubscribe = firebaseStorage.subscribeToWords(user.uid, (firebaseWords) => {
          setWords(firebaseWords);
          setIsLoading(false);
          setSyncStatus('synced');
        });
      } else {
        // Not authenticated - use localStorage
        const localWords = localStorage_Storage.getWords();
        setWords(localWords);
        setIsLoading(false);
        setSyncStatus('offline');
      }
    };

    loadWords();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [isAuthenticated, user]);

  // Save to localStorage when not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      localStorage_Storage.saveWords(words);
    }
  }, [words, isLoading, isAuthenticated]);

  const addWord = useCallback(async (wordData) => {
    const newWord = {
      id: uuidv4(),
      word: wordData.word.trim(),
      language: wordData.language,
      translation: wordData.translation.trim(),
      examplePhrase: wordData.examplePhrase?.trim() || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isAuthenticated && user) {
      setSyncStatus('syncing');
      const success = await firebaseStorage.saveWord(user.uid, newWord);
      if (!success) {
        setError('Failed to save word to cloud');
      }
      setSyncStatus('synced');
    } else {
      setWords(prev => [newWord, ...prev]);
    }
    
    setError(null);
    return newWord;
  }, [isAuthenticated, user]);

  const updateWord = useCallback(async (id, wordData) => {
    const updatedWord = {
      id,
      word: wordData.word.trim(),
      language: wordData.language,
      translation: wordData.translation.trim(),
      examplePhrase: wordData.examplePhrase?.trim() || '',
      updatedAt: new Date().toISOString(),
    };

    if (isAuthenticated && user) {
      // Get existing word to preserve createdAt
      const existingWord = words.find(w => w.id === id);
      setSyncStatus('syncing');
      const success = await firebaseStorage.saveWord(user.uid, {
        ...updatedWord,
        createdAt: existingWord?.createdAt || new Date().toISOString(),
      });
      if (!success) {
        setError('Failed to update word in cloud');
      }
      setSyncStatus('synced');
    } else {
      setWords(prev => prev.map(word => 
        word.id === id 
          ? { ...word, ...updatedWord }
          : word
      ));
    }
    setError(null);
  }, [isAuthenticated, user, words]);

  const deleteWord = useCallback(async (id) => {
    if (isAuthenticated && user) {
      setSyncStatus('syncing');
      const success = await firebaseStorage.deleteWord(user.uid, id);
      if (!success) {
        setError('Failed to delete word from cloud');
      }
      setSyncStatus('synced');
    } else {
      setWords(prev => prev.filter(word => word.id !== id));
    }
    setError(null);
  }, [isAuthenticated, user]);

  const getWordsByLanguage = useCallback((language) => {
    if (!language || language === 'all') return words;
    return words.filter(word => word.language === language);
  }, [words]);

  const searchWords = useCallback((query) => {
    if (!query.trim()) return words;
    const lowerQuery = query.toLowerCase();
    return words.filter(word => 
      word.word.toLowerCase().includes(lowerQuery) ||
      word.translation.toLowerCase().includes(lowerQuery) ||
      (word.examplePhrase && word.examplePhrase.toLowerCase().includes(lowerQuery))
    );
  }, [words]);

  const importWords = useCallback(async (importedWords) => {
    const validWords = importedWords.filter(w => 
      w.word && w.language && w.translation
    ).map(w => ({
      id: w.id || uuidv4(),
      word: w.word.trim(),
      language: w.language,
      translation: w.translation.trim(),
      examplePhrase: w.examplePhrase?.trim() || '',
      createdAt: w.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    
    if (isAuthenticated && user) {
      setSyncStatus('syncing');
      const success = await firebaseStorage.importWords(user.uid, validWords);
      if (!success) {
        setError('Failed to import words to cloud');
      }
      setSyncStatus('synced');
    } else {
      setWords(prev => {
        const existingIds = new Set(prev.map(w => w.id));
        const newWords = validWords.filter(w => !existingIds.has(w.id));
        return [...newWords, ...prev];
      });
    }
    
    return validWords.length;
  }, [isAuthenticated, user]);

  const exportWords = useCallback((format = 'json') => {
    if (format === 'csv') {
      storage.exportToCSV(words);
    } else {
      storage.exportToJSON(words);
    }
  }, [words]);

  return {
    words,
    isLoading,
    error,
    syncStatus,
    addWord,
    updateWord,
    deleteWord,
    getWordsByLanguage,
    searchWords,
    importWords,
    exportWords,
    totalCount: words.length,
    spanishCount: words.filter(w => w.language === 'spanish').length,
    italianCount: words.filter(w => w.language === 'italian').length,
  };
}
