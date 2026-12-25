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
      title={isTR ? '1. Kurulum & CLI' : '1. Install & CLI'}
      subtitle={
        isTR
          ? 'Tema motoru, SheetGL ve FileManGL tek pakette.'
          : 'Theme engine, SheetGL, and FileManGL in one package.'
      }
      headerIcon={<Terminal size={19} aria-hidden="true" />}
    >
      <DocsCodeBox
        title="Terminal"
        code={INSTALL_SNIPPET}
        isTR={isTR}
      />
    </Card>

    <Card
      variant="tonal"
      title={isTR ? '2. Provider Sarmalayıcı' : '2. Provider Wrapper'}
      subtitle={
        isTR
          ? 'Tema ve bildirim servislerini uygulama köküne ekleyin.'
          : 'Wrap your app root with theme and toast providers.'
      }
      headerIcon={<Code2 size={19} aria-hidden="true" />}
    >
      <DocsCodeBox
        title="src/main.tsx"
        code={PROVIDER_SETUP_SNIPPET}
        isTR={isTR}
      />
    </Card>
  </div>
);
