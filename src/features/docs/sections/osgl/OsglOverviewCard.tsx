import React from 'react';
import { Monitor } from 'lucide-react';
import { Badge } from '../../../../components/primitives';
import { Card } from '../../../../components/composites';
import { DocsCodeBox } from '../../components/DocsCodeBox';
import { OSGL_FULL_INTEGRATION_SNIPPET } from '../../data/osgl/osglSnippets';
import { osglSectionStyles } from './osglSection.styles';

export interface OsglOverviewCardProps {
  isTR: boolean;
}

export const OsglOverviewCard: React.FC<OsglOverviewCardProps> = ({ isTR }) => (
  <Card
    id="doc-sec-osgl-overview"
    variant="glass"
    padding="md"
    eyebrow={isTR ? 'OSGL MASAÜSTÜ MOTORU' : 'OSGL DESKTOP ENGINE'}
    title={
      isTR
        ? 'OSWorkspaceShell ile Kendi Masaüstü Uygulamanızı Kurun'
        : 'Build Custom Desktop Apps with OSWorkspaceShell'
    }
    subtitle={
      isTR
        ? 'Demo kabuğu (OSGLTemplate) yerine parametrik OSWorkspaceShell bileşenini kullanarak tüm OSGL özelliklerini yeni uygulamanıza taşıyın.'
        : 'Use the parametric OSWorkspaceShell engine instead of the demo wrapper (OSGLTemplate) to carry every OSGL capability into your own app.'
    }
    headerIcon={<Monitor size={19} aria-hidden="true" />}
  >
    <div className="uxu-stack-md">
      <div className="uxu-stack-md">
        <div style={osglSectionStyles.comparisonCard}>
          <div style={osglSectionStyles.comparisonHeader}>
            <code style={osglSectionStyles.codePrimary}>OSWorkspaceShell</code>
            <Badge tone="success" size="xs">
              {isTR ? 'Önerilen Motor' : 'Recommended Engine'}
            </Badge>
          </div>
          <p style={osglSectionStyles.comparisonCopy}>
            {isTR
              ? 'Yeni uygulamalarda kullanılan parametrik çekirdek: kendi apps, dockAppIds, widgets, storageScopeKey, klasörler, WASM pencere yöneticisi, Tema Stüdyosu ve mobil başlatıcıyı eksiksiz sunar.'
              : 'Parametric engine for production apps: brings your own apps, dockAppIds, widgets, storageScopeKey, folders, WASM window manager, OS Theme Studio, and mobile launcher.'}
          </p>
        </div>

        <div style={osglSectionStyles.comparisonCard}>
          <div style={osglSectionStyles.comparisonHeader}>
            <code style={osglSectionStyles.codeDefault}>
              OSGLTemplate / OSGLDemo
            </code>
            <Badge tone="neutral" size="xs">
              {isTR ? 'Hazır Vitrin' : 'Showcase Demo'}
            </Badge>
          </div>
          <p style={osglSectionStyles.comparisonCopy}>
            {isTR
              ? 'uxiGL vitrini için ön tanımlı kurumsal modüllerle (ERP, CRM, FileManGL, SheetGL) gelen hazır demo kabuğudur. Özel uygulama entegrasyonu için OSWorkspaceShell kullanın.'
              : 'Pre-configured showcase wrapper with uxiGL demo apps. For custom applications, import OSWorkspaceShell directly.'}
          </p>
        </div>
      </div>

      <DocsCodeBox
        title={
          isTR
            ? 'Tam Kapsamlı OSWorkspaceShell Entegrasyonu (TypeScript)'
            : 'Complete OSWorkspaceShell Integration (TypeScript)'
        }
        code={OSGL_FULL_INTEGRATION_SNIPPET}
        isTR={isTR}
      />
    </div>
  </Card>
);
