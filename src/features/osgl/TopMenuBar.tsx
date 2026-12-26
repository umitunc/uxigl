import React, { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, LayoutPanelLeft, Moon, Palette, Search, Sun } from 'lucide-react';
import {
  TopAppsDropdown, TopViewDropdown, TopWidgetsDropdown, TopWindowDropdown, type TopMenuKey,
} from './TopMenuDropdowns';
import { MenuBarClock } from './WindowChrome';
import {
  OS_THEME_STUDIO_APP_ID, type OSDesktopWidgetDefinition, type OSWorkspaceApp,
  type WindowArrangeMode, type WindowControlsSide,
} from './types';
import type { SnapZone } from './windowGeometry';
import type { WidgetOptimizeLayoutMode } from './widgetLayout';

const COMPACT_TOPBAR_QUERY = '(max-width: 1120px)';

function useCompactTopBar(): boolean {
  const [compact, setCompact] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(COMPACT_TOPBAR_QUERY).matches
      : false
  );
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(COMPACT_TOPBAR_QUERY);
    setCompact(mql.matches);
    const onChange = (event: MediaQueryListEvent) => setCompact(event.matches);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);
  return compact;
}

export interface TopMenuBarProps {
  brandLogo?: React.ReactNode; brandTitle?: string; brandSubtitle?: string; onBrandClick?: () => void;
  headerRightSlot?: React.ReactNode; apps: OSWorkspaceApp[]; widgets: OSDesktopWidgetDefinition[];
  showMobileLayout: boolean; isMobileViewport: boolean;
  previewDevice: 'auto' | 'desktop' | 'mobile';
  setPreviewDevice: React.Dispatch<React.SetStateAction<'auto' | 'desktop' | 'mobile'>>;
  arrangeMenuOpen: boolean; setArrangeMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  arrangeWindows: (mode: WindowArrangeMode) => void; closeAllWindows: () => void;
  activeWindowMaximized?: boolean; activeWindowFullscreen?: boolean;
  onMaximizeActive?: () => void; onFullscreenActive?: () => void;
  onSnapActiveWindow?: (zone: Exclude<SnapZone, null>) => void;
  windowControlsSide?: WindowControlsSide; onToggleWindowControlsSide?: () => void;
  dockVisible: boolean; onToggleDock: () => void;
  widgetsVisible: boolean; onToggleWidgets: () => void;
  enabledWidgets: Record<string, boolean>; onToggleWidgetItem: (id: string) => void;
  onCustomizeWidget?: (id: string, anchorX: number, anchorY: number) => void;
  onOptimizeWidgets?: (mode: WidgetOptimizeLayoutMode) => void;
  onResetWidgetPositions: () => void; onResetIcons: () => void;
  onCreateFolder?: () => void; onOpenDockCustomizer?: () => void;
  onOpenApp: (id: string) => void; onOpenGlobalThemeStudio?: () => void;
  onOpenSpotlight: () => void; onToggleMode: () => void;
  onSwitchToClassic?: () => void; isDark: boolean; effectiveIsLightBg?: boolean;
  locale?: 'tr' | 'en' | 'ru';
}

export function TopMenuBar({
  brandLogo, brandTitle = 'uxiGL', brandSubtitle, onBrandClick, headerRightSlot, apps, widgets,
  showMobileLayout, isMobileViewport, previewDevice, setPreviewDevice,
  arrangeMenuOpen, setArrangeMenuOpen, arrangeWindows, closeAllWindows,
  activeWindowMaximized = false, activeWindowFullscreen = false,
  onMaximizeActive, onFullscreenActive, onSnapActiveWindow,
  windowControlsSide = 'right', onToggleWindowControlsSide,
  dockVisible, onToggleDock, widgetsVisible, onToggleWidgets, enabledWidgets, onToggleWidgetItem,
  onCustomizeWidget, onOptimizeWidgets, onResetWidgetPositions, onResetIcons, onCreateFolder, onOpenDockCustomizer, onOpenApp,
  onOpenSpotlight, onToggleMode, onSwitchToClassic, isDark, effectiveIsLightBg = false, locale = 'tr',
}: TopMenuBarProps) {
  const labels =
    locale === 'en'
      ? { modules: 'Modules', window: 'Window', view: 'View', classic: 'Classic', switchToClassic: 'Switch to Classic Web View' }
      : locale === 'ru'
        ? { modules: 'Модули', window: 'Окно', view: 'Вид', classic: 'Классик', switchToClassic: 'Переключиться на классический вид' }
        : { modules: 'Modüller', window: 'Pencere', view: 'Görünüm', classic: 'Klasik', switchToClassic: 'Klasik Web Görünümüne Geç' };
  const isCompactBar = useCompactTopBar() && !showMobileLayout;
  const [openMenu, setOpenMenu] = useState<TopMenuKey>(null);
  const activeMenu: TopMenuKey = arrangeMenuOpen ? 'window' : openMenu;
  const topTextColor = effectiveIsLightBg ? '#0f172a' : '#ffffff';
  const topPillBg = effectiveIsLightBg ? 'rgba(15, 23, 42, 0.09)' : 'rgba(255, 255, 255, 0.16)';
  const topPillBorder = effectiveIsLightBg ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255, 255, 255, 0.24)';

  const appsByCategory = useMemo(() => {
    const groups = new Map<string, OSWorkspaceApp[]>();
    apps.forEach((app) => {
      if (app.id === OS_THEME_STUDIO_APP_ID) return;
      const list = groups.get(app.category) ?? [];
      list.push(app);
      groups.set(app.category, list);
    });
    return Array.from(groups.entries());
  }, [apps]);

  const dropdownStyle: React.CSSProperties = {
    position: 'absolute', top: 36, left: 0, width: 248, padding: 6, borderRadius: 13,
    backgroundColor: isDark ? '#0f172a' : '#ffffff', color: isDark ? '#f8fafc' : '#0f172a',
    textShadow: 'none', backdropFilter: 'blur(30px) saturate(190%)', WebkitBackdropFilter: 'blur(30px) saturate(190%)',
    border: isDark ? '1px solid rgba(255,255,255,0.20)' : '1px solid rgba(15,23,42,0.14)',
    boxShadow: isDark
      ? '0 22px 54px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.12)'
      : '0 20px 48px rgba(15,23,42,0.22), inset 0 1px 0 rgba(255,255,255,0.9)',
    display: 'flex', flexDirection: 'column', gap: 2, zIndex: 2260,
  };

  const menuBtnStyle = (active: boolean): React.CSSProperties => ({
    border: 'none', background: active ? topPillBg : 'transparent', color: topTextColor,
    fontSize: isCompactBar ? 12 : 12.5, fontWeight: 650,
    padding: isCompactBar ? '4px 7px' : '5px 10px', borderRadius: 7, cursor: 'pointer', whiteSpace: 'nowrap',
  });

  const trayIconBtnStyle = (active = false): React.CSSProperties => ({
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 28, height: 28,
    padding: 0, borderRadius: 7, border: 'none', backgroundColor: active ? topPillBg : 'transparent',
    color: topTextColor, cursor: 'pointer', flexShrink: 0,
  });

  const activateHoverMenu = (key: Exclude<TopMenuKey, null>) => {
    if (activeMenu === null || activeMenu === key) return;
    if (key === 'window') { setOpenMenu(null); setArrangeMenuOpen(true); return; }
    setArrangeMenuOpen(false);
    setOpenMenu(key);
  };

  const toggleMenu = (key: Exclude<TopMenuKey, null>, e: React.MouseEvent) => {
    e.stopPropagation();
    if (key === 'window') { setOpenMenu(null); setArrangeMenuOpen((v) => !v); return; }
    setArrangeMenuOpen(false);
    setOpenMenu((prev) => (prev === key ? null : key));
  };

  const closeAllMenus = () => { setOpenMenu(null); setArrangeMenuOpen(false); };
  const moduleCount = apps.filter((a) => a.id !== OS_THEME_STUDIO_APP_ID).length;

  return (
    <>
      {activeMenu !== null && (
        <div aria-hidden="true" onClick={closeAllMenus} style={{ position: 'fixed', inset: 0, zIndex: 2190 }} />
      )}
      <header
        data-testid="osgl-top-menubar"
        data-menubar-light={effectiveIsLightBg ? 'true' : 'false'}
        data-menubar-compact={isCompactBar ? 'true' : 'false'}
        className="osgl-top-menubar"
        onClick={closeAllMenus}
        style={
          {
            '--osgl-bar-fg': topTextColor, '--osgl-bar-pill-bg': topPillBg, '--osgl-bar-pill-border': topPillBorder,
            position: 'relative', height: 44, padding: isCompactBar ? '0 10px' : '0 14px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: isCompactBar ? 6 : 10,
            color: topTextColor,
            background: effectiveIsLightBg
              ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.14) 65%, rgba(255, 255, 255, 0) 100%)'
              : 'linear-gradient(180deg, rgba(0, 0, 0, 0.30) 0%, rgba(0, 0, 0, 0.10) 65%, rgba(0, 0, 0, 0) 100%)',
            zIndex: 2200, flexShrink: 0,
          } as React.CSSProperties
        }
      >
        <div
          data-testid="osgl-menubar-left"
          className="osgl-top-menubar-left"
          style={{ display: 'flex', alignItems: 'center', gap: isCompactBar ? 3 : 6, flex: '1 1 auto', minWidth: 0, overflow: 'visible' }}
        >
          <div
            className="osgl-top-menubar-brand"
            onClick={onBrandClick ? (e) => { e.stopPropagation(); onBrandClick(); } : undefined}
            role={onBrandClick ? 'button' : undefined}
            tabIndex={onBrandClick ? 0 : undefined}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 4px 2px 2px', marginRight: 2,
              minWidth: 0, maxWidth: isCompactBar ? 168 : undefined, overflow: 'hidden', cursor: onBrandClick ? 'pointer' : undefined,
            }}
          >
            {brandLogo}
            <span className="osgl-top-menubar-title" style={{ fontWeight: 800, fontSize: 13.5, letterSpacing: '-0.015em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {brandTitle}
            </span>
            {brandSubtitle && !showMobileLayout && !isCompactBar && (
              <span data-testid="osgl-menubar-subtitle" className="osgl-top-menubar-subtitle" style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999, backgroundColor: topPillBg, border: `1px solid ${topPillBorder}`, whiteSpace: 'nowrap', flexShrink: 0 }}>
                {brandSubtitle}
              </span>
            )}
          </div>

          {!showMobileLayout && (
            <>
              <div style={{ position: 'relative', flexShrink: 0 }} onMouseEnter={() => activateHoverMenu('apps')}>
                <button
                  type="button" data-testid="osgl-menubar-apps-btn" aria-haspopup="menu" aria-expanded={activeMenu === 'apps'}
                  className="osgl-menubar-btn" onClick={(e) => toggleMenu('apps', e)} style={menuBtnStyle(activeMenu === 'apps')}
                >
                  {labels.modules} ({moduleCount})
                </button>
                {activeMenu === 'apps' && (
                  <TopAppsDropdown appsByCategory={appsByCategory} isDark={isDark} dropdownStyle={dropdownStyle} onOpenApp={onOpenApp} closeAllMenus={closeAllMenus} />
                )}
              </div>

              <div style={{ position: 'relative', flexShrink: 0 }} onMouseEnter={() => activateHoverMenu('window')}>
                <button
                  type="button" data-testid="osgl-menubar-window-btn" aria-haspopup="menu" aria-expanded={activeMenu === 'window'}
                  className="osgl-menubar-btn" onClick={(e) => toggleMenu('window', e)} style={menuBtnStyle(activeMenu === 'window')}
                >
                  {labels.window}
                </button>
                {activeMenu === 'window' && (
                  <TopWindowDropdown
                    dropdownStyle={dropdownStyle} isDark={isDark} activeWindowMaximized={activeWindowMaximized}
                    activeWindowFullscreen={activeWindowFullscreen} onMaximizeActive={onMaximizeActive}
                    onFullscreenActive={onFullscreenActive} onSnapActiveWindow={onSnapActiveWindow}
                    arrangeWindows={arrangeWindows} closeAllWindows={closeAllWindows} closeAllMenus={closeAllMenus}
                  />
                )}
              </div>

              <div style={{ position: 'relative', flexShrink: 0 }} onMouseEnter={() => activateHoverMenu('view')}>
                <button
                  type="button" data-testid="osgl-menubar-view-btn" aria-haspopup="menu" aria-expanded={activeMenu === 'view'}
                  className="osgl-menubar-btn" onClick={(e) => toggleMenu('view', e)} style={menuBtnStyle(activeMenu === 'view')}
                >
                  {labels.view}
                </button>
                {activeMenu === 'view' && (
                  <TopViewDropdown
                    dropdownStyle={dropdownStyle} isDark={isDark} dockVisible={dockVisible}
                    widgetsVisible={widgetsVisible} windowControlsSide={windowControlsSide}
                    onToggleWindowControlsSide={onToggleWindowControlsSide}
                    isMobileViewport={isMobileViewport} previewDevice={previewDevice} setPreviewDevice={setPreviewDevice}
                    onSwitchToClassic={onSwitchToClassic} onToggleMode={onToggleMode}
                    onToggleDock={onToggleDock} onToggleWidgets={onToggleWidgets}
                    onCreateFolder={onCreateFolder} onOpenDockCustomizer={onOpenDockCustomizer}
                    onResetIcons={onResetIcons} closeAllMenus={closeAllMenus}
                  />
                )}
              </div>
            </>
          )}
        </div>

        <div
          data-testid="osgl-menubar-right"
          className="osgl-top-menubar-right"
          style={{ display: 'flex', alignItems: 'center', gap: showMobileLayout || isCompactBar ? 2 : 4, flexShrink: 0 }}
        >
          {headerRightSlot}
          <button type="button" data-testid="osgl-toggle-theme-mode-btn" onClick={onToggleMode} title={isDark ? 'Aydınlık Moda Geç' : 'Karanlık Moda Geç'} aria-label={isDark ? 'Aydınlık Moda Geç' : 'Karanlık Moda Geç'} style={trayIconBtnStyle()}>
            {isDark ? <Sun size={15.5} /> : <Moon size={15.5} />}
          </button>
          <button type="button" data-testid="osgl-open-theme-studio-btn" onClick={() => onOpenApp(OS_THEME_STUDIO_APP_ID)} title="Tema Ayarları (Kabuk, Duvar Kağıdı, Simgeler & Görünüm Ayarları)" aria-label="Tema Ayarları" style={trayIconBtnStyle()}>
            <Palette size={15.5} />
          </button>
          <button type="button" onClick={onOpenSpotlight} title="Modül & Pencere Ara (Ctrl+K)" aria-label="Modül Ara" style={trayIconBtnStyle()}>
            <Search size={15.5} />
          </button>

          {onSwitchToClassic && (
            <button
              type="button" data-testid="osgl-switch-classic-btn" onClick={onSwitchToClassic}
              title={labels.switchToClassic} aria-label={labels.switchToClassic}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5, height: 26,
                padding: showMobileLayout || isCompactBar ? '0 7px' : '0 10px', borderRadius: 999,
                border: `1px solid ${topPillBorder}`, backgroundColor: topPillBg, color: topTextColor,
                fontSize: 11.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
              }}
            >
              <LayoutPanelLeft size={13.5} />
              {!showMobileLayout && !isCompactBar && <span className="osgl-top-menubar-classic-label">{labels.classic}</span>}
            </button>
          )}

          {!showMobileLayout && widgets.length > 0 && (
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <button
                type="button" aria-label="Widget Ayarları" title="Masaüstü Widget Ayarları"
                onClick={(e) => toggleMenu('widgets', e)} style={trayIconBtnStyle(activeMenu === 'widgets')}
              >
                <LayoutGrid size={15.5} />
              </button>
              {activeMenu === 'widgets' && (
                <TopWidgetsDropdown
                  dropdownStyle={dropdownStyle} isDark={isDark} locale={locale} widgets={widgets} widgetsVisible={widgetsVisible}
                  enabledWidgets={enabledWidgets} onToggleWidgets={onToggleWidgets}
                  onToggleWidgetItem={onToggleWidgetItem} onCustomizeWidget={onCustomizeWidget}
                  onOptimizeWidgets={onOptimizeWidgets} onResetWidgetPositions={onResetWidgetPositions} closeAllMenus={closeAllMenus}
                />
              )}
            </div>
          )}

          <MenuBarClock />
        </div>
      </header>
    </>
  );
}
