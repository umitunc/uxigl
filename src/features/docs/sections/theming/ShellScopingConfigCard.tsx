import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card } from '../../../../components/composites';
import { DocsCodeBox } from '../../components/DocsCodeBox';

export interface ShellScopingConfigCardProps {
  isTR: boolean;
}

const SHELL_CONFIG_SNIPPET_TR = `// 1) uxigl.config.json (CLI install/add ile güncellenir)
{
  "profile": "osgl",
  "availableShells": ["osgl", "flowgl"],
  "screens": ["flow-workspace"]
}

// 2) Uygulama kökünde config veya availableShells verin
import uxiglConfig from './uxigl.config.json';
import { OSGLApp } from 'truncgil-uxigl/osgl';

export function App() {
  return <OSGLApp config={uxiglConfig} apps={APPS} />;
}

// veya doğrudan ThemeProvider ile:
// <ThemeProvider availableShells={['osgl', 'enterprisegl']}>...</ThemeProvider>`;

const SHELL_CONFIG_SNIPPET_EN = `// 1) uxigl.config.json (auto-maintained by CLI install/add)
{
  "profile": "osgl",
  "availableShells": ["osgl", "flowgl"],
  "screens": ["flow-workspace"]
}

// 2) Pass config or availableShells at your app root
import uxiglConfig from './uxigl.config.json';
import { OSGLApp } from 'truncgil-uxigl/osgl';

export function App() {
  return <OSGLApp config={uxiglConfig} apps={APPS} />;
}

// or directly on ThemeProvider:
// <ThemeProvider availableShells={['osgl', 'enterprisegl']}>...</ThemeProvider>`;

export const ShellScopingConfigCard: React.FC<ShellScopingConfigCardProps> = ({
  isTR,
}) => (
  <Card
    id="doc-sec-shell-scoping"
    variant="glass"
    padding="md"
    eyebrow={isTR ? 'KABUK KISITLAMA' : 'SHELL SCOPING'}
    title={
      isTR
        ? 'Yalnızca Kurulu Kabukları Gösterme'
        : 'Show Only Installed Shells'
    }
    subtitle={
      isTR
        ? 'Tema ayarlarında yalnızca uxigl.config.json içindeki kabukları listeler.'
        : 'Restricts Theme Settings to shells declared in uxigl.config.json.'
    }
    headerIcon={<ShieldCheck size={19} aria-hidden="true" />}
  >
    <div className="uxu-stack-md">
      <div className="uxu-props-table-scroll">
        <table className="uxu-props-table">
          <thead>
            <tr>
              <th>{isTR ? 'Öncelik' : 'Priority'}</th>
              <th>{isTR ? 'Kaynak' : 'Source'}</th>
              <th>{isTR ? 'Davranış' : 'Behavior'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1</strong></td>
              <td><code className="uxu-prop-name">availableShells</code></td>
              <td>
                {isTR
                  ? 'ThemeProvider/OSGLApp prop’u — en yüksek öncelik.'
                  : 'Explicit prop allowlist on ThemeProvider or OSGLApp.'}
              </td>
            </tr>
            <tr>
              <td><strong>2</strong></td>
              <td><code className="uxu-prop-name">config.availableShells</code></td>
              <td>
                {isTR
                  ? 'uxigl.config.json içindeki açık kabuk listesi.'
                  : 'Explicit shell list inside uxigl.config.json.'}
              </td>
            </tr>
            <tr>
              <td><strong>3</strong></td>
              <td><code className="uxu-prop-name">config.screens</code></td>
              <td>
                {isTR
                  ? 'CLI ile eklenen ekranlardan otomatik türetilir.'
                  : 'Auto-derived from CLI-installed screens.'}
              </td>
            </tr>
            <tr>
              <td><strong>4</strong></td>
              <td><code className="uxu-prop-name">undefined</code></td>
              <td>
                {isTR
                  ? 'Verilmezse tüm katalog gösterilir.'
                  : 'When omitted, the full catalog is shown.'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <DocsCodeBox
        title="uxigl.config.json + OSGLApp"
        code={isTR ? SHELL_CONFIG_SNIPPET_TR : SHELL_CONFIG_SNIPPET_EN}
        isTR={isTR}
      />
    </div>
  </Card>
);
