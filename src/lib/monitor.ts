// Screen edges in 07-monitor.webp, measured as fractions of the artwork.
// Compute once per resize. Reads no layout during playback.
export interface MonitorFrameMetrics {
  W: number;
  H: number;
  zoom: number;
  y: number;
}

export function monitorFrames(
  w: number,
  h: number,
  ratio = 1672 / 941
): MonitorFrameMetrics {
  if (!(w > 0 && h > 0 && ratio > 0)) {
    throw new RangeError('Invalid stage dimensions');
  }
  const W = Math.max(w, h * ratio);
  const H = W / ratio;
  const zoom = 1.04 * Math.max(w / (0.56 * W), h / (0.475 * H));
  // Centre of the lit area is at 50%, 39.5%. Image starts centered.
  const y = 0.105 * H * zoom;
  return { W, H, zoom, y };
}

export function prepareMonitor(
  stage: HTMLElement,
  img: HTMLImageElement
): (progress: number) => number {
  const { W, H, zoom, y } = monitorFrames(
    stage.clientWidth,
    stage.clientHeight,
    img.naturalWidth && img.naturalHeight
      ? img.naturalWidth / img.naturalHeight
      : undefined
  );
  Object.assign(img.style, {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: `${W}px`,
    height: `${H}px`,
    maxWidth: 'none',
    maxHeight: 'none',
    margin: '0',
    transformOrigin: '50% 50%',
    transition: 'none',
    animation: 'none',
    willChange: 'transform',
  });
  // Drive with the existing master timeline, from zero to one. No extra loop.
  return function seek(progress: number): number {
    const t = Math.min(1, Math.max(0, progress));
    const k = t * t * (3 - 2 * t);
    img.style.transform = `translate(-50%, -50%) translateY(${y * k}px) scale(${1 + (zoom - 1) * k})`;
    return Math.max(0, Math.min(1, (t - 0.8) / 0.2));
  };
}
