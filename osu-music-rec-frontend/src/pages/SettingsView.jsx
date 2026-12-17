import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Folder,
  HardDrive,
  Info,
  Loader2,
  Palette,
  RotateCcw,
  Save,
  Server,
  Settings,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { apiService } from '../services/api';

export default function SettingsView({
  settings,
  onSaveSettings,
  onResetSettings,
}) {
  const [draft, setDraft] = useState(settings);
  const [connectionStatus, setConnectionStatus] = useState('idle');
  const [connectionMessage, setConnectionMessage] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [cacheUsageGb, setCacheUsageGb] = useState(1.4);

  const handleChange = (key, value) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (key === 'theme') {
      document.documentElement.setAttribute('data-theme', value);
    }
  };

  const handleTestConnection = async () => {
    setConnectionStatus('testing');
    setConnectionMessage(null);
    try {
      await apiService.testConnection(draft.apiBaseUrl);
      setConnectionStatus('success');
      setConnectionMessage(
        'Connected to FastAPI recommendation server placeholder (osu! API v2 ready).'
      );
    } catch (err) {
      setConnectionStatus('error');
      setConnectionMessage(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);
    await apiService.saveSettings(draft);
    onSaveSettings(draft);
    setIsSaving(false);
    setSaveMessage('Settings saved successfully.');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleReset = () => {
    const resetValues = onResetSettings();
    setDraft(resetValues);
    setConnectionStatus('idle');
    setConnectionMessage(null);
    setSaveMessage('Settings reset to defaults.');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl mx-auto space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-pink-500" />
            Application Settings
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure backend integration, similarity weights, download path,
            and cache
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors border border-slate-700/60 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-pink-400" />
            Reset Settings
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 text-white text-xs font-bold transition-all shadow-lg shadow-pink-500/25 cursor-pointer"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            Save Changes
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
          <Server className="w-4 h-4 text-pink-400" />
          <h3 className="text-sm font-bold text-white">
            osu! & FastAPI Backend Connection
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              FastAPI Backend Base URL
            </label>
            <input
              type="text"
              value={draft.apiBaseUrl}
              onChange={(e) => handleChange('apiBaseUrl', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-pink-500"
            />
          </div>

          <button
            type="button"
            onClick={handleTestConnection}
            disabled={connectionStatus === 'testing'}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors border border-slate-700/60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {connectionStatus === 'testing' && (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-pink-400" />
            )}
            {connectionStatus === 'success' && (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
            {connectionStatus === 'error' && (
              <AlertCircle className="w-3.5 h-3.5 text-red-400" />
            )}
            <span>
              {connectionStatus === 'testing'
                ? 'Testing...'
                : connectionStatus === 'success'
                  ? 'Connected'
                  : connectionStatus === 'error'
                    ? 'Connection Failed'
                    : 'Test Connection'}
            </span>
          </button>
        </div>

        {connectionMessage && (
          <p
            className={`text-[11px] flex items-center gap-1.5 ${
              connectionStatus === 'success'
                ? 'text-emerald-400'
                : 'text-red-400'
            }`}
          >
            {connectionStatus === 'success' ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            )}
            {connectionMessage}
          </p>
        )}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
          <Folder className="w-4 h-4 text-pink-400" />
          <h3 className="text-sm font-bold text-white">Download Location</h3>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            Local Beatmaps Directory (.osz)
          </label>
          <input
            type="text"
            value={draft.downloadPath}
            onChange={(e) => handleChange('downloadPath', e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-pink-500"
          />
          <p className="text-[11px] text-slate-500 mt-1.5">
            Target folder for downloaded .osz beatmap archives.
          </p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
          <Sliders className="w-4 h-4 text-pink-400" />
          <h3 className="text-sm font-bold text-white">
            Similarity Scoring Preferences
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1.5 text-xs">
              <span className="text-slate-300 font-medium">
                Default Minimum Similarity Score
              </span>
              <span className="font-mono text-pink-400 font-bold">
                {draft.defaultMinSimilarity}%
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              value={draft.defaultMinSimilarity}
              onChange={(e) =>
                handleChange('defaultMinSimilarity', Number(e.target.value))
              }
              className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-pink-500 border border-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                BPM Weight (%)
              </label>
              <input
                type="number"
                value={draft.weightBpm}
                onChange={(e) =>
                  handleChange('weightBpm', Number(e.target.value))
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Tags Weight (%)
              </label>
              <input
                type="number"
                value={draft.weightTags}
                onChange={(e) =>
                  handleChange('weightTags', Number(e.target.value))
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Genre Weight (%)
              </label>
              <input
                type="number"
                value={draft.weightGenre}
                onChange={(e) =>
                  handleChange('weightGenre', Number(e.target.value))
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                Difficulty Weight (%)
              </label>
              <input
                type="number"
                value={draft.weightDifficulty}
                onChange={(e) =>
                  handleChange('weightDifficulty', Number(e.target.value))
                }
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <Palette className="w-4 h-4 text-pink-400" />
            <h3 className="text-sm font-bold text-white">Theme Preference</h3>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Color Theme
            </label>
            <select
              value={draft.theme}
              onChange={(e) => handleChange('theme', e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-pink-500"
            >
              <option value="minimalist-dark">Minimalist Dark Mode</option>
              <option value="osu-pink">osu! Pink Accent</option>
              <option value="midnight">Midnight Slate</option>
            </select>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
            <HardDrive className="w-4 h-4 text-pink-400" />
            <h3 className="text-sm font-bold text-white">Cache Management</h3>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300">Local Metadata Cache</span>
              <span className="font-mono text-pink-400">
                {cacheUsageGb.toFixed(1)} GB / {draft.maxCacheSizeGb}.0 GB
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCacheUsageGb(0)}
              className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors border border-slate-700/60 cursor-pointer"
            >
              Clear Local Cache
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-3">
          <Info className="w-5 h-5 text-pink-400 shrink-0" />
          <div>
            <p className="font-semibold text-slate-200">
              osu! Recs — Beatmap Music Recommendation
            </p>
            <p className="text-[11px] text-slate-500">
              Frontend v1.0.0 • React + Vite + Tailwind CSS
            </p>
          </div>
        </div>
        <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-slate-800 text-slate-300">
          FastAPI Ready
        </span>
      </div>
    </form>
  );
}
