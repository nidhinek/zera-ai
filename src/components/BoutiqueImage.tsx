import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface BoutiqueImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function BoutiqueImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: BoutiqueImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-brand/10 via-canvas-muted to-accent/15 text-brand/70 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-5 h-5 stroke-[1.5]" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-1 px-2 text-[10px] font-medium text-center text-ink-muted truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
