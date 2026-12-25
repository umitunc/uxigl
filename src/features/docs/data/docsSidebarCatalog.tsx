import React from 'react';
import {
  AlertCircle,
  AlignLeft,
  AppWindow,
  Bell,
  Calendar,
  CalendarClock,
  CheckSquare,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock,
  Coins,
  Columns3,
  Command,
  Droplets,
  FileCode2,
  FolderTree,
  GalleryHorizontalEnd,
  Kanban,
  KeyRound,
  LayoutGrid,
  ListOrdered,
  Loader,
  Maximize2,
  MessageCircle,
  MessageSquarePlus,
  MessagesSquare,
  Monitor,
  MousePointerClick,
  Palette,
  PanelLeft,
  PanelRightOpen,
  PanelTop,
  Rocket,
  Rows3,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Square,
  Table,
  Table2,
  Tag,
  Tags,
  Terminal,
  TextCursorInput,
  ToggleLeft,
  TrendingUp,
  UploadCloud,
  UserCircle,
  Waves,
} from 'lucide-react';
import type { DocsSidebarCategory, DocsSidebarItem, DocsTopicId } from '../types';

const ICO = 15;

export interface DocsOverviewPageMeta {
  eyebrowTr: string;
  eyebrowEn: string;
  titleTr: string;
  titleEn: string;
  leadTr: string;
  leadEn: string;
}

export const DOCS_SIDEBAR_CATEGORIES: DocsSidebarCategory[] = [
  {
    id: 'overview',
    labelTr: 'Başlangıç',
    labelEn: 'Overview',
    items: [
      { id: 'getting-started', labelTr: 'Kurulum', labelEn: 'Quickstart', icon: <Rocket size={ICO} aria-hidden="true" />, keywords: ['install', 'setup', 'kurulum', 'start'] },
      { id: 'theming-tokens', labelTr: 'Temalar', labelEn: 'Themes', icon: <Palette size={ICO} aria-hidden="true" />, keywords: ['theme', 'tema', 'color', 'renk', 'dark', 'light', 'tokens'] },
      { id: 'layout-shell', labelTr: 'Yerleşim', labelEn: 'Layout', icon: <LayoutGrid size={ICO} aria-hidden="true" />, keywords: ['layout', 'grid', 'shell', 'yerlesim'] },
      { id: 'page-templates', labelTr: 'Şablonlar', labelEn: 'Templates', icon: <FileCode2 size={ICO} aria-hidden="true" />, keywords: ['templates', 'sablon', 'pages', 'login', 'pricing'] },
      { id: 'cli-shortcuts', labelTr: 'CLI', labelEn: 'CLI', icon: <Terminal size={ICO} aria-hidden="true" />, keywords: ['cli', 'npx', 'shortcuts', 'kisayol', 'hooks'] },
    ],
  },
  {
    id: 'inputs',
    labelTr: 'Formlar',
    labelEn: 'Inputs',
    items: [
      { id: 'button', labelTr: 'Button', labelEn: 'Button', icon: <MousePointerClick size={ICO} aria-hidden="true" />, keywords: ['buton', 'btn', 'action', 'toggle'] },
      { id: 'input', labelTr: 'Input', labelEn: 'Input', icon: <TextCursorInput size={ICO} aria-hidden="true" />, keywords: ['text', 'giris', 'mask', 'iban', 'phone'] },
      { id: 'password', labelTr: 'Password', labelEn: 'Password', icon: <KeyRound size={ICO} aria-hidden="true" />, keywords: ['sifre', 'şifre', 'parola', 'auth', 'strength'] },
      { id: 'textarea', labelTr: 'Textarea', labelEn: 'Textarea', icon: <AlignLeft size={ICO} aria-hidden="true" />, keywords: ['multiline', 'metin', 'note'] },
      { id: 'select', labelTr: 'Select', labelEn: 'Select', icon: <ChevronsUpDown size={ICO} aria-hidden="true" />, keywords: ['dropdown', 'combobox', 'liste'] },
      { id: 'checkbox', labelTr: 'Checkbox', labelEn: 'Checkbox', icon: <CheckSquare size={ICO} aria-hidden="true" />, keywords: ['onay', 'check', 'tick'] },
      { id: 'switch', labelTr: 'Switch', labelEn: 'Switch', icon: <ToggleLeft size={ICO} aria-hidden="true" />, keywords: ['toggle', 'anahtar', 'ac', 'kapa'] },
      { id: 'slider', labelTr: 'Slider', labelEn: 'Slider', icon: <SlidersHorizontal size={ICO} aria-hidden="true" />, keywords: ['range', 'kaydirici', 'kaydırıcı', 'seviye'] },
      { id: 'currency', labelTr: 'Currency', labelEn: 'Currency', icon: <Coins size={ICO} aria-hidden="true" />, keywords: ['para', 'doviz', 'kdv', 'money', 'fatura'] },
      { id: 'datepicker', labelTr: 'DatePicker', labelEn: 'DatePicker', icon: <CalendarClock size={ICO} aria-hidden="true" />, keywords: ['date', 'time', 'tarih', 'saat', 'vade'] },
      { id: 'tags', labelTr: 'Tags', labelEn: 'Tags', icon: <Tags size={ICO} aria-hidden="true" />, keywords: ['etiket', 'chip', 'multiselect'] },
      { id: 'dropzone', labelTr: 'Dropzone', labelEn: 'Dropzone', icon: <UploadCloud size={ICO} aria-hidden="true" />, keywords: ['upload', 'file', 'dosya', 'yukle'] },
    ],
  },
  {
    id: 'surfaces-nav',
    labelTr: 'Yüzey & Menü',
    labelEn: 'Surfaces & Nav',
    items: [
      { id: 'card', labelTr: 'Card', labelEn: 'Card', icon: <Square size={ICO} aria-hidden="true" />, keywords: ['kart', 'surface', 'glass', 'tonal'] },
      { id: 'carousel', labelTr: 'Carousel', labelEn: 'Carousel', icon: <GalleryHorizontalEnd size={ICO} aria-hidden="true" />, keywords: ['carousel', 'karusel', 'slider', 'marquee', 'slayt'] },
      { id: 'tabs', labelTr: 'Tabs', labelEn: 'Tabs', icon: <PanelTop size={ICO} aria-hidden="true" />, keywords: ['sekme', 'tab'] },
      { id: 'segmented', labelTr: 'Segmented', labelEn: 'Segmented', icon: <Columns3 size={ICO} aria-hidden="true" />, keywords: ['segment', 'kapsul', 'switcher'] },
      { id: 'accordion', labelTr: 'Accordion', labelEn: 'Accordion', icon: <ChevronsDownUp size={ICO} aria-hidden="true" />, keywords: ['akordeon', 'collapse', 'faq'] },
      { id: 'stepper', labelTr: 'Stepper', labelEn: 'Stepper', icon: <ListOrdered size={ICO} aria-hidden="true" />, keywords: ['wizard', 'adim', 'sihirbaz', 'timeline'] },
      { id: 'sidebar', labelTr: 'Sidebar', labelEn: 'Sidebar', icon: <PanelLeft size={ICO} aria-hidden="true" />, keywords: ['menu', 'nav', 'kenar'] },
      { id: 'topheader', labelTr: 'TopHeader', labelEn: 'TopHeader', icon: <AppWindow size={ICO} aria-hidden="true" />, keywords: ['header', 'navbar', 'ust'] },
    ],
  },
  {
    id: 'overlays-feedback',
    labelTr: 'Katman & Durum',
    labelEn: 'Overlays & Feedback',
    items: [
      { id: 'modal', labelTr: 'Modal', labelEn: 'Modal', icon: <Maximize2 size={ICO} aria-hidden="true" />, keywords: ['dialog', 'pencere', 'popup'] },
      { id: 'drawer', labelTr: 'Drawer', labelEn: 'Drawer', icon: <PanelRightOpen size={ICO} aria-hidden="true" />, keywords: ['cekmece', 'sheet', 'panel'] },
      { id: 'popover', labelTr: 'Popover', labelEn: 'Popover', icon: <MessageSquarePlus size={ICO} aria-hidden="true" />, keywords: ['menu', 'panel', 'popup'] },
      { id: 'tooltip', labelTr: 'Tooltip', labelEn: 'Tooltip', icon: <MessageCircle size={ICO} aria-hidden="true" />, keywords: ['ipucu', 'hint', 'hover'] },
      { id: 'command', labelTr: 'Command', labelEn: 'Command', icon: <Command size={ICO} aria-hidden="true" />, keywords: ['spotlight', 'palette', 'search', 'ara'] },
      { id: 'alert', labelTr: 'Alert', labelEn: 'Alert', icon: <AlertCircle size={ICO} aria-hidden="true" />, keywords: ['uyari', 'banner', 'info'] },
      { id: 'toast', labelTr: 'Toast', labelEn: 'Toast', icon: <Bell size={ICO} aria-hidden="true" />, keywords: ['bildirim', 'notification', 'snackbar'] },
      { id: 'badge', labelTr: 'Badge', labelEn: 'Badge', icon: <Tag size={ICO} aria-hidden="true" />, keywords: ['rozet', 'status', 'label'] },
      { id: 'chip', labelTr: 'Chip', labelEn: 'Chip', icon: <Sparkles size={ICO} aria-hidden="true" />, keywords: ['cip', 'filter', 'pill'] },
      { id: 'avatar', labelTr: 'Avatar', labelEn: 'Avatar', icon: <UserCircle size={ICO} aria-hidden="true" />, keywords: ['profil', 'user', 'kullanici'] },
      { id: 'progress', labelTr: 'Progress', labelEn: 'Progress', icon: <Loader size={ICO} aria-hidden="true" />, keywords: ['ilerleme', 'loading', 'bar'] },
      { id: 'skeleton', labelTr: 'Skeleton', labelEn: 'Skeleton', icon: <Rows3 size={ICO} aria-hidden="true" />, keywords: ['iskelet', 'shimmer', 'placeholder'] },
    ],
  },
  {
    id: 'data-modules',
    labelTr: 'Veri & Modül',
    labelEn: 'Data & Modules',
    items: [
      { id: 'statcard', labelTr: 'StatCard', labelEn: 'StatCard', icon: <TrendingUp size={ICO} aria-hidden="true" />, keywords: ['kpi', 'metric', 'sparkline'] },
      { id: 'datatable', labelTr: 'DataTable', labelEn: 'DataTable', icon: <Table size={ICO} aria-hidden="true" />, keywords: ['tablo', 'table', 'pagination'] },
      { id: 'kanban', labelTr: 'Kanban', labelEn: 'Kanban', icon: <Kanban size={ICO} aria-hidden="true" />, keywords: ['board', 'pano', 'gorev'] },
      { id: 'calendar', labelTr: 'Calendar', labelEn: 'Calendar', icon: <Calendar size={ICO} aria-hidden="true" />, keywords: ['takvim', 'schedule', 'event'] },
      { id: 'clock', labelTr: 'Clock', labelEn: 'Clock', icon: <Clock size={ICO} aria-hidden="true" />, keywords: ['saat', 'analog', 'digital'] },
      { id: 'messenger', labelTr: 'Messenger', labelEn: 'Messenger', icon: <MessagesSquare size={ICO} aria-hidden="true" />, keywords: ['chat', 'sohbet', 'mesaj'] },
      { id: 'icons', labelTr: 'Icons', labelEn: 'Icons', icon: <Shapes size={ICO} aria-hidden="true" />, keywords: ['ikon', 'logo', 'svg', 'google'] },
    ],
  },
  {
    id: 'engines',
    labelTr: 'Motorlar',
    labelEn: 'Engines',
    items: [
      { id: 'liquid-glass', labelTr: 'Liquid Glass', labelEn: 'Liquid Glass', icon: <Droplets size={ICO} aria-hidden="true" />, keywords: ['cam', 'refraction', 'webgl2', 'glass'] },
      { id: 'sheetgl', labelTr: 'SheetGL', labelEn: 'SheetGL', icon: <Table2 size={ICO} aria-hidden="true" />, keywords: ['tablo', 'grid', 'excel', 'webgl'] },
      { id: 'filemangl', labelTr: 'FileManGL', labelEn: 'FileManGL', icon: <FolderTree size={ICO} aria-hidden="true" />, keywords: ['dosya', 'vfs', 'explorer'] },
      { id: 'aurora', labelTr: 'Aurora', labelEn: 'Aurora', icon: <Waves size={ICO} aria-hidden="true" />, keywords: ['webgl', 'shader', 'background', 'arkaplan'] },
      { id: 'osgl-workspace', labelTr: 'OSGL', labelEn: 'OSGL', icon: <Monitor size={ICO} aria-hidden="true" />, keywords: ['desktop', 'masaustu', 'window', 'dock'] },
    ],
  },
];

export const FLAT_DOCS_NAV_ITEMS: DocsSidebarItem[] =
  DOCS_SIDEBAR_CATEGORIES.flatMap((cat) => cat.items);

export const LEGACY_TOPIC_ALIAS: Partial<Record<DocsTopicId, DocsTopicId>> = {
  'form-controls': 'button',
  'surfaces-navigation': 'card',
  'data-feedback-webgl': 'statcard',
};

export const DOCS_OVERVIEW_META: Record<string, DocsOverviewPageMeta> = {
  'getting-started': {
    eyebrowTr: 'Başlangıç',
    eyebrowEn: 'Overview',
    titleTr: 'Kurulum',
    titleEn: 'Quickstart',
    leadTr: 'Paketi kurun, tema sağlayıcısını sarın ve ilk bileşenle hemen başlayın.',
    leadEn: 'Install the package, wrap your theme provider, and ship your first screen.',
  },
  'theming-tokens': {
    eyebrowTr: 'Başlangıç',
    eyebrowEn: 'Overview',
    titleTr: 'Temalar',
    titleEn: 'Themes',
    leadTr: 'Yüzey malzemelerini, renk paletlerini, köşe yarıçapını ve yazı tiplerini tek yerden yönetin.',
    leadEn: 'Control surface materials, color palettes, corner radii, and typography from one provider.',
  },
  'layout-shell': {
    eyebrowTr: 'Başlangıç',
    eyebrowEn: 'Overview',
    titleTr: 'Yerleşim',
    titleEn: 'Layout',
    leadTr: '5 kenar çubuğu modu ve responsive CSS yardımcı sınıflarıyla uygulama iskeletini kurun.',
    leadEn: 'Build responsive application shells with 5 sidebar modes and utility classes.',
  },
  'page-templates': {
    eyebrowTr: 'Başlangıç',
    eyebrowEn: 'Overview',
    titleTr: 'Şablonlar',
    titleEn: 'Templates',
    leadTr: '8 hazır sayfa ve 6 tam kapsamlı uygulama şablonunu canlı inceleyin.',
    leadEn: 'Preview 8 ready-made pages and 6 complete application templates live.',
  },
  'cli-shortcuts': {
    eyebrowTr: 'Başlangıç',
    eyebrowEn: 'Overview',
    titleTr: 'CLI',
    titleEn: 'CLI',
    leadTr: 'Seçici ekran/blok CLI komutları, 5 yönlü bildirimler ve klavye kısayolları.',
    leadEn: 'Selective screen/block CLI commands, 5-corner toasts, and keyboard shortcuts.',
  },
  'osgl-workspace': {
    eyebrowTr: 'Motorlar',
    eyebrowEn: 'Engines',
    titleTr: 'OSGL',
    titleEn: 'OSGL',
    leadTr: 'OSWorkspaceShell ile pencere yönetimi, Dock, klasörler ve widget destekli masaüstü kabuğu kurun.',
    leadEn: 'Add desktop windows, Dock, folders, and widgets to any app via OSWorkspaceShell.',
  },
};
