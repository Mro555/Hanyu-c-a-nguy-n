import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_PASSWORD_SHA256,
  ADMIN_USERNAME_SHA256,
  STORAGE_ADMIN_SESSION_KEY,
  STORAGE_ADMIN_VAULT_META_KEY,
  STORAGE_ADMIN_VAULT_MIGRATED_KEY,
  STORAGE_ADMIN_VAULT_NOTES_KEY,
  createAdminVaultBackupPayload,
  createEmptyAdminVaultNotes,
  flattenAdminVaultNotes,
  getAdminStudySummaryNote,
  importAdminVaultBackupJson,
  isReservedAdminUsername,
  loadAdminVaultNotes,
  loginAdminAccount,
  projectAdminVocabNotesMap,
  runOneTimeAdminVaultMigration,
  saveAdminVault,
  sha256Hex,
  upsertAdminVaultNote,
  verifyAdminCredentials,
} from './adminAuthVault';
import {
  PROFILE_VAULT_KEY_PREFIX,
  StorageLike,
  collectManagedStorageData,
  createProfileBackupPayload,
  signInOrSwitchProfile,
} from './userProfileStorage';

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
    removeItem(key: string) {
      map.delete(key);
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
  };
}

test('SHA-256 constants match specification and Web Crypto verifies exact credentials cleanly', async () => {
  assert.equal(
    ADMIN_USERNAME_SHA256,
    '80346cb007d535561beb04cf359b072ac94c2f7efe5c3b347506e402c5e281bc'
  );
  assert.equal(
    ADMIN_PASSWORD_SHA256,
    'd3d50c4762a565af35331eb8e3d7c775e73240103801520316074ddbc5e13c80'
  );

  // Username hash matches normalized 'a nguyên nè'
  const usernameDigest = await sha256Hex('  A NGUYÊN NÈ  '.trim().toLowerCase());
  assert.equal(usernameDigest, ADMIN_USERNAME_SHA256);

  // Synthetic test password hash proves case & whitespace sensitivity
  const syntheticPassHash = await sha256Hex('Test Pass 123!');
  assert.equal(
    await verifyAdminCredentials('  A Nguyên Nè ', 'Test Pass 123!', {
      expectedPasswordHash: syntheticPassHash,
    }),
    true
  );
  // Password casing mismatch must fail
  assert.equal(
    await verifyAdminCredentials('A nguyên nè', 'test pass 123!', {
      expectedPasswordHash: syntheticPassHash,
    }),
    false
  );
  // Extra whitespace in password must fail
  assert.equal(
    await verifyAdminCredentials('A nguyên nè', ' Test Pass 123!', {
      expectedPasswordHash: syntheticPassHash,
    }),
    false
  );
  // Wrong username must fail
  assert.equal(
    await verifyAdminCredentials('Nguyên', 'Test Pass 123!', {
      expectedPasswordHash: syntheticPassHash,
    }),
    false
  );
});

test('isReservedAdminUsername blocks impersonation variants while permitting normal names', () => {
  assert.equal(isReservedAdminUsername('A nguyên nè'), true);
  assert.equal(isReservedAdminUsername('  a   NGUYÊN   nè  '), true);
  assert.equal(isReservedAdminUsername('A NGUYÊN NÈ'), true);
  assert.equal(isReservedAdminUsername('Nguyên'), false);
  assert.equal(isReservedAdminUsername('Minh Anh'), false);
  assert.equal(isReservedAdminUsername(''), false);
});

test('runOneTimeAdminVaultMigration moves all legacy public & profile notes once and scrubs public keys', async () => {
  const storage = createMemoryStorage({
    vocabNotes: JSON.stringify({ 周末: 'Ghi chú cũ HSK3' }),
    hsk4_vocabNotes: JSON.stringify({ 联系: 'Ghi chú cũ HSK4' }),
    hsk3_study_summary_l3_v1: JSON.stringify({
      understood: { g1: true },
      canUse: { g1: false },
      goalNote: 'Ôn kỹ 就 và 才',
    }),
    [`${PROFILE_VAULT_KEY_PREFIX}nguyen`]: JSON.stringify({
      version: 1,
      profileId: 'nguyen',
      displayName: 'Nguyên',
      updatedAt: 1000,
      data: {
        vocabNotes: JSON.stringify({ 打算: 'Ghi chú từ profile mặc định cũ' }),
        hsk3_theme_mode_v1: 'dark',
      },
    }),
  });

  const firstRun = runOneTimeAdminVaultMigration(
    storage,
    (course, hanzi) => (course === 'hsk3' && hanzi === '周末' ? 1 : 2),
    5000
  );

  assert.equal(firstRun.ran, true);
  assert.equal(firstRun.migratedCount, 4);
  assert.equal(storage.getItem(STORAGE_ADMIN_VAULT_MIGRATED_KEY), 'true');

  // Public/guest keys are completely scrubbed so guests/normal users never see old notes
  assert.equal(storage.getItem('vocabNotes'), null);
  assert.equal(storage.getItem('hsk4_vocabNotes'), null);
  const cleanedSummary = JSON.parse(storage.getItem('hsk3_study_summary_l3_v1')!);
  assert.equal(cleanedSummary.goalNote, '');
  assert.deepEqual(cleanedSummary.understood, { g1: true }); // Checklist flags preserved!

  // Pre-existing profile vault also has legacy notes removed while preserving non-note data
  const cleanedProfileVault = JSON.parse(
    storage.getItem(`${PROFILE_VAULT_KEY_PREFIX}nguyen`)!
  );
  assert.equal(cleanedProfileVault.data.vocabNotes, undefined);
  assert.equal(cleanedProfileVault.data.hsk3_theme_mode_v1, 'dark');

  // Non-admin CANNOT read Admin Vault notes
  assert.deepEqual(loadAdminVaultNotes(storage, true), createEmptyAdminVaultNotes());

  // Log in as Admin (using synthetic test hash for test determinism)
  const testPassHash = await sha256Hex('vault-test-key');
  const loginRes = await loginAdminAccount('A nguyên nè', 'vault-test-key', storage, {
    expectedPasswordHash: testPassHash,
  });
  assert.equal(loginRes.ok, true);

  // Admin sees all 4 migrated notes intact in hierarchical vault
  const vault = loadAdminVaultNotes(storage, true);
  const hsk3Map = projectAdminVocabNotesMap(vault, 'hsk3');
  const hsk4Map = projectAdminVocabNotesMap(vault, 'hsk4');
  assert.equal(hsk3Map['周末'], 'Ghi chú cũ HSK3');
  assert.equal(hsk3Map['打算'], 'Ghi chú từ profile mặc định cũ');
  assert.equal(hsk4Map['联系'], 'Ghi chú cũ HSK4');
  assert.equal(getAdminStudySummaryNote(vault, 'hsk3', 3), 'Ôn kỹ 就 và 才');

  // Second migration call is strictly a no-op
  storage.setItem('vocabNotes', JSON.stringify({ 新词: 'Ghi chú mới của khách' }));
  const secondRun = runOneTimeAdminVaultMigration(storage, undefined, 9000);
  assert.equal(secondRun.ran, false);
  assert.equal(storage.getItem('vocabNotes'), JSON.stringify({ 新词: 'Ghi chú mới của khách' }));
});

test('Admin Vault CRUD, filtering, export/import JSON, and regular-user isolation work cleanly', async () => {
  const storage = createMemoryStorage();
  const testPassHash = await sha256Hex('admin-secret-for-test');

  // Guest / regular user cannot export or import Admin Vault
  assert.equal(createAdminVaultBackupPayload(storage), null);
  assert.equal(importAdminVaultBackupJson('{}', storage).ok, false);

  // Login as Admin
  const res = await loginAdminAccount('A nguyên nè', 'admin-secret-for-test', storage, {
    expectedPasswordHash: testPassHash,
  });
  assert.equal(res.ok, true);

  let vault = createEmptyAdminVaultNotes();
  vault = upsertAdminVaultNote(vault, {
    course: 'hsk3',
    lessonId: 1,
    slideType: 'vocab',
    id: '接',
    label: '接',
    content: 'Đón ở sân bay (Admin note)',
    now: 1000,
  });
  vault = upsertAdminVaultNote(vault, {
    course: 'hsk4',
    lessonId: 2,
    slideType: 'vocab',
    id: '印象',
    label: '印象',
    content: 'Ấn tượng sâu sắc',
    now: 2000,
  });
  saveAdminVault(vault, storage, undefined, 2000);

  // Search & filter verification
  assert.equal(flattenAdminVaultNotes(vault).length, 2);
  assert.equal(flattenAdminVaultNotes(vault, { course: 'hsk4' }).length, 1);
  assert.equal(flattenAdminVaultNotes(vault, { lessonId: 1 }).length, 1);
  assert.equal(flattenAdminVaultNotes(vault, { query: 'sân bay' }).length, 1);

  // Admin Vault keys NEVER leak into regular user profile snapshots or regular backups
  signInOrSwitchProfile('Học viên thường', storage);
  const managed = collectManagedStorageData(storage);
  assert.equal(managed[STORAGE_ADMIN_VAULT_NOTES_KEY], undefined);
  assert.equal(managed[STORAGE_ADMIN_VAULT_META_KEY], undefined);
  assert.equal(managed[STORAGE_ADMIN_SESSION_KEY], undefined);

  const regularBackup = createProfileBackupPayload(storage);
  assert.equal(regularBackup.data[STORAGE_ADMIN_VAULT_NOTES_KEY], undefined);
  assert.equal(regularBackup.data[STORAGE_ADMIN_SESSION_KEY], undefined);

  // Switching to regular profile automatically ends Admin session, blocking vault export
  assert.equal(createAdminVaultBackupPayload(storage), null);

  // Re-authenticate as Admin to export & restore Admin Vault JSON
  const relogin = await loginAdminAccount('A nguyên nè', 'admin-secret-for-test', storage, {
    expectedPasswordHash: testPassHash,
  });
  assert.equal(relogin.ok, true);

  const backup = createAdminVaultBackupPayload(storage, new Date('2026-12-22T01:00:00Z'));
  assert.ok(backup);
  assert.equal(backup.meta.totalNotes, 2);
  assert.ok(backup.meta.lastBackupAt);

  // Wipe and restore
  storage.removeItem(STORAGE_ADMIN_VAULT_NOTES_KEY);
  const restored = importAdminVaultBackupJson(JSON.stringify(backup), storage, 5000);
  assert.equal(restored.ok, true);
  assert.equal(restored.totalNotes, 2);
  assert.equal(
    projectAdminVocabNotesMap(loadAdminVaultNotes(storage, true), 'hsk4')['印象'],
    'Ấn tượng sâu sắc'
  );
});
