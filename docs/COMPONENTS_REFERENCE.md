# uxiGL Component & Engine API Reference

**TR:** `truncgil-uxigl` paketinde dışa aktarılan tüm bileşenler, WebGL motorları, Liquid Glass yapı taşları ve sağlayıcılar için modüler dokümantasyon dizini (`src/index.ts` ile birebir uyumlu).  
**EN:** Modular documentation directory for every component, WebGL engine, Liquid Glass primitive, and provider exported from `truncgil-uxigl` (aligned with `src/index.ts`).

```bash
npm install truncgil-uxigl
```

```tsx
import { ThemeProvider, ToastProvider, Button, Card } from 'truncgil-uxigl';
import 'truncgil-uxigl/styles';
```

---

## 1. Brand Emblems & Icons / Marka & İkonlar

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [BrandEmblems.md](./components/BrandEmblems.md) | `UXILogo`, `GithubIcon`, `GoogleIcon` | Marka monogramı, GitHub simgesi ve Material Symbols değişken ikonu / Brand mark and variable-font icon |

---

## 2. Form & Action Primitives / Form & Eylem Bileşenleri

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [Button.md](./components/Button.md) | `Button` | Standart, toggle, açılır-kapanır, bölünmüş menü ve ikon butonu / Action, toggle, collapsible & split button |
| [Input.md](./components/Input.md) | `Input`, `applyInputMask` | Maskeli (`phone`, `iban`, `tax-id`, `credit-card`, `date-mask`) metin girişi / Masked & validated text input |
| [PasswordInput.md](./components/PasswordInput.md) | `PasswordInput`, `Password`, `evaluatePasswordStrength` | Göster/gizle ve güç göstergeli parola girişi / Revealable password field with strength meter |
| [Select.md](./components/Select.md) | `Select`, `foldTrSearch`, `matchesTrSearch` | Türkçe karakter katlamalı aranabilir açılır liste / Searchable portal dropdown selector |
| [FormControls.md](./components/FormControls.md) | `Textarea`, `Switch`, `Checkbox`, `Slider` | Çok satırlı metin, anahtar, onay kutusu ve kaydırıcı / Textarea, switch, checkbox & slider primitives |
| [EnterpriseInputs.md](./components/EnterpriseInputs.md) | `CurrencyInput`, `DateTimePickerInput`, `MultiSelectTagInput`, `FileUploadDropzone` | KDV'li para birimi, tarih/saat, etiket seçici ve dosya yükleyici / B2B currency, date-time, tags & dropzone |

---

## 3. Feedback & Display Primitives / Geri Bildirim & Gösterim

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [Alert.md](./components/Alert.md) | `Alert` | Satır içi anlamsal uyarı ve durum şeridi / Inline semantic status banner |
| [BadgeAndChip.md](./components/BadgeAndChip.md) | `Badge`, `Chip` | Durum rozeti (opsiyonel `marquee`) ve etkileşimli filtre yongası / Status badge and interactive filter chip |
| [Avatar.md](./components/Avatar.md) | `Avatar`, `AvatarGroup` | Görsel/baş harf avatarı, çevrimiçi durum ve `+N` yığılmış grup / User avatar, presence & stacked group |
| [ProgressAndSkeleton.md](./components/ProgressAndSkeleton.md) | `Progress`, `Skeleton`, `Tooltip` | Doğrusal/dairesel ilerleme, parıltılı iskelet ve kısayol ipucu / Progress, shimmer skeleton & tooltip |
| [Tooltip.md](./components/Tooltip.md) | `Tooltip`, `RichTooltip` | 12 yönlü, yön oklu, kısayol rozetli ve zengin ipucu balonu / 12-direction, arrowed & rich tooltip |
| [Popover.md](./components/Popover.md) | `Popover`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription`, `PopoverBody`, `PopoverFooter`, `PopoverAction` | 12 yönlü, click/hover/focus tetiklemeli etkileşimli açılır panel / 12-direction interactive popover |

---

## 4. Surfaces, Navigation & Overlays / Yüzey, Gezinme & Katmanlar

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [Card.md](./components/Card.md) | `Card` | `glass`, `tonal`, `elevated`, `outlined` yüzey kartı / Multi-material surface container |
| [Carousel.md](./components/Carousel.md) | `Carousel` | `snap` ve sonsuz `marquee` modlu erişilebilir karusel / Accessible snap & infinite marquee carousel |
| [ModalAndDrawer.md](./components/ModalAndDrawer.md) | `Modal`, `Drawer` | WAI-ARIA iletişim kutusu ve 3 yönlü kayan panel / Accessible modal dialog and slide-over drawer |
| [TabsAndSegmentedControl.md](./components/TabsAndSegmentedControl.md) | `Tabs`, `SegmentedControl`, `Accordion`, `Stepper` | Klavye destekli sekmeler, kapsül seçici, akordeon ve adım sihirbazı / Keyboard-accessible tabs, segmented control, accordion & stepper |
| [CommandPalette.md](./components/CommandPalette.md) | `CommandPalette` | `⌘K` / `Ctrl+K` Spotlight komut arama modalı / Global Spotlight command search modal |

---

## 5. Layout Shell / Yerleşim & Kabuk Mimarisi

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [LayoutShell.md](./components/LayoutShell.md) | `Sidebar`, `TopHeader`, `WorkspaceShellGallery` | 5 modlu yan menü, üst çalışma çubuğu ve kabuk galerisi / 5-mode sidebar, top header & shell preset gallery |

---

## 6. Data & Enterprise Modules / Veri & Kurumsal Modüller

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [DataTableAndStatCard.md](./components/DataTableAndStatCard.md) | `DataTable`, `Pagination`, `StatCard` | Sıfır WebGL semantik veri tablosu, sayfalama ve KPI kartı / Semantic HTML table, pagination & sparkline KPI card |
| [EnterpriseModules.md](./components/EnterpriseModules.md) | `Calendar`, `Messenger`, `Kanban`, `Profile`, `Reports`, `Analytics`, `AnalogDigitalClock` | 7 hazır çift dilli (`tr`/`en`) kurumsal uygulama modülü / 7 turnkey bilingual enterprise modules |
| [LandingGLTemplate.md](./components/LandingGLTemplate.md) | `LandingGLTemplate` | Sıfır WebGL/Grid yüklü modüler ürün açılış sayfası şablonu / Zero-WebGL-overhead modular landing page template |
| [SkilloraGLDemo.md](./components/SkilloraGLDemo.md) | `SkilloraGLDemo` | Sıcak editoryal stüdyo öğrenme paneli demosu / Warm editorial studio learning dashboard demo |
| [NuvestaGLDemo.md](./components/NuvestaGLDemo.md) | `NuvestaGLDemo` | 3 kolonlu modern emlak pazaryeri ve konut keşif arayüzü / 3-column modern real estate marketplace demo |
| [IsoGL.md](./components/IsoGL.md) | `IsoGLDemo` | Domain-Driven WebGL izometrik modüler masaüstü ve komut merkezi / Domain-Driven WebGL isometric modular desktop |

---

## 7. WebGL & Adapters / WebGL Motorları

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [WebGLAndAdapters.md](./components/WebGLAndAdapters.md) | `WebGLAuroraCanvas`, `SheetGLGridAdapter`, `FileManGLExplorerAdapter` | Düşük güç WebGL arka plan, 120 FPS SheetGL ve FileManGL VFS / Ambient WebGL canvas, SheetGL DataGrid & FileManGL explorer |

---

## 8. Liquid Glass / WebGL2 Cam Katmanı

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [LiquidGlass.md](./components/LiquidGlass.md) | `LiquidGlassProvider`, `GlassLayer`, `GlassButton`, `GlassActionButton`, `GlassTabs`, `GlassBadge`, `GlassSlideToConfirm`, `GlassCard`, `GlassButtonGroup`, `GlassLens`, `GlassPopup*`, `GlassCounter` | WebGL2 optik kırılma sağlayıcısı ve cam etkileşim bileşenleri / WebGL2 optical refraction provider and glass primitives |

---

## 9. Providers, Theme Studio & OSGL / Sağlayıcılar & Masaüstü Motoru

| Guide | Exported Symbols | TR / EN Özet / Summary |
| :--- | :--- | :--- |
| [ProvidersAndThemeStudio.md](./components/ProvidersAndThemeStudio.md) | `ThemeProvider`, `ToastProvider`, `ThemeStudioDrawer`, `ThemeStudioPanel` | Tema motoru, 5 yönlü bildirim kuyruğu ve canlı Tema Stüdyosu / Theme engine, toast queue & live Theme Studio |
| [OSGL_GUIDE.md](./OSGL_GUIDE.md) | `OSGLApp`, `OSWorkspaceShell`, `FocusTimerWidget`, `Dock`, `TopMenuBar` | Tam kapsamlı OSGL masaüstü çalışma alanı motoru rehberi / Complete OSGL desktop workspace engine guide |
