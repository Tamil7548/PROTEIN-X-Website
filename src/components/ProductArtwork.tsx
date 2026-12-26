import { useState } from 'react';
import { Package } from 'lucide-react';
import type { Product } from '../data/products';

interface ProductArtworkProps {
  product: Product;
  className?: string;
}

export function ProductArtwork({ product, className = '' }: ProductArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (product.artworkKind === 'churro-bar') {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#EAEAE5] p-6 select-none ${className}`}
        aria-label={`${product.name} packaging illustration`}
      >
        {/* Subtle studio pedestal grid lines */}
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full max-w-[380px] transition-transform duration-300 group-hover:-translate-y-1"
          role="img"
          aria-label="Cinnamon Churro Crunch Protein Bar Foil Wrapper"
        >
          {/* Soft floor shadow */}
          <ellipse cx="204" cy="242" rx="134" ry="18" fill="rgba(13,13,15,0.12)" />

          {/* Lower stone slab */}
          <path d="M58 214 L334 214 L348 232 L46 232 Z" fill="#DEDED8" />
          <rect x="46" y="232" width="302" height="14" rx="2" fill="#D2D2CB" />

          {/* Back bar wrapper tilted */}
          <g transform="translate(200, 152) rotate(-14)">
            <rect x="-112" y="-34" width="224" height="68" rx="6" fill="#2A1D16" />
            <rect x="-112" y="-34" width="16" height="68" rx="2" fill="#D98A4E" />
            <rect x="96" y="-34" width="16" height="68" rx="2" fill="#D98A4E" />
            <text
              x="0"
              y="-4"
              textAnchor="middle"
              fill="#F4F4F1"
              fontFamily="Bricolage Grotesque, sans-serif"
              fontWeight="700"
              fontSize="20"
              letterSpacing="-0.5"
            >
              CHURRO
            </text>
            <text
              x="0"
              y="16"
              textAnchor="middle"
              fill="#D98A4E"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="500"
              fontSize="9"
              letterSpacing="1.2"
            >
              20G PROTEIN · 2G SUGAR
            </text>
          </g>

          {/* Front wrapper horizontal with serrated crimp edges */}
          <g transform="translate(198, 186) rotate(4)">
            <rect x="-118" y="-34" width="236" height="68" rx="5" fill="#18120F" />
            {/* Crimp strips */}
            <rect x="-118" y="-34" width="18" height="68" fill="#D98A4E" />
            <rect x="100" y="-34" width="18" height="68" fill="#D98A4E" />
            <line x1="-109" y1="-34" x2="-109" y2="34" stroke="#18120F" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />
            <line x1="109" y1="-34" x2="109" y2="34" stroke="#18120F" strokeWidth="1" strokeDasharray="3 3" opacity="0.35" />
            {/* Gloss reflection */}
            <path d="M-92 -34 L-40 -34 L-72 34 L-100 34 Z" fill="rgba(255,255,255,0.06)" />
            <text
              x="-84"
              y="-10"
              fill="#D98A4E"
              fontFamily="IBM Plex Mono, monospace"
              fontWeight="500"
              fontSize="8.5"
              letterSpacing="0.8"
            >
              PROTEINX BAR
            </text>
            <text
              x="-84"
              y="12"
              fill="#F4F4F1"
              fontFamily="Bricolage Grotesque, sans-serif"
              fontWeight="700"
              fontSize="21"
              letterSpacing="-0.5"
            >
              Cinnamon Crunch
            </text>
            <text
              x="-84"
              y="26"
              fill="rgba(244,244,241,0.68)"
              fontFamily="DM Sans, sans-serif"
              fontWeight="400"
              fontSize="8.5"
            >
              Ceylon cinnamon · Cashew butter · 60g
            </text>
          </g>

          {/* Small toasted cinnamon crumb specks */}
          <circle cx="88" cy="222" r="2.2" fill="#B56E38" opacity="0.7" />
          <circle cx="312" cy="218" r="1.8" fill="#8C5124" opacity="0.65" />
          <circle cx="298" cy="224" r="2.4" fill="#D98A4E" opacity="0.55" />
        </svg>
      </div>
    );
  }

  if (product.artworkKind === 'starter-kit') {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#EAEAE5] p-6 select-none ${className}`}
        aria-label={`${product.name} collector crate illustration`}
      >
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full max-w-[380px] transition-transform duration-300 group-hover:-translate-y-1"
          role="img"
          aria-label="ProteinX Starter Drop Kit Crate with tub, shaker, cans, and bars"
        >
          {/* Soft shadow */}
          <ellipse cx="202" cy="250" rx="140" ry="16" fill="rgba(13,13,15,0.14)" />

          {/* Matte Obsidian Collector Box Back */}
          <rect x="78" y="138" width="244" height="106" rx="8" fill="#0D0D0F" />
          <rect x="78" y="138" width="244" height="16" fill="#1E1E22" />

          {/* Mini Protein Tub sticking out left */}
          <g transform="translate(106, 62)">
            <rect x="6" y="0" width="76" height="14" rx="4" fill="#1B1B1F" />
            <rect x="0" y="12" width="88" height="92" rx="10" fill="#141417" />
            <rect x="0" y="34" width="88" height="10" fill="#C8FF2E" />
            <rect x="0" y="72" width="88" height="4" fill="#C8FF2E" />
            <text
              x="44"
              y="62"
              textAnchor="middle"
              fill="#F4F4F1"
              fontFamily="Bricolage Grotesque, sans-serif"
              fontWeight="700"
              fontSize="13"
            >
              ProteinX
            </text>
          </g>

          {/* Ribbed Shaker sticking out center */}
          <g transform="translate(204, 44)">
            <rect x="6" y="0" width="44" height="16" rx="4" fill="#0D0D0F" />
            <rect x="2" y="14" width="52" height="102" rx="8" fill="#DFE8D2" stroke="#0D0D0F" strokeWidth="1.5" />
            <line x1="15" y1="22" x2="15" y2="108" stroke="rgba(13,13,15,0.1)" strokeWidth="2" />
            <line x1="28" y1="22" x2="28" y2="108" stroke="rgba(13,13,15,0.1)" strokeWidth="2" />
            <line x1="41" y1="22" x2="41" y2="108" stroke="rgba(13,13,15,0.1)" strokeWidth="2" />
          </g>

          {/* Tall Berry Can sticking out right */}
          <g transform="translate(268, 70)">
            <rect x="0" y="0" width="38" height="84" rx="5" fill="#C9CBD0" />
            <rect x="0" y="26" width="38" height="28" fill="#E5A3AD" />
            <rect x="0" y="36" width="38" height="6" fill="#0D0D0F" />
            <rect x="3" y="-3" width="32" height="5" rx="2" fill="#9DA0A8" />
          </g>

          {/* Box front facade with acid-lime tape band */}
          <rect x="78" y="152" width="244" height="92" rx="8" fill="#0D0D0F" />
          <rect x="78" y="152" width="244" height="22" fill="#C8FF2E" />
          <text
            x="96"
            y="167"
            fill="#0D0D0F"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="500"
            fontSize="9.5"
            letterSpacing="0.8"
          >
            STARTER DROP KIT · SAVE 22%
          </text>
          <text
            x="96"
            y="206"
            fill="#F4F4F1"
            fontFamily="Bricolage Grotesque, sans-serif"
            fontWeight="700"
            fontSize="26"
            letterSpacing="-0.8"
          >
            ProteinX Box
          </text>
          <text
            x="96"
            y="227"
            fill="#A1A1AA"
            fontFamily="DM Sans, sans-serif"
            fontWeight="400"
            fontSize="10.5"
          >
            Tub + 4 Crunch Bars + 2 Cans + Ribbed Shaker
          </text>
        </svg>
      </div>
    );
  }

  if (!product.image || failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-[#EAEAE5] p-6 text-center ${className}`}
      >
        <Package className="h-8 w-8 text-[#55555C]" aria-hidden="true" />
        <span className="mt-2 font-display text-lg font-bold text-[#0D0D0F]">{product.name}</span>
        <span className="mt-1 font-mono text-xs text-[#55555C]">{product.series}</span>
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#EAEAE5] ${className}`}>
      <img
        src={product.image}
        alt={`${product.name} — ${product.series}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.03] ${
          product.imageClassName ?? 'object-cover object-center'
        }`}
      />
    </div>
  );
}
