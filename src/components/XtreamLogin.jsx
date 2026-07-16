import { useState, useEffect } from 'react';
import { Globe, User, Lock, ArrowRight, Loader2 } from 'lucide-react';

export default function XtreamLogin({ onLogin, error }) {
  // Portal URL ko by default "http://filex.me:8080" par set kar diya hai
  const [url, setUrl] = useState('http://filex.me:8080');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Agar parent component se koi error return hota hai to submitting state auto-reset ho jayegi
  useEffect(() => {
    if (error) {
      setIsSubmitting(false);
    }
  }, [error]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!url || !username || !password) return;
    setIsSubmitting(true);
    onLogin({ url, username, password });
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative select-none">
      
      {/* Background Decorators */}
      <div className="absolute w-[300px] h-[300px] bg-emerald-500/10 rounded-full blur-[120px] top-1/4 left-1/3"></div>
      <div className="absolute w-[200px] h-[200px] bg-cyan-500/10 rounded-full blur-[100px] bottom-1/4 right-1/3"></div>

      <div className="w-full max-w-sm z-10">
        {/* Brand Meta */}
        <div className="text-center mb-8">
          <span className="text-4xl">🍿</span>
          <h2 className="text-2xl font-black tracking-tight text-white mt-3">
            FLIXSTREAM LOGIN
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            Connect your Xtream Codes API server
          </p>
        </div>

        {/* Login Form card */}
        <div className="bg-slate-900/40 border border-slate-900/80 p-6 rounded-2xl backdrop-blur-md shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Server API Endpoint */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Portal Server URL
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                  <Globe className="w-3.5 h-3.5" />
                </span>
                <input
                  type="url"
                  required
                  placeholder="http://example.com:8080"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            {/* Username input */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Username
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                  <User className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                  <Lock className="w-3.5 h-3.5" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            {/* Validation Error Alert box */}
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-[10px] font-bold leading-normal">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 text-slate-950 font-black py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/10"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Connecting Portal...
                </>
              ) : (
                <>
                  Sync Movies Lounge
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}