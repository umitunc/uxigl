import { RouteService } from '../../../core/services/RouteService';
import { ATOMIC_GUIDE_BY_ID } from '../guides';
import type { DocsLocale } from '../i18n';
import type { DocsTopicId } from '../types';
import {
  DEFAULT_DOCS_SEO_ENTRY,
  UXIGL_BRAND_NAME,
  UXIGL_PUBLISHER,
  UXIGL_REPO_URL,
  UXIGL_SITE_URL,
} from './constants';
import type {
  DocsSeoEntry,
  ResolvedDocsSeo,
  TechArticleJsonLd,
} from './types';

/**
 * Per-topic bilingual SEO & GEO metadata for every documentation route
 * declared in `docsChapters.tsx` and `RouteService.ts`.
 */
export const DOCS_SEO_MAP: Partial<Record<DocsTopicId, DocsSeoEntry>> = {
  'getting-started': {
    titleTr: 'Kurulum & Başlangıç — uxiGL Dokümantasyon',
    titleEn: 'Setup & Quick Start — uxiGL Documentation',
    descriptionTr:
      'truncgil-uxigl kurulumu, ThemeProvider ve ToastProvider ayarları, ilk bileşen örneği ve SOLID katman mimarisi.',
    descriptionEn:
      'Install truncgil-uxigl via NPM, wrap with ThemeProvider and ToastProvider, and build your first React component.',
    keywords: ['uxigl', 'installation', 'quickstart', 'react', 'theme-provider'],
  },
  'form-controls': {
    titleTr: 'Form & Eylem Bileşenleri — uxiGL Dokümantasyon',
    titleEn: 'Form & Action Controls — uxiGL Documentation',
    descriptionTr:
      'Button, Input, CurrencyInput, DateTimePicker, MultiSelect, Switch, Checkbox ve Slider için Props API ve örnekler.',
    descriptionEn:
      'Props API and live examples for Button, Input, CurrencyInput, DateTimePicker, MultiSelect, Switch, and Slider.',
    keywords: ['uxigl', 'form-controls', 'button', 'input', 'switch', 'slider'],
  },
  'surfaces-navigation': {
    titleTr: 'Kart, Modal & Gezinme — uxiGL Dokümantasyon',
    titleEn: 'Cards, Modals & Navigation — uxiGL Documentation',
    descriptionTr:
      'Card, SegmentedControl, Tabs, Accordion, Stepper, Modal, Drawer ve CommandPalette bileşen rehberi.',
    descriptionEn:
      'Guide to Card, SegmentedControl, Tabs, Accordion, Stepper, Modal, Drawer, and CommandPalette components.',
    keywords: ['uxigl', 'modal', 'drawer', 'tabs', 'accordion', 'command-palette'],
  },
  'data-feedback-webgl': {
    titleTr: 'Veri, SheetGL & FileManGL — uxiGL Dokümantasyon',
    titleEn: 'Data, SheetGL & FileManGL — uxiGL Documentation',
    descriptionTr:
      'Badge, StatCard, DataTable, SheetGL WebGL DataGrid, FileManGL VFS, Calendar, Messenger ve Aurora WebGL rehberi.',
    descriptionEn:
      'Guide for Badge, StatCard, DataTable, SheetGL WebGL DataGrid, FileManGL VFS, Calendar, Messenger, and Aurora WebGL.',
    keywords: ['uxigl', 'sheetgl', 'filemangl', 'datatable', 'webgl', 'analytics'],
  },
  'layout-shell': {
    titleTr: 'Kenar Çubuğu & Yerleşim — uxiGL Dokümantasyon',
    titleEn: 'Sidebar & Page Layout — uxiGL Documentation',
    descriptionTr:
      '5 Sidebar modu (Standard, Mini-Rail, Dual-Column, Drawer, Stacked), TopHeader ve CSS yerleşim sınıfları.',
    descriptionEn:
      '5 Sidebar modes (Standard, Mini-Rail, Dual-Column, Drawer, Stacked), TopHeader, and responsive CSS utilities.',
    keywords: ['uxigl', 'sidebar', 'layout', 'topheader', 'responsive-grid'],
  },
  'page-templates': {
    titleTr: 'Sayfa & Uygulama Şablonları — uxiGL Dokümantasyon',
    titleEn: 'Page & App Templates — uxiGL Documentation',
    descriptionTr:
      'Login, 2FA, Pricing, Profile, Invoice, Kanban, Status ve Settings dahil 8 sayfa ve 6 tam uygulama şablonu.',
    descriptionEn:
      '8 enterprise page templates (Login, 2FA, Pricing, Profile, Invoice, Kanban, Status, Settings) and 6 full app shells.',
    keywords: ['uxigl', 'page-templates', 'kanban', 'pricing', 'invoice', 'login'],
  },
  'theming-tokens': {
    titleTr: 'Tasarım Türleri & Tema Tokenları — uxiGL Dokümantasyon',
    titleEn: 'Design Types & Theming Tokens — uxiGL Documentation',
    descriptionTr:
      'Liquid Glass, Dynamic Tonal, 6 renk paleti, 8 font ön ayarı, değişken ikonlar ve --uxu-* CSS değişkenleri.',
    descriptionEn:
      'Liquid Glass, Dynamic Tonal, 6 palettes, 8 font presets, variable icons, and live --uxu-* CSS tokens.',
    keywords: ['uxigl', 'theming', 'css-tokens', 'liquid-glass', 'design-tokens'],
  },
  'cli-shortcuts': {
    titleTr: 'Bildirimler, Kısayollar & CLI — uxiGL Dokümantasyon',
    titleEn: 'Notifications, Shortcuts & CLI — uxiGL Documentation',
    descriptionTr:
      '5 yönlü useToast motoru, useKeyboardShortcut (⌘K), seçici UI Registry CLI komutları ve çekirdek servisler.',
    descriptionEn:
      '5-corner useToast notifications, useKeyboardShortcut (⌘K), selective UI Registry CLI, and core services.',
    keywords: ['uxigl', 'toast', 'keyboard-shortcuts', 'route-service', 'cli'],
  },
  'osgl-workspace': {
    titleTr: 'OSGL Masaüstü Motoru — uxiGL Dokümantasyon',
    titleEn: 'OSGL Desktop Engine — uxiGL Documentation',
    descriptionTr:
      'OSGLApp ve OSWorkspaceShell ile pencere yöneticisi, Dock, widgetlar, WebGL duvar kağıtları ve Tema Stüdyosu.',
    descriptionEn:
      'Build desktop workspaces with OSGLApp: window manager, Dock, widgets, WebGL wallpapers, and Theme Studio.',
    keywords: ['uxigl', 'osgl', 'desktop-workspace', 'window-manager', 'dock', 'widgets'],
  },
};

function resolveDocsSeoEntry(topicId: string): DocsSeoEntry {
  if (topicId in DOCS_SEO_MAP) {
    const entry = DOCS_SEO_MAP[topicId as DocsTopicId];
    if (entry) return entry;
  }
  const atomic = ATOMIC_GUIDE_BY_ID[topicId];
  if (atomic) {
    return {
      titleTr: `${atomic.titleTr} — uxiGL Dokümantasyon`,
      titleEn: `${atomic.titleEn} — uxiGL Documentation`,
      descriptionTr: atomic.summaryTr,
      descriptionEn: atomic.summaryEn,
      keywords: ['uxigl', atomic.id, ...(atomic.keywords ?? [])],
    };
  }
  return DEFAULT_DOCS_SEO_ENTRY;
}

function normalizePathname(topicId: string, pathname?: string): string {
  if (pathname && pathname.trim().length > 0) {
    return pathname.startsWith('/') ? pathname : `/${pathname}`;
  }
  return RouteService.buildPath('docs-guide', topicId);
}

/**
 * Resolves localized title, description, canonical URL, and `hreflang`
 * alternate URLs for a given documentation topic and locale.
 */
export function resolveDocsSeo(
  topicId: string,
  locale: DocsLocale,
  pathname?: string
): ResolvedDocsSeo {
  const entry = resolveDocsSeoEntry(topicId);
  const isTR = locale === 'tr';
  const normalizedPath = normalizePathname(topicId, pathname);
  const baseUrl = `${UXIGL_SITE_URL}${normalizedPath}`;

  return {
    title: isTR ? entry.titleTr : entry.titleEn,
    description: isTR ? entry.descriptionTr : entry.descriptionEn,
    canonicalUrl: `${baseUrl}?lang=${locale}`,
    alternateTrUrl: `${baseUrl}?lang=tr`,
    alternateEnUrl: `${baseUrl}?lang=en`,
    locale,
    keywords: entry.keywords,
  };
}

/**
 * Builds a typed schema.org `TechArticle` JSON-LD payload referencing the
 * `uxiGL` `SoftwareSourceCode` entity for search engines and AI crawlers.
 */
export function buildDocsJsonLd(seo: ResolvedDocsSeo): TechArticleJsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: seo.title,
    description: seo.description,
    inLanguage: seo.locale,
    url: seo.canonicalUrl,
    keywords: seo.keywords.join(', '),
    publisher: UXIGL_PUBLISHER,
    about: {
      '@type': 'SoftwareSourceCode',
      name: UXIGL_BRAND_NAME,
      alternateName: 'truncgil-uxigl',
      description:
        'Modular Liquid Glass React design system with OSGL desktop engine, SheetGL, and FileManGL.',
      url: UXIGL_SITE_URL,
      codeRepository: UXIGL_REPO_URL,
      programmingLanguage: ['TypeScript', 'React', 'CSS'],
      runtimePlatform: 'Web / React 18+',
      license: 'https://opensource.org/licenses/MIT',
      author: UXIGL_PUBLISHER,
    },
  };
}
