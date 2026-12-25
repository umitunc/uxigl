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
 * Per-topic bilingual SEO metadata covering every real documentation route
 * declared in `docsChapters.tsx` and `RouteService.ts`.
 */
export const DOCS_SEO_MAP: Partial<Record<DocsTopicId, DocsSeoEntry>> = {
  'getting-started': {
    titleTr: 'Kurulum & Başlangıç — uxiGL Dokümantasyon',
    titleEn: 'Setup & Quick Start — uxiGL Documentation',
    descriptionTr:
      'truncgil-uxigl NPM kurulumu, ThemeProvider & ToastProvider yapılandırması, ilk bileşen örneği ve SOLID mimari katmanları.',
    descriptionEn:
      'Install truncgil-uxigl via NPM, configure ThemeProvider & ToastProvider, build your first component, and explore SOLID architecture layers.',
    keywords: ['uxigl', 'installation', 'quickstart', 'react', 'theme-provider'],
  },
  'form-controls': {
    titleTr: 'Form & Eylem Bileşenleri — uxiGL Dokümantasyon',
    titleEn: 'Form & Action Controls — uxiGL Documentation',
    descriptionTr:
      'Button, Input, CurrencyInput, DateTimePicker, MultiSelect, FileUploadDropzone, Switch, Checkbox ve Slider Props API ve canlı örnekler.',
    descriptionEn:
      'Props API and live sandboxes for Button, Input, CurrencyInput, DateTimePicker, MultiSelect, FileUploadDropzone, Switch, Checkbox, and Slider.',
    keywords: ['uxigl', 'form-controls', 'button', 'input', 'switch', 'slider'],
  },
  'surfaces-navigation': {
    titleTr: 'Kart, Modal & Gezinme Bileşenleri — uxiGL Dokümantasyon',
    titleEn: 'Cards, Modals & Navigation — uxiGL Documentation',
    descriptionTr:
      'Card, SegmentedControl, Tabs, Accordion, Stepper, Modal, Drawer, CommandPalette ve Liquid Glass yüzey bileşenleri rehberi.',
    descriptionEn:
      'Guide to Card, SegmentedControl, Tabs, Accordion, Stepper, Modal, Drawer, CommandPalette, and Liquid Glass surface components.',
    keywords: ['uxigl', 'modal', 'drawer', 'tabs', 'accordion', 'command-palette'],
  },
  'data-feedback-webgl': {
    titleTr: 'Veri, Geri Bildirim, SheetGL & FileManGL — uxiGL Dokümantasyon',
    titleEn: 'Data, Feedback, SheetGL & FileManGL — uxiGL Documentation',
    descriptionTr:
      'Badge, StatCard, DataTable, SheetGL WebGL DataGrid, FileManGL VFS Explorer, Calendar, Messenger ve WebGLAuroraCanvas rehberi.',
    descriptionEn:
      'Documentation for Badge, StatCard, DataTable, SheetGL WebGL DataGrid, FileManGL VFS Explorer, Calendar, Messenger, and WebGLAuroraCanvas.',
    keywords: ['uxigl', 'sheetgl', 'filemangl', 'datatable', 'webgl', 'analytics'],
  },
  'layout-shell': {
    titleTr: 'Kenar Çubuğu & Sayfa Yerleşimi — uxiGL Dokümantasyon',
    titleEn: 'Sidebar & Page Layout — uxiGL Documentation',
    descriptionTr:
      '5 farklı Sidebar modu (Stacked, Standard, Mini-Rail, Dual-Column, Drawer), TopHeader ve 8pt duyarlı ızgara sınıfları.',
    descriptionEn:
      '5 Sidebar navigation modes (Stacked, Standard, Mini-Rail, Dual-Column, Drawer), TopHeader bar, and 8pt responsive grid classes.',
    keywords: ['uxigl', 'sidebar', 'layout', 'topheader', 'responsive-grid'],
  },
  'page-templates': {
    titleTr: 'Hazır Sayfa & Uygulama Şablonları — uxiGL Dokümantasyon',
    titleEn: 'Page & Full App Templates — uxiGL Documentation',
    descriptionTr:
      'Login, 2FA Register, Pricing, Profile, e-Invoice, Kanban, Status ve Settings dahil 8 hazır kurumsal sayfa ve 6 tam uygulama şablonu.',
    descriptionEn:
      '8 ready-made enterprise page templates (Login, 2FA Register, Pricing, Profile, Invoice, Kanban, Status, Settings) and 6 full app templates.',
    keywords: ['uxigl', 'page-templates', 'kanban', 'pricing', 'invoice', 'login'],
  },
  'theming-tokens': {
    titleTr: 'Tasarım Türleri, Tema & CSS Tokenları — uxiGL Dokümantasyon',
    titleEn: 'Design Types, Theming & CSS Tokens — uxiGL Documentation',
    descriptionTr:
      'Liquid Glass, Dynamic Tonal, Hybrid Fusion tasarım türleri, 6 seed renk paleti, canlı radius motoru, font ölçeği ve --uxu-* CSS değişkenleri.',
    descriptionEn:
      'Liquid Glass, Dynamic Tonal, and Hybrid Fusion design types, 6 seed palettes, live radius engine, typography scaling, and --uxu-* CSS tokens.',
    keywords: ['uxigl', 'theming', 'css-tokens', 'liquid-glass', 'design-tokens'],
  },
  'cli-shortcuts': {
    titleTr: 'Bildirimler, Kısayollar & Servisler — uxiGL Dokümantasyon',
    titleEn: 'Notifications, Shortcuts & Services — uxiGL Documentation',
    descriptionTr:
      '5 yönlü useToast bildirim motoru, useKeyboardShortcut (⌘K), RouteService HTML5 yönlendirme, CLI komutları ve tam bileşen dizini.',
    descriptionEn:
      '5-corner useToast notifications, useKeyboardShortcut (⌘K), RouteService HTML5 routing, CLI commands, and full component directory.',
    keywords: ['uxigl', 'toast', 'keyboard-shortcuts', 'route-service', 'cli'],
  },
  'osgl-workspace': {
    titleTr: 'OSGL Masaüstü Çalışma Alanı Motoru — uxiGL Dokümantasyon',
    titleEn: 'OSGL Desktop Workspace Engine — uxiGL Documentation',
    descriptionTr:
      'OSGLApp ve OSWorkspaceShell ile WASM pencere yöneticisi, klasörler, Dock, masaüstü widgetları, WebGL duvar kağıtları ve OS Tema Stüdyosu.',
    descriptionEn:
      'Build desktop workspaces with OSGLApp & OSWorkspaceShell: WASM window manager, folders, Dock, desktop widgets, WebGL wallpapers, and Theme Studio.',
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
        'Modular Liquid Glass and Dynamic Tonal React Design System with OSGL, SheetGL, and FileManGL.',
      url: UXIGL_SITE_URL,
      codeRepository: UXIGL_REPO_URL,
      programmingLanguage: ['TypeScript', 'React', 'CSS'],
      runtimePlatform: 'Web / React 18+',
      license: 'https://opensource.org/licenses/MIT',
      author: UXIGL_PUBLISHER,
    },
  };
}
