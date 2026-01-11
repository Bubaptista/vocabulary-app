import { useState, useEffect, useCallback } from 'react';

export default function Quiz({ words, onClose }) {
  const [quizWords, setQuizWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [quizComplete, setQuizComplete] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [questionCount, setQuestionCount] = useState(10);
  const [quizStarted, setQuizStarted] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState([]);

  // Filter words by language
  const availableWords = words.filter(w => 
    selectedLanguage === 'all' || w.language === selectedLanguage
  );

  // Initialize quiz
  const startQuiz = useCallback(() => {
    if (availableWords.length === 0) return;
    
    const count = Math.min(questionCount, availableWords.length);
    const shuffled = [...availableWords].sort(() => Math.random() - 0.5);
    setQuizWords(shuffled.slice(0, count));
    setCurrentIndex(0);
    setScore({ correct: 0, total: 0 });
    setQuizComplete(false);
    setQuizStarted(true);
    setUserAnswer('');
    setShowResult(false);
    setAnsweredQuestions([]);
  }, [availableWords, questionCount]);

  const currentWord = quizWords[currentIndex];

  // Normalize answer for comparison
  const normalizeAnswer = (answer) => {
    return answer
      .toLowerCase()
      .trim()
      .replace(/[''`]/g, "'")
      .replace(/\s+/g, ' ');
  };

  // Check if answers match (flexible matching)
  const checkAnswer = () => {
    if (!currentWord) return;

    const normalized = normalizeAnswer(userAnswer);
    const correctAnswer = normalizeAnswer(currentWord.word);
    
    // Check for exact match or match without article
    const correctWithoutArticle = correctAnswer.split(' ').slice(1).join(' ');
    const userWithoutArticle = normalized.split(' ').slice(1).join(' ');
    
    const isMatch = 
      normalized === correctAnswer ||
      normalized === correctWithoutArticle ||
      (userWithoutArticle && userWithoutArticle === correctWithoutArticle);

    setIsCorrect(isMatch);
    setShowResult(true);
    
    setAnsweredQuestions(prev => [...prev, {
      word: currentWord,
      userAnswer: userAnswer,
      isCorrect: isMatch,
    }]);

    if (isMatch) {
      setScore(prev => ({ ...prev, correct: prev.correct + 1 }));
    }
    setScore(prev => ({ ...prev, total: prev.total + 1 }));
  };

  const nextQuestion = () => {
    if (currentIndex + 1 >= quizWords.length) {
      setQuizComplete(true);
    } else {
      setCurrentIndex(prev => prev + 1);
      setUserAnswer('');
      setShowResult(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      if (showResult) {
        nextQuestion();
      } else if (userAnswer.trim()) {
        checkAnswer();
      }
    }
  };

  const getScoreColor = () => {
    const percentage = (score.correct / score.total) * 100;
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-amber-600';
    return 'text-red-600';
  };

  const getScoreMessage = () => {
    const percentage = (score.correct / score.total) * 100;
    if (percentage === 100) return '🎉 Perfect score! Excellent work!';
    if (percentage >= 80) return '🌟 Great job! Keep it up!';
    if (percentage >= 60) return '👍 Good effort! Keep practicing!';
    if (percentage >= 40) return '📚 Keep studying, you\'re making progress!';
    return '💪 Don\'t give up! Practice makes perfect!';
  };

  // Quiz setup screen
  if (!quizStarted) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
            <span className="text-3xl">🧠</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Vocabulary Quiz</h2>
          <p className="text-gray-600">Test your knowledge! Translate English words to Spanish or Italian.</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Language
            </label>
            <div className="flex gap-2">
              {[
                { value: 'all', label: 'All', count: words.length },
                { value: 'spanish', label: '🇪🇸 Spanish', count: words.filter(w => w.language === 'spanish').length },
                { value: 'italian', label: '🇮🇹 Italian', count: words.filter(w => w.language === 'italian').length },
              ].map(option => (
                <button
                  key={option.value}
                  onClick={() => setSelectedLanguage(option.value)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex-1
                    ${selectedLanguage === option.value
                      ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300'
                      : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
                    }`}
                >
                  {option.label}
                  <span className="ml-1 text-xs opacity-70">({option.count})</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of Questions
            </label>
            <div className="flex gap-2">
              {[5, 10, 20, availableWords.length].map(count => {
                if (count > availableWords.length) return null;
                const label = count === availableWords.length ? 'All' : count;
                return (
                  <button
                    key={count}
                    onClick={() => setQuestionCount(count)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-1
                      ${questionCount === count
                        ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300'
                        : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
                      }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {availableWords.length === 0 ? (
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-200 text-center">
            <p className="text-amber-800">No words available for the selected language. Add some words first!</p>
          </div>
        ) : (
          <div className="flex gap-3">
            <button
              onClick={startQuiz}
              className="btn-primary flex-1"
            >
              Start Quiz ({Math.min(questionCount, availableWords.length)} questions)
            </button>
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
          </div>
        )}
      </div>
    );
  }

  // Quiz complete screen
  if (quizComplete) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
            <span className="text-4xl">🏆</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
          <p className={`text-3xl font-bold ${getScoreColor()}`}>
            {score.correct} / {score.total}
          </p>
          <p className="text-gray-600 mt-2">{getScoreMessage()}</p>
        </div>

        {/* Results summary */}
        <div className="max-h-60 overflow-y-auto space-y-2">
          {answeredQuestions.map((q, index) => (
            <div 
              key={index}
              className={`p-3 rounded-lg border ${
                q.isCorrect 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">{q.word.translation}</p>
                  <p className="text-sm text-gray-600">
                    Correct: <span className="font-medium">{q.word.word}</span>
                  </p>
                  {!q.isCorrect && (
                    <p className="text-sm text-red-600">
                      Your answer: {q.userAnswer || '(no answer)'}
                    </p>
                  )}
                </div>
                <span className="text-lg">{q.isCorrect ? '✅' : '❌'}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setQuizStarted(false);
              setQuizComplete(false);
            }}
            className="btn-primary flex-1"
          >
            New Quiz
          </button>
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    );
  }

  // Quiz question screen
  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Question {currentIndex + 1} of {quizWords.length}</span>
          <span>Score: {score.correct}/{score.total}</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-500 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / quizWords.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="text-center py-4">
        <p className="text-sm text-gray-500 mb-2">
          How do you say in {currentWord?.language === 'spanish' ? '🇪🇸 Spanish' : '🇮🇹 Italian'}:
        </p>
        <p className="text-2xl font-bold text-gray-900">
          "{currentWord?.translation}"
        </p>
      </div>

      {/* Answer input */}
      <div>
        <input
          type="text"
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={showResult}
          className={`input-field text-lg text-center ${
            showResult 
              ? isCorrect 
                ? 'border-green-500 bg-green-50' 
                : 'border-red-500 bg-red-50'
              : ''
          }`}
          placeholder="Type your answer..."
          autoFocus
        />
      </div>

      {/* Result feedback */}
      {showResult && (
        <div className={`p-4 rounded-lg ${isCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xl">{isCorrect ? '✅' : '❌'}</span>
            <span className={`font-semibold ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
              {isCorrect ? 'Correct!' : 'Not quite right'}
            </span>
          </div>
          {!isCorrect && (
            <p className="text-gray-700">
              The correct answer is: <span className="font-semibold">{currentWord?.word}</span>
            </p>
          )}
          {currentWord?.examplePhrase && (
            <p className="text-sm text-gray-600 mt-2 italic">
              Example: "{currentWord.examplePhrase}"
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {!showResult ? (
          <button
            onClick={checkAnswer}
            disabled={!userAnswer.trim()}
            className="btn-primary flex-1"
          >
            Check Answer
          </button>
        ) : (
          <button
            onClick={nextQuestion}
            className="btn-primary flex-1"
          >
            {currentIndex + 1 >= quizWords.length ? 'See Results' : 'Next Question'}
          </button>
        )}
        <button 
          onClick={() => {
            setQuizStarted(false);
            setQuizComplete(false);
          }} 
          className="btn-secondary"
        >
          End Quiz
        </button>
      </div>
    </div>
  );
}
