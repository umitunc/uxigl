import React from 'react';
import { Code2, Terminal } from 'lucide-react';
import { Card } from '../../../../components/composites';
import { DocsCodeBox } from '../../components/DocsCodeBox';
import {
  INSTALL_SNIPPET,
  PROVIDER_SETUP_SNIPPET,
} from '../../data/gettingStartedSnippets';

export interface InstallAndProviderCardsProps {
  isTR: boolean;
}

export const InstallAndProviderCards: React.FC<InstallAndProviderCardsProps> = ({
  isTR,
}) => (
  <div className="uxu-stack-md" id="doc-sec-install">
    <Card
      variant="glass"
      title={
        isTR
          ? 'Adım 1: Paket Kurulumu & CLI Başlatma'
          : 'Step 1: Package Install & CLI Init'
      }
      subtitle={
        isTR
          ? 'SheetGL, FileManGL ve tüm tema motoru tek pakette'
          : 'SheetGL, FileManGL, and full theme engine in one package'
      }
      headerIcon={<Terminal size={19} />}
    >
      <DocsCodeBox
        title="Terminal — npm / pnpm / yarn"
        code={INSTALL_SNIPPET}
        isTR={isTR}
      />
    </Card>

    <Card
      variant="tonal"
      title={
        isTR
          ? 'Adım 2: Provider Sarmalayıcı (main.tsx)'
          : 'Step 2: Provider Wrapper (main.tsx)'
      }
      subtitle={
        isTR
          ? 'Tema ve 5 yönlü bildirim altyapısını etkinleştirin'
          : 'Enable theme and 5-corner toast infrastructure'
      }
      headerIcon={<Code2 size={19} />}
    >
      <DocsCodeBox
        title="src/main.tsx"
        code={PROVIDER_SETUP_SNIPPET}
        isTR={isTR}
      />
    </Card>
  </div>
);

