import {
  ADMIN_NOTE_TAG_OPTIONS,
  AdminNoteTagId,
  getAdminNoteTagOption,
} from '../../utils/adminAuthVault';

interface AdminNoteTagPickerProps {
  selectedTags: AdminNoteTagId[];
  pinned: boolean;
  onChangeTags: (nextTags: AdminNoteTagId[]) => void;
  onChangePinned: (nextPinned: boolean) => void;
  compact?: boolean;
}

/**
 * Compact Admin-only color tag multi-select + Pin toggle bar.
 * Shown directly inside Admin note editors (Word Lookup, Study Summary, Flashcard, Admin Vault).
 */
export function AdminNoteTagPicker({
  selectedTags,
  pinned,
  onChangeTags,
  onChangePinned,
  compact = false,
}: AdminNoteTagPickerProps) {
  const toggleTag = (tagId: AdminNoteTagId) => {
    if (selectedTags.includes(tagId)) {
      onChangeTags(selectedTags.filter((t) => t !== tagId));
    } else {
      onChangeTags([...selectedTags, tagId]);
    }
  };

  return (
    <div
      data-testid="admin-note-tag-picker"
      className="flex items-center flex-wrap gap-1.5"
    >
      <button
        type="button"
        data-testid="admin-note-pin-toggle"
        aria-pressed={pinned}
        onClick={() => onChangePinned(!pinned)}
        className={`inline-flex items-center gap-1 rounded-full border font-bold transition-colors cursor-pointer ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
        } ${
          pinned
            ? 'bg-amber-500 border-amber-600 text-slate-950 shadow-2xs'
            : 'bg-white/85 dark:bg-slate-800/80 border-amber-300/90 dark:border-amber-700/70 text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40'
        }`}
      >
        <span aria-hidden="true">📌</span>
        <span>{pinned ? 'Đã ghim' : 'Ghim'}</span>
      </button>

      {ADMIN_NOTE_TAG_OPTIONS.map((opt) => {
        const active = selectedTags.includes(opt.id);
        return (
          <button
            key={opt.id}
            type="button"
            data-testid={`admin-note-tag-${opt.id}`}
            aria-pressed={active}
            onClick={() => toggleTag(opt.id)}
            className={`inline-flex items-center gap-1 rounded-full border font-bold transition-colors cursor-pointer ${
              compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
            } ${active ? opt.chipActiveClass : opt.chipIdleClass}`}
          >
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

interface AdminNoteTagBadgesProps {
  tags?: AdminNoteTagId[];
  pinned?: boolean;
  compact?: boolean;
}

export function AdminNoteTagBadges({
  tags = [],
  pinned = false,
  compact = false,
}: AdminNoteTagBadgesProps) {
  if (!pinned && tags.length === 0) return null;

  return (
    <div className="flex items-center flex-wrap gap-1">
      {pinned && (
        <span
          data-testid="admin-note-pinned-badge"
          className={`inline-flex items-center gap-0.5 rounded-full border font-extrabold bg-amber-100 dark:bg-amber-950/70 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200 ${
            compact ? 'px-1.5 py-0.5 text-[9.5px]' : 'px-2 py-0.5 text-[10px]'
          }`}
        >
          <span aria-hidden="true">📌</span>
          <span>Ghim</span>
        </span>
      )}
      {tags.map((tagId) => {
        const opt = getAdminNoteTagOption(tagId);
        return (
          <span
            key={tagId}
            data-testid={`admin-note-badge-${tagId}`}
            className={`inline-flex items-center rounded-full border font-bold ${
              compact ? 'px-1.5 py-0.5 text-[9.5px]' : 'px-2 py-0.5 text-[10px]'
            } ${opt.badgeClass}`}
          >
            {opt.label}
          </span>
        );
      })}
    </div>
  );
}
