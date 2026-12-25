// Liquid Glass v4.0.3 — full public barrel (22 components + building blocks).
// Exported from `src/index.ts` so host apps (e.g. DijiOS) can import directly from `truncgil-uxigl`.

// 1. Button & Action Controls
export {
  GlassButton,
  type GlassButtonProps,
  type GlassButtonSize,
} from './glass-button';
export {
  GlassActionButton,
  type GlassActionButtonProps,
  type GlassActionState,
  type GlassActionSweep,
} from './glass-action-button';
export {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassButtonGroupText,
  type GlassButtonGroupProps,
  type GlassButtonGroupItemProps,
  type GlassButtonGroupSize,
  type GlassButtonGroupOrientation,
} from './glass-button-group';
export {
  GlassExpandButton,
  type GlassExpandButtonProps,
  type GlassExpandButtonTone,
} from './glass-expand-button';

// 2. Navigation, Badges & Surfaces
export {
  GlassTabs,
  type GlassTabsProps,
  type GlassTabsAppearance,
  type GlassTabsActiveTone,
  type GlassTabOption,
} from './glass-tabs';
export {
  GlassTabBar,
  GlassTabBarPanel,
  type GlassTabBarProps,
  type GlassTabBarItem,
  type GlassTabBarLens,
} from './glass-tab-bar';
export {
  GlassSurfaceProvider,
  useGlassSurface,
  type GlassSurface,
  type GlassLook,
} from './glass-surface';
export {
  GlassBadge,
  type GlassBadgeProps,
  type GlassBadgeSize,
} from './glass-badge';
export {
  GlassSlideToConfirm,
  type GlassSlideToConfirmProps,
  type GlassSlideState,
  type GlassSlideSize,
} from './glass-slide-to-confirm';
export {
  GlassCard,
  type GlassCardProps,
} from './glass-card';

// 3. Form & Range Controls (explicit Glass* aliases to avoid colliding with uxiGL primitives)
export {
  RangeSlider as GlassSlider,
  type RangeSliderProps as GlassSliderProps,
} from './controls/RangeSlider';
export {
  Switch as GlassSwitch,
  type SwitchProps as GlassSwitchProps,
} from './controls/Switch';
export {
  Checkbox as GlassCheckbox,
  type CheckboxProps as GlassCheckboxProps,
} from './controls/Checkbox';
export {
  GlassSelect,
  type GlassSelectProps,
  type GlassSelectOption,
  type GlassSelectSize,
} from './glass-select';
export {
  GlassInput,
  GlassInputError,
  INPUT_SHAKE,
  INPUT_ERROR,
  type GlassInputProps,
  type GlassInputSize,
  type GlassInputErrorProps,
} from './glass-input';
export {
  GlassSearch,
  SEARCH,
  SEARCH_QUICK,
  type GlassSearchProps,
  type GlassSearchItem,
  type GlassSearchLayer,
} from './glass-search';

// 4. Overlays, Menus & Disclosure
export {
  GlassDropdownMenu,
  GlassDropdownMenuTrigger,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
  type GlassDropdownMenuProps,
  type GlassDropdownMenuTriggerProps,
  type GlassDropdownMenuContentProps,
  type GlassDropdownMenuItemProps,
} from './glass-dropdown-menu';
export {
  GlassPopover,
  GlassPopoverTrigger,
  GlassPopoverContent,
  GlassPopoverTitle,
  GlassPopoverDescription,
  GlassPopoverClose,
  type GlassPopoverProps,
  type GlassPopoverTriggerProps,
  type GlassPopoverContentProps,
  type GlassPopoverCloseProps,
} from './glass-popover';
export {
  GlassMenu,
  GlassMenuTrigger,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuCheckboxItem,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuGroup,
  GlassMenuLabel,
  GlassMenuShortcut,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubTrigger,
  GlassMenuSubContent,
  type GlassMenuProps,
  type GlassMenuTriggerProps,
  type GlassMenuContentProps,
  type GlassMenuItemProps,
  type GlassMenuCheckboxItemProps,
  type GlassMenuRadioItemProps,
  type GlassMenuSubTriggerProps,
} from './glass-menu';
export {
  GlassDialog,
  GlassDialogTrigger,
  GlassDialogContent,
  GlassDialogIcon,
  GlassDialogTitle,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogClose,
  createDialogController,
  createAlertDialogController,
  createConfirm,
  type GlassDialogProps,
  type GlassDialogTriggerProps,
  type GlassDialogContentProps,
  type GlassDialogCloseProps,
} from './glass-dialog';
export {
  GlassAccordion,
  GlassAccordionList,
  GlassAccordionItem,
  GlassAccordionTrigger,
  GlassAccordionContent,
  GlassAccordionPrevious,
  GlassAccordionNext,
  GlassAccordionClose,
  createAccordionController,
  type GlassAccordionVariant,
  type GlassAccordionProps,
  type GlassAccordionListProps,
  type GlassAccordionItemProps,
  type GlassAccordionTriggerProps,
  type GlassAccordionContentProps,
  type GlassAccordionControlProps,
} from './glass-accordion';

// 5. Feedback, Pickers, Carousel & Page Sweep
export {
  GlassToaster,
  GlassToast,
  GlassToastTitle,
  GlassToastDescription,
  GlassToastAction,
  GlassToastClose,
  createToaster as createGlassToaster,
  toast as glassToast,
  type GlassToasterProps,
  type GlassToastProps,
} from './glass-toast';
export {
  GlassDateReel,
  DATE_REEL,
  type GlassDateReelMode,
  type GlassDateReelProps,
} from './glass-date-reel';
export {
  sweepPage,
  sweepFrom,
  warmSweep,
  pullPage,
  SWEEP,
  SWEEP_CSS,
  type SweepFrom,
  type SweepLook,
  type SweepWave,
  type SweepOptions,
} from './glass-sweep';

// 6. Building Blocks & Engine Primitives
export { GlassLens, type GlassLensProps } from './glass-lens';
export {
  GlassPopupAnchor,
  GlassPopupSurface,
  GlassPopupText,
  useGlassPopup,
  type GlassPopup,
  type GlassPopupFrom,
  type GlassPopupOpening,
} from './glass-popup';
export { setGlassTempo, glassTempo, QUICK, type GlassTempo } from './engine';
export { GlassCounter, REEL, type GlassCounterProps } from './glass-counter';
export {
  GlassRefractionStage,
  GlassRefractionGlow,
  GLASS_TONE_COLORS,
  type GlassRefractionStageProps,
  type GlassRefractionGlowProps,
  type GlassToneKey,
} from './glass-refraction-stage';
export {
  GlassLayer,
  GlassStyles,
  GlassSwap,
  GlassReveal,
  GLASS_REVEAL,
  followGlass,
  GLASS_CSS,
  useGlassTempo,
  type GlassLayerProps,
  type GlassMaterial,
  type GlassDroplet,
  type GlassOptics,
} from './glass-layer';
