
import React, { useState } from 'react';
import type { Book, Chapter, TranslationProgress } from '../types';
import { generateEpub } from '../services/epubService';
import { ProgressBar } from './ProgressBar';

enum ViewMode {
  Translated,
  SideBySide,
}

const ChapterContent: React.FC<{ chapter: Chapter, viewMode: ViewMode, isTranslating: boolean }> = ({ chapter, viewMode, isTranslating }) => {
    
    // Determine what content to show in the main view.
    // If translation exists, show it.
    // If not translating and translation missing, fallback to original (Reading Mode).
    // If translating and missing, show "Translation in progress..."
    const getMainContent = () => {
        if (chapter.translatedContent) return chapter.translatedContent;
        if (isTranslating) return "Translation in progress...";
        return chapter.originalContent;
    };

    const renderParagraphs = (text: string, fontClass: string) => {
        if (!text) return <p className={`text-gray-400 italic ${fontClass}`}>Content loading...</p>;
        
        // Split by double newline to get paragraphs
        return text.split(/\n\s*\n/).map((paragraph, idx) => {
             if (!paragraph.trim()) return null;
             return (
                <p key={idx} className={`mb-5 leading-relaxed ${fontClass}`}>
                    {paragraph.trim()}
                </p>
             );
        });
    };

    if (viewMode === ViewMode.SideBySide) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-xl font-semibold mb-4 border-b border-gray-600 pb-2 text-gray-400">Original Source</h3>
                    <div className="text-gray-400 text-lg">
                        {renderParagraphs(chapter.originalContent, "font-sans")}
                    </div>
                </div>
                <div>
                    <h3 className="text-xl font-semibold mb-4 border-b border-gray-600 pb-2 text-gray-200">
                        {chapter.translatedContent ? "Refined English" : "Content"}
                    </h3>
                    <div className="text-gray-200 text-lg">
                        {renderParagraphs(getMainContent(), "font-serif")}
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-3xl mx-auto">
             <div className="text-gray-200 text-lg md:text-xl">
                {renderParagraphs(getMainContent(), "font-serif")}
             </div>
        </div>
    );
};

export const TranslatedView: React.FC<{ 
    book: Book; 
    progress?: TranslationProgress | null;
    isTranslating?: boolean;
    onRestartChapter?: () => void;
    onBack?: () => void;
}> = ({ book, progress, isTranslating = false, onRestartChapter, onBack }) => {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.Translated);
  const [isGeneratingEpub, setIsGeneratingEpub] = useState(false);

  const activeChapter = book.chapters[activeChapterIndex];

  const handleDownloadChapter = () => {
    // Fallback to original content if translation isn't ready and we aren't translating
    const content = activeChapter.translatedContent || (!isTranslating ? activeChapter.originalContent : "");
    
    if (!content) {
        alert("No content available for this chapter yet.");
        return;
    }
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    // Sanitize filename
    link.download = `${activeChapter.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadTxt = () => {
    const fullText = book.chapters.map(c => {
        const content = c.translatedContent || (!isTranslating ? c.originalContent : "(Translation Pending)");
        return `## ${c.title}\n\n${content}`;
    }).join('\n\n\n');

    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${book.title}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadEpub = async () => {
    setIsGeneratingEpub(true);
    try {
        const blob = await generateEpub(book);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${book.title}.epub`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (err) {
        console.error("Error generating EPUB:", err);
        alert("Failed to generate EPUB file.");
    } finally {
        setIsGeneratingEpub(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] w-full">
      <aside className="w-1/4 max-w-xs bg-gray-800 p-4 overflow-y-auto shrink-0 border-r border-gray-700 hidden md:block">
        <div className="mb-6">
            <h2 className="text-lg font-bold text-white truncate" title={book.title}>{book.title}</h2>
            <p className="text-sm text-gray-400">{book.author}</p>
        </div>
        
        {!isTranslating && onBack && (
            <button 
                onClick={onBack}
                className="w-full mb-6 flex items-center justify-center space-x-2 bg-gray-700 hover:bg-gray-600 text-gray-200 py-2 rounded-md transition-colors text-sm font-medium"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back to Library</span>
            </button>
        )}

        <nav>
          <ul className="space-y-1">
            {book.chapters.map((chapter, index) => {
              const isProcessing = isTranslating && progress?.currentChapter === index + 1;
              return (
              <li key={chapter.id}>
                <button
                  onClick={() => setActiveChapterIndex(index)}
                  className={`w-full text-left p-2 rounded text-sm transition-colors duration-150 flex justify-between items-center group ${
                    index === activeChapterIndex ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  <span className="truncate w-11/12">{chapter.title}</span>
                   {isProcessing && (
                    <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
                    </span>
                  )}
                </button>
              </li>
            )})}
          </ul>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto relative bg-gray-900 scroll-smooth">
         {isTranslating && (
             <div className="sticky top-0 z-10 bg-gray-900/95 backdrop-blur-md border-b border-gray-700 px-6 py-4 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="w-full md:w-3/4">
                    <ProgressBar progress={progress || null} statusMessage="Translating in progress..." compact={true} />
                </div>
                {onRestartChapter && (
                    <button 
                        onClick={onRestartChapter}
                        className="whitespace-nowrap px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white text-sm font-bold rounded shadow hover:shadow-lg transition-all flex items-center"
                        title="Restart translation for the current chapter if it gets stuck"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Restart Chapter
                    </button>
                )}
             </div>
         )}
         
         {!isTranslating && onBack && (
            <div className="md:hidden sticky top-0 z-10 bg-gray-900/95 border-b border-gray-700 px-4 py-3">
                 <button 
                    onClick={onBack}
                    className="flex items-center text-gray-300 hover:text-white"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Library
                </button>
            </div>
         )}

        <div className="p-6 lg:p-10 max-w-5xl mx-auto">
             {/* Mobile Chapter Selector */}
             <div className="md:hidden mb-4">
                <select 
                    value={activeChapterIndex} 
                    onChange={(e) => setActiveChapterIndex(Number(e.target.value))}
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded p-2"
                >
                    {book.chapters.map((c, i) => (
                        <option key={c.id} value={i}>{c.title} {isTranslating && progress?.currentChapter === i + 1 ? '(Translating...)' : ''}</option>
                    ))}
                </select>
             </div>

            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-8 border-b border-gray-700 pb-4 space-y-4 xl:space-y-0">
                <h1 className="text-3xl font-bold text-white max-w-2xl truncate mr-4 font-serif tracking-wide">{activeChapter.title}</h1>
                <div className="flex items-center flex-wrap gap-2">
                    <button
                        onClick={() => setViewMode(vm => vm === ViewMode.Translated ? ViewMode.SideBySide : ViewMode.Translated)}
                        className="p-2 rounded-md hover:bg-gray-700 text-gray-300 transition-colors border border-transparent hover:border-gray-600"
                        title={viewMode === ViewMode.Translated ? "Switch to Side-by-side view" : "Switch to Translated view"}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 0h-4m4 0l-5-5" />
                        </svg>
                    </button>
                    <div className="h-6 w-px bg-gray-600 mx-2 hidden xl:block"></div>
                    
                    <button
                        onClick={handleDownloadChapter}
                        className="bg-gray-700 text-white text-sm font-semibold px-3 py-2 rounded-md hover:bg-gray-600 transition-colors flex items-center border border-gray-600"
                        title="Download chapter as Text"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                        </svg>
                        Chapter
                    </button>

                    <button
                        onClick={handleDownloadTxt}
                        className="bg-gray-700 text-white text-sm font-semibold px-3 py-2 rounded-md hover:bg-gray-600 transition-colors flex items-center border border-gray-600"
                        title="Download entire book as Text"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        All TXT
                    </button>
                    <button
                        onClick={handleDownloadEpub}
                        disabled={isGeneratingEpub}
                        className="bg-indigo-600 text-white text-sm font-semibold px-3 py-2 rounded-md hover:bg-indigo-700 transition-colors flex items-center disabled:bg-indigo-400 disabled:cursor-wait"
                        title="Download entire book as EPUB"
                    >
                         {isGeneratingEpub ? (
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                        )}
                        All EPUB
                    </button>
                </div>
            </div>
          
            {activeChapter && <ChapterContent chapter={activeChapter} viewMode={viewMode} isTranslating={isTranslating} />}
        </div>
      </main>
    </div>
  );
};
