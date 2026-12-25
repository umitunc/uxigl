import React, { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { useTheme } from './providers/ThemeProvider';
import { useToast } from './providers/ToastProvider';
import { useKeyboardShortcut } from './hooks/useKeyboardShortcut';
import { defaultThemeStorageAdapter } from './core/services/StorageService';
import {
  RouteService,
  type RouteMainSectionId,
  DASHBOARD_VIEW_IDS,
  INPUT_COMPONENT_IDS,
  SURFACE_COMPONENT_IDS,
  FEEDBACK_COMPONENT_IDS,
} from './core/services/RouteService';
import {
  CommandPalette,
  Sidebar,
  TopHeader,
  WebGLAuroraCanvas,
} from './components/composites';
import { DemoSuspenseFallback } from './components/feedback/DemoSuspenseFallback';
import type {
  BreadcrumbItem,
  SidebarVariant,
} from './core/contracts/NavigationContract';
import type { ConcreteWorkspaceShellId } from './core/contracts/ThemeContract';
import { normalizeConcreteShellId } from './core/tokens/workspaceShellPresets';
import type { DashboardSubView } from './features/showcase/AppleGoogleAppShowcase';
import type { DocsTopicId } from './features/docs/ArchitectureDocsView';
import { UXILandingPage } from './features/landing/UXILandingPage';
import {
  getDemoRegistryItem,
  getDemoTargetForShell,
} from './features/demos/demoRegistry';
import { buildAppSidebarGroups } from './app/AppSidebarConfig';
import { buildAppCommandActions } from './app/AppCommandActions';

// Code-split heavy secondary views so the initial landing bundle stays lean
const InteractivePlayground = lazy(() =>
  import('./features/playground/InteractivePlayground').then((m) => ({
    default: m.InteractivePlayground,
  })),
);
const AppleGoogleAppShowcase = lazy(() =>
  import('./features/showcase/AppleGoogleAppShowcase').then((m) => ({
    default: m.AppleGoogleAppShowcase,
  })),
);
const AnalyticsDashboardView = lazy(() =>
  import('./features/showcase/AnalyticsDashboardView').then((m) => ({
    default: m.AnalyticsDashboardView,
  })),
);
const ArchitectureDocsView = lazy(() =>
  import('./features/docs/ArchitectureDocsView').then((m) => ({
    default: m.ArchitectureDocsView,
  })),
);
const ThemeStudioDrawer = lazy(() =>
  import('./features/theme-studio/ThemeStudioDrawer').then((m) => ({
    default: m.ThemeStudioDrawer,
  })),
);

export type MainSectionId = RouteMainSectionId;

export const App: React.FC = () => {
  const {
    preferences,
    resolvedMode,
    availablePalettes,
    toggleMode,
    setSeedPalette,
  } = useTheme();
  const { notify } = useToast();

  const [activeSectionId, setActiveSectionId] = useState<MainSectionId>(() => {
    const parsedFromUrl = RouteService.parsePath(window.location.pathname);
    if (parsedFromUrl) return parsedFromUrl.sectionId;
    const saved = defaultThemeStorageAdapter.loadNavState();
    return (saved?.activeSectionId as MainSectionId) || 'dashboard';
  });
  const [activeSubItemId, setActiveSubItemId] = useState<string>(() => {
    const parsedFromUrl = RouteService.parsePath(window.location.pathname);
    if (parsedFromUrl) return parsedFromUrl.subItemId;
    const saved = defaultThemeStorageAdapter.loadNavState();
    return saved?.activeSubItemId || 'overview';
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    const saved = defaultThemeStorageAdapter.loadNavState();
    return Boolean(saved?.sidebarCollapsed);
  });
  const [sidebarVariant, setSidebarVariant] = useState<SidebarVariant>(() => {
    if (preferences.sidebarVariant) return preferences.sidebarVariant;
    const saved = defaultThemeStorageAdapter.loadNavState();
    return (saved?.sidebarVariant as SidebarVariant) || 'stacked-vertical';
  });
  const [sidebarAccent, setSidebarAccent] = useState<string>(() => {
    const saved = defaultThemeStorageAdapter.loadNavState();
    return saved?.sidebarAccent || '#F59E0B';
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);

  useEffect(() => {
    if (!preferences.sidebarVariant) return;
    setSidebarVariant(preferences.sidebarVariant);
    if (preferences.sidebarVariant === 'mini-rail') setSidebarCollapsed(true);
    if (preferences.sidebarVariant === 'standard') setSidebarCollapsed(false);
  }, [preferences.sidebarVariant]);

  useEffect(() => {
    const onShellActivate = (e: Event) => {
      const shell = (e as CustomEvent<{ shell?: string }>).detail?.shell;
      if (!shell || shell === 'auto') return;
      const concreteId = normalizeConcreteShellId(
        shell as ConcreteWorkspaceShellId,
        'enterprisegl',
      );
      const target = getDemoTargetForShell(concreteId);
      setActiveSectionId(target.sectionId);
      setActiveSubItemId(target.subItemId);
    };

    window.addEventListener('uxu:workspace-shell-activate', onShellActivate);
    return () =>
      window.removeEventListener('uxu:workspace-shell-activate', onShellActivate);
  }, []);

  useEffect(() => {
    const onVariantChange = (e: Event) => {
      const detail = (e as CustomEvent<{
        variant?: SidebarVariant;
        accentColor?: string;
      }>).detail;
      if (detail?.variant) setSidebarVariant(detail.variant);
      if (detail?.accentColor) setSidebarAccent(detail.accentColor);
    };
    window.addEventListener('uxu:sidebar-variant-change', onVariantChange);
    return () =>
      window.removeEventListener('uxu:sidebar-variant-change', onVariantChange);
  }, []);

  const activeRoutePath = useMemo(
    () => RouteService.buildPath(activeSectionId, activeSubItemId),
    [activeSectionId, activeSubItemId],
  );

  useEffect(() => {
    defaultThemeStorageAdapter.saveNavState({
      activeSectionId,
      activeSubItemId,
      sidebarCollapsed,
      sidebarVariant,
      sidebarAccent,
    });

    if (window.location.pathname !== activeRoutePath) {
      if (window.location.pathname === '' && activeRoutePath === '/') {
        window.history.replaceState(
          { sectionId: activeSectionId, subItemId: activeSubItemId },
          '',
          activeRoutePath,
        );
      } else {
        window.history.pushState(
          { sectionId: activeSectionId, subItemId: activeSubItemId },
          '',
          activeRoutePath,
        );
      }
    }
  }, [activeSectionId, activeSubItemId, sidebarCollapsed, sidebarVariant, sidebarAccent, activeRoutePath]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = RouteService.parsePath(window.location.pathname);
      if (parsed) {
        setActiveSectionId(parsed.sectionId);
        setActiveSubItemId(parsed.subItemId);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useKeyboardShortcut('k', () => setCmdPaletteOpen((prev) => !prev), {
    metaOrCtrl: true,
  });

  const sidebarGroups = useMemo(() => buildAppSidebarGroups(), []);

  const handlePlaygroundComponentSelect = useCallback((compId: string) => {
    setActiveSectionId(RouteService.getSectionForComponent(compId));
    setActiveSubItemId(compId);
  }, []);

  const handleSidebarSelect = useCallback(
    (itemId: string, subItemId?: string) => {
      if (itemId === 'landing') {
        setActiveSectionId('landing');
        setActiveSubItemId('home');
        return;
      }
      if (itemId === 'docs-guide') {
        setActiveSectionId('docs-guide');
        setActiveSubItemId(subItemId || 'getting-started');
        return;
      }
      if (
        itemId === 'sidebars' ||
        itemId === 'sidebar-showcase' ||
        itemId.startsWith('sidebar-')
      ) {
        setActiveSectionId('dashboard');
        setActiveSubItemId('sidebars');
        const targetVariantId = subItemId || itemId;
        if (targetVariantId === 'sidebar-stacked') {
          setSidebarVariant('stacked-vertical');
          setSidebarCollapsed(false);
        } else if (targetVariantId === 'sidebar-standard') {
          setSidebarVariant('standard');
          setSidebarCollapsed(false);
        } else if (targetVariantId === 'sidebar-mini') {
          setSidebarVariant('mini-rail');
          setSidebarCollapsed(true);
        } else if (targetVariantId === 'sidebar-dual') {
          setSidebarVariant('dual-column');
          setSidebarCollapsed(false);
        } else if (targetVariantId === 'sidebar-drawer') {
          setSidebarVariant('drawer');
          setMobileSidebarOpen(true);
        }
        return;
      }
      if (itemId === 'forms') {
        if (!subItemId || subItemId === 'forms') {
          setActiveSectionId('dashboard');
          setActiveSubItemId('forms');
        } else {
          handlePlaygroundComponentSelect(subItemId);
        }
        return;
      }
      if (itemId === 'elements' || itemId === 'elements-overview') {
        if (subItemId === 'sidebar') {
          handleSidebarSelect('sidebars');
          return;
        }
        if (
          !subItemId ||
          subItemId === 'elements-overview' ||
          itemId === 'elements-overview'
        ) {
          setActiveSectionId('dashboard');
          setActiveSubItemId('elements-overview');
        } else {
          handlePlaygroundComponentSelect(subItemId);
        }
        return;
      }
      if (
        INPUT_COMPONENT_IDS.has(itemId) ||
        SURFACE_COMPONENT_IDS.has(itemId) ||
        FEEDBACK_COMPONENT_IDS.has(itemId)
      ) {
        handlePlaygroundComponentSelect(itemId);
        return;
      }
      if (DASHBOARD_VIEW_IDS.has(itemId)) {
        setActiveSectionId('dashboard');
        setActiveSubItemId(itemId);
        return;
      }
      if (itemId === 'dashboard') {
        setActiveSectionId('dashboard');
        setActiveSubItemId(subItemId || 'overview');
        return;
      }

      const section = itemId as MainSectionId;
      setActiveSectionId(section);
      if (subItemId) {
        setActiveSubItemId(subItemId);
        return;
      }
      if (section === 'components-inputs') setActiveSubItemId('button');
      if (section === 'components-surfaces') setActiveSubItemId('card');
      if (section === 'components-feedback') setActiveSubItemId('chips-badges');
    },
    [handlePlaygroundComponentSelect],
  );

  const breadcrumbs = useMemo<BreadcrumbItem[]>(() => {
    const items: BreadcrumbItem[] = [
      {
        id: 'root',
        label: 'uxiGL',
        href: '/',
        onClick: () => handleSidebarSelect('landing', 'home'),
      },
    ];
    for (const grp of sidebarGroups) {
      for (const navItem of grp.items) {
        const hasSub = Boolean(navItem.subItems && navItem.subItems.length > 0);
        const matchingSub = navItem.subItems?.find((s) => s.id === activeSubItemId);
        const isDirectDashboardMatch =
          !hasSub && activeSectionId === 'dashboard' && navItem.id === activeSubItemId;
        const isDirectSectionMatch = navItem.id === activeSectionId;

        if (isDirectDashboardMatch || isDirectSectionMatch || matchingSub) {
          items.push({
            id: navItem.id,
            label: navItem.label,
            href: navItem.href ?? RouteService.buildPath(navItem.id, navItem.subItems?.[0]?.id),
            onClick: () => handleSidebarSelect(navItem.id, navItem.subItems?.[0]?.id),
          });
          if (matchingSub) {
            items.push({
              id: matchingSub.id,
              label: matchingSub.label,
              href: matchingSub.href ?? RouteService.buildPath(activeSectionId, matchingSub.id),
            });
          }
          return items;
        }
      }
    }
    return items;
  }, [sidebarGroups, activeSectionId, activeSubItemId, handleSidebarSelect]);

  const commandActions = useMemo(
    () =>
      buildAppCommandActions({
        resolvedMode,
        availablePalettes,
        toggleMode,
        setSeedPalette,
        notify,
        onSelectSidebar: handleSidebarSelect,
        onSelectComponent: handlePlaygroundComponentSelect,
      }),
    [
      resolvedMode,
      availablePalettes,
      toggleMode,
      setSeedPalette,
      notify,
      handleSidebarSelect,
      handlePlaygroundComponentSelect,
    ],
  );

  const activeDemo = getDemoRegistryItem(activeSectionId);

  return (
    <div className="uxu-app-frame">
      <WebGLAuroraCanvas />

      {activeSectionId === 'landing' ? (
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            flex: 1,
            minWidth: 0,
            width: '100%',
            height: '100vh',
            overflowY: 'auto',
            overflowX: 'hidden',
          }}
        >
          <UXILandingPage
            onNavigate={handleSidebarSelect}
            onOpenCommandPalette={() => setCmdPaletteOpen(true)}
          />
        </div>
      ) : activeSectionId === 'docs-guide' ? (
        <div
          className="uxu-docs-standalone-root"
          style={{
            position: 'relative',
            zIndex: 10,
            flex: 1,
            minWidth: 0,
            width: '100%',
            height: '100vh',
            overflowY: 'auto',
            overflowX: 'hidden',
          }}
        >
          <Suspense fallback={<DemoSuspenseFallback label="Dokümantasyon yükleniyor…" />}>
            <ArchitectureDocsView
              standalone
              activeTopic={activeSubItemId as DocsTopicId}
              onTopicChange={(topic) => handleSidebarSelect('docs-guide', topic)}
              onSelectComponent={handlePlaygroundComponentSelect}
              onNavigate={handleSidebarSelect}
              onOpenCommandPalette={() => setCmdPaletteOpen(true)}
              onOpenThemeStudio={() => setThemeDrawerOpen(true)}
            />
          </Suspense>
        </div>
      ) : activeDemo ? (
        <div
          style={
            activeDemo.fullscreenFixed
              ? { position: 'fixed', inset: 0, zIndex: 10, overflow: 'hidden' }
              : {
                  position: 'relative',
                  zIndex: 10,
                  width: '100%',
                  height: '100vh',
                  overflowY: 'auto',
                }
          }
        >
          <Suspense fallback={<DemoSuspenseFallback label={`${activeDemo.id.toUpperCase()} yükleniyor…`} />}>
            <activeDemo.component
              onNavigate={handleSidebarSelect}
              onOpenThemeStudio={
                activeDemo.supportsThemeStudio
                  ? () => setThemeDrawerOpen(true)
                  : undefined
              }
            />
          </Suspense>
        </div>
      ) : (
        <>
          <Sidebar
            variant={sidebarVariant}
            accentColor={sidebarAccent}
            drawerOpen={mobileSidebarOpen}
            onCloseDrawer={() => setMobileSidebarOpen(false)}
            groups={sidebarGroups}
            activeItemId={activeSectionId}
            activeSubItemId={activeSubItemId}
            collapsed={sidebarCollapsed}
            mobileOpen={mobileSidebarOpen}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onSelect={handleSidebarSelect}
            onOpenCommandPalette={() => setCmdPaletteOpen(true)}
            onOpenThemeStudio={() => setThemeDrawerOpen(true)}
          />

          <div className="uxu-app-body">
            <TopHeader
              breadcrumbs={breadcrumbs}
              activeRoutePath={activeRoutePath}
              sidebarVariant={sidebarVariant}
              onSidebarVariantChange={(v) => {
                setSidebarVariant(v);
                window.dispatchEvent(
                  new CustomEvent('uxu:sidebar-variant-change', {
                    detail: { variant: v, accentColor: sidebarAccent },
                  }),
                );
              }}
              onOpenDrawer={() => setMobileSidebarOpen(true)}
              onOpenMobileMenu={() => setMobileSidebarOpen(true)}
              onOpenCommandPalette={() => setCmdPaletteOpen(true)}
              onOpenThemeStudio={() => setThemeDrawerOpen(true)}
            />

            <main className="uxu-workspace-viewport">
              <Suspense fallback={<DemoSuspenseFallback />}>
                {activeSectionId === 'dashboard' &&
                  (activeSubItemId === 'analytics-telemetry' ? (
                    <AnalyticsDashboardView />
                  ) : (
                    <AppleGoogleAppShowcase
                      activeSubView={activeSubItemId as DashboardSubView}
                      onSubViewChange={(sub) => handleSidebarSelect('dashboard', sub)}
                      onSelectComponent={handlePlaygroundComponentSelect}
                      sidebarVariant={sidebarVariant}
                      onSidebarVariantChange={(v) => {
                        setSidebarVariant(v);
                        if (v === 'mini-rail') setSidebarCollapsed(true);
                        if (v === 'standard') setSidebarCollapsed(false);
                      }}
                      sidebarAccent={sidebarAccent}
                      onSidebarAccentChange={setSidebarAccent}
                      sidebarCollapsed={sidebarCollapsed}
                      onToggleSidebarCollapse={() => setSidebarCollapsed((p) => !p)}
                      onOpenDrawer={() => setMobileSidebarOpen(true)}
                    />
                  ))}

                {(activeSectionId === 'components-inputs' ||
                  activeSectionId === 'components-surfaces' ||
                  activeSectionId === 'components-feedback') && (
                  <InteractivePlayground
                    selectedComponentId={activeSubItemId}
                    onSelectComponent={handlePlaygroundComponentSelect}
                    onOpenCommandPalette={() => setCmdPaletteOpen(true)}
                  />
                )}
              </Suspense>

              <footer
                style={{
                  marginTop: 28,
                  paddingTop: 16,
                  borderTop: '1px solid var(--uxu-border-subtle)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  fontSize: '0.78rem',
                  color: 'var(--uxu-text-secondary)',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                  <strong style={{ color: 'var(--uxu-text-primary)' }}>uxiGL v{__UXIGL_VERSION__}</strong>
                  <span>•</span>
                  <code
                    style={{
                      padding: '2px 8px',
                      borderRadius: 'var(--uxu-radius-sm)',
                      background: 'var(--uxu-surface-tonal)',
                      border: '1px solid var(--uxu-border-subtle)',
                      fontFamily: 'var(--uxu-font-mono)',
                      fontSize: '0.72rem',
                      color: 'var(--uxu-primary)',
                    }}
                  >
                    $ npm i truncgil-uxigl
                  </code>
                  <code
                    style={{
                      padding: '2px 8px',
                      borderRadius: 'var(--uxu-radius-sm)',
                      background: 'var(--uxu-surface-tonal)',
                      border: '1px solid var(--uxu-border-subtle)',
                      fontFamily: 'var(--uxu-font-mono)',
                      fontSize: '0.72rem',
                      color: 'var(--uxu-text-primary)',
                    }}
                  >
                    $ npx truncgil-uxigl init
                  </code>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>MIT License • © {new Date().getFullYear()} Crafted with ❤️ by</span>
                  <a
                    href="https://www.truncgil.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '2px 9px',
                      borderRadius: 9999,
                      background:
                        'linear-gradient(135deg, rgba(245, 158, 11, 0.16), rgba(249, 115, 22, 0.16), rgba(244, 63, 94, 0.16))',
                      border: '1px solid rgba(249, 115, 22, 0.4)',
                      color: resolvedMode === 'dark' ? '#fdba74' : '#ea580c',
                      fontWeight: 700,
                      textDecoration: 'none',
                    }}
                  >
                    🍊 Trunçgil Teknoloji
                  </a>
                </div>
              </footer>
            </main>
          </div>
        </>
      )}

      <CommandPalette
        open={cmdPaletteOpen}
        onClose={() => setCmdPaletteOpen(false)}
        actions={commandActions}
      />

      {themeDrawerOpen && (
        <Suspense fallback={null}>
          <ThemeStudioDrawer
            open={themeDrawerOpen}
            onClose={() => setThemeDrawerOpen(false)}
            sidebarVariant={sidebarVariant}
            onSidebarVariantChange={(v) => {
              setSidebarVariant(v);
              if (v === 'mini-rail') setSidebarCollapsed(true);
              if (v === 'standard') setSidebarCollapsed(false);
              window.dispatchEvent(
                new CustomEvent('uxu:sidebar-variant-change', {
                  detail: { variant: v, accentColor: sidebarAccent },
                }),
              );
            }}
            sidebarAccent={sidebarAccent}
            onSidebarAccentChange={setSidebarAccent}
          />
        </Suspense>
      )}
    </div>
  );
};
