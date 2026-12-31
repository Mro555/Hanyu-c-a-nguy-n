import React from 'react';

export interface SceneBackgroundProps {
  locationId: string;
  /** Subtle horizontal camera parallax based on player position (0..100) */
  playerX?: number;
  className?: string;
}

export const SceneBackground: React.FC<SceneBackgroundProps> = ({
  locationId,
  playerX = 50,
  className = '',
}) => {
  // Subtle ±16px parallax on distant layer so walking feels deeply alive
  const farShift = Math.round(((playerX - 50) / 50) * -16);

  const renderSceneContent = () => {
    switch (locationId) {
      case 'o_bep':
        return (
          <g>
            <defs>
              <linearGradient id="rp-bep-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fde8c8" />
                <stop offset="100%" stopColor="#f6c794" />
              </linearGradient>
              <linearGradient id="rp-bep-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="55%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#fef3c7" />
              </linearGradient>
              <linearGradient id="rp-bep-floor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b47b4e" />
                <stop offset="100%" stopColor="#7c4a27" />
              </linearGradient>
            </defs>
            {/* Warm kitchen wall */}
            <rect width="1200" height="445" fill="url(#rp-bep-wall)" />
            {/* Subtle wall tiles */}
            <g stroke="#e8b882" strokeWidth="1.5" opacity="0.55">
              {[180, 230, 280, 330, 380].map((y) => (
                <line key={y} x1="0" y1={y} x2="1200" y2={y} />
              ))}
              {[100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100].map((x) => (
                <line key={x} x1={x} y1="180" x2={x} y2="445" />
              ))}
            </g>

            {/* Sunlit window with golden dusk sky */}
            <g transform={`translate(${farShift * 0.4}, 0)`}>
              <rect x="460" y="74" width="280" height="190" rx="10" fill="url(#rp-bep-sky)" stroke="#7c3f1d" strokeWidth="10" />
              {/* Distant roofs outside window */}
              <path d="M465 215 L525 182 L585 215 L650 176 L735 215 L735 260 L465 260 Z" fill="#9a3412" opacity="0.55" />
              <line x1="600" y1="74" x2="600" y2="264" stroke="#7c3f1d" strokeWidth="7" />
              <line x1="460" y1="170" x2="740" y2="170" stroke="#7c3f1d" strokeWidth="7" />
              {/* Warm diagonal sunbeams */}
              <polygon points="465,78 735,78 920,445 310,445" fill="#fef08a" opacity="0.14" />
            </g>

            {/* Hanging warm pendant lamps */}
            {[225, 960].map((lx) => (
              <g key={lx}>
                <line x1={lx} y1="0" x2={lx} y2="54" stroke="#451a03" strokeWidth="4" />
                <path d={`M${lx - 38} 72 Q${lx} 40 ${lx + 38} 72 Z`} fill="#d97706" stroke="#451a03" strokeWidth="3" />
                <ellipse cx={lx} cy="74" rx="16" ry="5" fill="#fef9c3" />
                <polygon points={`${lx - 34},74 ${lx + 34},74 ${lx + 96},250 ${lx - 96},250`} fill="#fde68a" opacity="0.11" />
              </g>
            ))}

            {/* Upper wooden cabinets & shelves */}
            <rect x="65" y="96" width="320" height="128" rx="8" fill="#9a5b32" stroke="#5c3116" strokeWidth="4" />
            <line x1="225" y1="96" x2="225" y2="224" stroke="#5c3116" strokeWidth="4" />
            <circle cx="206" cy="166" r="5" fill="#fde68a" />
            <circle cx="244" cy="166" r="5" fill="#fde68a" />

            <rect x="815" y="138" width="320" height="18" rx="4" fill="#7c3f1d" />
            {/* Spice jars & ceramic bowls on right shelf */}
            <rect x="845" y="98" width="32" height="40" rx="6" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2.5" />
            <rect x="890" y="106" width="30" height="32" rx="6" fill="#22c55e" stroke="#14532d" strokeWidth="2.5" />
            <rect x="935" y="94" width="34" height="44" rx="6" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
            <path d="M1010 138 Q1038 106 1066 138 Z" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5" />

            {/* Kitchen countertop */}
            <rect x="40" y="302" width="1120" height="145" fill="#b86b3a" stroke="#5c3116" strokeWidth="4" />
            <rect x="30" y="294" width="1140" height="20" rx="6" fill="#fef3c7" stroke="#7c3f1d" strokeWidth="3.5" />
            {/* Countertop doors */}
            {[220, 420, 620, 820, 990].map((cx) => (
              <line key={cx} x1={cx} y1="314" x2={cx} y2="445" stroke="#6b3818" strokeWidth="3" />
            ))}

            {/* Stove & bubbling soup pot with rising animated steam */}
            <rect x="520" y="286" width="190" height="14" rx="4" fill="#334155" />
            <rect x="558" y="236" width="114" height="52" rx="10" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
            <ellipse cx="615" cy="236" rx="57" ry="11" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
            <ellipse cx="615" cy="236" rx="46" ry="7" fill="#fef08a" />
            <g className="rp-steam-rise" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.8">
              <path d="M585 224 Q575 198 590 176 Q602 158 588 136" />
              <path d="M615 220 Q627 192 612 168 Q599 148 614 124" />
              <path d="M645 224 Q635 198 648 176 Q660 158 646 138" />
            </g>

            {/* Veggie basket & cutting board */}
            <rect x="255" y="283" width="120" height="12" rx="4" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
            <circle cx="305" cy="274" r="14" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />
            <circle cx="332" cy="276" r="12" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
            <path d="M870 294 L980 294 L968 258 L882 258 Z" fill="#d97706" stroke="#78350f" strokeWidth="3" />
            <circle cx="905" cy="256" r="13" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
            <circle cx="932" cy="254" r="14" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
            <circle cx="955" cy="258" r="11" fill="#ef4444" stroke="#7f1d1d" strokeWidth="2" />

            {/* Warm wooden floor promenade */}
            <rect x="0" y="445" width="1200" height="155" fill="url(#rp-bep-floor)" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#451a03" strokeWidth="5" />
            <g stroke="#5c3116" strokeWidth="2" opacity="0.35">
              <line x1="0" y1="490" x2="1200" y2="490" />
              <line x1="0" y1="540" x2="1200" y2="540" />
            </g>
          </g>
        );

      case 'phong_khach':
        return (
          <g>
            <defs>
              <linearGradient id="rp-pk-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f5e6d3" />
                <stop offset="100%" stopColor="#e7c6a5" />
              </linearGradient>
              <linearGradient id="rp-pk-sunset" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c3aed" />
                <stop offset="45%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            <rect width="1200" height="445" fill="url(#rp-pk-wall)" />
            {/* Wainscoting */}
            <rect x="0" y="330" width="1200" height="115" fill="#c7966b" />
            <line x1="0" y1="330" x2="1200" y2="330" stroke="#7c4a27" strokeWidth="5" />

            {/* Large golden-hour window + swaying curtains */}
            <g transform={`translate(${farShift * 0.35}, 0)`}>
              <rect x="115" y="72" width="320" height="235" rx="8" fill="url(#rp-pk-sunset)" stroke="#5c3116" strokeWidth="10" />
              <circle cx="290" cy="215" r="36" fill="#fef08a" opacity="0.88" />
              <path d="M120 265 L200 220 L285 250 L370 212 L430 265 L430 302 L120 302 Z" fill="#4c1d95" opacity="0.55" />
              <line x1="275" y1="72" x2="275" y2="307" stroke="#5c3116" strokeWidth="6" />
              <polygon points="120,78 430,78 640,445 40,445" fill="#fde68a" opacity="0.16" />
            </g>
            {/* Curtains */}
            <path d="M98 64 L162 64 Q146 190 132 325 L94 325 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="3" className="rp-lantern-sway" />
            <path d="M390 64 L454 64 L458 325 L418 325 Q404 190 390 64 Z" fill="#fef3c7" stroke="#b45309" strokeWidth="3" className="rp-lantern-sway" />
            <rect x="85" y="56" width="382" height="12" rx="6" fill="#78350f" />

            {/* Calligraphy scroll frame */}
            <rect x="575" y="88" width="210" height="135" rx="6" fill="#fffbeb" stroke="#78350f" strokeWidth="8" />
            <text x="680" y="168" textAnchor="middle" fill="#7f1d1d" fontSize="34" fontWeight="700" fontFamily="serif">
              家和万事兴
            </text>

            {/* Warm floor lamp */}
            <line x1="1030" y1="185" x2="1030" y2="438" stroke="#451a03" strokeWidth="7" />
            <ellipse cx="1030" cy="438" rx="34" ry="8" fill="#451a03" />
            <path d="M980 190 L1080 190 L1062 122 L998 122 Z" fill="#fde68a" stroke="#b45309" strokeWidth="3.5" />
            <circle cx="1030" cy="180" r="90" fill="#fef08a" opacity="0.16" />

            {/* Cozy sofa */}
            <rect x="520" y="294" width="420" height="120" rx="22" fill="#0f766e" stroke="#134e4a" strokeWidth="4" />
            <rect x="504" y="346" width="452" height="84" rx="18" fill="#14b8a6" stroke="#134e4a" strokeWidth="4" />
            <rect x="556" y="314" width="76" height="58" rx="14" fill="#fbbf24" stroke="#92400e" strokeWidth="3" />
            <rect x="820" y="314" width="76" height="58" rx="14" fill="#fb7185" stroke="#9f1239" strokeWidth="3" />

            {/* Wooden tea table + steaming teapot */}
            <rect x="610" y="396" width="240" height="44" rx="8" fill="#7c3f1d" stroke="#451a03" strokeWidth="3.5" />
            <ellipse cx="730" cy="382" rx="26" ry="18" fill="#dc2626" stroke="#7f1d1d" strokeWidth="3" />
            <rect x="772" y="378" width="20" height="18" rx="4" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5" />
            <g className="rp-steam-rise" stroke="#ffffff" strokeWidth="3" fill="none" opacity="0.75">
              <path d="M726 360 Q720 342 732 328" />
              <path d="M782 370 Q788 354 778 340" />
            </g>

            {/* Polished wood floor */}
            <rect x="0" y="445" width="1200" height="155" fill="#925b34" />
            <ellipse cx="730" cy="495" rx="280" ry="38" fill="#b91c1c" opacity="0.45" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#451a03" strokeWidth="5" />
          </g>
        );

      case 'o_nha':
        return (
          <g>
            <defs>
              <linearGradient id="rp-nha-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="55%" stopColor="#fdba74" />
                <stop offset="100%" stopColor="#fef3c7" />
              </linearGradient>
            </defs>
            <rect width="1200" height="445" fill="url(#rp-nha-sky)" />
            {/* Clouds */}
            <g transform={`translate(${farShift}, 0)`} fill="#fff7ed" opacity="0.88">
              <ellipse cx="220" cy="105" rx="88" ry="26" />
              <ellipse cx="275" cy="96" rx="56" ry="24" />
              <ellipse cx="940" cy="118" rx="96" ry="28" />
            </g>

            {/* Cozy home facade & tiled roof eaves */}
            <rect x="130" y="180" width="940" height="265" fill="#fef3c7" stroke="#92400e" strokeWidth="4" />
            <polygon points="80,192 600,72 1120,192" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="5" />
            <line x1="120" y1="192" x2="1080" y2="192" stroke="#fef08a" strokeWidth="5" />

            {/* Warm wooden front door & porch lantern */}
            <rect x="520" y="246" width="160" height="199" rx="10" fill="#7c3f1d" stroke="#451a03" strokeWidth="5" />
            <rect x="546" y="268" width="108" height="72" rx="6" fill="#fde68a" stroke="#451a03" strokeWidth="3" />
            <circle cx="655" cy="360" r="7" fill="#fbbf24" />
            {/* Porch windows */}
            {[230, 810].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="252" width="160" height="110" rx="8" fill="#fef08a" stroke="#78350f" strokeWidth="6" />
                <line x1={wx + 80} y1="252" x2={wx + 80} y2="362" stroke="#78350f" strokeWidth="4" />
                <line x1={wx} y1="307" x2={wx + 160} y2="307" stroke="#78350f" strokeWidth="4" />
              </g>
            ))}

            {/* Potted greenery & flowers */}
            {[175, 455, 745, 1020].map((px, i) => (
              <g key={px}>
                <path d={`M${px - 22} 445 L${px + 22} 445 L${px + 28} 404 L${px - 28} 404 Z`} fill="#c2410c" stroke="#7c2d12" strokeWidth="3" />
                <circle cx={px} cy="382" r="28" fill={i % 2 === 0 ? '#16a34a' : '#15803d'} stroke="#14532d" strokeWidth="3" />
                <circle cx={px - 10} cy="374" r="7" fill="#fb7185" />
                <circle cx={px + 12} cy="384" r="6" fill="#fde047" />
              </g>
            ))}

            {/* Courtyard stone tiles */}
            <rect x="0" y="445" width="1200" height="155" fill="#d6b28d" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#78350f" strokeWidth="5" />
            <g stroke="#a67c52" strokeWidth="2" opacity="0.45">
              {[160, 340, 520, 700, 880, 1060].map((sx) => (
                <line key={sx} x1={sx} y1="445" x2={sx - 60} y2="600" />
              ))}
            </g>
          </g>
        );

      case 'cong_vien':
        return (
          <g>
            <defs>
              <linearGradient id="rp-cv-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b2667" />
                <stop offset="38%" stopColor="#bc5090" />
                <stop offset="72%" stopColor="#ff8a5b" />
                <stop offset="100%" stopColor="#ffd166" />
              </linearGradient>
              <linearGradient id="rp-cv-path" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6d597a" />
                <stop offset="100%" stopColor="#35324d" />
              </linearGradient>
            </defs>
            {/* Iconic A Space for the Unbound sunset sky */}
            <rect width="1200" height="445" fill="url(#rp-cv-sky)" />
            <g transform={`translate(${farShift}, 0)`}>
              {/* Glowing setting sun */}
              <circle cx="620" cy="300" r="88" fill="#fef08a" opacity="0.92" />
              <circle cx="620" cy="300" r="132" fill="#fde68a" opacity="0.22" />
              {/* Warm sunset clouds */}
              <ellipse cx="260" cy="135" rx="130" ry="26" fill="#fda4af" opacity="0.55" />
              <ellipse cx="920" cy="115" rx="150" ry="28" fill="#fdba74" opacity="0.48" />
              {/* Distant town skyline silhouette */}
              <path
                d="M0 365 L0 305 L80 305 L80 330 L170 295 L230 330 L230 275 L310 275 L310 340 L440 315 L530 345 L730 345 L790 285 L880 285 L880 332 L980 298 L1080 330 L1200 290 L1200 365 Z"
                fill="#4a2559"
                opacity="0.72"
              />
            </g>

            {/* Lush rolling park grass */}
            <path d="M0 365 Q300 330 620 356 Q940 380 1200 346 L1200 445 L0 445 Z" fill="#2d6a4f" />

            {/* Park trees */}
            {[120, 420, 820, 1090].map((tx, idx) => (
              <g key={tx}>
                <rect x={tx - 12} y="255" width="24" height="165" rx="6" fill="#5c3116" />
                <circle cx={tx} cy="215" r={idx % 2 === 0 ? 74 : 66} fill="#1b4332" />
                <circle cx={tx - 32} cy="235" r="46" fill="#2d6a4f" />
                <circle cx={tx + 34} cy="228" r="48" fill="#40916c" />
              </g>
            ))}

            {/* Vintage park lamps */}
            {[285, 955].map((lx) => (
              <g key={lx}>
                <rect x={lx - 5} y="195" width="10" height="245" fill="#1e293b" />
                <circle cx={lx} cy="186" r="18" fill="#fef08a" stroke="#ca8a04" strokeWidth="3" />
                <circle cx={lx} cy="186" r="56" fill="#fde047" opacity="0.24" />
              </g>
            ))}

            {/* Wooden park bench */}
            <g transform="translate(510 362)">
              <rect x="0" y="0" width="180" height="16" rx="4" fill="#9a5b32" stroke="#451a03" strokeWidth="3" />
              <rect x="0" y="24" width="180" height="16" rx="4" fill="#b45309" stroke="#451a03" strokeWidth="3" />
              <rect x="14" y="40" width="12" height="36" fill="#1e293b" />
              <rect x="154" y="40" width="12" height="36" fill="#1e293b" />
            </g>

            {/* Drifting autumn leaves */}
            <g className="rp-leaf-drift" fill="#fb923c">
              <ellipse cx="240" cy="210" rx="8" ry="4" transform="rotate(24 240 210)" />
              <ellipse cx="690" cy="185" rx="9" ry="4" fill="#facc15" transform="rotate(-18 690 185)" />
              <ellipse cx="960" cy="235" rx="8" ry="4" fill="#f43f5e" transform="rotate(32 960 235)" />
            </g>

            {/* Stone walkway */}
            <rect x="0" y="445" width="1200" height="155" fill="url(#rp-cv-path)" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#fde68a" strokeWidth="4" opacity="0.65" />
          </g>
        );

      case 'o_truong':
        return (
          <g>
            <defs>
              <linearGradient id="rp-tr-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="65%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#fed7aa" />
              </linearGradient>
            </defs>
            <rect width="1200" height="445" fill="url(#rp-tr-sky)" />
            {/* Main school building */}
            <rect x="60" y="128" width="1080" height="317" fill="#fef3c7" stroke="#92400e" strokeWidth="4" />
            <rect x="45" y="108" width="1110" height="28" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="3" />
            {/* Clock tower */}
            <rect x="530" y="44" width="140" height="90" rx="6" fill="#fef3c7" stroke="#92400e" strokeWidth="4" />
            <circle cx="600" cy="88" r="28" fill="#ffffff" stroke="#78350f" strokeWidth="4" />
            <line x1="600" y1="88" x2="600" y2="70" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="600" y1="88" x2="616" y2="94" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />

            {/* Classroom windows row */}
            {[115, 290, 740, 915].map((wx) => (
              <g key={wx}>
                <rect x={wx} y="170" width="140" height="122" rx="6" fill="#7dd3fc" stroke="#78350f" strokeWidth="5" />
                <line x1={wx + 70} y1="170" x2={wx + 70} y2="292" stroke="#78350f" strokeWidth="4" />
                <polygon points={`${wx + 10},176 ${wx + 60},176 ${wx + 15},286 ${wx + 6},286`} fill="#ffffff" opacity="0.32" />
              </g>
            ))}

            {/* Campus bulletin board */}
            <rect x="475" y="218" width="250" height="145" rx="8" fill="#166534" stroke="#78350f" strokeWidth="8" />
            <rect x="495" y="242" width="84" height="58" rx="3" fill="#fef9c3" />
            <rect x="598" y="246" width="106" height="44" rx="3" fill="#fecdd3" />
            <text x="600" y="336" textAnchor="middle" fill="#fef08a" fontSize="22" fontWeight="700">
              努力学习 · HSK
            </text>

            {/* Warm afternoon diagonal sunbeams */}
            <polygon points="0,0 440,0 740,445 120,445" fill="#fef08a" opacity="0.14" />

            {/* Campus paved courtyard */}
            <rect x="0" y="445" width="1200" height="155" fill="#cbd5e1" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#64748b" strokeWidth="5" />
            <g stroke="#94a3b8" strokeWidth="2" opacity="0.55">
              <line x1="0" y1="495" x2="1200" y2="495" />
              <line x1="0" y1="548" x2="1200" y2="548" />
            </g>
          </g>
        );

      case 'quan_mi_cay':
        return (
          <g>
            <defs>
              <linearGradient id="rp-mc-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="60%" stopColor="#1e1b4b" />
                <stop offset="100%" stopColor="#4c1d95" />
              </linearGradient>
            </defs>
            <rect width="1200" height="445" fill="url(#rp-mc-sky)" />
            {/* Night stars */}
            {[110, 260, 440, 760, 930, 1080].map((sx, i) => (
              <circle key={sx} cx={sx} cy={52 + (i % 3) * 28} r="2.5" fill="#fef08a" opacity="0.85" />
            ))}

            {/* Warm street noodle stall structure */}
            <rect x="130" y="155" width="940" height="290" fill="#291b18" stroke="#78350f" strokeWidth="5" />
            {/* Striped warm awning */}
            <path d="M90 158 L1110 158 L1085 215 L115 215 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="4" />
            {[170, 290, 410, 530, 650, 770, 890, 1010].map((ax) => (
              <rect key={ax} x={ax} y="158" width="52" height="57" fill="#fef3c7" opacity="0.9" />
            ))}

            {/* Glowing signboard */}
            <rect x="425" y="74" width="350" height="74" rx="12" fill="#991b1b" stroke="#fbbf24" strokeWidth="5" />
            <text x="600" y="123" textAnchor="middle" fill="#fef08a" fontSize="38" fontWeight="900">
              🔥 麻辣烫 · Mì Cay
            </text>

            {/* Swaying red lanterns */}
            {[180, 360, 840, 1020].map((lx) => (
              <g key={lx} className="rp-lantern-sway">
                <line x1={lx} y1="215" x2={lx} y2="245" stroke="#fbbf24" strokeWidth="3" />
                <ellipse cx={lx} cy="272" rx="24" ry="28" fill="#ef4444" stroke="#fbbf24" strokeWidth="3" />
                <circle cx={lx} cy="272" r="48" fill="#f97316" opacity="0.2" />
                <line x1={lx} y1="300" x2={lx} y2="322" stroke="#fbbf24" strokeWidth="3.5" />
              </g>
            ))}

            {/* Warm serving counter & steaming noodle bowls */}
            <rect x="210" y="335" width="780" height="110" fill="#7c3f1d" stroke="#451a03" strokeWidth="4" />
            <rect x="195" y="325" width="810" height="18" rx="5" fill="#fde68a" stroke="#78350f" strokeWidth="3" />
            {[460, 610, 760].map((bx) => (
              <g key={bx}>
                <path d={`M${bx - 30} 325 Q${bx} 290 ${bx + 30} 325 Z`} fill="#fef2f2" stroke="#991b1b" strokeWidth="3" />
                <g className="rp-steam-rise" stroke="#fef9c3" strokeWidth="3" fill="none" opacity="0.75">
                  <path d={`M${bx - 8} 296 Q${bx - 14} 274 ${bx - 4} 256`} />
                  <path d={`M${bx + 8} 294 Q${bx + 15} 272 ${bx + 6} 254`} />
                </g>
              </g>
            ))}

            {/* Night street pavement with warm neon glow */}
            <rect x="0" y="445" width="1200" height="155" fill="#1e293b" />
            <ellipse cx="600" cy="485" rx="420" ry="32" fill="#f97316" opacity="0.18" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#f59e0b" strokeWidth="4" opacity="0.75" />
          </g>
        );

      case 'o_cho':
        return (
          <g>
            <defs>
              <linearGradient id="rp-cho-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#fef9c3" />
              </linearGradient>
            </defs>
            <rect width="1200" height="445" fill="url(#rp-cho-sky)" />
            {/* Market stall backdrops */}
            <rect x="55" y="160" width="500" height="285" fill="#fff7ed" stroke="#9a3412" strokeWidth="4" />
            <rect x="645" y="160" width="500" height="285" fill="#f0fdf4" stroke="#166534" strokeWidth="4" />

            {/* Striped market awnings */}
            <path d="M30 165 L580 165 L560 226 L50 226 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="4" />
            {[95, 205, 315, 425].map((x) => (
              <rect key={x} x={x} y="165" width="55" height="61" fill="#ffffff" />
            ))}
            <path d="M620 165 L1170 165 L1150 226 L640 226 Z" fill="#16a34a" stroke="#14532d" strokeWidth="4" />
            {[685, 795, 905, 1015].map((x) => (
              <rect key={x} x={x} y="165" width="55" height="61" fill="#fef9c3" />
            ))}

            {/* Hanging price signs */}
            <rect x="190" y="236" width="130" height="42" rx="6" fill="#fef08a" stroke="#b45309" strokeWidth="3" />
            <text x="255" y="264" textAnchor="middle" fill="#991b1b" fontSize="22" fontWeight="800">
              鲜肉 25元
            </text>
            <rect x="850" y="236" width="140" height="42" rx="6" fill="#fef08a" stroke="#15803d" strokeWidth="3" />
            <text x="920" y="264" textAnchor="middle" fill="#166534" fontSize="22" fontWeight="800">
              青菜 8元/斤
            </text>

            {/* Produce & stall counters */}
            <rect x="80" y="330" width="450" height="115" fill="#b45309" stroke="#78350f" strokeWidth="4" />
            <rect x="670" y="330" width="450" height="115" fill="#a16207" stroke="#713f12" strokeWidth="4" />
            {/* Vibrant fruit/veggie piles */}
            {[720, 765, 810, 860, 910, 965, 1015, 1065].map((vx, i) => (
              <circle
                key={vx}
                cx={vx}
                cy="322"
                r="18"
                fill={i % 3 === 0 ? '#22c55e' : i % 3 === 1 ? '#ef4444' : '#f97316'}
                stroke="#14532d"
                strokeWidth="2.5"
              />
            ))}

            {/* Market stone lane */}
            <rect x="0" y="445" width="1200" height="155" fill="#a8a29e" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#57534e" strokeWidth="5" />
          </g>
        );

      case 'tren_xe':
        return (
          <g>
            <defs>
              <linearGradient id="rp-xe-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e3a8a" />
                <stop offset="55%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
              <clipPath id="rp-xe-window-clip">
                <rect x="70" y="74" width="1060" height="276" rx="28" />
              </clipPath>
            </defs>
            {/* Dark cabin shell */}
            <rect width="1200" height="600" fill="#1e293b" />
            {/* Panoramic window sky */}
            <rect x="70" y="74" width="1060" height="276" rx="28" fill="url(#rp-xe-sky)" />

            {/* Continuously scrolling city street outside the moving car */}
            <g clipPath="url(#rp-xe-window-clip)">
              <g className="rp-road-scroll">
                {[0, 1200].map((offset) => (
                  <g key={offset} transform={`translate(${offset}, 0)`}>
                    {/* Distant skyline */}
                    <rect x="40" y="170" width="90" height="180" fill="#312e81" />
                    <rect x="155" y="135" width="110" height="215" fill="#3730a3" />
                    <rect x="295" y="185" width="85" height="165" fill="#4338ca" />
                    <rect x="460" y="150" width="120" height="200" fill="#312e81" />
                    <rect x="650" y="175" width="100" height="175" fill="#3730a3" />
                    <rect x="820" y="140" width="115" height="210" fill="#312e81" />
                    <rect x="990" y="180" width="120" height="170" fill="#4338ca" />
                    {/* Street trees & streetlamps passing by */}
                    {[120, 380, 620, 880, 1120].map((tx) => (
                      <g key={tx}>
                        <rect x={tx - 6} y="255" width="12" height="95" fill="#451a03" />
                        <circle cx={tx} cy="242" r="34" fill="#15803d" />
                        <rect x={tx + 92} y="195" width="6" height="155" fill="#0f172a" />
                        <circle cx={tx + 95} cy="192" r="10" fill="#fef08a" />
                      </g>
                    ))}
                    {/* Asphalt road strip */}
                    <rect x="0" y="324" width="1200" height="28" fill="#334155" />
                    <line x1="0" y1="338" x2="1200" y2="338" stroke="#fef08a" strokeWidth="4" strokeDasharray="36 28" />
                  </g>
                ))}
              </g>
            </g>

            {/* Car window frame & pillars */}
            <rect x="70" y="74" width="1060" height="276" rx="28" fill="none" stroke="#0f172a" strokeWidth="18" />
            <rect x="420" y="74" width="24" height="276" fill="#0f172a" />
            <rect x="780" y="74" width="24" height="276" fill="#0f172a" />

            {/* Hanging lucky taxi charm */}
            <g className="rp-lantern-sway">
              <line x1="250" y1="74" x2="250" y2="128" stroke="#fbbf24" strokeWidth="3" />
              <rect x="234" y="128" width="32" height="32" rx="6" fill="#dc2626" stroke="#fbbf24" strokeWidth="3" />
              <text x="250" y="151" textAnchor="middle" fill="#fef08a" fontSize="18" fontWeight="900">
                福
              </text>
            </g>

            {/* Car interior seats & floor mat */}
            <rect x="0" y="356" width="1200" height="90" fill="#334155" />
            <rect x="0" y="445" width="1200" height="155" fill="#1e293b" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#475569" strokeWidth="5" />
          </g>
        );

      case 'quan_an':
        return (
          <g>
            <defs>
              <linearGradient id="rp-qa-wall" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#451a03" />
                <stop offset="100%" stopColor="#7c2d12" />
              </linearGradient>
              <linearGradient id="rp-qa-night" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="100%" stopColor="#312e81" />
              </linearGradient>
            </defs>
            <rect width="1200" height="445" fill="url(#rp-qa-wall)" />

            {/* Panoramic night skyline window */}
            <g transform={`translate(${farShift * 0.4}, 0)`}>
              <rect x="330" y="76" width="540" height="225" rx="10" fill="url(#rp-qa-night)" stroke="#fbbf24" strokeWidth="7" />
              <rect x="370" y="170" width="60" height="128" fill="#1e293b" />
              <rect x="455" y="136" width="76" height="162" fill="#1e293b" />
              <rect x="570" y="158" width="84" height="140" fill="#1e293b" />
              <rect x="690" y="128" width="68" height="170" fill="#1e293b" />
              <rect x="780" y="172" width="64" height="126" fill="#1e293b" />
              {/* City lights */}
              {[390, 476, 502, 594, 622, 712, 736, 800].map((lx, i) => (
                <rect key={lx} x={lx} y={165 + (i % 3) * 28} width="12" height="14" fill="#fde047" opacity="0.85" />
              ))}
            </g>

            {/* Golden Chinese lanterns */}
            {[170, 450, 750, 1030].map((lx) => (
              <g key={lx} className="rp-lantern-sway">
                <line x1={lx} y1="0" x2={lx} y2="66" stroke="#fbbf24" strokeWidth="3.5" />
                <ellipse cx={lx} cy="100" rx="30" ry="34" fill="#dc2626" stroke="#fbbf24" strokeWidth="3.5" />
                <circle cx={lx} cy="100" r="62" fill="#f59e0b" opacity="0.2" />
              </g>
            ))}

            {/* Round dining tables */}
            {[240, 600, 960].map((tx) => (
              <g key={tx}>
                <ellipse cx={tx} cy="368" rx="115" ry="26" fill="#fef3c7" stroke="#b45309" strokeWidth="4" />
                <path d={`M${tx - 108} 372 L${tx + 108} 372 L${tx + 96} 445 L${tx - 96} 445 Z`} fill="#b91c1c" stroke="#7f1d1d" strokeWidth="3" />
                <circle cx={tx - 24} cy="362" r="14" fill="#ffffff" stroke="#d97706" strokeWidth="2.5" />
                <circle cx={tx + 28} cy="360" r="15" fill="#fef08a" stroke="#d97706" strokeWidth="2.5" />
              </g>
            ))}

            {/* Warm timber restaurant floor */}
            <rect x="0" y="445" width="1200" height="155" fill="#5c2810" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#fbbf24" strokeWidth="4" opacity="0.65" />
          </g>
        );

      case 'khu_vui_choi':
      default:
        return (
          <g>
            <defs>
              <linearGradient id="rp-vc-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#312e81" />
                <stop offset="48%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#fde68a" />
              </linearGradient>
            </defs>
            <rect width="1200" height="445" fill="url(#rp-vc-sky)" />

            {/* Giant slowly spinning Ferris Wheel */}
            <g transform={`translate(${640 + farShift}, 235)`}>
              {/* Support A-frame legs */}
              <line x1="0" y1="0" x2="-92" y2="210" stroke="#1e1b4b" strokeWidth="10" />
              <line x1="0" y1="0" x2="92" y2="210" stroke="#1e1b4b" strokeWidth="10" />
              <g className="rp-ferris-spin">
                <circle cx="0" cy="0" r="148" fill="none" stroke="#fef08a" strokeWidth="7" />
                <circle cx="0" cy="0" r="110" fill="none" stroke="#f472b6" strokeWidth="3.5" opacity="0.7" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const gx = Math.cos(rad) * 148;
                  const gy = Math.sin(rad) * 148;
                  return (
                    <g key={deg}>
                      <line x1="0" y1="0" x2={gx} y2={gy} stroke="#fef3c7" strokeWidth="3" opacity="0.75" />
                      <circle cx={gx} cy={gy} r="14" fill={deg % 90 === 0 ? '#38bdf8' : '#fb7185'} stroke="#ffffff" strokeWidth="2.5" />
                    </g>
                  );
                })}
                <circle cx="0" cy="0" r="16" fill="#fbbf24" stroke="#78350f" strokeWidth="4" />
              </g>
            </g>

            {/* Carnival bunting flags */}
            <path d="M0 78 Q300 132 600 84 Q900 132 1200 78" stroke="#fef08a" strokeWidth="3" fill="none" />
            {[90, 190, 290, 390, 510, 690, 810, 910, 1010, 1110].map((fx, i) => (
              <polygon
                key={fx}
                points={`${fx - 18},92 ${fx + 18},92 ${fx},126`}
                fill={i % 3 === 0 ? '#f43f5e' : i % 3 === 1 ? '#facc15' : '#38bdf8'}
              />
            ))}

            {/* Carnival balloon & snack booth */}
            <rect x="95" y="255" width="220" height="190" rx="8" fill="#fef3c7" stroke="#be123c" strokeWidth="4" />
            <path d="M78 258 L332 258 L315 210 L95 210 Z" fill="#f43f5e" stroke="#881337" strokeWidth="4" />
            <rect x="132" y="294" width="146" height="72" rx="6" fill="#fde68a" stroke="#be123c" strokeWidth="3" />
            {/* Floating balloons */}
            <g className="rp-fx-float">
              <line x1="940" y1="320" x2="960" y2="415" stroke="#ffffff" strokeWidth="2" />
              <line x1="978" y1="296" x2="960" y2="415" stroke="#ffffff" strokeWidth="2" />
              <line x1="1012" y1="326" x2="960" y2="415" stroke="#ffffff" strokeWidth="2" />
              <ellipse cx="940" cy="306" rx="22" ry="26" fill="#fb7185" stroke="#9f1239" strokeWidth="2.5" />
              <ellipse cx="978" cy="282" rx="22" ry="26" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" />
              <ellipse cx="1012" cy="312" rx="22" ry="26" fill="#facc15" stroke="#a16207" strokeWidth="2.5" />
            </g>

            {/* Festival promenade */}
            <rect x="0" y="445" width="1200" height="155" fill="#4c1d95" />
            <line x1="0" y1="445" x2="1200" y2="445" stroke="#fde047" strokeWidth="5" />
          </g>
        );
    }
  };

  return (
    <div
      className={`absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
      >
        {renderSceneContent()}
      </svg>
      {/* Subtle cinematic warm vignette for figure-ground contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(12,16,33,0) 48%, rgba(12,16,33,0.46) 100%)',
        }}
      />
    </div>
  );
};
