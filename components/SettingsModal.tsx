import React from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  openRouterKey: string;
  onOpenRouterKeyChange: (key: string) => void;
  openRouterModel: string;
  onOpenRouterModelChange: (model: string) => void;
}

const PREDEFINED_MODELS = [
  "google/gemini-2.0-flash-lite-preview-02-05:free",
  "google/gemini-2.0-pro-exp-02-05:free",
  "google/gemini-2.0-flash-thinking-exp:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "deepseek/deepseek-r1:free",
  "mistralai/mistral-7b-instruct:free",
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  openRouterKey,
  onOpenRouterKeyChange,
  openRouterModel,
  onOpenRouterModelChange,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
      <div className="bg-gray-800 rounded-xl shadow-2xl w-full max-w-md border border-gray-700 flex flex-col max-h-[90vh]">
        
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-xl font-bold text-white flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1 rounded-md hover:bg-gray-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-indigo-300 mb-2">
              OpenRouter API Key
            </label>
            <input
              type="password"
              value={openRouterKey}
              onChange={(e) => onOpenRouterKeyChange(e.target.value)}
              placeholder="sk-or-..."
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-500 transition-all"
            />
            <p className="text-xs text-gray-500 mt-2">
              Your key is stored locally in your browser.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-indigo-300 mb-2">
              Model Selection
            </label>
            <div className="relative">
                 <input
                    type="text"
                    value={openRouterModel}
                    onChange={(e) => onOpenRouterModelChange(e.target.value)}
                    list="openrouter-models-list"
                    placeholder="Select or type a model ID..."
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-gray-500 transition-all"
                  />
                  <datalist id="openrouter-models-list">
                    {PREDEFINED_MODELS.map((model) => (
                        <option key={model} value={model} />
                    ))}
                  </datalist>
            </div>
            <p className="text-xs text-gray-500 mt-2">
                Choose a free model from the list or paste any valid OpenRouter model ID.
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-gray-700 bg-gray-800/50 rounded-b-xl flex justify-end">
            <button
                onClick={onClose}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold shadow-lg hover:shadow-indigo-500/30 transition-all transform hover:-translate-y-0.5"
            >
                Save & Close
            </button>
        </div>
      </div>
    </div>
  );
};