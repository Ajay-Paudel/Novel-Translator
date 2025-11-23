
import React from 'react';
import type { TranslationProgress } from '../types';

interface ProgressBarProps {
  progress: TranslationProgress | null;
  statusMessage: string;
  compact?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ progress, statusMessage, compact = false }) => {
  // A more granular percentage calculation that includes chunk progress.
  const percentage = progress 
    ? (((progress.currentChapter - 1) + (progress.currentChunk / progress.totalChunks)) / progress.totalChapters) * 100 
    : 0;

  return (
    <div className={`w-full mx-auto ${compact ? '' : 'max-w-2xl p-8'}`}>
      <div className={`text-center ${compact ? 'mb-2 flex justify-between items-end' : 'mb-4'}`}>
        <div className={compact ? "text-left" : ""}>
            <p className={`${compact ? 'text-lg' : 'text-xl'} font-semibold text-gray-200`}>{statusMessage}</p>
            {progress && compact && (
                 <p className="text-sm text-gray-400">
                    {progress.chapterTitle} ({progress.currentChapter}/{progress.totalChapters})
                 </p>
            )}
        </div>
        
        {progress && !compact && (
          <p className="text-md text-gray-400 mt-2">
            Translating: "{progress.chapterTitle}" (Chapter {progress.currentChapter} of {progress.totalChapters})
            <br />
            Chunk {progress.currentChunk} of {progress.totalChunks}
          </p>
        )}
        
        {compact && <span className="text-indigo-400 font-bold">{Math.floor(percentage)}%</span>}
      </div>
      <div className="w-full bg-gray-700 rounded-full h-4 overflow-hidden">
        <div 
          className="bg-indigo-500 h-4 rounded-full transition-all duration-500 ease-out" 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};
