/**
 * truncgil-uxigl/core — Lightweight Core UI, Theme & Token Engine.
 * Zero hard dependency on `sheetgl`, `filemangl`, or `@ui-sdk/*`.
 */
import '../styles/uxu-tokens.css';

// Brand Emblems
export { UXILogo, type UXILogoProps } from '../components/brand/UXILogo';
export { GithubIcon, type GithubIconProps } from '../components/brand/GithubIcon';

// Primitives
export * from '../components/primitives';

// Core Composites (excluding optional SheetGL / FileManGL adapters)
export * from '../components/composites/Card/Card';
export * from '../components/composites/SegmentedControl/SegmentedControl';
export * from '../components/composites/Tabs/Tabs';
export * from '../components/composites/Accordion/Accordion';
export * from '../components/composites/Modal/Modal';
export * from '../components/composites/Drawer/Drawer';
export * from '../components/composites/Stepper/Stepper';
export * from '../components/composites/CommandPalette/CommandPalette';
export * from '../components/composites/DataTable/DataTable';
export * from '../components/composites/StatCard/StatCard';
export * from '../components/composites/Sidebar/Sidebar';
export * from '../components/composites/TopHeader/TopHeader';
export * from '../components/composites/WebGLAuroraCanvas/WebGLAuroraCanvas';
export * from '../components/composites/Clock/AnalogDigitalClock';
export * from '../components/composites/Calendar';
export * from '../components/composites/Messenger';
export * from '../components/composites/Kanban';
export * from '../components/composites/Profile';
export * from '../components/composites/Reports';
export * from '../components/composites/Analytics';
export * from '../components/composites/Carousel';
export * from '../components/composites/QualityModeToggle';

// Providers & Hooks
export {
  ThemeProvider,
  useTheme,
  useOptionalTheme,
  type ThemeProviderProps,
} from '../providers/ThemeProvider';
export {
  ToastProvider,
  useToast,
  useOptionalToast,
} from '../providers/ToastProvider';
export { useKeyboardShortcut } from '../hooks/useKeyboardShortcut';
export { useCopyToClipboard } from '../hooks/useCopyToClipboard';
export { useInfiniteMarquee } from '../hooks/useInfiniteMarquee';

// Core Contracts, Tokens & Services
export * from '../core/contracts/ComponentContracts';
export * from '../core/contracts/NavigationContract';
export * from '../core/contracts/NotificationContract';
export * from '../core/contracts/ThemeContract';
export * from '../core/tokens/designTokens';
export * from '../core/tokens/workspaceShellPresets';
export { RouteService } from '../core/services/RouteService';
export { CodeGeneratorService } from '../core/services/CodeGeneratorService';
export {
  CssVariableThemeEngine,
  type CssVariableThemeEngineOptions,
  type UXISheetGLThemeTokens,
  type SheetGLThemePresetRegistrar,
  registerSheetGLThemeBridge,
  buildInheritedSheetGLTheme,
  resolveEffectiveModeTokens,
  generateThemeCssExport,
  hexToHSL,
  hexToRgba,
  blendHexColors,
  getLogoFilterByTheme,
} from '../core/services/ThemeEngineService';
export { defaultThemeStorageAdapter } from '../core/services/StorageService';
