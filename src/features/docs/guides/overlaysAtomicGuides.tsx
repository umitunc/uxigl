import React from 'react';
import {
  AlertAtomicDemo,
  CommandAtomicDemo,
  DrawerAtomicDemo,
  ModalAtomicDemo,
  PopoverAtomicDemo,
  ToastAtomicDemo,
  TooltipAtomicDemo,
} from '../demos/OverlaysAtomicDemos';
import type { DocComponentGuideItem } from '../types';

const CAT = { categoryLabelTr: 'Katman & Durum', categoryLabelEn: 'Overlays & Feedback' };

export const OVERLAYS_ATOMIC_GUIDES: DocComponentGuideItem[] = [
  {
    id: 'modal',
    tag: '<Modal />',
    navLabelTr: 'Modal',
    navLabelEn: 'Modal',
    titleTr: 'Modal',
    titleEn: 'Modal',
    ...CAT,
    playgroundId: 'modal-command',
    importStatement: "import { Modal } from 'truncgil-uxigl';",
    summaryTr: 'Onay, uyarı ve cam yüzey seçenekleri sunan erişilebilir merkezi diyalog penceresi.',
    summaryEn: 'Accessible centered dialog supporting glass, alert, confirm, and sheet archetypes.',
    code: `<Modal
  open={open}
  onClose={() => setOpen(false)}
  variant="glass"
  size="sm"
  title="Publish changes?"
  closeOnBackdrop
  closeOnEscape
>
  All checks passed.
</Modal>`,
    propsTable: [
      { name: 'open', type: 'boolean', defaultValue: 'false', required: true, description: 'Controls dialog visibility and focus lifecycle.' },
      { name: 'onClose', type: '() => void', defaultValue: '—', required: true, description: 'Invoked when dismissing the modal.' },
      { name: 'variant', type: "'default' | 'alert' | 'confirm' | 'danger' | 'sheet' | 'glass'", defaultValue: "'default'", description: 'Visual archetype and semantic emphasis.' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl'", defaultValue: "'md'", description: 'Dialog container width scale.' },
    ],
    renderLiveDemo: () => <ModalAtomicDemo />,
  },
  {
    id: 'drawer',
    tag: '<Drawer />',
    navLabelTr: 'Drawer',
    navLabelEn: 'Drawer',
    titleTr: 'Drawer',
    titleEn: 'Drawer',
    ...CAT,
    importStatement: "import { Drawer } from 'truncgil-uxigl';",
    summaryTr: 'Sağ, sol veya alt kenardan kayarak açılan detay ve inceleme paneli.',
    summaryEn: 'Off-canvas slide-over panel emerging from the right, left, or bottom edge.',
    code: `<Drawer
  open={open}
  onClose={() => setOpen(false)}
  placement="right"
  size="sm"
  title="Inspector Panel"
>
  Contextual details and actions.
</Drawer>`,
    propsTable: [
      { name: 'open', type: 'boolean', defaultValue: 'false', required: true, description: 'Controls drawer mount and transition state.' },
      { name: 'onClose', type: '() => void', defaultValue: '—', required: true, description: 'Called on Escape, backdrop click, or close button.' },
      { name: 'placement', type: "'right' | 'left' | 'bottom'", defaultValue: "'right'", description: 'Viewport edge from which the drawer slides.' },
      { name: 'variant', type: "'glass' | 'elevated' | 'tonal'", defaultValue: "'glass'", description: 'Panel surface material style.' },
    ],
    renderLiveDemo: () => <DrawerAtomicDemo />,
  },
  {
    id: 'popover',
    tag: '<Popover />',
    navLabelTr: 'Popover',
    navLabelEn: 'Popover',
    titleTr: 'Popover',
    titleEn: 'Popover',
    ...CAT,
    playgroundId: 'tooltip-popover',
    importStatement: "import { Popover } from 'truncgil-uxigl';",
    summaryTr: 'Tetikleyici öğeye bağlı, 12 yönde konumlanan etkileşimli bilgi ve işlem kartı.',
    summaryEn: 'Interactive floating card anchored to a trigger with 12-direction placement and footer actions.',
    code: `<Popover
  trigger={<Button>Toggle</Button>}
  title="Preferences"
  placement="bottom"
  variant="glass"
  content="Quick appearance controls."
  showCloseButton
/>`,
    propsTable: [
      { name: 'trigger', type: 'ReactNode', defaultValue: '—', required: true, description: 'Element that toggles the floating popover.' },
      { name: 'content', type: 'ReactNode', defaultValue: '—', required: true, description: 'Body content rendered inside the surface.' },
      { name: 'placement', type: 'OverlayPlacement', defaultValue: "'bottom'", description: 'Anchor direction across all 12 positions.' },
      { name: 'triggerMode', type: "'click' | 'hover' | 'focus' | 'manual'", defaultValue: "'click'", description: 'Interaction model controlling visibility.' },
    ],
    renderLiveDemo: () => <PopoverAtomicDemo />,
  },
  {
    id: 'tooltip',
    tag: '<Tooltip />',
    navLabelTr: 'Tooltip',
    navLabelEn: 'Tooltip',
    titleTr: 'Tooltip',
    titleEn: 'Tooltip',
    ...CAT,
    playgroundId: 'tooltip-popover',
    importStatement: "import { Tooltip } from 'truncgil-uxigl';",
    summaryTr: 'Kısayol ipucu ve zengin içerik destekleyen yarı saydam bağlamsal açıklama balonu.',
    summaryEn: 'Translucent contextual hint supporting keyboard shortcuts, rich headers, and 12 placements.',
    code: `<Tooltip
  title="Quick Search"
  shortcut="⌘K"
  placement="top"
  variant="glass"
  content="Jump to any component or token."
>
  <Button>Hover me</Button>
</Tooltip>`,
    propsTable: [
      { name: 'content', type: 'ReactNode', defaultValue: '—', required: true, description: 'Primary description text or custom node.' },
      { name: 'placement', type: 'OverlayPlacement', defaultValue: "'top'", description: 'Relative side and alignment to the trigger.' },
      { name: 'variant', type: 'TooltipVariant', defaultValue: "'default'", description: 'Glass, dark, light, or semantic surface style.' },
      { name: 'shortcut', type: 'string', defaultValue: '—', description: 'Optional keyboard shortcut keycap hint.' },
    ],
    renderLiveDemo: () => <TooltipAtomicDemo />,
  },
  {
    id: 'command',
    tag: '<CommandPalette />',
    navLabelTr: 'Command',
    navLabelEn: 'Command',
    titleTr: 'Command',
    titleEn: 'Command',
    ...CAT,
    playgroundId: 'modal-command',
    importStatement: "import { CommandPalette } from 'truncgil-uxigl';",
    summaryTr: 'Klavye odaklı hızlı arama ve eylem çalıştırma için Spotlight tarzı komut paleti.',
    summaryEn: 'Spotlight-style keyboard launcher for instant filtering and executing app actions.',
    code: `<CommandPalette
  open={open}
  onClose={() => setOpen(false)}
  placeholder="Search commands..."
  actions={[
    { id: 'home', title: 'Overview', category: 'Nav', shortcut: 'G O', onSelect },
  ]}
/>`,
    propsTable: [
      { name: 'open', type: 'boolean', defaultValue: 'false', required: true, description: 'Mounts and focuses the search input when true.' },
      { name: 'onClose', type: '() => void', defaultValue: '—', required: true, description: 'Called on Escape, backdrop click, or selection.' },
      { name: 'actions', type: 'CommandActionItem[]', defaultValue: '[]', required: true, description: 'Searchable list of executable commands.' },
      { name: 'placeholder', type: 'string', defaultValue: 'Turkish default', description: 'Search field placeholder and accessible label.' },
    ],
    renderLiveDemo: () => <CommandAtomicDemo />,
  },
  {
    id: 'alert',
    tag: '<Alert />',
    navLabelTr: 'Alert',
    navLabelEn: 'Alert',
    titleTr: 'Alert',
    titleEn: 'Alert',
    ...CAT,
    importStatement: "import { Alert } from 'truncgil-uxigl';",
    summaryTr: 'Bilgi, başarı, uyarı ve hata mesajlarını satır içi gösteren anlamsal banner.',
    summaryEn: 'Inline semantic banner communicating info, success, warning, or error status clearly.',
    code: `<Alert
  tone="success"
  variant="tonal"
  title="Saved successfully"
  description="Your configuration changes are live."
  dismissible
/>`,
    propsTable: [
      { name: 'title', type: 'ReactNode', defaultValue: '—', required: true, description: 'Concise primary message heading.' },
      { name: 'tone', type: 'ToastTone', defaultValue: "'info'", description: 'Semantic icon and color accent tone.' },
      { name: 'variant', type: "'tonal' | 'outlined' | 'filled' | 'glass'", defaultValue: "'tonal'", description: 'Banner surface treatment.' },
      { name: 'dismissible', type: 'boolean', defaultValue: 'false', description: 'Renders a close button to hide the alert.' },
    ],
    renderLiveDemo: () => <AlertAtomicDemo />,
  },
  {
    id: 'toast',
    tag: '<Toast />',
    navLabelTr: 'Toast',
    navLabelEn: 'Toast',
    titleTr: 'Toast',
    titleEn: 'Toast',
    ...CAT,
    importStatement: "import { useToast } from 'truncgil-uxigl';",
    summaryTr: 'İşlem sonuçlarını kısa süreli ve müdahalesiz bildirimlerle ileten servis hook’u.',
    summaryEn: 'Non-blocking notification service dispatching temporary status toasts via useToast().',
    code: `const { notify } = useToast();

notify({
  title: 'Changes saved',
  description: 'Updated tokens synced across workspace.',
  tone: 'success',
  durationMs: 2800,
});`,
    propsTable: [
      { name: 'title', type: 'string', defaultValue: '—', required: true, description: 'Short notification heading.' },
      { name: 'tone', type: 'ToastTone', defaultValue: "'primary'", description: 'Visual accent matching the event severity.' },
      { name: 'description', type: 'string', defaultValue: '—', description: 'Optional supporting detail line.' },
      { name: 'durationMs', type: 'number', defaultValue: '4000', description: 'Auto-dismiss timeout in milliseconds.' },
    ],
    renderLiveDemo: () => <ToastAtomicDemo />,
  },
];
