import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Chip,
  Progress,
  Skeleton,
} from '../../../components/primitives';
import { SegmentedControl } from '../../../components/composites';

export const BadgeAtomicDemo: React.FC = () => {
  const [variant, setVariant] = useState<'tonal' | 'filled' | 'glass' | 'outlined'>('tonal');
  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
      <SegmentedControl<'tonal' | 'filled' | 'glass' | 'outlined'>
        value={variant}
        onChange={setVariant}
        aria-label="Badge variant"
        options={[
          { value: 'tonal', label: 'Tonal' },
          { value: 'filled', label: 'Filled' },
          { value: 'glass', label: 'Glass' },
          { value: 'outlined', label: 'Outlined' },
        ]}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        <Badge variant={variant} tone="primary" pulse>Live</Badge>
        <Badge variant={variant} tone="success">Active</Badge>
        <Badge variant={variant} tone="warning">Pending</Badge>
        <Badge variant={variant} tone="danger">Error</Badge>
      </div>
    </div>
  );
};

const CHIP_TAGS = ['Glass', 'Tonal', 'A11y', 'Tokens'] as const;

export const ChipAtomicDemo: React.FC = () => {
  const [selected, setSelected] = useState<string[]>(['Glass', 'A11y']);
  const toggle = (tag: string) =>
    setSelected((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
        {CHIP_TAGS.map((tag) => (
          <Chip
            key={tag}
            selected={selected.includes(tag)}
            leadingIcon={tag === 'Glass' ? <Sparkles size={13} aria-hidden="true" /> : undefined}
            onClick={() => toggle(tag)}
          >
            {tag}
          </Chip>
        ))}
      </div>
      <span style={{ fontSize: '0.8rem', color: 'var(--uxu-text-secondary)' }}>
        Selected: <strong style={{ color: 'var(--uxu-text-primary)' }}>{selected.join(', ') || 'None'}</strong>
      </span>
    </div>
  );
};

export const AvatarAtomicDemo: React.FC = () => {
  const [shape, setShape] = useState<'squircle' | 'circle'>('squircle');
  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: 'center' }}>
      <SegmentedControl<'squircle' | 'circle'>
        value={shape}
        onChange={setShape}
        aria-label="Avatar shape"
        options={[
          { value: 'squircle', label: 'Squircle' },
          { value: 'circle', label: 'Circle' },
        ]}
      />
      <AvatarGroup max={4} size="md" shape={shape}>
        <Avatar name="Ada Lovelace" tone="primary" status="online" shape={shape} />
        <Avatar name="Alan Turing" tone="info" status="away" shape={shape} />
        <Avatar name="Grace Hopper" tone="success" status="busy" shape={shape} />
        <Avatar name="Linus Torvalds" tone="warning" status="offline" shape={shape} />
        <Avatar name="Margaret Hamilton" tone="secondary" shape={shape} />
      </AvatarGroup>
    </div>
  );
};

export const ProgressAtomicDemo: React.FC = () => {
  const [variant, setVariant] = useState<'linear' | 'circular'>('linear');
  return (
    <div className="uxu-doc-demo-stack" style={{ alignItems: variant === 'circular' ? 'center' : 'stretch' }}>
      <div style={{ alignSelf: 'center' }}>
        <SegmentedControl<'linear' | 'circular'>
          value={variant}
          onChange={setVariant}
          aria-label="Progress variant"
          options={[
            { value: 'linear', label: 'Linear' },
            { value: 'circular', label: 'Circular' },
          ]}
        />
      </div>
      <Progress
        variant={variant}
        value={72}
        tone="primary"
        label={variant === 'linear' ? 'Uploading assets' : undefined}
        showValue
      />
    </div>
  );
};

export const SkeletonAtomicDemo: React.FC = () => {
  const [animated, setAnimated] = useState<'on' | 'off'>('on');
  return (
    <div className="uxu-doc-demo-stack">
      <div style={{ alignSelf: 'center' }}>
        <SegmentedControl<'on' | 'off'>
          value={animated}
          onChange={setAnimated}
          aria-label="Skeleton shimmer"
          options={[
            { value: 'on', label: 'Shimmer On' },
            { value: 'off', label: 'Static' },
          ]}
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, borderRadius: 12, border: '1px solid var(--uxu-border-subtle)', background: 'var(--uxu-bg-elevated)' }}>
        <Skeleton variant="circular" width={40} height={40} animated={animated === 'on'} />
        <Skeleton variant="text" width="60%" height={14} animated={animated === 'on'} />
        <Skeleton variant="text" width="88%" height={12} animated={animated === 'on'} />
        <Skeleton variant="squircle" width="100%" height={44} animated={animated === 'on'} />
      </div>
    </div>
  );
};
