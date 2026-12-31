import React, { useId } from 'react';
import { NpcExpression } from '../../types/roleplayGame';

export type CharacterStickerId = 'player' | string;

interface CharacterVisualSpec {
  hairStyle:
    | 'neat_boy'
    | 'dad_part'
    | 'mom_bun'
    | 'spiky'
    | 'twin_tails'
    | 'long_hair'
    | 'elder_bun'
    | 'cap_short'
    | 'headscarf'
    | 'conical_hat'
    | 'bob_hair'
    | 'slick_suit';
  hairColor: string;
  hairHighlight: string;
  skinColor: string;
  cheekColor: string;
  shirtColor: string;
  accentColor: string;
  pantsColor: string;
  shoeColor: string;
  capColor?: string;
  capAccent?: string;
  hasGlasses?: 'rect' | 'round';
  hasApron?: { color: string; stripe?: string };
  hasHeadphones?: boolean;
  hasHairpin?: string;
  hasTie?: string;
  hasBasket?: 'market' | 'veggie';
  hasBooks?: boolean;
  hasSteeringBadge?: boolean;
  hasElectricBadge?: boolean;
  isDress?: boolean;
}

const CHARACTER_SPECS: Record<string, CharacterVisualSpec> = {
  player: {
    hairStyle: 'neat_boy',
    hairColor: '#1f2937',
    hairHighlight: '#475569',
    skinColor: '#ffdfc4',
    cheekColor: '#fda4af',
    shirtColor: '#f97316',
    accentColor: '#fef3c7',
    pantsColor: '#1e3a5f',
    shoeColor: '#f8fafc',
    hasHeadphones: true,
  },
  bo: {
    hairStyle: 'dad_part',
    hairColor: '#374151',
    hairHighlight: '#9ca3af',
    skinColor: '#f6cfa9',
    cheekColor: '#f8b4a0',
    shirtColor: '#93c5fd',
    accentColor: '#334155',
    pantsColor: '#334155',
    shoeColor: '#451a03',
    hasGlasses: 'rect',
  },
  me: {
    hairStyle: 'mom_bun',
    hairColor: '#3b2416',
    hairHighlight: '#7c4a2d',
    skinColor: '#ffe0c8',
    cheekColor: '#fda4af',
    shirtColor: '#fb7185',
    accentColor: '#fef9c3',
    pantsColor: '#475569',
    shoeColor: '#78350f',
    hasHairpin: '#fbbf24',
    hasApron: { color: '#fffbeb', stripe: '#f59e0b' },
  },
  anh: {
    hairStyle: 'spiky',
    hairColor: '#1e1b4b',
    hairHighlight: '#4338ca',
    skinColor: '#f7d3b2',
    cheekColor: '#fca5a5',
    shirtColor: '#2563eb',
    accentColor: '#facc15',
    pantsColor: '#1f2937',
    shoeColor: '#ef4444',
  },
  em_gai: {
    hairStyle: 'twin_tails',
    hairColor: '#2c1e1a',
    hairHighlight: '#6b4236',
    skinColor: '#ffe4cf',
    cheekColor: '#fb7185',
    shirtColor: '#ffffff',
    accentColor: '#f43f5e',
    pantsColor: '#1d4ed8',
    shoeColor: '#be123c',
    isDress: true,
  },
  ban_gai: {
    hairStyle: 'long_hair',
    hairColor: '#4a2511',
    hairHighlight: '#92400e',
    skinColor: '#ffe5d4',
    cheekColor: '#f9a8d4',
    shirtColor: '#f472b6',
    accentColor: '#fce7f3',
    pantsColor: '#db2777',
    shoeColor: '#9d174d',
    hasHairpin: '#fde047',
    isDress: true,
  },
  hang_xom: {
    hairStyle: 'elder_bun',
    hairColor: '#94a3b8',
    hairHighlight: '#e2e8f0',
    skinColor: '#f8d4b4',
    cheekColor: '#fca5a5',
    shirtColor: '#0d9488',
    accentColor: '#fef08a',
    pantsColor: '#334155',
    shoeColor: '#475569',
    hasBasket: 'market',
  },
  tai_xe_taxi: {
    hairStyle: 'cap_short',
    hairColor: '#1f2937',
    hairHighlight: '#4b5563',
    skinColor: '#f3c69f',
    cheekColor: '#f8b4a0',
    shirtColor: '#f8fafc',
    accentColor: '#f59e0b',
    pantsColor: '#1e293b',
    shoeColor: '#0f172a',
    capColor: '#f59e0b',
    capAccent: '#111827',
    hasTie: '#0f172a',
    hasSteeringBadge: true,
  },
  co_ban_thit: {
    hairStyle: 'headscarf',
    hairColor: '#292524',
    hairHighlight: '#57534e',
    skinColor: '#f8cfb0',
    cheekColor: '#fb7185',
    shirtColor: '#6ee7b7',
    accentColor: '#ef4444',
    pantsColor: '#374151',
    shoeColor: '#1f2937',
    capColor: '#ef4444',
    capAccent: '#fef2f2',
    hasApron: { color: '#fef3c7', stripe: '#dc2626' },
  },
  tai_xe_grab: {
    hairStyle: 'cap_short',
    hairColor: '#1f2937',
    hairHighlight: '#4b5563',
    skinColor: '#f4c9a4',
    cheekColor: '#f8b4a0',
    shirtColor: '#16a34a',
    accentColor: '#ffffff',
    pantsColor: '#1f2937',
    shoeColor: '#14532d',
    capColor: '#16a34a',
    capAccent: '#ffffff',
  },
  tai_xe_maxim: {
    hairStyle: 'cap_short',
    hairColor: '#27272a',
    hairHighlight: '#52525b',
    skinColor: '#f3c69f',
    cheekColor: '#f8b4a0',
    shirtColor: '#eab308',
    accentColor: '#18181b',
    pantsColor: '#18181b',
    shoeColor: '#27272a',
    capColor: '#eab308',
    capAccent: '#18181b',
  },
  tai_xe_xanh_sm: {
    hairStyle: 'cap_short',
    hairColor: '#0f172a',
    hairHighlight: '#334155',
    skinColor: '#f9d5b6',
    cheekColor: '#fda4af',
    shirtColor: '#06b6d4',
    accentColor: '#ecfeff',
    pantsColor: '#0f172a',
    shoeColor: '#0891b2',
    capColor: '#0891b2',
    capAccent: '#cffafe',
    hasElectricBadge: true,
  },
  co_ban_rau: {
    hairStyle: 'conical_hat',
    hairColor: '#292524',
    hairHighlight: '#57534e',
    skinColor: '#f5cb9f',
    cheekColor: '#fca5a5',
    shirtColor: '#84cc16',
    accentColor: '#fef9c3',
    pantsColor: '#3f6212',
    shoeColor: '#365314',
    hasApron: { color: '#ecfccb', stripe: '#65a30d' },
    hasBasket: 'veggie',
  },
  co_ban_sach: {
    hairStyle: 'bob_hair',
    hairColor: '#3b2416',
    hairHighlight: '#7c4a2d',
    skinColor: '#ffe3cc',
    cheekColor: '#f9a8d4',
    shirtColor: '#a855f7',
    accentColor: '#f3e8ff',
    pantsColor: '#312e81',
    shoeColor: '#4c1d95',
    hasGlasses: 'round',
    hasBooks: true,
  },
  chu_ban_o_to: {
    hairStyle: 'slick_suit',
    hairColor: '#111827',
    hairHighlight: '#4b5563',
    skinColor: '#f5cca6',
    cheekColor: '#f8b4a0',
    shirtColor: '#1e293b',
    accentColor: '#f8fafc',
    pantsColor: '#0f172a',
    shoeColor: '#020617',
    hasTie: '#dc2626',
  },
};

export interface CharacterStickerProps {
  characterId: CharacterStickerId;
  variant: 'sprite' | 'portrait';
  expression?: NpcExpression;
  facing?: 'left' | 'right';
  isWalking?: boolean;
  isLocked?: boolean;
  size?: number;
  className?: string;
}

function getExpressionAnimClass(expression: NpcExpression, variant: 'sprite' | 'portrait'): string {
  if (variant !== 'portrait') return '';
  switch (expression) {
    case 'happy':
      return 'rp-expr-happy';
    case 'love':
      return 'rp-expr-love';
    case 'confused':
      return 'rp-expr-confused';
    case 'annoyed':
      return 'rp-expr-annoyed';
    case 'surprised':
      return 'rp-expr-surprised';
    default:
      return 'rp-idle-breathe';
  }
}

export const CharacterSticker: React.FC<CharacterStickerProps> = ({
  characterId,
  variant,
  expression = 'neutral',
  facing = 'right',
  isWalking = false,
  isLocked = false,
  size,
  className = '',
}) => {
  const rawId = useId();
  const filterId = `rp-sticker-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const spec = CHARACTER_SPECS[characterId] ?? CHARACTER_SPECS.player;

  const isPortrait = variant === 'portrait';
  const viewBox = isPortrait ? '14 4 132 140' : '0 0 160 220';
  const width = size ?? (isPortrait ? 156 : 112);
  const height = isPortrait ? Math.round(width * (140 / 132)) : Math.round(width * (220 / 160));

  const useHeavySvgFilter = width > 72;
  const motionClass = !useHeavySvgFilter
    ? ''
    : isPortrait
      ? getExpressionAnimClass(expression, 'portrait')
      : isWalking
        ? 'rp-walk-bob'
        : 'rp-idle-breathe';

  const renderBackHair = () => {
    switch (spec.hairStyle) {
      case 'mom_bun':
        return (
          <g>
            <circle cx="80" cy="24" r="16" fill={spec.hairColor} stroke="#1f1410" strokeWidth="2.5" />
            {spec.hasHairpin && (
              <>
                <line x1="60" y1="22" x2="102" y2="27" stroke={spec.hasHairpin} strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="103" cy="27" r="4" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.2" />
              </>
            )}
            <ellipse cx="80" cy="64" rx="37" ry="34" fill={spec.hairColor} />
          </g>
        );
      case 'elder_bun':
        return (
          <g>
            <circle cx="80" cy="86" r="15" fill={spec.hairColor} stroke="#334155" strokeWidth="2.2" />
            <ellipse cx="80" cy="62" rx="37" ry="34" fill={spec.hairColor} />
          </g>
        );
      case 'twin_tails':
        return (
          <g>
            <path d="M44 58 C24 62 20 96 32 114 C40 108 46 92 48 76 Z" fill={spec.hairColor} stroke="#1f1410" strokeWidth="2.4" />
            <path d="M116 58 C136 62 140 96 128 114 C120 108 114 92 112 76 Z" fill={spec.hairColor} stroke="#1f1410" strokeWidth="2.4" />
            <circle cx="44" cy="59" r="5.5" fill="#f43f5e" stroke="#881337" strokeWidth="1.5" />
            <circle cx="116" cy="59" r="5.5" fill="#f43f5e" stroke="#881337" strokeWidth="1.5" />
            <ellipse cx="80" cy="64" rx="37" ry="34" fill={spec.hairColor} />
          </g>
        );
      case 'long_hair':
        return (
          <g>
            <path
              d={
                isPortrait
                  ? 'M42 54 C35 82 36 116 44 138 L116 138 C124 116 125 82 118 54 C112 30 48 30 42 54 Z'
                  : 'M42 54 C35 82 36 122 46 142 L114 142 C124 122 125 82 118 54 C112 30 48 30 42 54 Z'
              }
              fill={spec.hairColor}
              stroke="#1f1410"
              strokeWidth="2.5"
            />
          </g>
        );
      case 'bob_hair':
        return (
          <path
            d="M42 58 C38 84 42 104 54 108 L106 108 C118 104 122 84 118 58 C112 28 48 28 42 58 Z"
            fill={spec.hairColor}
            stroke="#1f1410"
            strokeWidth="2.5"
          />
        );
      default:
        return <ellipse cx="80" cy="62" rx="37" ry="33" fill={spec.hairColor} />;
    }
  };

  const renderFrontHairAndHat = () => {
    return (
      <g>
        {spec.hairStyle === 'spiky' ? (
          <path
            d="M43 60 C44 35 60 22 80 23 C100 22 116 35 117 60 L110 49 L101 58 L92 43 L80 57 L68 42 L58 58 L50 49 Z"
            fill={spec.hairColor}
            stroke="#111827"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : spec.hairStyle === 'dad_part' ? (
          <>
            <path
              d="M44 62 C44 34 62 24 82 24 C104 24 117 37 116 62 C108 46 93 43 72 47 C61 49 52 54 44 62 Z"
              fill={spec.hairColor}
              stroke="#1f2937"
              strokeWidth="2.2"
            />
            <path d="M52 44 Q64 36 74 42" stroke="#cbd5e1" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M98 40 Q106 44 109 52" stroke="#cbd5e1" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </>
        ) : spec.hairStyle === 'slick_suit' ? (
          <path
            d="M44 62 C43 34 60 23 80 23 C102 23 117 34 116 62 C107 43 92 40 76 42 C60 44 50 51 44 62 Z"
            fill={spec.hairColor}
            stroke="#020617"
            strokeWidth="2.2"
          />
        ) : (
          <path
            d="M44 62 C44 34 60 24 80 24 C100 24 116 34 116 62 C108 47 98 46 89 55 C84 46 75 46 68 56 C61 46 51 49 44 62 Z"
            fill={spec.hairColor}
            stroke="#1f1410"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}

        {/* Hair shine arc */}
        <path
          d="M58 39 Q80 31 101 39"
          stroke={spec.hairHighlight}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.6"
        />

        {/* Hairpin for Ban Gai */}
        {spec.hasHairpin && spec.hairStyle === 'long_hair' && (
          <g transform="translate(103 48) rotate(14)">
            <rect x="-8" y="-2.5" width="16" height="5" rx="2.5" fill={spec.hasHairpin} stroke="#92400e" strokeWidth="1.2" />
            <circle cx="6" cy="0" r="3.5" fill="#fb7185" />
          </g>
        )}

        {/* Driver Cap */}
        {spec.hairStyle === 'cap_short' && (
          <g>
            <path
              d="M42 46 C44 24 62 18 80 18 C98 18 116 24 118 46 Z"
              fill={spec.capColor ?? '#f59e0b'}
              stroke="#111827"
              strokeWidth="2.4"
            />
            <path
              d="M38 46 Q80 38 124 47 Q96 54 44 50 Z"
              fill={spec.capAccent ?? '#111827'}
              stroke="#111827"
              strokeWidth="2"
            />
            <rect x="71" y="26" width="18" height="9" rx="3" fill={spec.capAccent ?? '#ffffff'} />
          </g>
        )}

        {/* Market Headscarf */}
        {spec.hairStyle === 'headscarf' && (
          <g>
            <path
              d="M41 52 C43 24 60 18 80 18 C100 18 117 24 119 52 Q80 41 41 52 Z"
              fill={spec.capColor ?? '#ef4444'}
              stroke="#7f1d1d"
              strokeWidth="2.2"
            />
            <circle cx="62" cy="34" r="3" fill={spec.capAccent ?? '#fff'} />
            <circle cx="80" cy="29" r="3" fill={spec.capAccent ?? '#fff'} />
            <circle cx="98" cy="34" r="3" fill={spec.capAccent ?? '#fff'} />
          </g>
        )}

        {/* Conical Hat (Nón lá) */}
        {spec.hairStyle === 'conical_hat' && (
          <g>
            <path
              d="M24 47 L80 11 L136 47 Q80 54 24 47 Z"
              fill="#fde68a"
              stroke="#92400e"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M40 46 Q80 41 120 46" stroke="#d97706" strokeWidth="1.6" fill="none" />
            <path d="M55 34 Q80 30 105 34" stroke="#d97706" strokeWidth="1.4" fill="none" />
          </g>
        )}
      </g>
    );
  };

  const renderFaceExpression = () => {
    const blushOpacity = expression === 'love' ? 0.85 : expression === 'happy' ? 0.65 : 0.35;

    return (
      <g>
        {/* Cheeks */}
        <ellipse cx="56" cy="83" rx="6.5" ry="3.8" fill={spec.cheekColor} opacity={blushOpacity} />
        <ellipse cx="104" cy="83" rx="6.5" ry="3.8" fill={spec.cheekColor} opacity={blushOpacity} />

        {/* Eyes & Eyebrows */}
        {expression === 'happy' && (
          <g>
            <path d="M56 72 Q64 63 72 72" stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M88 72 Q96 63 104 72" stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            {/* Happy open smile */}
            <path d="M71 84 Q80 96 89 84 Z" fill="#f43f5e" stroke="#1e1b4b" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M75 88 Q80 91 85 88" stroke="#fda4af" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        )}

        {expression === 'love' && (
          <g>
            {/* Starry heart eyes */}
            <circle cx="64" cy="72" r="7.5" fill="#1e1b4b" />
            <circle cx="96" cy="72" r="7.5" fill="#1e1b4b" />
            <path
              d="M64 75 C64 75 59 71.5 59 69.2 C59 67.8 60.4 66.8 61.8 67.6 C62.7 68.1 63.5 69 64 69.7 C64.5 69 65.3 68.1 66.2 67.6 C67.6 66.8 69 67.8 69 69.2 C69 71.5 64 75 64 75 Z"
              fill="#fb7185"
            />
            <path
              d="M96 75 C96 75 91 71.5 91 69.2 C91 67.8 92.4 66.8 93.8 67.6 C94.7 68.1 95.5 69 96 69.7 C96.5 69 97.3 68.1 98.2 67.6 C99.6 66.8 101 67.8 101 69.2 C101 71.5 96 75 96 75 Z"
              fill="#fb7185"
            />
            <circle cx="61.5" cy="68" r="1.8" fill="#ffffff" />
            <circle cx="93.5" cy="68" r="1.8" fill="#ffffff" />
            <path d="M72 85 Q80 93 88 85" stroke="#1e1b4b" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          </g>
        )}

        {expression === 'confused' && (
          <g>
            {/* Asymmetric brows & eyes */}
            <path d="M56 61 Q64 57 71 62" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M89 63 Q96 60 104 58" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <circle cx="64" cy="73" r="6.5" fill="#1e1b4b" />
            <circle cx="62" cy="70.5" r="2.2" fill="#ffffff" />
            <circle cx="96" cy="73" r="4.8" fill="#1e1b4b" />
            <circle cx="94.5" cy="71.2" r="1.7" fill="#ffffff" />
            {/* Squiggly mouth */}
            <path d="M71 88 Q75.5 84 80 88 Q84.5 92 89 88" stroke="#1e1b4b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </g>
        )}

        {expression === 'annoyed' && (
          <g>
            {/* Steep angry brows */}
            <line x1="55" y1="60" x2="73" y2="66" stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="105" y1="60" x2="87" y2="66" stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" />
            <ellipse cx="64" cy="74" rx="6" ry="5" fill="#1e1b4b" />
            <ellipse cx="96" cy="74" rx="6" ry="5" fill="#1e1b4b" />
            <circle cx="62.5" cy="72.5" r="1.8" fill="#ffffff" />
            <circle cx="94.5" cy="72.5" r="1.8" fill="#ffffff" />
            {/* Grumpy frown */}
            <path d="M71 90 Q80 83 89 90" stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </g>
        )}

        {expression === 'surprised' && (
          <g>
            <path d="M56 59 Q64 54 72 59" stroke="#1e1b4b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M88 59 Q96 54 104 59" stroke="#1e1b4b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <circle cx="64" cy="73" r="8" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2.4" />
            <circle cx="96" cy="73" r="8" fill="#ffffff" stroke="#1e1b4b" strokeWidth="2.4" />
            <circle cx="64" cy="73" r="3.4" fill="#1e1b4b" />
            <circle cx="96" cy="73" r="3.4" fill="#1e1b4b" />
            <circle cx="62.5" cy="71" r="1.4" fill="#ffffff" />
            <circle cx="94.5" cy="71" r="1.4" fill="#ffffff" />
            {/* Open O mouth */}
            <ellipse cx="80" cy="88" rx="5.5" ry="6.8" fill="#f43f5e" stroke="#1e1b4b" strokeWidth="2.2" />
          </g>
        )}

        {expression === 'neutral' && (
          <g>
            <path d="M57 62 Q64 59 71 62" stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M89 62 Q96 59 103 62" stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <circle cx="64" cy="73" r="6.4" fill="#1e1b4b" />
            <circle cx="96" cy="73" r="6.4" fill="#1e1b4b" />
            <circle cx="62" cy="70.5" r="2.3" fill="#ffffff" />
            <circle cx="94" cy="70.5" r="2.3" fill="#ffffff" />
            <circle cx="66" cy="75.5" r="1.1" fill="#ffffff" opacity="0.85" />
            <circle cx="98" cy="75.5" r="1.1" fill="#ffffff" opacity="0.85" />
            <path d="M73 86 Q80 91 87 86" stroke="#1e1b4b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* Glasses overlay */}
        {spec.hasGlasses === 'rect' && (
          <g stroke="#334155" strokeWidth="2.4" fill="rgba(255,255,255,0.22)">
            <rect x="52" y="65" width="23" height="15" rx="3.5" />
            <rect x="85" y="65" width="23" height="15" rx="3.5" />
            <line x1="75" y1="72" x2="85" y2="72" />
          </g>
        )}
        {spec.hasGlasses === 'round' && (
          <g stroke="#78350f" strokeWidth="2.3" fill="rgba(255,255,255,0.22)">
            <circle cx="64" cy="73" r="10.5" />
            <circle cx="96" cy="73" r="10.5" />
            <line x1="74.5" y1="73" x2="85.5" y2="73" />
          </g>
        )}
      </g>
    );
  };

  const renderComicFx = () => {
    if (expression === 'happy') {
      return (
        <g className="rp-fx-float">
          <path d="M126 28 L129 35 L136 38 L129 41 L126 48 L123 41 L116 38 L123 35 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="1.2" />
          <path d="M32 34 L34 39 L39 41 L34 43 L32 48 L30 43 L25 41 L30 39 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
        </g>
      );
    }
    if (expression === 'love') {
      return (
        <g className="rp-fx-float">
          <path
            d="M128 38 C128 38 119 32 119 26.8 C119 23.6 121.8 21.8 124.5 23.4 C126.2 24.4 127.3 25.8 128 27.2 C128.7 25.8 129.8 24.4 131.5 23.4 C134.2 21.8 137 23.6 137 26.8 C137 32 128 38 128 38 Z"
            fill="#fb7185"
            stroke="#be123c"
            strokeWidth="1.4"
          />
          <path
            d="M32 42 C32 42 26 38 26 34.4 C26 32.3 27.8 31.1 29.7 32.1 C30.8 32.8 31.5 33.7 32 34.6 C32.5 33.7 33.2 32.8 34.3 32.1 C36.2 31.1 38 32.3 38 34.4 C38 38 32 42 32 42 Z"
            fill="#f472b6"
            stroke="#9d174d"
            strokeWidth="1.2"
          />
        </g>
      );
    }
    if (expression === 'confused') {
      return (
        <g className="rp-fx-float">
          {/* Blue comic sweatdrop */}
          <path
            d="M112 52 C112 52 106 61 106 65 C106 68.3 108.7 71 112 71 C115.3 71 118 68.3 118 65 C118 61 112 52 112 52 Z"
            fill="#38bdf8"
            stroke="#0369a1"
            strokeWidth="1.6"
          />
          <circle cx="110" cy="64" r="1.8" fill="#e0f2fe" />
          {/* Floating question mark */}
          <text x="122" y="38" fill="#fbbf24" stroke="#78350f" strokeWidth="1.2" fontSize="24" fontWeight="900">
            ?
          </text>
        </g>
      );
    }
    if (expression === 'annoyed') {
      return (
        <g className="rp-fx-float">
          {/* Classic anime anger vein cross-mark */}
          <g transform="translate(107 40)" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" fill="none">
            <path d="M-9 -3 Q-3 -3 -3 -9" />
            <path d="M9 -3 Q3 -3 3 -9" />
            <path d="M-9 3 Q-3 3 -3 9" />
            <path d="M9 3 Q3 3 3 9" />
          </g>
        </g>
      );
    }
    if (expression === 'surprised') {
      return (
        <g className="rp-fx-float">
          <text x="118" y="42" fill="#f97316" stroke="#7c2d12" strokeWidth="1.4" fontSize="26" fontWeight="900">
            !!
          </text>
        </g>
      );
    }
    return null;
  };

  const renderBodyAndOutfit = () => {
    return (
      <g>
        {/* Legs & shoes (visible in full sprite mode) */}
        {!isPortrait && (
          <g>
            {/* Left Leg */}
            <g className={isWalking ? 'rp-leg-left' : ''}>
              <rect x="61" y="156" width="14" height="36" rx="7" fill={spec.pantsColor} stroke="#111827" strokeWidth="2.4" />
              <ellipse cx="67" cy="194" rx="11" ry="6.5" fill={spec.shoeColor} stroke="#111827" strokeWidth="2.4" />
            </g>
            {/* Right Leg */}
            <g className={isWalking ? 'rp-leg-right' : ''}>
              <rect x="85" y="156" width="14" height="36" rx="7" fill={spec.pantsColor} stroke="#111827" strokeWidth="2.4" />
              <ellipse cx="93" cy="194" rx="11" ry="6.5" fill={spec.shoeColor} stroke="#111827" strokeWidth="2.4" />
            </g>
          </g>
        )}

        {/* Arms */}
        <path
          d="M52 114 C40 124 38 142 46 150 C52 154 58 146 58 134 Z"
          fill={spec.shirtColor}
          stroke="#111827"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M108 114 C120 124 122 142 114 150 C108 154 102 146 102 134 Z"
          fill={spec.shirtColor}
          stroke="#111827"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Hands */}
        <circle cx="47" cy="148" r="6" fill={spec.skinColor} stroke="#111827" strokeWidth="2" />
        <circle cx="113" cy="148" r="6" fill={spec.skinColor} stroke="#111827" strokeWidth="2" />

        {/* Torso / Dress */}
        {spec.isDress ? (
          <path
            d={
              isPortrait
                ? 'M54 106 L106 106 L112 142 L48 142 Z'
                : 'M54 106 L106 106 L116 168 Q80 176 44 168 Z'
            }
            fill={spec.shirtColor}
            stroke="#111827"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        ) : (
          <rect
            x="52"
            y="105"
            width="56"
            height={isPortrait ? 37 : 58}
            rx={isPortrait ? 12 : 15}
            fill={spec.shirtColor}
            stroke="#111827"
            strokeWidth="2.5"
          />
        )}

        {/* Collar / Accent detail */}
        <path d="M68 106 L80 119 L92 106 Z" fill={spec.accentColor} stroke="#111827" strokeWidth="1.8" strokeLinejoin="round" />

        {/* Necktie */}
        {spec.hasTie && (
          <path
            d={
              isPortrait
                ? 'M77 115 L83 115 L84 139 L80 142 L76 139 Z'
                : 'M77 115 L83 115 L85 144 L80 150 L75 144 Z'
            }
            fill={spec.hasTie}
            stroke="#111827"
            strokeWidth="1.5"
          />
        )}

        {/* Nguyên's Headphones around neck + hoodie strings */}
        {spec.hasHeadphones && (
          <g>
            <path d="M64 106 Q80 120 96 106" stroke="#1e293b" strokeWidth="5.5" fill="none" strokeLinecap="round" />
            <rect x="57" y="106" width="9" height="14" rx="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
            <rect x="94" y="106" width="9" height="14" rx="4" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
            <line x1="74" y1="119" x2="74" y2="136" stroke="#fef3c7" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="86" y1="119" x2="86" y2="136" stroke="#fef3c7" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {/* Apron */}
        {spec.hasApron && (
          <g>
            <rect
              x="60"
              y="116"
              width="40"
              height={isPortrait ? 26 : 46}
              rx="6"
              fill={spec.hasApron.color}
              stroke="#111827"
              strokeWidth="2"
            />
            {spec.hasApron.stripe && (
              <>
                <line x1="60" y1="128" x2="100" y2="128" stroke={spec.hasApron.stripe} strokeWidth="3" />
                {!isPortrait && (
                  <rect x="70" y="138" width="20" height="13" rx="3" fill={spec.hasApron.stripe} opacity="0.28" stroke={spec.hasApron.stripe} strokeWidth="1.4" />
                )}
              </>
            )}
          </g>
        )}

        {/* Steering wheel or Electric EV badge */}
        {spec.hasSteeringBadge && (
          <circle cx="95" cy="126" r="5.5" fill="#f59e0b" stroke="#111827" strokeWidth="1.6" />
        )}
        {spec.hasElectricBadge && (
          <path d="M95 119 L90 127 L95 127 L93 134 L100 125 L95 125 Z" fill="#fef08a" stroke="#0e7490" strokeWidth="1.2" />
        )}

        {/* Books prop (Cô bán sách) */}
        {spec.hasBooks && (
          <g transform={isPortrait ? 'translate(96 122) rotate(-10)' : 'translate(96 130) rotate(-10)'}>
            <rect x="0" y="0" width="22" height="14" rx="2.5" fill="#f59e0b" stroke="#111827" strokeWidth="1.8" />
            {!isPortrait && (
              <rect x="2" y="12" width="22" height="12" rx="2.5" fill="#38bdf8" stroke="#111827" strokeWidth="1.8" />
            )}
          </g>
        )}

        {/* Market / Veggie basket prop (full sprite only) */}
        {spec.hasBasket && !isPortrait && (
          <g transform="translate(102 142)">
            <path d="M0 4 Q12 -10 24 4" stroke="#92400e" strokeWidth="2.5" fill="none" />
            <path d="M-2 4 L26 4 L22 20 L2 20 Z" fill="#d97706" stroke="#78350f" strokeWidth="2" />
            {spec.hasBasket === 'veggie' ? (
              <>
                <circle cx="8" cy="2" r="5" fill="#22c55e" stroke="#14532d" strokeWidth="1.4" />
                <circle cx="17" cy="2" r="4.5" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.4" />
              </>
            ) : (
              <circle cx="12" cy="2" r="5" fill="#fb923c" stroke="#9a3412" strokeWidth="1.4" />
            )}
          </g>
        )}
      </g>
    );
  };

  return (
    <div
      className={`inline-flex items-center justify-center select-none pointer-events-none ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    >
      <svg
        viewBox={viewBox}
        width={width}
        height={height}
        className={`overflow-visible ${motionClass}`}
        style={{
          transform: facing === 'left' && !isPortrait ? 'scaleX(-1)' : undefined,
          filter: isLocked
            ? 'grayscale(0.85) brightness(0.62)'
            : !useHeavySvgFilter
              ? 'drop-shadow(0 0 1.8px #fffdf7) drop-shadow(0 3px 4px rgba(9,13,28,0.45))'
              : undefined,
        }}
      >
        {useHeavySvgFilter && (
          <defs>
            {/* Crisp white vinyl-sticker die-cut outline + warm cinematic shadow */}
            <filter id={filterId} x="-18%" y="-18%" width="136%" height="136%">
              <feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="expanded" />
              <feFlood floodColor="#fffdf7" floodOpacity="0.98" result="whiteFill" />
              <feComposite in="whiteFill" in2="expanded" operator="in" result="stickerBorder" />
              <feDropShadow dx="0" dy="5" stdDeviation="3.5" floodColor="#090d1c" floodOpacity="0.48" result="shadowedBorder" />
              <feMerge>
                <feMergeNode in="shadowedBorder" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        )}

        {/* Soft ground contact shadow for full sprite */}
        {!isPortrait && (
          <ellipse cx="80" cy="202" rx="34" ry="8" fill="rgba(7, 10, 24, 0.42)" />
        )}

        <g filter={useHeavySvgFilter ? `url(#${filterId})` : undefined}>
          {renderBackHair()}
          {renderBodyAndOutfit()}

          {/* Neck */}
          <rect x="73" y="96" width="14" height="14" rx="5" fill={spec.skinColor} stroke="#111827" strokeWidth="2" />

          {/* Chibi Head */}
          <circle cx="46" cy="74" r="6" fill={spec.skinColor} stroke="#111827" strokeWidth="2.2" />
          <circle cx="114" cy="74" r="6" fill={spec.skinColor} stroke="#111827" strokeWidth="2.2" />
          <rect
            x="47"
            y="36"
            width="66"
            height="66"
            rx="31"
            fill={spec.skinColor}
            stroke="#111827"
            strokeWidth="2.5"
          />

          {renderFaceExpression()}
          {renderFrontHairAndHat()}
        </g>

        {/* Comic sticker expression FX rendered crisply outside die-cut */}
        {renderComicFx()}
      </svg>
    </div>
  );
};
