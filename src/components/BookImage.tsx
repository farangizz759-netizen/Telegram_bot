import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface BookImageProps {
  src?: string;
  title: string;
  author: string;
  accentHex?: string;
  className?: string;
}

export function BookImage({
  src,
  title,
  author,
  accentHex = '#10B981',
  className = '',
}: BookImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden p-3.5 text-white select-none ${className}`}
        style={{
          background: `radial-gradient(circle at 80% 18%, ${accentHex}44 0%, transparent 55%), linear-gradient(155deg, #162036 0%, #0B101B 100%)`,
        }}
      >
        <div className="flex items-center justify-between opacity-75">
          <span className="h-5 w-5 rounded-md bg-white/10 flex items-center justify-center">
            <BookOpen className="h-3 w-3 text-emerald-300" />
          </span>
          <span className="text-[10px] font-mono tracking-wider uppercase text-white/60">
            medical_esp
          </span>
        </div>
        <div className="space-y-1">
          <div className="h-px w-8 bg-amber-400/60" />
          <p className="font-display text-sm font-bold leading-snug line-clamp-3 text-slate-50">
            {title}
          </p>
          <p className="text-[11px] text-slate-300/80 truncate">{author}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
      <img
        src={src}
        alt={`${title} by ${author}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
        aria-hidden="true"
      />
    </div>
  );
}
