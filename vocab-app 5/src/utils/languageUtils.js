// Spanish and Italian article patterns and rules

export const SPANISH_ARTICLES = {
  masculine: {
    singular: 'el',
    plural: 'los',
  },
  feminine: {
    singular: 'la',
    plural: 'las',
  },
  patterns: {
    // Common masculine endings
    masculine: ['-o', '-or', '-aje', '-ma', '-pa', '-ta'],
    // Common feminine endings
    feminine: ['-a', '-ción', '-sión', '-dad', '-tad', '-tud', '-umbre', '-ie', '-za'],
    // Exceptions that are masculine despite ending in -a
    masculineExceptions: ['día', 'mapa', 'planeta', 'problema', 'sistema', 'tema', 'clima', 'idioma', 'programa', 'drama', 'poema', 'sofá'],
    // Exceptions that are feminine despite ending in -o
    feminineExceptions: ['mano', 'radio', 'foto', 'moto'],
  },
  allArticles: ['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas'],
};

export const ITALIAN_ARTICLES = {
  masculine: {
    singular: 'il',
    singularVowel: "l'",
    singularSpecial: 'lo', // before s+consonant, z, gn, ps, x, y
    plural: 'i',
    pluralSpecial: 'gli',
  },
  feminine: {
    singular: 'la',
    singularVowel: "l'",
    plural: 'le',
  },
  patterns: {
    masculine: ['-o', '-ore', '-one', '-iere', '-etto'],
    feminine: ['-a', '-zione', '-sione', '-tà', '-tù', '-ie'],
    // Words ending in -e can be either gender
    masculineExceptions: ['nome', 'mare', 'sole', 'cuore', 'fiore', 'amore', 'colore', 'sapore', 'errore'],
    feminineExceptions: ['notte', 'arte', 'parte', 'morte', 'mente', 'gente', 'classe', 'voce', 'luce', 'nave', 'chiave'],
  },
  allArticles: ['il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'uno', 'una', "l'", "un'"],
  specialConsonants: ['s', 'z', 'gn', 'ps', 'x', 'y'],
};

// Common typos and corrections
const COMMON_TYPOS = {
  // Spanish common typos
  'teh': 'the',
  'hte': 'the',
  'adn': 'and',
  'nad': 'and',
  'waht': 'what',
  'whta': 'what',
  'yuo': 'you',
  'tow': 'two',
  'ot': 'to',
  'fo': 'of',
  'si': 'is',
  'ti': 'it',
};

/**
 * Check if a word starts with any of the given articles
 */
function startsWithArticle(word, articles) {
  const lowerWord = word.toLowerCase().trim();
  return articles.some(article => {
    const pattern = new RegExp(`^${article.replace("'", "'")}\\s+`, 'i');
    return pattern.test(lowerWord) || lowerWord.startsWith(article.toLowerCase() + ' ');
  });
}

/**
 * Extract the base word without article
 */
function extractBaseWord(word, articles) {
  const lowerWord = word.toLowerCase().trim();
  for (const article of articles) {
    const pattern = new RegExp(`^${article.replace("'", "[''']?")}\\s*`, 'i');
    if (pattern.test(lowerWord)) {
      return word.replace(pattern, '').trim();
    }
  }
  return word.trim();
}

/**
 * Guess the gender of a Spanish word based on endings
 */
function guessSpanishGender(word) {
  const lowerWord = word.toLowerCase();
  
  // Check exceptions first
  if (SPANISH_ARTICLES.patterns.masculineExceptions.includes(lowerWord)) {
    return 'masculine';
  }
  if (SPANISH_ARTICLES.patterns.feminineExceptions.includes(lowerWord)) {
    return 'feminine';
  }
  
  // Check endings
  for (const ending of SPANISH_ARTICLES.patterns.feminine) {
    if (lowerWord.endsWith(ending.replace('-', ''))) {
      return 'feminine';
    }
  }
  for (const ending of SPANISH_ARTICLES.patterns.masculine) {
    if (lowerWord.endsWith(ending.replace('-', ''))) {
      return 'masculine';
    }
  }
  
  // Default to masculine if ending in -o, feminine if ending in -a
  if (lowerWord.endsWith('a')) return 'feminine';
  if (lowerWord.endsWith('o')) return 'masculine';
  
  // Default guess
  return 'masculine';
}

/**
 * Guess the gender of an Italian word based on endings
 */
function guessItalianGender(word) {
  const lowerWord = word.toLowerCase();
  
  // Check exceptions first
  if (ITALIAN_ARTICLES.patterns.masculineExceptions.includes(lowerWord)) {
    return 'masculine';
  }
  if (ITALIAN_ARTICLES.patterns.feminineExceptions.includes(lowerWord)) {
    return 'feminine';
  }
  
  // Check endings
  for (const ending of ITALIAN_ARTICLES.patterns.feminine) {
    if (lowerWord.endsWith(ending.replace('-', ''))) {
      return 'feminine';
    }
  }
  for (const ending of ITALIAN_ARTICLES.patterns.masculine) {
    if (lowerWord.endsWith(ending.replace('-', ''))) {
      return 'masculine';
    }
  }
  
  // Default to masculine if ending in -o, feminine if ending in -a
  if (lowerWord.endsWith('a')) return 'feminine';
  if (lowerWord.endsWith('o')) return 'masculine';
  
  // Default guess for -e endings
  return 'masculine';
}

/**
 * Get the appropriate Italian article based on the word
 */
function getItalianArticle(word, gender) {
  const lowerWord = word.toLowerCase();
  const firstChar = lowerWord[0];
  const isVowel = 'aeiou'.includes(firstChar);
  const startsWithSpecial = ITALIAN_ARTICLES.specialConsonants.some(sc => 
    lowerWord.startsWith(sc)
  );
  
  if (gender === 'feminine') {
    return isVowel ? "l'" : 'la';
  } else {
    if (isVowel) return "l'";
    if (startsWithSpecial) return 'lo';
    return 'il';
  }
}

/**
 * Validate and correct a word, adding article if missing
 */
export function validateAndCorrectWord(word, language) {
  let correctedWord = word.trim();
  const warnings = [];
  const suggestions = [];
  
  // Check for common typos in the word itself
  const words = correctedWord.split(/\s+/);
  const correctedWords = words.map(w => {
    const lower = w.toLowerCase();
    if (COMMON_TYPOS[lower]) {
      warnings.push(`Possible typo: "${w}" → "${COMMON_TYPOS[lower]}"`);
      return COMMON_TYPOS[lower];
    }
    return w;
  });
  correctedWord = correctedWords.join(' ');
  
  const articles = language === 'spanish' ? SPANISH_ARTICLES : ITALIAN_ARTICLES;
  const hasArticle = startsWithArticle(correctedWord, articles.allArticles);
  
  if (!hasArticle) {
    // Word doesn't have an article, let's add one
    const baseWord = correctedWord;
    const gender = language === 'spanish' 
      ? guessSpanishGender(baseWord)
      : guessItalianGender(baseWord);
    
    let article;
    if (language === 'spanish') {
      article = gender === 'feminine' 
        ? SPANISH_ARTICLES.feminine.singular 
        : SPANISH_ARTICLES.masculine.singular;
    } else {
      article = getItalianArticle(baseWord, gender);
    }
    
    // Handle Italian elision
    if (article === "l'") {
      correctedWord = `l'${baseWord}`;
    } else {
      correctedWord = `${article} ${baseWord}`;
    }
    
    suggestions.push({
      type: 'article_added',
      message: `Added article "${article}" (guessed ${gender} gender)`,
      original: word,
      corrected: correctedWord,
      gender: gender,
    });
  } else {
    // Has article - validate it makes sense
    const baseWord = extractBaseWord(correctedWord, articles.allArticles);
    const detectedGender = language === 'spanish'
      ? guessSpanishGender(baseWord)
      : guessItalianGender(baseWord);
    
    // Check if article matches expected gender
    const articleUsed = correctedWord.toLowerCase().split(/\s+/)[0].replace("'", "'");
    
    if (language === 'spanish') {
      const isMasculineArticle = ['el', 'los', 'un', 'unos'].includes(articleUsed);
      const isFeminineArticle = ['la', 'las', 'una', 'unas'].includes(articleUsed);
      
      if (detectedGender === 'masculine' && isFeminineArticle) {
        warnings.push(`Note: "${baseWord}" typically uses masculine article (el/un). You used "${articleUsed}". Keep if intentional.`);
      } else if (detectedGender === 'feminine' && isMasculineArticle) {
        warnings.push(`Note: "${baseWord}" typically uses feminine article (la/una). You used "${articleUsed}". Keep if intentional.`);
      }
    }
  }
  
  return {
    correctedWord,
    warnings,
    suggestions,
    wasModified: correctedWord !== word.trim(),
  };
}

/**
 * Check if a character looks like a potential typo
 */
export function detectPotentialTypos(text) {
  const issues = [];
  
  // Check for double spaces
  if (/\s{2,}/.test(text)) {
    issues.push('Multiple consecutive spaces detected');
  }
  
  // Check for missing space after punctuation
  if (/[.,!?][a-zA-Z]/.test(text)) {
    issues.push('Missing space after punctuation');
  }
  
  // Check for unusual character repetition
  if (/(.)\1{2,}/.test(text)) {
    issues.push('Unusual character repetition detected');
  }
  
  return issues;
}
