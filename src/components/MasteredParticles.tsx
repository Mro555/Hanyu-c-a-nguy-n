import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { isSmoothModeEnabled } from '../utils/smoothMode';
import { prefersReducedMotion } from '../utils/uiBatch3Motion';
import {
  createMasteredParticles,
  evaluateMasteredParticle,
  MASTERED_PARTICLE_CLEANUP_MS,
  MASTERED_PARTICLE_DEFAULT_COUNT,
  MasteredParticleSpec,
  ParticleOriginRect,
  ParticlePoint,
} from '../utils/uiBatch4Motion';

export interface MasteredParticlesHandle {
  triggerBurst: (
    originRect: ParticleOriginRect,
    targetPoint?: ParticlePoint,
    count?: number
  ) => void;
}

interface ActiveBurst {
  id: number;
  startedAt: number | null;
  particles: MasteredParticleSpec[];
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
): void {
  const inner = radius * 0.34;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = (i * Math.PI) / 4;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Effect #11 — Mastered Particle Dissolve
 * Lightweight full-viewport Canvas 2D overlay (`pointer-events: none`) that spawns
 * 25–30 golden & jade particles curving from a mastered Flashcard up toward the top
 * progress/goal corner and automatically unmounts & cleans itself up after 750ms.
 */
export const MasteredParticles = forwardRef<MasteredParticlesHandle>(
  function MasteredParticles(_props, ref) {
    const [mounted, setMounted] = useState(false);
    const [activeParticleCount, setActiveParticleCount] = useState(0);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const burstsRef = useRef<ActiveBurst[]>([]);
    const nextBurstIdRef = useRef(1);
    const rafRef = useRef<number | null>(null);
    const cleanupTimerRef = useRef<number | null>(null);

    const drawFrame = useCallback((now: number): boolean => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return burstsRef.current.length > 0;
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const targetW = Math.max(1, Math.round(vw * dpr));
      const targetH = Math.max(1, Math.round(vh * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${vw}px`;
        canvas.style.height = `${vh}px`;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return false;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      const remainingBursts: ActiveBurst[] = [];

      for (const burst of burstsRef.current) {
        if (burst.startedAt === null) {
          burst.startedAt = now;
        }
        const elapsed = Math.max(0, now - burst.startedAt);
        if (elapsed > MASTERED_PARTICLE_CLEANUP_MS) {
          continue;
        }

        let anyAlive = false;
        for (const p of burst.particles) {
          const sample = evaluateMasteredParticle(p, elapsed);
          if (!sample.alive) continue;
          anyAlive = true;
          if (sample.opacity <= 0.01) continue;

          const r = p.size * sample.scale;

          // Delicate trailing comet shimmer slightly behind the Bezier path
          if (elapsed > p.delayMs + 28) {
            const trail = evaluateMasteredParticle(p, elapsed - 36);
            if (trail.alive && trail.opacity > 0.05) {
              ctx.save();
              ctx.globalAlpha = trail.opacity * 0.35;
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(trail.x, trail.y, Math.max(1.2, r * 0.56), 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }

          ctx.save();
          ctx.globalAlpha = sample.opacity;

          // Luminous outer halo
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = Math.max(6, r * 2.4);

          if (p.shape === 'star') {
            drawFourPointSparkle(ctx, sample.x, sample.y, r * 1.65);
          } else {
            ctx.beginPath();
            ctx.arc(sample.x, sample.y, r, 0, Math.PI * 2);
            ctx.fill();
          }

          // Crisp sunlit core
          ctx.shadowBlur = 0;
          ctx.globalAlpha = Math.min(1, sample.opacity * 0.92);
          ctx.fillStyle = '#FFFDF5';
          ctx.beginPath();
          ctx.arc(sample.x, sample.y, Math.max(1.1, r * 0.42), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (anyAlive || elapsed < MASTERED_PARTICLE_CLEANUP_MS) {
          remainingBursts.push(burst);
        }
      }

      burstsRef.current = remainingBursts;

      if (remainingBursts.length === 0) {
        ctx.clearRect(0, 0, vw, vh);
        return false;
      }

      return true;
    }, []);

    const scheduleCleanupFailsafe = useCallback(() => {
      if (cleanupTimerRef.current !== null) {
        window.clearTimeout(cleanupTimerRef.current);
      }
      cleanupTimerRef.current = window.setTimeout(() => {
        cleanupTimerRef.current = null;
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        burstsRef.current = [];
        setActiveParticleCount(0);
        setMounted(false);
      }, MASTERED_PARTICLE_CLEANUP_MS + 220);
    }, []);

    const startLoopIfNeeded = useCallback(() => {
      if (rafRef.current !== null) return;

      const tick = (now: number) => {
        const keepGoing = drawFrame(now);
        if (keepGoing) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          if (cleanupTimerRef.current !== null) {
            window.clearTimeout(cleanupTimerRef.current);
            cleanupTimerRef.current = null;
          }
          setActiveParticleCount(0);
          setMounted(false);
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    }, [drawFrame]);

    // Synchronously size the canvas and paint frame 0 immediately upon mount (never flashes 300x150)
    useLayoutEffect(() => {
      if (!mounted || burstsRef.current.length === 0) return;
      drawFrame(performance.now());
      startLoopIfNeeded();
    }, [mounted, drawFrame, startLoopIfNeeded]);

    useImperativeHandle(
      ref,
      () => ({
        triggerBurst(
          originRect: ParticleOriginRect,
          targetPoint?: ParticlePoint,
          count: number = MASTERED_PARTICLE_DEFAULT_COUNT
        ) {
          if (typeof window === 'undefined' || prefersReducedMotion() || isSmoothModeEnabled()) return;

          const fallbackTarget: ParticlePoint = {
            x: Math.max(60, window.innerWidth - 96),
            y: 52,
          };
          const particles = createMasteredParticles(
            originRect,
            targetPoint ?? fallbackTarget,
            count
          );

          burstsRef.current.push({
            id: nextBurstIdRef.current++,
            startedAt: null,
            particles,
          });

          const totalCount = burstsRef.current.reduce(
            (sum, b) => sum + b.particles.length,
            0
          );
          setActiveParticleCount(totalCount);
          scheduleCleanupFailsafe();

          if (mounted && canvasRef.current) {
            drawFrame(performance.now());
            startLoopIfNeeded();
          } else {
            setMounted(true);
          }
        },
      }),
      [mounted, drawFrame, startLoopIfNeeded, scheduleCleanupFailsafe]
    );

    useEffect(() => {
      return () => {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        if (cleanupTimerRef.current !== null) {
          window.clearTimeout(cleanupTimerRef.current);
          cleanupTimerRef.current = null;
        }
        burstsRef.current = [];
      };
    }, []);

    if (!mounted || typeof document === 'undefined') return null;

    return createPortal(
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-testid="mastered-particles-canvas"
        data-particle-count={activeParticleCount}
        className="fixed inset-0 z-[9998] pointer-events-none"
      />,
      document.body
    );
  }
);
