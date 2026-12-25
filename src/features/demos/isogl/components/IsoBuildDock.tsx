import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cable,
  ChevronLeft,
  ChevronRight,
  Hammer,
  MousePointer2,
  Move,
} from 'lucide-react';
import {
  GlassButton,
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassTabBar,
  GlassTabs,
} from '../../../../components/liquid-glass';
import type { FloatingWindowState } from '../../../osgl/types';
import type { QualityMode } from '../../osgl/types';
import type {
  IsoBuildTemplate,
  IsoFacility,
  IsoToolMode,
} from '../domain/types';
import { getSpriteUrl } from '../engine/IsoTextureLoader';
import {
  ISO_GLASS_CONTROL_OPTICS,
  IsoGlassControlLayer,
} from './IsoGlassPrimitives';

export interface IsoBuildDockProps {
  toolMode: IsoToolMode;
  onChangeToolMode: (mode: IsoToolMode) => void;
  buildCatalog: readonly IsoBuildTemplate[];
  selectedTemplateId: string | null;
  onSelectTemplate: (templateId: string) => void;
  connectSourceLabel: string | null;
  minimizedWindows: readonly FloatingWindowState[];
  facilities: readonly IsoFacility[];
  qualityMode?: QualityMode;
  onRestoreWindow: (windowId: string) => void;
}

const TOOLS: Array<{
  mode: IsoToolMode;
  label: string;
  icon: React.FC<{ size?: number }>;
}> = [
  { mode: 'select', label: 'Seç', icon: MousePointer2 },
  { mode: 'move', label: 'Taşı', icon: Move },
  { mode: 'connect', label: 'Bağla', icon: Cable },
  { mode: 'build', label: 'İnşa', icon: Hammer },
];

/**
 * ============================================================================
 * IsoGL — BUILD & TOOL DOCK (Quality: Liquid Glass TabBar/Tabs, Performance: CSS)
 * ============================================================================
 */
export const IsoBuildDock: React.FC<IsoBuildDockProps> = ({
  toolMode,
  onChangeToolMode,
  buildCatalog,
  selectedTemplateId,
  onSelectTemplate,
  connectSourceLabel,
  minimizedWindows,
  facilities,
  qualityMode = 'quality',
  onRestoreWindow,
}) => {
  const isQuality = qualityMode === 'quality';
  const tabShellRef = useRef<HTMLDivElement>(null);
  const [scrollNav, setScrollNav] = useState({ left: false, right: false });

  useEffect(() => {
    const el = tabShellRef.current;
    if (!el) return;
    const update = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      setScrollNav({
        left: maxScroll > 2 && el.scrollLeft > 2,
        right: maxScroll > 2 && el.scrollLeft < maxScroll - 2,
      });
    };
    update();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      ro?.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [toolMode, buildCatalog.length, isQuality]);

  const scrollTabBar = (dir: -1 | 1) => {
    const el = tabShellRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };
  const facilityById = useMemo(
    () => new Map(facilities.map((f) => [f.id, f])),
    [facilities],
  );

  const tabBarItems = useMemo(
    () =>
      buildCatalog.map((tpl) => ({
        value: tpl.templateId,
        label: tpl.label,
        icon: (
          <img
            src={getSpriteUrl(tpl.spriteKey)}
            alt=""
            aria-hidden="true"
            width={80}
            height={80}
            className="object-contain"
          />
        ),
      })),
    [buildCatalog],
  );

  const toolOptions = useMemo(
    () =>
      TOOLS.map(({ mode, label, icon: Icon }) => ({
        value: mode,
        label,
        icon: <Icon size={15} />,
        'data-testid': `isogl-tool-${mode}`,
      })),
    [],
  );

  return (
    <div
      className="iso-dock-wrap"
      data-testid="isogl-build-dock"
      data-quality-mode={qualityMode}
    >
      {toolMode === 'connect' && (
        <div
          className="iso-dock-hint iso-glass-control"
          data-glass-host={isQuality ? '' : undefined}
        >
          {isQuality && <IsoGlassControlLayer material="tinted" />}
          <span>
            {connectSourceLabel
              ? `${connectSourceLabel} → Hedef binaya tıkla`
              : 'Kaynak binaya tıkla'}
          </span>
        </div>
      )}

      {toolMode === 'build' && buildCatalog.length > 0 && (
        isQuality ? (
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%', maxWidth: '100%' }}>
            {scrollNav.left && (
              <button
                type="button"
                className="iso-icon-btn"
                onClick={() => scrollTabBar(-1)}
                aria-label="Sola Kaydır"
                title="Sola Kaydır"
                style={{
                  position: 'absolute',
                  left: 6,
                  zIndex: 4,
                  width: 34,
                  height: 34,
                  borderRadius: 999,
                  outline: 'none',
                  border: '1px solid rgba(255, 255, 255, 0.85)',
                  background: 'color-mix(in srgb, var(--iso-surface-strong) 78%, rgba(255, 255, 255, 0.88))',
                  backdropFilter: 'blur(14px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(14px) saturate(180%)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 6px 18px rgba(15, 23, 42, 0.16)',
                }}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
            )}
            <div
              ref={tabShellRef}
              className="iso-glass-tabbar-shell"
              data-testid="isogl-build-palette"
              style={
                !scrollNav.left && !scrollNav.right
                  ? { overflow: 'visible', padding: 0, margin: 0 }
                  : undefined
              }
              onWheel={(e) => {
                const el = e.currentTarget;
                if (el.scrollWidth <= el.clientWidth) return;
                if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                  e.preventDefault();
                  el.scrollLeft += e.deltaY;
                }
              }}
            >
              <GlassTabBar
                aria-label="İnşa Kataloğu"
                surface="hybrid"
                lens="frosted"
                value={selectedTemplateId ?? buildCatalog[0].templateId}
                onValueChange={onSelectTemplate}
                items={tabBarItems}
              />
            </div>
            {scrollNav.right && (
              <button
                type="button"
                className="iso-icon-btn"
                onClick={() => scrollTabBar(1)}
                aria-label="Sağa Kaydır"
                title="Sağa Kaydır"
                style={{
                  position: 'absolute',
                  right: 6,
                  zIndex: 4,
                  width: 34,
                  height: 34,
                  borderRadius: 999,
                  outline: 'none',
                  border: '1px solid rgba(255, 255, 255, 0.85)',
                  background: 'color-mix(in srgb, var(--iso-surface-strong) 78%, rgba(255, 255, 255, 0.88))',
                  backdropFilter: 'blur(14px) saturate(180%)',
                  WebkitBackdropFilter: 'blur(14px) saturate(180%)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 6px 18px rgba(15, 23, 42, 0.16)',
                }}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <div
            className="iso-build-palette"
            data-testid="isogl-build-palette"
            role="listbox"
            aria-label="İnşa Kataloğu"
          >
            {buildCatalog.map((tpl) => {
              const active = tpl.templateId === selectedTemplateId;
              return (
                <button
                  key={tpl.templateId}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`iso-build-item ${active ? 'is-active' : ''}`}
                  onClick={() => onSelectTemplate(tpl.templateId)}
                >
                  <img
                    src={getSpriteUrl(tpl.spriteKey)}
                    alt=""
                    aria-hidden="true"
                    width={34}
                    height={34}
                  />
                  <span>{tpl.label}</span>
                </button>
              );
            })}
          </div>
        )
      )}

      {minimizedWindows.length > 0 && (
        <div className="iso-min-tray" aria-label="Küçültülen Pencereler">
          {minimizedWindows.map((win) => {
            const f = facilityById.get(win.appId);
            if (!f) return null;
            return isQuality ? (
              <GlassButton
                key={win.id}
                type="button"
                size="sm"
                material="clear"
                pull={false}
                optics={ISO_GLASS_CONTROL_OPTICS}
                onClick={() => onRestoreWindow(win.id)}
              >
                <span
                  className="iso-min-dot"
                  style={{ backgroundColor: f.accent }}
                  aria-hidden="true"
                />
                <span>{f.label}</span>
              </GlassButton>
            ) : (
              <button
                key={win.id}
                type="button"
                className="iso-min-pill"
                onClick={() => onRestoreWindow(win.id)}
              >
                <span
                  className="iso-min-dot"
                  style={{ backgroundColor: f.accent }}
                  aria-hidden="true"
                />
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {isQuality ? (
        <div className="iso-dock-glass-row" aria-label="Harita Araçları">
          <GlassTabs
            aria-label="Harita Araçları"
            size="lg"
            surface="hybrid"
            value={toolMode}
            onValueChange={onChangeToolMode}
            options={toolOptions}
          />
        </div>
      ) : (
        <nav className="iso-dock-bar" aria-label="Harita Araçları">
          {TOOLS.map(({ mode, label, icon: Icon }) => (
            <button
              key={mode}
              type="button"
              className={`iso-tool-btn ${toolMode === mode ? 'is-active' : ''}`}
              onClick={() => onChangeToolMode(mode)}
              data-testid={`isogl-tool-${mode}`}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};
