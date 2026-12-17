import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { apiService } from '../services/api';

export default function FindSimilarButton({
  selectedSong,
  filters,
  isLoading,
  error,
  onLoadingChange,
  onError,
  onRecommendationsLoaded,
}) {
  const handleFindSimilar = async () => {
    if (!selectedSong || isLoading) return;

    onLoadingChange(true);
    onError(null);

    try {
      const recommendations = await apiService.getRecommendations(
        selectedSong,
        filters
      );
      onRecommendationsLoaded(recommendations);
    } catch (err) {
      onError(err.message);
      onRecommendationsLoaded([]);
    } finally {
      onLoadingChange(false);
    }
  };

  const isDisabled = !selectedSong || isLoading;

  return (
    <div className="w-full flex flex-col items-center">
      <button
        type="button"
        onClick={handleFindSimilar}
        disabled={isDisabled}
        className={`w-full py-4 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 transition-all shadow-lg ${
          isDisabled
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50 shadow-none'
            : 'bg-gradient-to-r from-pink-600 to-pink-500 hover:from-pink-500 hover:to-pink-400 text-white shadow-pink-500/25 active:scale-[0.99] border border-pink-400/30 cursor-pointer'
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin text-white" />
            <span>Computing Similarity & Analyzing Beatmaps...</span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 text-pink-100" />
            <span>Find Similar Songs</span>
          </>
        )}
      </button>

      {!selectedSong && (
        <p className="text-xs text-slate-500 mt-2">
          Select a reference song above to enable recommendations.
        </p>
      )}

      {error && (
        <div className="w-full mt-3 flex items-center gap-3 p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
