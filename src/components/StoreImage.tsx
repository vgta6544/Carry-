import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';

interface StoreImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function StoreImage({ src, alt, className = '', eager = false }: StoreImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F5F7FA] to-[#E5E9F0] text-[#173B63] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ShoppingBag className="w-8 h-8 opacity-40" strokeWidth={1.5} />
        <span className="mt-2 text-xs font-medium tracking-wide opacity-60 px-3 text-center truncate max-w-full">
          {alt || 'ARZO'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding={eager ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
