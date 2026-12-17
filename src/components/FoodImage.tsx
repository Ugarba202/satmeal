import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

export function FoodImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${aspectClass} w-full rounded-xl bg-gradient-to-br from-[#EEF3EC] to-[#E3EBDF] border border-[#DCE5DB] flex flex-col items-center justify-center p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-7 h-7 text-[#174D36] mb-2" aria-hidden="true" />
        <span className="text-xs font-semibold text-[#17231C]/75 max-w-[18ch]">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden rounded-xl bg-[#EAE5DA] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
}
