import { useState, useRef, useEffect } from 'react';

export default function WordCard({ word, onEdit, onDelete }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const cardRef = useRef(null);
  const tooltipRef = useRef(null);

  const languageColors = {
    spanish: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      badge: 'bg-amber-100 text-amber-800',
      hover: 'hover:border-amber-300',
    },
    italian: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      badge: 'bg-emerald-100 text-emerald-800',
      hover: 'hover:border-emerald-300',
    },
  };

  const colors = languageColors[word.language] || languageColors.spanish;

  useEffect(() => {
    if (showTooltip && cardRef.current && tooltipRef.current) {
      const cardRect = cardRef.current.getBoundingClientRect();
      const tooltipRect = tooltipRef.current.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;

      let top = cardRect.bottom + 8;
      let left = cardRect.left + (cardRect.width / 2) - (tooltipRect.width / 2);

      // Adjust if tooltip goes off-screen horizontally
      if (left < 8) left = 8;
      if (left + tooltipRect.width > viewportWidth - 8) {
        left = viewportWidth - tooltipRect.width - 8;
      }

      // Adjust if tooltip goes off-screen vertically
      if (top + tooltipRect.height > viewportHeight - 8) {
        top = cardRect.top - tooltipRect.height - 8;
      }

      setTooltipPosition({ top, left });
    }
  }, [showTooltip]);

  return (
    <div className="relative">
      <div
        ref={cardRef}
        className={`p-4 rounded-lg border-2 ${colors.bg} ${colors.border} ${colors.hover} 
                    transition-all cursor-pointer group`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {word.word}
            </h3>
            <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full ${colors.badge}`}>
              {word.language === 'spanish' ? '🇪🇸 Spanish' : '🇮🇹 Italian'}
            </span>
          </div>
          
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(word);
              }}
              className="p-1.5 text-gray-500 hover:text-indigo-600 hover:bg-white rounded transition-colors"
              aria-label="Edit word"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(word.id);
              }}
              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-white rounded transition-colors"
              aria-label="Delete word"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {showTooltip && (
        <div
          ref={tooltipRef}
          className="fixed z-50 max-w-xs p-4 bg-white rounded-xl shadow-lg border border-gray-200 tooltip-animate"
          style={{ top: tooltipPosition.top, left: tooltipPosition.left }}
        >
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                Translation
              </p>
              <p className="text-lg font-semibold text-gray-900">
                {word.translation}
              </p>
            </div>
            {word.examplePhrase && (
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Example
                </p>
                <p className="text-gray-700 italic">
                  "{word.examplePhrase}"
                </p>
              </div>
            )}
            {!word.examplePhrase && (
              <p className="text-xs text-gray-400 italic">
                No example phrase added
              </p>
            )}
          </div>
          {/* Tooltip arrow */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-l border-t border-gray-200 rotate-45" />
        </div>
      )}
    </div>
  );
}
