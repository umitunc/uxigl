import React from 'react';
import {
  AvatarAtomicDemo,
  BadgeAtomicDemo,
  ChipAtomicDemo,
  ProgressAtomicDemo,
  SkeletonAtomicDemo,
} from '../demos/FeedbackAtomicDemos';
import type { DocComponentGuideItem } from '../types';

const CAT = { categoryLabelTr: 'Katman & Durum', categoryLabelEn: 'Overlays & Feedback' };

export const FEEDBACK_ATOMIC_GUIDES: DocComponentGuideItem[] = [
  {
    id: 'badge',
    tag: '<Badge />',
    navLabelTr: 'Badge',
    navLabelEn: 'Badge',
    titleTr: 'Badge',
    titleEn: 'Badge',
    ...CAT,
    playgroundId: 'chips-badges',
    importStatement: "import { Badge } from 'truncgil-uxigl';",
    summaryTr: 'Durum, sayaç ve canlı sinyal göstermek için kompakt ve sabit kapsül etiketi.',
    summaryEn: 'Compact non-wrapping pill indicator for status labels, counters, and live pulse signals.',
    code: `<Badge variant="tonal" tone="primary" pulse>
  Live
</Badge>
<Badge variant="outlined" tone="success">
  Active
</Badge>`,
    propsTable: [
      { name: 'variant', type: "'tonal' | 'filled' | 'glass' | 'outlined'", defaultValue: "'tonal'", description: 'Visual surface style of the badge.' },
      { name: 'tone', type: 'SemanticTone', defaultValue: "'primary'", description: 'Color accent conveying status meaning.' },
      { name: 'pulse', type: 'boolean', defaultValue: 'false', description: 'Displays an animated live status dot.' },
      { name: 'size', type: 'ComponentSize', defaultValue: "'md'", description: 'Badge height and font scale.' },
    ],
    renderLiveDemo: () => <BadgeAtomicDemo />,
  },
  {
    id: 'chip',
    tag: '<Chip />',
    navLabelTr: 'Chip',
    navLabelEn: 'Chip',
    titleTr: 'Chip',
    titleEn: 'Chip',
    ...CAT,
    playgroundId: 'chips-badges',
    importStatement: "import { Chip } from 'truncgil-uxigl';",
    summaryTr: 'Filtreleme, etiket seçme ve hızlı aksiyonlar için etkileşimli kapsül bileşeni.',
    summaryEn: 'Interactive pill element designed for filtering, multi-select tags, and dismissible tokens.',
    code: `<Chip
  selected={isSelected}
  variant="tonal"
  onClick={() => setIsSelected((v) => !v)}
>
  Liquid Glass
</Chip>`,
    propsTable: [
      { name: 'selected', type: 'boolean', defaultValue: 'false', description: 'Highlights chip with active check indicator.' },
      { name: 'variant', type: "'tonal' | 'glass' | 'outlined'", defaultValue: "'tonal'", description: 'Chip material surface treatment.' },
      { name: 'dismissible', type: 'boolean', defaultValue: 'false', description: 'Renders a remove icon with onDismiss callback.' },
      { name: 'onClick', type: '() => void', defaultValue: '—', description: 'Makes the chip interactive when provided.' },
    ],
    renderLiveDemo: () => <ChipAtomicDemo />,
  },
  {
    id: 'avatar',
    tag: '<Avatar />',
    navLabelTr: 'Avatar',
    navLabelEn: 'Avatar',
    titleTr: 'Avatar',
    titleEn: 'Avatar',
    ...CAT,
    playgroundId: 'progress-avatar',
    importStatement: "import { Avatar, AvatarGroup } from 'truncgil-uxigl';",
    summaryTr: 'Baş harf yedeği ve çevrimiçi durum rozeti olan squircle veya daire kullanıcı görseli.',
    summaryEn: 'User portrait with initials fallback, presence ring, and squircle or circle geometry.',
    code: `<AvatarGroup max={4} shape="squircle">
  <Avatar name="Ada Lovelace" tone="primary" status="online" />
  <Avatar name="Alan Turing" tone="info" status="away" />
  <Avatar name="Grace Hopper" tone="success" status="busy" />
</AvatarGroup>`,
    propsTable: [
      { name: 'name', type: 'string', defaultValue: '—', description: 'Source for accessible title and initials fallback.' },
      { name: 'shape', type: "'circle' | 'squircle'", defaultValue: "'squircle'", description: 'Matches iOS squircle or classic circle geometry.' },
      { name: 'status', type: "'online' | 'busy' | 'away' | 'offline'", defaultValue: '—', description: 'Presence dot rendered on the avatar edge.' },
      { name: 'size', type: 'ComponentSize', defaultValue: "'md'", description: 'Dimension scale for avatar and overflow badge.' },
    ],
    renderLiveDemo: () => <AvatarAtomicDemo />,
  },
  {
    id: 'progress',
    tag: '<Progress />',
    navLabelTr: 'Progress',
    navLabelEn: 'Progress',
    titleTr: 'Progress',
    titleEn: 'Progress',
    ...CAT,
    playgroundId: 'progress-avatar',
    importStatement: "import { Progress } from 'truncgil-uxigl';",
    summaryTr: 'Belirli veya belirsiz yükleme ilerleyişini yatay çubuk ya da halka olarak gösterir.',
    summaryEn: 'Communicates determinate or indeterminate task progress as a linear bar or circular ring.',
    code: `<Progress
  variant="linear"
  value={72}
  tone="primary"
  label="Uploading assets"
  showValue
/>`,
    propsTable: [
      { name: 'value', type: 'number', defaultValue: '0', description: 'Current progress amount relative to max.' },
      { name: 'variant', type: "'linear' | 'circular'", defaultValue: "'linear'", description: 'Horizontal bar or SVG activity ring display.' },
      { name: 'indeterminate', type: 'boolean', defaultValue: 'false', description: 'Runs continuous loading animation when total is unknown.' },
      { name: 'showValue', type: 'boolean', defaultValue: 'true', description: 'Displays formatted percentage readout.' },
    ],
    renderLiveDemo: () => <ProgressAtomicDemo />,
  },
  {
    id: 'skeleton',
    tag: '<Skeleton />',
    navLabelTr: 'Skeleton',
    navLabelEn: 'Skeleton',
    titleTr: 'Skeleton',
    titleEn: 'Skeleton',
    ...CAT,
    importStatement: "import { Skeleton } from 'truncgil-uxigl';",
    summaryTr: 'Veri yüklenirken düzen kaymasını önleyen, parlama efektli yer tutucu şekil.',
    summaryEn: 'Shimmering loading placeholder that preserves layout stability before data arrives.',
    code: `<Skeleton variant="circular" width={40} height={40} />
<Skeleton variant="text" width="60%" height={14} />
<Skeleton variant="squircle" width="100%" height={44} />`,
    propsTable: [
      { name: 'variant', type: "'text' | 'circular' | 'rectangular' | 'squircle'", defaultValue: "'squircle'", description: 'Geometric shape matching the loading element.' },
      { name: 'width / height', type: 'string | number', defaultValue: "'100%' / '18px'", description: 'Explicit CSS or pixel dimensions.' },
      { name: 'animated', type: 'boolean', defaultValue: 'true', description: 'Toggles subtle shimmer motion.' },
      { name: 'speed', type: "'slow' | 'normal' | 'fast' | number", defaultValue: "'normal'", description: 'Shimmer cycle duration preset or seconds.' },
    ],
    renderLiveDemo: () => <SkeletonAtomicDemo />,
  },
];
