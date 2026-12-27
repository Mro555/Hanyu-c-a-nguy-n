import React, { useEffect, useState } from 'react';
import {
  Check,
  Cloud,
  CloudOff,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  User,
  WifiOff,
} from 'lucide-react';
import { ADMIN_DISPLAY_NAME } from '../../utils/adminAuthVault';
import {
  CLOUD_SYNC_TABLE,
  CloudConnectionTestResult,
  CloudSyncStatus,
  DEFAULT_SUPABASE_KEY,
  DEFAULT_SUPABASE_URL,
  SUPABASE_TABLE_SQL_SNIPPET,
  SupabaseCloudConfig,
  formatSyncClockHHmm,
  maskSupabaseKey,
} from '../../utils/cloudSync';
import { UserProfileMeta } from '../../utils/userProfileStorage';

export interface CloudSyncPanelProps {
  isDark: boolean;
  isAdmin: boolean;
  activeProfile: UserProfileMeta | null;
  config: SupabaseCloudConfig;
  status: CloudSyncStatus;
  isOnline: boolean;
  lastSyncedAt: string | null;
  lastError: string | null;
  pendingPush: boolean;
  onSaveConfig: (next: SupabaseCloudConfig) => void;
  onResetDefaultConfig: () => void;
  onToggleAutoSync: (enabled: boolean) => void;
  onTestConnection: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<CloudConnectionTestResult>;
  onManualPush: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<{ ok: boolean; message: string }>;
  onManualPull: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<{ ok: boolean; message: string }>;
  onSwitchToRegularTab?: () => void;
  onSwitchToAdminTab?: () => void;
}

export function CloudSyncPanel({
  isDark,
  isAdmin,
  activeProfile,
  config,
  status,
  isOnline,
  lastSyncedAt,
  lastError,
  pendingPush,
  onSaveConfig,
  onResetDefaultConfig,
  onToggleAutoSync,
  onTestConnection,
  onManualPush,
  onManualPull,
  onSwitchToRegularTab,
  onSwitchToAdminTab,
}: CloudSyncPanelProps) {
  const [urlDraft, setUrlDraft] = useState(config.url);
  const [keyDraft, setKeyDraft] = useState(config.key);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [actionBusy, setActionBusy] = useState<'push' | 'pull' | null>(null);
  const [testResult, setTestResult] = useState<CloudConnectionTestResult | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    setUrlDraft(config.url);
    setKeyDraft(config.key);
  }, [config.url, config.key]);

  const hasAccount = isAdmin || Boolean(activeProfile);
  const isConfigDirty =
    urlDraft.trim().replace(/\/+$/, '') !== config.url.trim().replace(/\/+$/, '') ||
    keyDraft.trim() !== config.key.trim();
  const isDefaultConfig =
    urlDraft.trim().replace(/\/+$/, '') === DEFAULT_SUPABASE_URL &&
    keyDraft.trim() === DEFAULT_SUPABASE_KEY;

  const effectiveStatus: CloudSyncStatus = !isOnline
    ? 'offline'
    : actionBusy !== null || testing
      ? 'syncing'
      : status;

  const syncedClock = formatSyncClockHHmm(lastSyncedAt);

  const statusMeta = (() => {
    switch (effectiveStatus) {
      case 'syncing':
        return {
          label: '🟡 Đang đồng bộ...',
          badgeClass: isDark
            ? 'bg-amber-950/45 border-amber-700/70 text-amber-200'
            : 'bg-amber-50 border-amber-300 text-amber-900',
        };
      case 'offline':
        return {
          label: '📡 Offline (chờ có mạng)',
          badgeClass: isDark
            ? 'bg-slate-800/90 border-slate-600 text-slate-200'
            : 'bg-slate-100 border-slate-300 text-slate-700',
        };
      case 'error':
        return {
          label: '🔴 Lỗi kết nối',
          badgeClass: isDark
            ? 'bg-red-950/50 border-red-800/70 text-red-300'
            : 'bg-red-50 border-red-200 text-red-700',
        };
      case 'synced':
        return {
          label: syncedClock
            ? `🟢 Đã đồng bộ lúc ${syncedClock}`
            : '🟢 Đã đồng bộ đám mây',
          badgeClass: isDark
            ? 'bg-emerald-950/45 border-emerald-700/70 text-emerald-300'
            : 'bg-emerald-50 border-emerald-300 text-emerald-800',
        };
      default:
        return {
          label: syncedClock
            ? `🟢 Đã đồng bộ lúc ${syncedClock}`
            : '🟢 Sẵn sàng đồng bộ đám mây',
          badgeClass: isDark
            ? 'bg-emerald-950/35 border-emerald-800/60 text-emerald-300'
            : 'bg-emerald-50/90 border-emerald-200 text-emerald-800',
        };
    }
  })();

  const persistDraftIfNeeded = (): { url: string; key: string } => {
    const cleanUrl = urlDraft.trim().replace(/\/+$/, '') || DEFAULT_SUPABASE_URL;
    const cleanKey = keyDraft.trim() || DEFAULT_SUPABASE_KEY;
    if (isConfigDirty) {
      onSaveConfig({
        url: cleanUrl,
        key: cleanKey,
        autoSync: config.autoSync,
      });
    }
    return { url: cleanUrl, key: cleanKey };
  };

  const handleTestClick = async () => {
    if (testing) return;
    setTesting(true);
    setActionFeedback(null);
    const activeCfg = persistDraftIfNeeded();
    try {
      const res = await onTestConnection(activeCfg);
      setTestResult(res);
    } finally {
      setTesting(false);
    }
  };

  const handlePushClick = async () => {
    if (!hasAccount || actionBusy || !isOnline) return;
    setActionBusy('push');
    setActionFeedback(null);
    const activeCfg = persistDraftIfNeeded();
    try {
      const res = await onManualPush(activeCfg);
      setActionFeedback({
        type: res.ok ? 'success' : 'error',
        text: res.message,
      });
    } finally {
      setActionBusy(null);
    }
  };

  const handlePullClick = async () => {
    if (!hasAccount || actionBusy || !isOnline) return;
    setActionBusy('pull');
    setActionFeedback(null);
    const activeCfg = persistDraftIfNeeded();
    try {
      const res = await onManualPull(activeCfg);
      setActionFeedback({
        type: res.ok ? 'success' : 'error',
        text: res.message,
      });
    } finally {
      setActionBusy(null);
    }
  };

  const handleResetDefault = () => {
    onResetDefaultConfig();
    setUrlDraft(DEFAULT_SUPABASE_URL);
    setKeyDraft(DEFAULT_SUPABASE_KEY);
    setTestResult(null);
    setActionFeedback({
      type: 'success',
      text: 'Đã khôi phục cấu hình Supabase mặc định sẵn sàng dùng ngay.',
    });
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_TABLE_SQL_SNIPPET);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div data-testid="cloud-sync-panel" className="space-y-3.5">
      {/* Live Status & Active Vault Card */}
      <div
        className={`rounded-xl border p-3.5 space-y-2.5 ${
          isDark
            ? 'bg-slate-900/65 border-slate-700/80'
            : 'bg-slate-50/90 border-slate-200/90'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                isAdmin
                  ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
                  : 'bg-[#559E2D]/15 text-[#2E7D32] dark:text-emerald-300'
              }`}
            >
              {isOnline ? <Cloud className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                Đồng bộ Điện thoại ↔ Laptop
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isAdmin
                  ? `👑 Kho Admin riêng (${ADMIN_DISPLAY_NAME})`
                  : activeProfile
                    ? `👤 Kho cá nhân (${activeProfile.name})`
                    : 'Chưa đăng nhập tài khoản để đồng bộ'}
              </p>
            </div>
          </div>

          <span
            data-testid="cloud-sync-status-badge"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-extrabold whitespace-nowrap ${statusMeta.badgeClass}`}
          >
            {effectiveStatus === 'syncing' && (
              <Loader2 className="w-3 h-3 animate-spin shrink-0" />
            )}
            <span>{statusMeta.label}</span>
          </span>
        </div>

        {pendingPush && !isOnline && (
          <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>Có thay đổi mới trên máy — sẽ tự đẩy lên mây ngay khi có mạng.</span>
          </p>
        )}

        {effectiveStatus === 'error' && lastError && !testResult && (
          <p
            data-testid="cloud-sync-last-error"
            className="text-[11px] leading-relaxed text-red-600 dark:text-red-300 font-semibold"
          >
            {lastError}
          </p>
        )}

        {!hasAccount && (
          <div
            className={`rounded-lg border px-3 py-2 text-[11px] space-y-2 ${
              isDark
                ? 'bg-amber-950/30 border-amber-800/60 text-amber-200'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <p className="leading-relaxed">
              Vui lòng đăng nhập <strong>Admin (👑 {ADMIN_DISPLAY_NAME})</strong> hoặc tạo{' '}
              <strong>Tài khoản thường</strong> để bật kho đồng bộ đám mây riêng biệt.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {onSwitchToAdminTab && (
                <button
                  type="button"
                  onClick={onSwitchToAdminTab}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold cursor-pointer"
                >
                  <Crown className="w-3 h-3" />
                  <span>Đăng nhập Admin</span>
                </button>
              )}
              {onSwitchToRegularTab && (
                <button
                  type="button"
                  onClick={onSwitchToRegularTab}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#559E2D] hover:bg-[#2E7D32] text-white text-[11px] font-bold cursor-pointer"
                >
                  <User className="w-3 h-3" />
                  <span>Tài khoản thường</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Smart Auto-Sync Toggle (Default ON) */}
      <div
        className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 ${
          isDark
            ? 'bg-slate-900/50 border-slate-700/80'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
            Tự động đồng bộ thông minh
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
            Tự tải bản mới khi mở app/đăng nhập · Tự đẩy ngầm sau 3 giây khi có thay đổi.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={config.autoSync}
          aria-label="Bật hoặc tắt tự động đồng bộ đám mây"
          data-testid="cloud-auto-sync-toggle"
          onClick={() => onToggleAutoSync(!config.autoSync)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#559E2D]/50 ${
            config.autoSync
              ? 'bg-[#559E2D]'
              : isDark
                ? 'bg-slate-700'
                : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
              config.autoSync ? 'translate-x-5.5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>

      {/* 2 Manual Sync Buttons: Push & Pull */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          data-testid="cloud-sync-push-btn"
          disabled={!hasAccount || !isOnline || actionBusy !== null}
          onClick={handlePushClick}
          className="oppo-water-btn-green inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-white text-xs font-extrabold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {actionBusy === 'push' && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
          <span>⬆️ Đẩy dữ liệu lên mây</span>
        </button>

        <button
          type="button"
          data-testid="cloud-sync-pull-btn"
          disabled={!hasAccount || !isOnline || actionBusy !== null}
          onClick={handlePullClick}
          className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-extrabold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
            isDark
              ? 'bg-sky-950/50 hover:bg-sky-900/60 border-sky-700/70 text-sky-200'
              : 'bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-900'
          }`}
        >
          {actionBusy === 'pull' && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
          <span>⬇️ Tải dữ liệu từ mây về</span>
        </button>
      </div>

      {/* Action Feedback Banner */}
      {actionFeedback && (
        <div
          data-testid="cloud-action-feedback"
          role="status"
          className={`rounded-xl border px-3 py-2 text-xs font-semibold leading-relaxed ${
            actionFeedback.type === 'success'
              ? isDark
                ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : isDark
                ? 'bg-red-950/50 border-red-800/70 text-red-300'
                : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {actionFeedback.text}
        </div>
      )}

      {/* Supabase REST API Config Form (Pre-filled with Default Values) */}
      <div
        className={`rounded-xl border p-3.5 space-y-3 ${
          isDark
            ? 'bg-slate-900/45 border-slate-700/80'
            : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
            Cấu hình Supabase REST API
          </p>
          {!isDefaultConfig && (
            <button
              type="button"
              data-testid="cloud-reset-default-btn"
              onClick={handleResetDefault}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#2E7D32] dark:text-slate-400 dark:hover:text-emerald-300 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Dùng mặc định</span>
            </button>
          )}
        </div>

        <div className="space-y-1">
          <label
            htmlFor="cloud-supabase-url-field"
            className="block text-[11px] font-bold text-slate-600 dark:text-slate-300"
          >
            Supabase Project URL
          </label>
          <input
            id="cloud-supabase-url-field"
            type="url"
            data-testid="cloud-supabase-url-input"
            value={urlDraft}
            onChange={(e) => {
              setUrlDraft(e.target.value);
              setTestResult(null);
            }}
            placeholder={DEFAULT_SUPABASE_URL}
            className={`w-full px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#559E2D]/50 ${
              isDark
                ? 'bg-[#0F172A] border-slate-700 text-slate-100 placeholder:text-slate-500'
                : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
            }`}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="cloud-supabase-key-field"
              className="block text-[11px] font-bold text-slate-600 dark:text-slate-300"
            >
              Publishable / Anon Key
            </label>
            {!showKey && keyDraft.trim() && (
              <span
                data-testid="cloud-key-masked-preview"
                className="text-[10px] font-mono text-slate-400 dark:text-slate-500 truncate max-w-[180px]"
              >
                {maskSupabaseKey(keyDraft)}
              </span>
            )}
          </div>
          <div className="relative">
            <input
              id="cloud-supabase-key-field"
              type={showKey ? 'text' : 'password'}
              data-testid="cloud-supabase-key-input"
              value={keyDraft}
              onChange={(e) => {
                setKeyDraft(e.target.value);
                setTestResult(null);
              }}
              placeholder="sb_publishable_..."
              className={`w-full pl-3 pr-9 py-2 rounded-xl border text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#559E2D]/50 ${
                isDark
                  ? 'bg-[#0F172A] border-slate-700 text-slate-100 placeholder:text-slate-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400'
              }`}
            />
            <button
              type="button"
              data-testid="cloud-key-visibility-toggle"
              onClick={() => setShowKey((v) => !v)}
              aria-label={showKey ? 'Ẩn khóa API' : 'Hiện khóa API'}
              title={showKey ? 'Ẩn khóa API' : 'Hiện khóa API'}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            data-testid="cloud-test-connection-btn"
            disabled={testing || !isOnline}
            onClick={handleTestClick}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-extrabold transition-colors disabled:opacity-50 cursor-pointer ${
              isDark
                ? 'bg-emerald-950/50 hover:bg-emerald-900/60 border-emerald-700/70 text-emerald-200'
                : 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-[#2E7D32]'
            }`}
          >
            {testing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{testing ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}</span>
          </button>

          {isConfigDirty && (
            <button
              type="button"
              data-testid="cloud-save-config-btn"
              onClick={() => {
                persistDraftIfNeeded();
                setActionFeedback({
                  type: 'success',
                  text: 'Đã lưu cấu hình Supabase vào máy.',
                });
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#559E2D] hover:bg-[#2E7D32] text-white text-xs font-extrabold cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Lưu</span>
            </button>
          )}
        </div>

        {/* Connection Test Result Banner */}
        {testResult && (
          <div
            data-testid="cloud-test-result"
            role="status"
            className={`rounded-xl border px-3 py-2.5 text-xs space-y-2 ${
              testResult.ok
                ? isDark
                  ? 'bg-emerald-950/55 border-emerald-600/70 text-emerald-200'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : isDark
                  ? 'bg-red-950/55 border-red-800/70 text-red-200'
                  : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <p className="font-bold leading-relaxed">
              {testResult.ok ? '🟢 ' : '🔴 '}
              {testResult.message}
            </p>
            {testResult.tableMissing && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold opacity-90">
                    Lệnh SQL tạo bảng public.{CLOUD_SYNC_TABLE}:
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-bold hover:bg-slate-800 cursor-pointer"
                  >
                    {copiedSql ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Sao chép SQL</span>
                      </>
                    )}
                  </button>
                </div>
                <pre
                  className={`p-2 rounded-lg text-[10px] font-mono overflow-x-auto leading-relaxed ${
                    isDark ? 'bg-slate-950 text-slate-200' : 'bg-white/90 text-slate-800 border border-red-200'
                  }`}
                >
                  {SUPABASE_TABLE_SQL_SNIPPET}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Scope & Offline-First Security Summary */}
      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#559E2D] dark:text-emerald-400 shrink-0 mt-0.5" />
        <span>
          <strong>Offline-first:</strong> Mất mạng vẫn học và lưu trên máy bình thường. Gói đồng bộ
          gồm {isAdmin ? 'Kho ghi chú Admin (thẻ màu & ghim), SRS, Thi thử, Pomodoro, Theme VIP, ' : ''}
          tiến độ HSK 3/4, Streak, Heatmap, từ hay sai, nhạc YouTube BGM, kỷ lục 4 game và cài đặt.
        </span>
      </p>
    </div>
  );
}
