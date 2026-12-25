import React from 'react';
import {
  CurrencyAtomicDemo,
  DatePickerAtomicDemo,
  DropzoneAtomicDemo,
  SliderAtomicDemo,
  SwitchAtomicDemo,
  TagsAtomicDemo,
} from '../demos/InputsAdvancedDemos';
import type { DocComponentGuideItem } from '../types';

export const INPUTS_ADVANCED_GUIDES: DocComponentGuideItem[] = [
  {
    id: 'switch',
    tag: '<Switch />',
    navLabelTr: 'Switch',
    navLabelEn: 'Switch',
    titleTr: 'Switch',
    titleEn: 'Switch',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    playgroundId: 'switch',
    keywords: ['switch', 'toggle', 'anahtar', 'ac', 'kapa'],
    importStatement: "import { Switch } from 'truncgil-uxigl';",
    summaryTr: 'Anında geçerli olan iki konumlu ayarlar için dokunsal sıvı cam anahtar.',
    summaryEn: 'Tactile toggle switch for binary settings that take effect immediately.',
    code: `<Switch
  label="Adaptive Liquid Glass"
  description="Enables hardware-accelerated blur surfaces."
  value={enabled}
  onChange={setEnabled}
  tone="primary"
/>`,
    propsTable: [
      { name: 'value / onChange', type: 'boolean / (next: boolean) => void', defaultValue: '-', required: true, description: 'Controlled on/off state and callback.' },
      { name: 'tone', type: 'SemanticTone', defaultValue: "'primary'", description: 'Active track color accent.' },
      { name: 'showThumbIcon', type: 'boolean', defaultValue: 'true', description: 'Shows check or cross icon inside thumb.' },
      { name: 'description', type: 'ReactNode', defaultValue: 'undefined', description: 'Short helper line beneath the label.' },
    ],
    guidelinesTr: [
      'Ayrı bir Kaydet butonu gerektirmeyen tercihlerde Switch kullanın.',
      'Etiketi olumlu bir eylem olarak yazın; olumsuz ifadelerden kaçının.',
    ],
    guidelinesEn: [
      'Use Switch when the change applies instantly without a Save button.',
      'Label switches positively so the on state reads clearly.',
    ],
    renderLiveDemo: () => <SwitchAtomicDemo />,
  },
  {
    id: 'slider',
    tag: '<Slider />',
    navLabelTr: 'Slider',
    navLabelEn: 'Slider',
    titleTr: 'Slider',
    titleEn: 'Slider',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    playgroundId: 'slider',
    keywords: ['slider', 'range', 'kaydirici', 'kaydırıcı', 'seviye'],
    importStatement: "import { Slider } from 'truncgil-uxigl';",
    summaryTr: 'Kademe işaretli ve canlı değer göstergeli sayısal aralık kaydırıcısı.',
    summaryEn: 'Numeric range slider with optional tick marks and live value readout.',
    code: `<Slider
  label="Display Brightness"
  value={value}
  onChange={setValue}
  min={0}
  max={100}
  step={5}
  showTicks
  valueSuffix="%"
/>`,
    propsTable: [
      { name: 'value / onChange', type: 'number / (next: number) => void', defaultValue: '-', required: true, description: 'Controlled numeric value and callback.' },
      { name: 'min / max / step', type: 'number', defaultValue: '0 / 100 / 1', description: 'Range boundaries and increment interval.' },
      { name: 'showTicks', type: 'boolean', defaultValue: 'false', description: 'Displays evenly spaced step markers on the rail.' },
      { name: 'valueSuffix', type: 'string', defaultValue: "''", description: 'Unit suffix rendered next to the current value.' },
      { name: 'tone', type: 'SemanticTone', defaultValue: "'primary'", description: 'Filled rail and thumb accent color.' },
    ],
    guidelinesTr: [
      'Kesin sayı girmek gerekiyorsa kaydırıcı yerine metin alanı kullanın.',
      'Anlamı güçlendirmek için birim ekini (%, px, ms) valueSuffix ile belirtin.',
    ],
    guidelinesEn: [
      'Choose a numeric input when exact typed precision matters more than speed.',
      'Include units via valueSuffix so the readout stays self-explanatory.',
    ],
    renderLiveDemo: () => <SliderAtomicDemo />,
  },
  {
    id: 'currency',
    tag: '<CurrencyInput />',
    navLabelTr: 'Currency',
    navLabelEn: 'Currency',
    titleTr: 'Currency',
    titleEn: 'Currency',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    keywords: ['currency', 'money', 'para', 'doviz', 'kdv', 'fatura'],
    importStatement: "import { CurrencyInput } from 'truncgil-uxigl';",
    summaryTr: 'Çoklu döviz seçici ve canlı KDV dökümü sunan finansal tutar girişi.',
    summaryEn: 'Monetary input with multi-currency switcher and live VAT breakdown.',
    code: `<CurrencyInput
  label="Invoice Amount"
  value={amount}
  onChange={setAmount}
  currency={currency}
  onCurrencyChange={setCurrency}
  vatRate={20}
  showVatBreakdown
/>`,
    propsTable: [
      { name: 'value / onChange', type: 'number / (next: number) => void', defaultValue: '-', required: true, description: 'Numeric net amount value.' },
      { name: 'currency / onCurrencyChange', type: "'TRY' | 'USD' | 'EUR' | 'GBP'", defaultValue: "'TRY'", description: 'Active currency code and change handler.' },
      { name: 'vatRate', type: 'number', defaultValue: '20', description: 'Tax percentage applied in the breakdown pill.' },
      { name: 'showVatBreakdown', type: 'boolean', defaultValue: 'true', description: 'Displays gross total including VAT.' },
    ],
    guidelinesTr: [
      'Muhasebe ve fatura ekranlarında KDV dahil toplamı açıkça gösterin.',
      'Para birimi değişiminde kur dönüşümünü üst bileşende yönetin.',
    ],
    guidelinesEn: [
      'Keep showVatBreakdown enabled on invoicing and checkout forms.',
      'Handle exchange-rate conversion in parent state when currency changes.',
    ],
    renderLiveDemo: () => <CurrencyAtomicDemo />,
  },
  {
    id: 'datepicker',
    tag: '<DateTimePickerInput />',
    navLabelTr: 'DatePicker',
    navLabelEn: 'DatePicker',
    titleTr: 'DatePicker',
    titleEn: 'DatePicker',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    keywords: ['datepicker', 'date', 'time', 'tarih', 'saat', 'vade'],
    importStatement: "import { DateTimePickerInput } from 'truncgil-uxigl';",
    summaryTr: 'Hızlı vade kısayol çipleriyle birleştirilmiş tarih ve saat seçici.',
    summaryEn: 'Date and time input paired with quick due-date preset chips.',
    code: `<DateTimePickerInput
  label="Due Date & Time"
  dateValue={date}
  timeValue={time}
  onDateChange={setDate}
  onTimeChange={setTime}
  includeTime
  showPresets
/>`,
    propsTable: [
      { name: 'dateValue / onDateChange', type: 'string / (next: string) => void', defaultValue: '-', required: true, description: 'ISO date string (YYYY-MM-DD).' },
      { name: 'timeValue / onTimeChange', type: 'string / (next: string) => void', defaultValue: "'14:30'", description: '24-hour time string (HH:mm).' },
      { name: 'includeTime', type: 'boolean', defaultValue: 'true', description: 'Shows or hides the companion time field.' },
      { name: 'showPresets', type: 'boolean', defaultValue: 'true', description: 'Adds Today, +15D, +30D, and Month-End chips.' },
    ],
    guidelinesTr: [
      'Saat kritik değilse sade görünüm için includeTime={false} ayarlayın.',
      'Fatura ve teslimat formlarında showPresets ile giriş hızını artırın.',
    ],
    guidelinesEn: [
      'Hide the time field with includeTime={false} for date-only schedules.',
      'Enable showPresets on billing forms to speed up common terms.',
    ],
    renderLiveDemo: () => <DatePickerAtomicDemo />,
  },
  {
    id: 'tags',
    tag: '<MultiSelectTagInput />',
    navLabelTr: 'Tags',
    navLabelEn: 'Tags',
    titleTr: 'Tags',
    titleEn: 'Tags',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    keywords: ['tags', 'tag', 'etiket', 'chip', 'multiselect'],
    importStatement: "import { MultiSelectTagInput } from 'truncgil-uxigl';",
    summaryTr: 'Klavye kısayolları ve hızlı öneri çipleri destekli çoklu etiket alanı.',
    summaryEn: 'Multi-tag chip input with keyboard creation and quick suggestion pills.',
    code: `<MultiSelectTagInput
  label="Account Tags"
  tags={tags}
  onChange={setTags}
  maxTags={8}
  suggestions={['ISO-27001', 'VIP', 'VAT Exempt']}
/>`,
    propsTable: [
      { name: 'tags / onChange', type: 'string[] / (next: string[]) => void', defaultValue: '-', required: true, description: 'Selected tag labels array.' },
      { name: 'suggestions', type: 'string[]', defaultValue: 'preset', description: 'Quick-add chips shown below the input.' },
      { name: 'maxTags', type: 'number', defaultValue: '8', description: 'Maximum number of tags allowed.' },
      { name: 'placeholder', type: 'string', defaultValue: 'localized default', description: 'Hint shown when no tags exist.' },
    ],
    guidelinesTr: [
      'Kullanıcıya Enter veya virgülle ekleme akışını koruyun.',
      'Liste taşmasını önlemek için makul bir maxTags limiti belirleyin.',
    ],
    guidelinesEn: [
      'Keep Enter and comma shortcuts for fast keyboard-first tagging.',
      'Set a realistic maxTags cap to keep rows compact and scannable.',
    ],
    renderLiveDemo: () => <TagsAtomicDemo />,
  },
  {
    id: 'dropzone',
    tag: '<FileUploadDropzone />',
    navLabelTr: 'Dropzone',
    navLabelEn: 'Dropzone',
    titleTr: 'Dropzone',
    titleEn: 'Dropzone',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    keywords: ['dropzone', 'upload', 'file', 'dosya', 'yukle'],
    importStatement: "import { FileUploadDropzone } from 'truncgil-uxigl';",
    summaryTr: 'İlerleme çubuğu ve dosya listesi içeren sürükle-bırak yükleme alanı.',
    summaryEn: 'Drag-and-drop file uploader with progress bars and removable file list.',
    code: `<FileUploadDropzone
  label="Attachments"
  files={files}
  onChange={setFiles}
  acceptLabel="PDF, UBL-TR XML, PNG, XLSX"
  maxSizeMb={25}
/>`,
    propsTable: [
      { name: 'files / onChange', type: 'UploadedFileItem[] / (next) => void', defaultValue: '-', required: true, description: 'Uploaded items list and update handler.' },
      { name: 'acceptLabel', type: 'string', defaultValue: "'PDF, UBL-TR XML, PNG, XLSX (Maks. 25 MB)'", description: 'Helper text listing allowed formats.' },
      { name: 'maxSizeMb', type: 'number', defaultValue: '25', description: 'Maximum file size displayed in MB.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables drag, click, and removal actions.' },
    ],
    guidelinesTr: [
      'Kabul edilen dosya uzantılarını acceptLabel ile net biçimde yazın.',
      'Yüklenen her dosya için kaldırma eylemini görünür bırakın.',
    ],
    guidelinesEn: [
      'State supported formats clearly using acceptLabel before selection.',
      'Always let users inspect file size and remove uploaded items.',
    ],
    renderLiveDemo: () => <DropzoneAtomicDemo />,
  },
];
