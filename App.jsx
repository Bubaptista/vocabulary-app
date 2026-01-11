import { useState, useMemo } from 'react';
import { useVocabulary } from './hooks/useVocabulary';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import LanguageFilter from './components/LanguageFilter';
import WordCard from './components/WordCard';
import WordForm from './components/WordForm';
import Modal from './components/Modal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import EmptyState from './components/EmptyState';
import Quiz from './components/Quiz';

function App() {
  const {
    words,
    isLoading,
    error,
    syncStatus,
    addWord,
    updateWord,
    deleteWord,
    importWords,
    exportWords,
    totalCount,
    spanishCount,
    italianCount,
  } = useVocabulary();

  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingWord, setEditingWord] = useState(null);
  const [deletingWord, setDeletingWord] = useState(null);
  const [activeTab, setActiveTab] = useState('vocabulary');

  // Filter and search words
  const filteredWords = useMemo(() => {
    let result = words;

    if (languageFilter !== 'all') {
      result = result.filter(word => word.language === languageFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(word =>
        word.word.toLowerCase().includes(query) ||
        word.translation.toLowerCase().includes(query) ||
        (word.examplePhrase && word.examplePhrase.toLowerCase().includes(query))
      );
    }

    return result;
  }, [words, languageFilter, searchQuery]);

  const handleAddWord = async (formData) => {
    await addWord(formData);
    setIsAddModalOpen(false);
  };

  const handleEditWord = async (formData) => {
    if (editingWord) {
      await updateWord(editingWord.id, formData);
      setEditingWord(null);
    }
  };

  const handleDeleteWord = async () => {
    if (deletingWord) {
      await deleteWord(deletingWord.id);
      setDeletingWord(null);
    }
  };

  const handleImport = async (importedWords) => {
    const count = await importWords(importedWords);
    alert(`Successfully imported ${count} words!`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading your vocabulary...</p>
        </div>
      </div>
    );
  }

  const hasActiveFilter = searchQuery.trim() || languageFilter !== 'all';

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        onAddWord={() => setIsAddModalOpen(true)}
        onImport={handleImport}
        onExport={exportWords}
        wordCount={totalCount}
        syncStatus={syncStatus}
      />

      <main className="max-w-4xl mx-auto px-4 py-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('vocabulary')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2
              ${activeTab === 'vocabulary'
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            Vocabulary
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            disabled={totalCount === 0}
            className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2
              ${activeTab === 'quiz'
                ? 'bg-purple-100 text-purple-700'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }
              ${totalCount === 0 ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Quiz
            {totalCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-xs bg-purple-200 text-purple-800 rounded-full">
                {totalCount}
              </span>
            )}
          </button>
        </div>

        {/* Vocabulary Tab */}
        {activeTab === 'vocabulary' && (
          <>
            {totalCount > 0 && (
              <div className="space-y-4 mb-6">
                <SearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search words, translations, or phrases..."
                />
                <LanguageFilter
                  selected={languageFilter}
                  onChange={setLanguageFilter}
                  counts={{
                    total: totalCount,
                    spanish: spanishCount,
                    italian: italianCount,
                  }}
                />
              </div>
            )}

            {filteredWords.length === 0 ? (
              <div className="card p-8">
                <EmptyState
                  onAddWord={() => setIsAddModalOpen(true)}
                  hasFilter={hasActiveFilter}
                />
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredWords.map((word) => (
                  <WordCard
                    key={word.id}
                    word={word}
                    onEdit={setEditingWord}
                    onDelete={(id) => setDeletingWord(words.find(w => w.id === id))}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* Quiz Tab */}
        {activeTab === 'quiz' && (
          <div className="card p-6">
            <Quiz 
              words={words} 
              onClose={() => setActiveTab('vocabulary')}
            />
          </div>
        )}
      </main>

      {/* Add Word Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Word"
      >
        <WordForm
          onSubmit={handleAddWord}
          onCancel={() => setIsAddModalOpen(false)}
        />
      </Modal>

      {/* Edit Word Modal */}
      <Modal
        isOpen={!!editingWord}
        onClose={() => setEditingWord(null)}
        title="Edit Word"
      >
        <WordForm
          initialData={editingWord}
          onSubmit={handleEditWord}
          onCancel={() => setEditingWord(null)}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!deletingWord}
        onClose={() => setDeletingWord(null)}
        onConfirm={handleDeleteWord}
        wordText={deletingWord?.word || ''}
      />
    </div>
  );
}

export default App;
