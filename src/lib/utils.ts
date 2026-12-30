/**
 * Base-aware URL helper for assets inside /public.
 * Works cleanly on root paths and sub-path deployments alike.
 */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

/**
 * Harmless sessionStorage read/write helpers.
 */
export function readSessionFlag(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

export function writeSessionFlag(key: string): void {
  try {
    window.sessionStorage.setItem(key, '1');
  } catch {
    // Ignore storage errors (private browsing, restricted iframes, etc.)
  }
}

export function isReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

export function getViewMode(): 'portfolio' | 'recruiter' {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'recruiter' ? 'recruiter' : 'portfolio';
  } catch {
    return 'portfolio';
  }
}

export function isWebGLForcedOff(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('nowebgl') === '1';
  } catch {
    return false;
  }
}

export function detectWebGLSupport(): boolean {
  if (isWebGLForcedOff()) return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function isMobileViewport(): boolean {
  try {
    return window.matchMedia('(max-width: 767px)').matches;
  } catch {
    return false;
  }
}
