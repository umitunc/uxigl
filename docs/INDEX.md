# uxiGL Documentation Index

Welcome to the official documentation for **`truncgil-uxigl` (`uxiGL`)** — the Modular Liquid Glass × Dynamic Tonal Design System, uniting UX, UI, and Hardware-Accelerated WebGL (`SheetGL` + `FileManGL`) in React.

---

## 📚 Official Documentation Guides

0. [**Parameterized Installation, Profiles & Performance Guide (`INSTALLATION_AND_PROFILES.md`)**](./INSTALLATION_AND_PROFILES.md)
   Smart CLI installer (`npx truncgil-uxigl install --profile=landing|core|saas|enterprise|osgl|full`), optional peer dependency management, subpath exports (`truncgil-uxigl/core`, `/landing`, `/osgl`, `/sheet`, `/fileman`), and tree-shaking best practices.

0.5. [**Scalable Demo Architecture & Selective UI Registry Guide (`SCALABLE_DEMOS_AND_UI_REGISTRY.md`)**](./SCALABLE_DEMOS_AND_UI_REGISTRY.md)
   Bilingual TR/EN specification for route-based `React.lazy()` demo code-splitting (`demoRoutes.ts` + `demoRegistry.ts`), props-first (`View` + `Demo`) separation, marquee image/DOM scaling, and selective `npx truncgil-uxigl add screen:<id> / block:<id>` installation (**19 screens, 107 atomic blocks**).

1. [**Master Component & Engine Directory (`COMPONENTS_REFERENCE.md`)**](./COMPONENTS_REFERENCE.md)
   Central TR/EN directory linking all **20 modular per-component guides** under `docs/components/` (Form Primitives, Feedback, Surfaces & Overlays, Layout Shell, Enterprise Modules, WebGL Engines, Liquid Glass, and Providers).

2. [**Architecture, 8pt Spatial Grid & Theming Guide (`ARCHITECTURE_AND_THEMING.md`)**](./ARCHITECTURE_AND_THEMING.md)
   Deep dive into the 8pt Spatial Grid, Liquid Glass vs. Standard Materials, 6 Seed Palettes, live `0px–32px` Border Radius engine, `--uxu-*` CSS custom properties, and core hooks/services (`useTheme`, `useToast`, `RouteService`).

3. [**Ready-Made Enterprise Page Templates & Sidebar Guide (`PAGE_TEMPLATES_GUIDE.md`)**](./PAGE_TEMPLATES_GUIDE.md)
   Guide to the **8 Ready-Made Enterprise Page Templates** (`page-login`, `page-register`, `page-pricing`, `page-profile`, `page-invoice`, `page-kanban`, `page-status`, `page-settings`) and **5 Sidebar Navigation Architectures** (`Sidebar`).

4. [**OSGL Desktop Workspace Engine Guide (`OSGL_GUIDE.md`)**](./OSGL_GUIDE.md)
   Modular TR/EN specification for integrating **`OSGLApp`**, **`OSWorkspaceShell`**, and **`OSAuroraCanvas`**:
   - [Quick Start (`osgl/QUICKSTART.md`)](./osgl/QUICKSTART.md) · [API & Contracts (`osgl/API_REFERENCE.md`)](./osgl/API_REFERENCE.md) · [Features, Widgets & Wallpapers (`osgl/FEATURES_AND_WALLPAPERS.md`)](./osgl/FEATURES_AND_WALLPAPERS.md)

---

## 🧩 Modular Component Guides (`docs/components/`)

For focused, per-module TypeScript Props tables and copy-pasteable TR/EN examples, see the [full directory](./COMPONENTS_REFERENCE.md) or jump directly to key guides:

- **Core Primitives:** [Button](./components/Button.md) · [Input](./components/Input.md) · [PasswordInput](./components/PasswordInput.md) · [Select](./components/Select.md) · [FormControls](./components/FormControls.md) · [EnterpriseInputs](./components/EnterpriseInputs.md)
- **Feedback & Display:** [Alert](./components/Alert.md) · [BadgeAndChip](./components/BadgeAndChip.md) · [Avatar](./components/Avatar.md) · [ProgressAndSkeleton](./components/ProgressAndSkeleton.md)
- **Surfaces & Overlays:** [Card](./components/Card.md) · [Carousel](./components/Carousel.md) · [ModalAndDrawer](./components/ModalAndDrawer.md) · [TabsAndSegmentedControl](./components/TabsAndSegmentedControl.md) · [CommandPalette](./components/CommandPalette.md)
- **Layout & Data:** [LayoutShell](./components/LayoutShell.md) · [DataTableAndStatCard](./components/DataTableAndStatCard.md) · [EnterpriseModules](./components/EnterpriseModules.md) · [LandingGLTemplate](./components/LandingGLTemplate.md)
- **WebGL, Liquid Glass & Providers:** [WebGLAndAdapters](./components/WebGLAndAdapters.md) · [LiquidGlass](./components/LiquidGlass.md) · [ProvidersAndThemeStudio](./components/ProvidersAndThemeStudio.md) · [BrandEmblems](./components/BrandEmblems.md)

---

## 🌐 Live Interactive Documentation Portal Routes

When running the application (`npm run dev` or at `https://uxigl.truncgil.com`), every documentation chapter is accessible via clean bilingual URLs (`?lang=tr` or `?lang=en`):

| URL Route | Documentation Chapter |
| :--- | :--- |
| `/docs/getting-started` | **1. Kurulum, Mimari & Hızlı Başlangıç** (`ThemeProvider`, `ToastProvider`, SOLID Layers) |
| `/docs/form-controls` | **2. Form & Eylem Bileşenleri Rehberi** (Live Sandboxes & Props Tables) |
| `/docs/surfaces-navigation` | **3. Yüzey, Kart, Modal & Gezinme Rehberi** (Live Sandboxes & Props Tables) |
| `/docs/data-feedback-webgl` | **4. Veri, Geri Bildirim, SheetGL & FileManGL Rehberi** |
| `/docs/layout-shell` | **5. 5 Farklı Sidebar Mimarisi & Kurumsal Yerleşim** |
| `/docs/page-templates` | **6. 8 Hazır Kurumsal Sayfa Şablonu** (`Login`, `2FA`, `Pricing`, `Profile`, `Invoice`, `Kanban`, `Status`, `Settings`) |
| `/docs/theming-tokens` | **7. Tema Motoru, Yüzey Materyalleri & CSS Tokenları** |
| `/docs/cli-shortcuts` | **8. 5 Yönlü Toast Bildirim Motoru, Kısayollar & Servisler** (`useToast`, `⌘K`, `RouteService`) |
| `/docs/osgl-workspace` | **OSGL** (`OSGLApp`, `OSWorkspaceShell`, Folders, Dock, Widgets, Wallpapers) |
| `/docs/button` · `/docs/input` · `/docs/password` · `/docs/slider` | **Inputs** (`Button`, `Input`, `Password`, `Textarea`, `Select`, `Checkbox`, `Switch`, `Slider`, `Currency`, `DatePicker`, `Tags`, `Dropzone`) |
| `/docs/card` · `/docs/carousel` · `/docs/tabs` · `/docs/sidebar` | **Surfaces & Nav** (`Card`, `Carousel`, `Tabs`, `Segmented`, `Accordion`, `Stepper`, `Sidebar`, `TopHeader`) |
| `/docs/modal` · `/docs/drawer` · `/docs/toast` · `/docs/badge` | **Overlays & Feedback** (`Modal`, `Drawer`, `Popover`, `Tooltip`, `Command`, `Alert`, `Toast`, `Badge`, `Chip`, `Avatar`, `Progress`, `Skeleton`) |
| `/docs/statcard` · `/docs/datatable` · `/docs/sheetgl` · `/docs/filemangl` | **Data, Modules & Engines** (`StatCard`, `DataTable`, `Kanban`, `Calendar`, `Clock`, `Messenger`, `Icons`, `Liquid Glass`, `SheetGL`, `FileManGL`, `Aurora`) |
