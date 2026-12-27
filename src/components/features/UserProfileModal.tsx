import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookLock,
  Check,
  Crown,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ADMIN_DISPLAY_NAME,
  ADMIN_IMPERSONATION_ERROR_MSG,
  AdminLoginResult,
  AdminNoteSlideType,
  AdminNoteTagId,
  AdminSession,
  AdminVaultCourse,
  AdminVaultImportResult,
  AdminVaultMeta,
  AdminVaultNotesStore,
  FlattenedAdminNote,
  isReservedAdminUsername,
} from '../../utils/adminAuthVault';
import {
  ProfileImportResult,
  ProfileSwitchResult,
  UserProfileMeta,
} from '../../utils/userProfileStorage';
import {
  LIQUID_MODAL_CLOSE_DURATION_S,
  LIQUID_MODAL_CLOSE_EASE,
  LIQUID_MODAL_OPEN_DURATION_S,
  LIQUID_MODAL_OPEN_EASE,
} from '../../utils/uiBatch3Motion';
import { useLiquidModalOrigin } from '../../hooks/useLiquidModalOrigin';
import { AdminNotesVaultPanel } from './AdminNotesVaultPanel';
import { CloudSyncPanel } from './CloudSyncPanel';
import type { StudyNotebookExportPreset } from './StudyNotebookExportModal';
import type {
  CloudConnectionTestResult,
  CloudSyncStatus,
  SupabaseCloudConfig,
} from '../../utils/cloudSync';

type ModalTab = 'regular' | 'admin' | 'vault' | 'cloud';

interface UserProfileModalProps {
  open: boolean;
  isDark: boolean;
  activeProfile: UserProfileMeta | null;
  savedProfiles: UserProfileMeta[];
  adminSession: AdminSession | null;
  adminVaultNotes: AdminVaultNotesStore;
  adminVaultMeta: AdminVaultMeta | null;
  cloudConfig: SupabaseCloudConfig;
  cloudStatus: CloudSyncStatus;
  cloudIsOnline: boolean;
  cloudLastSyncedAt: string | null;
  cloudLastError: string | null;
  cloudPendingPush: boolean;
  onSaveCloudConfig: (next: SupabaseCloudConfig) => void;
  onResetDefaultCloudConfig: () => void;
  onToggleCloudAutoSync: (enabled: boolean) => void;
  onTestCloudConnection: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<CloudConnectionTestResult>;
  onManualCloudPush: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<{ ok: boolean; message: string }>;
  onManualCloudPull: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<{ ok: boolean; message: string }>;
  onSignInOrSwitch: (rawName: string) => ProfileSwitchResult;
  onDeleteProfile: (profileId: string) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => ProfileImportResult;
  onAdminLogin: (username: string, password: string) => Promise<AdminLoginResult>;
  onAdminLogout: () => void;
  onUpdateAdminVaultNote: (params: {
    course: AdminVaultCourse;
    lessonId: number;
    slideType: AdminNoteSlideType;
    id: string;
    label: string;
    content: string;
    tags?: AdminNoteTagId[];
    pinned?: boolean;
  }) => void;
  onJumpToAdminNote?: (item: FlattenedAdminNote) => void;
  onOpenStudyNotebookExport?: (preset?: StudyNotebookExportPreset) => void;
  onExportAdminVault: () => void;
  onImportAdminVault: (rawJson: string) => AdminVaultImportResult;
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
  adminSession,
  adminVaultNotes,
  adminVaultMeta,
  cloudConfig,
  cloudStatus,
  cloudIsOnline,
  cloudLastSyncedAt,
  cloudLastError,
  cloudPendingPush,
  onSaveCloudConfig,
  onResetDefaultCloudConfig,
  onToggleCloudAutoSync,
  onTestCloudConnection,
  onManualCloudPush,
  onManualCloudPull,
  onSignInOrSwitch,
  onDeleteProfile,
  onExportBackup,
  onImportBackup,
  onAdminLogin,
  onAdminLogout,
  onUpdateAdminVaultNote,
  onJumpToAdminNote,
  onOpenStudyNotebookExport,
  onExportAdminVault,
  onImportAdminVault,
  onClose,
}: UserProfileModalProps) {
  const isAdmin = Boolean(adminSession?.active);

  const [activeTab, setActiveTab] = useState<ModalTab>('regular');
  const [nameInput, setNameInput] = useState('');
  const [adminUserInput, setAdminUserInput] = useState('');
  const [adminPassInput, setAdminPassInput] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [adminSubmitting, setAdminSubmitting] = useState(false);
  const [impersonationBlocked, setImpersonationBlocked] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const regularInputRef = useRef<HTMLInputElement | null>(null);
  const adminUserInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const modalOrigin = useLiquidModalOrigin({
    open,
    panelRef,
    fallbackOrigin: '85% 0%',
  });

  useEffect(() => {
    if (!open) return;
    setActiveTab(isAdmin ? 'admin' : 'regular');
    setNameInput('');
    setAdminUserInput('');
    setAdminPassInput('');
    setShowAdminPass(false);
    setAdminSubmitting(false);
    setImpersonationBlocked(false);
    setFeedback(null);
    const timer = window.setTimeout(() => {
      if (!isAdmin) {
        regularInputRef.current?.focus();
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open, isAdmin]);

  // If Admin logs out while viewing the Vault tab, immediately leave Vault tab
  useEffect(() => {
    if (!isAdmin && activeTab === 'vault') {
      setActiveTab('regular');
    }
  }, [isAdmin, activeTab]);

  const handleTabChange = (nextTab: ModalTab) => {
    if (nextTab === 'vault' && !isAdmin) return;
    setActiveTab(nextTab);
    setFeedback(null);
    setImpersonationBlocked(false);
    if (nextTab === 'admin' && !isAdmin) {
      window.setTimeout(() => adminUserInputRef.current?.focus(), 40);
    } else if (nextTab === 'regular') {
      window.setTimeout(() => regularInputRef.current?.focus(), 40);
    }
  };

  const handleSubmitRegular = (e: React.FormEvent) => {
    e.preventDefault();
    setImpersonationBlocked(false);

    if (isReservedAdminUsername(nameInput)) {
      setImpersonationBlocked(true);
      setFeedback({
        type: 'error',
        text: ADMIN_IMPERSONATION_ERROR_MSG,
      });
      return;
    }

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

  const handleSubmitAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (adminSubmitting) return;
    setAdminSubmitting(true);
    setFeedback(null);

    try {
      const res = await onAdminLogin(adminUserInput, adminPassInput);
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: res.error ?? 'Tên đăng nhập hoặc mật khẩu Admin không chính xác.',
        });
        return;
      }

      setAdminUserInput('');
      setAdminPassInput('');
      setShowAdminPass(false);
      setFeedback({
        type: 'success',
        text: `Chào mừng ${ADMIN_DISPLAY_NAME}! Phiên Admin và Kho ghi chú riêng đã sẵn sàng.`,
      });
    } finally {
      setAdminSubmitting(false);
    }
  };

  const handleAdminLogoutClick = () => {
    onAdminLogout();
    setActiveTab('regular');
    setFeedback({
      type: 'success',
      text: 'Đã đăng xuất Admin và xóa sạch dữ liệu ghi chú Admin khỏi phiên hiển thị.',
    });
  };

  const handleQuickSwitch = (profile: UserProfileMeta) => {
    if (!isAdmin && activeProfile?.id === profile.id) return;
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
    <AnimatePresence>
      {open && (
        <motion.div
          key="user-profile-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
          data-testid="user-profile-modal"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: 0.24, ease: 'easeOut' },
          }}
          exit={{
            opacity: 0,
            transition: { duration: LIQUID_MODAL_CLOSE_DURATION_S, ease: 'easeIn' },
          }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/45 backdrop-blur-sm"
        >
          <motion.div
            ref={panelRef}
            data-testid="user-profile-modal-panel"
            data-liquid-origin={modalOrigin}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.84 }}
            animate={{
              opacity: 1,
              scale: 1,
              transition: {
                duration: LIQUID_MODAL_OPEN_DURATION_S,
                ease: LIQUID_MODAL_OPEN_EASE,
              },
            }}
            exit={{
              opacity: 0,
              scale: 0.88,
              transition: {
                duration: LIQUID_MODAL_CLOSE_DURATION_S,
                ease: LIQUID_MODAL_CLOSE_EASE,
              },
            }}
            style={{
              transformOrigin: modalOrigin,
              willChange: 'transform, opacity',
            }}
            className={`ios-glass relative w-full min-w-0 max-h-[90dvh] flex flex-col ${
              activeTab === 'vault'
                ? 'max-w-xl'
                : activeTab === 'cloud'
                  ? 'max-w-lg'
                  : 'max-w-md'
            } rounded-2xl border shadow-2xl overflow-hidden transition-[max-width] duration-200 ${
              isDark
                ? 'border-slate-700/80 text-slate-100'
                : 'border-slate-200/90 text-slate-900'
            }`}
          >
        {/* Header */}
        <div
          className={`px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-2.5 text-white shrink-0 ${
            isAdmin
              ? 'bg-gradient-to-r from-[#2E7D32] via-[#3E8E35] to-[#B45309]'
              : 'bg-[#559E2D]'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-white/18 border border-white/25 flex items-center justify-center shrink-0">
              {isAdmin ? (
                <Crown className="w-5 h-5 text-amber-200" />
              ) : (
                <User className="w-5 h-5" />
              )}
            </span>
            <div className="min-w-0">
              <h2
                id="profile-modal-title"
                className="text-sm sm:text-base font-extrabold leading-tight truncate"
              >
                {isAdmin ? `Quản trị viên · ${ADMIN_DISPLAY_NAME}` : 'Hồ sơ học tập cá nhân'}
              </h2>
              <p className="text-[11px] sm:text-xs text-white/90 truncate">
                {isAdmin
                  ? 'Đang ở chế độ Admin độc quyền · Kho ghi chú riêng đã mở khóa'
                  : activeProfile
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

        {/* Navigation Tabs: Regular | Admin Login | (Admin-only) Admin Notes Vault | Cloud Sync */}
        <div
          role="tablist"
          aria-label="Chế độ tài khoản"
          className={`px-2 sm:px-3.5 pt-2.5 pb-2 border-b grid gap-1 sm:gap-1.5 shrink-0 min-w-0 ${
            isAdmin ? 'grid-cols-4' : 'grid-cols-3'
          } ${
            isDark
              ? 'bg-slate-900/50 border-slate-700/80'
              : 'bg-slate-50/90 border-slate-200/80'
          }`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'regular'}
            data-testid="profile-tab-regular"
            onClick={() => handleTabChange('regular')}
            className={`min-w-0 inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'regular'
                ? 'bg-[#559E2D] text-white shadow-sm'
                : isDark
                  ? 'text-slate-300 hover:bg-slate-800'
                  : 'text-slate-600 hover:bg-white'
            }`}
          >
            <User className="hidden sm:block w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{isAdmin ? 'Thường' : 'Tài khoản'}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'admin'}
            data-testid="profile-tab-admin"
            onClick={() => handleTabChange('admin')}
            className={`min-w-0 inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'admin'
                ? isAdmin
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-slate-800 dark:bg-amber-600 text-white shadow-sm'
                : isDark
                  ? 'text-amber-300/90 hover:bg-slate-800'
                  : 'text-amber-800 hover:bg-amber-50'
            }`}
          >
            {isAdmin && (
              <Crown className="hidden sm:block w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">{isAdmin ? 'Admin' : '🔐 Admin'}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'vault'}
              data-testid="profile-tab-admin-vault"
              onClick={() => handleTabChange('vault')}
              className={`min-w-0 inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'vault'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : isDark
                    ? 'text-amber-200 hover:bg-slate-800'
                    : 'text-amber-900 hover:bg-amber-50'
              }`}
            >
              <span className="truncate">📒 Ghi chú</span>
            </button>
          )}

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cloud'}
            data-testid="profile-tab-cloud"
            aria-label="☁️ Đồng bộ Đám mây"
            onClick={() => handleTabChange('cloud')}
            className={`min-w-0 inline-flex items-center justify-center gap-1 px-1.5 sm:px-2 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === 'cloud'
                ? 'bg-sky-600 text-white shadow-sm'
                : isDark
                  ? 'text-sky-300 hover:bg-slate-800'
                  : 'text-sky-800 hover:bg-sky-50'
            }`}
          >
            <span className="truncate sm:hidden">☁️ Đám mây</span>
            <span className="truncate hidden sm:inline">☁️ Đồng bộ Đám mây</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-5 space-y-4 flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden slide-scroll">
          {/* TAB 1: REGULAR USER ACCOUNT */}
          {activeTab === 'regular' && (
            <>
              <form onSubmit={handleSubmitRegular} className="space-y-2.5">
                <label
                  htmlFor="profile-name-field"
                  className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
                >
                  Tạo mới hoặc đăng nhập bằng tên
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={regularInputRef}
                    id="profile-name-field"
                    type="text"
                    data-testid="profile-name-input"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (impersonationBlocked) setImpersonationBlocked(false);
                    }}
                    maxLength={32}
                    placeholder="Nhập tên của bạn (VD: Minh Anh, Lan...)"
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
                    Mỗi tài khoản thường có kho dữ liệu riêng 100% (tiến độ HSK 3 & 4, ghi chú
                    cá nhân, chuỗi ngày học, từ hay sai, BTVN, nhạc YouTube và cài đặt).
                  </span>
                </p>
              </form>

              {/* Inline Feedback Notice */}
              {feedback && (
                <div
                  data-testid="profile-feedback-msg"
                  role="status"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold leading-relaxed space-y-2 ${
                    feedback.type === 'success'
                      ? isDark
                        ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : isDark
                        ? 'bg-red-950/50 border-red-800/70 text-red-300'
                        : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  <p>{feedback.text}</p>
                  {impersonationBlocked && (
                    <button
                      type="button"
                      data-testid="switch-to-admin-tab-shortcut"
                      onClick={() => {
                        setAdminUserInput(ADMIN_DISPLAY_NAME);
                        handleTabChange('admin');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 transition-colors cursor-pointer"
                    >
                      <Lock className="w-3 h-3" />
                      <span>Chuyển sang tab 🔐 Đăng nhập Admin</span>
                    </button>
                  )}
                </div>
              )}

              {/* Saved Regular Accounts on This Device (1-Click Quick Switch) */}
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
                    Chưa có tài khoản thường nào được lưu. Nhập tên ở trên để bắt đầu lưu dữ
                    liệu riêng của bạn.
                  </p>
                ) : (
                  <div
                    data-testid="saved-profiles-list"
                    className="space-y-1.5 max-h-40 overflow-y-auto slide-scroll pr-0.5"
                  >
                    {savedProfiles.map((profile) => {
                      const isCurrent = !isAdmin && activeProfile?.id === profile.id;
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

              {/* Study Notebook Export (#10 — A4 PDF / Anki CSV) available for all learners */}
              {onOpenStudyNotebookExport && (
                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/80">
                  <button
                    type="button"
                    data-testid="profile-open-notebook-export-btn"
                    onClick={() => onOpenStudyNotebookExport()}
                    className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#559E2D] hover:bg-[#2E7D32] text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
                  >
                    <span>📤 Xuất Sổ tay Ôn thi (PDF A4 / Anki CSV)</span>
                  </button>
                </div>
              )}

              {/* Portable Backup Export & Restore (.json) for regular profiles */}
              {!isAdmin && (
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
              )}
            </>
          )}

          {/* TAB 2: ADMIN LOGIN / ACTIVE ADMIN SESSION */}
          {activeTab === 'admin' && (
            <div className="space-y-4">
              {isAdmin ? (
                <div className="space-y-3">
                  <div
                    data-testid="admin-active-card"
                    className={`rounded-xl border p-4 space-y-2.5 ${
                      isDark
                        ? 'bg-amber-950/30 border-amber-700/60'
                        : 'bg-amber-50/90 border-amber-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Crown className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-slate-900 dark:text-amber-100">
                          👑 {ADMIN_DISPLAY_NAME}
                        </p>
                        <p className="text-xs text-amber-800 dark:text-amber-300">
                          Phiên Admin đang hoạt động · Lưu ghi chú trực tiếp vào kho riêng
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                      <div
                        className={`rounded-lg px-3 py-2 border ${
                          isDark
                            ? 'bg-slate-900/60 border-slate-700/80'
                            : 'bg-white border-amber-200/80'
                        }`}
                      >
                        <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          Ghi chú trong kho Admin
                        </p>
                        <p className="text-base font-extrabold text-amber-700 dark:text-amber-300 tabular-nums">
                          {adminVaultMeta?.totalNotes ?? 0} mục
                        </p>
                      </div>
                      <div
                        className={`rounded-lg px-3 py-2 border ${
                          isDark
                            ? 'bg-slate-900/60 border-slate-700/80'
                            : 'bg-white border-amber-200/80'
                        }`}
                      >
                        <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                          Đăng nhập lúc
                        </p>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 tabular-nums mt-1">
                          {adminSession ? formatShortDate(adminSession.loggedInAt) : ''}
                        </p>
                      </div>
                    </div>
                  </div>

                  {feedback && (
                    <div
                      data-testid="profile-feedback-msg"
                      role="status"
                      className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      data-testid="open-admin-vault-btn"
                      onClick={() => handleTabChange('vault')}
                      className="oppo-water-btn-green inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-white text-xs font-extrabold cursor-pointer"
                    >
                      <BookLock className="w-4 h-4 shrink-0" />
                      <span>Mở 📒 Kho ghi chú Admin</span>
                    </button>

                    <button
                      type="button"
                      data-testid="admin-logout-btn"
                      onClick={handleAdminLogoutClick}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-red-950/40 border-red-800/70 text-red-300 hover:bg-red-900/60'
                          : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'
                      }`}
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>Đăng xuất Admin</span>
                    </button>
                  </div>

                  {onOpenStudyNotebookExport && (
                    <button
                      type="button"
                      data-testid="admin-tab-open-notebook-export-btn"
                      onClick={() => onOpenStudyNotebookExport({ includeAdminNotes: true })}
                      className={`w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-slate-800 hover:bg-slate-700 border-emerald-700/70 text-emerald-300'
                          : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-[#2E7D32]'
                      }`}
                    >
                      <span>📤 Xuất Sổ tay Ôn thi (PDF A4 / Anki CSV)</span>
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSubmitAdmin} className="space-y-3">
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                      isDark
                        ? 'bg-amber-950/25 border-amber-800/50 text-amber-200'
                        : 'bg-amber-50/80 border-amber-200 text-amber-900'
                    }`}
                  >
                    <KeyRound className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      Xác thực bằng mã băm SHA-256 cục bộ để mở khóa tài khoản quản trị{' '}
                      <strong>{ADMIN_DISPLAY_NAME}</strong> và kho lưu trữ ghi chú riêng biệt.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-username-field"
                      className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
                    >
                      Tên đăng nhập Admin
                    </label>
                    <input
                      ref={adminUserInputRef}
                      id="admin-username-field"
                      type="text"
                      data-testid="admin-username-input"
                      autoComplete="username"
                      value={adminUserInput}
                      onChange={(e) => setAdminUserInput(e.target.value)}
                      placeholder="Nhập tên đăng nhập Admin..."
                      className={`w-full px-3 py-2 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
                        isDark
                          ? 'bg-[#0F172A] border-slate-700 text-slate-100 placeholder:text-slate-500'
                          : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                      }`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="admin-password-field"
                      className="block text-xs font-extrabold text-slate-700 dark:text-slate-200"
                    >
                      Mật khẩu Admin
                    </label>
                    <div className="relative">
                      <input
                        id="admin-password-field"
                        type={showAdminPass ? 'text' : 'password'}
                        data-testid="admin-password-input"
                        autoComplete="current-password"
                        value={adminPassInput}
                        onChange={(e) => setAdminPassInput(e.target.value)}
                        placeholder="Nhập mật khẩu..."
                        className={`w-full pl-3 pr-10 py-2 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
                          isDark
                            ? 'bg-[#0F172A] border-slate-700 text-slate-100 placeholder:text-slate-500'
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400'
                        }`}
                      />
                      <button
                        type="button"
                        data-testid="admin-password-toggle"
                        onClick={() => setShowAdminPass((v) => !v)}
                        aria-label={showAdminPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        title={showAdminPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {showAdminPass ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {feedback && (
                    <div
                      data-testid="profile-feedback-msg"
                      role="status"
                      className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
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

                  <button
                    type="submit"
                    data-testid="admin-login-submit"
                    disabled={adminSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2E7D32] to-[#B45309] hover:brightness-110 disabled:opacity-60 text-white text-sm font-extrabold shadow-sm transition-all cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>{adminSubmitting ? 'Đang xác thực...' : 'Đăng nhập Admin'}</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: ADMIN-ONLY NOTES VAULT MANAGER (NEVER RENDERED FOR NON-ADMIN) */}
          {activeTab === 'vault' && isAdmin && (
            <AdminNotesVaultPanel
              isDark={isDark}
              notesStore={adminVaultNotes}
              meta={adminVaultMeta}
              onUpdateNote={onUpdateAdminVaultNote}
              onJumpToNote={onJumpToAdminNote}
              onOpenStudyNotebookExport={onOpenStudyNotebookExport}
              onExportVault={onExportAdminVault}
              onImportVault={onImportAdminVault}
            />
          )}

          {/* TAB 4: CLOUD SYNC (SUPABASE REST API — PHONE <-> LAPTOP) */}
          {activeTab === 'cloud' && (
            <CloudSyncPanel
              isDark={isDark}
              isAdmin={isAdmin}
              activeProfile={activeProfile}
              config={cloudConfig}
              status={cloudStatus}
              isOnline={cloudIsOnline}
              lastSyncedAt={cloudLastSyncedAt}
              lastError={cloudLastError}
              pendingPush={cloudPendingPush}
              onSaveConfig={onSaveCloudConfig}
              onResetDefaultConfig={onResetDefaultCloudConfig}
              onToggleAutoSync={onToggleCloudAutoSync}
              onTestConnection={onTestCloudConnection}
              onManualPush={onManualCloudPush}
              onManualPull={onManualCloudPull}
              onSwitchToRegularTab={() => handleTabChange('regular')}
              onSwitchToAdminTab={() => handleTabChange('admin')}
            />
          )}
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
