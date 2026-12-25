import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  FileManGLExplorerAdapter,
  SegmentedControl,
  SheetGLGridAdapter,
  WebGLAuroraCanvas,
} from '../../../components/composites';
import {
  GlassButton,
  GlassCard,
  GlassTabs,
} from '../../../components/liquid-glass';
import type { WebGLShaderPreset } from '../../../core/contracts/ThemeContract';
import { ThemeProvider, useOptionalTheme } from '../../../providers/ThemeProvider';

const WithOptionalTheme: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useOptionalTheme();
  if (theme) {
    return <>{children}</>;
  }
  return <ThemeProvider>{children}</ThemeProvider>;
};

type GlassTabValue = 'overview' | 'optics' | 'motion';

const GLASS_TAB_COPY: Record<GlassTabValue, string> = {
  overview: 'Gerçek zamanlı kırılma, bulanıklık ve adaptif kontrast yüzeyi.',
  optics: 'Specular kenar yansıması, tonlama ve CSS fallback desteği.',
  motion: 'Yay tabanlı etkileşim, basış tepkisi ve sıfır-idle GPU yükü.',
};

export const LiquidGlassAtomicDemo: React.FC = () => {
  const theme = useOptionalTheme();
  const isDark = (theme?.resolvedMode ?? 'dark') === 'dark';
  const [tab, setTab] = useState<GlassTabValue>('overview');
  const [count, setCount] = useState(0);

  return (
    <div className="uxu-doc-demo-stack">
      <div
        style={{
          padding: 20,
          borderRadius: 18,
          border: '1px solid var(--uxu-border-subtle)',
          background: isDark
            ? 'radial-gradient(circle at 20% 20%, rgba(56, 189, 248, 0.28), transparent 55%), radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.28), transparent 55%), var(--uxu-bg-elevated)'
            : 'radial-gradient(circle at 20% 20%, rgba(56, 189, 248, 0.24), transparent 55%), radial-gradient(circle at 80% 80%, rgba(99, 102, 241, 0.18), transparent 55%), var(--uxu-bg-elevated)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <GlassTabs<GlassTabValue>
          aria-label="Liquid Glass özellikleri"
          value={tab}
          onValueChange={setTab}
          size="sm"
          options={[
            { value: 'overview', label: 'Genel' },
            { value: 'optics', label: 'Optik' },
            { value: 'motion', label: 'Hareket' },
          ]}
        />

        <GlassCard
          style={{
            width: '100%',
            padding: 18,
            borderRadius: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
            Liquid Glass Surface
          </div>
          <div style={{ fontSize: '0.84rem', color: 'var(--uxu-text-secondary)', lineHeight: 1.5 }}>
            {GLASS_TAB_COPY[tab]}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <GlassButton
              size="sm"
              icon={<Sparkles size={14} />}
              iconPosition="start"
              onClick={() => setCount((c) => c + 1)}
            >
              {count === 0 ? 'Etkileşimi Dene' : `Tıklama: ${count}`}
            </GlassButton>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export const SheetGLAtomicDemo: React.FC = () => (
  <div className="uxu-doc-demo-wide">
    <WithOptionalTheme>
      <SheetGLGridAdapter height={340} />
    </WithOptionalTheme>
  </div>
);

export const FileManGLAtomicDemo: React.FC = () => (
  <div className="uxu-doc-demo-wide">
    <WithOptionalTheme>
      <FileManGLExplorerAdapter height={360} />
    </WithOptionalTheme>
  </div>
);

const AURORA_FALLBACK_BG: Record<WebGLShaderPreset, string> = {
  'aurora-borealis':
    'radial-gradient(circle at 25% 35%, rgba(16, 185, 129, 0.42), transparent 55%), radial-gradient(circle at 75% 65%, rgba(56, 189, 248, 0.38), transparent 55%)',
  'spatial-nebula':
    'radial-gradient(circle at 30% 30%, rgba(139, 92, 246, 0.45), transparent 55%), radial-gradient(circle at 72% 70%, rgba(236, 72, 153, 0.34), transparent 55%)',
  'material-lava':
    'radial-gradient(circle at 28% 40%, rgba(249, 115, 22, 0.45), transparent 55%), radial-gradient(circle at 74% 62%, rgba(239, 68, 68, 0.36), transparent 55%)',
  'cyber-horizon':
    'radial-gradient(circle at 25% 35%, rgba(6, 182, 212, 0.44), transparent 55%), radial-gradient(circle at 76% 65%, rgba(99, 102, 241, 0.4), transparent 55%)',
};

export const AuroraAtomicDemo: React.FC = () => {
  const theme = useOptionalTheme();
  const [localPreset, setLocalPreset] = useState<WebGLShaderPreset>('aurora-borealis');
  const preset = theme?.preferences.webglPreset ?? localPreset;

  const handlePresetChange = (next: WebGLShaderPreset) => {
    setLocalPreset(next);
    theme?.setWebglPreset(next);
  };

  return (
    <div className="uxu-doc-demo-stack">
      <SegmentedControl<WebGLShaderPreset>
        size="sm"
        value={preset}
        onChange={handlePresetChange}
        options={[
          { value: 'aurora-borealis', label: 'Aurora' },
          { value: 'spatial-nebula', label: 'Nebula' },
          { value: 'material-lava', label: 'Lava' },
          { value: 'cyber-horizon', label: 'Cyber' },
        ]}
      />
      <div
        style={{
          position: 'relative',
          height: 150,
          borderRadius: 14,
          overflow: 'hidden',
          border: '1px solid var(--uxu-border-subtle)',
          background: theme ? 'var(--uxu-bg-canvas)' : AURORA_FALLBACK_BG[preset],
        }}
      >
        {theme && <WebGLAuroraCanvas />}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.88rem',
            color: 'var(--uxu-text-primary)',
          }}
        >
          WebGLAuroraCanvas • {preset}
        </div>
      </div>
    </div>
  );
};
