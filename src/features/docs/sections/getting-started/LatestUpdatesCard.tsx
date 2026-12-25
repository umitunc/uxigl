import React from 'react';
import { Card } from '../../../../components/composites';

export interface LatestUpdatesCardProps {
  isTR: boolean;
}

export const LatestUpdatesCard: React.FC<LatestUpdatesCardProps> = ({ isTR }) => {
  const items = [
    {
      title: isTR ? 'Route-Bazlı Lazy Code-Splitting (−93%)' : 'Route-Based Lazy Code-Splitting (−93%)',
      desc: isTR
        ? 'Merkezi demoRegistry + React.lazy ile ilk açılış JS paketi 1.33 MB → 91 KB’a indi; 100+ demoda bile sabit başlangıç hızı.'
        : 'Centralized demoRegistry + React.lazy cuts initial JS from 1.33 MB to 91 KB, keeping startup speed constant at 100+ demos.',
    },
    {
      title: isTR ? 'Seçici UI Registry CLI (19 Ekran · 107 Blok)' : 'Selective UI Registry CLI (19 Screens · 107 Blocks)',
      desc: isTR
        ? 'npx truncgil-uxigl add screen:skillora veya block:nuvesta-filter-rail ile yalnızca seçtiğiniz arayüzleri projeye kopyalayın.'
        : 'Copy only the screens or atomic blocks you need via npx truncgil-uxigl add screen:skillora or block:nuvesta-filter-rail.',
    },
    {
      title: isTR ? 'OSGL Masaüstü & Widget’lar' : 'OSGL Desktop & Widgets',
      desc: isTR
        ? 'Sürüklenebilir pencereler, TimeFlow, Todo ve verimlilik widget’ları ile macOS benzeri kabuk.'
        : 'Draggable windows, TimeFlow, Todo, and productivity widgets in a desktop shell.',
    },
    {
      title: isTR ? 'Tema Stüdyosu Çekmecesi' : 'Theme Studio Drawer',
      desc: isTR
        ? 'Sürüklenebilir/boyutlandırılabilir canlı tema editörü ve tek tıkla CSS/JSON dışa aktarım.'
        : 'Draggable/resizable live theme editor with one-click CSS/JSON export.',
    },
    {
      title: isTR ? 'Takvim & Mesajlaşma' : 'Calendar & Messenger',
      desc: isTR
        ? '4 görünümlü sürükle-bırak takvim ve SOLID mimarili kurumsal sohbet modülü.'
        : '4-view drag-and-drop calendar and SOLID-architected enterprise chat module.',
    },
    {
      title: isTR ? '6 Tam Uygulama Şablonu' : '6 Full App Templates',
      desc: isTR
        ? 'EnterpriseGL, FlowGL, CargoGL, SynthGL, OSGL ve TesseraGL hazır şablonları.'
        : 'Ready-made EnterpriseGL, FlowGL, CargoGL, SynthGL, OSGL, and TesseraGL apps.',
    },
  ];

  return (
    <Card
      id="doc-sec-osgl-features"
      variant="glass"
      padding="md"
      eyebrow={isTR ? 'PLATFORM YETENEKLERİ • MİMARİ' : 'PLATFORM CAPABILITIES • ARCHITECTURE'}
      title={
        isTR
          ? 'Temel Yetenekler: Lazy Registry, Seçici CLI, OSGL & Tema Stüdyosu'
          : 'Core Capabilities: Lazy Registry, Selective CLI, OSGL & Theme Studio'
      }
      subtitle={
        isTR
          ? 'Route-bazlı code-splitting, 19 ekran / 107 atomik blok seçici CLI kurulumu, OSGL masaüstü widget’ları ve canlı tema stüdyosu.'
          : 'Route-based code splitting, 19-screen / 107-block selective CLI installer, OSGL desktop widgets, and live Theme Studio.'
      }
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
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
                margin: '6px 0 0',
                fontSize: '0.78rem',
                color: 'var(--uxu-text-secondary)',
                lineHeight: 1.5,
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

