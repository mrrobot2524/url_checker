import { Search, Bell, HelpCircle } from 'lucide-react';

export default function Header() {
  return (
    <header className="h-16 bg-navy-800 border-b border-navy-700 flex items-center justify-between px-6 sticky top-0 z-20">
      {/* Search */}
      <div className="relative w-80">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search URLs, jobs, reports..."
          className="w-full bg-navy-700 border border-navy-600 rounded-lg pl-10 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-cyan-accent/50 focus:ring-1 focus:ring-cyan-accent/20 transition-colors"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        <button className="p-2 text-gray-400 hover:text-gray-200 transition-colors rounded-lg hover:bg-navy-700/50">
          <Bell className="w-4.5 h-4.5" />
        </button>
        <button className="p-2 text-gray-400 hover:text-gray-200 transition-colors rounded-lg hover:bg-navy-700/50">
          <HelpCircle className="w-4.5 h-4.5" />
        </button>

        <div className="w-px h-8 bg-navy-700" />

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-cyan-accent/20 flex items-center justify-center">
            <span className="text-xs font-bold text-cyan-accent">A</span>
          </div>
          <div className="hidden lg:block">
            <p className="text-sm font-medium text-gray-200 leading-tight">Analyst</p>
            <p className="text-[10px] text-gray-500">Level 4</p>
          </div>
        </div>
      </div>
    </header>
  );
}