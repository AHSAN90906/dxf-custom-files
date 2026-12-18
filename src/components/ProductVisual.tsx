import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface ProductVisualProps {
  imageUrl: string;
  title: string;
  category: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  title,
  category,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  if (imageUrl === 'svg:jaali-blueprint') {
    return (
      <div
        className={`relative w-full h-full bg-[#101013] flex items-center justify-center overflow-hidden ${className}`}
        aria-label={title}
      >
        <svg
          viewBox="0 0 400 300"
          className="w-full h-full object-cover"
          role="img"
          aria-label={`${title} CAD vector preview`}
        >
          <defs>
            <pattern id="cad-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="rgba(200,162,90,0.09)"
                strokeWidth="0.75"
              />
            </pattern>
            <linearGradient id="brass-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E5C687" />
              <stop offset="50%" stopColor="#C8A25A" />
              <stop offset="100%" stopColor="#8F6E32" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="#101013" />
          <rect width="400" height="300" fill="url(#cad-grid)" />
          <rect
            x="36"
            y="24"
            width="328"
            height="252"
            fill="none"
            stroke="url(#brass-stroke)"
            strokeWidth="1.5"
          />
          <rect
            x="48"
            y="36"
            width="304"
            height="228"
            fill="none"
            stroke="rgba(200,162,90,0.45)"
            strokeWidth="0.9"
          />
          <g stroke="url(#brass-stroke)" strokeWidth="1.2" fill="none">
            <polygon points="200,48 250,100 200,152 150,100" />
            <polygon points="200,148 250,200 200,252 150,200" />
            <polygon points="100,98 150,150 100,202 50,150" />
            <polygon points="300,98 350,150 300,202 250,150" />
            <circle cx="200" cy="150" r="56" />
            <circle cx="200" cy="150" r="34" strokeDasharray="4 4" />
            <path d="M120 56 L280 244 M280 56 L120 244" strokeOpacity="0.4" />
            <path d="M64 150 L336 150 M200 36 L200 264" strokeOpacity="0.35" />
          </g>
          <text
            x="54"
            y="252"
            fill="#C8A25A"
            fontSize="9"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="1.5"
          >
            DXF VECTOR · CLOSED POLYLINE · 1:1
          </text>
        </svg>
      </div>
    );
  }

  if (!imageUrl || hasError) {
    return (
      <div
        className={`relative w-full h-full bg-gradient-to-br from-[#16161B] via-[#111114] to-[#0B0B0D] flex flex-col items-center justify-center p-6 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-full border border-[#C8A25A]/30 flex items-center justify-center mb-3 text-[#C8A25A]">
          <Layers className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="font-display text-lg text-[#F4F1EA] leading-snug">{title}</p>
        <p className="mt-1 text-xs text-[#9E998E]">{category}</p>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={`${title} — ${category} by DXF Custom Files`}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};
