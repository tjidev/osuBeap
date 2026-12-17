import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { defaultSettings } from './data/mockOsuData';
import DownloadsView from './pages/DownloadsView';
import HomeView from './pages/HomeView';
import SettingsView from './pages/SettingsView';
import { apiService } from './services/api';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [downloads, setDownloads] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    let isMounted = true;
    async function loadInitialData() {
      const [initialDownloads, initialSettings] = await Promise.all([
        apiService.getDownloads(),
        apiService.getSettings(),
      ]);
      const savedTheme = localStorage.getItem('osu-recs-theme');
      if (isMounted) {
        setDownloads(initialDownloads);
        setSettings(
          savedTheme ? { ...initialSettings, theme: savedTheme } : initialSettings
        );
      }
    }
    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleQueueDownload = async (song) => {
    const newItem = await apiService.queueDownload(song);
    setDownloads((prev) => {
      const exists = prev.some((item) => item.id === newItem.id);
      if (exists) return prev;
      return [newItem, ...prev];
    });
  };

  const handleSaveSettings = (nextSettings) => {
    setSettings(nextSettings);
    localStorage.setItem('osu-recs-theme', nextSettings.theme);
  };

  const handleResetSettings = () => {
    setSettings(defaultSettings);
    localStorage.setItem('osu-recs-theme', defaultSettings.theme);
    return defaultSettings;
  };

  const activeDownloadCount = downloads.filter(
    (item) => item.status === 'downloading' || item.status === 'paused'
  ).length;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        activeDownloadCount={activeDownloadCount}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex flex-col flex-1 h-full overflow-hidden">
        <Navbar
          currentPage={currentPage}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-900/40">
          {currentPage === 'home' && (
            <HomeView
              defaultMinSimilarity={settings.defaultMinSimilarity}
              onQueueDownload={handleQueueDownload}
            />
          )}
          {currentPage === 'downloads' && (
            <DownloadsView
              downloads={downloads}
              onUpdateDownloads={setDownloads}
            />
          )}
          {currentPage === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
              onResetSettings={handleResetSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
}
