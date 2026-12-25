import React, { useState } from 'react';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { Badge, Button, Input, Switch } from '../../../../components/primitives';
import { Card } from '../../../../components/composites';
import { useOptionalToast } from '../../../../providers/ToastProvider';
import { DocsCodeBox } from '../../components/DocsCodeBox';
import { QUICK_START_COMPONENT_SNIPPET } from '../../data/gettingStartedSnippets';

export interface LiveStarterCardProps {
  isTR: boolean;
}

export const LiveStarterCard: React.FC<LiveStarterCardProps> = ({ isTR }) => {
  const toast = useOptionalToast();
  const [demoEmail, setDemoEmail] = useState('mimar@uxigl.dev');
  const [demoPass, setDemoPass] = useState('••••••••••••');
  const [demoRemember, setDemoRemember] = useState(true);

  return (
    <Card
      variant="glass"
      padding="md"
      eyebrow={isTR ? 'ADIM 3 • CANLI İLK ÖRNEK' : 'STEP 3 • LIVE STARTER'}
      title={
        isTR
          ? 'Canlı Başlangıç Örneği: Önce Dene, Sonra Kodu İncele'
          : 'Live Quick Start: Try Live & Inspect Code'
      }
      subtitle={
        isTR
          ? 'Üstteki interaktif kart, alttaki TSX kodunun birebir çalışan çıktısıdır'
          : 'The interactive card above is the live output of the TSX code below'
      }
    >
      <div className="uxu-stack-md" id="doc-sec-live-starter">
        <Card
          variant="glass"
          title="uxiGL Çalışma Alanına Bağlan"
          subtitle="Liquid Glass Cam Yüzeyi × Dinamik Tonal Kontroller"
          headerAction={
            <Badge tone="success" pulse>
              Hazır
            </Badge>
          }
        >
          <div className="uxu-stack-md">
            <Input
              label="Kurumsal E-Posta"
              value={demoEmail}
              onChange={setDemoEmail}
              leadingIcon={<Mail size={16} />}
              clearable
            />
            <Input
              label="Erişim Anahtarı"
              type="password"
              value={demoPass}
              onChange={setDemoPass}
              leadingIcon={<Lock size={16} />}
            />
            <Switch
              label="Oturumu Açık Tut ve Tema Tercihlerini Eşitle"
              value={demoRemember}
              onChange={setDemoRemember}
              tone="primary"
            />
            <Button
              variant="filled"
              fullWidth
              leadingIcon={<Sparkles size={16} />}
              onClick={() =>
                toast?.notify({
                  title: isTR ? 'Bağlantı Kuruldu' : 'Connected',
                  description: `${isTR ? 'Hoş geldiniz' : 'Welcome'}, ${demoEmail}`,
                  tone: 'success',
                })
              }
            >
              {isTR ? 'Çalışma Alanını Başlat' : 'Launch Workspace'}
            </Button>
          </div>
        </Card>
        <DocsCodeBox
          title="QuickWorkspaceCard.tsx"
          code={QUICK_START_COMPONENT_SNIPPET}
          isTR={isTR}
        />
      </div>
    </Card>
  );
};

