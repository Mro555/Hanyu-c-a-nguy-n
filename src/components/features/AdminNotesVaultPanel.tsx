import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Download,
  Edit3,
  Lock,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AdminNoteSlideType,
  AdminVaultCourse,
  AdminVaultImportResult,
  AdminVaultMeta,
  AdminVaultNotesStore,
  FlattenedAdminNote,
  flattenAdminVaultNotes,
} from '../../utils/adminAuthVault';

interface AdminNotesVaultPanelProps {
  isDark: boolean;
  notesStore: AdminVaultNotesStore;
  meta: AdminVaultMeta | null;
  onUpdateNote: (params: {
    course: AdminVaultCourse;
    lessonId: number;
    slideType: AdminNoteSlideType;
    id: string;
    label: string;
    content: string;
  }) => void;
  onExportVault: () => void;
  onImportVault: (rawJson: string) => AdminVaultImportResult;
}

function formatDateTime(ts: number | null | undefined): string {
  if (!ts || !Number.isFinite(ts)) return 'Chưa có';
  try {
    const dt = new Date(ts);
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const y = dt.getFullYear();
    return `${hh}:${mm} · ${d}/${m}/${y}`;
  } catch {
    return 'Chưa có';
  }
}

function getSlideTypeLabel(slideType: AdminNoteSlideType): string {
  if (slideType === 'vocab') return 'Từ vựng';
  if (slideType === 'study_summary') return 'Tổng kết ôn tập';
  return 'Ghi chú slide';
}

export function AdminNotesVaultPanel({
  isDark,
  notesStore,
  meta,
  onUpdateNote,
  onExportVault,
  onImportVault,
}: AdminNotesVaultPanelProps) {
  const [courseFilter, setCourseFilter] = useState<'all' | AdminVaultCourse>('all');
  const [lessonFilter, setLessonFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [draftContent, setDraftContent] = useState('');
  const [vaultFeedback, setVaultFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const importFileRef = useRef<HTMLInputElement | null>(null);

  const allNotes = useMemo(() => flattenAdminVaultNotes(notesStore), [notesStore]);

  const availableLessons = useMemo(() => {
    const set = new Set<number>();
    for (const item of allNotes) {
      if (courseFilter === 'all' || item.course === courseFilter) {
        set.add(item.lessonId);
      }
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [allNotes, courseFilter]);

  const filteredNotes = useMemo(() => {
    const lessonNum =
      lessonFilter === 'all' ? null : Number.isFinite(Number(lessonFilter)) ? Number(lessonFilter) : null;
    return flattenAdminVaultNotes(notesStore, {
      course: courseFilter,
      lessonId: lessonNum,
      query,
    });
  }, [notesStore, courseFilter, lessonFilter, query]);

  const makeItemKey = (item: FlattenedAdminNote) =>
    `${item.course}:${item.lessonId}:${item.slideType}:${item.id}`;

  const handleStartEdit = (item: FlattenedAdminNote) => {
    setEditingKey(makeItemKey(item));
    setDraftContent(item.content);
  };

  const handleSaveEdit = (item: FlattenedAdminNote) => {
    onUpdateNote({
      course: item.course,
      lessonId: item.lessonId,
      slideType: item.slideType,
      id: item.id,
      label: item.label,
      content: draftContent,
    });
    setEditingKey(null);
    setDraftContent('');
    setVaultFeedback({
      type: 'success',
      text: draftContent.trim()
        ? `Đã cập nhật ghi chú "${item.label}" trong kho Admin.`
        : `Đã xóa ghi chú "${item.label}" khỏi kho Admin.`,
    });
  };

  const handleDeleteItem = (item: FlattenedAdminNote) => {
    onUpdateNote({
      course: item.course,
      lessonId: item.lessonId,
      slideType: item.slideType,
      id: item.id,
      label: item.label,
      content: '',
    });
    if (editingKey === makeItemKey(item)) {
      setEditingKey(null);
    }
    setVaultFeedback({
      type: 'success',
      text: `Đã xóa ghi chú "${item.label}" khỏi kho Admin.`,
    });
  };

  const handleExportClick = () => {
    onExportVault();
    setVaultFeedback({
      type: 'success',
      text: `Đã xuất bản sao lưu Kho ghi chú Admin (.json) gồm ${allNotes.length} ghi chú.`,
    });
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportVault(text);
      if (!res.ok) {
        setVaultFeedback({
          type: 'error',
          text: res.error ?? 'Không thể khôi phục kho ghi chú Admin.',
        });
      } else {
        setVaultFeedback({
          type: 'success',
          text: `Đã khôi phục thành công ${res.totalNotes ?? 0} ghi chú vào Kho Admin!`,
        });
      }
    };
    reader.onerror = () => {
      setVaultFeedback({
        type: 'error',
        text: 'Lỗi đọc file từ thiết bị. Vui lòng thử lại.',
      });
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div data-testid="admin-notes-vault-panel" className="space-y-3">
      {/* Stats Header */}
      <div
        className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 ${
          isDark
            ? 'bg-amber-950/30 border-amber-700/50 text-amber-100'
            : 'bg-amber-50/80 border-amber-200 text-amber-950'
        }`}
      >
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div>
            <p className="text-xs font-extrabold leading-tight">
              Kho lưu trữ ghi chú độc quyền Admin
            </p>
            <p className="text-[11px] text-amber-800/85 dark:text-amber-300/85 tabular-nums">
              <span data-testid="admin-vault-total-count">{meta?.totalNotes ?? allNotes.length}</span> ghi chú · Cập nhật:{' '}
              {formatDateTime(meta?.updatedAt)}
            </p>
          </div>
        </div>
        {meta?.lastBackupAt && (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800/80 dark:text-amber-300/80 tabular-nums">
            <Clock className="w-3 h-3" />
            <span>Sao lưu: {formatDateTime(meta.lastBackupAt)}</span>
          </span>
        )}
      </div>

      {/* Search & Course / Lesson Filters */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            data-testid="admin-vault-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm chữ Hán, nội dung ghi chú hoặc số bài..."
            className={`w-full pl-8 pr-8 py-1.5 rounded-xl border text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
              isDark
                ? 'bg-[#0F172A] border-slate-700 text-slate-100 placeholder:text-slate-500'
                : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
            {(
              [
                { key: 'all', label: 'Tất cả' },
                { key: 'hsk3', label: 'HSK 3' },
                { key: 'hsk4', label: 'HSK 4' },
              ] as const
            ).map((opt) => {
              const active = courseFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  data-testid={`admin-vault-filter-${opt.key}`}
                  onClick={() => {
                    setCourseFilter(opt.key);
                    setLessonFilter('all');
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#559E2D] text-white shadow-2xs'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <select
            data-testid="admin-vault-lesson-filter"
            aria-label="Lọc ghi chú theo số bài"
            value={lessonFilter}
            onChange={(e) => setLessonFilter(e.target.value)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer focus:outline-none ${
              isDark
                ? 'bg-[#0F172A] border-slate-700 text-slate-100'
                : 'bg-white border-slate-300 text-slate-800'
            }`}
          >
            <option value="all">Tất cả bài ({availableLessons.length})</option>
            {availableLessons.map((num) => (
              <option key={num} value={String(num)}>
                {num === 0 ? 'Ghi chú chung' : `Bài ${num}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inline Feedback */}
      {vaultFeedback && (
        <div
          data-testid="admin-vault-feedback"
          role="status"
          className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
            vaultFeedback.type === 'success'
              ? isDark
                ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : isDark
                ? 'bg-red-950/50 border-red-800/70 text-red-300'
                : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {vaultFeedback.text}
        </div>
      )}

      {/* Notes List */}
      <div
        data-testid="admin-vault-list"
        className="space-y-2 max-h-60 overflow-y-auto slide-scroll pr-0.5"
      >
        {filteredNotes.length === 0 ? (
          <div
            data-testid="admin-vault-empty"
            className={`rounded-xl border border-dashed px-4 py-6 text-center text-xs ${
              isDark
                ? 'border-slate-700 text-slate-400'
                : 'border-slate-300 text-slate-500'
            }`}
          >
            <BookOpen className="w-5 h-5 mx-auto mb-1.5 opacity-60" />
            {allNotes.length === 0
              ? 'Kho ghi chú Admin chưa có mục nào. Khi bạn thêm ghi chú ở từ vựng, Flashcard hoặc slide tổng kết, hệ thống sẽ tự động lưu vào đây.'
              : 'Không tìm thấy ghi chú nào khớp với bộ lọc hiện tại.'}
          </div>
        ) : (
          filteredNotes.map((item) => {
            const key = makeItemKey(item);
            const isEditing = editingKey === key;
            return (
              <div
                key={key}
                data-testid={`admin-vault-item-${item.course}-${item.lessonId}-${item.id}`}
                className={`rounded-xl border p-3 space-y-1.5 ${
                  isDark
                    ? 'bg-slate-800/70 border-slate-700/80'
                    : 'bg-slate-50/90 border-slate-200/90'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        item.course === 'hsk4'
                          ? 'bg-sky-600 text-white'
                          : 'bg-[#559E2D] text-white'
                      }`}
                    >
                      {item.course === 'hsk4' ? 'HSK 4' : 'HSK 3'}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        isDark
                          ? 'bg-slate-700 text-slate-200'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {item.lessonId === 0 ? 'Chung' : `Bài ${item.lessonId}`}
                    </span>
                    <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                      {getSlideTypeLabel(item.slideType)}
                    </span>
                    <span className="font-cn text-sm font-extrabold text-slate-900 dark:text-slate-100">
                      {item.label}
                    </span>
                  </div>

                  {!isEditing && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        aria-label={`Sửa ghi chú ${item.label}`}
                        className="p-1 rounded-md text-slate-400 hover:text-[#2E7D32] dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item)}
                        aria-label={`Xóa ghi chú ${item.label}`}
                        className="p-1 rounded-md text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="space-y-1.5 pt-1">
                    <textarea
                      rows={3}
                      value={draftContent}
                      onChange={(e) => setDraftContent(e.target.value)}
                      className={`w-full rounded-lg border px-2.5 py-1.5 text-xs leading-relaxed focus:outline-none focus:border-[#559E2D] ${
                        isDark
                          ? 'bg-[#0F172A] border-slate-600 text-slate-100'
                          : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingKey(null)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-600 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#559E2D] text-white text-[11px] font-bold cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Lưu</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap break-words">
                    {item.content}
                  </p>
                )}

                <p className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                  Cập nhật: {formatDateTime(item.updatedAt)}
                  {item.migratedAt ? ' · Đã di trú từ bản cũ' : ''}
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* Dedicated Admin Vault Backup Buttons */}
      <div className="space-y-2 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80">
        <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
          Sao lưu riêng Kho ghi chú Admin
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="admin-vault-export-btn"
            onClick={handleExportClick}
            className={`oppo-water-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
              isDark ? 'text-amber-200' : 'text-amber-900'
            }`}
          >
            <Download className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>Xuất kho ghi chú Admin (.json)</span>
          </button>

          <button
            type="button"
            data-testid="admin-vault-import-btn"
            onClick={() => importFileRef.current?.click()}
            className={`oppo-water-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
              isDark ? 'text-slate-100' : 'text-slate-800'
            }`}
          >
            <Upload className="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
            <span>Nhập/Khôi phục kho (.json)</span>
          </button>

          <input
            ref={importFileRef}
            type="file"
            accept=".json,application/json"
            data-testid="admin-vault-import-file"
            onChange={handleImportFileChange}
            className="sr-only"
            aria-label="Chọn file sao lưu kho ghi chú Admin JSON để khôi phục"
          />
        </div>
      </div>
    </div>
  );
}
