import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  Braces,
  Brain,
  Code2,
  Container,
  Cpu,
  Database,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Layout,
  Network,
  Palette,
  Radio,
  Scan,
  Server,
  Shield,
  Sparkles,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { PROJECTS } from '../data/portfolio';
import {
  TECH_CATEGORIES,
  TECH_STACK,
  type TechCategoryId,
  type TechItem,
} from '../data/techStack';
import ComicBurstBackground from './ComicBurstBackground';
import GlowingBorder from './GlowingBorder';
import TechSphere3D from './TechSphere3D';

interface SkillsSectionProps {
  onJumpToProject: (projectId: string) => void;
}

function renderTechIcon(iconKey: TechItem['iconKey'], size = 24) {
  const props = { size, 'aria-hidden': true as const };
  switch (iconKey) {
    case 'code': return <Code2 {...props} />;
    case 'braces': return <Braces {...props} />;
    case 'terminal': return <Terminal {...props} />;
    case 'layout': return <Layout {...props} />;
    case 'globe': return <Globe {...props} />;
    case 'palette': return <Palette {...props} />;
    case 'layers': return <Layers {...props} />;
    case 'zap': return <Zap {...props} />;
    case 'server': return <Server {...props} />;
    case 'cpu': return <Cpu {...props} />;
    case 'radio': return <Radio {...props} />;
    case 'shield': return <Shield {...props} />;
    case 'brain': return <Brain {...props} />;
    case 'sparkles': return <Sparkles {...props} />;
    case 'database': return <Database {...props} />;
    case 'hard-drive': return <HardDrive {...props} />;
    case 'box': return <Box {...props} />;
    case 'git': return <GitBranch {...props} />;
    case 'container': return <Container {...props} />;
    case 'scan': return <Scan {...props} />;
    case 'network': return <Network {...props} />;
    default: return <Code2 {...props} />;
  }
}

export default function SkillsSection({ onJumpToProject }: SkillsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<TechCategoryId>('Programming Languages');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>('python');
  const [paused, setPaused] = useState(false);

  const visibleItems = useMemo(
    () =>
      activeCategory === 'All'
        ? TECH_STACK
        : TECH_STACK.filter((t) => t.category === activeCategory),
    [activeCategory]
  );

  const selectedTech = useMemo(
    () => TECH_STACK.find((t) => t.id === selectedId) ?? null,
    [selectedId]
  );

  const relatedProjects = useMemo(() => {
    if (!selectedTech) return [];
    return selectedTech.projectIds
      .map((pid) => PROJECTS.find((p) => p.id === pid))
      .filter((p): p is (typeof PROJECTS)[number] => Boolean(p));
  }, [selectedTech]);

  const handleToggleSelect = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="skills"
      className="section tech-stack-section"
      aria-labelledby="skills-heading"
    >
      {/* Full-width comic radial burst background centered behind the 3D sphere */}
      <ComicBurstBackground idSuffix="tech-burst" originX={28} originY={52} className="tech-comic-bg" />

      <div className="container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="section-header">
          <span className="eyebrow">04 / Technical Skills</span>
          <h2 id="skills-heading" className="section-heading">
            Technical Stack
          </h2>
        </div>

        <div className="tech-hybrid-grid">
          {/* LEFT 45%: Interactive 3D Technology Sphere */}
          <div className="tech-sphere-col">
            <TechSphere3D
              items={TECH_STACK}
              activeCategory={activeCategory}
              hoveredId={hoveredId}
              selectedId={selectedId}
              paused={paused}
              onTogglePause={() => setPaused((p) => !p)}
              onHover={setHoveredId}
              onSelect={handleToggleSelect}
            />
          </div>

          {/* RIGHT 55%: Compact Category Filters + Logo Grid + Related Projects */}
          <div className="tech-grid-col">
            <div
              className="tech-cat-bar"
              role="tablist"
              aria-label="Filter technical stack categories"
            >
              {TECH_CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`tech-cat-btn ${active ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="tech-logo-grid" key={activeCategory}>
              {visibleItems.map((item) => {
                const isSelected = selectedId === item.id;
                const isHovered = hoveredId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`tech-tile ${isSelected ? 'is-selected' : ''} ${isHovered ? 'is-hovered' : ''}`}
                    style={{ '--brand-col': item.brandColor } as React.CSSProperties}
                    aria-pressed={isSelected}
                    onPointerEnter={() => setHoveredId(item.id)}
                    onPointerLeave={() => setHoveredId(null)}
                    onClick={() => handleToggleSelect(item.id)}
                  >
                    <span className="tech-tile-icon">
                      {renderTechIcon(item.iconKey, 24)}
                    </span>
                    <span className="tech-tile-name">{item.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Selected Technology & Verified Related Projects Panel */}
            {selectedTech && (
              <GlowingBorder radius={4} active className="tech-detail-box">
                <div className="tech-detail-inner">
                  <div className="tech-detail-head">
                    <div className="tech-detail-title-wrap">
                      <span
                        className="tech-detail-icon"
                        style={{ color: selectedTech.brandColor }}
                      >
                        {renderTechIcon(selectedTech.iconKey, 22)}
                      </span>
                      <div>
                        <p className="tech-detail-cat">{selectedTech.category}</p>
                        <h3 className="tech-detail-name">{selectedTech.name}</h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="tech-clear-btn"
                      onClick={() => setSelectedId(null)}
                      aria-label="Clear selected technology"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </div>

                  {relatedProjects.length > 0 && (
                    <div className="tech-related-list">
                      <p className="tech-related-label">Used in:</p>
                      <div className="tech-related-grid">
                        {relatedProjects.map((proj) => (
                          <button
                            key={proj.id}
                            type="button"
                            className="tech-related-card"
                            onClick={() => onJumpToProject(proj.id)}
                          >
                            <span className="tech-related-idx">{proj.index}</span>
                            <span className="tech-related-copy">
                              <strong>{proj.name}</strong>
                              <span>{proj.subtitle}</span>
                            </span>
                            <ArrowUpRight size={15} aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </GlowingBorder>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
