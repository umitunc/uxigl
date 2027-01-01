import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ThemeContextContract, ThemePreferences } from '../../../core/contracts/ThemeContract';
import type { OSWallpaperId } from '../osglEngine';
import type {
  BgMode,
  FixedWindowSize,
  IconBgStyle,
  QualityMode,
  WindowControlsSide,
  WindowHeaderColorMode,
  WindowMinimizeAnimation,
  WindowOpenMode,
} from '../types';
import type { OSThemeCategory, OSThemeStudioProps } from './themeStudioTypes';

export interface ThemeStudioDraftValues {
  wallpaper: OSWallpaperId;
  bgMode: BgMode;
  solidBgColor: string;
  bgGradColor1: string;
  bgGradColor2: string;
  customBgUrl: string;
  uploadedBgDataUrl: string;
  qualityMode: QualityMode;
  dockVisible: boolean;
  widgetsVisible: boolean;
  windowAnimation: boolean;
  windowControlsSide: WindowControlsSide;
  windowOpenMode: WindowOpenMode;
  fixedWindowSize: FixedWindowSize;
  windowHeaderColorMode: WindowHeaderColorMode;
  windowMinimizeAnimation: WindowMinimizeAnimation;
  windowAnimationIntensity: number;
  windowSnapEnabled: boolean;
  iconBgStyle: IconBgStyle;
  iconBgColor: string;
  iconGradColor1: string;
  iconGradColor2: string;
  iconColor: string;
  iconSizePx: number;
  iconGlyphScale: number;
  themePrefs: ThemePreferences;
}

function buildSnapshotFromProps(props: OSThemeStudioProps): ThemeStudioDraftValues {
  return {
    wallpaper: props.wallpaper,
    bgMode: props.bgMode,
    solidBgColor: props.solidBgColor,
    bgGradColor1: props.bgGradColor1,
    bgGradColor2: props.bgGradColor2,
    customBgUrl: props.customBgUrl,
    uploadedBgDataUrl: props.uploadedBgDataUrl,
    qualityMode: props.qualityMode,
    dockVisible: props.dockVisible,
    widgetsVisible: props.widgetsVisible,
    windowAnimation: props.windowAnimation,
    windowControlsSide: props.windowControlsSide ?? 'right',
    windowOpenMode: props.windowOpenMode ?? 'remember',
    fixedWindowSize: props.fixedWindowSize ?? { width: 1080, height: 720 },
    windowHeaderColorMode: props.windowHeaderColorMode ?? 'full',
    windowMinimizeAnimation: props.windowMinimizeAnimation ?? 'scale',
    windowAnimationIntensity: props.windowAnimationIntensity ?? 100,
    windowSnapEnabled: props.windowSnapEnabled ?? true,
    iconBgStyle: props.iconBgStyle,
    iconBgColor: props.iconBgColor ?? '',
    iconGradColor1: props.iconGradColor1 ?? '#0284c7',
    iconGradColor2: props.iconGradColor2 ?? '#4f46e5',
    iconColor: props.iconColor ?? '',
    iconSizePx: props.iconSizePx,
    iconGlyphScale: props.iconGlyphScale ?? 100,
    themePrefs: { ...props.theme.preferences },
  };
}

function areSnapshotsEqual(a: ThemeStudioDraftValues, b: ThemeStudioDraftValues): boolean {
  return (
    a.wallpaper === b.wallpaper &&
    a.bgMode === b.bgMode &&
    a.solidBgColor === b.solidBgColor &&
    a.bgGradColor1 === b.bgGradColor1 &&
    a.bgGradColor2 === b.bgGradColor2 &&
    a.customBgUrl === b.customBgUrl &&
    a.uploadedBgDataUrl === b.uploadedBgDataUrl &&
    a.qualityMode === b.qualityMode &&
    a.dockVisible === b.dockVisible &&
    a.widgetsVisible === b.widgetsVisible &&
    a.windowAnimation === b.windowAnimation &&
    a.windowControlsSide === b.windowControlsSide &&
    a.windowOpenMode === b.windowOpenMode &&
    a.fixedWindowSize.width === b.fixedWindowSize.width &&
    a.fixedWindowSize.height === b.fixedWindowSize.height &&
    a.windowHeaderColorMode === b.windowHeaderColorMode &&
    a.windowMinimizeAnimation === b.windowMinimizeAnimation &&
    a.windowAnimationIntensity === b.windowAnimationIntensity &&
    a.windowSnapEnabled === b.windowSnapEnabled &&
    a.iconBgStyle === b.iconBgStyle &&
    a.iconBgColor === b.iconBgColor &&
    a.iconGradColor1 === b.iconGradColor1 &&
    a.iconGradColor2 === b.iconGradColor2 &&
    a.iconColor === b.iconColor &&
    a.iconSizePx === b.iconSizePx &&
    a.iconGlyphScale === b.iconGlyphScale &&
    a.themePrefs.mode === b.themePrefs.mode &&
    a.themePrefs.seedPalette === b.themePrefs.seedPalette &&
    a.themePrefs.workspaceShell === b.themePrefs.workspaceShell &&
    a.themePrefs.customRadiusPx === b.themePrefs.customRadiusPx &&
    a.themePrefs.glassIntensity === b.themePrefs.glassIntensity &&
    a.themePrefs.fontScale === b.themePrefs.fontScale &&
    (a.themePrefs.displayScale ?? 100) === (b.themePrefs.displayScale ?? 100) &&
    a.themePrefs.fontFamilyPreset === b.themePrefs.fontFamilyPreset &&
    a.themePrefs.iconStyle === b.themePrefs.iconStyle &&
    a.themePrefs.iconFilled === b.themePrefs.iconFilled &&
    a.themePrefs.density === b.themePrefs.density &&
    a.themePrefs.reducedMotion === b.themePrefs.reducedMotion
  );
}

function applyFieldToProps<K extends keyof Omit<ThemeStudioDraftValues, 'themePrefs'>>(
  key: K,
  value: ThemeStudioDraftValues[K],
  props: OSThemeStudioProps
) {
  switch (key) {
    case 'wallpaper':
      props.setWallpaper(value as OSWallpaperId);
      break;
    case 'bgMode':
      props.setBgMode(value as BgMode);
      break;
    case 'solidBgColor':
      props.setSolidBgColor(value as string);
      break;
    case 'bgGradColor1':
      props.setBgGradColor1(value as string);
      break;
    case 'bgGradColor2':
      props.setBgGradColor2(value as string);
      break;
    case 'customBgUrl':
      props.setCustomBgUrl(value as string);
      break;
    case 'uploadedBgDataUrl':
      props.setUploadedBgDataUrl(value as string);
      break;
    case 'qualityMode':
      props.setQualityMode(value as QualityMode);
      break;
    case 'dockVisible':
      props.setDockVisible(value as boolean);
      break;
    case 'widgetsVisible':
      props.setWidgetsVisible(value as boolean);
      break;
    case 'windowAnimation':
      props.setWindowAnimation(value as boolean);
      break;
    case 'windowControlsSide':
      props.setWindowControlsSide?.(value as WindowControlsSide);
      break;
    case 'windowOpenMode':
      props.setWindowOpenMode?.(value as WindowOpenMode);
      break;
    case 'fixedWindowSize':
      props.setFixedWindowSize?.(value as FixedWindowSize);
      break;
    case 'windowHeaderColorMode':
      props.setWindowHeaderColorMode?.(value as WindowHeaderColorMode);
      break;
    case 'windowMinimizeAnimation':
      props.setWindowMinimizeAnimation?.(value as WindowMinimizeAnimation);
      break;
    case 'windowAnimationIntensity':
      props.setWindowAnimationIntensity?.(value as number);
      break;
    case 'windowSnapEnabled':
      props.setWindowSnapEnabled?.(value as boolean);
      break;
    case 'iconBgStyle':
      props.setIconBgStyle(value as IconBgStyle);
      break;
    case 'iconBgColor':
      props.setIconBgColor?.(value as string);
      break;
    case 'iconGradColor1':
      props.setIconGradColor1?.(value as string);
      break;
    case 'iconGradColor2':
      props.setIconGradColor2?.(value as string);
      break;
    case 'iconColor':
      props.setIconColor?.(value as string);
      break;
    case 'iconSizePx':
      props.setIconSizePx(value as number);
      break;
    case 'iconGlyphScale':
      props.setIconGlyphScale?.(value as number);
      break;
  }
}

function applyThemePrefToProps<K extends keyof ThemePreferences>(
  key: K,
  value: ThemePreferences[K],
  theme: ThemeContextContract
) {
  switch (key) {
    case 'mode':
      theme.setMode(value as ThemePreferences['mode']);
      break;
    case 'seedPalette':
      theme.setSeedPalette(value as ThemePreferences['seedPalette']);
      break;
    case 'workspaceShell':
      // Workspace shell changes are deferred until "Değişiklikleri Kaydet" is clicked.
      break;
    case 'customRadiusPx':
      if (typeof value === 'number') theme.setCustomRadiusPx(value);
      break;
    case 'glassIntensity':
      theme.setGlassIntensity(value as number);
      break;
    case 'fontScale':
      theme.setFontScale(value as number);
      break;
    case 'displayScale':
      if (typeof value === 'number') theme.setDisplayScale?.(value);
      break;
    case 'fontFamilyPreset':
      if (value) theme.setFontFamilyPreset(value as NonNullable<ThemePreferences['fontFamilyPreset']>);
      break;
    case 'iconStyle':
      if (value) theme.setIconStyle(value as NonNullable<ThemePreferences['iconStyle']>);
      break;
    case 'iconFilled':
      if (typeof value === 'boolean') theme.setIconFilled(value);
      break;
    case 'density':
      theme.setDensity(value as ThemePreferences['density']);
      break;
    case 'reducedMotion':
      theme.setReducedMotion(value as boolean);
      break;
  }
}

function applySnapshotDiff(
  next: ThemeStudioDraftValues,
  prev: ThemeStudioDraftValues,
  props: OSThemeStudioProps
) {
  if (next.wallpaper !== prev.wallpaper) props.setWallpaper(next.wallpaper);
  if (next.bgMode !== prev.bgMode) props.setBgMode(next.bgMode);
  if (next.solidBgColor !== prev.solidBgColor) props.setSolidBgColor(next.solidBgColor);
  if (next.bgGradColor1 !== prev.bgGradColor1) props.setBgGradColor1(next.bgGradColor1);
  if (next.bgGradColor2 !== prev.bgGradColor2) props.setBgGradColor2(next.bgGradColor2);
  if (next.customBgUrl !== prev.customBgUrl) props.setCustomBgUrl(next.customBgUrl);
  if (next.uploadedBgDataUrl !== prev.uploadedBgDataUrl) props.setUploadedBgDataUrl(next.uploadedBgDataUrl);
  if (next.qualityMode !== prev.qualityMode) props.setQualityMode(next.qualityMode);
  if (next.dockVisible !== prev.dockVisible) props.setDockVisible(next.dockVisible);
  if (next.widgetsVisible !== prev.widgetsVisible) props.setWidgetsVisible(next.widgetsVisible);
  if (next.windowAnimation !== prev.windowAnimation) props.setWindowAnimation(next.windowAnimation);
  if (next.windowControlsSide !== prev.windowControlsSide) {
    props.setWindowControlsSide?.(next.windowControlsSide);
  }
  if (next.windowOpenMode !== prev.windowOpenMode) {
    props.setWindowOpenMode?.(next.windowOpenMode);
  }
  if (
    next.fixedWindowSize.width !== prev.fixedWindowSize.width ||
    next.fixedWindowSize.height !== prev.fixedWindowSize.height
  ) {
    props.setFixedWindowSize?.(next.fixedWindowSize);
  }
  if (next.windowHeaderColorMode !== prev.windowHeaderColorMode) {
    props.setWindowHeaderColorMode?.(next.windowHeaderColorMode);
  }
  if (next.windowMinimizeAnimation !== prev.windowMinimizeAnimation) {
    props.setWindowMinimizeAnimation?.(next.windowMinimizeAnimation);
  }
  if (next.windowAnimationIntensity !== prev.windowAnimationIntensity) {
    props.setWindowAnimationIntensity?.(next.windowAnimationIntensity);
  }
  if (next.windowSnapEnabled !== prev.windowSnapEnabled) {
    props.setWindowSnapEnabled?.(next.windowSnapEnabled);
  }
  if (next.iconBgStyle !== prev.iconBgStyle) props.setIconBgStyle(next.iconBgStyle);
  if (next.iconBgColor !== prev.iconBgColor) props.setIconBgColor?.(next.iconBgColor);
  if (next.iconGradColor1 !== prev.iconGradColor1) props.setIconGradColor1?.(next.iconGradColor1);
  if (next.iconGradColor2 !== prev.iconGradColor2) props.setIconGradColor2?.(next.iconGradColor2);
  if (next.iconColor !== prev.iconColor) props.setIconColor?.(next.iconColor);
  if (next.iconSizePx !== prev.iconSizePx) props.setIconSizePx(next.iconSizePx);
  if (next.iconGlyphScale !== prev.iconGlyphScale) props.setIconGlyphScale?.(next.iconGlyphScale);

  const prevTp = prev.themePrefs;
  const nextTp = next.themePrefs;
  if (nextTp.workspaceShell !== prevTp.workspaceShell && nextTp.workspaceShell) {
    props.theme.setWorkspaceShell(nextTp.workspaceShell);
  }
  if (nextTp.mode !== prevTp.mode) props.theme.setMode(nextTp.mode);
  if (nextTp.seedPalette !== prevTp.seedPalette) props.theme.setSeedPalette(nextTp.seedPalette);
  if (nextTp.customRadiusPx !== prevTp.customRadiusPx && typeof nextTp.customRadiusPx === 'number') {
    props.theme.setCustomRadiusPx(nextTp.customRadiusPx);
  }
  if (nextTp.glassIntensity !== prevTp.glassIntensity) props.theme.setGlassIntensity(nextTp.glassIntensity);
  if (nextTp.fontScale !== prevTp.fontScale) props.theme.setFontScale(nextTp.fontScale);
  if (nextTp.fontFamilyPreset !== prevTp.fontFamilyPreset && nextTp.fontFamilyPreset) {
    props.theme.setFontFamilyPreset(nextTp.fontFamilyPreset);
  }
  if (nextTp.iconStyle !== prevTp.iconStyle && nextTp.iconStyle) props.theme.setIconStyle(nextTp.iconStyle);
  if (nextTp.iconFilled !== prevTp.iconFilled && typeof nextTp.iconFilled === 'boolean') {
    props.theme.setIconFilled(nextTp.iconFilled);
  }
  if (nextTp.density !== prevTp.density) props.theme.setDensity(nextTp.density);
  if (nextTp.reducedMotion !== prevTp.reducedMotion) props.theme.setReducedMotion(nextTp.reducedMotion);
}

export function useThemeStudioDraft(props: OSThemeStudioProps) {
  const liveSnapshot = useMemo(() => buildSnapshotFromProps(props), [props]);
  const [savedSnapshot, setSavedSnapshot] = useState<ThemeStudioDraftValues>(liveSnapshot);
  const [draft, setDraft] = useState<ThemeStudioDraftValues>(liveSnapshot);
  const [savedNotice, setSavedNotice] = useState(false);

  const draftRef = useRef(draft);
  draftRef.current = draft;

  const isDirty = useMemo(() => !areSnapshotsEqual(draft, savedSnapshot), [draft, savedSnapshot]);

  // Keep draft and baseline synced when clean and external props change
  useEffect(() => {
    if (!isDirty) {
      setDraft(liveSnapshot);
      setSavedSnapshot(liveSnapshot);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveSnapshot]);

  // Sync external fixedWindowSize updates (e.g., resizing Theme Studio window in fixed mode)
  useEffect(() => {
    const ext = props.fixedWindowSize;
    if (!ext) return;
    setDraft((prev) => {
      if (prev.windowOpenMode !== 'fixed') return prev;
      if (prev.fixedWindowSize.width === ext.width && prev.fixedWindowSize.height === ext.height) {
        return prev;
      }
      return { ...prev, fixedWindowSize: { width: ext.width, height: ext.height } };
    });
  }, [props.fixedWindowSize?.width, props.fixedWindowSize?.height]);

  const updateDraft = useCallback(
    <K extends keyof Omit<ThemeStudioDraftValues, 'themePrefs'>>(
      key: K,
      value: ThemeStudioDraftValues[K]
    ) => {
      setSavedNotice(false);
      if (key === 'qualityMode') {
        props.theme.setAutoPersist?.(false);
      }
      props.onThemePreviewChange?.();
      setDraft((prev) => ({ ...prev, [key]: value }));
      applyFieldToProps(key, value, props);
    },
    [props]
  );

  const updateThemePref = useCallback(
    <K extends keyof ThemePreferences>(key: K, value: ThemePreferences[K]) => {
      setSavedNotice(false);
      props.theme.setAutoPersist?.(false);
      props.onThemePreviewChange?.();
      setDraft((prev) => ({
        ...prev,
        themePrefs: { ...prev.themePrefs, [key]: value },
      }));
      applyThemePrefToProps(key, value, props.theme);
    },
    [props]
  );

  const draftTheme: ThemeContextContract = useMemo(
    () => ({
      ...props.theme,
      preferences: draft.themePrefs,
      setMode: (mode) => updateThemePref('mode', mode),
      toggleMode: () => updateThemePref('mode', draft.themePrefs.mode === 'dark' ? 'light' : 'dark'),
      setSeedPalette: (seedPalette) => updateThemePref('seedPalette', seedPalette),
      setCustomRadiusPx: (px) => updateThemePref('customRadiusPx', px),
      setDensity: (density) => updateThemePref('density', density),
      setFontScale: (scale) => updateThemePref('fontScale', scale),
      setDisplayScale: (scale) => updateThemePref('displayScale', scale),
      setFontFamilyPreset: (preset) => updateThemePref('fontFamilyPreset', preset),
      setIconStyle: (style) => updateThemePref('iconStyle', style),
      setIconFilled: (filled) => updateThemePref('iconFilled', filled),
      setGlassIntensity: (intensity) => updateThemePref('glassIntensity', intensity),
      setWorkspaceShell: (shell) => updateThemePref('workspaceShell', shell),
      setReducedMotion: (reduced) => updateThemePref('reducedMotion', reduced),
      resetPreferences: () => {
        setSavedNotice(false);
        props.theme.setAutoPersist?.(false);
        props.onThemePreviewChange?.();
        setDraft((prev) => ({
          ...prev,
          themePrefs: {
            ...prev.themePrefs,
            mode: 'light',
            seedPalette: 'graphite-mono',
            workspaceShell: 'auto',
            customRadiusPx: 12,
            glassIntensity: 84,
            fontScale: 100,
            displayScale: 100,
            fontFamilyPreset: 'inter-jakarta',
            iconStyle: 'rounded',
            iconFilled: false,
            density: 'comfortable',
            reducedMotion: false,
          },
        }));
        props.theme.resetPreferences();
      },
    }),
    [props, draft.themePrefs, updateThemePref]
  );

  const saveChanges = useCallback(() => {
    const nextShell = draftRef.current.themePrefs.workspaceShell;
    if (nextShell && nextShell !== props.theme.preferences.workspaceShell) {
      props.theme.setWorkspaceShell(nextShell);
    }
    setSavedSnapshot(draftRef.current);
    props.onSaveThemeChanges?.();
    props.theme.persistNow?.();
    props.theme.setAutoPersist?.(true);
    setSavedNotice(true);
  }, [props]);

  const discardChanges = useCallback(() => {
    setSavedNotice(false);
    applySnapshotDiff(savedSnapshot, draftRef.current, props);
    setDraft(savedSnapshot);
    props.onDiscardThemeChanges?.();
    props.theme.setAutoPersist?.(true);
  }, [savedSnapshot, props]);

  const resetTabToDefaults = useCallback(
    (category: OSThemeCategory) => {
      setSavedNotice(false);
      props.onThemePreviewChange?.();
      props.theme.setAutoPersist?.(false);
      const prev = draftRef.current;
      let next = prev;
      switch (category) {
        case 'appearance':
          next = {
            ...prev,
            themePrefs: {
              ...prev.themePrefs,
              mode: 'light',
              seedPalette: 'graphite-mono',
              workspaceShell: 'auto',
              customRadiusPx: 12,
              glassIntensity: 84,
            },
          };
          break;
        case 'wallpaper':
          next = {
            ...prev,
            wallpaper: 'dijios-oxford',
            bgMode: 'aurora',
            solidBgColor: '#0f172a',
            bgGradColor1: '#1d4ed8',
            bgGradColor2: '#06b6d4',
            customBgUrl: '',
            uploadedBgDataUrl: '',
          };
          break;
        case 'desktop':
          next = { ...prev, dockVisible: true, widgetsVisible: true };
          break;
        case 'windows':
          next = {
            ...prev,
            windowControlsSide: 'right',
            windowOpenMode: 'remember',
            fixedWindowSize: { width: 1080, height: 720 },
            windowHeaderColorMode: 'full',
            windowSnapEnabled: true,
          };
          break;
        case 'icons':
          next = {
            ...prev,
            iconBgStyle: 'vivid',
            iconBgColor: '',
            iconGradColor1: '#0284c7',
            iconGradColor2: '#4f46e5',
            iconColor: '',
            iconSizePx: 60,
            iconGlyphScale: 100,
            themePrefs: {
              ...prev.themePrefs,
              fontScale: 100,
            displayScale: 100,
              iconStyle: 'rounded',
              iconFilled: false,
            },
          };
          break;
        case 'typography':
          next = {
            ...prev,
            themePrefs: {
              ...prev.themePrefs,
              fontFamilyPreset: 'inter-jakarta',
              fontScale: 100,
            displayScale: 100,
              density: 'comfortable',
            },
          };
          break;
        case 'performance':
          next = {
            ...prev,
            qualityMode: 'quality',
            windowAnimation: true,
            windowMinimizeAnimation: 'scale',
            windowAnimationIntensity: 100,
            themePrefs: { ...prev.themePrefs, reducedMotion: false },
          };
          break;
      }
      setDraft(next);
      applySnapshotDiff(next, prev, props);
    },
    [props]
  );

  const draftProps: OSThemeStudioProps = useMemo(
    () => ({
      ...props,
      theme: draftTheme,
      wallpaper: draft.wallpaper,
      setWallpaper: (wp) => updateDraft('wallpaper', wp),
      bgMode: draft.bgMode,
      setBgMode: (m) => updateDraft('bgMode', m),
      solidBgColor: draft.solidBgColor,
      setSolidBgColor: (c) => updateDraft('solidBgColor', c),
      bgGradColor1: draft.bgGradColor1,
      setBgGradColor1: (c) => updateDraft('bgGradColor1', c),
      bgGradColor2: draft.bgGradColor2,
      setBgGradColor2: (c) => updateDraft('bgGradColor2', c),
      customBgUrl: draft.customBgUrl,
      setCustomBgUrl: (u) => updateDraft('customBgUrl', u),
      uploadedBgDataUrl: draft.uploadedBgDataUrl,
      setUploadedBgDataUrl: (u) => updateDraft('uploadedBgDataUrl', u),
      qualityMode: draft.qualityMode,
      setQualityMode: (q) => updateDraft('qualityMode', q),
      dockVisible: draft.dockVisible,
      setDockVisible: (v) => updateDraft('dockVisible', v),
      widgetsVisible: draft.widgetsVisible,
      setWidgetsVisible: (v) => updateDraft('widgetsVisible', v),
      windowAnimation: draft.windowAnimation,
      setWindowAnimation: (v) => updateDraft('windowAnimation', v),
      windowControlsSide: draft.windowControlsSide,
      setWindowControlsSide: props.setWindowControlsSide ? (s) => updateDraft('windowControlsSide', s) : undefined,
      windowOpenMode: draft.windowOpenMode,
      setWindowOpenMode: props.setWindowOpenMode ? (m) => updateDraft('windowOpenMode', m) : undefined,
      fixedWindowSize: draft.fixedWindowSize,
      setFixedWindowSize: props.setFixedWindowSize ? (s) => updateDraft('fixedWindowSize', s) : undefined,
      windowHeaderColorMode: draft.windowHeaderColorMode,
      setWindowHeaderColorMode: props.setWindowHeaderColorMode ? (m) => updateDraft('windowHeaderColorMode', m) : undefined,
      windowMinimizeAnimation: draft.windowMinimizeAnimation,
      setWindowMinimizeAnimation: props.setWindowMinimizeAnimation ? (a) => updateDraft('windowMinimizeAnimation', a) : undefined,
      windowAnimationIntensity: draft.windowAnimationIntensity,
      setWindowAnimationIntensity: props.setWindowAnimationIntensity ? (pct) => updateDraft('windowAnimationIntensity', pct) : undefined,
      windowSnapEnabled: draft.windowSnapEnabled,
      setWindowSnapEnabled: props.setWindowSnapEnabled ? (v) => updateDraft('windowSnapEnabled', v) : undefined,
      iconBgStyle: draft.iconBgStyle,
      setIconBgStyle: (s) => updateDraft('iconBgStyle', s),
      iconBgColor: draft.iconBgColor,
      setIconBgColor: props.setIconBgColor ? (c) => updateDraft('iconBgColor', c) : undefined,
      iconGradColor1: draft.iconGradColor1,
      setIconGradColor1: props.setIconGradColor1 ? (c) => updateDraft('iconGradColor1', c) : undefined,
      iconGradColor2: draft.iconGradColor2,
      setIconGradColor2: props.setIconGradColor2 ? (c) => updateDraft('iconGradColor2', c) : undefined,
      iconColor: draft.iconColor,
      setIconColor: props.setIconColor ? (c) => updateDraft('iconColor', c) : undefined,
      iconSizePx: draft.iconSizePx,
      setIconSizePx: (px) => updateDraft('iconSizePx', px),
      iconGlyphScale: draft.iconGlyphScale,
      setIconGlyphScale: props.setIconGlyphScale ? (pct) => updateDraft('iconGlyphScale', pct) : undefined,
    }),
    [props, draftTheme, draft, updateDraft]
  );

  return {
    draftProps,
    isDirty,
    savedNotice,
    saveChanges,
    discardChanges,
    resetTabToDefaults,
  };
}
