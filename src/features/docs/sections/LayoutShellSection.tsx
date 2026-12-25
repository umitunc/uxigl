import React, { useState } from 'react';
import { Code2, Layout, PanelLeft } from 'lucide-react';
import { Badge } from '../../../components/primitives';
import { Card, SegmentedControl } from '../../../components/composites';
import { DocsCodeBox } from '../components/DocsCodeBox';
import { LAYOUT_SHELL_SNIPPET } from '../data/gettingStartedSnippets';

export interface LayoutShellSectionProps {
  isTR: boolean;
}

type SidebarVariantId =
  | 'standard'
  | 'mini-rail'
  | 'dual-column'
  | 'drawer'
  | 'stacked-vertical';

const SIDEBAR_VARIANTS: Array<{
  id: SidebarVariantId;
  label: string;
  descTr: string;
  descEn: string;
  widthLabel: string;
}> = [
  {
    id: 'standard',
    label: 'Standard',
    descTr: 'İkon + etiketli sabit sol menü.',
    descEn: 'Fixed sidebar with icons and labels.',
    widthLabel: '256px',
  },
  {
    id: 'mini-rail',
    label: 'Mini Rail',
    descTr: 'Geniş içerik alanı için dar ikon rayı.',
    descEn: 'Compact icon-only rail for wide canvases.',
    widthLabel: '72px',
  },
  {
    id: 'dual-column',
    label: 'Dual Column',
    descTr: 'Modül rayı + alt kategori paneli.',
    descEn: 'Module rail plus nested category panel.',
    widthLabel: '64px + 220px',
  },
  {
    id: 'drawer',
    label: 'Drawer',
    descTr: 'Mobil/tablet için kayan çekmece.',
    descEn: 'Slide-over drawer for mobile and tablet.',
    widthLabel: 'Overlay 280px',
  },
  {
    id: 'stacked-vertical',
    label: 'Stacked',
    descTr: 'Üst üste ikon ve kısa etiketli ray.',
    descEn: 'Stacked icon-above-label compact rail.',
    widthLabel: '92px',
  },
];

export const LayoutShellSection: React.FC<LayoutShellSectionProps> = ({
  isTR,
}) => {
  const [variant, setVariant] = useState<SidebarVariantId>('standard');
  const active =
    SIDEBAR_VARIANTS.find((v) => v.id === variant) ?? SIDEBAR_VARIANTS[0];

  return (
    <div className="uxu-stack-md">
      <Card
        id="doc-sec-grid-classes"
        variant="glass"
        title={isTR ? 'CSS Yerleşim Sınıfları' : 'CSS Layout Utilities'}
        subtitle={
          isTR
            ? 'Tek sütunlu dikey akış ve iskelet sınıfları.'
            : 'Single-column vertical flow and shell helpers.'
        }
        headerIcon={<Layout size={19} aria-hidden="true" />}
      >
        <div className="uxu-props-table-scroll">
          <table className="uxu-props-table">
            <thead>
              <tr>
                <th>{isTR ? 'Sınıf' : 'Class'}</th>
                <th>{isTR ? 'Davranış' : 'Behavior'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code className="uxu-prop-name">.uxu-app-frame</code></td>
                <td>{isTR ? 'Sidebar + TopHeader + Viewport iskeleti.' : 'Sidebar + TopHeader + Viewport frame.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">.uxu-stack-md</code></td>
                <td>{isTR ? '14px dikey boşluklu akış.' : '14px vertical stack spacing.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">.uxu-stack-sm</code></td>
                <td>{isTR ? '8px kompakt dikey akış.' : '8px compact vertical stack.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">.uxu-stage-row</code></td>
                <td>{isTR ? 'Sarmalanan yatay buton/rozet satırı.' : 'Wrapping flex row for buttons and badges.'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        id="doc-sec-sidebar-live"
        variant="glass"
        title={isTR ? '5 Modlu <Sidebar />' : '5-Mode <Sidebar />'}
        subtitle="standard • mini-rail • dual-column • drawer • stacked-vertical"
        headerIcon={<PanelLeft size={19} aria-hidden="true" />}
      >
        <div className="uxu-stack-md">
          <SegmentedControl<SidebarVariantId>
            label={isTR ? 'Sidebar Varyantı' : 'Sidebar Variant'}
            aria-label={isTR ? 'Sidebar Varyantı' : 'Sidebar Variant'}
            value={variant}
            onChange={setVariant}
            size="sm"
            fullWidth
            options={SIDEBAR_VARIANTS.map((v) => ({
              value: v.id,
              label: v.label,
            }))}
          />
          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'var(--uxu-surface-tonal)',
              border: '1px solid var(--uxu-border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <code style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--uxu-primary)' }}>
                {`variant="${active.id}"`}
              </code>
              <Badge tone="primary" size="xs">{active.widthLabel}</Badge>
            </div>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--uxu-text-secondary)', lineHeight: 1.5 }}>
              {isTR ? active.descTr : active.descEn}
            </p>
          </div>
        </div>
      </Card>

      <Card
        id="doc-sec-sidebar-code"
        variant="tonal"
        title={isTR ? 'Kabuk Kurulum Kodu' : 'Shell Setup Code'}
        subtitle={
          isTR
            ? 'Seçilen modu `variant` prop’u ile geçin.'
            : 'Pass the chosen mode via the `variant` prop.'
        }
        headerIcon={<Code2 size={19} aria-hidden="true" />}
      >
        <DocsCodeBox
          title="EnterpriseLayout.tsx"
          code={LAYOUT_SHELL_SNIPPET}
          isTR={isTR}
        />
      </Card>
    </div>
  );
};
