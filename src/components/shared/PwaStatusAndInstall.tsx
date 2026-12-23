import React, { useState } from 'react';
import { CheckCircle2, Download, Share } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWA';
import { resolveOfflineIndicator } from '../../utils/pwaCaching';

/**
 * Subtle, non-intrusive floating offline indicator badge.
 * Renders ONLY when the device loses network connectivity so the UI stays spotless online.
 */
export const OfflineStatusBadge: React.FC = () => {
  const isOnline = useOnlineStatus();
  const indicator = resolveOfflineIndicator(isOnline);

  if (!indicator.visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-status-badge"
      className="fixed bottom-3 left-3 z-[55] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-amber-400/70 dark:border-amber-500/60 bg-slate-900/88 dark:bg-slate-950/92 text-amber-200 text-xs font-extrabold shadow-lg backdrop-blur-md pointer-events-none select-none"
    >
      <span
        aria-hidden="true"
        className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0"
      />
      <span>📡 {indicator.label}</span>
    </div>
  );
};

/**
 * Compact PWA Installation & Offline readiness panel embedded inside SettingsPopover.
 * Keeps the top navbar completely uncluttered while giving Android/Desktop/iOS users
 * one-tap PWA installation or iOS "Add to Home Screen" steps.
 */
export const PwaInstallSettingsSection: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { isStandalone, isIOS, canInstallNative, promptInstall } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div
      data-testid="settings-pwa-section"
      className="rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/55 dark:bg-emerald-950/30 p-2.5 space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[11px] font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
            <span aria-hidden="true">📲</span>
            <span>Ứng dụng Offline (PWA)</span>
          </div>
          <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
            {isStandalone
              ? 'Đang chạy như ứng dụng độc lập trên thiết bị.'
              : 'Cài lên màn hình chính để học HSK & nghe MP3 đã tải khi mất mạng.'}
          </p>
        </div>

        <span
          className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
            isOnline
              ? 'bg-emerald-100/90 dark:bg-emerald-900/60 border-emerald-300/80 dark:border-emerald-700/70 text-emerald-800 dark:text-emerald-200'
              : 'bg-amber-100/90 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isOnline ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          {isOnline ? 'Trực tuyến' : 'Offline'}
        </span>
      </div>

      {isStandalone ? (
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Đã cài đặt 汉语 của Nguyên trên máy</span>
        </div>
      ) : canInstallNative ? (
        <button
          type="button"
          data-testid="pwa-install-btn"
          onClick={() => void promptInstall()}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition-colors cursor-pointer shadow-xs"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Cài đặt ứng dụng về điện thoại</span>
        </button>
      ) : (
        <div className="space-y-1.5">
          <button
            type="button"
            data-testid="pwa-install-guide-btn"
            onClick={() => setShowGuide((prev) => !prev)}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-300/80 dark:border-emerald-700/70 bg-white/80 dark:bg-slate-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 text-[11px] font-bold transition-colors cursor-pointer"
          >
            {isIOS ? (
              <Share className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Download className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {showGuide
                ? 'Ẩn hướng dẫn cài đặt'
                : 'Hướng dẫn thêm vào Màn hình chính'}
            </span>
          </button>

          {showGuide && (
            <div className="rounded-lg bg-white/85 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/70 px-2.5 py-2 text-[10px] text-slate-600 dark:text-slate-300 space-y-1 leading-relaxed">
              <p>
                <strong className="text-slate-800 dark:text-slate-100">
                  iPhone / iPad (Safari):
                </strong>{' '}
                Bấm biểu tượng <strong>Chia sẻ (⎋)</strong> ở thanh dưới → chọn{' '}
                <strong>Thêm vào MH chính</strong>.
              </p>
              <p>
                <strong className="text-slate-800 dark:text-slate-100">
                  Android (Chrome):
                </strong>{' '}
                Bấm menu <strong>⋮</strong> góc trên phải → chọn{' '}
                <strong>Cài đặt ứng dụng</strong>.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
