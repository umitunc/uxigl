# Carousel

**TR:** `snap` (kesikli slayt geçişi) ve `marquee` (sonsuz kayan şerit) modlarını destekleyen, klavye navigasyonlu, erişilebilir ve Light/Dark tema uyumlu karusel bileşeni.  
**EN:** Accessible, theme-aware carousel supporting both discrete `snap` slide navigation and infinite `marquee` scrolling powered by `useInfiniteMarquee`.

```tsx
import { Carousel } from 'truncgil-uxigl';
```

## Kullanım / Usage

```tsx
import { Carousel } from 'truncgil-uxigl';

const slides = [
  { id: '1', badge: 'New', title: 'Glass Surfaces', subtitle: 'Translucent Apple HIG layers' },
  { id: '2', badge: 'Core', title: 'Tonal Depth', subtitle: 'Material You semantic tokens' },
  { id: '3', badge: 'Motion', title: 'Spring Physics', subtitle: 'Reduced-motion aware transitions' },
];

export function CarouselExample() {
  return (
    <Carousel
      items={slides}
      mode="snap"
      variant="glass"
      slidesPerView={1}
      loop
      showArrows
      showDots
      ariaLabel="Feature highlights"
    />
  );
}
```

## Props

| Prop | Type | Default | TR / EN Açıklama / Description |
| :--- | :--- | :--- | :--- |
| `items` | `CarouselSlideItem[]` | `undefined` | Yapılandırılmış slayt verileri (`id`, `title`, `subtitle`, `badge`, `media`, `content`) / Structured slide items |
| `children` | `ReactNode` | `undefined` | `items` verilmediğinde kullanılan özel slayt öğeleri / Custom slide nodes used when `items` is omitted |
| `mode` | `'snap' \| 'marquee'` | `'snap'` | Kesikli slayt geçişi veya sonsuz kayan şerit / Discrete snap navigation or infinite marquee strip |
| `variant` | `'glass' \| 'tonal' \| 'elevated' \| 'outlined'` | `'glass'` | Slayt kart yüzeyi materyal varyantı / Slide card surface variant |
| `slidesPerView` | `1 \| 2 \| 3` | `1` | `snap` modunda görünür slayt sayısı / Number of visible slides in `snap` mode |
| `gap` | `number` | `16` | Slaytlar arası boşluk (px) / Spacing between slides in px |
| `loop` | `boolean` | `true` | `snap` modunda başa/sona döngü / Wraps navigation at slide edges |
| `showArrows` | `boolean` | `true` | Önceki/sonraki ok düğmelerini gösterir / Shows prev/next arrow buttons |
| `showDots` | `boolean` | `true` | `snap` modunda nokta göstergelerini gösterir / Shows dot indicators in `snap` mode |
| `autoPlayMs` | `number` | `0` | Otomatik geçiş süresi (ms, `0` kapalı) / Auto-advance interval in ms (`0` disabled) |
| `marqueeSpeedPxPerSec` | `number` | `36` | `marquee` modu hızı (px/sn) / Scroll speed in px/s for `marquee` mode |
| `activeIndex` | `number` | `undefined` | Kontrollü aktif slayt indeksi / Controlled active slide index |
| `onSlideChange` | `(index: number) => void` | `undefined` | Aktif slayt değişim geri çağrısı / Active slide change callback |
| `ariaLabel` | `string` | `'Carousel'` | Bölge erişilebilir etiketi / Accessible `role="region"` label |

## Erişilebilirlik & Notlar / Accessibility & Notes

- **TR / EN:** Kök kapsayıcı `role="region"`, `aria-roledescription="carousel"` kullanır ve `ArrowLeft` / `ArrowRight` klavye tuşlarıyla gezinme sunar / Root uses `role="region"`, `aria-roledescription="carousel"`, and supports `ArrowLeft` / `ArrowRight` keyboard navigation.
- **TR / EN:** `marquee` modunda 3 kopya (`[0, 1, 2]`) render edilir; klon kopyalar (`copyIdx !== 1`) `aria-hidden="true"` ve `tabIndex={-1}` olarak işaretlenir / In `marquee` mode, 3 copies are rendered and clones (`copyIdx !== 1`) are marked `aria-hidden="true"` with `tabIndex={-1}`.
- **TR / EN:** `autoPlayMs`, hover, focus ve `prefers-reduced-motion` durumlarında otomatik duraklar / Autoplay pauses on hover, focus, and `prefers-reduced-motion`.
