import React from 'react';
import {
  AnalogDigitalClock,
  Calendar,
  Kanban,
  Messenger,
} from '../../../components/composites';
import {
  DataTableAtomicDemo,
  IconsAtomicDemo,
  StatCardAtomicDemo,
} from '../demos/DataModulesAtomicDemos';
import type { DocComponentGuideItem } from '../types';

export const DATA_MODULES_ATOMIC_GUIDES: DocComponentGuideItem[] = [
  {
    id: 'statcard',
    tag: '<StatCard />',
    navLabelTr: 'StatCard',
    navLabelEn: 'StatCard',
    titleTr: 'StatCard',
    titleEn: 'StatCard',
    categoryLabelTr: 'Veri & Modül',
    categoryLabelEn: 'Data & Modules',
    playgroundId: 'datatable-statcard',
    importStatement: "import { StatCard } from 'truncgil-uxigl';",
    summaryTr: 'Trend sparkline grafiği ve semantik ton destekli sade KPI metrik kartı.',
    summaryEn: 'Crisp KPI metric card with an inline sparkline trend and semantic tones.',
    code: `<StatCard
  label="Aylık Gelir"
  value="₺4.820.450"
  delta="+18.4%"
  tone="primary"
  sparklineData={[32, 46, 63, 71, 84, 96]}
/>`,
    propsTable: [
      { name: 'label / value', type: 'string', defaultValue: '—', required: true, description: 'Metrik başlığı ve ana değer.' },
      { name: 'tone', type: 'SemanticTone', defaultValue: "'primary'", description: 'Kart ve sparkline renk tonu.' },
      { name: 'delta / trend', type: "string / 'up' | 'down' | 'neutral'", defaultValue: "'up'", description: 'Değişim rozeti ve yön oku.' },
      { name: 'sparklineData', type: 'number[]', defaultValue: 'sample', description: 'SVG mini trend serisi.' },
    ],
    renderLiveDemo: () => <StatCardAtomicDemo />,
  },
  {
    id: 'datatable',
    tag: '<DataTable />',
    navLabelTr: 'DataTable',
    navLabelEn: 'DataTable',
    titleTr: 'DataTable',
    titleEn: 'DataTable',
    categoryLabelTr: 'Veri & Modül',
    categoryLabelEn: 'Data & Modules',
    playgroundId: 'datatable-statcard',
    wideDemo: true,
    importStatement: "import { DataTable, Pagination } from 'truncgil-uxigl';",
    summaryTr: 'Sıralama, arama ve satır seçimi sunan sıfır-WebGL hafif HTML veri tablosu.',
    summaryEn: 'Lightweight zero-WebGL HTML table with sorting, search, and row selection.',
    code: `<DataTable
  rowKey="id"
  variant="striped"
  selectable
  data={rows}
  columns={columns}
/>
<Pagination page={page} totalPages={5} onPageChange={setPage} />`,
    propsTable: [
      { name: 'columns / data', type: 'DataTableColumn[] / TRow[]', defaultValue: '—', required: true, description: 'Sütun şeması ve satır dizisi.' },
      { name: 'variant', type: "'default' | 'striped' | 'bordered' | 'minimal'", defaultValue: "'default'", description: 'Tablo kenarlık ve zemin stili.' },
      { name: 'searchable', type: 'boolean', defaultValue: 'true', description: 'Araç çubuğu canlı arama kutusu.' },
      { name: 'selectable', type: 'boolean', defaultValue: 'false', description: 'Satır onay kutusu seçimi.' },
    ],
    renderLiveDemo: () => <DataTableAtomicDemo />,
  },
  {
    id: 'kanban',
    tag: '<Kanban />',
    navLabelTr: 'Kanban',
    navLabelEn: 'Kanban',
    titleTr: 'Kanban',
    titleEn: 'Kanban',
    categoryLabelTr: 'Veri & Modül',
    categoryLabelEn: 'Data & Modules',
    wideDemo: true,
    importStatement: "import { Kanban } from 'truncgil-uxigl';",
    summaryTr: 'Sürükle-bırak kart taşıma, filtreleme ve liste görünümü sunan görev panosu.',
    summaryEn: 'Modular task board supporting drag-and-drop columns, filters, and list view.',
    code: `<Kanban
  locale="tr"
  defaultView="board"
  showStats
  enableDragDrop
/>`,
    propsTable: [
      { name: 'tasks / onTasksChange', type: 'KanbanTask[] / fn', defaultValue: 'seed', description: 'Kontrollü görev listesi ve güncelleyici.' },
      { name: 'defaultView', type: "'board' | 'list'", defaultValue: "'board'", description: 'Başlangıç görünüm modu.' },
      { name: 'showStats', type: 'boolean', defaultValue: 'true', description: 'Üst özet KPI şeridi.' },
      { name: 'enableDragDrop', type: 'boolean', defaultValue: 'true', description: 'Sütunlar arası sürükle-bırak.' },
    ],
    renderLiveDemo: () => (
      <div className="uxu-doc-demo-wide">
        <Kanban locale="tr" showStats />
      </div>
    ),
  },
  {
    id: 'calendar',
    tag: '<Calendar />',
    navLabelTr: 'Calendar',
    navLabelEn: 'Calendar',
    titleTr: 'Calendar',
    titleEn: 'Calendar',
    categoryLabelTr: 'Veri & Modül',
    categoryLabelEn: 'Data & Modules',
    playgroundId: 'calendar-clock',
    wideDemo: true,
    importStatement: "import { Calendar } from 'truncgil-uxigl';",
    summaryTr: 'Ay, hafta, gün ve ajanda görünümlü sürükle-bırak planlama takvimi.',
    summaryEn: 'Drag-and-drop scheduler with month, week, day, and agenda views.',
    code: `<Calendar
  defaultView="week"
  locale="tr"
  showClock
/>`,
    propsTable: [
      { name: 'defaultView', type: "'month' | 'week' | 'day' | 'agenda'", defaultValue: "'week'", description: 'Başlangıç takvim görünümü.' },
      { name: 'events / onEventsChange', type: 'CalendarTaskEvent[] / fn', defaultValue: 'seed', description: 'Kontrollü etkinlik dizisi.' },
      { name: 'showClock', type: 'boolean', defaultValue: 'true', description: 'Sol panelde canlı saat gösterimi.' },
      { name: 'locale', type: "'tr' | 'en'", defaultValue: "'tr'", description: 'Tarih ve arayüz dili.' },
    ],
    renderLiveDemo: () => (
      <div className="uxu-doc-demo-wide">
        <Calendar defaultView="week" locale="tr" showClock />
      </div>
    ),
  },
  {
    id: 'clock',
    tag: '<AnalogDigitalClock />',
    navLabelTr: 'Clock',
    navLabelEn: 'Clock',
    titleTr: 'Clock',
    titleEn: 'Clock',
    categoryLabelTr: 'Veri & Modül',
    categoryLabelEn: 'Data & Modules',
    playgroundId: 'calendar-clock',
    importStatement: "import { AnalogDigitalClock } from 'truncgil-uxigl';",
    summaryTr: 'SVG analog kadran ve tabular dijital göstergeli canlı hibrit saat.',
    summaryEn: 'Hybrid live clock combining an SVG dial with a tabular digital readout.',
    code: `<AnalogDigitalClock
  size={148}
  showSeconds
  showDate
  showFormatToggle
/>`,
    propsTable: [
      { name: 'size', type: 'number', defaultValue: '136', description: 'Analog kadran çapı (px).' },
      { name: 'showSeconds', type: 'boolean', defaultValue: 'true', description: 'Saniye ibresi ve rakamı.' },
      { name: 'hour12', type: 'boolean', defaultValue: 'false', description: '12 saat (AM/PM) biçimi.' },
      { name: 'compact', type: 'boolean', defaultValue: 'false', description: 'Yatay kompakt yerleşim.' },
    ],
    renderLiveDemo: () => (
      <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
        <AnalogDigitalClock size={148} locale="tr" showSeconds showDate showFormatToggle />
      </div>
    ),
  },
  {
    id: 'messenger',
    tag: '<Messenger />',
    navLabelTr: 'Messenger',
    navLabelEn: 'Messenger',
    titleTr: 'Messenger',
    titleEn: 'Messenger',
    categoryLabelTr: 'Veri & Modül',
    categoryLabelEn: 'Data & Modules',
    wideDemo: true,
    importStatement: "import { Messenger } from 'truncgil-uxigl';",
    summaryTr: 'Arama, yanıt alıntısı ve emoji tepkileri içeren modüler sohbet arayüzü.',
    summaryEn: 'Modular chat workspace featuring search, reply quotes, and emoji reactions.',
    code: `<Messenger
  locale="tr"
  height={460}
  enableAutoReply
/>`,
    propsTable: [
      { name: 'height', type: 'number | string', defaultValue: '560', description: 'Sohbet kapsayıcı yüksekliği.' },
      { name: 'compact', type: 'boolean', defaultValue: 'auto', description: 'Tek panel mobil görünüm zorlaması.' },
      { name: 'enableAutoReply', type: 'boolean', defaultValue: 'true', description: 'Demo otomatik yanıt simülasyonu.' },
      { name: 'onSendMessage', type: '(id, msg) => void', defaultValue: 'undefined', description: 'Yeni mesaj gönderim callback.' },
    ],
    renderLiveDemo: () => (
      <div className="uxu-doc-demo-wide">
        <Messenger locale="tr" height={420} enableAutoReply={false} />
      </div>
    ),
  },
  {
    id: 'icons',
    tag: '<UXILogo /> & <GoogleIcon />',
    navLabelTr: 'Icons',
    navLabelEn: 'Icons',
    titleTr: 'Icons',
    titleEn: 'Icons',
    categoryLabelTr: 'Veri & Modül',
    categoryLabelEn: 'Data & Modules',
    importStatement: "import { UXILogo, GithubIcon, GoogleIcon } from 'truncgil-uxigl';",
    summaryTr: 'Tema uyumlu marka logoları ve değişken eksenli Material Symbols ikonları.',
    summaryEn: 'Theme-aware brand marks paired with variable Google Material Symbols icons.',
    code: `<UXILogo size={40} glow />
<GithubIcon size={24} />
<GoogleIcon name="auto_awesome" iconStyle="rounded" size={24} tone="primary" />`,
    propsTable: [
      { name: 'name (GoogleIcon)', type: 'string', defaultValue: '—', required: true, description: 'Material Symbol ligature adı.' },
      { name: 'iconStyle', type: "'rounded' | 'outlined' | 'sharp'", defaultValue: 'theme', description: 'İkon font ailesi stili.' },
      { name: 'size', type: "ComponentSize | number", defaultValue: "'md'", description: 'İkon veya logo boyutu.' },
      { name: 'variant (UXILogo)', type: "'image' | 'svg'", defaultValue: "'image'", description: 'Squircle PNG veya inline SVG.' },
    ],
    renderLiveDemo: () => <IconsAtomicDemo />,
  },
];
