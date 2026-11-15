import React from 'react';

export interface VoiceSpreadLogoProps {
  variant?: 'light' | 'dark';
  iconOnly?: boolean;
  height?: number;
  className?: string;
  useSvg?: boolean;
}

export function VoiceSpreadLogo({
  variant = 'light',
  iconOnly = false,
  height = 32,
  className = '',
  useSvg = false,
}: VoiceSpreadLogoProps) {
  const isDark = variant === 'dark';
  const primaryTextColor = isDark ? '#FFFFFF' : '#090D16';
  const imgSrc = isDark ? '/VoiceSpreadlogo-white.png' : '/VoiceSpreadlogo.png';

  // Exact Vector SVG matching VoiceSpreadlogo.png geometry (100x100 normalized viewBox)
  const renderVectorMark = () => (
    <svg
      width={height}
      height={height}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="VoiceSpread"
    >
      {/* 4 Geometric V Monogram Bars */}
      <path
        d="M62.45 59.13L60.84 58.75L59.41 58.75L58.46 58.94L56.65 59.79L55.04 61.31L54.37 62.36L49.90 70.82L49.24 71.86L48.10 74.14L47.43 75.19L42.59 84.32L41.25 86.60L40.49 88.21L40.21 89.16L40.11 91.44L40.49 92.87L41.06 94.01L41.83 95.06L43.16 96.20L44.30 96.77L45.34 97.05L47.43 97.15L48.29 96.96L49.71 96.39L50.57 95.82L51.52 94.87L52.28 93.73L55.99 86.69L60.65 78.23L61.98 75.57L65.21 69.77L66.16 67.87L66.54 66.54L66.63 64.83L66.35 63.31L65.78 61.98L65.02 60.93L63.97 59.98Z"
        fill={primaryTextColor}
      />
      <path
        d="M26.43 23.19L25.67 23.76L24.90 24.71L24.24 26.14L23.95 27.38L23.95 29.18L24.33 30.51L25.10 32.03L35.46 49.71L42.59 36.50L36.41 25.76L35.17 24.43L33.17 23.48L31.65 23.10L30.80 23.00L29.37 23.10L28.52 23.29L27.38 23.76L26.90 23.67Z"
        fill={primaryTextColor}
      />
      <path
        d="M6.94 23.57L5.80 24.24L4.56 25.48L3.71 26.81L3.33 28.23L3.33 29.56L3.71 30.99L4.18 31.94L5.13 33.17L15.02 49.90L15.59 51.05L25.57 67.87L32.70 54.66L28.99 48.48L17.68 28.99L15.78 25.95L14.83 24.90L14.73 24.62L13.31 23.29L13.12 23.29L13.02 23.57L12.64 23.67L12.07 23.38L11.03 23.10L9.32 23.00L8.56 23.10Z"
        fill={primaryTextColor}
      />
      <path
        d="M67.40 15.40L65.49 14.83L64.73 14.73L62.93 14.83L61.60 15.21L60.27 15.97L58.84 17.49L57.70 19.49L56.65 21.01L54.94 24.14L53.80 25.86L53.42 26.71L51.24 30.51L50.57 31.94L49.90 32.98L42.87 46.20L38.50 54.09L34.41 61.88L29.94 69.96L28.61 72.62L28.61 72.91L29.18 73.95L30.23 75.57L36.12 85.74L36.31 85.65L38.88 80.99L40.78 77.28L42.59 74.14L47.81 64.26L49.14 61.98L53.14 54.37L59.79 42.21L61.03 39.73L67.40 28.23L67.87 27.19L70.25 23.19L70.63 22.15L70.82 20.72L70.72 19.58L70.44 18.63L69.49 17.02L68.73 16.25Z"
        fill={primaryTextColor}
      />
      {/* 5th Electric Cobalt Broadcast Beam */}
      <path
        d="M93.16 3.61L92.30 3.23L91.25 2.95L88.97 2.95L87.36 3.52L86.31 4.18L85.36 5.04L84.60 6.18L83.65 8.17L83.17 8.84L80.51 14.26L78.90 16.73L77.38 19.68L76.71 20.72L76.43 21.48L75.76 22.53L74.71 24.71L73.48 26.71L72.43 28.99L70.53 32.32L69.96 33.56L69.20 34.79L64.16 44.30L63.50 45.34L62.55 47.43L62.26 48.76L62.26 50.38L62.74 52.19L63.59 53.71L64.73 54.85L65.40 55.32L66.54 55.89L68.25 56.27L69.96 56.18L71.01 55.89L72.15 55.32L73.76 53.80L74.62 52.47L85.27 32.60L88.50 26.81L92.78 18.63L93.44 17.59L93.54 17.21L95.72 13.31L96.48 11.41L96.67 9.51L96.48 8.08L96.10 6.84L95.44 5.61L94.39 4.47Z"
        fill="#266BED"
      />
    </svg>
  );

  // Direct PNG Mark (100% exact pixel match with VoiceSpreadlogo.png)
  const renderImageMark = () => (
    <img
      src={imgSrc}
      alt="VoiceSpread"
      width={height}
      height={height}
      className={`inline-block select-none object-contain ${className}`}
      style={{ width: height, height, minWidth: height, minHeight: height }}
    />
  );

  const markElement = useSvg ? renderVectorMark() : renderImageMark();

  if (iconOnly) {
    return markElement;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {markElement}
      <span
        style={{ color: primaryTextColor }}
        className="font-extrabold text-lg tracking-tight font-sans select-none"
      >
        VoiceSpread
      </span>
    </div>
  );
}

export default VoiceSpreadLogo;
