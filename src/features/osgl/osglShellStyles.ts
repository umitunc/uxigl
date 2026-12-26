import React from 'react';
import type { CommandPaletteAction } from '../../components/composites';
import { GoogleIcon } from '../../components/primitives';
import type { OSWorkspaceApp, WindowArrangeMode } from './types';

export const OSGL_SHELL_CSS = `
  html:has([data-osgl-root="true"]),
  body:has([data-osgl-root="true"]) {
    overflow: hidden !important;
    height: 100% !important;
    max-height: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
    overscroll-behavior: none !important;
  }
  .macosgl-scroll::-webkit-scrollbar { width: 12px; height: 12px; }
  .macosgl-scroll::-webkit-scrollbar-track { background: transparent; margin: 10px 0; }
  .macosgl-scroll::-webkit-scrollbar-thumb {
    background-color: transparent;
    border-radius: 999px;
    border: 4px solid transparent;
    background-clip: content-box;
    transition: background-color 220ms ease;
  }
  .macosgl-scroll[data-scrolling="true"]::-webkit-scrollbar-thumb,
  .macosgl-scroll::-webkit-scrollbar-thumb:active {
    background-color: rgba(148, 163, 184, 0.55);
  }
  .macosgl-scroll[data-scrolling="true"]::-webkit-scrollbar-thumb:hover {
    background-color: rgba(100, 116, 139, 0.72);
  }
  @supports not selector(::-webkit-scrollbar) {
    .macosgl-scroll { scrollbar-width: thin; scrollbar-color: transparent transparent; }
    .macosgl-scroll[data-scrolling="true"] { scrollbar-color: rgba(148, 163, 184, 0.5) transparent; }
  }
  .macosgl-app-btn { outline: none; }
  .osgl-dock-app-glyph {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;
    line-height: 1;
  }
  .osgl-dock-app-glyph .uxu-google-icon {
    font-feature-settings: 'liga' 1;
    font-variant-ligatures: normal;
    overflow: hidden;
    text-overflow: clip;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .macosgl-app-icon-box:not([data-glass-host]) { transition: transform 0.16s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.16s ease; }
  .macosgl-app-btn:hover .macosgl-app-icon-box:not([data-glass-host]) { transform: translateY(-3px) scale(1.05); }
  .macosgl-app-btn:active .macosgl-app-icon-box:not([data-glass-host]) { transform: translateY(0) scale(0.96); }
  [data-glass-host][data-osgl-auto-color="true"][data-glass-tone="dark"] { color: #ffffff !important; }
  [data-glass-host][data-osgl-auto-color="true"][data-glass-tone="light"] { color: #0f172a !important; }
  .macosgl-resize-handle { opacity: 0.25; transition: opacity 0.15s ease; }
  .macosgl-resize-handle:hover { opacity: 0.75; }
  @keyframes macosglWinOpen {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  .macosgl-win-anim-open { animation: macosglWinOpen 0.14s ease-out; }
  .macosgl-win-anim-close { opacity: 0 !important; transition: opacity 0.14s ease-out !important; }
  @keyframes macosglWinMinimize {
    0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
    100% { opacity: 0; transform: translate3d(0, 56px, 0) scale(0.86); }
  }
  @keyframes macosglWinMinimizeGenie {
    0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
    48% { opacity: 0.9; transform: translate3d(calc(var(--osgl-dock-dx, 0px) * 0.45), calc(var(--osgl-dock-dy, 180px) * 0.42), 0) scale(0.56); }
    100% { opacity: 0; transform: translate3d(var(--osgl-dock-dx, 0px), var(--osgl-dock-dy, 180px), 0) scale(0.08); }
  }
  @keyframes macosglWinMinimizeScale {
    0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
    100% { opacity: 0; transform: translate3d(calc(var(--osgl-dock-dx, 0px) * 0.65), calc(var(--osgl-dock-dy, 160px) * 0.65), 0) scale(0.18); }
  }
  @keyframes macosglWinMinimizeSlide {
    0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
    100% { opacity: 0; transform: translate3d(calc(var(--osgl-dock-dx, 0px) * 0.35), var(--osgl-dock-dy, 180px), 0) scale(0.82); }
  }
  @keyframes macosglWinMinimizeSuck {
    0% { opacity: 1; transform: translate3d(0, 0, 0) scale(1) skewX(0deg); }
    100% { opacity: 0; transform: translate3d(var(--osgl-dock-dx, 0px), var(--osgl-dock-dy, 180px), 0) scale(0.06) skewX(-6deg); }
  }
  .macosgl-win-anim-minimize,
  .macosgl-win-anim-minimize-genie {
    animation: macosglWinMinimizeGenie var(--osgl-win-anim-dur, 200ms) cubic-bezier(0.32, 0.72, 0, 1) forwards !important;
    transform-origin: center center;
    pointer-events: none !important;
    will-change: transform, opacity;
  }
  .macosgl-win-anim-minimize-scale {
    animation: macosglWinMinimizeScale var(--osgl-win-anim-dur, 200ms) cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
    transform-origin: center center;
    pointer-events: none !important;
    will-change: transform, opacity;
  }
  .macosgl-win-anim-minimize-slide {
    animation: macosglWinMinimizeSlide var(--osgl-win-anim-dur, 200ms) cubic-bezier(0.4, 0, 0.2, 1) forwards !important;
    transform-origin: center center;
    pointer-events: none !important;
    will-change: transform, opacity;
  }
  .macosgl-win-anim-minimize-suck {
    animation: macosglWinMinimizeSuck var(--osgl-win-anim-dur, 200ms) cubic-bezier(0.32, 0.72, 0, 1) forwards !important;
    transform-origin: center center;
    pointer-events: none !important;
    will-change: transform, opacity;
  }
  @keyframes osglWinPreloaderFade {
    0% { opacity: 1; transform: scale(1); }
    68% { opacity: 1; transform: scale(1); }
    100% { opacity: 0; transform: scale(1.03); }
  }
  @keyframes osglWinPreloaderBar {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(220%); }
  }
  .osgl-win-preloader {
    animation: osglWinPreloaderFade var(--osgl-win-preloader-dur, 460ms) cubic-bezier(0.22, 1, 0.36, 1) forwards;
    will-change: transform, opacity;
  }
  .osgl-win-preloader-bar {
    animation: osglWinPreloaderBar 0.75s ease-in-out infinite;
  }
  @keyframes osglWinPulse {
    0%, 100% { transform: scale(1); }
    40% { transform: scale(1.006); }
  }
  .osgl-win-highlight { animation: osglWinPulse 0.28s cubic-bezier(0.22, 1, 0.36, 1); }
  @keyframes osglMenuPop {
    from { opacity: 0; transform: translateY(-5px) scale(0.985); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  .osgl-menubar-dropdown {
    animation: osglMenuPop 0.15s cubic-bezier(0.22, 1, 0.36, 1);
    transform-origin: top left;
  }
  .osgl-menubar-btn {
    transition: background-color 0.14s ease, color 0.14s ease, transform 0.12s ease;
  }
  .osgl-menubar-btn:hover {
    background-color: var(--osgl-bar-pill-bg) !important;
  }
  @media (max-width: 1120px) {
    .osgl-top-menubar { padding: 0 10px !important; gap: 6px !important; }
    .osgl-top-menubar-left { gap: 3px !important; }
    .osgl-top-menubar-brand { max-width: 168px !important; }
    .osgl-top-menubar-subtitle,
    .osgl-top-menubar-classic-label { display: none !important; }
    .osgl-menubar-btn { padding: 4px 7px !important; font-size: 12px !important; }
    .osgl-top-menubar-right { gap: 2px !important; }
  }
  .osgl-window-shell:has(.sheetgl-container--fullscreen) { z-index: 3200 !important; }
  .osgl-window-body:has(.sheetgl-container--fullscreen) { z-index: 20 !important; }
  .osgl-window-body:not(:has(.sheetgl-container--fullscreen)) {
    container-type: inline-size;
    container-name: osgl-win;
  }
  .osgl-window-body:has([data-osgl-viewport-lock="true"]) {
    overflow-y: hidden !important;
    overflow-x: hidden !important;
  }
  @container osgl-win (max-width: 650px) {
    .osgl-theme-studio {
      display: flex !important;
      flex-direction: column !important;
      margin: 0 !important;
      min-height: 0 !important;
      overflow: visible !important;
    }
    .osgl-theme-studio-aside {
      flex-direction: row !important;
      align-items: center !important;
      flex-shrink: 0 !important;
      min-height: 46px !important;
      overflow-x: auto !important;
      overflow-y: hidden !important;
      border-right: none !important;
      border-bottom: 1px solid var(--uxu-border-subtle) !important;
      padding: 8px 10px !important;
      gap: 6px !important;
    }
    .osgl-theme-studio-aside > button {
      width: auto !important;
      height: 34px !important;
      flex-shrink: 0 !important;
      padding: 5px 10px !important;
    }
    .osgl-theme-studio-main {
      padding: 14px 14px !important;
    }
  }
  @container osgl-win (max-width: 780px) and (min-width: 541px) {
    .osgl-finder-grid-host {
      grid-template-columns: 184px minmax(0, 1fr) !important;
    }
    .osgl-finder-flex-host > aside {
      width: 184px !important;
      min-width: 184px !important;
    }
  }
  @container osgl-win (max-width: 540px) {
    .osgl-finder-grid-host {
      grid-template-columns: minmax(0, 1fr) !important;
    }
    .osgl-finder-grid-host > aside {
      border-right: none !important;
      border-bottom: 1px solid var(--border) !important;
    }
    .osgl-finder-flex-host {
      flex-direction: column !important;
    }
    .osgl-finder-flex-host > aside {
      width: 100% !important;
      border-right: none !important;
      border-bottom: 1px solid var(--border) !important;
    }
  }
`;

export function buildSpotlightActions(params: {
  allApps: OSWorkspaceApp[];
  openApp: (id: string) => void;
  arrangeWindows: (mode: WindowArrangeMode) => void;
  onSwitchToClassic?: () => void;
}): CommandPaletteAction[] {
  const appActions: CommandPaletteAction[] = params.allApps.map((app) => ({
    id: `os-app-${app.id}`,
    title: app.label,
    subtitle: app.description ?? `${app.category} penceresini aç`,
    category: app.category,
    icon: app.iconNode ?? React.createElement(GoogleIcon, { name: app.googleIcon, size: 18 }),
    onSelect: () => params.openApp(app.id),
  }));

  return [
    ...appActions,
    {
      id: 'os-arrange-side-by-side',
      title: 'Pencereleri Yan Yana Diz (Sol / Sağ)',
      subtitle: 'Açık pencereleri yan yana böler',
      category: 'Pencere Yönetimi',
      onSelect: () => params.arrangeWindows('side-by-side'),
    },
    {
      id: 'os-arrange-quadrants',
      title: 'Pencereleri 4 Köşeye Böl (2×2 Kadran)',
      subtitle: 'Açık pencereleri sol üst, sağ üst, sol alt ve sağ alt 4 parçaya böler',
      category: 'Pencere Yönetimi',
      onSelect: () => params.arrangeWindows('quadrants'),
    },
    {
      id: 'os-arrange-grid',
      title: 'Pencereleri Izgara Diz',
      subtitle: 'Açık pencereleri eşit ızgaraya yerleştirir',
      category: 'Pencere Yönetimi',
      onSelect: () => params.arrangeWindows('grid'),
    },
    ...(params.onSwitchToClassic
      ? [
          {
            id: 'os-switch-classic',
            title: 'Klasik Web Görünümüne Geç',
            subtitle: 'Sol menülü klasik web uygulaması arayüzüne geçer',
            category: 'Görünüm',
            onSelect: params.onSwitchToClassic,
          },
        ]
      : []),
  ];
}
