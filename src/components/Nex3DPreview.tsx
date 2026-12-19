import { ASSETS } from '../data/catalog';
import { CosmeticItem } from '../types';

interface Nex3DPreviewProps {
  item: CosmeticItem;
  interactive?: boolean;
  className?: string;
}

/**
 * Lightweight static cosmetic artwork.
 * Replaces the continuously animated Canvas preview to reduce CPU/GPU usage.
 */
export function Nex3DPreview({ item, className = '' }: Nex3DPreviewProps) {
  const artwork =
    item.type === 'cape' || item.type === 'wing'
      ? ASSETS.dragonLine
      : item.type === 'pet' || item.type === 'fx'
        ? item.id.includes('crimson') || item.id.includes('santa')
          ? ASSETS.dragonShadedAlt
          : ASSETS.dragonShaded
        : ASSETS.logo;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden select-none ${className}`}
      role="img"
      aria-label={`تصویر نمایشی ${item.fa}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, ${item.accent || '#8b5cf6'}35 0%, rgba(5, 3, 15, 0.08) 48%, transparent 76%)`,
        }}
      />
      <img
        src={artwork}
        alt={item.fa}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="relative z-10 h-full w-full object-contain p-5"
      />
    </div>
  );
}
