
import React from 'react';

interface HeaderProps {
  activeTab: 'read' | 'translate';
  onTabChange: (tab: 'read' | 'translate') => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  disableTabs?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
    activeTab, 
    onTabChange, 
    onOpenSettings, 
    onLogout,
    disableTabs = false
}) => {
  return (
    <header className="bg-gray-800 shadow-md shrink-0 z-20 relative">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-8 w-8 text-indigo-400 mr-3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
            </svg>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-wider hidden sm:block">
            Epub AI Translator
            </h1>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-gray-900/50 p-1 rounded-lg">
             <button
                onClick={() => !disableTabs && onTabChange('read')}
                disabled={disableTabs}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                    activeTab === 'read' 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                } ${disableTabs ? 'opacity-50 cursor-not-allowed' : ''}`}
             >
                Read
             </button>
             <button
                onClick={() => !disableTabs && onTabChange('translate')}
                disabled={disableTabs}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                    activeTab === 'translate' 
                    ? 'bg-indigo-600 text-white shadow-md' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-700/50'
                } ${disableTabs ? 'opacity-50 cursor-not-allowed' : ''}`}
             >
                Translate or Improve
             </button>
        </div>

        <div className="flex items-center space-x-2">
            <button 
                onClick={onLogout}
                className="text-sm text-gray-400 hover:text-red-400 transition-colors px-3 py-2 hidden sm:block font-medium"
                title="Logout"
            >
                Logout
            </button>

            <button 
                onClick={onOpenSettings}
                className="flex items-center text-gray-400 hover:text-indigo-400 transition-colors p-2 rounded-full hover:bg-gray-700"
                title="API Settings"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>
            
             {/* Mobile Logout Icon */}
             <button 
                onClick={onLogout}
                className="text-gray-400 hover:text-red-400 transition-colors p-2 rounded-full hover:bg-gray-700 sm:hidden"
                title="Logout"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
            </button>
        </div>
      </div>
    </header>
  );
};
