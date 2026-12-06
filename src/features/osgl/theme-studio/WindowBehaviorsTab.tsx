import type { FixedWindowSize, WindowControlsSide, WindowOpenMode } from '../types';
import { StudioChoicePill, StudioFieldLabel } from './StudioPrimitives';

const WINDOW_OPEN_MODES: Array<{ id: WindowOpenMode; label: string; desc: string }> = [
  {
    id: 'maximized',
    label: 'Daima Tam Ekran',
    desc: 'Her pencere açıldığında ekranı kaplayarak açılır.',
  },
  {
    id: 'optimum',
    label: 'Optimum Ortalı',
    desc: 'Pencere içeriği için en uygun boyutta ve ekrana ortalanmış açılır.',
  },
  {
    id: 'remember',
    label: 'Son Konum ve Boyutu Hatırla',
    desc: 'Kapatılmadan veya simge durumuna küçültülmeden önceki boyut ve konumda açılır.',
  },
  {
    id: 'fixed',
    label: 'Sabit Boyut',
    desc: 'Tüm pencereler aşağıda belirlenen en ve boy değerleriyle ortalı açılır.',
  },
];

export function WindowBehaviorsTab({
  windowControlsSide = 'right',
  setWindowControlsSide,
  windowOpenMode = 'remember',
  setWindowOpenMode,
  fixedWindowSize = { width: 1080, height: 720 },
  setFixedWindowSize,
}: {
  windowControlsSide?: WindowControlsSide;
  setWindowControlsSide?: (side: WindowControlsSide) => void;
  windowOpenMode?: WindowOpenMode;
  setWindowOpenMode?: (mode: WindowOpenMode) => void;
  fixedWindowSize?: FixedWindowSize;
  setFixedWindowSize?: (size: FixedWindowSize) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {setWindowControlsSide && (
        <div>
          <StudioFieldLabel>Pencere Kontrol Düğmeleri Konumu</StudioFieldLabel>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <StudioChoicePill active={windowControlsSide === 'right'} onClick={() => setWindowControlsSide('right')}>
              Sağ Taraf (Varsayılan)
            </StudioChoicePill>
            <StudioChoicePill active={windowControlsSide === 'left'} onClick={() => setWindowControlsSide('left')}>
              Sol Taraf (macOS)
            </StudioChoicePill>
          </div>
        </div>
      )}

      {setWindowOpenMode && (
        <div>
          <StudioFieldLabel>Pencereler Nasıl Açılsın?</StudioFieldLabel>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
            {WINDOW_OPEN_MODES.map((opt) => {
              const active = windowOpenMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`window-open-mode-${opt.id}`}
                  onClick={() => setWindowOpenMode(opt.id)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 4,
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: active
                      ? '1.5px solid var(--uxu-primary)'
                      : '1px solid var(--uxu-border-default)',
                    background: active ? 'var(--uxu-primary-container)' : 'var(--uxu-surface-elevated)',
                    color: 'var(--uxu-text-primary)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 700, color: active ? 'var(--uxu-primary)' : 'var(--uxu-text-primary)' }}>
                    {opt.label}
                  </span>
                  <span style={{ fontSize: 11.5, lineHeight: 1.4, color: 'var(--uxu-text-secondary)' }}>
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {windowOpenMode === 'fixed' && setFixedWindowSize && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 12,
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid var(--uxu-border-subtle)',
            background: 'var(--uxu-surface-tonal)',
          }}
        >
          <div>
            <StudioFieldLabel>Sabit Genişlik (px)</StudioFieldLabel>
            <input
              type="number"
              min={420}
              max={2400}
              value={fixedWindowSize.width}
              onChange={(e) =>
                setFixedWindowSize({
                  ...fixedWindowSize,
                  width: Math.max(420, Math.min(2400, Number(e.target.value) || 1080)),
                })
              }
              style={{
                width: '100%',
                height: 36,
                padding: '0 10px',
                borderRadius: 9,
                border: '1px solid var(--uxu-border-default)',
                background: 'var(--uxu-surface-elevated)',
                color: 'var(--uxu-text-primary)',
                fontSize: 13,
              }}
            />
          </div>
          <div>
            <StudioFieldLabel>Sabit Yükseklik (px)</StudioFieldLabel>
            <input
              type="number"
              min={320}
              max={1600}
              value={fixedWindowSize.height}
              onChange={(e) =>
                setFixedWindowSize({
                  ...fixedWindowSize,
                  height: Math.max(320, Math.min(1600, Number(e.target.value) || 720)),
                })
              }
              style={{
                width: '100%',
                height: 36,
                padding: '0 10px',
                borderRadius: 9,
                border: '1px solid var(--uxu-border-default)',
                background: 'var(--uxu-surface-elevated)',
                color: 'var(--uxu-text-primary)',
                fontSize: 13,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
