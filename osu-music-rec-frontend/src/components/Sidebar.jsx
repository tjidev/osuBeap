import { Disc, Download, Home, Settings, X } from 'lucide-react';

export default function Sidebar({
  currentPage,
  onNavigate,
  activeDownloadCount = 0,
  isMobileOpen,
  onCloseMobile,
}) {
  const navItems = [
    { id: 'home', label: 'Similar Songs', icon: Home },
    {
      id: 'downloads',
      label: 'Downloads',
      icon: Download,
      badge: activeDownloadCount > 0 ? activeDownloadCount : null,
    },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelect = (id) => {
    onNavigate(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-30 md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pink-500/10 text-pink-500 rounded-xl border border-pink-500/20">
                <Disc className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-base tracking-wide text-white">
                  osu! Recs
                </h1>
                <p className="text-[11px] text-slate-400">
                  Beatmap Music Discovery
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 md:hidden"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="px-4 py-6 space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-pink-500 text-white shadow-lg shadow-pink-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </span>
                  {item.badge !== null && item.badge !== undefined && (
                    <span
                      className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-pink-500/15 text-pink-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 m-4 bg-slate-950/60 rounded-xl border border-slate-800/60 text-xs text-slate-500">
          <p className="font-medium text-slate-300">FastAPI Ready</p>
          <p className="mt-0.5">Mock data mode active</p>
        </div>
      </aside>
    </>
  );
}
