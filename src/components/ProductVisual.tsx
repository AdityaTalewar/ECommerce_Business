import { useState } from 'react';

interface ProductVisualProps {
  src?: string;
  svgVariant?: 'keyboard' | 'kettle' | 'lamp';
  alt: string;
  className?: string;
  title?: string;
}

function ArchitecturalProductSvg({
  variant,
}: {
  variant: 'keyboard' | 'kettle' | 'lamp';
}) {
  if (variant === 'keyboard') {
    return (
      <svg
        viewBox="0 0 320 240"
        fill="none"
        className="product-svg"
        aria-hidden="true"
      >
        <rect
          x="36"
          y="74"
          width="248"
          height="92"
          rx="10"
          stroke="currentColor"
          strokeWidth="2"
          fill="var(--surface)"
        />
        <rect
          x="48"
          y="86"
          width="224"
          height="68"
          rx="6"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="1.5"
        />
        {[0, 1, 2, 3].map((row) =>
          Array.from({ length: row === 3 ? 8 : 11 }).map((_, col) => {
            const isSpace = row === 3 && col === 3;
            const x = 56 + col * 19 + (row === 3 && col > 3 ? 34 : 0);
            const y = 94 + row * 15;
            const w = isSpace ? 48 : 14;
            return (
              <rect
                key={`${row}-${col}`}
                x={x}
                y={y}
                width={w}
                height="10"
                rx="2"
                fill="currentColor"
                fillOpacity={row === 0 && col === 0 ? 0.85 : 0.22}
              />
            );
          })
        )}
        <circle cx="256" cy="99" r="6" stroke="var(--accent)" strokeWidth="2" />
      </svg>
    );
  }

  if (variant === 'kettle') {
    return (
      <svg
        viewBox="0 0 320 240"
        fill="none"
        className="product-svg"
        aria-hidden="true"
      >
        <rect
          x="84"
          y="174"
          width="152"
          height="14"
          rx="4"
          stroke="currentColor"
          strokeWidth="2"
          fill="var(--surface)"
        />
        <path
          d="M114 174L124 88H196L206 174H114Z"
          stroke="currentColor"
          strokeWidth="2"
          fill="var(--surface)"
        />
        <path
          d="M126 88C126 78 194 78 194 88"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="160" cy="75" r="7" stroke="var(--accent)" strokeWidth="2" />
        <path
          d="M116 146C92 142 84 114 72 94"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M200 100H224C230 100 234 106 232 114L224 148C222 154 216 156 204 156"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="160" cy="181" r="2.5" fill="var(--accent)" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      className="product-svg"
      aria-hidden="true"
    >
      <ellipse
        cx="116"
        cy="184"
        rx="44"
        ry="9"
        stroke="currentColor"
        strokeWidth="2"
        fill="var(--surface)"
      />
      <path
        d="M116 180L100 112L178 66"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M170 60L234 86"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M174 72L148 130H244L228 92"
        stroke="var(--accent)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <circle cx="100" cy="112" r="5" fill="var(--accent)" />
    </svg>
  );
}

export function ProductVisual({
  src,
  svgVariant,
  alt,
  className = 'product-card-img',
  title,
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="svg-fallback-box"
        role="img"
        aria-label={alt}
      >
        <ArchitecturalProductSvg variant={svgVariant ?? 'keyboard'} />
        {failed && title && (
          <span className="svg-fallback-caption">{title}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}
