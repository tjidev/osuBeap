import { useState } from 'react';
import {
  Activity,
  BarChart2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  Music,
  Sparkles,
  Star,
} from 'lucide-react';
import BeatmapCover from './BeatmapCover';

export default function SimilarSongResults({
  recommendations,
  isLoading,
  hasSearched,
  onDownloadSong,
}) {
  const [expandedCardId, setExpandedCardId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedCardId((prev) => (prev === id ? null : id));
  };

  const sortedRecommendations = [...recommendations].sort(
    (a, b) => b.similarity - a.similarity
  );

  if (isLoading) {
    return (
      <div className="w-full py-14 text-center space-y-3 bg-slate-900/40 border border-slate-800 rounded-2xl">
        <Sparkles className="w-8 h-8 mx-auto text-pink-500 animate-spin" />
        <p className="text-sm font-medium text-slate-300">
          Searching and analyzing rhythm features...
        </p>
        <p className="text-xs text-slate-500">
          Comparing audio vectors and beatmap attributes.
        </p>
      </div>
    );
  }

  if (hasSearched && sortedRecommendations.length === 0) {
    return (
      <div className="w-full py-12 text-center bg-slate-950/40 border border-dashed border-slate-800 rounded-2xl px-4">
        <Music className="w-8 h-8 mx-auto text-slate-600 mb-2" />
        <h4 className="text-sm font-medium text-slate-300">
          No Similar Songs Found
        </h4>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Try lowering the minimum similarity score or widening your BPM,
          genre, or difficulty filters.
        </p>
      </div>
    );
  }

  if (sortedRecommendations.length === 0) {
    return null;
  }

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Recommended Beatmaps ({sortedRecommendations.length})
        </h3>
        <span className="text-[11px] text-slate-500 font-mono">
          Sorted by similarity (High → Low)
        </span>
      </div>

      {sortedRecommendations.map((song) => {
        const isExpanded = expandedCardId === song.id;
        const breakdown = song.breakdown || {};
        const similarityColor =
          song.similarity >= 90
            ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
            : song.similarity >= 80
              ? 'text-pink-400 bg-pink-500/10 border-pink-500/20'
              : 'text-amber-400 bg-amber-500/10 border-amber-500/20';

        const statusBadge =
          song.status === 'ranked'
            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            : song.status === 'loved'
              ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
              : 'bg-amber-500/10 text-amber-400 border-amber-500/20';

        const breakdownItems = [
          { label: 'BPM Similarity', value: breakdown.bpm ?? 90 },
          { label: 'Tags Similarity', value: breakdown.tags ?? 80 },
          { label: 'Genre Similarity', value: breakdown.genre ?? 85 },
          { label: 'Duration Similarity', value: breakdown.duration ?? 88 },
          { label: 'Language Similarity', value: breakdown.language ?? 90 },
          { label: 'Difficulty Similarity', value: breakdown.difficulty ?? 85 },
        ];

        return (
          <div
            key={song.id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl transition-all hover:border-slate-700"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <BeatmapCover
                  coverUrl={song.coverUrl}
                  title={song.title}
                  stars={song.stars}
                  sizeClass="w-16 h-16"
                />

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${similarityColor}`}
                    >
                      {song.similarity}% Match
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded uppercase border ${statusBadge}`}
                    >
                      {song.status}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white tracking-tight truncate">
                    {song.title}
                  </h4>
                  <p className="text-xs text-slate-400 font-medium truncate">
                    {song.artist}{' '}
                    <span className="text-slate-600">•</span> Mapper:{' '}
                    <span className="text-slate-300">{song.mapper}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={`https://osu.ppy.sh/beatmapsets/${song.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700/60"
                  title="Open osu! beatmap page"
                  aria-label={`Open ${song.title} on osu!`}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => onDownloadSong(song)}
                  className="p-2 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 transition-colors border border-pink-500/20 cursor-pointer"
                  title="Download .osz beatmap archive"
                  aria-label={`Download ${song.title}`}
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="bg-slate-950/50 p-2 rounded-xl border border-slate-800/60 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-500">BPM</p>
                  <p className="font-mono text-slate-200 font-semibold">
                    {song.bpm}
                  </p>
                </div>
              </div>

              <div className="bg-slate-950/50 p-2 rounded-xl border border-slate-800/60 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-500">Duration</p>
                  <p className="font-mono text-slate-200 font-semibold">
                    {song.duration}
                  </p>
                </div>
              </div>

              <div className="bg-slate-950/50 p-2 rounded-xl border border-slate-800/60 flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-500">Difficulty</p>
                  <p className="font-mono text-slate-200 font-semibold">
                    ★ {song.stars}
                  </p>
                </div>
              </div>

              <div className="bg-slate-950/50 p-2 rounded-xl border border-slate-800/60 flex items-center gap-2">
                <Music className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-500">Genre</p>
                  <p className="text-slate-200 font-semibold truncate">
                    {song.genre}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={() => toggleExpand(song.id)}
                className="w-full flex items-center justify-between py-2 px-3 rounded-xl bg-slate-950/50 hover:bg-slate-950/80 border border-slate-800 text-xs font-medium text-slate-300 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <BarChart2 className="w-3.5 h-3.5 text-pink-400" />
                  Why is this similar?
                </span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400" />
                )}
              </button>

              {isExpanded && (
                <div className="mt-2.5 p-3.5 bg-slate-950/60 rounded-xl border border-slate-800/80 space-y-3 animate-fadeIn text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {breakdownItems.map((metric) => (
                      <div
                        key={metric.label}
                        className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 flex justify-between items-center"
                      >
                        <span className="text-slate-400">{metric.label}</span>
                        <span className="font-mono font-semibold text-pink-400">
                          {metric.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
