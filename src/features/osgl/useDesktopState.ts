import { createElement, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '../../providers/ThemeProvider';
import { useToast } from '../../providers/ToastProvider';
import {
  computeDesktopAppearance,
  resolvePersistedIconSlots,
  useImageLuminance,
} from './desktopAppearance';
import { getLogicalViewportSize } from './displayScaleUtils';
import { computeOptimizedWidgetLayout, type WidgetOptimizeLayoutMode } from './widgetLayout';
import { buildResetDesktopSlots } from './desktopGridUtils';
import { OS_WALLPAPERS, startOSWebGLWallpaper, type OSWallpaperId } from './osglEngine';
import {
  computeDefaultWidgetPositions,
  CURRENT_ICON_ORDER_VERSION,
  CURRENT_WINDOW_MAX_VERSION,
  loadOSGLState,
  OS_THEME_STUDIO_APP_ID,
  saveOSGLState,
  type AppWindowOpenMode,
  type BgMode,
  type DesktopFolder,
  type FixedWindowSize,
  type IconBgStyle,
  type OSDesktopWidgetDefinition,
  type OSWallpaperGalleryItem,
  type OSWorkspaceApp,
  type QualityMode,
  type WidgetPosition,
  type WidgetSize,
  type WidgetUserPrefs,
  type WindowControlsSide,
  type WindowHeaderColorMode,
  type WindowMinimizeAnimation,
  type WindowOpenMode,
} from './types';
import { useFoldersAndDockState } from './useFoldersAndDockState';
import { useWindowManager } from './useWindowManager';
import {
  reconcilePersistedOSGLState,
  reconcileWidgetsOnUpgrade,
} from './stateMigration';

export { computeDesktopAppearance };

function readImageFileAsDataUrl(file: File, maxDim: number, preferPng = false): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Dosya okunamadı'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      if (file.type === 'image/svg+xml' || !rawUrl.startsWith('data:image/')) {
        resolve(rawUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const mime = preferPng || file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, 0.88));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

const THEME_PREFS_STORAGE_KEY = 'uxu.theme.preferences';

function hasPersistedThemePreferences(scopeKey?: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const cleaned = scopeKey?.trim();
    if (cleaned && window.localStorage.getItem(`${THEME_PREFS_STORAGE_KEY}.${cleaned}`) !== null) {
      return true;
    }
    return window.localStorage.getItem(THEME_PREFS_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function useDesktopState({
  apps,
  dockAppIds,
  defaultFolders,
  widgets,
  scopeKey,
  initialWallpaper = 'dijios-oxford',
  defaultOpenAppIds,
  wallpaperGallery,
}: {
  apps: OSWorkspaceApp[];
  dockAppIds?: string[];
  defaultFolders?: DesktopFolder[];
  widgets: OSDesktopWidgetDefinition[];
  scopeKey?: string;
  initialWallpaper?: OSWallpaperId;
  defaultOpenAppIds?: string[];
  wallpaperGallery?: OSWallpaperGalleryItem[];
}) {
  const theme = useTheme();
  const isDark = theme.resolvedMode === 'dark';
  const paletteTokens = isDark ? theme.activePalette.dark : theme.activePalette.light;
  const { notify } = useToast();

  const savedState = useMemo(() => reconcilePersistedOSGLState(loadOSGLState(scopeKey)), [scopeKey]);

  const allApps = useMemo<OSWorkspaceApp[]>(() => {
    if (apps.some((a) => a.id === OS_THEME_STUDIO_APP_ID)) return apps;
    return [
      ...apps,
      {
        id: OS_THEME_STUDIO_APP_ID,
        label: 'Tema Ayarları',
        shortLabel: 'Tema',
        googleIcon: 'palette',
        category: 'Sistem',
        gradient: 'linear-gradient(135deg, #d946ef, #7c3aed)',
        description: 'Arayüz görünümü, duvar kağıdı, simge ve pencere ayarları',
      },
    ];
  }, [apps]);

  const [locale, setLocale] = useState<'tr' | 'en' | 'ru'>(savedState?.locale ?? 'tr');
  const [wallpaper, setWallpaper] = useState<OSWallpaperId>(savedState?.wallpaper ?? initialWallpaper);
  const [bgMode, setBgMode] = useState<BgMode>(savedState?.bgMode ?? 'aurora');
  const [solidBgColor, setSolidBgColor] = useState<string>(savedState?.solidBgColor ?? '#0f172a');
  const [bgGradColor1, setBgGradColor1] = useState<string>(savedState?.bgGradColor1 ?? '#002147');
  const [bgGradColor2, setBgGradColor2] = useState<string>(savedState?.bgGradColor2 ?? '#457b9d');
  const [customBgUrl, setCustomBgUrl] = useState(savedState?.customBgUrl ?? '');
  const [uploadedBgDataUrl, setUploadedBgDataUrl] = useState<string>(savedState?.uploadedBgDataUrl ?? '');
  const [customAppIcons, setCustomAppIcons] = useState<Record<string, string>>(savedState?.customAppIcons ?? {});
  const qualityMode: QualityMode = theme.preferences.webglEnabled ? 'quality' : 'performance';
  const setQualityMode = useCallback(
    (next: QualityMode) => {
      theme.setWebglEnabled(next === 'quality');
    },
    [theme.setWebglEnabled]
  );

  // One-time legacy migration: if OSGL previously persisted `qualityMode` while ThemeProvider
  // had no stored preference yet, align `theme.preferences.webglEnabled` once without overriding
  // an explicit ThemeProvider preference.
  const migratedQualityScopeRef = useRef<string | null>(null);
  useEffect(() => {
    const key = scopeKey ?? '__default__';
    if (migratedQualityScopeRef.current === key) return;
    migratedQualityScopeRef.current = key;
    if (!savedState?.qualityMode || hasPersistedThemePreferences(scopeKey)) return;
    const legacyWebgl = savedState.qualityMode === 'quality';
    if (legacyWebgl !== theme.preferences.webglEnabled) {
      theme.setWebglEnabled(legacyWebgl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey]);

  const [dockVisible, setDockVisible] = useState<boolean>(savedState?.dockVisible ?? true);
  const [widgetsVisible, setWidgetsVisible] = useState<boolean>(savedState?.widgetsVisible ?? true);

  const buildDefaultEnabledWidgets = () => {
    const map: Record<string, boolean> = {};
    widgets.forEach((w) => { map[w.id] = w.defaultEnabled !== false; });
    return map;
  };
  const buildDefaultWidgetSizes = () => {
    const map: Record<string, WidgetSize> = {};
    widgets.forEach((w) => { map[w.id] = w.defaultSize; });
    return map;
  };
  const mergeWidgetSizes = (persisted?: Record<string, WidgetSize>) => {
    const base = buildDefaultWidgetSizes();
    if (!persisted) return base;
    for (const w of widgets) {
      const s = persisted[w.id];
      if (s) base[w.id] = s;
    }
    return base;
  };

  const [enabledWidgets, setEnabledWidgets] = useState<Record<string, boolean>>(() => ({
    ...buildDefaultEnabledWidgets(), ...(savedState?.enabledWidgets ?? {}),
  }));
  const [widgetPositions, setWidgetPositions] = useState<Record<string, WidgetPosition>>(() => ({
    ...computeDefaultWidgetPositions(widgets, typeof window !== 'undefined' ? window.innerWidth : 1366),
    ...(savedState?.widgetPositions ?? {}),
  }));
  const [widgetSizes, setWidgetSizes] = useState<Record<string, WidgetSize>>(() =>
    mergeWidgetSizes(savedState?.widgetSizes)
  );
  const [widgetUserPrefs, setWidgetUserPrefs] = useState<Record<string, WidgetUserPrefs>>(
    () => savedState?.widgetUserPrefs ?? {}
  );

  const [windowAnimation, setWindowAnimation] = useState<boolean>(savedState?.windowAnimation ?? true);
  const [windowControlsSide, setWindowControlsSide] = useState<WindowControlsSide>(
    savedState?.windowControlsSide ?? 'right'
  );
  const [windowOpenMode, setWindowOpenMode] = useState<WindowOpenMode>(
    savedState?.windowOpenMode ?? 'remember'
  );
  const [fixedWindowSize, setFixedWindowSize] = useState<FixedWindowSize>(
    savedState?.fixedWindowSize ?? { width: 1080, height: 720 }
  );
  const [windowOpenModeByApp, setWindowOpenModeByApp] = useState<Record<string, AppWindowOpenMode>>(
    savedState?.windowOpenModeByApp ?? {}
  );
  const [windowHeaderColorMode, setWindowHeaderColorMode] = useState<WindowHeaderColorMode>(
    savedState?.windowHeaderColorMode ?? 'full'
  );
  const [windowMinimizeAnimation, setWindowMinimizeAnimation] = useState<WindowMinimizeAnimation>(
    savedState?.windowMinimizeAnimation ?? 'scale'
  );
  const [windowAnimationIntensity, setWindowAnimationIntensity] = useState<number>(
    savedState?.windowAnimationIntensity ?? 100
  );
  const [windowSnapEnabled, setWindowSnapEnabled] = useState<boolean>(
    savedState?.windowSnapEnabled ?? true
  );
  const [iconBgStyle, setIconBgStyle] = useState<IconBgStyle>(savedState?.iconBgStyle ?? 'vivid');
  const [iconBgColor, setIconBgColor] = useState<string>(savedState?.iconBgColor ?? '');
  const [iconGradColor1, setIconGradColor1] = useState<string>(savedState?.iconGradColor1 ?? '#0284c7');
  const [iconGradColor2, setIconGradColor2] = useState<string>(savedState?.iconGradColor2 ?? '#4f46e5');
  const [iconColor, setIconColor] = useState<string>(savedState?.iconColor ?? '');
  const [iconSizePx, setIconSizePx] = useState<number>(savedState?.iconSizePx ?? 60);
  const [iconGlyphScale, setIconGlyphScale] = useState<number>(savedState?.iconGlyphScale ?? 100);
  const [iconSlots, setIconSlots] = useState<Record<string, number>>(() =>
    resolvePersistedIconSlots(savedState, allApps)
  );

  const foldersAndDock = useFoldersAndDockState({
    desktopApps: apps,
    defaultDockAppIds: dockAppIds,
    defaultFolders,
    savedState,
    scopeKey,
    iconSlots,
    setIconSlots,
    notify,
  });

  const prevScopeRef = useRef(scopeKey);
  useEffect(() => {
    if (prevScopeRef.current === scopeKey) return;
    prevScopeRef.current = scopeKey;
    const nextSaved = loadOSGLState(scopeKey);
    setWallpaper(nextSaved?.wallpaper ?? initialWallpaper);
    setBgMode(nextSaved?.bgMode ?? 'aurora');
    setDockVisible(nextSaved?.dockVisible ?? true);
    setWidgetsVisible(nextSaved?.widgetsVisible ?? true);
    setWindowControlsSide(nextSaved?.windowControlsSide ?? 'right');
    setWindowOpenMode(nextSaved?.windowOpenMode ?? 'remember');
    setFixedWindowSize(nextSaved?.fixedWindowSize ?? { width: 1080, height: 720 });
    setWindowOpenModeByApp(nextSaved?.windowOpenModeByApp ?? {});
    setWindowHeaderColorMode(nextSaved?.windowHeaderColorMode ?? 'default');
    setIconGlyphScale(nextSaved?.iconGlyphScale ?? 100);
    setEnabledWidgets({ ...buildDefaultEnabledWidgets(), ...(nextSaved?.enabledWidgets ?? {}) });
    setWidgetPositions({
      ...computeDefaultWidgetPositions(widgets, typeof window !== 'undefined' ? window.innerWidth : 1366),
      ...(nextSaved?.widgetPositions ?? {}),
    });
    setWidgetSizes(mergeWidgetSizes(nextSaved?.widgetSizes));
    setWidgetUserPrefs(nextSaved?.widgetUserPrefs ?? {});
    setIconSlots(resolvePersistedIconSlots(nextSaved, allApps));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey]);

  const displayScaleFactor = Math.max(1, Math.min(1.5, (theme.preferences.displayScale ?? 100) / 100));
  const [selectedAppIds, setSelectedAppIds] = useState<string[]>([]);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>(() =>
    getLogicalViewportSize(displayScaleFactor)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'auto' | 'desktop' | 'mobile'>('auto');
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [arrangeMenuOpen, setArrangeMenuOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [mobileOpenAppId, setMobileOpenAppId] = useState<string | null>(null);

  const showMobileLayout = previewDevice === 'mobile' || (previewDevice === 'auto' && isMobileViewport);

  const windowMgr = useWindowManager({
    apps: allApps, savedState, scopeKey, showMobileLayout, setMobileOpenAppId,
    windowAnimation, windowMinimizeAnimation, windowAnimationIntensity,
    qualityMode, dockVisible, windowOpenMode, fixedWindowSize, onSyncFixedWindowSize: setFixedWindowSize, windowOpenModeByApp, notify,
  });

  // Open defaultOpenAppIds on first visit when no persisted windows exist
  const initialOpenAppliedRef = useRef(false);
  useEffect(() => {
    if (initialOpenAppliedRef.current) return;
    initialOpenAppliedRef.current = true;
    if ((savedState?.windows?.length ?? 0) > 0) return;
    const idsToOpen = defaultOpenAppIds?.length
      ? defaultOpenAppIds
      : apps.filter((a) => a.defaultOpen).map((a) => a.id);
    idsToOpen.forEach((id) => windowMgr.openApp(id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reconcile newly introduced widgets on package upgrade without overwriting user layout
  const widgetIdsKey = widgets.map((w) => w.id).join('|');
  useEffect(() => {
    const reconciled = reconcileWidgetsOnUpgrade(
      widgets,
      enabledWidgets,
      widgetPositions,
      widgetSizes,
      viewportSize.w
    );
    if (Object.keys(reconciled.enabledWidgets).length !== Object.keys(enabledWidgets).length) {
      setEnabledWidgets(reconciled.enabledWidgets);
      setWidgetPositions(reconciled.widgetPositions);
      setWidgetSizes(reconciled.widgetSizes);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widgetIdsKey]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wallpaperRef = useRef<OSWallpaperId>(wallpaper);
  wallpaperRef.current = wallpaper;
  const isDarkRef = useRef<boolean>(isDark);
  isDarkRef.current = isDark;

  const prevDisplayScaleRef = useRef(displayScaleFactor);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => {
      setIsMobileViewport(window.innerWidth < 768);
      const nextViewport = getLogicalViewportSize(displayScaleFactor);
      setViewportSize(nextViewport);
      if (prevDisplayScaleRef.current !== displayScaleFactor) {
        prevDisplayScaleRef.current = displayScaleFactor;
        setWidgetPositions(computeDefaultWidgetPositions(widgets, nextViewport.w));
      }
    };
    onResize();
    const onGlobalClick = () => {
      setContextMenu(null);
      foldersAndDock.setItemContextMenu(null);
      setArrangeMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('click', onGlobalClick);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('click', onGlobalClick);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayScaleFactor]);

  const themePreviewActiveRef = useRef(false);
  const liveThemeSnapshot = {
    wallpaper, bgMode, solidBgColor, bgGradColor1, bgGradColor2, customBgUrl,
    uploadedBgDataUrl, qualityMode, dockVisible, widgetsVisible, windowAnimation,
    windowControlsSide, windowOpenMode, fixedWindowSize, windowHeaderColorMode,
    windowMinimizeAnimation, windowAnimationIntensity, windowSnapEnabled,
    iconBgStyle, iconBgColor, iconGradColor1, iconGradColor2, iconColor, iconSizePx, iconGlyphScale,
  };
  const persistedThemeRef = useRef(liveThemeSnapshot);
  if (!themePreviewActiveRef.current) {
    persistedThemeRef.current = liveThemeSnapshot;
  }

  const buildPersistedPayload = (usePersistedTheme: boolean) => {
    const themeFields = usePersistedTheme ? persistedThemeRef.current : liveThemeSnapshot;
    return {
      locale,
      ...themeFields,
      customAppIcons,
      enabledWidgets,
      widgetPositions,
      widgetSizes,
      widgetUserPrefs,
      windowOpenModeByApp,
      iconSlots,
      iconOrderVersion: CURRENT_ICON_ORDER_VERSION,
      windowMaxVersion: CURRENT_WINDOW_MAX_VERSION,
      folders: foldersAndDock.folders.map(({ iconNode: _iconNode, ...rest }) => rest),
      pinnedDockAppIds: foldersAndDock.pinnedDockAppIds,
      windows: windowMgr.windows,
      windowBoundsByApp: windowMgr.windowBoundsByApp,
      topZ: windowMgr.topZ,
    };
  };

  useEffect(() => {
    saveOSGLState(scopeKey, buildPersistedPayload(themePreviewActiveRef.current));
  }, [
    scopeKey, locale, wallpaper, bgMode, solidBgColor, bgGradColor1, bgGradColor2, customBgUrl,
    uploadedBgDataUrl, customAppIcons, qualityMode, dockVisible, widgetsVisible, enabledWidgets, widgetPositions,
    widgetSizes, widgetUserPrefs, windowAnimation, windowControlsSide, windowOpenMode, fixedWindowSize, windowOpenModeByApp, windowHeaderColorMode, windowMinimizeAnimation, windowAnimationIntensity, windowSnapEnabled, iconBgStyle, iconBgColor, iconGradColor1, iconGradColor2,
    iconColor, iconSizePx, iconGlyphScale, iconSlots, foldersAndDock.folders, foldersAndDock.pinnedDockAppIds,
    windowMgr.windows, windowMgr.windowBoundsByApp, windowMgr.topZ,
  ]);

  const onThemePreviewChange = useCallback(() => {
    themePreviewActiveRef.current = true;
  }, []);

  const onSaveThemeChanges = useCallback(() => {
    themePreviewActiveRef.current = false;
    persistedThemeRef.current = liveThemeSnapshot;
    windowMgr.applyWindowOpenModeToAll();
    saveOSGLState(scopeKey, buildPersistedPayload(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopeKey, wallpaper, bgMode, solidBgColor, bgGradColor1, bgGradColor2, customBgUrl, uploadedBgDataUrl, qualityMode, dockVisible, widgetsVisible, windowAnimation, windowControlsSide, windowOpenMode, fixedWindowSize, windowHeaderColorMode, windowMinimizeAnimation, windowAnimationIntensity, windowSnapEnabled, iconBgStyle, iconBgColor, iconGradColor1, iconGradColor2, iconColor, iconSizePx, iconGlyphScale, locale, customAppIcons, enabledWidgets, widgetPositions, widgetSizes, widgetUserPrefs, windowOpenModeByApp, iconSlots, foldersAndDock.folders, foldersAndDock.pinnedDockAppIds, windowMgr.windows, windowMgr.windowBoundsByApp, windowMgr.topZ]);

  const onDiscardThemeChanges = useCallback(() => {
    themePreviewActiveRef.current = false;
  }, []);

  const useWebGLAurora = bgMode === 'aurora' && qualityMode === 'quality' && !theme.preferences.reducedMotion;
  const hasExpandedWindowRef = useRef(false);
  hasExpandedWindowRef.current = windowMgr.windows.some((w) => !w.minimized && (w.maximized || w.fullscreen));
  useEffect(() => {
    if (!canvasRef.current || !useWebGLAurora) return;
    return startOSWebGLWallpaper(
      canvasRef.current,
      () => OS_WALLPAPERS[wallpaperRef.current] ?? OS_WALLPAPERS['dijios-oxford'],
      () => isDarkRef.current,
      undefined,
      () => hasExpandedWindowRef.current
    );
  }, [useWebGLAurora]);

  const activeImageSrc = uploadedBgDataUrl || customBgUrl.trim();
  const detectedImageIsLight = useImageLuminance(activeImageSrc, bgMode === 'image');

  const appearance = computeDesktopAppearance({
    wallpaper, bgMode, solidBgColor, bgGradColor1, bgGradColor2, customBgUrl,
    uploadedBgDataUrl, useWebGLAurora, isDark, glassIntensity: theme.preferences.glassIntensity, qualityMode,
    wallpaperGallery, detectedImageIsLight,
  });

  const resetWidgetPositions = () => {
    setWidgetPositions(computeDefaultWidgetPositions(widgets, viewportSize.w));
    setWidgetSizes(buildDefaultWidgetSizes());
  };
  const optimizeWidgetLayout = (mode: WidgetOptimizeLayoutMode) => {
    const activeItems = widgets
      .filter((w) => enabledWidgets[w.id] !== false)
      .map((w) => ({ id: w.id, defaultSize: w.defaultSize }));
    if (activeItems.length === 0) return;
    const optimized = computeOptimizedWidgetLayout({
      items: activeItems,
      viewportW: viewportSize.w,
      viewportH: viewportSize.h,
      mode,
    });
    setWidgetPositions((prev) => ({ ...prev, ...optimized.positions }));
    setWidgetSizes((prev) => ({ ...prev, ...optimized.sizes }));
    if (!widgetsVisible) setWidgetsVisible(true);
  };
  const resetIconSlots = () => {
    const nextFolders = foldersAndDock.resetFoldersToDefault();
    setIconSlots(buildResetDesktopSlots(apps, nextFolders));
  };

  const applyCustomIcon = (list: OSWorkspaceApp[]) =>
    list.map((app) =>
      customAppIcons[app.id]
        ? {
            ...app,
            iconNode: createElement('img', {
              src: customAppIcons[app.id],
              alt: app.label,
              style: { width: '76%', height: '76%', objectFit: 'contain', borderRadius: 6 },
            }),
          }
        : app
    );

  const resolvedApps = useMemo(() => applyCustomIcon(apps), [apps, customAppIcons]);
  const resolvedAllApps = useMemo(() => applyCustomIcon(allApps), [allApps, customAppIcons]);

  const dropImageFileOnDesktop = (file: File) => {
    void readImageFileAsDataUrl(file, 1920, false)
      .then((dataUrl) => {
        setUploadedBgDataUrl(dataUrl);
        setBgMode('image');
        notify({ title: 'Arka Plan Güncellendi', description: file.name, tone: 'success' });
      })
      .catch(() => {
        notify({ title: 'Yükleme Hatası', description: 'Görsel arka plan olarak yüklenemedi.', tone: 'danger' });
      });
  };

  const dropImageFileOnApp = (appId: string, file: File) => {
    void readImageFileAsDataUrl(file, 128, true)
      .then((dataUrl) => {
        setCustomAppIcons((prev) => ({ ...prev, [appId]: dataUrl }));
        const appLabel = apps.find((a) => a.id === appId)?.label || appId;
        notify({ title: 'Simge Güncellendi', description: `${appLabel} (${file.name})`, tone: 'success' });
      })
      .catch(() => {
        notify({ title: 'Yükleme Hatası', description: 'Görsel simge olarak yüklenemedi.', tone: 'danger' });
      });
  };

  return {
    desktopApps: resolvedApps, allApps: resolvedAllApps, theme, locale, setLocale, isDark, paletteTokens, canvasRef, useWebGLAurora,
    dropImageFileOnDesktop, dropImageFileOnApp, customAppIcons, setCustomAppIcons,
    ...appearance, showMobileLayout, isMobileViewport, previewDevice, setPreviewDevice, viewportSize,
    wallpaper, setWallpaper, bgMode, setBgMode, solidBgColor, setSolidBgColor, bgGradColor1, setBgGradColor1,
    bgGradColor2, setBgGradColor2, customBgUrl, setCustomBgUrl, uploadedBgDataUrl, setUploadedBgDataUrl,
    qualityMode, setQualityMode, dockVisible, setDockVisible, widgetsVisible, setWidgetsVisible,
    enabledWidgets, toggleWidgetItem: (id: string) => setEnabledWidgets((prev) => ({ ...prev, [id]: !prev[id] })),
    widgetPositions, updateWidgetPosition: (id: string, pos: WidgetPosition) => setWidgetPositions((prev) => ({ ...prev, [id]: pos })),
    widgetSizes, updateWidgetSize: (id: string, size: WidgetSize) => setWidgetSizes((prev) => ({ ...prev, [id]: size })),
    widgetUserPrefs,
    updateWidgetUserPrefs: (id: string, patch: Partial<WidgetUserPrefs>) =>
      setWidgetUserPrefs((prev) => ({ ...prev, [id]: { ...(prev[id] ?? {}), ...patch } })),
    resetSingleWidgetPrefs: (id: string) => {
      setWidgetUserPrefs((prev) => { const n = { ...prev }; delete n[id]; return n; });
      const def = widgets.find((w) => w.id === id);
      if (def) setWidgetSizes((prev) => ({ ...prev, [id]: def.defaultSize }));
    },
    resetWidgetPositions, optimizeWidgetLayout, windowAnimation, setWindowAnimation, windowControlsSide, setWindowControlsSide, windowOpenMode, setWindowOpenMode, fixedWindowSize, setFixedWindowSize, windowOpenModeByApp, setWindowOpenModeByApp, windowHeaderColorMode, setWindowHeaderColorMode, windowMinimizeAnimation, setWindowMinimizeAnimation, windowAnimationIntensity, setWindowAnimationIntensity, windowSnapEnabled, setWindowSnapEnabled, iconBgStyle, setIconBgStyle,
    iconBgColor, setIconBgColor, iconGradColor1, setIconGradColor1, iconGradColor2, setIconGradColor2,
    iconColor, setIconColor, iconSizePx, setIconSizePx, iconGlyphScale, setIconGlyphScale, iconSlots, setIconSlots, resetIconSlots,
    selectedAppIds, setSelectedAppIds, searchQuery, setSearchQuery, arrangeMenuOpen, setArrangeMenuOpen,
    contextMenu, setContextMenu, mobileOpenAppId, setMobileOpenAppId,
    onThemePreviewChange, onSaveThemeChanges, onDiscardThemeChanges,
    ...foldersAndDock, ...windowMgr,
  };
}
