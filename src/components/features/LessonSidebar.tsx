import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Sparkles, X } from 'lucide-react';
import { LessonData, LessonOutline } from '../../types/lesson';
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

interface LessonSidebarProps {
  open: boolean;
  outlines: LessonOutline[];
  loadedLessons: Record<number, LessonData>;
  currentLessonId: number;
  onSelectLesson: (lessonId: number) => void;
  onOpenAiImporter: (targetLessonId: number) => void;
  onClose: () => void;
}

export function LessonSidebar({
  open,
  outlines,
  loadedLessons,
  currentLessonId,
  onSelectLesson,
  onOpenAiImporter,
  onClose,
}: LessonSidebarProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const targetIdxRef = useRef<number | null>(null);
  const waveStateRef = useRef<SidebarWaveSpringState>(createInitialSidebarWaveState());
  const rafIdRef = useRef<number | null>(null);
  const finePointerRef = useRef<boolean>(false);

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

  useEffect(() => {
    if (!open) {
      targetIdxRef.current = null;
      setHoveredIdx(null);
      waveStateRef.current = createInitialSidebarWaveState();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      return;
    }

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    finePointerRef.current = canHover && !reducedMotion;

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [open]);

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

  return (
    <AnimatePresence>
      {open && (
        <div
          key="lesson-sidebar-shell"
          className="ios-drawer-shell fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Danh mục 18 bài Giáo trình New HSK 3"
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
            <div className="bg-[#559E2D] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-base font-extrabold">Giáo trình New HSK 3 (3.0)</h2>
                <p className="text-xs text-white/90">Danh mục 18 bài học · 新HSK教程3</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng danh mục bài học"
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* AI Create/Import CTA */}
            <div className="lesson-sidebar-cta p-3 bg-[#F7FBF4] dark:bg-[#131d2a] border-b border-slate-200 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAiImporter(2);
                }}
                className="oppo-water-btn-amber w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Nhập / Tạo bài học mới bằng AI (Gemini)</span>
              </button>
            </div>

            {/* Lesson List 1..18 — 3D Proximity Wave Surface (Desktop fine pointer) */}
            <div
              data-testid="lesson-wave-list"
              onMouseLeave={handleListPointerLeave}
              className="lesson-wave-list flex-1 overflow-y-auto overflow-x-hidden slide-scroll pl-3 pr-5 py-2.5 space-y-1.5"
            >
              {outlines.map((outline, idx) => {
                const loaded = loadedLessons[outline.id];
                const isReady = Boolean(loaded);
                const isCurrent = outline.id === currentLessonId;
                const isHovered = hoveredIdx === idx;
                const delaySec =
                  computeStaggerDelayMs(idx, 22, 240, outlines.length) / 1000;

                return (
                  <motion.div
                    key={outline.id}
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
                      onMouseEnter={() => handleRowPointerEnter(idx)}
                      className="lesson-wave-item relative rounded-xl border px-3.5 py-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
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
                          {isReady ? (
                            <span className="lesson-wave-badge inline-flex items-center gap-1 text-[11px] font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{loaded.isCustom ? 'AI tạo' : 'Đầy đủ'}</span>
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
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
