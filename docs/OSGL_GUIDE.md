# OSGL Desktop Workspace Engine Guide (TR / EN)

> **Live Interactive Portal:** `/docs/osgl-workspace`  
> **Primary Exports:** `OSGLApp`, `OSWorkspaceShell`, `OSAuroraCanvas` from `truncgil-uxigl` (`src/features/osgl/`)

---

## 📚 Modular OSGL Documentation

`OSGL` dokümantasyonu odaklanmış ve kolay takip edilebilir 3 modüler rehbere ayrılmıştır:

1. [**Quick Start (`docs/osgl/QUICKSTART.md`)**](./osgl/QUICKSTART.md)  
   Genel bakış, tek satır `<OSGLApp />` kurulumu ve ileri seviye parametrik `<OSWorkspaceShell />` entegrasyonu.
2. [**API & Contracts Reference (`docs/osgl/API_REFERENCE.md`)**](./osgl/API_REFERENCE.md)  
   `OSWorkspaceShellProps` API tablosu ve `OSWorkspaceApp` sözleşmesi.
3. [**Features, Widgets & WebGL Wallpapers (`docs/osgl/FEATURES_AND_WALLPAPERS.md`)**](./osgl/FEATURES_AND_WALLPAPERS.md)  
   WASM Pencere Yöneticisi, Masaüstü Izgarası & Klasörler, Akıllı Dock, 20px Widget Sistemi, 7 WebGL Duvar Kağıdı, OS Tema Stüdyosu, Spotlight (`⌘K`), Kalıcılık ve bağımsız `OSAuroraCanvas`.

---

## Window Focus, Dock & Responsive TopMenuBar Notes (TR / EN)

- **Dock Odak & Fullscreen Önceliği / Dock Focus & Fullscreen Demotion:** Altta kalan (`occluded`) veya `fullscreen` (`zIndex: 3100+`) başka bir pencerenin arkasındaki açık pencerenin Dock ikonuna tek tıklandığında pencere en üst geçerli katmana taşınır ve arka plandaki `fullscreen` pencere temiz biçimde normal katmana indirilir (TopMenuBar/Dock katmanı bozulmaz). Dock çift-tık küçültme (`minimize`) yalnızca ilgili pencere **zaten en üstte ve odakta** iken tetiklenir; altta kalan pencereye çift tıklandığında küçültmek yerine öne getirir.
- **`1024px` (`<= 1120px`) Kompakt Üst Menü Barı / Compact TopMenuBar Breakpoint:** `1024x768` gibi orta genişlikteki ekranlarda sol marka/menü grubu ile sağ aksiyon grubunun çakışmasını önlemek için `<= 1120px` kırılımında `brandSubtitle` rozeti ve `Klasik` buton metni otomatik gizlenir (ikon + erişilebilir `aria-label` korunur), marka başlığı `ellipsis` ile kırpılır ve sol/sağ boşluklar sıkılaştırılır (`0px` çakışma).
- **Kalite / Performans Modu Tek Kaynak Senkronu / Single-Source `webglEnabled` Sync:** `OSWorkspaceShell` içindeki `qualityMode` (`'quality' | 'performance'`) doğrudan `ThemeProvider.preferences.webglEnabled` üzerinden türetilir ve iç içe gölgeleyen ikinci bir `LiquidGlassProvider` açmaz; böylece OSGL Tema Stüdyosu, `QualityModeToggle`, WebGL Aurora arka planı ve Klasik Portal her zaman %100 aynı grafik modunu paylaşır (önizleme iptalinde eski `webglEnabled` durumu geri yüklenir).
