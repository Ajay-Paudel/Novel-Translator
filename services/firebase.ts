
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, deleteDoc, orderBy, query } from 'firebase/firestore';
import type { Book, TranslationProgress } from '../types';

// Helper to safely access env vars in various environments (Vite, etc)
// This prevents crashes if import.meta.env is undefined at runtime
const getEnv = (key: string) => {
    try {
        // @ts-ignore
        if (typeof import.meta !== 'undefined' && import.meta.env) {
            // @ts-ignore
            return import.meta.env[key];
        }
    } catch (e) {
        console.warn('Error reading environment variable:', key);
    }
    
    // Fallback for process.env if available (and not replaced by Vite)
    try {
        if (typeof process !== 'undefined' && process.env) {
            return process.env[key];
        }
    } catch (e) {
        // ignore
    }
    
    return undefined;
};

// Firebase Configuration
// Environment variables are accessed via import.meta.env in Vite.
const firebaseConfig = {
  apiKey: getEnv('VITE_FIREBASE_API_KEY'),
  authDomain: getEnv('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnv('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: getEnv('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnv('VITE_FIREBASE_APP_ID'),
  measurementId: getEnv('VITE_FIREBASE_MEASUREMENT_ID')
};

// Check if the configuration is valid (not empty and not placeholders)
const isConfigured = !!(
    firebaseConfig.apiKey && 
    firebaseConfig.apiKey !== "YOUR_API_KEY" && 
    firebaseConfig.projectId
);

export const isFirebaseConfigured = isConfigured;

let app;
let auth: any = null;
let db: any = null;

if (isConfigured) {
    try {
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
    } catch (error) {
        console.error("Firebase initialization failed:", error);
        auth = null;
        db = null;
    }
} else {
    // Only warn if we seem to be in a production-like env where we expect it
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && getEnv('DEV')) {
        // In dev, silence might be preferred if just testing UI
    } else if (firebaseConfig.apiKey) {
        // Config exists but failed validity check
        console.warn("Firebase configuration is incomplete. Check your .env file.");
    }
}

export { auth };

export const saveBookToFirestore = async (userId: string, book: Book, progress: TranslationProgress | null, appState: string) => {
    if (!db || !userId) return;
    try {
        const bookId = book.id || 'current'; 
        await setDoc(doc(db, 'users', userId, 'books', bookId), {
            book,
            progress,
            appState,
            lastUpdated: Date.now()
        });
    } catch (e: any) {
        if (e.message && (e.message.includes("offline") || e.code === 'unavailable')) {
             console.warn("Firestore offline. Save pending/skipped.");
             return;
        }
        console.error("Error saving to Firestore:", e);
    }
};

export const loadBookFromFirestore = async (userId: string, bookId: string = 'current') => {
    if (!db || !userId) return null;
    try {
        const docRef = doc(db, 'users', userId, 'books', bookId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return docSnap.data();
        } else {
            return null;
        }
    } catch (e: any) {
        if (e.message && (e.message.includes("offline") || e.code === 'unavailable')) {
            console.warn("Firestore is offline. Cannot load remote data.");
            return null;
        }
        console.error("Error loading from Firestore:", e);
        return null;
    }
};

export const getUserBooks = async (userId: string): Promise<any[]> => {
    if (!db || !userId) return [];
    try {
        const booksRef = collection(db, 'users', userId, 'books');
        const q = query(booksRef, orderBy('lastUpdated', 'desc'));
        const querySnapshot = await getDocs(q);
        
        const books: any[] = [];
        querySnapshot.forEach((doc) => {
             const data = doc.data();
             if (data.book && !data.book.id) {
                 data.book.id = doc.id;
             }
             books.push(data);
        });
        return books;
    } catch (e: any) {
         if (e.message && (e.message.includes("offline") || e.code === 'unavailable')) {
             return [];
         }
         console.error("Error fetching library:", e);
         return [];
    }
}

export const deleteBookFromFirestore = async (userId: string, bookId: string) => {
    if (!db || !userId) return;
    try {
        await deleteDoc(doc(db, 'users', userId, 'books', bookId));
    } catch (e) {
        console.error("Error deleting book:", e);
        throw e;
    }
}
