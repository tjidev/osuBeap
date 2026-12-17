import {
  Activity,
  Clock,
  Disc,
  Globe,
  RefreshCw,
  Tag,
  Trash2,
} from 'lucide-react';
import BeatmapCover from './BeatmapCover';

export default function SelectedSongCard({
  selectedSong,
  onChangeSong,
  onRemoveSong,
}) {
  if (!selectedSong) {
    return (
      <div className="w-full bg-slate-900/60 border border-dashed border-slate-800 rounded-2xl p-8 text-center">
        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-slate-800/80 flex items-center justify-center text-slate-500">
          <Disc className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-200">
          No Reference Song Selected
        </h3>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
          Search and select an osu! beatmap above to inspect its metadata and
          generate similar music recommendations.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <BeatmapCover
            coverUrl={selectedSong.coverUrl}
            title={selectedSong.title}
            stars={selectedSong.stars}
            sizeClass="w-20 h-20"
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20">
                Reference Beatmap
              </span>
              {selectedSong.difficultyName && (
                <span className="text-xs text-slate-400 font-medium">
                  [{selectedSong.difficultyName}]
                </span>
              )}
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight truncate">
              {selectedSong.title}
            </h3>
            <p className="text-sm text-slate-400 font-medium truncate">
              {selectedSong.artist}{' '}
              <span className="text-slate-600 mx-1">•</span> Mapper:{' '}
              <span className="text-slate-300">
                {selectedSong.mapper || 'Unknown'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex sm:flex-col gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={onChangeSong}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors border border-slate-700/60 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-pink-400" />
            Change Song
          </button>
          <button
            type="button"
            onClick={onRemoveSong}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium transition-colors border border-red-500/20 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove Song
          </button>
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="flex items-center gap-2.5 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
          <Activity className="w-4 h-4 text-pink-400 shrink-0" />
          <div>
            <p className="text-slate-500 text-[10px]">BPM</p>
            <p className="text-slate-200 font-mono font-semibold">
              {selectedSong.bpm} BPM
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
          <Clock className="w-4 h-4 text-pink-400 shrink-0" />
          <div>
            <p className="text-slate-500 text-[10px]">Duration</p>
            <p className="text-slate-200 font-mono font-semibold">
              {selectedSong.duration}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
          <Globe className="w-4 h-4 text-pink-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-slate-500 text-[10px]">Genre / Lang</p>
            <p className="text-slate-200 font-medium truncate">
              {selectedSong.genre} / {selectedSong.language}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60">
          <Tag className="w-4 h-4 text-pink-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-slate-500 text-[10px]">Tags</p>
            <p className="text-slate-200 font-medium truncate">
              {selectedSong.tags?.join(', ') || 'None'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
