import {
  ImageKeyframe,
  KeyframedTransformTrack,
  TemplateId,
  Template2Settings,
  WeatherTemplateSettings,
} from '../types';

const STORAGE_KEY = '24_sky_alert_weather_template_v1';
const STORAGE_KEY_T2 = '24_sky_alert_weather_template2_v1';
const ACTIVE_TEMPLATE_KEY = '24_sky_alert_active_template_v1';

export function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function sanitizeTransformTrack(
  raw: unknown,
  fallback: KeyframedTransformTrack
): KeyframedTransformTrack {
  if (!isPlainObject(raw)) return fallback;
  const scale = typeof raw.scale === 'number' && Number.isFinite(raw.scale) ? raw.scale : fallback.scale;
  const posX = typeof raw.posX === 'number' && Number.isFinite(raw.posX) ? raw.posX : fallback.posX;
  const posY = typeof raw.posY === 'number' && Number.isFinite(raw.posY) ? raw.posY : fallback.posY;
  const rawKfs = Array.isArray(raw.keyframes) ? raw.keyframes : fallback.keyframes;
  const keyframes: ImageKeyframe[] = rawKfs.filter(
    (k): k is ImageKeyframe =>
      isPlainObject(k) &&
      typeof k.id === 'string' &&
      typeof k.time === 'number' &&
      Number.isFinite(k.time) &&
      typeof k.zoom === 'number' &&
      Number.isFinite(k.zoom) &&
      typeof k.posX === 'number' &&
      Number.isFinite(k.posX) &&
      typeof k.posY === 'number' &&
      Number.isFinite(k.posY)
  );
  return {
    ...fallback,
    ...(typeof raw.animationPreset === 'string'
      ? { animationPreset: raw.animationPreset as KeyframedTransformTrack['animationPreset'] }
      : {}),
    ...(typeof raw.animationDuration === 'number' && Number.isFinite(raw.animationDuration)
      ? { animationDuration: raw.animationDuration }
      : {}),
    ...(typeof raw.easing === 'string'
      ? { easing: raw.easing as KeyframedTransformTrack['easing'] }
      : {}),
    scale,
    posX,
    posY,
    keyframes,
  };
}

/**
 * Saves Template 1 branding and template settings to localStorage.
 */
export function saveTemplateSettingsToStorage(settings: WeatherTemplateSettings): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch (err) {
    console.warn('Could not save template settings to localStorage:', err);
    return false;
  }
}

/**
 * Loads saved Template 1 branding and template settings from localStorage.
 */
export function loadTemplateSettingsFromStorage(): Partial<WeatherTemplateSettings> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isPlainObject(parsed) ? (parsed as Partial<WeatherTemplateSettings>) : null;
  } catch (err) {
    console.warn('Failed to parse saved Template 1 settings:', err);
    return null;
  }
}

/**
 * Saves Template 2 branding, panel, typography, accent, and lower-footage settings separately.
 */
export function saveTemplate2SettingsToStorage(settings: Template2Settings): boolean {
  try {
    localStorage.setItem(STORAGE_KEY_T2, JSON.stringify(settings));
    return true;
  } catch (err) {
    console.warn('Could not save Template 2 settings to localStorage:', err);
    return false;
  }
}

/**
 * Loads saved Template 2 settings from localStorage.
 */
export function loadTemplate2SettingsFromStorage(): Partial<Template2Settings> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_T2);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isPlainObject(parsed) ? (parsed as Partial<Template2Settings>) : null;
  } catch (err) {
    console.warn('Failed to parse saved Template 2 settings:', err);
    return null;
  }
}

export function saveActiveTemplateToStorage(templateId: TemplateId): void {
  try {
    localStorage.setItem(ACTIVE_TEMPLATE_KEY, templateId);
  } catch {
    // ignore
  }
}

export function loadActiveTemplateFromStorage(): TemplateId | null {
  try {
    const val = localStorage.getItem(ACTIVE_TEMPLATE_KEY);
    if (val === 'template-1' || val === 'template-2') return val;
    return null;
  } catch {
    return null;
  }
}

/**
 * Clears saved Template 1 settings from localStorage.
 */
export function clearTemplateSettingsStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Clears all saved studio template settings from localStorage (used for recovery).
 */
export function clearAllTemplateSettingsStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY_T2);
    localStorage.removeItem(ACTIVE_TEMPLATE_KEY);
  } catch {
    // ignore
  }
}

