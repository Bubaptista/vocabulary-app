import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBCXyl2OGw1HCxlwOPQtnRdBiZ7En5Jm8Y",
  authDomain: "vocab-app-d85c4.firebaseapp.com",
  projectId: "vocab-app-d85c4",
  storageBucket: "vocab-app-d85c4.firebasestorage.app",
  messagingSenderId: "888717678900",
  appId: "1:888717678900:web:2c904d021791b334b56d61"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
