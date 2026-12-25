import React, { useState } from 'react';
import { Bell, Code2, Search, Terminal } from 'lucide-react';
import { Button } from '../../../components/primitives';
import { Card } from '../../../components/composites';
import { useOptionalToast } from '../../../providers/ToastProvider';
import { DocsCodeBox } from '../components/DocsCodeBox';
import { TOAST_CMD_SNIPPET } from '../data/gettingStartedSnippets';
import type { ToastPlacement, ToastTone } from '../../../core/contracts/NotificationContract';

const SELECTIVE_CLI_SNIPPET = `# 1. Ekranları ve atomik blokları listele
npx truncgil-uxigl list screens
npx truncgil-uxigl list blocks skillora

# 2. Yalnızca seçtiğiniz ekranı kopyalayın
npx truncgil-uxigl add screen:skillora

# 3. Belirli alt blokları hedef klasöre kopyalayın
npx truncgil-uxigl add block:skillora-calendar-panel block:nuvesta-filter-rail --dir=src/ui

# 4. Önizleme (--dry-run) veya güncelleme (--overwrite)
npx truncgil-uxigl add screen:nuvesta --dry-run`;

const SELECTIVE_CLI_SNIPPET_EN = `# 1. List selectable screens (19) and atomic blocks (107)
npx truncgil-uxigl list screens
npx truncgil-uxigl list blocks skillora

# 2. Copy ONLY the screen you need (auto-rewritten imports)
npx truncgil-uxigl add screen:skillora

# 3. Copy individual atomic UI blocks into a custom directory
npx truncgil-uxigl add block:skillora-calendar-panel block:nuvesta-filter-rail --dir=src/ui

# 4. Preview (--dry-run) or replace existing files (--overwrite)
npx truncgil-uxigl add screen:nuvesta --dry-run`;

export interface CliShortcutsSectionProps {
  isTR: boolean;
  onOpenCommandPalette?: () => void;
}

const PLACEMENTS: Array<{ id: ToastPlacement; label: string }> = [
  { id: 'top-left', label: '↖ Sol Üst' },
  { id: 'top-center', label: '↑ Üst Orta' },
  { id: 'top-right', label: '↗ Sağ Üst' },
  { id: 'bottom-left', label: '↙ Sol Alt' },
  { id: 'bottom-right', label: '↘ Sağ Alt' },
];

const TONES: Array<{
  tone: ToastTone;
  label: string;
  variant: 'filled' | 'success' | 'warning' | 'danger' | 'tonal' | 'glass';
}> = [
  { tone: 'primary', label: 'Primary', variant: 'filled' },
  { tone: 'success', label: 'Success', variant: 'success' },
  { tone: 'warning', label: 'Warning', variant: 'warning' },
  { tone: 'danger', label: 'Danger', variant: 'danger' },
  { tone: 'info', label: 'Info', variant: 'tonal' },
  { tone: 'glass', label: 'Liquid Glass', variant: 'glass' },
];

export const CliShortcutsSection: React.FC<CliShortcutsSectionProps> = ({
  isTR,
  onOpenCommandPalette,
}) => {
  const toast = useOptionalToast();
  const [toastPlacement, setToastPlacement] = useState<ToastPlacement>('top-right');

  return (
    <div className="uxu-stack-md">
      <Card
        id="doc-sec-selective-cli"
        variant="glass"
        padding="md"
        headerIcon={<Terminal size={19} aria-hidden="true" />}
        title={isTR ? 'Seçici Ekran & Atomik Blok CLI (19 Ekran · 107 Blok)' : 'Selective Screen & Atomic Block CLI (19 Screens · 107 Blocks)'}
        subtitle={isTR ? 'Yalnızca istediğiniz ekran veya alt bloğu kaynak kodu olarak ekleyin; import yolları otomatik dönüştürülür.' : 'Copy only the screens or sub-blocks you need; internal imports are rewritten to truncgil-uxigl/core.'}
      >
        <DocsCodeBox
          title={isTR ? 'Seçici UI Registry Komutları' : 'Selective UI Registry Commands'}
          code={isTR ? SELECTIVE_CLI_SNIPPET : SELECTIVE_CLI_SNIPPET_EN}
          isTR={isTR}
        />
      </Card>

      <Card
        id="doc-sec-toast-live"
        variant="glass"
        title={isTR ? '5 Yönlü Bildirim (useToast) & Spotlight (⌘K)' : '5-Corner Toast (useToast) & Spotlight (⌘K)'}
        subtitle={isTR ? '5 ekran köşesinde ve 6 semantik/glass tonda bildirimleri canlı tetikleyin' : 'Trigger live notifications in 5 placements and 6 semantic/glass tones'}
        headerIcon={<Bell size={19} aria-hidden="true" />}
      >
        <div className="uxu-stack-md">
          <div className="uxu-field__label">
            {isTR ? '1. Bildirim Ekran Yönü (placement):' : '1. Toast Placement:'}
          </div>
          <div className="uxu-stage-row" style={{ flexWrap: 'wrap', gap: 6 }}>
            {PLACEMENTS.map((pos) => (
              <Button
                key={pos.id}
                variant={toastPlacement === pos.id ? 'filled' : 'tonal'}
                size="xs"
                onClick={() => setToastPlacement(pos.id)}
              >
                {pos.label}
              </Button>
            ))}
          </div>

          <div className="uxu-field__label">
            {isTR ? '2. Bildirim Tonlarını Tetikleyin (tone):' : '2. Trigger Toast Tones:'}
          </div>
          <div className="uxu-stage-row" style={{ flexWrap: 'wrap', gap: 6 }}>
            {TONES.map((t) => (
              <Button
                key={t.tone}
                variant={t.variant}
                size="sm"
                onClick={() =>
                  toast?.notify({
                    title: `${t.label} ${isTR ? 'Bildirimi' : 'Toast'}`,
                    description: `${isTR ? 'Konum' : 'Placement'}: ${toastPlacement}`,
                    tone: t.tone,
                    placement: toastPlacement,
                  })
                }
              >
                {t.label} Toast
              </Button>
            ))}
          </div>

          <div className="uxu-stage-divider" />

          <Button
            variant="glass"
            leadingIcon={<Search size={16} aria-hidden="true" />}
            onClick={onOpenCommandPalette}
          >
            {isTR ? 'Spotlight Komut Paletini Aç (⌘K)' : 'Open Command Palette (⌘K)'}
          </Button>
        </div>
      </Card>

      <Card
        variant="tonal"
        title="useToast() & useKeyboardShortcut()"
        subtitle={isTR ? 'Herhangi bir bileşenden bildirim gönderme ve kısayol dinleme' : 'Dispatch notifications and listen to shortcuts anywhere'}
        headerIcon={<Code2 size={19} aria-hidden="true" />}
      >
        <DocsCodeBox
          title="NotificationAndShortcutDemo.tsx"
          code={TOAST_CMD_SNIPPET}
          isTR={isTR}
        />
      </Card>

      <Card
        variant="glass"
        padding="md"
        title={isTR ? 'Kancalar & Çekirdek Servisler' : 'Hooks & Core Services'}
        subtitle={isTR ? 'truncgil-uxigl tarafından dışa aktarılan kanca ve servisler' : 'Exported hooks and services from truncgil-uxigl'}
      >
        <div id="doc-sec-services-table" className="uxu-props-table-scroll">
          <table className="uxu-props-table">
            <thead>
              <tr>
                <th>{isTR ? 'Kanca / Servis' : 'Hook / Service'}</th>
                <th>{isTR ? 'Metodlar' : 'Methods'}</th>
                <th>{isTR ? 'Açıklama' : 'Description'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code className="uxu-prop-name">useTheme()</code></td>
                <td><code>resolvedMode, preferences, setMode, setSeedPalette, setCustomPrimaryHex, setCustomRadiusPx, setDensity</code></td>
                <td>{isTR ? 'Tüm tema tercihlerini ve CSS tokenlarını yönetir.' : 'Manages theme preferences and CSS tokens.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">useToast()</code></td>
                <td><code>notify(&#123; title, description, tone, placement &#125;), dismiss(id), clearAll()</code></td>
                <td>{isTR ? '5 köşede ve 6 tonda bildirim tetikler.' : 'Triggers 5-corner toast notifications.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">useKeyboardShortcut()</code></td>
                <td><code>useKeyboardShortcut(key, callback, &#123; metaOrCtrl, shift, alt &#125;)</code></td>
                <td>{isTR ? 'Input odaklarını ezmeden global kısayol tanımlar.' : 'Registers safe global keyboard shortcuts.'}</td>
              </tr>
              <tr>
                <td><code className="uxu-prop-name">ThemeEngineService</code></td>
                <td><code>buildInheritedSheetGLTheme, generateThemeCssExport, resolveEffectiveModeTokens</code></td>
                <td>{isTR ? 'CSS dışa aktarımı ve SheetGL tema kalıtımı sağlar.' : 'Provides CSS export and SheetGL theme inheritance.'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
