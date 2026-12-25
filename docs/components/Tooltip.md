# Tooltip & RichTooltip

`Tooltip`, 12 farklı yön desteği, yön oku (`arrow`), klavye kısayol rozeti (`shortcut`), tema/anlam varyantları ve zengin içerik (`title`, `icon`, `badge`, `media`, `footer`) sunan erişilebilir bir uxiGL primitive bileşenidir. `RichTooltip`, yapılandırılmış zengin ipuçları için hazır bir sarmalayıcıdır.

## Import

```tsx
import { Tooltip, RichTooltip } from '@/components/primitives';
```

## Yönler (`placement`)

Tüm 12 yön desteklenir:
- Üst: `top`, `top-start`, `top-end`
- Alt: `bottom`, `bottom-start`, `bottom-end`
- Sol: `left`, `left-start`, `left-end`
- Sağ: `right`, `right-start`, `right-end`

## Props (`TooltipProps`)

| Prop | Tip | Varsayılan | Açıklama |
|------|-----|------------|----------|
| `content` | `ReactNode` | — | Ana tooltip içeriği. |
| `title` | `ReactNode` | — | Zengin tooltip başlığı. |
| `icon` | `ReactNode` | — | Başlık yanında gösterilen ikon/avatar. |
| `badge` | `ReactNode` | — | Başlık yanında kompakt rozet. |
| `shortcut` | `string` | — | Klavye kısayol göstergesi (`Ctrl+K` vb.). |
| `footer` | `ReactNode` | — | Alt bilgi veya aksiyon alanı. |
| `media` | `ReactNode` | — | Üst önizleme görsel/medya alanı. |
| `placement` | `TooltipPlacement` | `'top'` | 12 yönden biri. |
| `variant` | `'default' \| 'glass' \| 'dark' \| 'light' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'default'` | Yüzey stili ve renk varyantı. |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Boyut yoğunluğu. |
| `arrow` | `boolean` | `true` | Yön okunu göster/gizle. |
| `open` | `boolean` | — | Kontrollü görünürlük. |
| `defaultOpen` | `boolean` | `false` | Kontrolsüz başlangıç durumu. |
| `onOpenChange` | `(open: boolean) => void` | — | Görünürlük değişim geri çağrısı. |
| `openDelay` | `number` | `0` | Açılma gecikmesi (ms). |
| `closeDelay` | `number` | `0` | Kapanma gecikmesi (ms). |
| `interactive` | `boolean` | `false` | İpucu üzerine gelindiğinde açık kalmasını sağlar. |
| `maxWidth` | `number \| string` | — | Maksimum genişlik sınırı. |
| `disabled` | `boolean` | `false` | Tooltip'i devre dışı bırakır. |

## Kullanım / Usage

### Basit Tooltip (Sol / Sağ / Üst / Alt)

```tsx
<Tooltip content="Kaydet" shortcut="Ctrl+S" placement="top">
  <button>Kaydet</button>
</Tooltip>

<Tooltip content="Ayarlar" placement="right" variant="dark">
  <button>Ayarlar</button>
</Tooltip>
```

### Zengin Tooltip (`RichTooltip`)

```tsx
<RichTooltip
  title="Liquid Glass Efekti"
  description="Arka planı yumuşakça kırarak derinlik ve kontrast oluşturur."
  badge="Yeni"
  shortcut="Alt+G"
  placement="bottom-start"
  variant="glass"
  footer="Detaylar için tıklayın"
  interactive
>
  <button>Bilgi</button>
</RichTooltip>
```

## Erişilebilirlik (A11y) & Portal Davranışı

- Balon `role="tooltip"` ile işaretlenir ve açıkken tetikleyici `aria-describedby` ile bağlanır.
- `Escape` tuşu açık tooltip'i kapatır.
- Dekoratif ikon ve ok öğelerinde `aria-hidden="true"` kullanılır.
- Balon React `createPortal` ile `document.body` üzerine (`position: fixed`, `pointer-events: none`, `z-index: 10060`) taşınır; `overflow: auto/hidden` tablo ve pencere kapsayıcılarında kırpılma veya yatay kaydırma titremesi üretmez.
- Viewport kenarlarında otomatik yön çevirme (`top ↔ bottom`, `left ↔ right`), `[8px, viewport - size - 8px]` kenar sıkıştırması (clamping) ve tetikleyici merkezini izleyen dinamik ok hizalaması (`--uxu-tt-arrow-offset`) uygulanır; scoped `data-theme` / `.dark` tema bağlamı portal üzerinde korunur.
