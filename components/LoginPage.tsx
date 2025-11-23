import React, { useState } from 'react';

interface LoginPageProps {
  onLogin: (email: string, pass: string) => Promise<void>;
  isFirebaseConfigured: boolean;
  error?: string | null;
}

export const LoginPage: React.FC<LoginPageProps> = ({ 
    onLogin, 
    isFirebaseConfigured,
    error: propError 
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    
    if (!isFirebaseConfigured) {
        setLocalError("Firebase is not configured. Application is unavailable.");
        return;
    }

    setIsLoading(true);

    try {
        await onLogin(email, password);
    } catch (err: any) {
        console.error(err);
        let msg = "Authentication failed.";
        
        // Map common Firebase auth errors to user-friendly messages
        if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
            msg = "Invalid email or password.";
        } else if (err.code === 'auth/user-disabled') {
            msg = "This account has been disabled.";
        } else if (err.code === 'auth/network-request-failed') {
            msg = "Network error. Please check your connection.";
        } else if (err.message) {
            msg = err.message;
        }
        
        setLocalError(msg);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gray-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-md w-full bg-gray-800/80 backdrop-blur-xl border border-gray-700 rounded-2xl shadow-2xl p-8 z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-500/10 rounded-full mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="h-8 w-8 text-indigo-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
              Welcome Back
          </h1>
          <p className="text-gray-400">
              Sign in to access your translations.
          </p>
        </div>

        {!isFirebaseConfigured && (
            <div className="mb-6 p-4 bg-red-900/30 border border-red-700/50 rounded-lg text-sm text-red-200 text-center">
                Configuration Error: Firebase is not connected. 
                <br />
                Please contact the site administrator.
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                  setEmail(e.target.value);
                  setLocalError('');
              }}
              disabled={!isFirebaseConfigured}
              className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="you@example.com"
              required={isFirebaseConfigured}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => {
                  setPassword(e.target.value);
                  setLocalError('');
              }}
              disabled={!isFirebaseConfigured}
              className="w-full bg-gray-900/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="••••••••"
              required={isFirebaseConfigured}
            />
          </div>

           {(localError || propError) && (
               <p className="text-red-400 text-sm text-center bg-red-400/10 py-2 rounded border border-red-400/20">
                   {localError || propError}
               </p>
           )}

          <button
            type="submit"
            disabled={isLoading || !isFirebaseConfigured}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-indigo-500/25 transition-all transform hover:-translate-y-0.5 mt-4 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center"
          >
            {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            ) : (
                'Sign In'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};