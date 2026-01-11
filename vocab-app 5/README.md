# Vocab App 📚

A personal vocabulary learning app for Spanish and Italian with **cloud sync** powered by Firebase. Add words, view translations on hover, test yourself with quizzes, and access your vocabulary from any device.

## Features

### Core Features
- ✅ **Cloud sync** - Sign in with Google to sync across all devices
- ✅ **Real-time updates** - Changes sync instantly
- ✅ **Offline support** - Works without internet (falls back to localStorage)
- ✅ **Add vocabulary** - Save words with translations and optional example phrases
- ✅ **Multi-language support** - Spanish 🇪🇸 and Italian 🇮🇹
- ✅ **Hover tooltips** - View translations and examples by hovering over words
- ✅ **Search & filter** - Find words by text or filter by language
- ✅ **Import/Export** - Backup and restore your vocabulary as JSON or CSV

### Smart Features
- ✅ **Auto-article correction** - Automatically adds the correct article (el/la, il/lo/la) if missing
- ✅ **Gender detection** - Guesses gender based on word endings and common patterns
- ✅ **Validation warnings** - Alerts you if the article might not match the word's gender

### Quiz Mode 🧠
- ✅ **Translation quizzes** - "How do you say [word] in Spanish/Italian?"
- ✅ **Flexible question count** - Choose 5, 10, 20, or all words
- ✅ **Language filtering** - Quiz on Spanish only, Italian only, or both
- ✅ **Score tracking** - See your results and review mistakes

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- A Firebase project (already configured)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/vocab-app.git
cd vocab-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Firebase Configuration

This app is pre-configured with Firebase. The configuration is in `src/firebase.js`.

### Firestore Security Rules

For production, update your Firestore rules in the Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### To use your own Firebase project:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Firestore Database** and **Google Authentication**
3. Copy your config from Project Settings → Your Apps
4. Replace the config in `src/firebase.js`

## Usage

### Signing In

1. Click **"Sign in"** in the top right
2. Sign in with your Google account
3. Your vocabulary will sync to the cloud automatically

### Adding Words

1. Click the **"Add Word"** button
2. Enter the word (with or without article)
3. Select the language
4. Add the English translation
5. Optionally add an example phrase
6. Click **"Add Word"** to save

### Taking a Quiz

1. Click the **Quiz** tab
2. Select your language preference
3. Choose the number of questions
4. Type your answers and see your score!

## Project Structure

```
vocab-app/
├── src/
│   ├── components/
│   │   ├── DeleteConfirmModal.jsx
│   │   ├── EmptyState.jsx
│   │   ├── Header.jsx
│   │   ├── LanguageFilter.jsx
│   │   ├── Modal.jsx
│   │   ├── Quiz.jsx
│   │   ├── SearchBar.jsx
│   │   ├── UserMenu.jsx        # Auth UI component
│   │   ├── WordCard.jsx
│   │   └── WordForm.jsx
│   ├── contexts/
│   │   └── AuthContext.jsx     # Auth state management
│   ├── hooks/
│   │   └── useVocabulary.js    # Vocabulary with Firebase
│   ├── utils/
│   │   ├── firebaseStorage.js  # Firestore operations
│   │   ├── languageUtils.js    # Gender/article logic
│   │   └── storage.js          # Import/export utilities
│   ├── App.jsx
│   ├── firebase.js             # Firebase config
│   ├── index.css
│   └── main.jsx
├── public/
│   └── favicon.svg
├── index.html
├── package.json
└── ...config files
```

## How Sync Works

| Signed In | Behavior |
|-----------|----------|
| ✅ Yes | Words sync to Firebase in real-time |
| ❌ No | Words save to localStorage only |

When you sign in:
- Existing localStorage words are automatically migrated to Firebase
- Changes sync instantly across all your devices
- Real-time updates mean you see changes immediately

## Building for Production

```bash
npm run build
```

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import project in Vercel
3. Deploy automatically

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Firebase** - Auth & Database
  - Firestore - Cloud database
  - Authentication - Google sign-in

## License

MIT License

---

Built with ❤️ for language learners
