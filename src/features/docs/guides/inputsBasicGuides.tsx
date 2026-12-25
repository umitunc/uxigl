import React from 'react';
import {
  ButtonAtomicDemo,
  CheckboxAtomicDemo,
  InputAtomicDemo,
  PasswordAtomicDemo,
  SelectAtomicDemo,
  TextareaAtomicDemo,
} from '../demos/InputsBasicDemos';
import type { DocComponentGuideItem } from '../types';

export const INPUTS_BASIC_GUIDES: DocComponentGuideItem[] = [
  {
    id: 'button',
    tag: '<Button />',
    navLabelTr: 'Button',
    navLabelEn: 'Button',
    titleTr: 'Button',
    titleEn: 'Button',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    playgroundId: 'button',
    keywords: ['button', 'buton', 'btn', 'action', 'toggle'],
    importStatement: "import { Button } from 'truncgil-uxigl';",
    summaryTr: 'Eylem, toggle, açılır panel ve bölünmüş menü modlarını tek bileşende birleştiren buton.',
    summaryEn: 'Unified button supporting action, toggle, collapsible, and split-menu modes.',
    code: `<Button variant="filled" leadingIcon={<Sparkles size={15} />}>
  Save
</Button>
<Button variant="glass" toggleable statusDot pressed={sync} onToggle={setSync}>
  Sync
</Button>
<Button variant="tonal" collapsible expanded={open} onExpandChange={setOpen}>
  Filters
</Button>`,
    propsTable: [
      { name: 'variant', type: "'filled' | 'tonal' | 'glass' | 'outlined' | 'ghost' | 'danger' | 'success' | 'warning'", defaultValue: "'filled'", description: 'Visual surface and semantic tone.' },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", defaultValue: "'md'", description: 'Height and horizontal padding scale.' },
      { name: 'toggleable', type: 'boolean', defaultValue: 'false', description: 'Enables stateful aria-pressed toggle mode.' },
      { name: 'collapsible', type: 'boolean', defaultValue: 'false', description: 'Shows animated chevron and aria-expanded state.' },
      { name: 'splitAction', type: 'boolean', defaultValue: 'false', description: 'Attaches a secondary dropdown menu trigger.' },
    ],
    guidelinesTr: [
      'Her görünümde tek bir birincil (filled) aksiyon kullanın.',
      'Yıkıcı işlemler için yalnızca danger varyantını tercih edin.',
    ],
    guidelinesEn: [
      'Keep one primary filled action per surface to preserve hierarchy.',
      'Reserve the danger variant strictly for destructive actions.',
    ],
    renderLiveDemo: () => <ButtonAtomicDemo />,
  },
  {
    id: 'input',
    tag: '<Input />',
    navLabelTr: 'Input',
    navLabelEn: 'Input',
    titleTr: 'Input',
    titleEn: 'Input',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    playgroundId: 'input',
    keywords: ['input', 'text', 'mask', 'iban', 'phone', 'giris'],
    importStatement: "import { Input } from 'truncgil-uxigl';",
    summaryTr: 'Akıllı maskeleme, ön/son ek ve doğrulama durumları sunan tek satırlı metin alanı.',
    summaryEn: 'Single-line text input with smart masks, affixes, and live validation states.',
    code: `<Input
  label="Phone"
  mask="phone"
  value={phone}
  onChange={setPhone}
  leadingIcon={<Phone size={15} />}
  clearable
/>`,
    propsTable: [
      { name: 'value / onChange', type: 'string / (next: string) => void', defaultValue: '-', required: true, description: 'Controlled input value and handler.' },
      { name: 'mask', type: "'none' | 'phone' | 'iban' | 'tax-id' | 'credit-card' | 'date-mask'", defaultValue: "'none'", description: 'Applies automatic formatting while typing.' },
      { name: 'surface', type: "'glass' | 'tonal' | 'outlined'", defaultValue: "'glass'", description: 'Field background surface treatment.' },
      { name: 'validationState', type: "'default' | 'success' | 'warning' | 'error'", defaultValue: "'default'", description: 'Displays semantic border and status icon.' },
      { name: 'clearable', type: 'boolean', defaultValue: 'false', description: 'Shows a quick clear button when non-empty.' },
    ],
    guidelinesTr: [
      'Biçimi sabit verilerde (telefon, IBAN, kart) yerleşik mask kullanın.',
      'Yalnızca ikonla anlam verilmeyen alanlara açık label ekleyin.',
    ],
    guidelinesEn: [
      'Use built-in masks for structured entries like phone, IBAN, or card.',
      'Always provide a concise label instead of relying on placeholders alone.',
    ],
    renderLiveDemo: () => <InputAtomicDemo />,
  },
  {
    id: 'password',
    tag: '<PasswordInput />',
    navLabelTr: 'Password',
    navLabelEn: 'Password',
    titleTr: 'Password',
    titleEn: 'Password',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    keywords: ['password', 'sifre', 'şifre', 'parola', 'auth', 'strength'],
    importStatement: "import { PasswordInput } from 'truncgil-uxigl';",
    summaryTr: 'Görünürlük anahtarı ve 4 kademeli güç ölçeri içeren parola giriş bileşeni.',
    summaryEn: 'Password input with visibility toggle and optional 4-bar strength meter.',
    code: `<PasswordInput
  label="Password"
  value={password}
  onChange={setPassword}
  showStrength
  clearable
  placeholder="Enter a strong password"
/>`,
    propsTable: [
      { name: 'value / onChange', type: 'string / (next: string) => void', defaultValue: '-', required: true, description: 'Controlled password value and handler.' },
      { name: 'revealable', type: 'boolean', defaultValue: 'true', description: 'Toggles the eye icon visibility button.' },
      { name: 'showStrength', type: 'boolean', defaultValue: 'false', description: 'Renders an accessible 4-bar strength meter.' },
      { name: 'strengthLabels', type: 'readonly [string, string, string, string]', defaultValue: "['Weak','Fair','Good','Strong']", description: 'Custom labels for scores 1 through 4.' },
    ],
    guidelinesTr: [
      'Kayıt ve parola yenileme formlarında showStrength özelliğini açın.',
      'Giriş ekranlarında sade görünüm için güç ölçerini kapalı tutun.',
    ],
    guidelinesEn: [
      'Enable showStrength on sign-up and password reset forms.',
      'Keep showStrength off on standard sign-in forms to reduce noise.',
    ],
    renderLiveDemo: () => <PasswordAtomicDemo />,
  },
  {
    id: 'textarea',
    tag: '<Textarea />',
    navLabelTr: 'Textarea',
    navLabelEn: 'Textarea',
    titleTr: 'Textarea',
    titleEn: 'Textarea',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    keywords: ['textarea', 'multiline', 'metin', 'note'],
    importStatement: "import { Textarea } from 'truncgil-uxigl';",
    summaryTr: 'Karakter sayacı ve hızlı şablon ekleme çipleri sunan çok satırlı metin alanı.',
    summaryEn: 'Multi-line text field with character counter and quick-insert templates.',
    code: `<Textarea
  label="Invoice Note"
  value={note}
  onChange={setNote}
  rows={3}
  maxLength={180}
  showCount
  quickTemplates={['Waybill replacement.']}
/>`,
    propsTable: [
      { name: 'value / onChange', type: 'string / (next: string) => void', defaultValue: '-', required: true, description: 'Controlled multi-line text value.' },
      { name: 'rows', type: 'number', defaultValue: '3', description: 'Visible line height of the editor.' },
      { name: 'maxLength / showCount', type: 'number / boolean', defaultValue: 'undefined / false', description: 'Enforces character limit and shows counter.' },
      { name: 'quickTemplates', type: 'string[]', defaultValue: 'undefined', description: 'Adds one-click snippet pills below the field.' },
    ],
    guidelinesTr: [
      'Tekrarlayan notlar için 2–3 kısa hazır şablon ekleyin.',
      'Karakter sınırı olduğunda showCount ile kullanıcıya geri bildirim verin.',
    ],
    guidelinesEn: [
      'Offer two or three concise templates for repetitive notes.',
      'Pair maxLength with showCount so users see remaining space.',
    ],
    renderLiveDemo: () => <TextareaAtomicDemo />,
  },
  {
    id: 'select',
    tag: '<Select />',
    navLabelTr: 'Select',
    navLabelEn: 'Select',
    titleTr: 'Select',
    titleEn: 'Select',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    keywords: ['select', 'dropdown', 'liste', 'combobox'],
    importStatement: "import { Select } from 'truncgil-uxigl';",
    summaryTr: 'Arama, açıklama ve rozet destekli, klavyeyle yönetilen özel açılır seçici.',
    summaryEn: 'Searchable portal dropdown supporting descriptions, badges, and keyboard navigation.',
    code: `<Select
  label="Deployment Region"
  value={region}
  onChange={setRegion}
  options={[{ value: 'eu-central', label: 'Frankfurt', badge: 'Active' }]}
  searchable
/>`,
    propsTable: [
      { name: 'value / onChange', type: 'string / (next: string) => void', defaultValue: '-', required: true, description: 'Selected option value and handler.' },
      { name: 'options', type: 'SelectOptionItem[]', defaultValue: '-', required: true, description: 'Items with value, label, description, or badge.' },
      { name: 'searchable', type: 'boolean', defaultValue: 'true', description: 'Enables live Turkish-aware option filtering.' },
      { name: 'clearable', type: 'boolean', defaultValue: 'false', description: 'Lets users reset the current selection.' },
    ],
    guidelinesTr: [
      'Beşten az seçenek varsa Select yerine SegmentedControl düşünün.',
      'Yedi veya daha fazla seçenekte searchable özelliğini açık bırakın.',
    ],
    guidelinesEn: [
      'Prefer SegmentedControl when choosing between fewer than four options.',
      'Keep searchable enabled whenever a list has seven or more items.',
    ],
    renderLiveDemo: () => <SelectAtomicDemo />,
  },
  {
    id: 'checkbox',
    tag: '<Checkbox />',
    navLabelTr: 'Checkbox',
    navLabelEn: 'Checkbox',
    titleTr: 'Checkbox',
    titleEn: 'Checkbox',
    categoryLabelTr: 'Formlar',
    categoryLabelEn: 'Inputs',
    keywords: ['checkbox', 'onay', 'check', 'tick'],
    importStatement: "import { Checkbox } from 'truncgil-uxigl';",
    summaryTr: 'Belirsiz durum (indeterminate) ve kapsül görünüm destekli onay kutusu kontrolü.',
    summaryEn: 'Boolean checkbox control supporting indeterminate states and capsule styling.',
    code: `<Checkbox
  label="Accept Terms"
  description="Required to create a workspace."
  value={accepted}
  onChange={setAccepted}
  tone="primary"
/>`,
    propsTable: [
      { name: 'value / onChange', type: 'boolean / (next: boolean) => void', defaultValue: '-', required: true, description: 'Controlled checked state and handler.' },
      { name: 'indeterminate', type: 'boolean', defaultValue: 'false', description: 'Renders mixed selection dash for parent rows.' },
      { name: 'variant', type: "'box' | 'capsule'", defaultValue: "'box'", description: 'Switches between classic box and pill style.' },
      { name: 'tone', type: 'SemanticTone', defaultValue: "'primary'", description: 'Color accent applied when checked.' },
    ],
    guidelinesTr: [
      'Anında devreye giren ayarlar için Checkbox yerine Switch kullanın.',
      'Çoklu seçim üst satırlarında indeterminate durumunu kullanın.',
    ],
    guidelinesEn: [
      'Use Switch instead of Checkbox for settings that take effect immediately.',
      'Use indeterminate on parent rows representing partial selection.',
    ],
    renderLiveDemo: () => <CheckboxAtomicDemo />,
  },
];
