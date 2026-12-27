import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CLOUD_SYNC_DEBOUNCE_MS,
  CloudConnectionTestResult,
  CloudSyncRole,
  CloudSyncStatus,
  SupabaseCloudConfig,
  applyCloudSyncPayload,
  buildCloudSyncPayload,
  getCloudSyncMetaForVault,
  loadSupabaseConfig,
  pullFromCloud,
  pushToCloud,
  resetSupabaseConfigToDefault,
  resolveCloudVaultId,
  saveSupabaseConfig,
  shouldAutoApplyCloudSnapshot,
  testCloudConnection,
  updateCloudSyncMetaForVault,
} from '../utils/cloudSync';
import { UserProfileMeta, syncActiveProfileSnapshot } from '../utils/userProfileStorage';

export interface UseCloudSyncOptions {
  isAdmin: boolean;
  activeProfile: UserProfileMeta | null;
  changeToken: string;
  onCloudPayloadApplied: (role: CloudSyncRole) => void;
}

export interface UseCloudSyncResult {
  cloudConfig: SupabaseCloudConfig;
  cloudStatus: CloudSyncStatus;
  cloudIsOnline: boolean;
  cloudLastSyncedAt: string | null;
  cloudLastError: string | null;
  cloudPendingPush: boolean;
  cloudToast: string | null;
  handleSaveCloudConfig: (next: SupabaseCloudConfig) => void;
  handleResetDefaultCloudConfig: () => void;
  handleToggleCloudAutoSync: (enabled: boolean) => void;
  handleTestCloudConnection: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<CloudConnectionTestResult>;
  handleManualCloudPush: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<{ ok: boolean; message: string }>;
  handleManualCloudPull: (
    overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
  ) => Promise<{ ok: boolean; message: string }>;
}

export function useCloudSync({
  isAdmin,
  activeProfile,
  changeToken,
  onCloudPayloadApplied,
}: UseCloudSyncOptions): UseCloudSyncResult {
  const [cloudConfig, setCloudConfig] = useState<SupabaseCloudConfig>(() =>
    loadSupabaseConfig()
  );
  const [cloudIsOnline, setCloudIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'idle'
  );
  const [cloudLastSyncedAt, setCloudLastSyncedAt] = useState<string | null>(null);
  const [cloudLastError, setCloudLastError] = useState<string | null>(null);
  const [cloudPendingPush, setCloudPendingPush] = useState<boolean>(false);
  const [cloudToast, setCloudToast] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const debounceTimerRef = useRef<number | null>(null);
  const suppressAutoPushUntilRef = useRef<number>(0);
  const prevAccountKeyRef = useRef<string>('');
  const prevChangeTokenRef = useRef<string>(changeToken);
  const activeVaultIdRef = useRef<string | null>(null);
  const cloudConfigRef = useRef<SupabaseCloudConfig>(cloudConfig);
  const onCloudPayloadAppliedRef = useRef(onCloudPayloadApplied);

  cloudConfigRef.current = cloudConfig;
  onCloudPayloadAppliedRef.current = onCloudPayloadApplied;

  const showToast = useCallback((message: string, durationMs: number = 3400) => {
    setCloudToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setCloudToast(null);
      toastTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const executePush = useCallback(
    async (options: {
      overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>;
      silent?: boolean;
    }): Promise<{ ok: boolean; message: string }> => {
      const resolved = await resolveCloudVaultId({ isAdmin, activeProfile });
      if (!resolved) {
        return {
          ok: false,
          message: 'Vui lòng đăng nhập tài khoản trước khi đẩy dữ liệu lên mây.',
        };
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        updateCloudSyncMetaForVault(resolved.vaultId, {
          pendingPush: true,
          lastLocalChangeAt: Date.now(),
        });
        setCloudPendingPush(true);
        setCloudStatus('offline');
        const msg = '📡 Đang Offline — dữ liệu đã lưu trên máy và sẽ tự đẩy khi có mạng.';
        if (!options.silent) showToast(msg);
        return { ok: false, message: msg };
      }

      syncActiveProfileSnapshot();
      const cfg = options.overrideConfig ?? cloudConfigRef.current;
      const payload = buildCloudSyncPayload({
        role: resolved.role,
        displayName: resolved.displayName,
      });

      setCloudStatus('syncing');
      setCloudLastError(null);

      const res = await pushToCloud({
        config: cfg,
        vaultId: resolved.vaultId,
        payload,
      });

      if (!res.ok) {
        if (res.isOffline) {
          updateCloudSyncMetaForVault(resolved.vaultId, { pendingPush: true });
          setCloudPendingPush(true);
          setCloudStatus('offline');
        } else {
          setCloudStatus('error');
          setCloudLastError(res.error ?? 'Lỗi đẩy dữ liệu lên mây.');
        }
        const msg = res.error ?? 'Không thể đẩy dữ liệu lên mây.';
        if (!options.silent) showToast(`🔴 ${msg}`);
        return { ok: false, message: msg };
      }

      const syncedAt = res.updatedAt ?? new Date().toISOString();
      updateCloudSyncMetaForVault(resolved.vaultId, {
        lastSyncedAt: syncedAt,
        lastCloudUpdatedAt: syncedAt,
        pendingPush: false,
      });
      setCloudLastSyncedAt(syncedAt);
      setCloudPendingPush(false);
      setCloudLastError(null);
      setCloudStatus('synced');

      const okMsg = '☁️ Đã đẩy toàn bộ dữ liệu lên đám mây thành công!';
      if (!options.silent) showToast(okMsg);
      return { ok: true, message: okMsg };
    },
    [isAdmin, activeProfile, showToast]
  );

  const executePull = useCallback(
    async (options: {
      overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>;
      autoOnlyIfNewer?: boolean;
      silentIfUpToDate?: boolean;
    }): Promise<{ ok: boolean; message: string; applied?: boolean }> => {
      const resolved = await resolveCloudVaultId({ isAdmin, activeProfile });
      if (!resolved) {
        return {
          ok: false,
          message: 'Vui lòng đăng nhập tài khoản trước khi tải dữ liệu từ mây.',
        };
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setCloudStatus('offline');
        const msg = '📡 Thiết bị đang Offline — không thể tải dữ liệu từ mây.';
        if (!options.silentIfUpToDate) showToast(msg);
        return { ok: false, message: msg };
      }

      const cfg = options.overrideConfig ?? cloudConfigRef.current;
      setCloudStatus('syncing');
      setCloudLastError(null);

      const res = await pullFromCloud({
        config: cfg,
        vaultId: resolved.vaultId,
      });

      if (!res.ok) {
        if (res.isOffline) {
          setCloudStatus('offline');
        } else {
          setCloudStatus('error');
          setCloudLastError(res.error ?? 'Lỗi tải dữ liệu từ mây.');
        }
        const msg = res.error ?? 'Không thể tải dữ liệu từ mây.';
        if (!options.silentIfUpToDate) showToast(`🔴 ${msg}`);
        return { ok: false, message: msg };
      }

      const localMeta = getCloudSyncMetaForVault(resolved.vaultId);

      if (!res.found || !res.record) {
        setCloudStatus(localMeta.lastSyncedAt ? 'synced' : 'idle');
        const msg = 'Chưa có bản sao lưu nào trên mây cho tài khoản này. Bạn có thể bấm "⬆️ Đẩy dữ liệu lên mây" trước.';
        if (!options.silentIfUpToDate) showToast(msg);
        return { ok: true, applied: false, message: msg };
      }

      if (options.autoOnlyIfNewer) {
        const shouldApply = shouldAutoApplyCloudSnapshot({
          cloudUpdatedAt: res.record.updated_at,
          localMeta,
        });

        if (!shouldApply) {
          // If local has pending offline edits newer than cloud, push them now
          if (localMeta.pendingPush) {
            await executePush({ overrideConfig: cfg, silent: true });
            return { ok: true, applied: false, message: 'Đã đẩy bản cục bộ mới hơn lên mây.' };
          }
          setCloudLastSyncedAt(localMeta.lastSyncedAt ?? res.record.updated_at);
          setCloudStatus('synced');
          return { ok: true, applied: false, message: 'Dữ liệu trên máy đã là mới nhất.' };
        }
      }

      // Suppress debounced auto-push while rehydrating pulled state
      suppressAutoPushUntilRef.current = Date.now() + 2500;

      const applied = applyCloudSyncPayload({
        payload: res.record.payload,
        role: resolved.role,
      });

      if (!applied.ok) {
        setCloudStatus('error');
        setCloudLastError(applied.error ?? 'Không thể áp dụng dữ liệu từ mây.');
        const msg = applied.error ?? 'Không thể áp dụng dữ liệu từ mây.';
        if (!options.silentIfUpToDate) showToast(`🔴 ${msg}`);
        return { ok: false, message: msg };
      }

      updateCloudSyncMetaForVault(resolved.vaultId, {
        lastSyncedAt: res.record.updated_at,
        lastCloudUpdatedAt: res.record.updated_at,
        pendingPush: false,
      });
      setCloudLastSyncedAt(res.record.updated_at);
      setCloudPendingPush(false);
      setCloudLastError(null);
      setCloudStatus('synced');

      onCloudPayloadAppliedRef.current(resolved.role);

      const toastMsg = options.autoOnlyIfNewer
        ? '☁️ Đã đồng bộ dữ liệu mới nhất'
        : `☁️ Đã tải và khôi phục dữ liệu từ mây (${applied.appliedKeyCount} mục)!`;
      showToast(toastMsg);

      return { ok: true, applied: true, message: toastMsg };
    },
    [isAdmin, activeProfile, executePush, showToast]
  );

  // Sync local meta & run automatic pull check on app open / account login / account switch
  useEffect(() => {
    let cancelled = false;
    const accountKey = isAdmin
      ? 'admin'
      : activeProfile
        ? `user:${activeProfile.id}`
        : 'guest';

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    const initVault = async () => {
      // Suppress auto-push during boot/login/account-switch state rehydration
      suppressAutoPushUntilRef.current = Date.now() + 2500;
      const resolved = await resolveCloudVaultId({ isAdmin, activeProfile });
      if (cancelled) return;

      activeVaultIdRef.current = resolved?.vaultId ?? null;
      prevAccountKeyRef.current = accountKey;

      if (!resolved) {
        setCloudLastSyncedAt(null);
        setCloudPendingPush(false);
        setCloudLastError(null);
        const onlineNow = typeof navigator !== 'undefined' ? navigator.onLine : true;
        setCloudStatus(onlineNow ? 'idle' : 'offline');
        return;
      }

      const meta = getCloudSyncMetaForVault(resolved.vaultId);
      setCloudLastSyncedAt(meta.lastSyncedAt);
      setCloudPendingPush(meta.pendingPush);
      setCloudLastError(null);

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setCloudStatus('offline');
        return;
      }

      if (cloudConfigRef.current.autoSync) {
        await executePull({
          autoOnlyIfNewer: true,
          silentIfUpToDate: true,
        });
      } else {
        setCloudStatus(meta.lastSyncedAt ? 'synced' : 'idle');
      }
    };

    void initVault();

    return () => {
      cancelled = true;
    };
  }, [isAdmin, activeProfile?.id, executePull]);

  // Network online / offline lifecycle listeners (Offline-first recovery)
  useEffect(() => {
    const handleOnline = () => {
      setCloudIsOnline(true);
      if (!cloudConfigRef.current.autoSync) {
        setCloudStatus((prev) => (prev === 'offline' ? 'idle' : prev));
        return;
      }
      const vaultId = activeVaultIdRef.current;
      if (!vaultId) {
        setCloudStatus('idle');
        return;
      }
      const meta = getCloudSyncMetaForVault(vaultId);
      if (meta.pendingPush) {
        void executePush({ silent: true });
      } else {
        void executePull({ autoOnlyIfNewer: true, silentIfUpToDate: true });
      }
    };

    const handleOffline = () => {
      setCloudIsOnline(false);
      setCloudStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [executePull, executePush]);

  // 3-second debounced silent background push whenever tracked local data changes
  useEffect(() => {
    if (prevChangeTokenRef.current === changeToken) {
      return;
    }
    const prevAccountPrefix = prevChangeTokenRef.current.split(':')[0];
    const nextAccountPrefix = changeToken.split(':')[0];
    prevChangeTokenRef.current = changeToken;

    if (prevAccountPrefix !== nextAccountPrefix) {
      return;
    }
    if (!isAdmin && !activeProfile) return;
    if (Date.now() < suppressAutoPushUntilRef.current) return;

    const vaultId = activeVaultIdRef.current;
    if (vaultId) {
      updateCloudSyncMetaForVault(vaultId, {
        lastLocalChangeAt: Date.now(),
        pendingPush: true,
      });
      setCloudPendingPush(true);
    }

    if (!cloudConfig.autoSync) return;

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setCloudStatus('offline');
      return;
    }

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      if (Date.now() < suppressAutoPushUntilRef.current) return;
      void executePush({ silent: true });
    }, CLOUD_SYNC_DEBOUNCE_MS);
  }, [changeToken, isAdmin, activeProfile, cloudConfig.autoSync, executePush]);

  const handleSaveCloudConfig = useCallback((next: SupabaseCloudConfig) => {
    const saved = saveSupabaseConfig(next);
    setCloudConfig(saved);
    setCloudLastError(null);
  }, []);

  const handleResetDefaultCloudConfig = useCallback(() => {
    const reset = resetSupabaseConfigToDefault(undefined, cloudConfigRef.current.autoSync);
    setCloudConfig(reset);
    setCloudLastError(null);
  }, []);

  const handleToggleCloudAutoSync = useCallback((enabled: boolean) => {
    const saved = saveSupabaseConfig({
      ...cloudConfigRef.current,
      autoSync: enabled,
    });
    setCloudConfig(saved);
  }, []);

  const handleTestCloudConnection = useCallback(
    async (
      overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>
    ): Promise<CloudConnectionTestResult> => {
      const cfg = overrideConfig ?? cloudConfigRef.current;
      const res = await testCloudConnection(cfg);
      if (res.ok) {
        setCloudLastError(null);
        setCloudStatus((prev) => (prev === 'error' ? 'idle' : prev));
      } else if (res.isOffline) {
        setCloudStatus('offline');
      } else {
        setCloudLastError(res.message);
        setCloudStatus('error');
      }
      return res;
    },
    []
  );

  const handleManualCloudPush = useCallback(
    (overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>) =>
      executePush({ overrideConfig, silent: false }),
    [executePush]
  );

  const handleManualCloudPull = useCallback(
    (overrideConfig?: Pick<SupabaseCloudConfig, 'url' | 'key'>) =>
      executePull({
        overrideConfig,
        autoOnlyIfNewer: false,
        silentIfUpToDate: false,
      }),
    [executePull]
  );

  return {
    cloudConfig,
    cloudStatus,
    cloudIsOnline,
    cloudLastSyncedAt,
    cloudLastError,
    cloudPendingPush,
    cloudToast,
    handleSaveCloudConfig,
    handleResetDefaultCloudConfig,
    handleToggleCloudAutoSync,
    handleTestCloudConnection,
    handleManualCloudPush,
    handleManualCloudPull,
  };
}
