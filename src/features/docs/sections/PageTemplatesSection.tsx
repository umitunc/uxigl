import React from 'react';
import { FileCode2, Layers } from 'lucide-react';
import { Badge, Button } from '../../../components/primitives';
import { Card } from '../../../components/composites';
import {
  PageTemplatesShowcaseView,
  type PageTemplateId,
} from '../../showcase/PageTemplatesShowcaseView';

export interface PageTemplatesSectionProps {
  isTR: boolean;
  activeTemplate: PageTemplateId;
  onTemplateChange: (tpl: PageTemplateId) => void;
}

const TEMPLATE_ITEMS: Array<{ id: PageTemplateId; labelTr: string; labelEn: string }> = [
  { id: 'page-login', labelTr: 'Giriş (Login)', labelEn: 'Login' },
  { id: 'page-register', labelTr: 'Kayıt & 2FA', labelEn: 'Register & 2FA' },
  { id: 'page-pricing', labelTr: 'Fiyatlandırma', labelEn: 'Pricing' },
  { id: 'page-profile', labelTr: 'Profil', labelEn: 'Profile' },
  { id: 'page-invoice', labelTr: 'Fatura', labelEn: 'Invoice' },
  { id: 'page-kanban', labelTr: 'Kanban', labelEn: 'Kanban' },
  { id: 'page-status', labelTr: 'Durum', labelEn: 'Status' },
  { id: 'page-settings', labelTr: 'Ayarlar', labelEn: 'Settings' },
];

const FULL_APP_TEMPLATES = [
  {
    name: 'EnterpriseGLTemplate',
    subtitleTr: 'Analitik & Telemetri Panosu',
    subtitleEn: 'Analytics & Telemetry Cockpit',
    descTr: 'KPI, grafik ve veri tablosu odaklı yönetim ekranı.',
    descEn: 'KPI, chart, and table dashboard layout.',
  },
  {
    name: 'FlowGLTemplate',
    subtitleTr: 'İş Akışı Çalışma Alanı',
    subtitleEn: 'Workflow Workspace',
    descTr: 'Görev akışları, ekip ve zaman çizelgesi şablonu.',
    descEn: 'Tasks, teams, and timeline template.',
  },
  {
    name: 'CargoGLTemplate',
    subtitleTr: 'Lojistik & Filo',
    subtitleEn: 'Logistics & Fleet',
    descTr: 'Sevkiyat takibi, rota ve depo operasyonları.',
    descEn: 'Shipments, routing, and warehouse ops.',
  },
  {
    name: 'SynthGLTemplate',
    subtitleTr: 'AI & Medya Stüdyosu',
    subtitleEn: 'AI & Media Studio',
    descTr: 'Koyu cam yüzeyli yaratıcı kontrol alanı.',
    descEn: 'Dark glass creative control workspace.',
  },
  {
    name: 'OSGLTemplate / OSWorkspaceShell',
    subtitleTr: 'Masaüstü İşletim Sistemi Kabuğu',
    subtitleEn: 'Desktop OS Shell',
    descTr: 'Pencere yöneticisi, Dock, widget’lar ve WebGL duvar kağıtları.',
    descEn: 'Window manager, Dock, widgets, and WebGL wallpapers.',
  },
  {
    name: 'TesseraGLTemplate',
    subtitleTr: 'SaaS Proje Merkezi',
    subtitleEn: 'SaaS Project Hub',
    descTr: 'İkon rayı, proje listesi ve aktivite akışı.',
    descEn: 'Icon rail, projects list, and activity feed.',
  },
];

export const PageTemplatesSection: React.FC<PageTemplatesSectionProps> = ({
  isTR,
  activeTemplate,
  onTemplateChange,
}) => {
  return (
    <div className="uxu-stack-md">
      <Card
        variant="glass"
        padding="md"
        eyebrow={isTR ? 'BÖLÜM 6 • ŞABLONLAR' : 'CHAPTER 6 • TEMPLATES'}
        title={isTR ? '8 Hazır Sayfa Şablonu' : '8 Ready Page Templates'}
        subtitle={
          isTR
            ? 'Bir şablon seçerek canlı önizlemeyi inceleyin.'
            : 'Pick any template below to inspect live.'
        }
        headerIcon={<FileCode2 size={19} aria-hidden="true" />}
      >
        <div className="uxu-stage-row" style={{ flexWrap: 'wrap', gap: 6 }}>
          {TEMPLATE_ITEMS.map((tpl) => (
            <Button
              key={tpl.id}
              variant={activeTemplate === tpl.id ? 'filled' : 'tonal'}
              size="xs"
              onClick={() => onTemplateChange(tpl.id)}
            >
              {isTR ? tpl.labelTr : tpl.labelEn}
            </Button>
          ))}
        </div>
      </Card>

      <div id="doc-tpl-stage">
        <PageTemplatesShowcaseView
          activePageId={activeTemplate}
          onPageChange={onTemplateChange}
        />
      </div>

      <Card
        id="doc-sec-app-templates"
        variant="glass"
        padding="md"
        eyebrow={isTR ? 'TAM UYGULAMA ŞABLONLARI' : 'FULL APP TEMPLATES'}
        title={isTR ? '6 Uygulama Kabuğu' : '6 Full App Shells'}
        subtitle="import { OSGLTemplate, TesseraGLTemplate } from 'truncgil-uxigl'"
        headerIcon={<Layers size={19} aria-hidden="true" />}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {FULL_APP_TEMPLATES.map((app) => (
            <div
              key={app.name}
              style={{
                padding: 12,
                borderRadius: 12,
                background: 'var(--uxu-surface-tonal)',
                border: '1px solid var(--uxu-border-subtle)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <code style={{ fontWeight: 800, fontSize: '0.8rem', color: 'var(--uxu-primary)' }}>
                  {app.name}
                </code>
                <Badge tone="primary" size="xs">Template</Badge>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', marginTop: 6 }}>
                {isTR ? app.subtitleTr : app.subtitleEn}
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.76rem', color: 'var(--uxu-text-secondary)' }}>
                {isTR ? app.descTr : app.descEn}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
