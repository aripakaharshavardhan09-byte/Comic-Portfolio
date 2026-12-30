import { PROJECTS, CONTACT } from '../data/portfolio';
import { assetUrl } from '../lib/utils';

interface CorridorFallbackProps {
  /** Normalized progress inside phase 3 (0 to 1) */
  progress: number;
}

/**
 * Pure CSS 3D perspective gallery fallback with real HTML brushed-metal title
 * used whenever WebGL is unavailable, lost, or forced off.
 */
export default function CorridorFallback({ progress }: CorridorFallbackProps) {
  const showTitle = progress >= 0.56;
  const tunnelZ = Math.min(1, progress / 0.6) * 900;

  return (
    <div className="css-corridor" aria-hidden="true">
      <div
        className="css-corridor-tunnel"
        style={{
          transform: `translateZ(${tunnelZ}px)`,
          opacity: showTitle ? 0 : 1,
        }}
      >
        {PROJECTS.map((project, idx) => {
          const isRight = idx % 2 === 0;
          const zOffset = -200 - idx * 320;
          const xPercent = isRight ? 36 : -136;
          const rotY = isRight ? -38 : 38;
          return (
            <div
              key={project.id}
              className="css-corridor-panel"
              style={{
                transform: `translate(${xPercent}%, -50%) translateZ(${zOffset}px) rotateY(${rotY}deg)`,
              }}
            >
              <img src={assetUrl(project.image)} alt="" />
              <div className="css-corridor-panel-caption">
                {project.index} · {project.name}
              </div>
            </div>
          );
        })}
      </div>

      <div className={`css-corridor-title-stage ${showTitle ? 'visible' : ''}`}>
        <p className="css-metal-wordmark">{CONTACT.displayName}</p>
      </div>
    </div>
  );
}
