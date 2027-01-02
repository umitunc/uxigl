# Liquid Glass (`LiquidGlassProvider`, `GlassLayer`, `Glass*` Primitives)

**TR:** WebGL2 destekli gerçek optik kırılma (refraction) katmanı (`LiquidGlassProvider`, `GlassLayer`) ve cam etkileşim bileşenleri (`GlassButton`, `GlassActionButton`, `GlassTabs`, `GlassBadge`, `GlassCard`, `GlassButtonGroup`, `GlassSlideToConfirm`, `GlassLens`, `GlassPopup*`, `GlassCounter`).  
**EN:** WebGL2 optical refraction engine (`LiquidGlassProvider`, `GlassLayer`) and interactive glass primitives (`GlassButton`, `GlassActionButton`, `GlassTabs`, `GlassBadge`, `GlassCard`, `GlassButtonGroup`, `GlassSlideToConfirm`, `GlassLens`, `GlassPopup*`, `GlassCounter`).

```tsx
import {
  LiquidGlassProvider,
  useLiquidGlassActive,
  supportsWebGL2,
  GlassLayer,
  GlassButton,
  GlassCard,
  GlassTabs,
  GlassBadge,
} from 'truncgil-uxigl';
```

## Kullanım / Usage

```tsx
import { useState } from 'react';
import {
  LiquidGlassProvider,
  GlassLayer,
  GlassButton,
  GlassCard,
  GlassTabs,
} from 'truncgil-uxigl';

export function LiquidGlassExample() {
  const [tab, setTab] = useState('glass');

  return (
    <LiquidGlassProvider active>
      <GlassCard className="p-4">
        <GlassTabs
          value={tab}
          onValueChange={setTab}
          options={[
            { value: 'glass', label: 'Liquid Glass' },
            { value: 'tonal', label: 'Tonal' },
          ]}
        />
        <GlassButton onClick={() => console.log('Pressed')}>
          Devam Et / Continue
        </GlassButton>
      </GlassCard>

      {/* Özel bir [data-glass-host] elemanına kendi cam katmanınızı eklemek için: */}
      <div data-glass-host="" className="relative rounded-2xl p-4">
        <GlassLayer material="clear" />
        <span className="relative z-10">Custom Glass Surface</span>
      </div>
    </LiquidGlassProvider>
  );
}
```

## Props & Exported Building Blocks

### `LiquidGlassProvider` & Runtime Helpers
| Symbol / Prop | Type | Default | TR / EN Açıklama / Description |
| :--- | :--- | :--- | :--- |
| `LiquidGlassProvider.active` | `boolean` | Required | `false` iken WebGL2 cam motorunu sıfır maliyetle kapatır / Disables WebGL2 liquid-glass effects with zero overhead when `false` |
| `LiquidGlassProvider.children` | `ReactNode` | Required | Cam bağlamını paylaşan alt ağaç / Subtree consuming liquid-glass context |
| `useLiquidGlassActive()` | `() => boolean` | — | WebGL2 + aktif sağlayıcı durumunu döndürür / Returns whether WebGL2 liquid glass is currently active |
| `supportsWebGL2()` | `() => boolean` | — | Tarayıcının WebGL2 desteğini güvenli şekilde denetler / Safely checks browser WebGL2 capability |
| `setGlassTempo(tempo)` / `useGlassTempo()` | `GlassTempo` (`'default' \| 'quick'`) | `'default'` | Cam fizik ve hareket temposunu ayarlar / Configures glass physics and motion tempo |

### `Glass*` Component Family
| Export | TR / EN Rol / Role |
| :--- | :--- |
| `GlassLayer` / `GlassStyles` / `GlassSwap` / `GlassReveal` | `[data-glass-host]` içine ilk çocuk olarak yerleştirilen WebGL2 kırılma katmanı ve görünürlük yardımcıları / Self-closing WebGL2 refraction layer (placed as first child of `[data-glass-host]`) and reveal helpers |
| `GlassButton` / `GlassActionButton` / `GlassButtonGroup` / `GlassExpandButton` | Basınçla şişen buton, eriyen ok eylem butonu, ortak cam buton grubu ve hover/focus ile açılan dairesel etiket butonu / Swelling press button, droplet action button, shared-body button group, and circular expanding label button |
| `GlassTabs` / `GlassLens` | Büyüteç mercekli sekme çubuğu ve özel sekme kapsayıcıları için mercek / Travelling-lens tabs and standalone lens building block |
| `GlassCard` / `GlassBadge` / `GlassCounter` | Kırılma kenarlı kart, kayan metinli cam rozet (`size: 'sm' \| 'md'`) ve tamburlu sayı sayacı / Refracting card, flowing marquee badge (`size: 'sm' \| 'md'`), and rolling drum counter |
| `GlassInput` / `GlassSelect` / `GlassDateReel` | Damla temizleme düğmeli cam giriş alanı (`height`), morfolojik cam seçim kutusu (`align: 'start' \| 'center'`) ve 3B tamburlu tarih/saat seçici / Droplet-clear glass input (`height`), morphing glass select (`align: 'start' \| 'center'`), and 3D drum date/time reel |
| `GlassSlideToConfirm` / `GlassPopup*` (`Anchor`, `Surface`, `Text`, `useGlassPopup`) | Sürükle-onayla kontrolü ve morfolojik cam açılır menü yapı taşları / Drag-to-confirm slider and morphing glass popup primitives |

### `GlassExpandButton`

```tsx
import { GlassExpandButton } from 'truncgil-uxigl';

<GlassExpandButton
  label="Geri Dön"
  tone="ink"
  size="md"
  onClick={() => history.back()}
/>
```

| Prop | Type | Default | TR / EN Açıklama / Description |
| :--- | :--- | :--- | :--- |
| `label` *(required)* | `string` | — | Hover veya klavye odağında yatay olarak açılan etiket / Label revealed horizontally on hover or keyboard focus |
| `icon` | `ReactNode` | Sol ok SVG | Durgun dairesel gövdede gösterilen ikon / Leading icon rendered inside the resting circle |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Buton boyutu (`md` 44px halka içinde kompakt 36px tıklama alanı sunar) / Pill size (`md` uses compact 36px inner circle) |
| `tone` | `'ink' \| 'glass'` | `'ink'` | Yüksek kontrastlı mürekkep (`ink`) veya şeffaf buzlu cam (`glass`) yüzey / High-contrast ink pill or clear frosted glass |
| `tempo` | `GlassTempo` | `'quick'` | Açılma geçiş temposu / Reveal transition tempo |
| `className` / `buttonClassName` | `string` | `''` | Dış grup ve iç `<button>` için ek sınıflar / Extra classes for outer group and inner `<button>` |

### Performance Mode Parity (Library-Wide Zero-Leak Contract)

- **TR / EN:** Performans Modu (`active={false}` / `webglEnabled={false}` / `:root[data-webgl='false']` / `[data-reduced-motion='true']`) altında `GlassTabs` (`SegmentedControl`), `GlassSwitch`, `GlassSlider`, `GlassCheckbox`, `GlassButton`, `GlassButtonGroup`, `GlassExpandButton`, `GlassActionButton`, `GlassCard`, `GlassDialog`, `GlassBadge`, `GlassTabBar`, `GlassInput`, `GlassSearch`, `GlassAccordion`, `GlassToast`, `GlassSlideToConfirm` ve `GlassSelect`/`GlassPopover`/`GlassDropdownMenu`/`GlassMenu` tetikleyicileri `0` `[data-glass-host]`, `0` `<canvas>`, `0` `backdrop-filter` ve `0` 3B mercek/gölge üretir (`data-glass-off=""` ile Light/Dark WCAG AA/AAA yüksek kontrastlı düz yüzey çizer); `performance-mode.css` ayrıca tüm `.uxu-*` yüzeylerinde ve `[data-osgl-root='true']` masaüstünde `backdrop-filter: none` uygular. Kalite Modu (`active={true}`) davranışı %100 korunur / In Performance Mode (`active={false}` / `:root[data-webgl='false']` / `[data-reduced-motion='true']`), all `Glass*` controls, capsules, popups, `.uxu-*` glass surfaces, and `[data-osgl-root='true']` emit `0` `[data-glass-host]`, `0` `<canvas>`, `0` `backdrop-filter`, and `0` 3D lens shadows (`data-glass-off=""` flat WCAG AA/AAA Light/Dark surfaces), preserving 100% of Quality Mode (`active={true}`) styling.

### Additional Control Props (`GlassSelect`, `GlassBadge`, `GlassInput`)

| Component & Prop | Type | Default | TR / EN Açıklama / Description |
| :--- | :--- | :--- | :--- |
| `GlassSelect.align` | `'start' \| 'center'` | `'start'` | Tetikleyici kapsül içindeki değer metni hizalaması (`'center'` dengeli ortalı görünüm sunar) / Trigger pill value alignment (`'center'` balances label with a leading spacer) |
| `GlassSelect.searchable` | `boolean` | `false` | Açılır listenin tepesinde sabit, Türkçe karakter uyumlu (`toLocaleLowerCase('tr-TR')`) anlık arama kutusu ve boş durum mesajı ekler / Enables a sticky top search box with Turkish-aware filtering (`toLocaleLowerCase('tr-TR')`), keyboard navigation, and empty state |
| `GlassSelect.searchPlaceholder` | `string` | `'Ara...'` / `'Search...'` | `searchable` etkinleştirildiğinde arama kutusunda gösterilen yer tutucu metin / Placeholder text shown inside the search input when `searchable` is enabled |
| `GlassBadge.size` | `'sm' \| 'md'` | `'sm'` | `'sm'` kompakt köşe damlası, `'md'` daha geniş okunabilir fiyat/durum kapsülü (`tabular-nums`) / `'sm'` compact corner drop, `'md'` wider status/price capsule (`tabular-nums`) |
| `GlassInput.height` | `number` | `size` height | Piksel cinsinden özel kapsül yüksekliği (damla çapı orantılı ölçeklenir; sonlu olmayan veya `<= 0` değerlerde `size` yüksekliğine düşer) / Explicit pill height in px (scales droplet diameter; non-finite or `<= 0` falls back to `size`) |

## Erişilebilirlik & Notlar / Accessibility & Notes

- **TR / EN:** Performans için standart `<Button>` bileşeni varsayılan olarak hafif CSS ile çizilir ve `liquidGlass` prop'u ile opt-in olarak WebGL2 cam yüzeyine geçer; `GlassButton` doğrudan kullanımında `optics={{ cursorLight: false }}` ile fare hareketinde yeniden çizim maliyeti kapatılabilir / For high frame rates, standard `<Button>` uses lightweight CSS by default and opts into WebGL2 via `liquidGlass`; direct `<GlassButton>` also supports `optics` (e.g. `cursorLight: false`).
- **TR / EN:** WebGL2 desteklenmeyen ortamlarda (`jsdom`, eski GPU veya `active={false}`) standart `Button`, `Switch`, `Checkbox`, `Slider`, `Badge` ve `SegmentedControl` otomatik olarak hafif CSS sürümüne düşer / Core primitives gracefully fall back to lightweight CSS surfaces when WebGL2 is unavailable or `active={false}`.
- **TR / EN:** Performance Mode (`active={false}`) altında `GlassPopupAnchor` ve `GlassPopupSurface` (`GlassSelect`, `GlassPopover`, `GlassDropdownMenu`, `GlassMenu`) `<canvas>` üretmez ve üst `[data-glass-popup]` öğesine `data-glass-off` atayarak buzlu cam (frosted) CSS yedek görünümünü anında görünür kılar; Quality ↔ Performance canlı geçişlerinde satır içi WebGL stilleri temizlenir / In Performance Mode (`active={false}`), `GlassPopupAnchor` and `GlassPopupSurface` (`GlassSelect`, `GlassPopover`, `GlassDropdownMenu`, `GlassMenu`) skip `<canvas>` rendering and set `data-glass-off` on `[data-glass-popup]` so the frosted CSS fallback stays immediately visible, cleaning up inline WebGL styles on live Quality ↔ Performance toggles.
- **TR / EN:** `GlassButton` ve `GlassTabs` etkileşim ve klavye davranışlarını `@ui-sdk/core` ve `@ui-sdk/react` üzerinden alır / `GlassButton` and `GlassTabs` delegate accessible interaction behavior to `@ui-sdk/react`.
- **TR / EN:** `GlassLayer`, `document` üzerinde capture-phase `animationend` / `transitionend` dinleyicileri ve opaklığı `< 0.99` olan atalar için tek seferlik emniyet yeniden boyaması (`280 ms`) ile modal/drawer fade-in açılışlarında koyu backdrop kilitlenmesini önler; toplu başlangıç mount'larında kare bazlı paylaşılan `WeakMap` stil/rect önbelleği ve görünür viewport öncelikli `hydrateBatch` sıralaması ile ana iş parçacığı yükünü azaltır / `GlassLayer` listens to capture-phase `animationend`/`transitionend` events and arms a one-shot safety repaint (`280 ms`) when any ancestor is translucent (`opacity < 0.99`) so fading modals/drawers never lock a dark backdrop; bulk initial mounts share a per-frame `WeakMap` style/rect cache and viewport-prioritized `hydrateBatch` sorting alongside the engine's `8 ms` hydration budget.
- **TR / EN:** `GlassSelect`, tetikleyicinin üst ve alt kullanılabilir viewport boşluğunu `--available-height` CSS değişkeniyle sınırlayarak (`max-h-[min(340px,var(--available-height,65vh))]`) yukarı açıldığında (`side="top"`) tarayıcı tepesinden taşmayı `0px` düzeyinde engeller / `GlassSelect` computes available viewport space above and below the trigger into `--available-height` and clamps list height (`max-h-[min(340px,var(--available-height,65vh))]`) with internal vertical scrolling so upward popups (`side="top"`) never overflow past `y < 0`.
