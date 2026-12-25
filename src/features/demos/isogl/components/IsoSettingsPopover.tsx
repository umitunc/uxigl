import React, { useEffect, useRef, useState } from 'react';
import {
  AppWindow,
  Eye,
  EyeOff,
  Focus,
  Map as MapIcon,
  Minus,
  MousePointerClick,
  Plus,
  Trash2,
  Waypoints,
  X,
} from 'lucide-react';
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassSwitch,
  GlassTabs,
} from '../../../../components/liquid-glass';
import { WindowBehaviorsTab } from '../../../osgl/theme-studio/WindowBehaviorsTab';
import type { QualityMode } from '../../osgl/types';
import {
  ISO_MAX_GRID_RADIUS,
  ISO_MIN_GRID_RADIUS,
} from '../domain/isoWorldRules';
import type { IsoLabelVisibility, IsoLinkVisibility } from '../domain/types';
import type { IsoWindowPreferences } from '../hooks/useIsoPreferences';
import { IsoGlassCapsuleLayer } from './IsoGlassPrimitives';

type IsoSettingsTab = 'map' | 'windows';

export interface IsoSettingsPopoverProps {
  labelVisibility: IsoLabelVisibility;
  onChangeLabelVisibility: (mode: IsoLabelVisibility) => void;
  linkVisibility: IsoLinkVisibility;
  onChangeLinkVisibility: (mode: IsoLinkVisibility) => void;
  linkCount?: number;
  onClearAllLinks?: () => void;
  widgetsVisible: boolean;
  onToggleWidgets: () => void;
  minimapVisible?: boolean;
  onToggleMinimap?: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  qualityMode: QualityMode;
  onChangeQualityMode: (mode: QualityMode) => void;
  gridRadius: number;
  onResizeGrid: (delta: 1 | -1) => void;
  windowPrefs?: IsoWindowPreferences;
  onUpdateWindowPrefs?: (patch: Partial<IsoWindowPreferences>) => void;
  onClose?: () => void;
  embedded?: boolean;
}

interface LabelModeOption {
  value: IsoLabelVisibility;
  label: string;
  hint: string;
  icon: React.FC<{ size?: number }>;
}

const LABEL_MODE_OPTIONS: readonly LabelModeOption[] = [
  {
    value: 'hover',
    label: 'Üzerinde',
    hint: 'Yalnızca fareyle üzerine gelinen veya bağlanan modülün etiketi görünür.',
    icon: MousePointerClick,
  },
  {
    value: 'always',
    label: 'Tümü',
    hint: 'Haritadaki tüm modüllerin isim ve durum etiketleri sürekli açık kalır.',
    icon: Eye,
  },
  {
    value: 'hidden',
    label: 'Gizli',
    hint: 'Tüm modül etiketleri gizlenir; yalnızca 3B izometrik nesneler görünür.',
    icon: EyeOff,
  },
];

interface LinkModeOption {
  value: IsoLinkVisibility;
  label: string;
  hint: string;
  icon: React.FC<{ size?: number }>;
}

const LINK_MODE_OPTIONS: readonly LinkModeOption[] = [
  {
    value: 'all',
    label: 'Tümü',
    hint: 'Haritadaki tüm bağlantı çizgileri her zaman görünür.',
    icon: Waypoints,
  },
  {
    value: 'hover',
    label: 'Üzerinde',
    hint: 'Yalnızca fareyle üzerine gelinen modüle bağlı çizgiler görünür.',
    icon: MousePointerClick,
  },
  {
    value: 'selected',
    label: 'Seçili',
    hint: 'Yalnızca seçili veya bağlanan modüle bağlı çizgiler görünür.',
    icon: Focus,
  },
  {
    value: 'hidden',
    label: 'Gizli',
    hint: 'Tüm bağlantı çizgileri gizlenir; sade bir harita görünümü sunar.',
    icon: EyeOff,
  },
];

/**
 * ============================================================================
 * IsoGL — MAP & DISPLAY SETTINGS POPOVER (Quality: Liquid Glass, Performance: CSS)
 * ============================================================================
 */
export const IsoSettingsPopover: React.FC<IsoSettingsPopoverProps> = ({
  labelVisibility,
  onChangeLabelVisibility,
  linkVisibility,
  onChangeLinkVisibility,
  linkCount = 0,
  onClearAllLinks,
  widgetsVisible,
  onToggleWidgets,
  minimapVisible = true,
  onToggleMinimap,
  isDark,
  onToggleTheme,
  qualityMode,
  onChangeQualityMode,
  gridRadius,
  onResizeGrid,
  windowPrefs,
  onUpdateWindowPrefs,
  onClose,
  embedded = false,
}) => {
  const [activeTab, setActiveTab] = useState<IsoSettingsTab>('map');
  const hasWindowSettings = Boolean(windowPrefs && onUpdateWindowPrefs);
  useEffect(() => {
    if (embedded || !onClose) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (
        target instanceof Element &&
        target.closest('[data-testid="isogl-settings-toggle"]')
      ) {
        return;
      }
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [embedded, onClose]);

  const isQuality = qualityMode === 'quality';
  const themeName = isDark ? 'dark' : 'light';
  const activeHint =
    LABEL_MODE_OPTIONS.find((opt) => opt.value === labelVisibility)?.hint ?? '';
  const activeLinkHint =
    LINK_MODE_OPTIONS.find((opt) => opt.value === linkVisibility)?.hint ?? '';
  const gridSpan = gridRadius * 2 + 1;

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const handleHeaderPointerDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handleHeaderPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    setOffset({
      x: drag.originX + (e.clientX - drag.startX),
      y: drag.originY + (e.clientY - drag.startY),
    });
  };

  const handleHeaderPointerUp = () => {
    dragRef.current = null;
  };

  const mapContent = (
    <>
      <div className="iso-settings-section">
        <span className="iso-settings-label" id="iso-label-visibility-heading">
          Modül Etiketleri
        </span>
        {isQuality ? (
          <GlassTabs
            aria-label="Modül Etiketleri"
            size="sm"
            surface="hybrid"
            value={labelVisibility}
            onValueChange={onChangeLabelVisibility}
            className="w-full justify-between"
            options={LABEL_MODE_OPTIONS.map(({ value, label, icon: Icon }) => ({
              value,
              label,
              icon: <Icon size={12} />,
              'data-testid': `isogl-label-mode-${value}`,
            }))}
          />
        ) : (
          <div
            className="iso-settings-segment"
            role="radiogroup"
            aria-labelledby="iso-label-visibility-heading"
          >
            {LABEL_MODE_OPTIONS.map(({ value, label, icon: Icon }) => {
              const active = labelVisibility === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`iso-settings-seg-btn ${active ? 'is-active' : ''}`}
                  data-testid={`isogl-label-mode-${value}`}
                  onClick={() => onChangeLabelVisibility(value)}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}
        <p className="iso-settings-hint">{activeHint}</p>
      </div>

      <div className="iso-settings-section">
        <span className="iso-settings-label" id="iso-link-visibility-heading">
          Bağlantı Çizgileri
        </span>
        {isQuality ? (
          <GlassTabs
            aria-label="Bağlantı Çizgileri"
            size="sm"
            surface="hybrid"
            value={linkVisibility}
            onValueChange={onChangeLinkVisibility}
            className="w-full justify-between"
            options={LINK_MODE_OPTIONS.map(({ value, label, icon: Icon }) => ({
              value,
              label,
              icon: <Icon size={12} />,
              'data-testid': `isogl-link-mode-${value}`,
            }))}
          />
        ) : (
          <div
            className="iso-settings-segment"
            role="radiogroup"
            aria-labelledby="iso-link-visibility-heading"
          >
            {LINK_MODE_OPTIONS.map(({ value, label, icon: Icon }) => {
              const active = linkVisibility === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`iso-settings-seg-btn ${active ? 'is-active' : ''}`}
                  data-testid={`isogl-link-mode-${value}`}
                  onClick={() => onChangeLinkVisibility(value)}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}
        <p className="iso-settings-hint">{activeLinkHint}</p>
        {onClearAllLinks && linkCount > 0 && (
          <button
            type="button"
            className="iso-settings-mini-btn"
            style={{
              marginTop: 6,
              width: '100%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
            data-testid="isogl-clear-links-btn"
            onClick={onClearAllLinks}
          >
            <Trash2 size={12} aria-hidden="true" />
            <span>Tüm Bağlantıları Kaldır ({linkCount})</span>
          </button>
        )}
      </div>

      <div className="iso-settings-divider" />

      <div className="iso-settings-row">
        <span className="iso-settings-row-label">OSGL Widget’ları</span>
        {isQuality ? (
          <GlassSwitch
            size="sm"
            checked={widgetsVisible}
            onChange={() => onToggleWidgets()}
            aria-label="OSGL Widget’ları"
            theme={themeName}
          />
        ) : (
          <button
            type="button"
            role="switch"
            aria-checked={widgetsVisible}
            className={`iso-settings-switch ${widgetsVisible ? 'is-on' : ''}`}
            onClick={onToggleWidgets}
          >
            <span className="iso-settings-switch-thumb" aria-hidden="true" />
          </button>
        )}
      </div>

      {onToggleMinimap && (
        <div className="iso-settings-row">
          <span className="iso-settings-row-label">Mini Harita</span>
          {isQuality ? (
            <GlassSwitch
              size="sm"
              checked={minimapVisible}
              onChange={() => onToggleMinimap()}
              aria-label="Mini Harita"
              theme={themeName}
            />
          ) : (
            <button
              type="button"
              role="switch"
              aria-checked={minimapVisible}
              className={`iso-settings-switch ${minimapVisible ? 'is-on' : ''}`}
              onClick={onToggleMinimap}
            >
              <span className="iso-settings-switch-thumb" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div className="iso-settings-row">
        <span className="iso-settings-row-label">Tema</span>
        {isQuality ? (
          <GlassTabs
            aria-label="Tema"
            size="sm"
            surface="hybrid"
            value={isDark ? 'dark' : 'light'}
            onValueChange={(next) => {
              if ((next === 'dark') !== isDark) onToggleTheme();
            }}
            options={[
              { value: 'light', label: 'Açık' },
              { value: 'dark', label: 'Koyu' },
            ]}
          />
        ) : (
          <div className="iso-settings-mini-group" role="group" aria-label="Tema">
            <button
              type="button"
              className={`iso-settings-mini-btn ${!isDark ? 'is-active' : ''}`}
              onClick={() => {
                if (isDark) onToggleTheme();
              }}
            >
              Açık
            </button>
            <button
              type="button"
              className={`iso-settings-mini-btn ${isDark ? 'is-active' : ''}`}
              onClick={() => {
                if (!isDark) onToggleTheme();
              }}
            >
              Koyu
            </button>
          </div>
        )}
      </div>

      <div className="iso-settings-row">
        <span className="iso-settings-row-label">Grafik Modu</span>
        {isQuality ? (
          <GlassTabs
            aria-label="Grafik Modu"
            size="sm"
            surface="hybrid"
            value={qualityMode}
            onValueChange={onChangeQualityMode}
            options={[
              {
                value: 'quality',
                label: 'Kalite',
                'data-testid': 'isogl-quality-mode-quality',
              },
              {
                value: 'performance',
                label: 'Performans',
                'data-testid': 'isogl-quality-mode-performance',
              },
            ]}
          />
        ) : (
          <div
            className="iso-settings-mini-group"
            role="group"
            aria-label="Grafik Modu"
          >
            <button
              type="button"
              className="iso-settings-mini-btn"
              data-testid="isogl-quality-mode-quality"
              onClick={() => onChangeQualityMode('quality')}
            >
              Kalite
            </button>
            <button
              type="button"
              className={`iso-settings-mini-btn ${qualityMode === 'performance' ? 'is-active' : ''}`}
              data-testid="isogl-quality-mode-performance"
              onClick={() => onChangeQualityMode('performance')}
            >
              Performans
            </button>
          </div>
        )}
      </div>

      <div className="iso-settings-row">
        <span className="iso-settings-row-label">Izgara Alanı</span>
        <div className="iso-settings-stepper">
          {isQuality ? (
            <>
              <GlassButtonGroup size="sm" aria-label="Izgara Alanı">
                <GlassButtonGroupItem
                  type="button"
                  disabled={gridRadius <= ISO_MIN_GRID_RADIUS}
                  onClick={() => onResizeGrid(-1)}
                  aria-label="Izgarayı Küçült"
                >
                  <Minus size={12} aria-hidden="true" />
                </GlassButtonGroupItem>
                <GlassButtonGroupItem
                  type="button"
                  disabled={gridRadius >= ISO_MAX_GRID_RADIUS}
                  onClick={() => onResizeGrid(1)}
                  aria-label="Izgarayı Büyüt"
                >
                  <Plus size={12} aria-hidden="true" />
                </GlassButtonGroupItem>
              </GlassButtonGroup>
              <span className="iso-settings-step-val">
                {gridSpan}×{gridSpan}
              </span>
            </>
          ) : (
            <>
              <button
                type="button"
                className="iso-settings-step-btn"
                disabled={gridRadius <= ISO_MIN_GRID_RADIUS}
                onClick={() => onResizeGrid(-1)}
                aria-label="Izgarayı Küçült"
              >
                <Minus size={12} aria-hidden="true" />
              </button>
              <span className="iso-settings-step-val">
                {gridSpan}×{gridSpan}
              </span>
              <button
                type="button"
                className="iso-settings-step-btn"
                disabled={gridRadius >= ISO_MAX_GRID_RADIUS}
                onClick={() => onResizeGrid(1)}
                aria-label="Izgarayı Büyüt"
              >
                <Plus size={12} aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );

  const tabBar = hasWindowSettings ? (
    isQuality ? (
      <GlassTabs
        aria-label="Görünüm Ayarları Sekmeleri"
        size="sm"
        surface="hybrid"
        value={activeTab}
        onValueChange={(next) => setActiveTab(next as IsoSettingsTab)}
        className="w-full justify-between"
        options={[
          {
            value: 'map',
            label: 'Harita',
            icon: <MapIcon size={12} />,
            'data-testid': 'isogl-settings-tab-map',
          },
          {
            value: 'windows',
            label: 'Pencereler',
            icon: <AppWindow size={12} />,
            'data-testid': 'isogl-settings-tab-windows',
          },
        ]}
      />
    ) : (
      <div
        className="iso-settings-segment"
        role="tablist"
        aria-label="Görünüm Ayarları Sekmeleri"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'map'}
          className={`iso-settings-seg-btn ${activeTab === 'map' ? 'is-active' : ''}`}
          data-testid="isogl-settings-tab-map"
          onClick={() => setActiveTab('map')}
        >
          <MapIcon size={14} />
          <span>Harita</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'windows'}
          className={`iso-settings-seg-btn ${activeTab === 'windows' ? 'is-active' : ''}`}
          data-testid="isogl-settings-tab-windows"
          onClick={() => setActiveTab('windows')}
        >
          <AppWindow size={14} />
          <span>Pencereler</span>
        </button>
      </div>
    )
  ) : null;

  const content = (
    <>
      {tabBar}
      {activeTab === 'windows' && windowPrefs && onUpdateWindowPrefs ? (
        <div data-testid="isogl-settings-windows-panel">
          <WindowBehaviorsTab
            windowControlsSide={windowPrefs.windowControlsSide}
            setWindowControlsSide={(windowControlsSide) =>
              onUpdateWindowPrefs({ windowControlsSide })
            }
            windowOpenMode={windowPrefs.windowOpenMode}
            setWindowOpenMode={(windowOpenMode) =>
              onUpdateWindowPrefs({ windowOpenMode })
            }
            fixedWindowSize={windowPrefs.fixedWindowSize}
            setFixedWindowSize={(fixedWindowSize) =>
              onUpdateWindowPrefs({ fixedWindowSize })
            }
            windowHeaderColorMode={windowPrefs.windowHeaderColorMode}
            setWindowHeaderColorMode={(windowHeaderColorMode) =>
              onUpdateWindowPrefs({ windowHeaderColorMode })
            }
            windowSnapEnabled={windowPrefs.windowSnapEnabled}
            setWindowSnapEnabled={(windowSnapEnabled) =>
              onUpdateWindowPrefs({ windowSnapEnabled })
            }
          />
        </div>
      ) : (
        mapContent
      )}
    </>
  );

  if (embedded) {
    return (
      <div
        className="iso-settings-window-body"
        data-testid="isogl-settings-popover"
        style={{
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxSizing: 'border-box',
          width: '100%',
        }}
      >
        {content}
      </div>
    );
  }

  return (
    <section
      className={`iso-settings-popover ${isQuality ? 'iso-glass-capsule' : ''}`}
      data-glass-host={isQuality ? '' : undefined}
      role="dialog"
      aria-label="IsoGL Görünüm Ayarları"
      data-testid="isogl-settings-popover"
      style={{
        width: 392,
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 'calc(100vh - 96px)',
        overflowX: 'hidden',
        overflowY: 'auto',
        boxSizing: 'border-box',
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {isQuality && <IsoGlassCapsuleLayer />}
      <div
        className="iso-settings-header"
        style={{ cursor: 'grab', userSelect: 'none', touchAction: 'none' }}
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        onPointerCancel={handleHeaderPointerUp}
      >
        <strong className="iso-settings-title">Görünüm Ayarları</strong>
        {onClose && (
          <button
            type="button"
            className="iso-settings-close"
            onClick={onClose}
            aria-label="Ayarları Kapat"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>
      {content}
    </section>
  );
};
