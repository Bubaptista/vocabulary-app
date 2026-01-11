export default function EmptyState({ onAddWord, hasFilter = false }) {
  if (hasFilter) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">No words found</h3>
        <p className="text-gray-500">Try adjusting your search or filter</p>
      </div>
    );
  }

  return (
    <div className="text-center py-12">
      <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-amber-100 to-emerald-100 rounded-full flex items-center justify-center">
        <span className="text-3xl">📚</span>
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">
        Start building your vocabulary
      </h3>
      <p className="text-gray-500 mb-6 max-w-sm mx-auto">
        Add your first Spanish or Italian word to begin your language learning journey.
      </p>
      <button onClick={onAddWord} className="btn-primary inline-flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add Your First Word
      </button>
    </div>
  );
}
