import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface BookCoverProps {
  src?: string;
  title: string;
  author: string;
  className?: string;
}

export function BookCover({ src, title, author, className = '' }: BookCoverProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col justify-between bg-gradient-to-br from-[#1B2532] via-[#151C26] to-[#0D1117] border border-white/[0.08] p-4 ${className}`}
      >
        <div className="flex items-center justify-between text-[#E7A65B]">
          <BookOpen className="w-4 h-4" />
          <span className="text-[11px] font-mono text-[#A6AFB9]">EDITION</span>
        </div>
        <div>
          <p className="font-serif text-base font-semibold text-[#F5F0E8] leading-snug line-clamp-3">
            {title}
          </p>
          <p className="mt-1.5 text-xs text-[#A6AFB9] truncate">{author}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Cover art for ${title} by ${author}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover bg-[#151C26] ${className}`}
    />
  );
}
