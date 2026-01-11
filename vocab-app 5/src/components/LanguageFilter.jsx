export default function LanguageFilter({ selected, onChange, counts }) {
  const filters = [
    { value: 'all', label: 'All', count: counts.total },
    { value: 'spanish', label: '🇪🇸 Spanish', count: counts.spanish },
    { value: 'italian', label: '🇮🇹 Italian', count: counts.italian },
  ];

  return (
    <div className="flex gap-2">
      {filters.map((filter) => (
        <button
          key={filter.value}
          onClick={() => onChange(filter.value)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
            ${selected === filter.value
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
        >
          {filter.label}
          <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs
            ${selected === filter.value
              ? 'bg-indigo-200 text-indigo-800'
              : 'bg-gray-200 text-gray-700'
            }`}
          >
            {filter.count}
          </span>
        </button>
      ))}
    </div>
  );
}
