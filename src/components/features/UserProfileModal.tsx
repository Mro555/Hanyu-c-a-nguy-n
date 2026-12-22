import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  LogIn,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ProfileImportResult,
  ProfileSwitchResult,
  UserProfileMeta,
} from '../../utils/userProfileStorage';

interface UserProfileModalProps {
  open: boolean;
  isDark: boolean;
  activeProfile: UserProfileMeta | null;
  savedProfiles: UserProfileMeta[];
  onSignInOrSwitch: (rawName: string) => ProfileSwitchResult;
  onDeleteProfile: (profileId: string) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => ProfileImportResult;
  onClose: () => void;
}

function formatShortDate(timestamp: number): string {
  try {
    const dt = new Date(timestamp);
    const d = String(dt.getDate()).padStart(2, '0');
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const y = dt.getFullYear();
    return `${d}/${m}/${y}`;
  } catch {
    return '';
  }
}

export function UserProfileModal({
  open,
  isDark,
  activeProfile,
  savedProfiles,
  onSignInOrSwitch,
  onDeleteProfile,
  onExportBackup,
  onImportBackup,
  onClose,
}: UserProfileModalProps) {
  const [nameInput, setNameInput] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setNameInput('');
    setFeedback(null);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onSignInOrSwitch(nameInput);
    if (!res.ok) {
      setFeedback({
        type: 'error',
        text: res.error ?? 'Không thể đăng nhập tài khoản này.',
      });
      return;
    }

    setNameInput('');
    if (res.migratedGuestData) {
      setFeedback({
        type: 'success',
        text: `Đã tạo tài khoản "${res.profile?.name}" và tự động sao lưu toàn bộ tiến độ hiện có!`,
      });
    } else if (res.isNewProfile) {
      setFeedback({
        type: 'success',
        text: `Đã tạo tài khoản mới "${res.profile?.name}" với kho dữ liệu riêng biệt.`,
      });
    } else {
      setFeedback({
        type: 'success',
        text: `Đã chuyển sang tài khoản "${res.profile?.name}" và khôi phục dữ liệu.`,
      });
    }
  };

  const handleQuickSwitch = (profile: UserProfileMeta) => {
    if (activeProfile?.id === profile.id) return;
    const res = onSignInOrSwitch(profile.name);
    if (res.ok) {
      setFeedback({
        type: 'success',
        text: `Đã chuyển sang tài khoản "${profile.name}" — dữ liệu đã khôi phục 100%.`,
      });
    }
  };

  const handleExportClick = () => {
    onExportBackup();
    setFeedback({
      type: 'success',
      text: `Đã tải xuống file sao lưu (.json) cho ${
        activeProfile ? `tài khoản "${activeProfile.name}"` : 'phiên học hiện tại'
      }.`,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportBackup(text);
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: res.error ?? 'Không thể đọc file sao lưu.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: `Đã khôi phục thành công ${res.restoredKeyCount ?? 0} mục dữ liệu${
            res.profile ? ` cho tài khoản "${res.profile.name}"` : ''
          }!`,
        });
      }
    };
    reader.onerror = () => {
      setFeedback({
        type: 'error',
        text: 'Lỗi khi đọc file từ thiết bị. Vui lòng thử lại.',
      });
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      data-testid="user-profile-modal"
      onClick={onClose}
      className="ios-backdrop-fade fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`ios-glass ios-pop-in relative w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden ${
          isDark
            ? 'border-slate-700/80 text-slate-100'
            : 'border-slate-200/90 text-slate-900'
        }`}
      >
        {/* Header */}
        <div className="bg-[#559E2D] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2
                id="profile-modal-title"
                className="text-base font-extrabold leading-tight truncate"
              >
                Hồ sơ học tập cá nhân
              </h2>
              <p className="text-xs text-white/90 truncate">
                {activeProfile
                  ? `Đang đăng nhập: ${activeProfile.name}`
                  : 'Chưa đặt tên · Nhập tên để lưu tiến độ riêng'}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="profile-modal-close-btn"
            onClick={onClose}
            aria-label="Đóng quản lý tài khoản"
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[78vh] overflow-y-auto slide-scroll">
          {/* Create / Sign-in Form */}
          <form onSubmit={handleSubmit} className="space-y-2.5">
            <label
              htmlFor="profile-name-field"
              className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
            >
              Tạo mới hoặc đăng nhập bằng tên
            </label>
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                id="profile-name-field"
                type="text"
                data-testid="profile-name-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                maxLength={32}
                placeholder="Nhập tên của bạn (VD: Nguyên, Minh Anh...)"
                className={`flex-1 min-w-0 px-3 py-2 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#559E2D]/50 ${
                  isDark
                    ? 'bg-[#0F172A] border-slate-700 text-slate-100 placeholder:text-slate-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                }`}
              />
              <button
                type="submit"
                data-testid="profile-submit-btn"
                className="oppo-water-btn-green inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-white text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap shrink-0"
              >
                {activeProfile ? (
                  <UserPlus className="w-4 h-4 shrink-0" />
                ) : (
                  <LogIn className="w-4 h-4 shrink-0" />
                )}
                <span>Vào học</span>
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#559E2D] dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Mỗi tài khoản có kho dữ liệu riêng 100% (tiến độ HSK 3 & 4, ghi chú,
                chuỗi ngày học, từ hay sai, BTVN, nhạc YouTube và cài đặt).
              </span>
            </p>
          </form>

          {/* Inline Feedback Notice */}
          {feedback && (
            <div
              data-testid="profile-feedback-msg"
              role="status"
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold leading-relaxed ${
                feedback.type === 'success'
                  ? isDark
                    ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : isDark
                    ? 'bg-red-950/50 border-red-800/70 text-red-300'
                    : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Saved Accounts on This Device (1-Click Quick Switch) */}
          <div className="space-y-2 pt-1 border-t border-slate-200/80 dark:border-slate-700/80">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                Tài khoản đã lưu trên máy ({savedProfiles.length})
              </h3>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                Bấm để chuyển nhanh
              </span>
            </div>

            {savedProfiles.length === 0 ? (
              <p
                data-testid="saved-profiles-empty"
                className="text-xs text-slate-500 dark:text-slate-400 py-2"
              >
                Chưa có tài khoản nào được lưu. Nhập tên ở trên để bắt đầu lưu dữ liệu
                riêng của bạn.
              </p>
            ) : (
              <div
                data-testid="saved-profiles-list"
                className="space-y-1.5 max-h-44 overflow-y-auto slide-scroll pr-0.5"
              >
                {savedProfiles.map((profile) => {
                  const isCurrent = activeProfile?.id === profile.id;
                  return (
                    <div
                      key={profile.id}
                      data-testid={`saved-profile-row-${profile.id}`}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                        isCurrent
                          ? isDark
                            ? 'bg-emerald-950/40 border-emerald-600/60'
                            : 'bg-[#EEF8EA] border-[#8CC63F]/80'
                          : isDark
                            ? 'bg-slate-800/60 border-slate-700/70 hover:border-slate-500'
                            : 'bg-slate-50 border-slate-200/90 hover:border-[#8CC63F]/70'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid={`profile-switch-${profile.id}`}
                        onClick={() => handleQuickSwitch(profile)}
                        className="ios-no-press flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                      >
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                            isCurrent
                              ? 'bg-[#559E2D] text-white'
                              : isDark
                                ? 'bg-slate-700 text-slate-200'
                                : 'bg-white border border-slate-200 text-slate-700'
                          }`}
                        >
                          {profile.name.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold truncate text-slate-900 dark:text-slate-100">
                            {profile.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                            {isCurrent
                              ? 'Đang sử dụng'
                              : `Hoạt động: ${formatShortDate(profile.lastActiveAt)}`}
                          </p>
                        </div>
                      </button>

                      {isCurrent ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#2E7D32] dark:text-emerald-300 shrink-0">
                          <Check className="w-3.5 h-3.5" />
                          <span>Đang chọn</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          data-testid={`profile-delete-${profile.id}`}
                          onClick={() => {
                            onDeleteProfile(profile.id);
                            setFeedback({
                              type: 'success',
                              text: `Đã xóa hồ sơ "${profile.name}" khỏi thiết bị.`,
                            });
                          }}
                          aria-label={`Xóa tài khoản ${profile.name}`}
                          title={`Xóa tài khoản ${profile.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Portable Backup Export & Restore (.json) */}
          <div className="space-y-2 pt-3 border-t border-slate-200/80 dark:border-slate-700/80">
            <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              Sao lưu & Đồng bộ sang thiết bị khác
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-testid="profile-export-btn"
                onClick={handleExportClick}
                className={`oppo-water-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
                  isDark ? 'text-slate-100' : 'text-slate-800'
                }`}
              >
                <Download className="w-3.5 h-3.5 shrink-0 text-[#559E2D] dark:text-emerald-400" />
                <span>Xuất sao lưu (.json)</span>
              </button>

              <button
                type="button"
                data-testid="profile-import-btn"
                onClick={() => fileInputRef.current?.click()}
                className={`oppo-water-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer whitespace-nowrap ${
                  isDark ? 'text-slate-100' : 'text-slate-800'
                }`}
              >
                <Upload className="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>Khôi phục (.json)</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                data-testid="profile-import-file"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Chọn file sao lưu JSON để khôi phục dữ liệu"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
