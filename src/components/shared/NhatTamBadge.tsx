import { HskCurriculum } from '../../types/lesson';
import { CURRICULUM_META } from '../../utils/curriculum';

interface NhatTamBadgeProps {
  size?: 'xs' | 'sm' | 'md';
  curriculum?: HskCurriculum;
  className?: string;
}

export function NhatTamBadge({
  size = 'md',
  curriculum = 'hsk3',
  className = '',
}: NhatTamBadgeProps) {
  const dim = size === 'xs' ? 42 : size === 'sm' ? 54 : 68;
  const badgeText = CURRICULUM_META[curriculum].badgeText;
  return (
    <div
      className={`inline-flex items-center justify-center select-none pointer-events-none ${className}`}
      aria-label={`Logo 汉语 của Nguyên — ${badgeText}`}
    >
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-xs"
      >
        <defs>
          <path
            id="nt-top-arc"
            d="M 20,60 A 40,40 0 1,1 100,60"
          />
          <path
            id="nt-bottom-arc"
            d="M 102,62 A 42,42 0 1,1 18,62"
          />
        </defs>

        {/* Outer green ring */}
        <circle cx="60" cy="60" r="57" fill="#FFFFFF" stroke="#2E7D32" strokeWidth="4" />
        {/* Inner golden accent ring */}
        <circle cx="60" cy="60" r="50" fill="#F4FBF1" stroke="#FFC107" strokeWidth="2.5" />
        {/* Inner green seal circle */}
        <circle cx="60" cy="60" r="30" fill="#559E2D" stroke="#2E7D32" strokeWidth="1.5" />

        {/* Top curved brand text */}
        <text
          fill="#2E7D32"
          fontSize="10.2"
          fontWeight="800"
          letterSpacing="0.8"
          className="font-vn"
        >
          <textPath href="#nt-top-arc" startOffset="50%" textAnchor="middle">
            汉语 của Nguyên
          </textPath>
        </text>

        {/* Bottom curved curriculum text */}
        <text
          fill="#2E7D32"
          fontSize="8.5"
          fontWeight="800"
          letterSpacing="1"
          className="font-vn"
        >
          <textPath href="#nt-bottom-arc" startOffset="50%" textAnchor="middle">
            {badgeText}
          </textPath>
        </text>

        {/* Center calligraphy emblem */}
        <text
          x="60"
          y="58"
          textAnchor="middle"
          fill="#FFC107"
          fontSize="20"
          fontWeight="800"
          className="font-kaiti"
        >
          汉语
        </text>
        <line x1="42" y1="65" x2="78" y2="65" stroke="#FFC107" strokeWidth="1.5" strokeLinecap="round" />
        <text
          x="60"
          y="77"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="8.2"
          fontWeight="700"
          letterSpacing="0.7"
        >
          NGUYÊN
        </text>
      </svg>
    </div>
  );
}
