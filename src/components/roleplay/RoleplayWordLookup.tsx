import React, { useMemo } from 'react';
import { BookOpen, ExternalLink, Volume2, X } from 'lucide-react';
import { TargetVocabItem } from '../../types/roleplayGame';
import { formatPartOfSpeech } from '../../utils/chinese';
import {
  RoleplayDictEntry,
  RoleplayWordToken,
  sliceTokensByCharCount,
  tokenizeRoleplayChinese,
} from '../../utils/roleplayDialogueTools';

export interface ActiveLookupPayload {
  word: string;
  entry: RoleplayDictEntry | null;
  contextSentenceZh: string;
  contextSentenceVi?: string;
  /** Optional list of segmented Chinese words when inspecting an entire choice A/B/C */
  breakdownTokens?: RoleplayWordToken[];
  choiceLabel?: string;
}

interface InteractiveChineseTextProps {
  text: string;
  targetVocab?: TargetVocabItem[];
  visibleChars?: number;
  contextSentenceVi?: string;
  /** Set true inside choice containers to avoid invalid nested <button> elements */
  insideInteractiveParent?: boolean;
  /** When false inside choice buttons, tapping words lets the choice select normally; when true, intercepts to lookup */
  enableDirectWordClick?: boolean;
  /** Highlight dashed underlines slightly stronger when user explicitly enabled Lookup Mode */
  highlightClickable?: boolean;
  onLookupWord: (payload: ActiveLookupPayload) => void;
  className?: string;
  showCursor?: boolean;
}

export const InteractiveChineseText: React.FC<InteractiveChineseTextProps> = ({
  text,
  targetVocab,
  visibleChars,
  contextSentenceVi,
  insideInteractiveParent = false,
  enableDirectWordClick = true,
  highlightClickable = false,
  onLookupWord,
  className = '',
  showCursor = false,
}) => {
  const fullTokens = useMemo(
    () => tokenizeRoleplayChinese(text, targetVocab),
    [text, targetVocab]
  );

  const displayTokens = useMemo(() => {
    if (typeof visibleChars === 'number' && visibleChars < text.length) {
      return sliceTokensByCharCount(fullTokens, visibleChars);
    }
    return fullTokens;
  }, [fullTokens, text.length, visibleChars]);

  const handleWordTrigger = (
    e: React.MouseEvent | React.KeyboardEvent,
    token: RoleplayWordToken
  ) => {
    if (!enableDirectWordClick) return;
    e.stopPropagation();
    onLookupWord({
      word: token.entry?.hanzi ?? token.text,
      entry: token.entry,
      contextSentenceZh: text,
      contextSentenceVi,
    });
  };

  return (
    <span className={className}>
      {displayTokens.map((token, idx) => {
        if (!token.isChinese || !enableDirectWordClick) {
          return <React.Fragment key={idx}>{token.text}</React.Fragment>;
        }

        const underlineClass = highlightClickable
          ? 'underline decoration-dashed decoration-amber-300/85 underline-offset-4 bg-amber-400/12 rounded-[3px]'
          : token.isTargetVocab
            ? 'underline decoration-dotted decoration-amber-300/65 underline-offset-4 hover:decoration-amber-200 hover:bg-amber-400/20 rounded-[3px]'
            : 'hover:underline decoration-dashed decoration-sky-300/85 underline-offset-4 hover:bg-white/12 rounded-[3px]';

        if (insideInteractiveParent) {
          return (
            <span
              key={idx}
              role="button"
              tabIndex={0}
              data-testid={`rp-word-token-${token.text}`}
              aria-label={`Tra từ ${token.text}`}
              title={`Bấm để tra từ "${token.text}"`}
              onClick={(e) => handleWordTrigger(e, token)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleWordTrigger(e, token);
                }
              }}
              className={`inline cursor-pointer transition-colors hover:text-amber-200 ${underlineClass}`}
            >
              {token.text}
            </span>
          );
        }

        return (
          <button
            key={idx}
            type="button"
            data-testid={`rp-word-token-${token.text}`}
            aria-label={`Tra từ ${token.text}`}
            title={`Bấm để tra từ "${token.text}"`}
            onClick={(e) => handleWordTrigger(e, token)}
            style={{
              backgroundColor: highlightClickable
                ? 'rgba(251, 191, 36, 0.14)'
                : 'transparent',
              backgroundImage: 'none',
              border: 'none',
              boxShadow: 'none',
              padding: 0,
              margin: 0,
            }}
            className={`inline font-inherit text-inherit leading-inherit cursor-pointer transition-colors hover:text-amber-200 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-300 ${underlineClass}`}
          >
            {token.text}
          </button>
        );
      })}
      {showCursor && (
        <span className="inline-block w-1.5 h-5 bg-amber-300 ml-0.5 align-middle animate-pulse" />
      )}
    </span>
  );
};

interface WordLookupPopoverProps {
  lookup: ActiveLookupPayload;
  onSelectBreakdownToken: (token: RoleplayWordToken) => void;
  onSpeak: (text: string) => void;
  onClose: () => void;
}

export const WordLookupPopover: React.FC<WordLookupPopoverProps> = ({
  lookup,
  onSelectBreakdownToken,
  onSpeak,
  onClose,
}) => {
  const { word, entry, contextSentenceVi, breakdownTokens, choiceLabel } = lookup;
  const chineseBreakdown = useMemo(
    () => (breakdownTokens ?? []).filter((t) => t.isChinese),
    [breakdownTokens]
  );

  const externalDictUrl = `https://hanzii.net/search/word/${encodeURIComponent(word)}?hl=vi`;

  return (
    <div
      data-testid="rp-word-lookup-backdrop"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5"
      style={{ backgroundColor: 'rgba(5, 8, 18, 0.45)' }}
    >
      <div
        role="dialog"
        aria-label={`Tra từ ${word}`}
        data-testid="rp-word-lookup-popover"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl shadow-2xl p-4 sm:p-5 text-slate-100"
        style={{
          backgroundColor: 'rgba(9, 14, 28, 0.97)',
          border: '1.5px solid rgba(251, 191, 36, 0.48)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.72)',
        }}
      >
        {/* Choice Word Breakdown Strip (when opened via 🔍 on Choice A/B/C) */}
        {chineseBreakdown.length > 0 && (
          <div className="mb-3 pb-3 border-b border-white/12">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" />
                {choiceLabel
                  ? `Tách từ · Phương án ${choiceLabel}`
                  : 'Chọn từ để xem nghĩa'}
              </span>
              <span className="text-[10px] text-slate-400">
                Bấm từng từ bên dưới
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {chineseBreakdown.map((tok, i) => {
                const tokWord = tok.entry?.hanzi ?? tok.text;
                const isSelected = tokWord === word;
                return (
                  <button
                    key={`${tok.text}-${i}`}
                    type="button"
                    data-testid={`rp-breakdown-chip-${i}`}
                    onClick={() => onSelectBreakdownToken(tok)}
                    className={`px-2.5 py-1 rounded-lg text-sm font-bold transition-colors border ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950 border-amber-200 shadow'
                        : 'bg-slate-800/90 hover:bg-slate-700 text-white border-white/15'
                    }`}
                  >
                    {tok.text}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Word Header + Pronounce + Close */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-2">
              <span
                data-testid="rp-lookup-hanzi"
                className="text-2xl sm:text-3xl font-black text-white tracking-wide"
              >
                {word}
              </span>
              {entry?.sourceBadge && entry.sourceBadge !== entry.hskLevel && (
                <span
                  data-testid="rp-lookup-badge"
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold border ${
                    entry.isTargetVocab
                      ? 'bg-amber-400/20 text-amber-200 border-amber-300/45'
                      : 'bg-sky-500/20 text-sky-200 border-sky-300/40'
                  }`}
                >
                  {entry.sourceBadge}
                </span>
              )}
            </div>

            {entry?.pinyin && (
              <p
                data-testid="rp-lookup-pinyin"
                className="text-sm sm:text-base font-semibold mt-0.5"
                style={{ color: '#fde68a' }}
              >
                {entry.pinyin}
                {entry.hanViet ? (
                  <span className="text-xs text-slate-400 font-normal ml-2">
                    (Hán-Việt: {entry.hanViet})
                  </span>
                ) : null}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-testid="rp-lookup-speak"
              onClick={() => onSpeak(word)}
              className="px-2.5 py-1.5 rounded-xl bg-sky-500/25 hover:bg-sky-500/40 border border-sky-300/45 text-sky-100 text-xs font-bold flex items-center gap-1 transition-colors"
              aria-label={`Nghe phát âm ${word}`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              Nghe
            </button>
            <button
              type="button"
              data-testid="rp-lookup-close"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
              aria-label="Đóng tra từ"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Meaning & Metadata */}
        <div
          className="mt-3 p-3 rounded-xl border border-white/12 space-y-1.5"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.85)' }}
        >
          {entry ? (
            <>
              <div className="flex items-center gap-2 flex-wrap">
                {entry.pos && (
                  <span
                    data-testid="rp-lookup-pos"
                    className="px-2 py-0.5 rounded-md bg-indigo-500/25 border border-indigo-300/35 text-[11px] font-bold text-indigo-200"
                  >
                    {formatPartOfSpeech(entry.pos)}
                  </span>
                )}
                {entry.hskLevel && (
                  <span
                    data-testid="rp-lookup-hsk"
                    className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold ${
                      entry.hskLevel === 'HSK 1' || entry.hskLevel === 'HSK 2'
                        ? 'bg-emerald-500/20 border-emerald-300/40 text-emerald-200'
                        : entry.hskLevel === 'HSK 3'
                          ? 'bg-sky-500/20 border-sky-300/40 text-sky-200'
                          : entry.hskLevel === 'HSK 4'
                            ? 'bg-amber-500/20 border-amber-300/45 text-amber-200'
                            : entry.hskLevel === 'HSK 5+'
                              ? 'bg-violet-500/25 border-violet-300/40 text-violet-200'
                              : 'bg-teal-500/20 border-teal-300/40 text-teal-200'
                    }`}
                  >
                    {entry.hskLevel}
                  </span>
                )}
              </div>
              <p
                data-testid="rp-lookup-meaning"
                className="text-sm sm:text-base font-semibold leading-relaxed"
                style={{ color: '#e2e8f0' }}
              >
                {entry.meaningVi}
              </p>
            </>
          ) : (
            <div className="space-y-2">
              <p
                data-testid="rp-lookup-meaning"
                className="text-xs sm:text-sm text-slate-300 leading-relaxed"
              >
                Chữ này chưa có mục riêng trong kho từ HSK 3–4 của ứng dụng. Bạn
                có thể bấm <strong>Nghe</strong> hoặc xem nghĩa toàn câu bên dưới.
              </p>
              <a
                href={externalDictUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Tra nhanh trên Hanzii
              </a>
            </div>
          )}

          {contextSentenceVi && (
            <p className="text-xs text-slate-400 pt-1.5 border-t border-white/10">
              Ngữ cảnh câu: <span className="text-slate-200">“{contextSentenceVi}”</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
