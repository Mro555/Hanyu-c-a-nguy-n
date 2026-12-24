import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Clock, Sparkles, X } from 'lucide-react';
import { HskCurriculum, LessonData, LessonOutline } from '../../types/lesson';
import { CURRICULUM_META } from '../../utils/curriculum';
import { HSK4_VOLUME_SECTIONS } from '../../data/hsk4/outlines';
import { CurriculumSwitcher } from '../shared/CurriculumSwitcher';
import {
  computeStaggerDelayMs,
  SPRING_PRESETS,
} from '../../utils/liquidPhysics';
import {
  computeSidebarWaveTransform,
  createInitialSidebarWaveState,
  formatWaveTransformCss,
  SidebarWaveSpringState,
  stepSidebarWaveSpring,
} from '../../utils/sidebarWavePhysics';
import {
  createInitialLiquidScrollInertia,
  injectLiquidScrollVelocity,
  LiquidScrollInertiaState,
  stepLiquidScrollInertia,
} from '../../utils/lessonProgress';
import { ElasticEdgeGlow } from '../ElasticEdgeGlow';

interface LessonSidebarProps {
  open: boolean;
  curriculum: HskCurriculum;
  onChangeCurriculum: (next: HskCurriculum) => void;
  outlines: LessonOutline[];
  loadedLessons: Record<number, LessonData>;
  currentLessonId: number;
  lessonProgressPercents: Record<number, number>;
  onSelectLesson: (lessonId: number) => void;
  onOpenAiImporter: (targetLessonId: number) => void;
  onClose: () => void;
}

export function LessonSidebar({
  open,
  curriculum,
  onChangeCurriculum,
  outlines,
  loadedLessons,
  currentLessonId,
  lessonProgressPercents,
  onSelectLesson,
  onOpenAiImporter,
  onClose,
}: LessonSidebarProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [liquidRevealed, setLiquidRevealed] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const targetIdxRef = useRef<number | null>(null);
  const waveStateRef = useRef<SidebarWaveSpringState>(createInitialSidebarWaveState());
  const rafIdRef = useRef<number | null>(null);
  const finePointerRef = useRef<boolean>(false);

  // 60fps Liquid Scroll-Velocity Inertia refs (zero React re-renders while scrolling)
  const liquidInertiaRef = useRef<LiquidScrollInertiaState>(
    createInitialLiquidScrollInertia()
  );
  const liquidRafRef = useRef<number | null>(null);
  const lastScrollTopRef = useRef<number>(0);
  const lastScrollTimeRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(false);

  const meta = CURRICULUM_META[curriculum];

  const applyWaveFrame = useCallback(
    (focus: number | null, strength: number) => {
      const count = outlines.length;
      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const t = computeSidebarWaveTransform(i, focus, strength);
        el.style.transform = formatWaveTransformCss(t);
        el.style.setProperty('--wave-elevation', t.elevation.toFixed(3));
        el.style.zIndex = t.isDirectHover
          ? '20'
          : t.elevation > 0.2
            ? '12'
            : t.elevation > 0.05
              ? '6'
              : '1';
      }
    },
    [outlines.length]
  );

  const scheduleWaveLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const tick = () => {
      const next = stepSidebarWaveSpring(waveStateRef.current, targetIdxRef.current);
      waveStateRef.current = next;
      applyWaveFrame(next.currentFocus, next.strength);

      if (next.active) {
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [applyWaveFrame]);

  const applyLiquidInertiaVars = useCallback((state: LiquidScrollInertiaState) => {
    const container = listRef.current;
    if (!container) return;
    container.style.setProperty('--liquid-tilt-deg', `${state.tiltDeg.toFixed(2)}deg`);
    container.style.setProperty('--liquid-slosh-x', `${state.sloshPx.toFixed(2)}px`);
    container.style.setProperty('--liquid-slosh-skew', `${state.skewDeg.toFixed(2)}deg`);
  }, []);

  const scheduleLiquidInertiaLoop = useCallback(() => {
    if (liquidRafRef.current !== null) return;

    const tick = () => {
      const next = stepLiquidScrollInertia(liquidInertiaRef.current);
      liquidInertiaRef.current = next;
      applyLiquidInertiaVars(next);

      if (next.active) {
        liquidRafRef.current = window.requestAnimationFrame(tick);
      } else {
        liquidRafRef.current = null;
      }
    };

    liquidRafRef.current = window.requestAnimationFrame(tick);
  }, [applyLiquidInertiaVars]);

  const handleListScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      if (reducedMotionRef.current) return;
      const el = e.currentTarget;
      const now = performance.now();
      const scrollTop = el.scrollTop;
      const deltaY = scrollTop - lastScrollTopRef.current;
      const dtMs = lastScrollTimeRef.current > 0 ? now - lastScrollTimeRef.current : 16;

      lastScrollTopRef.current = scrollTop;
      lastScrollTimeRef.current = now;

      if (Math.abs(deltaY) < 0.25) return;
      liquidInertiaRef.current = injectLiquidScrollVelocity(
        liquidInertiaRef.current,
        deltaY,
        dtMs
      );
      scheduleLiquidInertiaLoop();
    },
    [scheduleLiquidInertiaLoop]
  );

  // Reset wave & liquid physics refs cleanly whenever drawer opens/closes or curriculum switches
  useEffect(() => {
    itemRefs.current = [];
    targetIdxRef.current = null;
    setHoveredIdx(null);
    waveStateRef.current = createInitialSidebarWaveState();
    liquidInertiaRef.current = createInitialLiquidScrollInertia();
    lastScrollTopRef.current = 0;
    lastScrollTimeRef.current = 0;

    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (liquidRafRef.current !== null) {
      window.cancelAnimationFrame(liquidRafRef.current);
      liquidRafRef.current = null;
    }

    if (!open) {
      setLiquidRevealed(false);
      return;
    }

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    finePointerRef.current = canHover && !reducedMotion;
    reducedMotionRef.current = reducedMotion;

    // Trigger elastic liquid-water glide from 0% -> target% upon opening
    setLiquidRevealed(false);
    const revealFrame = window.requestAnimationFrame(() => {
      setLiquidRevealed(true);
    });

    return () => {
      window.cancelAnimationFrame(revealFrame);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (liquidRafRef.current !== null) {
        window.cancelAnimationFrame(liquidRafRef.current);
        liquidRafRef.current = null;
      }
    };
  }, [open, curriculum]);

  const handleRowPointerEnter = useCallback(
    (idx: number) => {
      setHoveredIdx(idx);
      if (!finePointerRef.current) return;
      targetIdxRef.current = idx;
      scheduleWaveLoop();
    },
    [scheduleWaveLoop]
  );

  const handleListPointerLeave = useCallback(() => {
    setHoveredIdx(null);
    if (!finePointerRef.current) return;
    targetIdxRef.current = null;
    scheduleWaveLoop();
  }, [scheduleWaveLoop]);

  const getVolumeHeaderForOutline = (outline: LessonOutline, idx: number) => {
    if (curriculum !== 'hsk4' || !outline.volumeGroup) return null;
    const prevOutline = idx > 0 ? outlines[idx - 1] : null;
    if (prevOutline && prevOutline.volumeGroup === outline.volumeGroup) return null;
    return (
      HSK4_VOLUME_SECTIONS.find((sec) => sec.group === outline.volumeGroup) ?? null
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          key="lesson-sidebar-shell"
          className="ios-drawer-shell fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label={`Danh mục ${meta.lessonCount} bài ${meta.fullTitleVn}`}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.22 } }}
            exit={{ opacity: 0, transition: { duration: 0.16 } }}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Drawer Panel with Staggered Spring Open & Snappy High-Damping Close */}
          <motion.aside
            data-testid="lesson-sidebar-panel"
            initial={{ x: '-100%', opacity: 0.82 }}
            animate={{
              x: 0,
              opacity: 1,
              transition: {
                type: 'spring',
                stiffness: SPRING_PRESETS.panelOpen.stiffness,
                damping: SPRING_PRESETS.panelOpen.damping,
                mass: SPRING_PRESETS.panelOpen.mass,
              },
            }}
            exit={{
              x: '-100%',
              opacity: 0.85,
              transition: {
                type: 'spring',
                stiffness: SPRING_PRESETS.panelClose.stiffness,
                damping: SPRING_PRESETS.panelClose.damping,
                mass: SPRING_PRESETS.panelClose.mass,
              },
            }}
            style={{ willChange: 'transform, opacity' }}
            className="lesson-sidebar-panel ios-glass relative z-10 w-full max-w-sm bg-white dark:bg-[#0f1722] h-full shadow-2xl border-r-2 border-[#2E7D32] flex flex-col"
          >
            {/* Header + Segmented Curriculum Switcher */}
            <div className="bg-[#559E2D] text-white px-5 pt-4 pb-3.5 shrink-0 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold truncate">
                    {meta.fullTitleVn}
                  </h2>
                  <p className="text-xs text-white/90">
                    Danh mục {meta.lessonCount} bài học · {meta.cnTitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Đóng danh mục bài học"
                  className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <CurriculumSwitcher
                curriculum={curriculum}
                onChange={onChangeCurriculum}
                variant="sidebar"
              />
            </div>

            {/* AI Create/Import CTA */}
            <div className="lesson-sidebar-cta p-3 bg-[#F7FBF4] dark:bg-[#131d2a] border-b border-slate-200 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAiImporter(curriculum === 'hsk4' ? currentLessonId : 2);
                }}
                className="oppo-water-btn-amber w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Nhập / Tạo bài học mới bằng AI (Gemini)</span>
              </button>
            </div>

            {/* Lesson List — 3D Proximity Wave Surface + 60fps Liquid Glass Scroll Inertia + Elastic Edge Glow */}
            <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
              <ElasticEdgeGlow
                scrollRef={listRef}
                bindKey={`${curriculum}-${open}`}
                testIdPrefix="sidebar-elastic-glow"
              />
              <div
                key={`wave-list-${curriculum}`}
                ref={listRef}
                data-testid="lesson-wave-list"
                onScroll={handleListScroll}
                onMouseLeave={handleListPointerLeave}
                className="lesson-wave-list flex-1 overflow-y-auto overflow-x-hidden slide-scroll pl-3 pr-5 py-2.5 space-y-1.5"
              >
              {outlines.map((outline, idx) => {
                const loaded = loadedLessons[outline.id];
                const isReady = Boolean(loaded);
                const isFull = Boolean(loaded?.isFullContent);
                const isCurrent = outline.id === currentLessonId;
                const isHovered = hoveredIdx === idx;
                const progressPct = Math.max(
                  0,
                  Math.min(100, lessonProgressPercents[outline.id] ?? 0)
                );
                const showLiquidFill = progressPct > 0;
                const animatedWidthPct = liquidRevealed ? progressPct : 0;
                const delaySec =
                  computeStaggerDelayMs(idx, 20, 220, outlines.length) / 1000;
                const volumeHeader = getVolumeHeaderForOutline(outline, idx);

                return (
                  <div key={`${curriculum}-${outline.id}`}>
                    {volumeHeader && (
                      <div
                        data-testid={`sidebar-group-${volumeHeader.group}`}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-[#8CC63F]/40 bg-[#F1F8E9]/90 dark:bg-[#16261d] dark:border-[#4ADE80]/25 ${
                          idx > 0 ? 'mt-3.5 mb-2' : 'mb-2'
                        }`}
                      >
                        <span className="text-xs font-extrabold text-[#2E7D32] dark:text-[#86EFAC]">
                          {volumeHeader.titleVn}
                        </span>
                        <span className="font-cn text-[11px] font-bold text-[#559E2D] dark:text-[#86EFAC]/80 shrink-0">
                          {volumeHeader.subtitleCn}
                        </span>
                      </div>
                    )}

                    <motion.div
                      initial={{ opacity: 0, x: -16 }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        transition: {
                          type: 'spring',
                          stiffness: SPRING_PRESETS.panelItemOpen.stiffness,
                          damping: SPRING_PRESETS.panelItemOpen.damping,
                          mass: SPRING_PRESETS.panelItemOpen.mass,
                          delay: delaySec,
                        },
                      }}
                      exit={{
                        opacity: 0,
                        x: -10,
                        transition: {
                          type: 'spring',
                          stiffness: SPRING_PRESETS.panelItemClose.stiffness,
                          damping: SPRING_PRESETS.panelItemClose.damping,
                        },
                      }}
                    >
                      <div
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        data-testid={`lesson-wave-item-${outline.id}`}
                        data-current={isCurrent ? 'true' : 'false'}
                        data-hovered={isHovered ? 'true' : 'false'}
                        data-progress={progressPct}
                        onMouseEnter={() => handleRowPointerEnter(idx)}
                        className="lesson-wave-item relative overflow-hidden rounded-xl border px-3.5 py-2.5"
                      >
                        {/* Translucent Liquid Glass Water Progress Layer */}
                        {showLiquidFill && (
                          <div
                            data-testid={`lesson-liquid-fill-${outline.id}`}
                            data-progress={progressPct}
                            aria-hidden="true"
                            className="lesson-liquid-water-layer"
                            style={{
                              width: `${animatedWidthPct}%`,
                              opacity: isCurrent ? 1 : 0.72,
                            }}
                          >
                            {/* Soft animated SVG liquid wave crest at leading edge */}
                            {progressPct < 100 && (
                              <div className="lesson-liquid-wave-edge">
                                <svg
                                  viewBox="0 0 14 200"
                                  preserveAspectRatio="none"
                                  className="lesson-liquid-wave-svg"
                                >
                                  <path
                                    d="M0,0 L4,0 Q13,25 4,50 Q-1,75 6,100 Q13,125 4,150 Q-1,175 4,200 L0,200 Z"
                                    fill={
                                      isCurrent
                                        ? 'rgba(52, 211, 153, 0.42)'
                                        : 'rgba(16, 185, 129, 0.28)'
                                    }
                                  />
                                  <path
                                    d="M4,0 Q13,25 4,50 Q-1,75 6,100 Q13,125 4,150 Q-1,175 4,200"
                                    fill="none"
                                    stroke="rgba(255, 255, 255, 0.46)"
                                    strokeWidth="1.2"
                                  />
                                </svg>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="relative z-10 flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isReady) {
                                onSelectLesson(outline.id);
                                onClose();
                              } else {
                                onClose();
                                onOpenAiImporter(outline.id);
                              }
                            }}
                            className="ios-no-press flex-1 text-left cursor-pointer min-w-0 rounded-lg"
                          >
                            <div className="flex items-center gap-2">
                              <span className="lesson-wave-num font-cn text-xs font-extrabold shrink-0">
                                {outline.lessonNumberCn}
                              </span>
                              <span className="lesson-wave-title-cn font-cn text-sm font-bold truncate">
                                {loaded?.titleCn ?? outline.titleCn}
                              </span>
                            </div>
                            <p className="lesson-wave-title-vn text-xs font-semibold mt-0.5 truncate">
                              {loaded?.titleVn ?? outline.titleVn}
                            </p>
                            <p className="lesson-wave-topic text-[11px] mt-0.5 line-clamp-1">
                              {outline.topicVn}
                            </p>
                          </button>

                          <div className="shrink-0 flex flex-col items-end gap-1">
                            {isFull ? (
                              <span className="lesson-wave-badge inline-flex items-center gap-1 text-[11px] font-bold">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{loaded.isCustom ? 'AI tạo' : 'Đầy đủ'}</span>
                              </span>
                            ) : isReady ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                                <Clock className="w-3 h-3 shrink-0" />
                                <span>Sắp cập nhật</span>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenAiImporter(outline.id);
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0277BD] dark:text-[#7dd3fc] hover:underline cursor-pointer"
                              >
                                <BookOpen className="w-3 h-3" />
                                <span>Tạo bằng AI</span>
                              </button>
                            )}

                            {/* Clean tabular-nums liquid progress readout */}
                            {(progressPct > 0 || isCurrent) && (
                              <span
                                data-testid={`lesson-progress-label-${outline.id}`}
                                className={`text-[11px] font-extrabold tabular-nums whitespace-nowrap ${
                                  progressPct >= 100
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : isCurrent
                                      ? 'text-[#1B5E20] dark:text-[#86EFAC]'
                                      : 'text-emerald-700/85 dark:text-emerald-300/85'
                                }`}
                              >
                                {progressPct >= 100 ? '✓ 100%' : `${progressPct}%`}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

