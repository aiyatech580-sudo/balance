export function readStorage(key: string, fallback = ''): string {
  try {
    return globalThis.localStorage?.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    globalThis.localStorage?.setItem(key, value)
  } catch {
    // Ignore storage failures in restricted browsers or private mode.
  }
}

export function removeStorage(key: string): void {
  try {
    globalThis.localStorage?.removeItem(key)
  } catch {
    // Ignore storage failures in restricted browsers or private mode.
  }
}

export function readJSON<T>(key: string, fallback: T): T {
  const raw = readStorage(key)
  if (!raw) return fallback

  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}
