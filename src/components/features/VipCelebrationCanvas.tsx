import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AdminVipThemeId } from '../../utils/adminVipTheme';

interface VipCelebrationCanvasProps {
  /** Monotonic counter; increments whenever a VIP celebration burst should trigger. */
  triggerId: number;
  themeId: AdminVipThemeId;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  vRot: number;
  shape: 'rect' | 'circle' | 'spark';
  drag: number;
  gravity: number;
}

const THEME_PALETTES: Record<AdminVipThemeId, string[]> = {
  default: ['#559E2D', '#8CC63F', '#F59E0B', '#38BDF8', '#F43F5E', '#A855F7'],
  ink: ['#C0392B', '#D4A017', '#7F1D1D', '#E67E22', '#2C2A29', '#F3E5AB'],
  matcha: ['#4D7C57', '#86EFAC', '#D97706', '#A3E635', '#15803D', '#FDE68A'],
  aurora: ['#38BDF8', '#818CF8', '#2DD4BF', '#C084FC', '#F472B6', '#FACC15'],
  midnight: ['#D4AF37', '#FDE047', '#F59E0B', '#FFF7D6', '#EAB308', '#94A3B8'],
};

const DURATION_MS = 3000;

/**
 * Lightweight, non-blocking HTML5 Canvas confetti + fireworks burst for Admin Pro #10.
 * Auto-stops and unmounts after 3 seconds; respects prefers-reduced-motion.
 */
export function VipCelebrationCanvas({
  triggerId,
  themeId,
}: VipCelebrationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeBurstId, setActiveBurstId] = useState<number>(0);

  useEffect(() => {
    if (triggerId <= 0 || typeof window === 'undefined') {
      setActiveBurstId(0);
      return;
    }
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      setActiveBurstId(0);
      return;
    }
    setActiveBurstId(triggerId);
    const hideTimer = window.setTimeout(() => {
      setActiveBurstId((curr) => (curr === triggerId ? 0 : curr));
    }, DURATION_MS + 80);
    return () => window.clearTimeout(hideTimer);
  }, [triggerId]);

  useEffect(() => {
    if (activeBurstId <= 0 || typeof window === 'undefined') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = THEME_PALETTES[themeId] ?? THEME_PALETTES.default;
    const particles: Particle[] = [];

    const addCannon = (originX: number, originY: number, dirX: number) => {
      for (let i = 0; i < 34; i++) {
        const speed = 5.5 + Math.random() * 8.5;
        const spread = (Math.random() - 0.5) * 0.9;
        const angle = (dirX > 0 ? -Math.PI * 0.34 : -Math.PI * 0.66) + spread;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 5 + Math.random() * 6,
          color: colors[i % colors.length],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          shape: i % 3 === 0 ? 'circle' : 'rect',
          drag: 0.985,
          gravity: 0.16,
        });
      }
    };

    const addFirework = (cx: number, cy: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const speed = 2.6 + Math.random() * 5.2;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3.5 + Math.random() * 3.5,
          color: colors[i % colors.length],
          alpha: 1,
          rotation: angle,
          vRot: 0,
          shape: 'spark',
          drag: 0.96,
          gravity: 0.08,
        });
      }
    };

    addCannon(width * 0.12, height * 0.85, 1);
    addCannon(width * 0.88, height * 0.85, -1);
    addFirework(width * 0.5, height * 0.32, 34);

    const startTime = performance.now();
    let rafId = 0;
    let active = true;

    const tick = (now: number) => {
      if (!active) return;
      const elapsed = now - startTime;
      if (elapsed >= DURATION_MS) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const fadeProgress = Math.max(
        0,
        (elapsed - DURATION_MS * 0.55) / (DURATION_MS * 0.45)
      );

      for (const p of particles) {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha = Math.max(0, 1 - fadeProgress);

        if (p.alpha <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size * 0.35, p.size, p.size * 0.7);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.roundRect(-p.size * 1.1, -1.5, p.size * 2.2, 3, 1.5);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
    };
  }, [activeBurstId, themeId]);

  if (activeBurstId <= 0 || typeof document === 'undefined') return null;

  return createPortal(
    <canvas
      ref={canvasRef}
      data-testid="vip-celebration-canvas"
      aria-hidden="true"
      className="fixed inset-0 z-[120] pointer-events-none"
    />,
    document.body
  );
}
