import React, { useState } from 'react';
import { Activity, ShieldCheck, TrendingUp } from 'lucide-react';
import { GithubIcon } from '../../../components/brand/GithubIcon';
import { UXILogo } from '../../../components/brand/UXILogo';
import { Badge, GoogleIcon } from '../../../components/primitives';
import {
  DataTable,
  Pagination,
  SegmentedControl,
  StatCard,
  type DataTableColumn,
  type NativeTableVariant,
} from '../../../components/composites';
import type { GoogleIconStyle } from '../../../core/contracts/ThemeContract';

type StatToneChoice = 'primary' | 'success' | 'warning';

const STAT_PRESETS: Record<
  StatToneChoice,
  {
    label: string;
    value: string;
    delta: string;
    trend: 'up' | 'down';
    subtitle: string;
    sparklineData: number[];
    icon: React.ReactNode;
  }
> = {
  primary: {
    label: 'Aylık Yinelenen Gelir',
    value: '₺4.820.450',
    delta: '+18.4%',
    trend: 'up',
    subtitle: 'Son 30 günlük net büyüme',
    sparklineData: [32, 46, 41, 63, 71, 84, 96],
    icon: <TrendingUp size={17} />,
  },
  success: {
    label: 'Küresel SLA Uptime',
    value: '%99.99',
    delta: '+0.04%',
    trend: 'up',
    subtitle: 'İstanbul • Frankfurt • Tokyo',
    sparklineData: [96, 97, 98, 98, 99, 99, 100],
    icon: <ShieldCheck size={17} />,
  },
  warning: {
    label: 'Aktif İşlem Kuyruğu',
    value: '1.284 iş',
    delta: '-6.2%',
    trend: 'down',
    subtitle: 'Ortalama bekleme 140 ms',
    sparklineData: [88, 79, 82, 68, 61, 54, 49],
    icon: <Activity size={17} />,
  },
};

export const StatCardAtomicDemo: React.FC = () => {
  const [tone, setTone] = useState<StatToneChoice>('primary');
  const current = STAT_PRESETS[tone];

  return (
    <div className="uxu-doc-demo-stack">
      <SegmentedControl<StatToneChoice>
        size="sm"
        value={tone}
        onChange={setTone}
        options={[
          { value: 'primary', label: 'Primary' },
          { value: 'success', label: 'Success' },
          { value: 'warning', label: 'Warning' },
        ]}
      />
      <StatCard
        label={current.label}
        value={current.value}
        delta={current.delta}
        trend={current.trend}
        tone={tone}
        subtitle={current.subtitle}
        icon={current.icon}
        sparklineData={current.sparklineData}
      />
    </div>
  );
};

interface ServiceRow extends Record<string, unknown> {
  id: string;
  service: string;
  owner: string;
  latency: string;
  status: 'Healthy' | 'Scaling';
}

const SERVICE_ROWS: ServiceRow[] = [
  { id: '1', service: 'Auth-Gateway-Edge', owner: 'Ümit Uz', latency: '4.2 ms', status: 'Healthy' },
  { id: '2', service: 'SheetGL-Compute-Engine', owner: 'Deniz Kaya', latency: '8.1 ms', status: 'Healthy' },
  { id: '3', service: 'FileManGL-VFS-Sync', owner: 'Selin Yılmaz', latency: '11.4 ms', status: 'Scaling' },
  { id: '4', service: 'LiquidGlass-Shader-Cache', owner: 'Mert Can', latency: '2.9 ms', status: 'Healthy' },
];

const SERVICE_COLUMNS: DataTableColumn<ServiceRow>[] = [
  { key: 'service', header: 'Servis', sortable: true },
  { key: 'owner', header: 'Sorumlu', sortable: true },
  { key: 'latency', header: 'Gecikme', sortable: true, align: 'right' },
  {
    key: 'status',
    header: 'Durum',
    align: 'right',
    render: (row) => (
      <Badge tone={row.status === 'Healthy' ? 'success' : 'warning'} size="xs">
        {row.status}
      </Badge>
    ),
  },
];

export const DataTableAtomicDemo: React.FC = () => {
  const [variant, setVariant] = useState<NativeTableVariant>('striped');
  const [page, setPage] = useState(1);

  return (
    <div className="uxu-doc-demo-wide">
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <SegmentedControl<NativeTableVariant>
          size="sm"
          value={variant}
          onChange={setVariant}
          options={[
            { value: 'default', label: 'Default' },
            { value: 'striped', label: 'Striped' },
            { value: 'bordered', label: 'Bordered' },
            { value: 'minimal', label: 'Minimal' },
          ]}
        />
      </div>
      <DataTable<ServiceRow>
        rowKey="id"
        variant={variant}
        size="sm"
        selectable
        data={SERVICE_ROWS}
        columns={SERVICE_COLUMNS}
      />
      <Pagination
        page={page}
        totalPages={5}
        totalItems={48}
        pageSize={10}
        onPageChange={setPage}
      />
    </div>
  );
};

const ICON_NAMES = [
  'dashboard',
  'auto_awesome',
  'palette',
  'bolt',
  'settings',
  'shield',
];

export const IconsAtomicDemo: React.FC = () => {
  const [iconStyle, setIconStyle] = useState<GoogleIconStyle>('rounded');

  return (
    <div className="uxu-doc-demo-stack">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          padding: 16,
          borderRadius: 12,
          border: '1px solid var(--uxu-border-subtle)',
          background: 'var(--uxu-surface-tonal)',
        }}
      >
        <UXILogo size={40} glow />
        <UXILogo size={40} variant="svg" />
        <GithubIcon size={28} />
      </div>

      <SegmentedControl<GoogleIconStyle>
        size="sm"
        value={iconStyle}
        onChange={setIconStyle}
        options={[
          { value: 'rounded', label: 'Rounded' },
          { value: 'outlined', label: 'Outlined' },
          { value: 'sharp', label: 'Sharp' },
        ]}
      />

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          padding: 16,
          borderRadius: 12,
          border: '1px solid var(--uxu-border-subtle)',
          background: 'var(--uxu-surface-glass)',
        }}
      >
        {ICON_NAMES.map((name) => (
          <div
            key={name}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <GoogleIcon name={name} iconStyle={iconStyle} size={24} tone="primary" />
            <span style={{ fontSize: '0.68rem', color: 'var(--uxu-text-muted)' }}>
              {name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
