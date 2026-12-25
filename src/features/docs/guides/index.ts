import type { DocComponentGuideItem } from '../types';
import { INPUTS_BASIC_GUIDES } from './inputsBasicGuides';
import { INPUTS_ADVANCED_GUIDES } from './inputsAdvancedGuides';
import { SURFACES_NAV_ATOMIC_GUIDES } from './surfacesNavAtomicGuides';
import { OVERLAYS_ATOMIC_GUIDES } from './overlaysAtomicGuides';
import { FEEDBACK_ATOMIC_GUIDES } from './feedbackAtomicGuides';
import { DATA_MODULES_ATOMIC_GUIDES } from './dataModulesAtomicGuides';
import { ENGINES_ATOMIC_GUIDES } from './enginesAtomicGuides';

export {
  INPUTS_BASIC_GUIDES,
  INPUTS_ADVANCED_GUIDES,
  SURFACES_NAV_ATOMIC_GUIDES,
  OVERLAYS_ATOMIC_GUIDES,
  FEEDBACK_ATOMIC_GUIDES,
  DATA_MODULES_ATOMIC_GUIDES,
  ENGINES_ATOMIC_GUIDES,
};

export const FORM_ATOMIC_GUIDES: DocComponentGuideItem[] = [
  ...INPUTS_BASIC_GUIDES,
  ...INPUTS_ADVANCED_GUIDES,
];

export const SURFACE_OVERLAY_ATOMIC_GUIDES: DocComponentGuideItem[] = [
  ...SURFACES_NAV_ATOMIC_GUIDES,
  ...OVERLAYS_ATOMIC_GUIDES,
  ...FEEDBACK_ATOMIC_GUIDES,
];

export const DATA_ENGINE_ATOMIC_GUIDES: DocComponentGuideItem[] = [
  ...DATA_MODULES_ATOMIC_GUIDES,
  ...ENGINES_ATOMIC_GUIDES,
];

export const ALL_ATOMIC_COMPONENT_GUIDES: DocComponentGuideItem[] = [
  ...FORM_ATOMIC_GUIDES,
  ...SURFACE_OVERLAY_ATOMIC_GUIDES,
  ...DATA_ENGINE_ATOMIC_GUIDES,
];

export const ATOMIC_GUIDE_BY_ID: Record<string, DocComponentGuideItem> =
  Object.fromEntries(ALL_ATOMIC_COMPONENT_GUIDES.map((g) => [g.id, g]));
