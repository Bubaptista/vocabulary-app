import { useState, useEffect } from 'react';
import { validateAndCorrectWord } from '../utils/languageUtils';

export default function WordForm({ onSubmit, onCancel, initialData = null }) {
  const [formData, setFormData] = useState({
    word: '',
    language: 'spanish',
    translation: '',
    examplePhrase: '',
  });
  const [errors, setErrors] = useState({});
  const [correction, setCorrection] = useState(null);
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        word: initialData.word,
        language: initialData.language,
        translation: initialData.translation,
        examplePhrase: initialData.examplePhrase || '',
      });
    }
  }, [initialData]);

  // Clear correction when word or language changes
  useEffect(() => {
    setCorrection(null);
  }, [formData.word, formData.language]);

  const validate = () => {
    const newErrors = {};
    if (!formData.word.trim()) {
      newErrors.word = 'Word is required';
    }
    if (!formData.translation.trim()) {
      newErrors.translation = 'Translation is required';
    }
    // Example phrase is now optional - removed validation
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Validate and check for corrections
    const result = validateAndCorrectWord(formData.word, formData.language);
    
    if (result.wasModified || result.warnings.length > 0) {
      setCorrection(result);
      setShowCorrectionModal(true);
    } else {
      submitForm(formData.word);
    }
  };

  const submitForm = (finalWord) => {
    onSubmit({
      ...formData,
      word: finalWord,
    });
    
    if (!initialData) {
      setFormData({
        word: '',
        language: formData.language,
        translation: '',
        examplePhrase: '',
      });
    }
    setCorrection(null);
    setShowCorrectionModal(false);
  };

  const handleAcceptCorrection = () => {
    submitForm(correction.correctedWord);
  };

  const handleKeepOriginal = () => {
    submitForm(formData.word.trim());
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="word" className="block text-sm font-medium text-gray-700 mb-1">
            Word <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="word"
            value={formData.word}
            onChange={(e) => handleChange('word', e.target.value)}
            className={`input-field ${errors.word ? 'border-red-500 focus:ring-red-500' : ''}`}
            placeholder="e.g., el libro, la casa, il gatto"
            autoFocus
          />
          <p className="mt-1 text-xs text-gray-500">
            Include the article (el/la, il/la) or it will be added automatically
          </p>
          {errors.word && (
            <p className="mt-1 text-sm text-red-500">{errors.word}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Language <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="language"
                value="spanish"
                checked={formData.language === 'spanish'}
                onChange={(e) => handleChange('language', e.target.value)}
                className="w-4 h-4 text-amber-600 focus:ring-amber-500"
              />
              <span className="ml-2 flex items-center gap-1.5">
                <span>🇪🇸</span>
                <span>Spanish</span>
              </span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="language"
                value="italian"
                checked={formData.language === 'italian'}
                onChange={(e) => handleChange('language', e.target.value)}
                className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
              />
              <span className="ml-2 flex items-center gap-1.5">
                <span>🇮🇹</span>
                <span>Italian</span>
              </span>
            </label>
          </div>
        </div>

        <div>
          <label htmlFor="translation" className="block text-sm font-medium text-gray-700 mb-1">
            English Translation <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="translation"
            value={formData.translation}
            onChange={(e) => handleChange('translation', e.target.value)}
            className={`input-field ${errors.translation ? 'border-red-500 focus:ring-red-500' : ''}`}
            placeholder="Enter the English translation"
          />
          {errors.translation && (
            <p className="mt-1 text-sm text-red-500">{errors.translation}</p>
          )}
        </div>

        <div>
          <label htmlFor="examplePhrase" className="block text-sm font-medium text-gray-700 mb-1">
            Example Phrase <span className="text-gray-400 text-xs font-normal">(optional)</span>
          </label>
          <textarea
            id="examplePhrase"
            value={formData.examplePhrase}
            onChange={(e) => handleChange('examplePhrase', e.target.value)}
            rows={3}
            className="input-field resize-none"
            placeholder="Enter an example sentence using this word"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary flex-1">
            {initialData ? 'Save Changes' : 'Add Word'}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Correction Modal */}
      {showCorrectionModal && correction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowCorrectionModal(false)}
          />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Word Correction Suggestion
            </h3>
            
            {correction.suggestions.map((suggestion, index) => (
              <div key={index} className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 mb-2">{suggestion.message}</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">Original</p>
                    <p className="font-medium text-gray-700">{suggestion.original}</p>
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-xs text-gray-500 mb-1">Suggested</p>
                    <p className="font-semibold text-blue-700">{suggestion.corrected}</p>
                  </div>
                </div>
              </div>
            ))}

            {correction.warnings.map((warning, index) => (
              <div key={index} className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                <p className="text-sm text-amber-800">⚠️ {warning}</p>
              </div>
            ))}

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleAcceptCorrection}
                className="btn-primary flex-1"
              >
                Accept Correction
              </button>
              <button
                onClick={handleKeepOriginal}
                className="btn-secondary flex-1"
              >
                Keep Original
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
