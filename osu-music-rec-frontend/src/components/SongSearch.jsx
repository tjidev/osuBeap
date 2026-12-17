import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Music,
  Search,
  X,
} from 'lucide-react';
import { apiService } from '../services/api';
import BeatmapCover from './BeatmapCover';

export default function SongSearch({
  onSelectSong,
  selectedSongId,
  inputRef,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    let isCancelled = false;
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiService.searchBeatmaps(query);
        if (!isCancelled) {
          setResults(data);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message);
          setResults([]);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleClear = () => {
    setQuery('');
    setError(null);
    setIsOpen(true);
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="relative flex items-center">
        <Search className="absolute left-4 w-5 h-5 text-slate-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search osu! beatmaps by song title, artist, or mapper... (type 'error' to test error state)"
          className="w-full bg-slate-900 text-slate-100 placeholder-slate-500 pl-12 pr-12 py-3.5 rounded-xl border border-slate-800 focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-500/20 transition-all text-sm"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Clear search"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-30 max-h-80 overflow-y-auto divide-y divide-slate-800/60">
          {isLoading && (
            <div className="flex items-center justify-center gap-3 py-6 text-slate-400 text-sm">
              <Loader2 className="w-5 h-5 animate-spin text-pink-500" />
              Searching osu! beatmap database...
            </div>
          )}

          {!isLoading && error && (
            <div className="flex items-center gap-3 p-4 bg-red-500/10 text-red-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <div>
                <p className="font-medium">Search Failed</p>
                <p className="text-xs text-red-400/80">{error}</p>
              </div>
            </div>
          )}

          {!isLoading && !error && results.length === 0 && (
            <div className="py-8 text-center text-slate-400 text-sm px-4">
              <Music className="w-8 h-8 mx-auto mb-2 text-slate-600" />
              No matching beatmaps found for &ldquo;
              <span className="text-slate-200">{query}</span>&rdquo;.
            </div>
          )}

          {!isLoading &&
            !error &&
            results.map((song) => {
              const isSelected = selectedSongId === song.id;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => {
                    onSelectSong(song);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left flex items-center justify-between p-3.5 hover:bg-slate-800/80 cursor-pointer transition-colors ${
                    isSelected ? 'bg-pink-500/10 border-l-4 border-pink-500' : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BeatmapCover
                      coverUrl={song.coverUrl}
                      title={song.title}
                      stars={song.stars}
                      sizeClass="w-11 h-11"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-white truncate">
                        {song.title}
                      </h4>
                      <p className="text-xs text-slate-400 truncate">
                        {song.artist}{' '}
                        <span className="text-slate-600">•</span> Mapper:{' '}
                        <span className="text-slate-300">{song.mapper}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className="text-xs text-slate-400 font-mono">
                      {song.bpm} BPM
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="w-5 h-5 text-pink-500" />
                    )}
                  </div>
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
}
