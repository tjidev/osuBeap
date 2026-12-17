import { useState } from 'react';
import { Music, Star } from 'lucide-react';

export default function BeatmapCover({
  coverUrl,
  title,
  stars,
  sizeClass = 'w-14 h-14',
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <div
      className={`${sizeClass} rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-slate-700 relative`}
    >
      {coverUrl && !hasError ? (
        <img
          src={coverUrl}
          alt={title}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-slate-500">
          <Music className="w-5 h-5" />
        </div>
      )}

      {stars !== undefined && stars !== null && (
        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-slate-950/85 backdrop-blur rounded text-[10px] font-bold text-pink-400 flex items-center gap-0.5">
          <Star className="w-2.5 h-2.5 fill-pink-400 text-pink-400" />
          {stars}
        </div>
      )}
    </div>
  );
}
