import { LogOut, Film, User } from 'lucide-react';

export default function Sidebar({ onLogout, userInfo }) {
  return (
    <aside className="w-full md:w-64 bg-slate-900/40 border-b md:border-b-0 md:border-r border-slate-900 flex md:flex-col justify-between p-4 shrink-0 z-20 backdrop-blur-md">
      {/* Brand & Active Module */}
      <div className="flex md:flex-col items-center md:items-start gap-4 md:gap-8">
        <div>
          <h1 className="text-base md:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500 tracking-wider">
            FLIXSTREAM
          </h1>
          <p className="text-[9px] text-slate-500 uppercase tracking-widest hidden md:block mt-0.5">
            On-Demand Client
          </p>
        </div>

        {/* Fixed Active Tab Indicators (Only Movies) */}
        <div className="flex md:flex-col gap-1 w-full">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Film className="w-4 h-4" />
            <span className="hidden md:inline">Movies Lounge</span>
          </div>
        </div>
      </div>

      {/* User Info & Logout Button */}
      <div className="flex md:flex-col items-center gap-3 md:pt-4 md:border-t md:border-slate-900">
        <div className="hidden md:flex items-center gap-2 px-2.5 py-2 bg-slate-900/60 rounded-xl border border-slate-900/80 w-full">
          <div className="p-1.5 bg-slate-800 rounded-lg">
            <User className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="truncate min-w-0">
            <p className="text-[10px] font-black text-white truncate">
              {userInfo?.username || 'Guest User'}
            </p>
            <p className="text-[8px] text-slate-500 truncate">
              {userInfo?.url ? new URL(userInfo.url).hostname : 'Connected Portal'}
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 px-3.5 py-2 rounded-xl text-xs font-bold transition-all w-full justify-center shadow-lg hover:shadow-red-500/10"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Exit Session</span>
        </button>
      </div>
    </aside>
  );
}