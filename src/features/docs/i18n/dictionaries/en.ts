import type { DocsDictionary } from '../types';

/** English (`en`) translation dictionary for the uxiGL documentation portal. */
export const enDictionary = {
  // Docs portal chrome
  'portal.eyebrow': 'UXIGL DOCUMENTATION',
  'portal.title': 'uxiGL Design System',
  'portal.subtitle':
    '9 chapters, 45+ component guides, theme tokens, and 8 ready templates.',
  'nav.searchPlaceholder': 'Search chapters or components...',
  'nav.searchAriaLabel': 'Search documentation',
  'nav.chaptersAriaLabel': 'Documentation chapters',
  'nav.emptySearch': 'No documentation chapters match your search.',
  'nav.previousChapter': 'Previous Chapter',
  'nav.nextChapter': 'Next Chapter',
  'nav.openPlayground': 'Open in Playground',

  // Language switcher labels & accessibility
  'lang.switcherAriaLabel': 'Documentation language switcher',
  'lang.trLabel': 'TR',
  'lang.enLabel': 'EN',
  'lang.switchToTr': 'Switch language to Turkish',
  'lang.switchToEn': 'Switch language to English',

  // Common documentation usage labels
  'common.overview': 'Overview',
  'common.propsApi': 'Props API',
  'common.usageExample': 'Usage Example',
  'common.liveDemo': 'Live Preview',
  'common.copyCode': 'Copy Code',
  'common.copied': 'Copied',
  'common.stepProgress': 'Chapter',

  // Base SEO copy
  'seo.siteName': 'uxiGL Design System',
  'seo.defaultTitle': 'uxiGL — Liquid Glass React Design System',
  'seo.defaultDescription':
    'Modular Liquid Glass React design system with OSGL, SheetGL, FileManGL, and 45+ accessible components.',
  'seo.docsTitleSuffix': 'uxiGL Documentation',
} satisfies DocsDictionary;
