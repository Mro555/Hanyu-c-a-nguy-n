import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { HskCurriculum } from '../types/lesson';
import {
  advanceHeadingDeg,
  buildEmbossedGlyphShadow,
  CABIN_DARK_WALL_HEX,
  clampOpenRatio,
  computeCabinLighting,
  computeDragOpenRatio,
  computeNextSceneIndex,
  computeSnapTarget,
  playWindowShadeSound,
  SKY_SCENES,
  SkySceneConfig,
} from '../utils/airplaneWindowEngine';
import {
  computeGyroParallaxTarget,
  computeMouseParallaxTarget,
  HeroParallaxTarget,
  isCard3dFxEnabled,
  needsIosDeviceOrientationPermission,
  subscribeCard3dFxEnabled,
} from '../utils/card3dEffects';
import { isSmoothModeEnabled, subscribeSmoothMode } from '../utils/smoothMode';

interface AirplaneWindowHeroProps {
  curriculum?: HskCurriculum;
  isDark?: boolean;
  isMobileMode?: boolean;
}

interface CloudSeed {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  layer: 0 | 1;
  alpha: number;
}

interface StarSeed {
  x: number;
  y: number;
  r: number;
  phase: number;
  twinkleSpeed: number;
}

interface CityLightSeed {
  x: number;
  y: number;
  r: number;
  warm: boolean;
  phase: number;
}

const CLOUD_SEEDS: readonly CloudSeed[] = [
  { x: 0.08, y: 0.62, w: 0.56, h: 0.16, speed: 0.011, layer: 0, alpha: 0.55 },
  { x: 0.52, y: 0.56, w: 0.62, h: 0.18, speed: 0.009, layer: 0, alpha: 0.48 },
  { x: 0.88, y: 0.68, w: 0.52, h: 0.15, speed: 0.012, layer: 0, alpha: 0.52 },
  { x: 0.22, y: 0.76, w: 0.68, h: 0.22, speed: 0.019, layer: 1, alpha: 0.78 },
  { x: 0.72, y: 0.81, w: 0.64, h: 0.2, speed: 0.022, layer: 1, alpha: 0.72 },
  { x: 0.42, y: 0.42, w: 0.44, h: 0.11, speed: 0.007, layer: 0, alpha: 0.36 },
];

const STAR_SEEDS: readonly StarSeed[] = Array.from({ length: 46 }, (_, i) => ({
  x: ((i * 73.13 + 11) % 97) / 97,
  y: ((i * 41.7 + 7) % 62) / 100,
  r: 0.6 + (i % 3) * 0.45,
  phase: i * 1.37,
  twinkleSpeed: 1.1 + (i % 5) * 0.42,
}));

const CITY_LIGHT_SEEDS: readonly CityLightSeed[] = Array.from(
  { length: 72 },
  (_, i) => {
    const cluster = i % 5;
    const cx = [0.16, 0.35, 0.54, 0.74, 0.88][cluster];
    const spreadX = (((i * 29) % 100) / 100 - 0.5) * 0.28;
    const bandY = 0.72 + (((i * 19) % 100) / 100) * 0.24;
    return {
      x: Math.max(0.03, Math.min(0.97, cx + spreadX)),
      y: bandY,
      r: 0.8 + (i % 4) * 0.45,
      warm: i % 4 !== 0,
      phase: i * 0.91,
    };
  }
);

function drawCloudPuff(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  topColor: string,
  bottomColor: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createLinearGradient(cx, cy - h * 0.7, cx, cy + h * 0.55);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.46, h * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(cx - w * 0.24, cy + h * 0.08, w * 0.32, h * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.25, cy + h * 0.06, w * 0.34, h * 0.35, 0, 0, Math.PI * 2);
  ctx.ellipse(cx - w * 0.08, cy - h * 0.16, w * 0.28, h * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.12, cy - h * 0.12, w * 0.26, h * 0.31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAircraftWing(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  scene: SkySceneConfig
) {
  const bobY = Math.sin(tSec * 1.15) * (h * 0.0085);
  const tilt = Math.sin(tSec * 0.72) * 0.011;

  ctx.save();
  ctx.translate(w * 0.85, h * 0.86 + bobY);
  ctx.rotate(tilt);

  // Subtle wing underside engine nacelle shadow
  ctx.beginPath();
  ctx.ellipse(-w * 0.26, h * 0.055, w * 0.11, h * 0.042, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(10, 10, 16, 0.52)';
  ctx.fill();

  // Main swept wing body
  const wingGrad = ctx.createLinearGradient(-w * 0.64, -h * 0.16, w * 0.18, h * 0.16);
  wingGrad.addColorStop(0, scene.wingHighlightHex);
  wingGrad.addColorStop(0.45, scene.wingBodyHex);
  wingGrad.addColorStop(1, '#181820');

  ctx.beginPath();
  ctx.moveTo(w * 0.22, h * 0.18);
  ctx.lineTo(-w * 0.56, -h * 0.065);
  ctx.lineTo(-w * 0.62, -h * 0.165); // Blended upturned winglet tip
  ctx.lineTo(-w * 0.57, -h * 0.172);
  ctx.lineTo(-w * 0.49, -h * 0.088);
  ctx.lineTo(w * 0.25, h * 0.045);
  ctx.closePath();
  ctx.fillStyle = wingGrad;
  ctx.fill();

  // Leading-edge specular rim catching sky light
  ctx.beginPath();
  ctx.moveTo(w * 0.22, h * 0.055);
  ctx.lineTo(-w * 0.495, -h * 0.088);
  ctx.lineTo(-w * 0.575, -h * 0.17);
  ctx.strokeStyle = scene.wingHighlightHex;
  ctx.globalAlpha = 0.82;
  ctx.lineWidth = Math.max(1.2, w * 0.008);
  ctx.stroke();

  // Subtle aerodynamic flap seam line
  ctx.beginPath();
  ctx.moveTo(w * 0.12, h * 0.115);
  ctx.lineTo(-w * 0.44, -h * 0.045);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = Math.max(0.8, w * 0.004);
  ctx.stroke();

  // Anti-collision wingtip navigation strobe pulse
  const pulse = Math.pow(Math.max(0, Math.sin(tSec * 2.7)), 14);
  const navX = -w * 0.6;
  const navY = -h * 0.165;
  ctx.globalAlpha = 0.55 + pulse * 0.45;
  ctx.fillStyle = pulse > 0.45 ? '#ffffff' : '#ff5263';
  ctx.beginPath();
  ctx.arc(navX, navY, Math.max(1.4, w * 0.009) * (1 + pulse * 0.8), 0, Math.PI * 2);
  ctx.fill();

  if (pulse > 0.2) {
    const strobe = ctx.createRadialGradient(navX, navY, 0, navX, navY, w * 0.06);
    strobe.addColorStop(0, `rgba(255, 240, 245, ${0.7 * pulse})`);
    strobe.addColorStop(1, 'rgba(255, 110, 130, 0)');
    ctx.fillStyle = strobe;
    ctx.beginPath();
    ctx.arc(navX, navY, w * 0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function renderSkySceneToCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  tSec: number,
  scene: SkySceneConfig
) {
  ctx.clearRect(0, 0, w, h);

  switch (scene.id) {
    case 'pastel-dawn': {
      // 1. Bình minh Hồng Pastel
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#4f4673');
      sky.addColorStop(0.32, '#9a6d99');
      sky.addColorStop(0.62, '#e6a1b5');
      sky.addColorStop(0.84, '#f9c7b6');
      sky.addColorStop(1, '#ffe4cf');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Soft warm dawn sun glow on horizon
      const sunX = w * 0.36;
      const sunY = h * 0.64;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, w * 0.02, sunX, sunY, w * 0.58);
      sunGlow.addColorStop(0, 'rgba(255, 245, 230, 0.92)');
      sunGlow.addColorStop(0.28, 'rgba(255, 197, 178, 0.55)');
      sunGlow.addColorStop(1, 'rgba(255, 180, 198, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, w, h);

      for (const c of CLOUD_SEEDS) {
        const px = (((c.x + tSec * c.speed) % 1.45) - 0.22) * w;
        const py = c.y * h;
        drawCloudPuff(
          ctx,
          px,
          py,
          c.w * w,
          c.h * h,
          c.layer === 1 ? '#fff0ec' : '#ffd5de',
          c.layer === 1 ? '#d88ea6' : '#a97496',
          c.alpha
        );
      }
      break;
    }

    case 'blue-clouds': {
      // 2. Bầu trời Xanh Mây Trắng
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#103b73');
      sky.addColorStop(0.42, '#246ab3');
      sky.addColorStop(0.75, '#68b0e8');
      sky.addColorStop(1, '#c8e6fb');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Crisp upper altitude solar glare
      const glare = ctx.createRadialGradient(w * 0.24, h * 0.16, 2, w * 0.24, h * 0.16, w * 0.55);
      glare.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
      glare.addColorStop(0.35, 'rgba(205, 236, 255, 0.22)');
      glare.addColorStop(1, 'rgba(205, 236, 255, 0)');
      ctx.fillStyle = glare;
      ctx.fillRect(0, 0, w, h);

      for (const c of CLOUD_SEEDS) {
        const px = (((c.x + tSec * c.speed * 1.15) % 1.45) - 0.22) * w;
        const py = (c.y + 0.02) * h;
        drawCloudPuff(
          ctx,
          px,
          py,
          c.w * w * 1.08,
          c.h * h * 1.05,
          '#ffffff',
          c.layer === 1 ? '#b8d3ea' : '#8eb3d6',
          c.alpha + 0.12
        );
      }
      break;
    }

    case 'golden-sunset': {
      // 3. Hoàng hôn Vàng Rực
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#2a223b');
      sky.addColorStop(0.3, '#7b3e42');
      sky.addColorStop(0.6, '#d97634');
      sky.addColorStop(0.84, '#f8b948');
      sky.addColorStop(1, '#ffdf88');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Radiant setting sun disc + corona
      const sunX = w * 0.44;
      const sunY = h * 0.54;
      const corona = ctx.createRadialGradient(sunX, sunY, w * 0.03, sunX, sunY, w * 0.62);
      corona.addColorStop(0, 'rgba(255, 250, 224, 1)');
      corona.addColorStop(0.16, 'rgba(255, 212, 102, 0.92)');
      corona.addColorStop(0.45, 'rgba(242, 133, 46, 0.42)');
      corona.addColorStop(1, 'rgba(210, 90, 30, 0)');
      ctx.fillStyle = corona;
      ctx.fillRect(0, 0, w, h);

      ctx.beginPath();
      ctx.arc(sunX, sunY, w * 0.105, 0, Math.PI * 2);
      ctx.fillStyle = '#fff6d1';
      ctx.fill();

      for (const c of CLOUD_SEEDS) {
        const px = (((c.x + tSec * c.speed * 0.9) % 1.45) - 0.22) * w;
        const py = (c.y + 0.05) * h;
        drawCloudPuff(
          ctx,
          px,
          py,
          c.w * w * 1.1,
          c.h * h,
          c.layer === 1 ? '#ffd884' : '#f5a957',
          c.layer === 1 ? '#8a3e28' : '#632a2c',
          c.alpha + 0.08
        );
      }
      break;
    }

    case 'aurora-night': {
      // 4. Cực quang Tím Xanh (Aurora)
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#070817');
      sky.addColorStop(0.42, '#13163b');
      sky.addColorStop(0.78, '#231f54');
      sky.addColorStop(1, '#121833');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Twinkling polar starfield
      for (const st of STAR_SEEDS) {
        const tw = 0.38 + 0.62 * (0.5 + 0.5 * Math.sin(tSec * st.twinkleSpeed + st.phase));
        ctx.fillStyle = `rgba(235, 244, 255, ${tw.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flowing aurora curtains
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const bands = [
        { yBase: 0.32, amp: 0.075, freq: 2.3, speed: 0.55, top: 'rgba(168, 85, 247, 0)', mid: 'rgba(139, 92, 246, 0.55)', bot: 'rgba(45, 212, 191, 0.72)' },
        { yBase: 0.45, amp: 0.065, freq: 3.1, speed: -0.42, top: 'rgba(56, 189, 248, 0)', mid: 'rgba(52, 211, 153, 0.62)', bot: 'rgba(168, 85, 247, 0.52)' },
      ];
      for (const b of bands) {
        const ribbonGrad = ctx.createLinearGradient(0, h * (b.yBase - 0.2), 0, h * (b.yBase + 0.24));
        ribbonGrad.addColorStop(0, b.top);
        ribbonGrad.addColorStop(0.45, b.mid);
        ribbonGrad.addColorStop(0.82, b.bot);
        ribbonGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');

        ctx.beginPath();
        ctx.moveTo(0, h * (b.yBase + 0.25));
        for (let step = 0; step <= 24; step++) {
          const u = step / 24;
          const x = u * w;
          const wave =
            Math.sin(u * Math.PI * b.freq + tSec * b.speed) * h * b.amp +
            Math.cos(u * Math.PI * 1.6 - tSec * 0.35) * h * 0.025;
          ctx.lineTo(x, h * b.yBase + wave);
        }
        ctx.lineTo(w, h * (b.yBase + 0.28));
        ctx.closePath();
        ctx.fillStyle = ribbonGrad;
        ctx.fill();
      }
      ctx.restore();

      // Low horizon night cloud haze
      const haze = ctx.createLinearGradient(0, h * 0.72, 0, h);
      haze.addColorStop(0, 'rgba(20, 24, 54, 0)');
      haze.addColorStop(1, 'rgba(10, 12, 28, 0.92)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      break;
    }

    case 'city-twilight': {
      // 5. Đêm Đô thị Rực Đèn
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, '#17112b');
      sky.addColorStop(0.38, '#542341');
      sky.addColorStop(0.72, '#b9484b');
      sky.addColorStop(1, '#f08650');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h * 0.74);

      // Dark curved Earth & city sprawl below
      ctx.fillStyle = '#0e0b16';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.71);
      ctx.quadraticCurveTo(w * 0.5, h * 0.66, w, h * 0.72);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Distant warm urban glow pockets
      for (const gx of [0.22, 0.52, 0.78]) {
        const glow = ctx.createRadialGradient(w * gx, h * 0.83, 1, w * gx, h * 0.83, w * 0.24);
        glow.addColorStop(0, 'rgba(255, 178, 86, 0.32)');
        glow.addColorStop(1, 'rgba(255, 120, 60, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, h * 0.66, w, h * 0.34);
      }

      // Sparkling golden & coral city lights gliding gently beneath
      for (const pt of CITY_LIGHT_SEEDS) {
        const driftX = (((pt.x - tSec * 0.008) % 1) + 1) % 1;
        const flicker = 0.52 + 0.48 * Math.sin(tSec * 2.1 + pt.phase);
        ctx.fillStyle = pt.warm
          ? `rgba(255, 214, 130, ${flicker.toFixed(2)})`
          : `rgba(255, 138, 120, ${flicker.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(driftX * w, pt.y * h, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'sunbeam-clouds': {
      // 6. Tia Nắng Xuyên Mây Chiều
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#271e26');
      sky.addColorStop(0.34, '#5a3a37');
      sky.addColorStop(0.68, '#a66242');
      sky.addColorStop(1, '#e8a878');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Diagonal volumetric god rays sweeping softly
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rayOriginX = w * 0.22;
      const rayOriginY = -h * 0.08;
      const rays = [
        { angle: 0.42, spread: 0.085, alpha: 0.34 },
        { angle: 0.62, spread: 0.11, alpha: 0.42 },
        { angle: 0.84, spread: 0.095, alpha: 0.3 },
        { angle: 1.04, spread: 0.075, alpha: 0.24 },
      ];
      for (let i = 0; i < rays.length; i++) {
        const ray = rays[i];
        const sway = Math.sin(tSec * 0.45 + i * 1.4) * 0.025;
        const a1 = ray.angle + sway - ray.spread * 0.5;
        const a2 = ray.angle + sway + ray.spread * 0.5;
        const len = Math.max(w, h) * 1.5;

        const rGrad = ctx.createLinearGradient(
          rayOriginX,
          rayOriginY,
          rayOriginX + Math.cos(ray.angle) * len * 0.72,
          rayOriginY + Math.sin(ray.angle) * len * 0.72
        );
        rGrad.addColorStop(0, `rgba(255, 224, 178, ${ray.alpha})`);
        rGrad.addColorStop(0.55, `rgba(245, 166, 108, ${ray.alpha * 0.55})`);
        rGrad.addColorStop(1, 'rgba(245, 166, 108, 0)');

        ctx.beginPath();
        ctx.moveTo(rayOriginX, rayOriginY);
        ctx.lineTo(rayOriginX + Math.cos(a1) * len, rayOriginY + Math.sin(a1) * len);
        ctx.lineTo(rayOriginX + Math.cos(a2) * len, rayOriginY + Math.sin(a2) * len);
        ctx.closePath();
        ctx.fillStyle = rGrad;
        ctx.fill();
      }
      ctx.restore();

      // Dramatic dark upper clouds & amber-rimmed lower clouds
      for (const c of CLOUD_SEEDS) {
        const px = (((c.x + tSec * c.speed * 0.85) % 1.45) - 0.22) * w;
        const py = c.layer === 0 ? c.y * h * 0.58 : c.y * h * 1.02;
        drawCloudPuff(
          ctx,
          px,
          py,
          c.w * w * 1.12,
          c.h * h,
          c.layer === 0 ? '#5c3f3d' : '#f2b885',
          c.layer === 0 ? '#2b1c22' : '#734232',
          c.alpha + 0.14
        );
      }
      break;
    }
  }

  // Subtle upper sky depth vignette
  const topVignette = ctx.createLinearGradient(0, 0, 0, h * 0.26);
  topVignette.addColorStop(0, 'rgba(0, 0, 0, 0.28)');
  topVignette.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = topVignette;
  ctx.fillRect(0, 0, w, h * 0.26);

  // Foreground bobbing aircraft wing
  drawAircraftWing(ctx, w, h, tSec, scene);
}

export function AirplaneWindowHero({
  curriculum = 'hsk3',
  isMobileMode = false,
}: AirplaneWindowHeroProps) {
  const [sceneIndex, setSceneIndex] = useState<number>(0);
  const [openRatio, setOpenRatio] = useState<number>(1);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [headingDeg, setHeadingDeg] = useState<number>(270);
  const [isInView, setIsInView] = useState<boolean>(true);
  const [isPageVisible, setIsPageVisible] = useState<boolean>(true);
  const [card3dFxEnabled, setCard3dFxEnabled] = useState<boolean>(() =>
    isCard3dFxEnabled()
  );
  const [smoothMode, setSmoothMode] = useState<boolean>(() => isSmoothModeEnabled());
  const [needsIosGyroPerm, setNeedsIosGyroPerm] = useState<boolean>(() =>
    needsIosDeviceOrientationPermission()
  );
  const [gyroPermissionGranted, setGyroPermissionGranted] = useState<boolean>(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const windowFrameRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const skyParallaxRef = useRef<HTMLDivElement | null>(null);
  const hanParallaxRef = useRef<HTMLSpanElement | null>(null);
  const yuParallaxRef = useRef<HTMLSpanElement | null>(null);
  const parallaxTargetRef = useRef<HeroParallaxTarget>({
    skyX: 0,
    skyY: 0,
    textX: 0,
    textY: 0,
  });
  const parallaxCurrentRef = useRef<HeroParallaxTarget>({
    skyX: 0,
    skyY: 0,
    textX: 0,
    textY: 0,
  });

  const openRatioRef = useRef<number>(1);
  const springRafRef = useRef<number | null>(null);
  const cycleTimerRef = useRef<number | null>(null);
  const isAnimatingCycleRef = useRef<boolean>(false);
  const armedForSceneAdvanceRef = useRef<boolean>(false);

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startY: number;
    startOpenRatio: number;
    lastY: number;
    lastTime: number;
    velocityY: number;
    movedPx: number;
  }>({
    active: false,
    pointerId: -1,
    startY: 0,
    startOpenRatio: 1,
    lastY: 0,
    lastTime: 0,
    velocityY: 0,
    movedPx: 0,
  });

  const activeScene = SKY_SCENES[sceneIndex] ?? SKY_SCENES[0];
  const nextScene = SKY_SCENES[computeNextSceneIndex(sceneIndex)] ?? SKY_SCENES[0];

  const syncOpenRatio = useCallback((nextValue: number) => {
    const clamped = clampOpenRatio(nextValue);
    openRatioRef.current = clamped;
    setOpenRatio(clamped);
  }, []);

  const cancelAnimations = useCallback(() => {
    if (springRafRef.current !== null) {
      window.cancelAnimationFrame(springRafRef.current);
      springRafRef.current = null;
    }
    if (cycleTimerRef.current !== null) {
      window.clearTimeout(cycleTimerRef.current);
      cycleTimerRef.current = null;
    }
    isAnimatingCycleRef.current = false;
  }, []);

  /**
   * Spring-eased animation for openRatio (60fps smooth physical shade settle).
   */
  const animateShadeTo = useCallback(
    (target: number, onDone?: () => void) => {
      if (springRafRef.current !== null) {
        window.cancelAnimationFrame(springRafRef.current);
        springRafRef.current = null;
      }

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        syncOpenRatio(target);
        onDone?.();
        return;
      }

      const from = openRatioRef.current;
      const distance = Math.abs(target - from);
      if (distance < 0.005) {
        syncOpenRatio(target);
        onDone?.();
        return;
      }

      const durationMs = Math.max(180, Math.round(330 * Math.pow(distance, 0.55)));
      const startTime = performance.now();

      const tick = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        // Smooth physical critically-damped spring curve (100% stable at any FPS)
        const eased =
          progress >= 1
            ? 1
            : 1 - Math.exp(-6.8 * progress) * (1 + 4.2 * progress * (1 - progress));
        const nextVal = from + (target - from) * eased;
        syncOpenRatio(nextVal);

        if (progress >= 1) {
          syncOpenRatio(target);
          springRafRef.current = null;
          onDone?.();
          return;
        }
        springRafRef.current = window.requestAnimationFrame(tick);
      };

      springRafRef.current = window.requestAnimationFrame(tick);
    },
    [syncOpenRatio]
  );

  /**
   * Pull the shade button / tap action:
   * - If open: slides smoothly down to 0 (dark cabin + next-scene slit glow),
   *   advances to next sky scene, then springs back open to 1!
   * - If already closed (or mid-close): immediately advances scene & springs open to 1.
   */
  const handleCycleShade = useCallback(() => {
    const wasClosing = isAnimatingCycleRef.current;
    cancelAnimations();

    if (wasClosing || openRatioRef.current <= 0.25) {
      armedForSceneAdvanceRef.current = false;
      setSceneIndex((prev) => computeNextSceneIndex(prev));
      playWindowShadeSound('open', 0.24);
      animateShadeTo(1);
      return;
    }

    isAnimatingCycleRef.current = true;
    playWindowShadeSound('close', 0.2);
    animateShadeTo(0, () => {
      armedForSceneAdvanceRef.current = false;
      cycleTimerRef.current = window.setTimeout(() => {
        isAnimatingCycleRef.current = false;
        setSceneIndex((prev) => computeNextSceneIndex(prev));
        playWindowShadeSound('open', 0.25);
        animateShadeTo(1);
      }, 120);
    });
  }, [animateShadeTo, cancelAnimations]);

  // Pointer drag handlers for physical Y-axis shade dragging
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    cancelAnimations();
    e.currentTarget.setPointerCapture(e.pointerId);

    const now = performance.now();
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      startOpenRatio: openRatioRef.current,
      lastY: e.clientY,
      lastTime: now,
      velocityY: 0,
      movedPx: 0,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const now = performance.now();
    const dtMs = Math.max(4, now - drag.lastTime);
    const dyStep = e.clientY - drag.lastY;
    drag.velocityY = drag.velocityY * 0.4 + (dyStep / dtMs) * 0.6;
    drag.lastY = e.clientY;
    drag.lastTime = now;
    drag.movedPx = Math.max(drag.movedPx, Math.abs(e.clientY - drag.startY));

    const winHeight = windowFrameRef.current?.getBoundingClientRect().height || 220;
    const totalDeltaY = e.clientY - drag.startY;
    const nextOpen = computeDragOpenRatio(drag.startOpenRatio, totalDeltaY, winHeight);

    // If user drags shade fully shut, arm scene change for when they pull it back open
    if (nextOpen <= 0.05) {
      armedForSceneAdvanceRef.current = true;
    } else if (armedForSceneAdvanceRef.current && nextOpen >= 0.14) {
      armedForSceneAdvanceRef.current = false;
      setSceneIndex((prev) => computeNextSceneIndex(prev));
      playWindowShadeSound('open', 0.18);
    }

    syncOpenRatio(nextOpen);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    drag.active = false;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore release errors
    }

    // Short click/tap on the window triggers the full smooth pull-and-reveal cycle
    if (drag.movedPx < 7) {
      handleCycleShade();
      return;
    }

    const snap = computeSnapTarget(openRatioRef.current, drag.velocityY);
    if (snap.targetOpen === 0) {
      armedForSceneAdvanceRef.current = true;
      playWindowShadeSound('close', 0.18);
      animateShadeTo(0);
    } else {
      if (armedForSceneAdvanceRef.current) {
        armedForSceneAdvanceRef.current = false;
        setSceneIndex((prev) => computeNextSceneIndex(prev));
      }
      playWindowShadeSound('open', 0.22);
      animateShadeTo(1);
    }
  };

  const handleWindowKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCycleShade();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      cancelAnimations();
      const next = clampOpenRatio(openRatioRef.current - 0.25);
      if (next <= 0.05) armedForSceneAdvanceRef.current = true;
      playWindowShadeSound('close', 0.15);
      animateShadeTo(next);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      cancelAnimations();
      if (armedForSceneAdvanceRef.current && openRatioRef.current <= 0.05) {
        armedForSceneAdvanceRef.current = false;
        setSceneIndex((prev) => computeNextSceneIndex(prev));
      }
      playWindowShadeSound('open', 0.15);
      animateShadeTo(clampOpenRatio(openRatioRef.current + 0.25));
    }
  };

  // Visibility & intersection observers so animation pauses cleanly off-screen / hidden tabs
  useEffect(() => {
    const handleVisibility = () => {
      setIsPageVisible(!document.hidden);
    };
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        setIsInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Gentle Heading degree increment (pauses when tab hidden or out of view)
  useEffect(() => {
    if (!isPageVisible || !isInView) return;
    const id = window.setInterval(() => {
      setHeadingDeg((prev) => advanceHeadingDeg(prev, 1));
    }, 1500);
    return () => window.clearInterval(id);
  }, [isPageVisible, isInView]);

  // Cleanup spring/cycle timers on unmount
  useEffect(() => cancelAnimations, [cancelAnimations]);

  // Subscribe to global `✨ Hiệu ứng 3D & Ánh sáng thẻ` toggle & Smooth Mode
  useEffect(() => {
    setCard3dFxEnabled(isCard3dFxEnabled());
    setSmoothMode(isSmoothModeEnabled());
    setNeedsIosGyroPerm(needsIosDeviceOrientationPermission());
    const unsub3d = subscribeCard3dFxEnabled(setCard3dFxEnabled);
    const unsubSmooth = subscribeSmoothMode(setSmoothMode);
    return () => {
      unsub3d();
      unsubSmooth();
    };
  }, []);

  // iOS Safari explicit DeviceOrientation permission handler
  const handleRequestIosGyroPermission = useCallback(async () => {
    try {
      const ctor = (
        window as unknown as {
          DeviceOrientationEvent?: { requestPermission?: () => Promise<string> };
        }
      ).DeviceOrientationEvent;
      if (ctor && typeof ctor.requestPermission === 'function') {
        const res = await ctor.requestPermission();
        if (res === 'granted') {
          setGyroPermissionGranted(true);
        }
      } else {
        setGyroPermissionGranted(true);
      }
    } catch {
      // Gracefully ignore denied / unsupported permission calls
    }
  }, []);

  // Effect #4: Gyroscope (Android auto / iOS after permission) + Desktop Mouse 3D Parallax
  // Auto-pauses when tab is hidden, scrolled out of view, disabled in Settings, or reduced motion
  useEffect(() => {
    const resetParallaxTransforms = () => {
      parallaxTargetRef.current = { skyX: 0, skyY: 0, textX: 0, textY: 0 };
      parallaxCurrentRef.current = { skyX: 0, skyY: 0, textX: 0, textY: 0 };
      if (skyParallaxRef.current) {
        skyParallaxRef.current.style.transform = 'translate3d(0px, 0px, 0) scale(1.12)';
      }
      if (hanParallaxRef.current) {
        hanParallaxRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      }
      if (yuParallaxRef.current) {
        yuParallaxRef.current.style.transform = 'translate3d(0px, 0px, 0)';
      }
    };

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!card3dFxEnabled || !isPageVisible || !isInView || prefersReduced) {
      resetParallaxTransforms();
      return;
    }

    let parallaxRafId: number | null = null;
    const LERP_FACTOR = 0.11;

    const tickParallax = () => {
      parallaxRafId = null;
      const cur = parallaxCurrentRef.current;
      const tgt = parallaxTargetRef.current;

      cur.skyX += (tgt.skyX - cur.skyX) * LERP_FACTOR;
      cur.skyY += (tgt.skyY - cur.skyY) * LERP_FACTOR;
      cur.textX += (tgt.textX - cur.textX) * LERP_FACTOR;
      cur.textY += (tgt.textY - cur.textY) * LERP_FACTOR;

      if (skyParallaxRef.current) {
        skyParallaxRef.current.style.transform = `translate3d(${cur.skyX.toFixed(2)}px, ${cur.skyY.toFixed(2)}px, 0) scale(1.12)`;
      }
      if (hanParallaxRef.current) {
        hanParallaxRef.current.style.transform = `translate3d(${cur.textX.toFixed(2)}px, ${cur.textY.toFixed(2)}px, 0)`;
      }
      if (yuParallaxRef.current) {
        yuParallaxRef.current.style.transform = `translate3d(${cur.textX.toFixed(2)}px, ${cur.textY.toFixed(2)}px, 0)`;
      }

      const delta =
        Math.abs(tgt.skyX - cur.skyX) +
        Math.abs(tgt.skyY - cur.skyY) +
        Math.abs(tgt.textX - cur.textX) +
        Math.abs(tgt.textY - cur.textY);

      if (delta > 0.08) {
        parallaxRafId = window.requestAnimationFrame(tickParallax);
      }
    };

    const scheduleParallax = () => {
      if (parallaxRafId === null) {
        parallaxRafId = window.requestAnimationFrame(tickParallax);
      }
    };

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null && e.beta === null) return;
      parallaxTargetRef.current = computeGyroParallaxTarget(e.gamma, e.beta);
      scheduleParallax();
    };

    const heroEl = heroRef.current;
    const onHeroPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !heroEl) return;
      const rect = heroEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      parallaxTargetRef.current = computeMouseParallaxTarget(normX, normY);
      scheduleParallax();
    };

    const onHeroPointerLeave = () => {
      parallaxTargetRef.current = { skyX: 0, skyY: 0, textX: 0, textY: 0 };
      scheduleParallax();
    };

    const canListenGyro = !needsIosGyroPerm || gyroPermissionGranted;
    if (canListenGyro && typeof window !== 'undefined') {
      window.addEventListener('deviceorientation', onDeviceOrientation, {
        passive: true,
      });
    }
    if (heroEl) {
      heroEl.addEventListener('pointermove', onHeroPointerMove, { passive: true });
      heroEl.addEventListener('pointerleave', onHeroPointerLeave, { passive: true });
    }

    return () => {
      if (parallaxRafId !== null) window.cancelAnimationFrame(parallaxRafId);
      if (canListenGyro && typeof window !== 'undefined') {
        window.removeEventListener('deviceorientation', onDeviceOrientation);
      }
      if (heroEl) {
        heroEl.removeEventListener('pointermove', onHeroPointerMove);
        heroEl.removeEventListener('pointerleave', onHeroPointerLeave);
      }
    };
  }, [card3dFxEnabled, isPageVisible, isInView, needsIosGyroPerm, gyroPermissionGranted]);

  // 60fps Canvas Sky + Wing animation loop (auto-pauses when hidden/offscreen/reduced-motion)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId: number | null = null;
    const startMs = performance.now();

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(120, Math.round(rect.width * dpr));
      const targetH = Math.max(160, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: rect.width || 180, h: rect.height || 240 };
    };

    const drawFrame = (nowMs: number) => {
      const { w, h } = syncCanvasSize();
      const tSec = prefersReduced || smoothMode ? 1.8 : (nowMs - startMs) / 1000;
      renderSkySceneToCanvas(ctx, w, h, tSec, activeScene);
    };

    // Always paint immediately so scene swaps render on frame 0
    drawFrame(performance.now());

    if (!isPageVisible || !isInView || prefersReduced || smoothMode) {
      return;
    }

    const loop = (nowMs: number) => {
      drawFrame(nowMs);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [activeScene, isPageVisible, isInView, isExpanded, isMobileMode, smoothMode]);

  const lighting = useMemo(() => computeCabinLighting(openRatio), [openRatio]);

  const leftGlyphShadow = useMemo(
    () => buildEmbossedGlyphShadow('left', openRatio, activeScene),
    [openRatio, activeScene]
  );

  const rightGlyphShadow = useMemo(
    () => buildEmbossedGlyphShadow('right', openRatio, activeScene),
    [openRatio, activeScene]
  );

  // Subtle sculpted cabin face tone for 汉 & 语 that brightens smoothly with openRatio
  const glyphFaceColor = useMemo(() => {
    const [sr, sg, sb] = activeScene.spillRgb;
    const baseR = 39;
    const baseG = 34;
    const baseB = 38;
    const mix = openRatio * 0.42;
    const r = Math.round(baseR + (sr - baseR) * mix);
    const g = Math.round(baseG + (sg - baseG) * mix);
    const b = Math.round(baseB + (sb - baseB) * mix);
    return `rgb(${r}, ${g}, ${b})`;
  }, [activeScene, openRatio]);

  const [spillR, spillG, spillB] = activeScene.spillRgb;
  const [nextR, nextG, nextB] = nextScene.spillRgb;
  const [nextRimR, nextRimG, nextRimB] = nextScene.rimRgb;

  const targetCurriculumLabel = curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3';
  const compactHeightClass = isMobileMode
    ? isExpanded
      ? 'h-[450px]'
      : 'h-[345px]'
    : isExpanded
      ? 'h-[530px]'
      : 'h-[365px] sm:h-[385px]';

  return (
    <section
      ref={heroRef}
      data-testid="airplane-window-hero"
      data-scene-id={activeScene.id}
      data-scene-index={sceneIndex}
      data-open-ratio={openRatio.toFixed(2)}
      data-expanded={isExpanded ? 'true' : 'false'}
      aria-label="Cửa sổ máy bay tương tác Sảnh chờ 汉语 của Nguyên"
      className={`relative w-full overflow-hidden rounded-[26px] border border-white/10 shadow-[0_22px_54px_-22px_rgba(12,10,16,0.65)] select-none transition-[height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${compactHeightClass}`}
      style={{ backgroundColor: CABIN_DARK_WALL_HEX }}
    >
      {/* 1. Matte Cabin Bulkhead Texture & Subtle Fuselage Rib Lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, rgba(255,255,255,0.035) 0%, rgba(0,0,0,0.42) 85%), repeating-linear-gradient(90deg, rgba(255,255,255,0.014) 0px, rgba(255,255,255,0.014) 1px, transparent 1px, transparent 148px)',
        }}
      />

      {/* 2. Dynamic Elliptical Wall Light Spill Radiating from the Central Window */}
      <div
        aria-hidden="true"
        data-testid="airplane-wall-light"
        className="pointer-events-none absolute inset-0 transition-opacity duration-150"
        style={{
          opacity: lighting.wallSpillOpacity,
          background: `radial-gradient(ellipse ${54 + openRatio * 24}% ${62 + openRatio * 26}% at 50% 49%, rgba(${spillR}, ${spillG}, ${spillB}, 0.88) 0%, rgba(${spillR}, ${spillG}, ${spillB}, 0.44) 36%, rgba(${spillR}, ${spillG}, ${spillB}, 0.14) 64%, rgba(28, 24, 27, 0) 94%)`,
        }}
      />

      {/* Secondary Ambient Cabin Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: lighting.outerWashOpacity,
          background: `radial-gradient(circle at 50% 50%, ${activeScene.wallOuterHex} 0%, transparent 78%)`,
        }}
      />

      {/* Closed-Shade Next-Scene Slit Leak Halo on Cabin Wall */}
      {lighting.closedSlitGlowOpacity > 0.02 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: lighting.closedSlitGlowOpacity * 0.45,
            background: `radial-gradient(ellipse 32% 16% at 50% 68%, rgba(${nextR}, ${nextG}, ${nextB}, 0.72) 0%, transparent 72%)`,
          }}
        />
      )}

      {/* Subtle Bottom Scrim for Crisp Telemetry & Slogan Legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/58 via-black/22 to-transparent"
      />

      {/* 3. Top Header Row: Quiet Scene Indicator + Expand/Collapse Button */}
      <div className="relative z-20 flex items-start sm:items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-6 pt-3.5 sm:pt-4">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-white/80 tracking-wide min-w-0 pt-1 sm:pt-0">
          <span className="font-mono tabular-nums text-white/60 shrink-0">
            0{sceneIndex + 1} / 0{SKY_SCENES.length}
          </span>
          <span aria-hidden="true" className="text-white/35">
            ·
          </span>
          <span
            data-testid="airplane-scene-name"
            className="truncate text-white/92 font-bold"
          >
            {activeScene.nameVn}
          </span>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-end sm:items-center gap-1.5 sm:gap-2 shrink-0">
          {card3dFxEnabled && needsIosGyroPerm && !gyroPermissionGranted && (
            <button
              type="button"
              data-testid="hero-gyro-permission-btn"
              onClick={handleRequestIosGyroPermission}
              className="inline-flex items-center gap-1 px-2.5 py-1 sm:py-1.5 rounded-full bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-300/40 text-[11px] sm:text-xs font-bold text-emerald-100 backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span aria-hidden="true">📱</span>
              <span>Bật 3D nghiêng</span>
            </button>
          )}
          <button
            type="button"
            data-testid="airplane-hero-expand-btn"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/35 hover:bg-black/55 border border-white/15 text-[11px] sm:text-xs font-bold text-white/90 backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isExpanded ? (
              <>
                <Minimize2 className="w-3.5 h-3.5 shrink-0" />
                <span>Thu gọn</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                <span>Phóng to</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4. Centerpiece: Giant 3D Embossed 汉 + 3D Oval Airplane Window + 语 */}
      <div className="absolute inset-0 z-10 flex items-center justify-center px-3 sm:px-8 pointer-events-none">
        <div className="flex items-center justify-center gap-3 sm:gap-8 md:gap-12 lg:gap-16 -translate-y-2 sm:-translate-y-1">
          {/* Left 3D Embossed Hanzi: 汉 (Parallax foreground layer ±4px opposite sky) */}
          <span
            ref={hanParallaxRef}
            aria-hidden="true"
            data-testid="airplane-embossed-han"
            className={`font-cn font-black leading-none select-none will-change-transform ${
              isMobileMode
                ? 'text-[5.2rem]'
                : isExpanded
                  ? 'text-[5.8rem] sm:text-[9.5rem] md:text-[11.5rem]'
                  : 'text-[4.8rem] sm:text-[7.8rem] md:text-[9.4rem]'
            }`}
            style={{
              color: glyphFaceColor,
              textShadow: leftGlyphShadow,
              filter: `drop-shadow(${-Math.round(3 + openRatio * 6)}px ${Math.round(4 + openRatio * 5)}px ${Math.round(6 + openRatio * 10)}px rgba(0,0,0,0.42))`,
            }}
          >
            汉
          </span>

          {/* Central 3D Recessed Oval Airplane Window Frame */}
          <div
            ref={windowFrameRef}
            role="slider"
            tabIndex={0}
            aria-label="Rèm cửa sổ máy bay — kéo lên xuống hoặc bấm để đổi khung cảnh bầu trời"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(openRatio * 100)}
            aria-valuetext={`${activeScene.nameVn}, rèm mở ${Math.round(openRatio * 100)}%`}
            data-testid="airplane-window-frame"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onKeyDown={handleWindowKeyDown}
            className={`group pointer-events-auto relative shrink-0 touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/90 focus-visible:ring-offset-4 focus-visible:ring-offset-[#1c181b] transition-all duration-500 ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${
              isMobileMode
                ? isExpanded
                  ? 'w-[144px] h-[214px] rounded-[72px]'
                  : 'w-[122px] h-[176px] rounded-[62px]'
                : isExpanded
                  ? 'w-[196px] h-[292px] sm:w-[228px] sm:h-[336px] rounded-[114px]'
                  : 'w-[136px] h-[196px] sm:w-[162px] sm:h-[234px] md:w-[176px] md:h-[252px] rounded-[88px]'
            }`}
            style={{
              // Molded 3D aircraft wall bezel
              padding: isMobileMode ? '9px' : '12px',
              background: `linear-gradient(155deg, rgba(242, 238, 240, ${0.22 + openRatio * 0.24}) 0%, rgba(72, 66, 72, 0.82) 48%, rgba(22, 19, 24, 0.96) 100%)`,
              boxShadow: `0 18px 36px rgba(0, 0, 0, 0.62), 0 0 ${Math.round(14 + openRatio * 34)}px rgba(${spillR}, ${spillG}, ${spillB}, ${(0.12 + openRatio * 0.45).toFixed(2)}), inset 0 2px 3px rgba(255, 255, 255, ${(0.18 + openRatio * 0.25).toFixed(2)}), inset 0 -4px 8px rgba(0, 0, 0, 0.65)`,
            }}
          >
            {/* Deep Recessed Inner Window Well */}
            <div
              className="relative w-full h-full overflow-hidden rounded-[999px] bg-[#0d111a]"
              style={{
                boxShadow:
                  'inset 0 10px 22px rgba(0, 0, 0, 0.72), inset 0 -6px 14px rgba(0, 0, 0, 0.52), 0 0 0 2.5px rgba(15, 13, 18, 0.85)',
              }}
            >
              {/* 60fps Canvas Sky + Bobbing Aircraft Wing (Parallax background layer ±10px) */}
              <div
                ref={skyParallaxRef}
                data-testid="airplane-sky-parallax-layer"
                className="w-full h-full will-change-transform"
                style={{ transform: 'translate3d(0px, 0px, 0) scale(1.12)' }}
              >
                <canvas
                  ref={canvasRef}
                  data-testid="airplane-sky-canvas"
                  className="block w-full h-full"
                />
              </div>

              {/* Curved Acrylic Pane Specular Reflection & Tiny Breather Hole */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[999px]"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.04) 26%, transparent 48%, rgba(255,255,255,0.08) 100%)',
                  boxShadow: 'inset 0 0 18px rgba(0,0,0,0.34)',
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full border border-white/40 bg-black/30"
              />

              {/* Physical Sliding Ribbed Airplane Window Shade */}
              <div
                data-testid="airplane-window-shade"
                className="absolute inset-0 z-10 flex flex-col justify-end rounded-[999px] will-change-transform"
                style={{
                  transform: `translateY(${(-openRatio * 94).toFixed(2)}%)`,
                  backgroundColor: '#2d292d',
                  backgroundImage: `
                    linear-gradient(90deg, rgba(0,0,0,0.42) 0%, rgba(255,255,255,0.08) 22%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0.06) 78%, rgba(0,0,0,0.45) 100%),
                    repeating-linear-gradient(180deg, rgba(255,255,255,0.065) 0px, rgba(255,255,255,0.065) 2px, rgba(0,0,0,0.18) 2px, rgba(0,0,0,0.18) 7px)
                  `,
                  boxShadow:
                    '0 10px 20px rgba(0, 0, 0, 0.55), inset 0 -10px 16px rgba(0, 0, 0, 0.35)',
                }}
              >
                {/* Bottom Molded Lip & Tactile Grip Handle */}
                <div className="relative flex flex-col items-center pb-2.5 pt-2 bg-gradient-to-t from-[#1f1c20] via-[#342f34] to-transparent">
                  <div
                    className="w-11 sm:w-14 h-2.5 rounded-full border border-white/20 bg-gradient-to-b from-[#171418] to-[#3f3940] shadow-[inset_0_2px_4px_rgba(0,0,0,0.75),0_1px_0_rgba(255,255,255,0.16)] transition-transform group-hover:scale-x-105"
                  />
                  {/* Thin Light Slit Preview of Next Scene When Shade Closes */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-3 bottom-0 h-[3px] rounded-full blur-[1px] transition-opacity duration-150"
                    style={{
                      opacity: lighting.closedSlitGlowOpacity,
                      background: `linear-gradient(90deg, transparent 5%, rgba(${nextRimR}, ${nextRimG}, ${nextRimB}, 0.95) 50%, transparent 95%)`,
                      boxShadow: `0 0 12px rgba(${nextR}, ${nextG}, ${nextB}, 0.95)`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right 3D Embossed Hanzi: 语 (Parallax foreground layer ±4px opposite sky) */}
          <span
            ref={yuParallaxRef}
            aria-hidden="true"
            data-testid="airplane-embossed-yu"
            className={`font-cn font-black leading-none select-none will-change-transform ${
              isMobileMode
                ? 'text-[5.2rem]'
                : isExpanded
                  ? 'text-[5.8rem] sm:text-[9.5rem] md:text-[11.5rem]'
                  : 'text-[4.8rem] sm:text-[7.8rem] md:text-[9.4rem]'
            }`}
            style={{
              color: glyphFaceColor,
              textShadow: rightGlyphShadow,
              filter: `drop-shadow(${Math.round(3 + openRatio * 6)}px ${Math.round(4 + openRatio * 5)}px ${Math.round(6 + openRatio * 10)}px rgba(0,0,0,0.42))`,
            }}
          >
            语
          </span>
        </div>
      </div>

      {/* 5. Bottom Footer Row: Flight Telemetry (Left) + Slogan & Yellow Pill Button (Right) */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4 px-4 sm:px-6 pb-3.5 sm:pb-4 pointer-events-none">
        {/* Bottom-Left: Live Heading Readout */}
        <div
          data-testid="airplane-heading-readout"
          className="text-[11px] sm:text-xs font-medium text-white/80 tracking-wide tabular-nums"
        >
          <span className="font-mono font-bold text-white/95">
            Heading {headingDeg}°
          </span>
          <span aria-hidden="true" className="mx-1.5 text-white/40">
            ·
          </span>
          <span className="text-white/75">
            Đang bay tới mục tiêu {targetCurriculumLabel}
          </span>
        </div>

        {/* Bottom-Right: Short Slogan + Prominent Warm Gold Pill CTA */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pointer-events-auto">
          <p className="text-[11px] sm:text-xs font-medium text-white/80 max-w-[230px] sm:max-w-[260px] sm:text-right leading-snug">
            Cất cánh mỗi ngày, chinh phục tiếng Trung cùng Nguyên.
          </p>
          <button
            type="button"
            data-testid="airplane-pull-shade-btn"
            onClick={handleCycleShade}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#F5C84B] hover:bg-[#FAD66B] active:scale-[0.97] text-[#1A1407] text-xs font-extrabold tracking-tight shadow-[0_8px_22px_rgba(245,200,75,0.34)] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            Kéo rèm đổi cảnh
          </button>
        </div>
      </div>
    </section>
  );
}
