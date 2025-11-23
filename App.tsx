
import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { Book, TranslationProgress } from './types';
import { parseEpub } from './services/epubService';
import { translateChunk } from './services/geminiService';
import { auth, saveBookToFirestore, getUserBooks, deleteBookFromFirestore, isFirebaseConfigured } from './services/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from 'firebase/auth';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { ProgressBar } from './components/ProgressBar';
import { TranslatedView } from './components/TranslatedView';
import { SettingsModal } from './components/SettingsModal';
import { LoginPage } from './components/LoginPage';
import { Library } from './components/Library';

type AppState = 'idle' | 'parsing' | 'translating' | 'done' | 'error';
type Tab = 'read' | 'translate';

const OPENROUTER_KEY_STORAGE = 'epubOpenRouterKey';
const OPENROUTER_MODEL_STORAGE = 'epubOpenRouterModel';

const App: React.FC = () => {
  // Auth State
  const [user, setUser] = useState<User | { uid: string, email: string } | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Navigation State
  const [activeTab, setActiveTab] = useState<Tab>('read');
  const [libraryBooks, setLibraryBooks] = useState<any[]>([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false);

  // "Translate" Tab State
  const [translateBook, setTranslateBook] = useState<Book | null>(null);
  const [translateProgress, setTranslateProgress] = useState<TranslationProgress | null>(null);
  const [translateAppState, setTranslateAppState] = useState<AppState>('idle');
  const [translateError, setTranslateError] = useState<string | null>(null);

  // "Read" Tab State
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  const [readingProgress, setReadingProgress] = useState<TranslationProgress | null>(null);
  
  // Settings State
  const [openRouterKey, setOpenRouterKey] = useState('');
  const [openRouterModel, setOpenRouterModel] = useState('google/gemini-2.0-flash-lite-preview-02-05:free');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const isTranslatingRef = useRef(false);
  const translationGenerationRef = useRef(0);

  // Initialize App
  useEffect(() => {
    const savedKey = localStorage.getItem(OPENROUTER_KEY_STORAGE);
    if (savedKey) setOpenRouterKey(savedKey);

    const savedModel = localStorage.getItem(OPENROUTER_MODEL_STORAGE);
    if (savedModel) setOpenRouterModel(savedModel);

    if (auth) {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            setIsCheckingAuth(false);
            if (currentUser) {
                fetchLibrary(currentUser.uid);
            }
        });
        return () => unsubscribe();
    } else {
        setIsCheckingAuth(false);
    }
  }, []);

  const fetchLibrary = async (userId: string) => {
      setIsLoadingLibrary(true);
      const books = await getUserBooks(userId);
      setLibraryBooks(books);
      setIsLoadingLibrary(false);
  };

  // Save state to Firestore
  useEffect(() => {
    if (!user || !translateBook) return;
    // Only save the book being actively translated
    saveBookToFirestore(user.uid, translateBook, translateProgress, translateAppState);
  }, [translateBook, translateProgress, translateAppState, user]);

  const handleLogin = async (email: string, pass: string) => {
      setAuthError(null);
      if (!auth) {
          setAuthError("Firebase is not configured properly.");
          return;
      }
      await signInWithEmailAndPassword(auth, email, pass);
  };

  const handleLogout = async () => {
      if (auth && user) {
        await signOut(auth);
      }
      setUser(null);
      setTranslateBook(null);
      setReadingBook(null);
      setLibraryBooks([]);
  };

  const handleTabChange = (tab: Tab) => {
      if (translateAppState === 'translating') {
          if (!window.confirm("Translation is in progress. Switching tabs will pause the view, but background processing might stop. Are you sure?")) {
              return;
          }
          // Force stop
          const currentGen = translationGenerationRef.current + 1;
          translationGenerationRef.current = currentGen;
          isTranslatingRef.current = false;
          setTranslateAppState('idle'); // Or 'paused'
      }
      setActiveTab(tab);
      if (tab === 'read' && user) {
          fetchLibrary(user.uid);
          setReadingBook(null); // Return to library list
      }
  };

  const handleFileSelect = useCallback(async (file: File) => {
    setTranslateAppState('parsing');
    setTranslateBook(null);
    setTranslateError(null);
    setTranslateProgress(null);
    try {
      const parsedBook = await parseEpub(file);
      setTranslateBook(parsedBook);
      setTranslateAppState('translating');
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : 'An unknown error occurred during parsing.';
      setTranslateError(`Failed to parse EPUB file: ${message}`);
      setTranslateAppState('error');
    }
  }, []);

  const handleLibraryUpload = useCallback(async (file: File) => {
    if (!user) return;
    setIsLoadingLibrary(true);
    try {
        const book = await parseEpub(file);
        // Save to firestore with initial state (no translation progress)
        await saveBookToFirestore(user.uid, book, null, 'idle');
        await fetchLibrary(user.uid);
    } catch (err) {
        console.error(err);
        alert("Failed to parse or upload the novel. Please try again.");
        setIsLoadingLibrary(false);
    }
  }, [user]);

  const startTranslation = useCallback(async (bookToTranslate: Book, generationId: number) => {
    let currentBookState = bookToTranslate;
    const totalChapters = currentBookState.chapters.length;

    for (let i = 0; i < totalChapters; i++) {
      if (translationGenerationRef.current !== generationId) return;

      const chapter = currentBookState.chapters[i];
      const totalChunks = chapter.chunks.length;

      for (let j = 0; j < totalChunks; j++) {
        if (translationGenerationRef.current !== generationId) return;

        if (chapter.translatedChunks && chapter.translatedChunks[j]) {
          setTranslateProgress({
            totalChapters,
            currentChapter: i + 1,
            chapterTitle: chapter.title,
            totalChunks,
            currentChunk: j + 1,
          });
          continue;
        }

        const chunk = chapter.chunks[j];
        
        setTranslateProgress({
          totalChapters,
          currentChapter: i + 1,
          chapterTitle: chapter.title,
          totalChunks,
          currentChunk: j + 1,
        });

        try {
          const result = await translateChunk(chunk, j === 0, openRouterKey, openRouterModel);

          if (translationGenerationRef.current !== generationId) return;

          const newChapters = [...currentBookState.chapters];
          const newChapter = { ...newChapters[i] };
          
          const newTranslatedChunks = [...(newChapter.translatedChunks || [])];
          newTranslatedChunks[j] = result.content;
          
          newChapter.translatedChunks = newTranslatedChunks;
          newChapter.translatedContent = newTranslatedChunks.filter(Boolean).join('\n\n');

          if (j === 0 && result.title) {
             newChapter.title = result.title;
          }

          newChapters[i] = newChapter;

          const updatedBook = { ...currentBookState, chapters: newChapters };
          setTranslateBook(updatedBook); 
          currentBookState = updatedBook;
          
        } catch (err) {
            if (translationGenerationRef.current !== generationId) return;
            console.error(err);
            const message = err instanceof Error ? err.message : 'An unknown translation error occurred.';
            setTranslateError(`Translation failed on Chapter ${i+1}: ${message}`);
            setTranslateAppState('error');
            return;
        }
      }
    }

    if (translationGenerationRef.current === generationId) {
        setTranslateAppState('done');
        setTranslateProgress(null);
    }
  }, [openRouterKey, openRouterModel]); 
  
  useEffect(() => {
    if (translateAppState === 'translating' && translateBook && !isTranslatingRef.current) {
      isTranslatingRef.current = true;
      const currentGen = translationGenerationRef.current + 1;
      translationGenerationRef.current = currentGen;
      
      startTranslation(translateBook, currentGen).finally(() => {
        if (translationGenerationRef.current === currentGen) {
            isTranslatingRef.current = false;
        }
      });
    }
  }, [translateAppState, translateBook, startTranslation]);

  const handleRestartChapter = () => {
      if (!translateBook || !translateProgress) return;

      const chapterIndex = translateProgress.currentChapter - 1;
      const newChapters = [...translateBook.chapters];
      
      newChapters[chapterIndex] = {
          ...newChapters[chapterIndex],
          translatedChunks: [],
          translatedContent: ''
      };
      
      const updatedBook = { ...translateBook, chapters: newChapters };
      setTranslateBook(updatedBook);

      const newGen = translationGenerationRef.current + 1;
      translationGenerationRef.current = newGen;
      isTranslatingRef.current = true;
      
      startTranslation(updatedBook, newGen).finally(() => {
          if (translationGenerationRef.current === newGen) {
              isTranslatingRef.current = false;
          }
      });
  };

  const handleDeleteBook = async (bookId: string) => {
      if (!user) return;
      await deleteBookFromFirestore(user.uid, bookId);
      fetchLibrary(user.uid);
  };

  const renderContent = () => {
    if (activeTab === 'translate') {
        switch (translateAppState) {
        case 'parsing':
            return <ProgressBar statusMessage="Parsing EPUB file..." progress={null} />;
        case 'translating':
            return translateBook ? (
                <TranslatedView 
                    book={translateBook} 
                    progress={translateProgress} 
                    isTranslating={true} 
                    onRestartChapter={handleRestartChapter}
                />
            ) : <ProgressBar statusMessage="Initializing..." progress={null} />;
        case 'done':
            return translateBook ? (
                <TranslatedView 
                    book={translateBook} 
                    onBack={() => {
                        setTranslateBook(null);
                        setTranslateAppState('idle');
                    }}
                />
            ) : null;
        case 'error':
            return (
            <div className="text-center p-8">
                <p className="text-red-400 text-xl font-semibold mb-4">An Error Occurred</p>
                <p className="text-gray-300 mb-6">{translateError}</p>
                <div className="flex justify-center space-x-4">
                    <button
                        onClick={() => { 
                            if (translateBook) {
                                setTranslateError(null);
                                setTranslateAppState('translating');
                            } else {
                                setTranslateAppState('idle'); 
                                setTranslateError(null);
                            }
                        }}
                        className="bg-indigo-600 text-white font-semibold px-6 py-2 rounded-md hover:bg-indigo-700 transition-colors"
                    >
                        Retry / Resume
                    </button>
                    <button
                        onClick={() => { 
                            setTranslateAppState('idle'); 
                            setTranslateError(null);
                            setTranslateBook(null);
                            setTranslateProgress(null);
                        }}
                        className="bg-gray-600 text-white font-semibold px-6 py-2 rounded-md hover:bg-gray-700 transition-colors"
                    >
                        Start Over
                    </button>
                </div>
            </div>
            );
        case 'idle':
        default:
            return (
            <FileUpload 
                onFileSelect={handleFileSelect} 
                disabled={translateAppState !== 'idle'} 
                onOpenSettings={() => setIsSettingsOpen(true)}
            />
            );
        }
    } else {
        // Read Tab
        if (readingBook) {
            return (
                <TranslatedView 
                    book={readingBook} 
                    progress={readingProgress}
                    onBack={() => setReadingBook(null)}
                />
            );
        }
        return (
            <Library 
                books={libraryBooks}
                isLoading={isLoadingLibrary}
                onSelectBook={(book, prog) => {
                    setReadingBook(book);
                    setReadingProgress(prog);
                }}
                onDeleteBook={handleDeleteBook}
                onUploadBook={handleLibraryUpload}
            />
        );
    }
  };

  if (isCheckingAuth) {
      return <div className="min-h-screen bg-gray-900 flex items-center justify-center text-gray-500">Loading...</div>;
  }

  if (!user) {
      return (
        <LoginPage 
            onLogin={handleLogin} 
            isFirebaseConfigured={isFirebaseConfigured}
            error={authError} 
        />
      );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col font-sans">
      <Header 
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenSettings={() => setIsSettingsOpen(true)} 
        onLogout={handleLogout}
        disableTabs={translateAppState === 'translating'}
      />
      
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        openRouterKey={openRouterKey}
        onOpenRouterKeyChange={(key) => {
            setOpenRouterKey(key);
            localStorage.setItem(OPENROUTER_KEY_STORAGE, key);
        }}
        openRouterModel={openRouterModel}
        onOpenRouterModelChange={(model) => {
            setOpenRouterModel(model);
            localStorage.setItem(OPENROUTER_MODEL_STORAGE, model);
        }}
      />

      <div className="flex-grow flex flex-col items-center justify-center w-full">
        {renderContent()}
      </div>
    </div>
  );
};

export default App;
