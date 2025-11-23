
export interface Chapter {
  id: string;
  title: string;
  originalContent: string;
  translatedContent: string;
  chunks: string[];
  translatedChunks: string[];
}

export interface Book {
  id: string;
  title: string;
  author: string;
  chapters: Chapter[];
  lastUpdated?: number; // Timestamp
}

export interface TranslationProgress {
  totalChapters: number;
  currentChapter: number;
  chapterTitle: string;
  totalChunks: number;
  currentChunk: number;
}
