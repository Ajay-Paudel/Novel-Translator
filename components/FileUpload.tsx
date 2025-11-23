import React, { useState, useCallback } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  disabled: boolean;
  onOpenSettings: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
    onFileSelect, 
    disabled, 
    onOpenSettings
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [url, setUrl] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      if (files[0].name.endsWith('.epub')) {
        onFileSelect(files[0]);
      } else {
        alert('Please upload a valid .epub file.');
      }
    }
  }, [onFileSelect, disabled]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFileSelect(files[0]);
    }
  };

  const handleFetchUrl = async () => {
    if (!url.trim() || disabled) return;
    
    if (!url.toLowerCase().endsWith('.epub')) {
        setFetchError('Please provide a direct URL to an .epub file.');
        return;
    }

    setIsFetching(true);
    setFetchError(null);

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.status} ${response.statusText}`);
      }
      const blob = await response.blob();
      const filename = url.substring(url.lastIndexOf('/') + 1) || 'downloaded.epub';
      const file = new File([blob], filename, { type: 'application/epub+zip' });
      onFileSelect(file);
    } catch (err) {
      console.error(err);
      setFetchError('Could not fetch the file. This may be due to a network error or server CORS restrictions.');
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-8">
      
      <div className="flex justify-end mb-4">
         <button 
            onClick={onOpenSettings}
            className="text-indigo-400 hover:text-indigo-300 text-sm font-semibold flex items-center transition-colors"
         >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Configure API & Model
         </button>
      </div>

      {/* Upload Area */}
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg transition-colors duration-200
          ${isDragging ? 'border-indigo-400 bg-gray-700' : 'border-gray-600'}
          ${disabled ? 'cursor-not-allowed bg-gray-800' : 'cursor-pointer hover:border-indigo-500 hover:bg-gray-800'}`}
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          accept=".epub"
          onChange={handleFileChange}
          disabled={disabled}
        />
        <label htmlFor="file-upload" className={`flex flex-col items-center justify-center w-full h-full ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className={`w-12 h-12 mb-4 ${isDragging ? 'text-indigo-400' : 'text-gray-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className={`mb-2 text-lg ${isDragging ? 'text-white' : 'text-gray-400'}`}>
              <span className="font-semibold">Click to upload</span> or drag and drop
            </p>
            <p className="text-sm text-gray-500 text-center px-4">
              EPUB file (Chinese or Machine Translated English)
            </p>
        </label>
      </div>

      <div className="relative flex items-center my-6">
        <div className="flex-grow border-t border-gray-600"></div>
        <span className="flex-shrink mx-4 text-gray-500 uppercase text-sm">Or</span>
        <div className="flex-grow border-t border-gray-600"></div>
      </div>

      <div>
        <div className="flex flex-col sm:flex-row sm:space-x-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter direct URL to an .epub file"
            disabled={disabled || isFetching}
            className="flex-grow bg-gray-700 border border-gray-600 rounded-md px-4 py-2 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 mb-2 sm:mb-0"
          />
          <button
            onClick={handleFetchUrl}
            disabled={disabled || isFetching || !url}
            className="bg-indigo-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isFetching ? (
                <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Fetching...
                </>
            ) : 'Fetch Novel'}
          </button>
        </div>
        {fetchError && (
            <p className="text-red-400 text-sm mt-2 text-center">{fetchError}</p>
        )}
      </div>

    </div>
  );
};