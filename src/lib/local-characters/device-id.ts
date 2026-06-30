import { browserStorage } from '@/lib/ssr-safe';
import { generateId } from '@/lib/utils';

const DEVICE_ID_KEY = 'dht-device-id';
const DEVICE_LABEL_KEY = 'dht-device-label';

function defaultDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'This device';
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iPhone / iPad';
  if (/Android/i.test(ua)) return 'Android';
  if (/Macintosh|Mac OS/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Windows PC';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'This browser';
}

/** Stable per-browser id for sync diagnostics. */
export function getDeviceId(): string {
  const existing = browserStorage.getItem(DEVICE_ID_KEY);
  if (existing) return existing;
  const id = generateId();
  browserStorage.setItem(DEVICE_ID_KEY, id);
  return id;
}

/** Human-readable label shown in conflict UI (Phase D). */
export function getDeviceLabel(): string {
  const existing = browserStorage.getItem(DEVICE_LABEL_KEY);
  if (existing?.trim()) return existing.trim();
  const label = defaultDeviceLabel();
  browserStorage.setItem(DEVICE_LABEL_KEY, label);
  return label;
}

/** True when cloud metadata points at this browser (or predates sync metadata). */
export function isSameDeviceSync(server: {
  syncMetadata?: { hlc?: { deviceId?: string } } | null;
}): boolean {
  const serverDevice = server.syncMetadata?.hlc?.deviceId;
  if (!serverDevice) return true;
  return serverDevice === getDeviceId();
}
