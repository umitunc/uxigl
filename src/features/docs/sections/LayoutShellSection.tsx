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
    descTr: 'Klasik ikon + etiketli sabit sol menü (masaüstü varsayılanı).',
    descEn: 'Classic icon + label fixed sidebar (desktop default).',
    widthLabel: '256px',
  },
  {
    id: 'mini-rail',
    label: 'Mini Rail',
    descTr: 'Yüksek içerik alanı için yalnızca ikonlardan oluşan dar ray.',
    descEn: 'Compact icon-only rail maximizing content canvas width.',
    widthLabel: '72px',
  },
  {
    id: 'dual-column',
    label: 'Dual Column',
    descTr: 'Sol modül rayı + sağ alt kategori listesi içeren iki kademeli menü.',
    descEn: 'Two-tier navigation with module rail and nested category panel.',
    widthLabel: '64px + 220px',
  },
  {
    id: 'drawer',
    label: 'Drawer',
    descTr: 'Mobil ve tablet görünümünde kayarak açılan katmanlı çekmece.',
    descEn: 'Overlay slide-over drawer designed for tablet and mobile viewports.',
    widthLabel: 'Overlay 280px',
  },
  {
    id: 'stacked-vertical',
    label: 'Stacked',
    descTr: 'Üst üste ikon ve kısa etiket gösteren kompakt dikey gezinme.',
    descEn: 'Vertical icon-above-label navigation for dense tool workspaces.',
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
        title={
          isTR
            ? 'CSS Yerleşim & Dikey Akış Sınıfları'
            : 'CSS Layout & Vertical Flow Classes'
        }
        subtitle={
          isTR
            ? 'Duyarlı ve tek sütunlu yerleşimler için yerleşik CSS sınıfları'
            : 'Built-in CSS utility classes for responsive single-column layouts'
        }
        headerIcon={<Layout size={19} aria-hidden="true" />}
      >
        <div className="uxu-props-table-scroll">
          <table className="uxu-props-table">
            <thead>
              <tr>
                <th>{isTR ? 'CSS Sınıfı' : 'CSS Class'}</th>
                <th>{isTR ? 'Davranış' : 'Behavior'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code className="uxu-prop-name">.uxu-app-frame</code></td>
                <td>{isTR ? 'Sidebar + TopHeader + Viewport tam ekran iskeleti.' : 'Full-screen shell with Sidebar + TopHeader + Viewport.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">.uxu-stack-md</code></td>
                <td>{isTR ? 'Dikey bileşenler arasında 14px boşluk.' : '14px vertical stack spacing.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">.uxu-stack-sm</code></td>
                <td>{isTR ? 'Kompakt dikey bileşenler arasında 8px boşluk.' : '8px compact vertical stack spacing.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">.uxu-stage-row</code></td>
                <td>{isTR ? 'Buton ve rozetler için sarmalanan yatay satır.' : 'Wrapping flex row for buttons and badges.'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      <Card
        id="doc-sec-sidebar-live"
        variant="glass"
        title={
          isTR
            ? '5 Modlu <Sidebar /> Varyant Seçici'
            : '5-Variant <Sidebar /> Preview'
        }
        subtitle={
          isTR
            ? 'standard • mini-rail • dual-column • drawer • stacked-vertical'
            : 'standard • mini-rail • dual-column • drawer • stacked-vertical'
        }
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
        title={
          isTR
            ? '<Sidebar /> & <TopHeader /> Kurulum Kodu'
            : '<Sidebar /> & <TopHeader /> Setup Code'
        }
        subtitle={
          isTR
            ? 'Üstteki varyantı `variant` prop’u ile uygulayın'
            : 'Apply the selected mode via the `variant` prop'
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
