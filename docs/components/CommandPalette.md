# CommandPalette

**TR:** `⌘K` / `Ctrl+K` Spotlight tarzı anlık komut arama ve çalıştırma modalı; `createPortal`, klavye gezinmesi ve WAI-ARIA `listbox`/`option` semantiği sunar.  
**EN:** Spotlight-style `⌘K` / `Ctrl+K` command search modal rendered via `createPortal` with full keyboard navigation and WAI-ARIA `listbox`/`option` semantics.

```tsx
import { CommandPalette, useKeyboardShortcut, type CommandActionItem } from 'truncgil-uxigl';
```

## Kullanım / Usage

```tsx
import { useState } from 'react';
import { CommandPalette, useKeyboardShortcut, type CommandActionItem } from 'truncgil-uxigl';

export function CommandPaletteExample() {
  const [open, setOpen] = useState(false);

  useKeyboardShortcut('k', () => setOpen((prev) => !prev), { metaOrCtrl: true });

  const actions: CommandActionItem[] = [
    {
      id: 'open-settings',
      title: 'Tema Ayarları / Theme Settings',
      subtitle: 'Karanlık mod ve palet seçimi',
      category: 'Görünüm / Appearance',
      shortcut: 'G T',
      onSelect: () => console.log('Open Theme Settings'),
    },
  ];

  return (
    <CommandPalette
      open={open}
      onClose={() => setOpen(false)}
      actions={actions}
      placeholder="Komut veya sayfa ara... / Search commands..."
    />
  );
}
```

## Props

| Prop | Type | Default | TR / EN Açıklama / Description |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | Required | Komut paleti görünürlük durumu / Controls whether the palette dialog is mounted |
| `onClose` | `() => void` | Required | Arka plan tıklaması, `Escape` veya komut seçimi sonrası çağrılır / Fired on backdrop click, `Escape`, or command selection |
| `actions` | `CommandActionItem[]` (`CommandPaletteAction[]`) | Required | `{ id, title, subtitle?, category, icon?, shortcut?, keywords?, onSelect }` komut listesi / Searchable executable action items |
| `placeholder` | `string` | `'Komut, bileşen veya tema ara...'` | Arama kutusu ipucu ve `aria-label` metni / Search input placeholder and accessible label |

## Erişilebilirlik & Notlar / Accessibility & Notes

- **TR / EN:** `ArrowDown`, `ArrowUp`, `Home`, `End`, `Enter` ve `Escape` tuşlarıyla tam klavye kontrolü ve otomatik `scrollIntoView` sağlar / Full keyboard navigation with automatic active-item scroll-into-view.
- **TR / EN:** Sonuç listesi `role="listbox"`, her komut öğesi `role="option"` ve `aria-selected` öznitelikleriyle işaretlenir / Exposes `role="listbox"` and `role="option"` with `aria-selected`.
- **TR / EN:** `createPortal` ile `document.body` üzerine render edilir ve sürükleme-dışarı bırakma (`mouseDownOnBackdropRef`) korumasıyla yanlışlıkla kapanmayı önler / Portals into `document.body` with backdrop drag-out guard.
- **TR / EN:** Opsiyonel `keywords?: readonly string[]` alanı satırda görünmeden Türkçe karakter/büyük-küçük harf duyarsız aramaya dahil edilir (ör. gizli kodlar, T.C./fatura numaraları veya eş anlamlı etiketler) / Optional `keywords?: readonly string[]` participates in Turkish-aware, case-insensitive search filtering without rendering extra visible text in the row.
