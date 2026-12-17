import { useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import FindSimilarButton from '../components/FindSimilarButton';
import SelectedSongCard from '../components/SelectedSongCard';
import SimilarSongResults from '../components/SimilarSongResults';
import SimilaritySettings from '../components/SimilaritySettings';
import SongSearch from '../components/SongSearch';

function createDefaultFilters(defaultMinSimilarity = 75) {
  return {
    minSimilarity: defaultMinSimilarity,
    bpmMin: 110,
    bpmMax: 220,
    genre: 'all',
    difficultyMin: 3.0,
    difficultyMax: 8.0,
    availability: 'all',
  };
}

export default function HomeView({ defaultMinSimilarity, onQueueDownload }) {
  const [selectedSong, setSelectedSong] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState(null);
  const [filters, setFilters] = useState(() =>
    createDefaultFilters(defaultMinSimilarity)
  );
  const searchInputRef = useRef(null);

  const handleSelectSong = (song) => {
    setSelectedSong(song);
    setRecommendations([]);
    setError(null);
    setHasSearched(false);
  };

  const handleChangeSong = () => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
      searchInputRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  };

  const handleRemoveSong = () => {
    setSelectedSong(null);
    setRecommendations([]);
    setError(null);
    setHasSearched(false);
  };

  const handleRecommendationsLoaded = (recs) => {
    setRecommendations(recs);
    setHasSearched(true);
  };

  const handleDownloadSong = async (song) => {
    await onQueueDownload(song);
    setDownloadNotice(`Added "${song.title}" to Downloads.`);
    setTimeout(() => setDownloadNotice(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {downloadNotice && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{downloadNotice}</span>
        </div>
      )}

      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          1. Search Reference Beatmap
        </h3>
        <SongSearch
          onSelectSong={handleSelectSong}
          selectedSongId={selectedSong?.id}
          inputRef={searchInputRef}
        />
      </section>

      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          2. Reference Song
        </h3>
        <SelectedSongCard
          selectedSong={selectedSong}
          onChangeSong={handleChangeSong}
          onRemoveSong={handleRemoveSong}
        />
      </section>

      <section className="space-y-3">
        <SimilaritySettings
          filters={filters}
          onFilterChange={setFilters}
          onReset={() => setFilters(createDefaultFilters(defaultMinSimilarity))}
        />
      </section>

      <section className="pt-1">
        <FindSimilarButton
          selectedSong={selectedSong}
          filters={filters}
          isLoading={isLoading}
          error={error}
          onLoadingChange={setIsLoading}
          onError={setError}
          onRecommendationsLoaded={handleRecommendationsLoaded}
        />
      </section>

      {(hasSearched || isLoading) && (
        <section className="pt-4 border-t border-slate-800 animate-fadeIn">
          <SimilarSongResults
            recommendations={recommendations}
            isLoading={isLoading}
            hasSearched={hasSearched}
            onDownloadSong={handleDownloadSong}
          />
        </section>
      )}
    </div>
  );
}
