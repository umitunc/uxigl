import React, { useState } from 'react';
import { Bell, ChevronRight, Home, Layers, Search, Sparkles } from 'lucide-react';
import { Badge, Button } from '../../../components/primitives';
import {
  Accordion,
  Card,
  Carousel,
  SegmentedControl,
  Stepper,
  Tabs,
  type CarouselMode,
  type CarouselSlideItem,
} from '../../../components/composites';
import type { SidebarVariant } from '../../../core/contracts/NavigationContract';

type CardVariant = 'glass' | 'tonal' | 'elevated' | 'outlined';

const CARD_DESC: Record<CardVariant, string> = {
  glass: 'Translucent vibrancy layer for floating dashboards and overlays.',
  tonal: 'Low-contrast filled container following Material You elevation.',
  elevated: 'Crisp surface with soft ambient shadow for focused cards.',
  outlined: 'Minimal hairline-bordered container for dense settings views.',
};

export const CardAtomicDemo: React.FC = () => {
  const [variant, setVariant] = useState<CardVariant>('glass');
  return (
    <div className="uxu-doc-demo-stack">
      <SegmentedControl<CardVariant>
        value={variant}
        onChange={setVariant}
        fullWidth
        aria-label="Card surface variant"
        options={[
          { value: 'glass', label: 'Glass' },
          { value: 'tonal', label: 'Tonal' },
          { value: 'elevated', label: 'Elevated' },
          { value: 'outlined', label: 'Outlined' },
        ]}
      />
      <Card
        variant={variant}
        padding="md"
        interactive
        glowOnHover={variant === 'glass'}
        eyebrow={variant.toUpperCase()}
        title={`Card · ${variant}`}
        subtitle="Multi-layer surface container"
        footer={<Badge tone="primary" size="sm">variant=&quot;{variant}&quot;</Badge>}
      >
        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.5, color: 'var(--uxu-text-secondary)' }}>
          {CARD_DESC[variant]}
        </p>
      </Card>
    </div>
  );
};

const CAROUSEL_SLIDES: CarouselSlideItem[] = [
  { id: 's1', badge: 'Material 3', title: 'Adaptive Surfaces', subtitle: 'Dynamic tonal contrast for Light and Dark themes.' },
  { id: 's2', badge: 'Liquid Glass', title: 'Refractive Layers', subtitle: 'Optically tuned blur and crisp hairline rims.' },
  { id: 's3', badge: 'Motion', title: 'Infinite Marquee', subtitle: 'Pause-on-hover strip built on useInfiniteMarquee.' },
  { id: 's4', badge: 'A11y', title: 'Keyboard Ready', subtitle: 'Arrow controls, dots, and reduced-motion support.' },
];

export const CarouselAtomicDemo: React.FC = () => {
  const [mode, setMode] = useState<CarouselMode>('snap');
  return (
    <div className="uxu-doc-demo-wide">
      <div style={{ maxWidth: 280, margin: '0 auto', width: '100%' }}>
        <SegmentedControl<CarouselMode>
          value={mode}
          onChange={setMode}
          fullWidth
          aria-label="Carousel interaction mode"
          options={[
            { value: 'snap', label: 'Snap' },
            { value: 'marquee', label: 'Marquee' },
          ]}
        />
      </div>
      <Carousel
        items={CAROUSEL_SLIDES}
        mode={mode}
        variant="glass"
        slidesPerView={mode === 'snap' ? 1 : 2}
        gap={14}
        showArrows={mode === 'snap'}
        showDots={mode === 'snap'}
        marqueeSpeedPxPerSec={38}
        ariaLabel="Design system highlights carousel"
      />
    </div>
  );
};

export const TabsAtomicDemo: React.FC = () => {
  const [variant, setVariant] = useState<'underline' | 'pill'>('underline');
  const [activeId, setActiveId] = useState('overview');
  return (
    <div className="uxu-doc-demo-stack">
      <SegmentedControl<'underline' | 'pill'>
        value={variant}
        onChange={setVariant}
        fullWidth
        aria-label="Tabs variant"
        options={[
          { value: 'underline', label: 'Underline' },
          { value: 'pill', label: 'Pill' },
        ]}
      />
      <Tabs
        variant={variant}
        activeId={activeId}
        onChange={setActiveId}
        items={[
          { id: 'overview', label: 'Overview', count: 4 },
          { id: 'tokens', label: 'Tokens', count: 24 },
          { id: 'a11y', label: 'Accessibility', count: 2 },
        ]}
      />
      <div style={{ fontSize: '0.86rem', color: 'var(--uxu-text-secondary)', padding: '8px 4px' }}>
        Active panel: <strong style={{ color: 'var(--uxu-text-primary)' }}>{activeId}</strong>
      </div>
    </div>
  );
};

export const SegmentedAtomicDemo: React.FC = () => {
  const [view, setView] = useState<'day' | 'week' | 'month'>('week');
  return (
    <div className="uxu-doc-demo-stack">
      <SegmentedControl<'day' | 'week' | 'month'>
        value={view}
        onChange={setView}
        fullWidth
        aria-label="Timeframe"
        options={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week', badge: 7 },
          { value: 'month', label: 'Month' },
        ]}
      />
      <div style={{ fontSize: '0.86rem', color: 'var(--uxu-text-secondary)', textAlign: 'center' }}>
        Selected range: <strong style={{ color: 'var(--uxu-text-primary)' }}>{view}</strong>
      </div>
    </div>
  );
};

export const AccordionAtomicDemo: React.FC = () => (
  <div className="uxu-doc-demo-stack">
    <Accordion
      variant="glass"
      defaultExpandedIds={['a1']}
      items={[
        { id: 'a1', title: 'Single or multiple panels?', content: 'Pass allowMultiple to keep several sections open together.' },
        { id: 'a2', title: 'Keyboard navigation', content: 'Use ArrowUp, ArrowDown, Home, and End across triggers.' },
        { id: 'a3', title: 'Surface variants', content: 'Supports glass, tonal, and outlined container styles.' },
      ]}
    />
  </div>
);

export const StepperAtomicDemo: React.FC = () => {
  const [step, setStep] = useState(1);
  return (
    <div className="uxu-doc-demo-stack">
      <Stepper
        activeStep={step}
        onStepClick={setStep}
        steps={[
          { id: 's1', title: 'Account', subtitle: 'Verify email' },
          { id: 's2', title: 'Workspace', subtitle: 'Pick theme' },
          { id: 's3', title: 'Launch', subtitle: 'Ready' },
        ]}
      />
      <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
        <Button size="sm" variant="outlined" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
          Back
        </Button>
        <Button size="sm" variant="filled" disabled={step === 2} onClick={() => setStep((s) => Math.min(2, s + 1))}>
          Next
        </Button>
      </div>
    </div>
  );
};

const SIDEBAR_MODES: Array<{ value: SidebarVariant; label: string; note: string; width: string }> = [
  { value: 'standard', label: 'Standard', note: 'Full tree with expandable sub-menus and badges.', width: '264px' },
  { value: 'mini-rail', label: 'Rail', note: 'Compact icon rail with hover flyout sub-menus.', width: '72px' },
  { value: 'stacked-vertical', label: 'Stacked', note: 'Centered icon + label vertical navigation rail.', width: '88px' },
  { value: 'dual-column', label: 'Dual', note: 'Primary category rail paired with nested sub-menu panel.', width: '320px' },
  { value: 'drawer', label: 'Drawer', note: 'Hidden off-canvas sheet triggered from the top bar.', width: '0px / Overlay' },
];

export const SidebarAtomicDemo: React.FC = () => {
  const [mode, setMode] = useState<SidebarVariant>('standard');
  const active = SIDEBAR_MODES.find((m) => m.value === mode) ?? SIDEBAR_MODES[0];
  return (
    <div className="uxu-doc-demo-stack">
      <SegmentedControl<SidebarVariant>
        value={mode}
        onChange={setMode}
        fullWidth
        aria-label="Sidebar layout variant"
        options={SIDEBAR_MODES.map((m) => ({ value: m.value, label: m.label }))}
      />
      <Card variant="tonal" padding="sm" headerIcon={<Layers size={16} aria-hidden="true" />} title={`Sidebar · ${active.label}`} subtitle={`Width: ${active.width}`}>
        <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--uxu-text-secondary)' }}>{active.note}</p>
      </Card>
    </div>
  );
};

export const TopHeaderAtomicDemo: React.FC = () => (
  <div className="uxu-doc-demo-wide">
    <div
      role="banner"
      aria-label="TopHeader preview"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        padding: '10px 14px', borderRadius: 12, border: '1px solid var(--uxu-border-subtle)',
        background: 'var(--uxu-bg-elevated)', flexWrap: 'wrap',
      }}
    >
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.82rem', color: 'var(--uxu-text-secondary)' }}>
        <Home size={14} aria-hidden="true" />
        <ChevronRight size={13} aria-hidden="true" />
        <span>Workspace</span>
        <ChevronRight size={13} aria-hidden="true" />
        <strong style={{ color: 'var(--uxu-text-primary)' }}>Analytics</strong>
      </div>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <Button size="sm" variant="tonal" leadingIcon={<Search size={14} aria-hidden="true" />}>Search ⌘K</Button>
        <Badge tone="primary" size="sm" pulse>2 alerts</Badge>
        <span aria-hidden="true" style={{ display: 'inline-flex', color: 'var(--uxu-text-secondary)' }}><Bell size={16} /></span>
        <span aria-hidden="true" style={{ display: 'inline-flex', color: 'var(--uxu-primary)' }}><Sparkles size={16} /></span>
      </div>
    </div>
  </div>
);
