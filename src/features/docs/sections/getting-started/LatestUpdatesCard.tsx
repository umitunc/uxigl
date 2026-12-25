import React from 'react';
import { Card } from '../../../../components/composites';

export interface LatestUpdatesCardProps {
  isTR: boolean;
}

export const LatestUpdatesCard: React.FC<LatestUpdatesCardProps> = ({ isTR }) => {
  const items = [
    {
      title: isTR ? 'Lazy Code-Splitting (−93%)' : 'Lazy Code-Splitting (−93%)',
      desc: isTR
        ? 'İlk JS yükü 1.33 MB → 91 KB; her demo ayrı chunk.'
        : 'Initial JS drops from 1.33 MB to 91 KB via per-demo chunks.',
    },
    {
      title: isTR ? 'Seçici CLI (19 Ekran · 107 Blok)' : 'Selective CLI (19 Screens · 107 Blocks)',
      desc: isTR
        ? 'Yalnızca seçtiğiniz ekran veya bloğu projeye kopyalayın.'
        : 'Copy only the screens or atomic blocks your app needs.',
    },
    {
      title: isTR ? 'OSGL Masaüstü & Widget’lar' : 'OSGL Desktop & Widgets',
      desc: isTR
        ? 'Pencere yöneticisi, Dock ve verimlilik widget’ları.'
        : 'Window manager, Dock, and productivity widgets.',
    },
    {
      title: isTR ? 'Tema Stüdyosu' : 'Theme Studio',
      desc: isTR
        ? 'Canlı token editörü ve tek tıkla CSS/JSON dışa aktarım.'
        : 'Live token editor with one-click CSS/JSON export.',
    },
    {
      title: isTR ? 'Takvim & Mesajlaşma' : 'Calendar & Messenger',
      desc: isTR
        ? '4 görünümlü takvim ve modüler kurumsal sohbet.'
        : '4-view calendar and modular enterprise chat.',
    },
    {
      title: isTR ? '6 Uygulama Şablonu' : '6 Full App Templates',
      desc: isTR
        ? 'EnterpriseGL, FlowGL, CargoGL, SynthGL, OSGL, TesseraGL.'
        : 'EnterpriseGL, FlowGL, CargoGL, SynthGL, OSGL, TesseraGL.',
    },
  ];

  return (
    <Card
      id="doc-sec-osgl-features"
      variant="glass"
      padding="md"
      eyebrow={isTR ? 'PLATFORM YETENEKLERİ' : 'CAPABILITIES'}
      title={isTR ? 'Temel Yetenekler' : 'Core Capabilities'}
      subtitle={
        isTR
          ? 'Performans, seçici CLI, OSGL masaüstü ve canlı tema motoru.'
          : 'Lazy chunks, selective CLI, OSGL desktop, and live theming.'
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {items.map((item) => (
          <div
            key={item.title}
            style={{
              padding: 12,
              borderRadius: 12,
              background: 'var(--uxu-surface-tonal)',
              border: '1px solid var(--uxu-border-subtle)',
            }}
          >
            <strong style={{ fontSize: '0.86rem' }}>{item.title}</strong>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: '0.78rem',
                color: 'var(--uxu-text-secondary)',
                lineHeight: 1.45,
              }}
            >
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </Card>
  );
};
