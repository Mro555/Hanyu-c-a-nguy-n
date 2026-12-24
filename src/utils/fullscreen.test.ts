import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FULLSCREEN_UNSUPPORTED_MESSAGE,
  FullscreenDocumentLike,
  isFullscreenActive,
  isFullscreenSupported,
  subscribeFullscreenChange,
  toggleDocumentFullscreen,
} from './fullscreen';

test('enters and exits standard fullscreen safely', async () => {
  let activeEl: Element | null = null;
  const fakeEl = {} as Element;
  const doc: FullscreenDocumentLike = {
    get fullscreenElement() {
      return activeEl;
    },
    fullscreenEnabled: true,
    documentElement: {
      requestFullscreen: async () => {
        activeEl = fakeEl;
      },
    },
    exitFullscreen: async () => {
      activeEl = null;
    },
  };

  assert.equal(isFullscreenSupported(doc), true);
  assert.equal(isFullscreenActive(doc), false);

  const entered = await toggleDocumentFullscreen(doc);
  assert.deepEqual(entered, { ok: true, isFullscreen: true });
  assert.equal(isFullscreenActive(doc), true);

  const exited = await toggleDocumentFullscreen(doc);
  assert.deepEqual(exited, { ok: true, isFullscreen: false });
  assert.equal(isFullscreenActive(doc), false);
});

test('falls back to webkitRequestFullscreen / webkitExitFullscreen', async () => {
  let activeEl: Element | null = null;
  const fakeEl = {} as Element;
  const doc: FullscreenDocumentLike = {
    get webkitFullscreenElement() {
      return activeEl;
    },
    webkitFullscreenEnabled: true,
    documentElement: {
      webkitRequestFullscreen: () => {
        activeEl = fakeEl;
      },
    },
    webkitExitFullscreen: () => {
      activeEl = null;
    },
  };

  const entered = await toggleDocumentFullscreen(doc);
  assert.deepEqual(entered, { ok: true, isFullscreen: true });

  const exited = await toggleDocumentFullscreen(doc);
  assert.deepEqual(exited, { ok: true, isFullscreen: false });
});

test('returns friendly Vietnamese notice when Fullscreen API is unsupported (e.g. iOS Safari)', async () => {
  const doc: FullscreenDocumentLike = {
    fullscreenElement: null,
    fullscreenEnabled: false,
    documentElement: {},
  };

  assert.equal(isFullscreenSupported(doc), false);
  const res = await toggleDocumentFullscreen(doc);
  assert.deepEqual(res, {
    ok: false,
    isFullscreen: false,
    message: FULLSCREEN_UNSUPPORTED_MESSAGE,
  });
});

test('catches rejected fullscreen promises without throwing', async () => {
  const doc: FullscreenDocumentLike = {
    fullscreenElement: null,
    fullscreenEnabled: true,
    documentElement: {
      requestFullscreen: async () => {
        throw new Error('Permissions policy blocked');
      },
    },
  };

  const res = await toggleDocumentFullscreen(doc);
  assert.deepEqual(res, {
    ok: false,
    isFullscreen: false,
    message: FULLSCREEN_UNSUPPORTED_MESSAGE,
  });
});

test('subscribeFullscreenChange syncs state on fullscreenchange and cleans up', () => {
  const listeners = new Map<string, Set<() => void>>();
  let activeEl: Element | null = null;
  const doc: FullscreenDocumentLike = {
    get fullscreenElement() {
      return activeEl;
    },
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn as () => void);
    },
    removeEventListener: (type, fn) => {
      listeners.get(type)?.delete(fn as () => void);
    },
  };

  const seen: boolean[] = [];
  const unsub = subscribeFullscreenChange((active) => seen.push(active), doc);

  activeEl = {} as Element;
  listeners.get('fullscreenchange')?.forEach((fn) => fn());
  activeEl = null;
  listeners.get('webkitfullscreenchange')?.forEach((fn) => fn());

  assert.deepEqual(seen, [true, false]);

  unsub();
  activeEl = {} as Element;
  listeners.get('fullscreenchange')?.forEach((fn) => fn());
  assert.deepEqual(seen, [true, false]);
});
