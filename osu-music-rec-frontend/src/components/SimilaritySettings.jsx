import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Filter,
  RotateCcw,
  Sliders,
  Sparkles,
} from 'lucide-react';

export default function SimilaritySettings({
  filters,
  onFilterChange,
  onReset,
}) {
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const handleNumberChange = (key, value) => {
    onFilterChange({ ...filters, [key]: Number(value) });
  };

  const handleSelectChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };

  return (
    <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-pink-500/10 text-pink-400 rounded-xl">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Similarity Settings
            </h3>
            <p className="text-xs text-slate-400">
              Tune similarity threshold and beatmap constraints
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors border border-slate-700/60 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-pink-400" />
          Reset
        </button>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label
              htmlFor="min-similarity-slider"
              className="text-xs font-semibold text-slate-300 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              Minimum Similarity Score
            </label>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20">
              {filters.minSimilarity}% Match
            </span>
          </div>
          <input
            id="min-similarity-slider"
            type="range"
            min="50"
            max="95"
            step="1"
            value={filters.minSimilarity}
            onChange={(e) =>
              handleNumberChange('minSimilarity', e.target.value)
            }
            className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-pink-500 border border-slate-800"
          />
          <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
            <span>50% (Broad)</span>
            <span>75% (Balanced)</span>
            <span>95% (Strict)</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAdvancedOpen((prev) => !prev)}
          className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl bg-slate-950/50 hover:bg-slate-950/80 border border-slate-800 text-xs font-medium text-slate-300 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-pink-400" />
            Advanced Filters (BPM, Genre, Difficulty, Availability)
          </span>
          {isAdvancedOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {isAdvancedOpen && (
          <div className="pt-3 pb-1 space-y-4 border-t border-slate-800/60 animate-fadeIn">
            <div>
              <div className="flex justify-between items-center mb-1.5 text-xs">
                <span className="text-slate-300 font-medium">BPM Range</span>
                <span className="font-mono text-pink-400">
                  {filters.bpmMin} - {filters.bpmMax} BPM
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  value={filters.bpmMin}
                  onChange={(e) => handleNumberChange('bpmMin', e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-pink-500 font-mono"
                  placeholder="Min BPM"
                />
                <input
                  type="number"
                  value={filters.bpmMax}
                  onChange={(e) => handleNumberChange('bpmMax', e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-pink-500 font-mono"
                  placeholder="Max BPM"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5 text-xs">
                <span className="text-slate-300 font-medium">
                  Difficulty (Star Rating)
                </span>
                <span className="font-mono text-pink-400">
                  ★ {filters.difficultyMin} - ★ {filters.difficultyMax}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="12"
                  value={filters.difficultyMin}
                  onChange={(e) =>
                    handleNumberChange('difficultyMin', e.target.value)
                  }
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-pink-500 font-mono"
                  placeholder="Min Stars"
                />
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="12"
                  value={filters.difficultyMax}
                  onChange={(e) =>
                    handleNumberChange('difficultyMax', e.target.value)
                  }
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-pink-500 font-mono"
                  placeholder="Max Stars"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Genre
                </label>
                <select
                  value={filters.genre}
                  onChange={(e) => handleSelectChange('genre', e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-pink-500"
                >
                  <option value="all">All Genres</option>
                  <option value="electronic">Electronic</option>
                  <option value="rock">Rock</option>
                  <option value="pop">Pop</option>
                  <option value="anime">Anime</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Beatmap Availability
                </label>
                <select
                  value={filters.availability}
                  onChange={(e) =>
                    handleSelectChange('availability', e.target.value)
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-pink-500"
                >
                  <option value="all">All Statuses</option>
                  <option value="ranked">Ranked Only</option>
                  <option value="loved">Loved Only</option>
                  <option value="pending">Pending / WIP</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
