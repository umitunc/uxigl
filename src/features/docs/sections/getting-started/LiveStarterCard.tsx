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
      eyebrow={isTR ? 'ADIM 3 • CANLI ÖRNEK' : 'STEP 3 • LIVE STARTER'}
      title={isTR ? '3. İlk Bileşen Örneği' : '3. First Component'}
      subtitle={
        isTR
          ? 'Canlı önizleme ve karşılık gelen TSX kodu.'
          : 'Interactive preview with its exact TSX snippet.'
      }
    >
      <div className="uxu-stack-md" id="doc-sec-live-starter">
        <Card
          variant="glass"
          title={isTR ? 'Çalışma Alanına Bağlan' : 'Connect to Workspace'}
          subtitle={isTR ? 'Liquid Glass × Dinamik Tonal' : 'Liquid Glass × Dynamic Tonal'}
          headerAction={
            <Badge tone="success" pulse>
              {isTR ? 'Hazır' : 'Ready'}
            </Badge>
          }
        >
          <div className="uxu-stack-md">
            <Input
              label={isTR ? 'Kurumsal E-Posta' : 'Work Email'}
              value={demoEmail}
              onChange={setDemoEmail}
              leadingIcon={<Mail size={16} aria-hidden="true" />}
              clearable
            />
            <Input
              label={isTR ? 'Erişim Anahtarı' : 'Access Key'}
              type="password"
              value={demoPass}
              onChange={setDemoPass}
              leadingIcon={<Lock size={16} aria-hidden="true" />}
            />
            <Switch
              label={isTR ? 'Oturumu açık tut' : 'Keep me signed in'}
              value={demoRemember}
              onChange={setDemoRemember}
              tone="primary"
            />
            <Button
              variant="filled"
              fullWidth
              leadingIcon={<Sparkles size={16} aria-hidden="true" />}
              onClick={() =>
                toast?.notify({
                  title: isTR ? 'Bağlantı Kuruldu' : 'Connected',
                  description: `${isTR ? 'Hoş geldiniz' : 'Welcome'}, ${demoEmail}`,
                  tone: 'success',
                })
              }
            >
              {isTR ? 'Başlat' : 'Launch'}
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
