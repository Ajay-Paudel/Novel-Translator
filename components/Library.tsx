
import React, { useRef, useState } from 'react';
import type { Book, TranslationProgress } from '../types';

interface LibraryProps {
  books: { book: Book, progress: TranslationProgress | null, lastUpdated: number }[];
  onSelectBook: (book: Book, progress: TranslationProgress | null) => void;
  onDeleteBook: (bookId: string) => void;
  onUploadBook: (file: File) => void;
  isLoading: boolean;
}

export const Library: React.FC<LibraryProps> = ({ books, onSelectBook, onDeleteBook, onUploadBook, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [bookToDelete, setBookToDelete] = useState<{ id: string, title: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      if (files[0].name.endsWith('.epub')) {
        onUploadBook(files[0]);
      } else {
        alert('Please upload a valid .epub file.');
      }
    }
    // Reset input
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, book: Book) => {
    e.stopPropagation();
    setBookToDelete({ id: book.id, title: book.title });
  };

  const confirmDelete = () => {
    if (bookToDelete) {
        onDeleteBook(bookToDelete.id);
        setBookToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-gray-400">
        <svg className="animate-spin h-10 w-10 mb-4 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p>Loading your library...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 md:p-12 relative">
        {bookToDelete && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 transition-all">
                <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl max-w-md w-full p-6 transform transition-all scale-100">
                    <h3 className="text-xl font-bold text-white mb-2">Delete Novel?</h3>
                    <p className="text-gray-300 mb-6">
                        Are you sure you want to delete <span className="font-semibold text-indigo-300">"{bookToDelete.title}"</span>? 
                        <br/><span className="text-sm text-gray-500 mt-1 block">This action cannot be undone and you will lose all translation progress.</span>
                    </p>
                    <div className="flex justify-end space-x-3">
                        <button 
                            onClick={() => setBookToDelete(null)}
                            className="px-4 py-2 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors font-medium"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={confirmDelete}
                            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors font-medium shadow-lg flex items-center"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        )}

        <div className="flex items-center justify-between mb-8 border-b border-gray-700 pb-4">
            <h2 className="text-3xl font-bold text-white font-serif">Your Library</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Upload Card */}
            <div 
                onClick={() => fileInputRef.current?.click()}
                className="bg-gray-800/50 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center p-6 cursor-pointer hover:bg-gray-800 hover:border-indigo-500 hover:text-indigo-400 text-gray-400 transition-all group min-h-[250px]"
            >
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept=".epub" 
                    onChange={handleFileChange} 
                />
                <div className="p-4 rounded-full bg-gray-700 group-hover:bg-gray-700/80 mb-4 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold mb-1">Upload Novel</h3>
                <p className="text-sm text-center opacity-70">Add an EPUB to read or translate later</p>
            </div>

            {/* Book Cards */}
            {books.map((entry) => {
                const { book, progress, lastUpdated } = entry;
                const percentage = progress 
                    ? Math.round((((progress.currentChapter - 1) + (progress.currentChunk / progress.totalChunks)) / progress.totalChapters) * 100) 
                    : 0;
                
                // Determine status
                const isTranslated = percentage === 100;
                
                return (
                    <div key={book.id || Math.random()} className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 hover:border-indigo-500 transition-all hover:shadow-lg flex flex-col group relative">
                        <div className="p-6 flex-1 cursor-pointer" onClick={() => onSelectBook(book, progress)}>
                            <h3 className="text-xl font-bold text-gray-100 mb-1 line-clamp-2 leading-tight">{book.title}</h3>
                            <p className="text-gray-400 text-sm mb-4">{book.author}</p>
                            
                            {progress ? (
                                <div className="mb-2">
                                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                                        <span>Translation Progress</span>
                                        <span>{percentage}%</span>
                                    </div>
                                    <div className="w-full bg-gray-700 rounded-full h-2">
                                        <div 
                                            className={`h-2 rounded-full ${isTranslated ? 'bg-green-500' : 'bg-indigo-500'}`} 
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ) : (
                                <div className="mb-2">
                                    <span className="inline-block px-2 py-1 text-xs rounded bg-gray-700 text-gray-300">
                                        Untranslated / Original
                                    </span>
                                </div>
                            )}
                            
                            <p className="text-xs text-gray-600 mt-4">
                                Last updated: {new Date(lastUpdated).toLocaleDateString()}
                            </p>
                        </div>
                        
                        <div className="bg-gray-900/50 px-6 py-3 border-t border-gray-700 flex justify-between items-center">
                             <button 
                                onClick={() => onSelectBook(book, progress)}
                                className="text-sm font-semibold text-indigo-400 hover:text-indigo-300"
                             >
                                {isTranslated || !progress ? 'Read Now' : 'Resume Reading'}
                             </button>
                             <button 
                                onClick={(e) => handleDeleteClick(e, book)}
                                className="text-gray-500 hover:text-red-400 transition-colors p-1"
                                title="Delete Book"
                             >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                             </button>
                        </div>
                    </div>
                );
            })}
        </div>
    </div>
  );
};
