import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles } from 'lucide-react';
import { normalizeTutorSelection } from '../../utils/aiTutorClient';

interface SelectionAiTutorButtonProps {
  /** Strictly true ONLY when Admin is signed in and viewing lesson slides. */
  enabled: boolean;
  /** Container ref limiting text selection detection to the lesson content area. */
  containerRef: React.RefObject<HTMLElement | null>;
  onAskTutor: (selectedText: string) => void;
}

interface FloatingSelectionState {
  text: string;
  top: number;
  left: number;
}

function isEditableNode(node: Node | null): boolean {
  if (!node) return false;
  const el =
    node.nodeType === Node.ELEMENT_NODE
      ? (node as HTMLElement)
      : node.parentElement;
  if (!el) return false;
  return Boolean(el.closest('input, textarea, select, [contenteditable="true"]'));
}

export function SelectionAiTutorButton({
  enabled,
  containerRef,
  onAskTutor,
}: SelectionAiTutorButtonProps) {
  const [floating, setFloating] = useState<FloatingSelectionState | null>(null);

  const inspectSelection = useCallback(() => {
    if (!enabled) {
      setFloating(null);
      return;
    }
    const container = containerRef.current;
    if (!container) {
      setFloating(null);
      return;
    }

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      setFloating(null);
      return;
    }

    const anchorNode = selection.anchorNode;
    const focusNode = selection.focusNode;
    if (
      !anchorNode ||
      !focusNode ||
      !container.contains(anchorNode) ||
      !container.contains(focusNode) ||
      isEditableNode(anchorNode) ||
      isEditableNode(focusNode)
    ) {
      setFloating(null);
      return;
    }

    const normalized = normalizeTutorSelection(selection.toString());
    if (!normalized) {
      setFloating(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      setFloating(null);
      return;
    }

    const btnWidth = 156;
    const btnHeight = 38;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const rawLeft = rect.left + rect.width / 2 - btnWidth / 2;
    const left = Math.max(12, Math.min(vw - btnWidth - 12, rawLeft));

    // Prefer above the selection; fall back to below if near top navbar
    const aboveTop = rect.top - btnHeight - 10;
    const belowTop = rect.bottom + 10;
    const top =
      aboveTop >= 60
        ? aboveTop
        : Math.min(vh - btnHeight - 12, Math.max(60, belowTop));

    setFloating({ text: normalized, top, left });
  }, [enabled, containerRef]);

  useEffect(() => {
    if (!enabled) {
      setFloating(null);
      return;
    }

    let timer: number | null = null;
    const scheduleInspect = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        inspectSelection();
      }, 40);
    };

    const handleScrollOrResize = () => {
      setFloating(null);
    };

    document.addEventListener('mouseup', scheduleInspect);
    document.addEventListener('touchend', scheduleInspect);
    document.addEventListener('keyup', scheduleInspect);
    document.addEventListener('selectionchange', scheduleInspect);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      document.removeEventListener('mouseup', scheduleInspect);
      document.removeEventListener('touchend', scheduleInspect);
      document.removeEventListener('keyup', scheduleInspect);
      document.removeEventListener('selectionchange', scheduleInspect);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [enabled, inspectSelection]);

  if (!enabled || !floating || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      data-testid="selection-ai-tutor-portal"
      style={{
        position: 'fixed',
        top: `${floating.top}px`,
        left: `${floating.left}px`,
        zIndex: 70,
      }}
      className="ios-pop-in"
    >
      <button
        type="button"
        data-testid="selection-ai-tutor-btn"
        onMouseDown={(e) => {
          // Keep current text selection intact until click completes
          e.preventDefault();
        }}
        onClick={() => {
          const textToAsk = floating.text;
          setFloating(null);
          try {
            window.getSelection()?.removeAllRanges();
          } catch {
            // ignore
          }
          onAskTutor(textToAsk);
        }}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-lg shadow-indigo-900/25 border border-indigo-400/50 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        <span>Hỏi Gia sư AI</span>
      </button>
    </div>,
    document.body
  );
}
