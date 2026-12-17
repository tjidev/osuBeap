import { Menu } from 'lucide-react';

const PAGE_META = {
  home: {
    title: 'Similar Songs',
    subtitle: 'Discover osu! beatmaps matching your reference track',
  },
  downloads: {
    title: 'Downloads',
    subtitle: 'Manage queued .osz archives and download history',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Configure FastAPI connection, similarity weights, and theme',
  },
};

export default function Navbar({ currentPage, onOpenMobileMenu }) {
  const meta = PAGE_META[currentPage] || PAGE_META.home;

  return (
    <header className="h-16 bg-slate-900/80 backdrop-blur border-b border-slate-800 flex items-center justify-between px-4 sm:px-6 shrink-0 z-10">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-semibold text-white truncate">
            {meta.title}
          </h2>
          <p className="text-xs text-slate-400 hidden sm:block truncate">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-300 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          Mock Mode
        </span>
      </div>
    </header>
  );
}
