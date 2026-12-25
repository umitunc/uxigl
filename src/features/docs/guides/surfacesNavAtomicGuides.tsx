import React from 'react';
import {
  AccordionAtomicDemo,
  CardAtomicDemo,
  CarouselAtomicDemo,
  SegmentedAtomicDemo,
  SidebarAtomicDemo,
  StepperAtomicDemo,
  TabsAtomicDemo,
  TopHeaderAtomicDemo,
} from '../demos/SurfacesNavAtomicDemos';
import type { DocComponentGuideItem } from '../types';

const CAT = { categoryLabelTr: 'Yüzey & Menü', categoryLabelEn: 'Surfaces & Nav' };

export const SURFACES_NAV_ATOMIC_GUIDES: DocComponentGuideItem[] = [
  {
    id: 'card',
    tag: '<Card />',
    navLabelTr: 'Card',
    navLabelEn: 'Card',
    titleTr: 'Card',
    titleEn: 'Card',
    ...CAT,
    playgroundId: 'card',
    importStatement: "import { Card } from 'truncgil-uxigl';",
    summaryTr: 'Glass, tonal, elevated ve outlined yüzey seçenekleriyle içerik gruplayan temel taşıyıcı kart.',
    summaryEn: 'Foundational container grouping content with glass, tonal, elevated, and outlined material surfaces.',
    code: `<Card
  variant="glass"
  interactive
  eyebrow="SURFACE"
  title="Cloud Cluster"
  subtitle="Liquid Glass container"
>
  Content goes here.
</Card>`,
    propsTable: [
      { name: 'variant', type: "'glass' | 'tonal' | 'elevated' | 'outlined'", defaultValue: "'glass'", description: 'Visual material surface style.' },
      { name: 'padding', type: "'none' | 'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Internal container spacing scale.' },
      { name: 'interactive', type: 'boolean', defaultValue: 'false', description: 'Enables hover lift and click affordance.' },
      { name: 'glowOnHover', type: 'boolean', defaultValue: 'false', description: 'Adds subtle ambient halo on hover.' },
    ],
    renderLiveDemo: () => <CardAtomicDemo />,
  },
  {
    id: 'carousel',
    tag: '<Carousel />',
    navLabelTr: 'Carousel',
    navLabelEn: 'Carousel',
    titleTr: 'Carousel',
    titleEn: 'Carousel',
    ...CAT,
    wideDemo: true,
    keywords: ['carousel', 'karusel', 'slayt', 'marquee', 'swipe'],
    importStatement: "import { Carousel } from 'truncgil-uxigl';",
    summaryTr: 'Adımlı snap slayt veya sonsuz marquee şeridi olarak çalışan dokunmatik uyumlu vitrin bileşeni.',
    summaryEn: 'Touch-friendly showcase supporting discrete snap slides or a continuous infinite marquee strip.',
    code: `<Carousel
  items={slides}
  mode="snap"
  variant="glass"
  slidesPerView={1}
  showArrows
  showDots
/>`,
    propsTable: [
      { name: 'mode', type: "'snap' | 'marquee'", defaultValue: "'snap'", description: 'Discrete slide stepping or infinite loop strip.' },
      { name: 'items', type: 'CarouselSlideItem[]', defaultValue: '[]', description: 'Structured slide data rendered as cards.' },
      { name: 'slidesPerView', type: '1 | 2 | 3', defaultValue: '1', description: 'Visible slides per viewport in snap mode.' },
      { name: 'marqueeSpeedPxPerSec', type: 'number', defaultValue: '—', description: 'Scroll velocity for continuous marquee mode.' },
    ],
    renderLiveDemo: () => <CarouselAtomicDemo />,
  },
  {
    id: 'tabs',
    tag: '<Tabs />',
    navLabelTr: 'Tabs',
    navLabelEn: 'Tabs',
    titleTr: 'Tabs',
    titleEn: 'Tabs',
    ...CAT,
    playgroundId: 'tabs-accordion',
    importStatement: "import { Tabs } from 'truncgil-uxigl';",
    summaryTr: 'Underline ve pill görünümlü, klavye ok tuşlarıyla gezilen erişilebilir sekme çubuğu.',
    summaryEn: 'Accessible tab bar with underline and pill styles plus arrow-key navigation.',
    code: `<Tabs
  variant="underline"
  activeId={activeId}
  onChange={setActiveId}
  items={[
    { id: 'overview', label: 'Overview', count: 4 },
    { id: 'tokens', label: 'Tokens', count: 24 },
  ]}
/>`,
    propsTable: [
      { name: 'items', type: 'TabItem[]', defaultValue: '[]', required: true, description: 'Tab descriptors with id, label, and optional count.' },
      { name: 'activeId', type: 'string', defaultValue: '—', required: true, description: 'Currently selected tab identifier.' },
      { name: 'onChange', type: '(id: string) => void', defaultValue: '—', required: true, description: 'Fires when a tab is activated.' },
      { name: 'variant', type: "'underline' | 'pill'", defaultValue: "'underline'", description: 'Active indicator presentation style.' },
    ],
    renderLiveDemo: () => <TabsAtomicDemo />,
  },
  {
    id: 'segmented',
    tag: '<SegmentedControl />',
    navLabelTr: 'Segmented',
    navLabelEn: 'Segmented',
    titleTr: 'Segmented',
    titleEn: 'Segmented',
    ...CAT,
    playgroundId: 'segmented-control',
    importStatement: "import { SegmentedControl } from 'truncgil-uxigl';",
    summaryTr: 'Kayan aktif kapsüllü, birbirini dışlayan tekli görünüm veya mod seçici kontrol.',
    summaryEn: 'Single-choice switcher with a tactile sliding pill for toggling mutually exclusive views.',
    code: `<SegmentedControl
  value={view}
  onChange={setView}
  fullWidth
  options={[
    { value: 'day', label: 'Day' },
    { value: 'week', label: 'Week', badge: 7 },
    { value: 'month', label: 'Month' },
  ]}
/>`,
    propsTable: [
      { name: 'options', type: 'SegmentedOption<T>[]', defaultValue: '[]', required: true, description: 'List of segment items with value and label.' },
      { name: 'value', type: 'T', defaultValue: '—', required: true, description: 'Currently active segment value.' },
      { name: 'onChange', type: '(val: T) => void', defaultValue: '—', required: true, description: 'Called when user picks another segment.' },
      { name: 'fullWidth', type: 'boolean', defaultValue: 'false', description: 'Stretches control across the full container width.' },
    ],
    renderLiveDemo: () => <SegmentedAtomicDemo />,
  },
  {
    id: 'accordion',
    tag: '<Accordion />',
    navLabelTr: 'Accordion',
    navLabelEn: 'Accordion',
    titleTr: 'Accordion',
    titleEn: 'Accordion',
    ...CAT,
    playgroundId: 'tabs-accordion',
    importStatement: "import { Accordion } from 'truncgil-uxigl';",
    summaryTr: 'Tekli veya çoklu açılım destekli, yumuşak geçişli katlanabilir bilgi panelleri.',
    summaryEn: 'Collapsible disclosure panels supporting single or multiple expansion with full ARIA linking.',
    code: `<Accordion
  variant="glass"
  defaultExpandedIds={['a1']}
  items={[
    { id: 'a1', title: 'Overview', content: 'Expandable details.' },
    { id: 'a2', title: 'Accessibility', content: 'Arrow key navigation.' },
  ]}
/>`,
    propsTable: [
      { name: 'items', type: 'AccordionItemData[]', defaultValue: '[]', required: true, description: 'Panel items with id, title, and content.' },
      { name: 'allowMultiple', type: 'boolean', defaultValue: 'false', description: 'Allows several panels to stay open together.' },
      { name: 'defaultExpandedIds', type: 'string[]', defaultValue: '[]', description: 'Initial open panel IDs on mount.' },
      { name: 'variant', type: "'glass' | 'tonal' | 'outlined'", defaultValue: "'glass'", description: 'Visual container surface style.' },
    ],
    renderLiveDemo: () => <AccordionAtomicDemo />,
  },
  {
    id: 'stepper',
    tag: '<Stepper />',
    navLabelTr: 'Stepper',
    navLabelEn: 'Stepper',
    titleTr: 'Stepper',
    titleEn: 'Stepper',
    ...CAT,
    importStatement: "import { Stepper } from 'truncgil-uxigl';",
    summaryTr: 'Çok adımlı kayıt, onay ve kurulum akışlarını görselleştiren süreç göstergesi.',
    summaryEn: 'Progress indicator guiding users through multi-step onboarding, approval, or checkout workflows.',
    code: `<Stepper
  activeStep={step}
  onStepClick={setStep}
  steps={[
    { id: 's1', title: 'Account', subtitle: 'Verify email' },
    { id: 's2', title: 'Workspace', subtitle: 'Pick theme' },
    { id: 's3', title: 'Launch', subtitle: 'Ready' },
  ]}
/>`,
    propsTable: [
      { name: 'steps', type: 'StepperItem[]', defaultValue: '[]', required: true, description: 'Ordered step definitions with title and subtitle.' },
      { name: 'activeStep', type: 'number', defaultValue: '0', description: 'Zero-based index of the current active step.' },
      { name: 'onStepClick', type: '(index: number) => void', defaultValue: '—', description: 'Enables clickable navigation between steps.' },
      { name: 'orientation', type: "'horizontal' | 'vertical'", defaultValue: "'horizontal'", description: 'Flow direction for step items.' },
    ],
    renderLiveDemo: () => <StepperAtomicDemo />,
  },
  {
    id: 'sidebar',
    tag: '<Sidebar />',
    navLabelTr: 'Sidebar',
    navLabelEn: 'Sidebar',
    titleTr: 'Sidebar',
    titleEn: 'Sidebar',
    ...CAT,
    playgroundId: 'sidebar',
    importStatement: "import { Sidebar } from 'truncgil-uxigl';",
    summaryTr: 'Beş farklı yerleşim moduna sahip, alt menü destekli hiyerarşik yan navigasyon ağacı.',
    summaryEn: 'Hierarchical side navigation supporting five layout variants and expandable sub-menus.',
    code: `<Sidebar
  variant="standard"
  groups={navGroups}
  activeItemId={activeId}
  collapsed={false}
  mobileOpen={false}
  onSelect={(id) => setActiveId(id)}
  onToggleCollapse={() => {}}
  onCloseMobile={() => {}}
  onOpenCommandPalette={() => {}}
  onOpenThemeStudio={() => {}}
/>`,
    propsTable: [
      { name: 'variant', type: "'standard' | 'mini-rail' | 'stacked-vertical' | 'dual-column' | 'drawer'", defaultValue: "'standard'", description: 'Sidebar display and collapse layout mode.' },
      { name: 'groups', type: 'SidebarNavGroup[]', defaultValue: '[]', required: true, description: 'Data-driven navigation groups and nested items.' },
      { name: 'activeItemId', type: 'string', defaultValue: '—', required: true, description: 'Highlights the currently active item.' },
      { name: 'collapsed', type: 'boolean', defaultValue: 'false', description: 'Switches sidebar into compact icon-rail width.' },
    ],
    renderLiveDemo: () => <SidebarAtomicDemo />,
  },
  {
    id: 'topheader',
    tag: '<TopHeader />',
    navLabelTr: 'TopHeader',
    navLabelEn: 'TopHeader',
    titleTr: 'TopHeader',
    titleEn: 'TopHeader',
    ...CAT,
    wideDemo: true,
    importStatement: "import { TopHeader } from 'truncgil-uxigl';",
    summaryTr: 'Ekmek kırıntısı yolu, hızlı komut arama ve bildirim kontrollerini barındıran üst çubuk.',
    summaryEn: 'Top application bar combining breadcrumbs, command search trigger, theme toggle, and notifications.',
    code: `<TopHeader
  breadcrumbs={[
    { id: 'home', label: 'Workspace' },
    { id: 'analytics', label: 'Analytics' },
  ]}
  onOpenMobileMenu={() => setMobileOpen(true)}
  onOpenCommandPalette={() => setCmdOpen(true)}
  onOpenThemeStudio={() => setThemeOpen(true)}
/>`,
    propsTable: [
      { name: 'breadcrumbs', type: 'BreadcrumbItem[]', defaultValue: '[]', required: true, description: 'Ordered navigation trail shown on the left.' },
      { name: 'onOpenCommandPalette', type: '() => void', defaultValue: '—', required: true, description: 'Opens the ⌘K Spotlight search dialog.' },
      { name: 'onOpenThemeStudio', type: '() => void', defaultValue: '—', required: true, description: 'Opens live appearance and token controls.' },
      { name: 'onOpenMobileMenu', type: '() => void', defaultValue: '—', required: true, description: 'Toggles mobile sidebar drawer visibility.' },
    ],
    renderLiveDemo: () => <TopHeaderAtomicDemo />,
  },
];
