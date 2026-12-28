// URL Web App Apps Script yang SAMA dengan app utama (berakhir /exec).
// Dibina dari repo Variable VITE_APPS_SCRIPT_URL, atau sekali guna: ?apps_script=<URL>.
const URL_STORAGE_KEY = 'tinta_apps_script_url';
// URL Web App Apps Script sekolah (Sheet PANGKALAN DATA KOKURIKULUM 2027).
const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbwViUvTav81HKvcplQusAH6Bzu9O0bTbLn1LSSO39mj541BwRZQWhY_ZBYZiGs2iw_e/exec';

try {
  const fromQuery = new URLSearchParams(window.location.search).get('apps_script');
  if (fromQuery && /^https:\/\/script\.google\.com\//.test(fromQuery)) {
    localStorage.setItem(URL_STORAGE_KEY, fromQuery);
  }
} catch {
  // tiada window (ujian)
}

/** Sistem Kokurikulum (repo PAJSK2027new): menghantar emel status kepada ibu bapa. */
export const KOKU_API_URL =
  'https://script.google.com/macros/s/AKfycbwv8Y7ss8ZAGtNlOgEUyFb29d4pB9cLPXdtE8Qf3ooFReKFl6lf7KUCZ4CXvzJB8Ww6WQ/exec';

export function getBackendUrl(): string {
  const fromEnv = (import.meta as any).env?.VITE_APPS_SCRIPT_URL as string | undefined;
  if (fromEnv) return fromEnv;
  try {
    return localStorage.getItem(URL_STORAGE_KEY) || DEFAULT_APPS_SCRIPT_URL;
  } catch {
    return DEFAULT_APPS_SCRIPT_URL;
  }
}
