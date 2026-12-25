import type { CSSProperties } from 'react';

export const osglSectionStyles = {
  requiredBadge: {
    marginLeft: 6,
  } satisfies CSSProperties,
  comparisonCard: {
    padding: 14,
    borderRadius: 12,
    background: 'var(--uxu-surface-tonal)',
    border: '1px solid var(--uxu-border-subtle)',
  } satisfies CSSProperties,
  comparisonHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 8,
  } satisfies CSSProperties,
  codePrimary: {
    fontWeight: 800,
    color: 'var(--uxu-primary)',
  } satisfies CSSProperties,
  codeDefault: {
    fontWeight: 800,
    color: 'var(--uxu-text-primary)',
  } satisfies CSSProperties,
  comparisonCopy: {
    margin: '8px 0 0',
    fontSize: '0.82rem',
    color: 'var(--uxu-text-secondary)',
    lineHeight: 1.55,
  } satisfies CSSProperties,
  fieldLabelSpaced: {
    marginBottom: 8,
  } satisfies CSSProperties,
  pillarsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  } satisfies CSSProperties,
  pillarCard: {
    padding: 14,
    borderRadius: 14,
    background: 'var(--uxu-surface-tonal)',
    border: '1px solid var(--uxu-border-subtle)',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  } satisfies CSSProperties,
  pillarHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  } satisfies CSSProperties,
  pillarTitle: {
    fontSize: '0.9rem',
  } satisfies CSSProperties,
  pillarSummary: {
    margin: 0,
    fontSize: '0.78rem',
    color: 'var(--uxu-text-secondary)',
    lineHeight: 1.5,
  } satisfies CSSProperties,
  pillarBullets: {
    margin: '4px 0 0',
    paddingLeft: 18,
    fontSize: '0.77rem',
    color: 'var(--uxu-text-primary)',
    lineHeight: 1.55,
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  } satisfies CSSProperties,
  badgeRow: {
    flexWrap: 'wrap',
    gap: 8,
  } satisfies CSSProperties,
  badgeIcon: {
    marginRight: 5,
  } satisfies CSSProperties,
} as const;
