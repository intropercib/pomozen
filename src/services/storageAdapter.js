/**
 * Offline-first storage adapter for Lynx + React.
 * Uses Lynx NativeModules (if exposed by host shell) or localStorage (if present),
 * with an in-memory Map fallback for LynxExplorer / Node test environments.
 */

const memoryStore = new Map();
let didWarnNoPersistentStorage = false;

function getNativeStorage() {
  try {
    const root =
      (typeof globalThis !== 'undefined' && globalThis.NativeModules) ||
      (typeof NativeModules !== 'undefined' ? NativeModules : null) ||
      (typeof globalThis !== 'undefined' && globalThis.lynx?.NativeModules) ||
      null;

    const native =
      root?.StorageModule ||
      root?.LynxStorageModule ||
      root?.KVStorageModule ||
      root?.Storage;
    if (native) {
      return native;
    }

    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return {
        getItem: (key) => globalThis.localStorage.getItem(key),
        setItem: (key, val) => globalThis.localStorage.setItem(key, val),
        removeItem: (key) => globalThis.localStorage.removeItem(key),
      };
    }
  } catch {
    // Fallback to in-memory store
  }
  return null;
}

function warnNoPersistentStorage() {
  if (didWarnNoPersistentStorage) return;
  didWarnNoPersistentStorage = true;
  try {
    console.warn(
      '[storageAdapter] No persistent storage backend found. Settings/sessions will reset on app restart.',
    );
  } catch {
    // Ignore logging failures
  }
}

function unwrapStorageValue(raw) {
  if (raw == null) return raw;
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'object') {
    if (typeof raw.value === 'string') return raw.value;
    if (typeof raw.data === 'string') return raw.data;
    if (typeof raw.result === 'string') return raw.result;
  }
  return raw;
}

async function nativeGet(native, key) {
  if (!native) return undefined;

  if (typeof native.getItem === 'function') {
    return native.getItem(key);
  }
  if (typeof native.get === 'function') {
    return native.get(key);
  }
  if (typeof native.getStorage === 'function') {
    try {
      return await native.getStorage(key);
    } catch {
      return native.getStorage({ key });
    }
  }
  if (typeof native.read === 'function') {
    return native.read(key);
  }
  return undefined;
}

async function nativeSet(native, key, value) {
  if (!native) return false;

  if (typeof native.setItem === 'function') {
    await native.setItem(key, value);
    return true;
  }
  if (typeof native.set === 'function') {
    try {
      await native.set(key, value);
    } catch {
      await native.set({ key, value });
    }
    return true;
  }
  if (typeof native.setStorage === 'function') {
    try {
      await native.setStorage(key, value);
    } catch {
      await native.setStorage({ key, data: value, value });
    }
    return true;
  }
  if (typeof native.write === 'function') {
    await native.write(key, value);
    return true;
  }
  return false;
}

async function nativeRemove(native, key) {
  if (!native) return false;

  if (typeof native.removeItem === 'function') {
    await native.removeItem(key);
    return true;
  }
  if (typeof native.remove === 'function') {
    await native.remove(key);
    return true;
  }
  if (typeof native.removeStorage === 'function') {
    try {
      await native.removeStorage(key);
    } catch {
      await native.removeStorage({ key });
    }
    return true;
  }
  if (typeof native.delete === 'function') {
    await native.delete(key);
    return true;
  }
  return false;
}

export const storageAdapter = {
  async getJSON(key, fallbackValue = null) {
    try {
      const native = getNativeStorage();
      const raw = native
        ? unwrapStorageValue(await nativeGet(native, key))
        : memoryStore.get(key);

      if (raw == null || raw === '') return fallbackValue;
      if (typeof raw === 'string') {
        return JSON.parse(raw);
      }
      if (typeof raw === 'object') {
        return raw;
      }
      return fallbackValue;
    } catch {
      return fallbackValue;
    }
  },

  async setJSON(key, value) {
    const serialized = JSON.stringify(value);
    memoryStore.set(key, serialized);
    try {
      const native = getNativeStorage();
      if (native) {
        await nativeSet(native, key, serialized);
      } else {
        warnNoPersistentStorage();
      }
    } catch {
      // Memory store already updated
    }
  },

  async remove(key) {
    memoryStore.delete(key);
    try {
      const native = getNativeStorage();
      if (native) {
        await nativeRemove(native, key);
      } else {
        warnNoPersistentStorage();
      }
    } catch {
      // Ignore
    }
  },
};
