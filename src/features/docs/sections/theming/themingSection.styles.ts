import type { CSSProperties } from 'react';

export interface DesignTypeDescriptor {
  name: string;
  badge: string;
  variant: 'glass' | 'tonal' | 'elevated';
  descTr: string;
  descEn: string;
}

export const DESIGN_TYPES: readonly DesignTypeDescriptor[] = [
  {
    name: 'Liquid Glass',
    badge: 'Apple / Spatial',
    variant: 'glass',
    descTr:
      'Yarı saydam buzlu cam yüzeyler, backdrop-filter blur ve yumuşak iç ışık yansımaları.',
    descEn:
      'Translucent frosted glass surfaces, backdrop-filter blur, and subtle inner highlights.',
  },
  {
    name: 'Dynamic Tonal',
    badge: 'Material You / M3',
    variant: 'tonal',
    descTr:
      'Tohum renkten türetilen yüksek kontrastlı tonal yüzey katmanları ve net sınırlar.',
    descEn:
      'Seed-derived high-contrast tonal surface layers with crisp elevation hierarchy.',
  },
  {
    name: 'Hybrid Fusion',
    badge: 'uxiGL Sentezi',
    variant: 'elevated',
    descTr:
      'Liquid Glass derinliği ile Material You tonal erişilebilirliğini birleştiren varsayılan yaklaşım.',
    descEn:
      'Signature blend combining Liquid Glass depth with Material You tonal accessibility.',
  },
];

export const BRAND_HEX_SWATCHES: readonly string[] = [
  '#6366F1',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#EF4444',
];

export const themingSectionStyles = {
  designTypesGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  } satisfies CSSProperties,
  designTypeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  } satisfies CSSProperties,
  designTypeTitle: {
    fontSize: '0.9rem',
  } satisfies CSSProperties,
  designTypeDesc: {
    margin: 0,
    fontSize: '0.78rem',
    color: 'var(--uxu-text-secondary)',
    lineHeight: 1.5,
  } satisfies CSSProperties,
  fieldLabel: {
    marginBottom: 6,
  } satisfies CSSProperties,
  hexLabelRow: {
    marginBottom: 6,
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  } satisfies CSSProperties,
  swatchRow: {
    flexWrap: 'wrap',
    gap: 6,
  } satisfies CSSProperties,
} as const;

export function getSwatchButtonStyle(hex: string, active: boolean): CSSProperties {
  return {
    width: 28,
    height: 28,
    borderRadius: 8,
    background: hex,
    border: active ? '2px solid var(--uxu-text-primary)' : '1px solid transparent',
    cursor: 'pointer',
  };
}
