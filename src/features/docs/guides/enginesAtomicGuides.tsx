import React from 'react';
import {
  AuroraAtomicDemo,
  FileManGLAtomicDemo,
  LiquidGlassAtomicDemo,
  SheetGLAtomicDemo,
} from '../demos/EnginesAtomicDemos';
import type { DocComponentGuideItem } from '../types';

export const ENGINES_ATOMIC_GUIDES: DocComponentGuideItem[] = [
  {
    id: 'liquid-glass',
    tag: '<GlassCard /> & <GlassButton />',
    navLabelTr: 'Liquid Glass',
    navLabelEn: 'Liquid Glass',
    titleTr: 'Liquid Glass',
    titleEn: 'Liquid Glass',
    categoryLabelTr: 'Motorlar',
    categoryLabelEn: 'Engines',
    keywords: ['liquid', 'glass', 'cam', 'refraction', 'webgl2'],
    importStatement:
      "import { GlassCard, GlassButton, GlassTabs } from 'truncgil-uxigl';",
    summaryTr: 'Kırılma, specular kenar ışığı ve CSS fallback sunan cam yüzey bileşenleri.',
    summaryEn: 'Refractive glass surfaces with specular rim lighting and safe CSS fallbacks.',
    code: `<GlassTabs aria-label="Görünüm" value={tab} onValueChange={setTab} options={opts} />
<GlassCard className="p-5">
  <GlassButton size="sm" onClick={handleAction}>Devam Et</GlassButton>
</GlassCard>`,
    propsTable: [
      { name: 'surface', type: "'frosted' | 'liquid' | 'hybrid' | 'clear'", defaultValue: "'frosted'", description: 'Cam materyal karakteri.' },
      { name: 'tintAmount', type: "'clear' | 'default' | 'tinted' | number", defaultValue: "'default'", description: 'Yüzey matlık yoğunluğu.' },
      { name: 'adaptive', type: 'boolean', defaultValue: 'true', description: 'Arka plana göre kontrast uyumu.' },
      { name: 'size (GlassButton)', type: "'sm' | 'md' | 'lg' | 'xl'", defaultValue: "'md'", description: 'Cam buton boyutu.' },
    ],
    renderLiveDemo: () => <LiquidGlassAtomicDemo />,
  },
  {
    id: 'sheetgl',
    tag: '<SheetGLGridAdapter />',
    navLabelTr: 'SheetGL',
    navLabelEn: 'SheetGL',
    titleTr: 'SheetGL',
    titleEn: 'SheetGL',
    categoryLabelTr: 'Motorlar',
    categoryLabelEn: 'Engines',
    playgroundId: 'datatable-statcard',
    wideDemo: true,
    importStatement: "import { SheetGLGridAdapter } from 'truncgil-uxigl';",
    summaryTr: 'Aktif uxiGL temasını devralan yüksek hızlı kurumsal veri ızgarası adaptörü.',
    summaryEn: 'High-speed enterprise DataGrid adapter automatically inheriting active uxiGL theme tokens.',
    code: `<SheetGLGridAdapter
  datasetPreset="finance-erp"
  initialRowCount={150}
  height={420}
  showFormulaBar
/>`,
    propsTable: [
      { name: 'datasetPreset', type: "'finance-erp' | 'cloud-telemetry' | 'hr-payroll' | 'inventory-supply'", defaultValue: "'finance-erp'", description: 'Hazır kurumsal tablo şeması.' },
      { name: 'height', type: 'number | string', defaultValue: '520', description: 'Izgara kapsayıcı yüksekliği.' },
      { name: 'showFormulaBar', type: 'boolean', defaultValue: 'true', description: 'Üst formül çubuğu görünürlüğü.' },
      { name: 'batchEditMode', type: 'boolean', defaultValue: 'true', description: 'Toplu hücre düzenleme modu.' },
    ],
    renderLiveDemo: () => <SheetGLAtomicDemo />,
  },
  {
    id: 'filemangl',
    tag: '<FileManGLExplorerAdapter />',
    navLabelTr: 'FileManGL',
    navLabelEn: 'FileManGL',
    titleTr: 'FileManGL',
    titleEn: 'FileManGL',
    categoryLabelTr: 'Motorlar',
    categoryLabelEn: 'Engines',
    playgroundId: 'filemangl-explorer',
    wideDemo: true,
    importStatement: "import { FileManGLExplorerAdapter } from 'truncgil-uxigl';",
    summaryTr: 'Tema uyumlu sanal dosya sistemi (VFS) ve çift panelli medya gezgini.',
    summaryEn: 'Theme-synced virtual file system explorer with dual-pane and inspector views.',
    code: `<FileManGLExplorerAdapter
  defaultViewMode="large_icons"
  enableRibbonToolbar
  enableDetailsInspector
  height={460}
/>`,
    propsTable: [
      { name: 'defaultViewMode', type: "'large_icons' | 'details' | 'webgl_spatial' | 'webgl_diskmap'", defaultValue: "'large_icons'", description: 'Başlangıç dosya görünümü.' },
      { name: 'enableDualPane', type: 'boolean', defaultValue: 'false', description: 'Yan yana çift klasör paneli.' },
      { name: 'driverType', type: "'vfs_memory' | 'vfs_localstorage' | 'rest_connector'", defaultValue: "'vfs_localstorage'", description: 'Depolama sürücü katmanı.' },
      { name: 'height', type: 'number | string', defaultValue: '600', description: 'Gezgin kapsayıcı yüksekliği.' },
    ],
    renderLiveDemo: () => <FileManGLAtomicDemo />,
  },
  {
    id: 'aurora',
    tag: '<WebGLAuroraCanvas />',
    navLabelTr: 'Aurora',
    navLabelEn: 'Aurora',
    titleTr: 'Aurora',
    titleEn: 'Aurora',
    categoryLabelTr: 'Motorlar',
    categoryLabelEn: 'Engines',
    keywords: ['aurora', 'webgl', 'shader', 'background', 'arkaplan'],
    importStatement: "import { WebGLAuroraCanvas } from 'truncgil-uxigl';",
    summaryTr: 'Düşük güç tüketimli, tema senkronize 4 ön ayarlı WebGL arka plan motoru.',
    summaryEn: 'Low-power theme-synced WebGL ambient shader canvas with four built-in presets.',
    code: `// ThemeProvider içindeki webglPreset tercihini otomatik okur
<WebGLAuroraCanvas />`,
    propsTable: [
      { name: 'webglPreset (useTheme)', type: "'aurora-borealis' | 'spatial-nebula' | 'material-lava' | 'cyber-horizon'", defaultValue: "'aurora-borealis'", description: 'Aktif GLSL shader renk ön ayarı.' },
      { name: 'webglEnabled (useTheme)', type: 'boolean', defaultValue: 'true', description: 'Arka plan canvas motorunu açar/kapatır.' },
      { name: 'webglSpeed (useTheme)', type: 'number', defaultValue: '60', description: 'Shader akış hızı (0–200).' },
      { name: 'webglIntensity (useTheme)', type: 'number', defaultValue: '38', description: 'Renk ve parlaklık yoğunluğu (10–100).' },
    ],
    renderLiveDemo: () => <AuroraAtomicDemo />,
  },
];
