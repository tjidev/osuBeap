import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FolderOpen,
  Music,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import BeatmapCover from '../components/BeatmapCover';

export default function DownloadsView({ downloads, onUpdateDownloads }) {
  const [filter, setFilter] = useState('all');
  const [actionNotice, setActionNotice] = useState(null);

  const showNotice = (message) => {
    setActionNotice(message);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleRemove = (id) => {
    onUpdateDownloads((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRetry = (id) => {
    onUpdateDownloads((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'downloading',
              progress: 20,
              speed: '2.4 MB/s',
            }
          : item
      )
    );
  };

  const handlePauseResume = (id) => {
    onUpdateDownloads((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextStatus =
          item.status === 'downloading' ? 'paused' : 'downloading';
        return {
          ...item,
          status: nextStatus,
          speed: nextStatus === 'paused' ? '0 KB/s' : '3.8 MB/s',
        };
      })
    );
  };

  const handleClearHistory = () => {
    onUpdateDownloads((prev) =>
      prev.filter(
        (item) => item.status === 'downloading' || item.status === 'paused'
      )
    );
    showNotice('Cleared completed and failed download history.');
  };

  const filteredDownloads = downloads.filter((item) => {
    if (filter === 'active') {
      return item.status === 'downloading' || item.status === 'paused';
    }
    if (filter === 'completed') return item.status === 'completed';
    if (filter === 'failed') return item.status === 'failed';
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Download className="w-5 h-5 text-pink-500" />
            Download Manager
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage active .osz beatmap downloads and completed archives
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            {['all', 'active', 'completed', 'failed'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg capitalize font-medium transition-colors cursor-pointer ${
                  filter === tab
                    ? 'bg-pink-500 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleClearHistory}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors border border-slate-700/60 cursor-pointer"
            title="Clear completed and failed history"
          >
            <Trash2 className="w-3.5 h-3.5 text-pink-400" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="p-3 bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      <div className="space-y-3">
        {filteredDownloads.length === 0 ? (
          <div className="py-16 text-center bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl px-4">
            <Music className="w-10 h-10 mx-auto text-slate-600 mb-3" />
            <h4 className="text-sm font-semibold text-slate-300">
              No downloads in this view
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              Queue .osz beatmaps from the Similar Songs page to see them here.
            </p>
          </div>
        ) : (
          filteredDownloads.map((item) => {
            const isCompleted = item.status === 'completed';
            const isDownloading = item.status === 'downloading';
            const isPaused = item.status === 'paused';
            const isFailed = item.status === 'failed';

            return (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all hover:border-slate-700"
              >
                <div className="flex items-center gap-4 w-full sm:w-auto flex-1 min-w-0">
                  <BeatmapCover
                    coverUrl={item.coverUrl}
                    title={item.title}
                    stars={item.stars}
                    sizeClass="w-14 h-14"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {isCompleted && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Completed (
                          {item.fileSize})
                        </span>
                      )}
                      {isDownloading && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center gap-1">
                          <Download className="w-3 h-3" /> Downloading (
                          {item.speed})
                        </span>
                      )}
                      {isPaused && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                          <Pause className="w-3 h-3" /> Paused
                        </span>
                      )}
                      {isFailed && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" /> Failed
                        </span>
                      )}
                      <span className="text-[11px] text-slate-500">
                        {item.addedAt}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white truncate">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-400 truncate">
                      {item.artist}{' '}
                      <span className="text-slate-600">•</span> Mapper:{' '}
                      <span className="text-slate-300">{item.mapper}</span>
                    </p>

                    {!isCompleted && (
                      <div className="mt-3 space-y-1.5">
                        <div className="flex justify-between text-[11px] font-mono text-slate-400">
                          <span>{item.progress}% downloaded</span>
                          <span>{item.fileSize}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isFailed
                                ? 'bg-red-500'
                                : isPaused
                                  ? 'bg-amber-500'
                                  : 'bg-pink-500'
                            }`}
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-800 shrink-0">
                  {isCompleted && (
                    <button
                      type="button"
                      onClick={() =>
                        showNotice(
                          `Simulated opening local .osz file for "${item.title}".`
                        )
                      }
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors border border-slate-700/60 cursor-pointer"
                    >
                      <FolderOpen className="w-4 h-4 text-pink-400" />
                      Open File
                    </button>
                  )}

                  {(isDownloading || isPaused) && (
                    <button
                      type="button"
                      onClick={() => handlePauseResume(item.id)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors border border-slate-700/60 cursor-pointer"
                      title={
                        isDownloading ? 'Pause download' : 'Resume download'
                      }
                    >
                      {isDownloading ? (
                        <Pause className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Play className="w-4 h-4 text-emerald-400" />
                      )}
                    </button>
                  )}

                  {isFailed && (
                    <button
                      type="button"
                      onClick={() => handleRetry(item.id)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 text-xs font-medium transition-colors border border-pink-500/20 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Retry
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors border border-red-500/20 cursor-pointer"
                    title={
                      isDownloading || isPaused
                        ? 'Cancel download'
                        : 'Remove from history'
                    }
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
