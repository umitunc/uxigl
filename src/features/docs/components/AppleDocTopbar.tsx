import React, { useRef } from 'react';
import { Command, ExternalLink, Menu, Moon, Palette, Sun } from 'lucide-react';
import { UXILogo } from '../../../components/brand/UXILogo';
import { QualityModeToggle } from '../../../components/composites';
import { RouteService } from '../../../core/services/RouteService';
import { useOptionalTheme } from '../../../providers/ThemeProvider';
import { useDocsI18n, type DocsLocale } from '../i18n';

export interface AppleDocTopbarProps {
  standalone?: boolean;
  locale: DocsLocale;
  onLocaleChange: (locale: DocsLocale) => void;
  onToggleMobileMenu: () => void;
  onNavigate?: (sectionId: string, subItemId?: string) => void;
  onOpenCommandPalette?: () => void;
  onOpenThemeStudio?: () => void;
}

const GITHUB_URL = 'https://github.com/umitunc/uxigl';
const LOCALES: readonly DocsLocale[] = ['tr', 'en'];

export const AppleDocTopbar: React.FC<AppleDocTopbarProps> = ({
  standalone = false,
  locale,
  onLocaleChange,
  onToggleMobileMenu,
  onNavigate,
  onOpenCommandPalette,
  onOpenThemeStudio,
}) => {
  const theme = useOptionalTheme();
  const { t, isTR } = useDocsI18n();
  const resolvedMode = theme?.resolvedMode ?? 'dark';
  const langBtnRefs = useRef<Partial<Record<DocsLocale, HTMLButtonElement | null>>>({});
  const version =
    typeof __UXIGL_VERSION__ !== 'undefined' ? __UXIGL_VERSION__ : '3.x';

  const handleLink = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
    subItemId?: string
  ) => {
    if (!onNavigate || RouteService.isModifiedClick(e)) return;
    e.preventDefault();
    onNavigate(sectionId, subItemId);
  };

  const handleLangKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const idx = LOCALES.indexOf(locale);
    const next = LOCALES[(idx + (e.key === 'ArrowRight' ? 1 : -1) + LOCALES.length) % LOCALES.length];
    onLocaleChange(next);
    langBtnRefs.current[next]?.focus();
  };

  return (
    <header className={`uxu-apple-docs__topbar${standalone ? '' : ' uxu-apple-docs__topbar--inline'}`}>
      <div className="uxu-apple-docs__topbar-inner">
        <div className="uxu-apple-docs__topbar-left">
          <button
            type="button"
            className="uxu-apple-docs__icon-btn uxu-apple-docs__mobile-menu-btn"
            onClick={onToggleMobileMenu}
            aria-label={isTR ? 'Menüyü aç' : 'Open menu'}
          >
            <Menu size={16} aria-hidden="true" />
          </button>

          {standalone && (
            <>
              <a href="/" className="uxu-apple-docs__brand" onClick={(e) => handleLink(e, 'landing', 'home')}>
                <UXILogo size={24} />
                <span>uxiGL</span>
                <span className="uxu-apple-docs__brand-badge">Docs</span>
                <span className="uxu-apple-docs__brand-ver">v{version}</span>
              </a>

              <nav className="uxu-apple-docs__top-links" aria-label={isTR ? 'Hızlı bağlantılar' : 'Quick links'}>
                <a href="/" className="uxu-apple-docs__top-link" onClick={(e) => handleLink(e, 'landing', 'home')}>
                  {isTR ? 'Ana Sayfa' : 'Home'}
                </a>
                <a href="/dashboard/overview" className="uxu-apple-docs__top-link" onClick={(e) => handleLink(e, 'dashboard', 'overview')}>
                  Dashboard
                </a>
                <a href="/components/inputs/button" className="uxu-apple-docs__top-link" onClick={(e) => handleLink(e, 'components-inputs', 'button')}>
                  {isTR ? 'Bileşenler' : 'Components'}
                </a>
                <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="uxu-apple-docs__top-link">
                  GitHub
                  <ExternalLink size={12} aria-hidden="true" />
                </a>
              </nav>
            </>
          )}
        </div>

        <div className="uxu-apple-docs__topbar-right">
          {standalone && onOpenCommandPalette && (
            <button
              type="button"
              className="uxu-apple-docs__icon-btn uxu-apple-docs__kbd-pill"
              onClick={onOpenCommandPalette}
              aria-label={isTR ? 'Komut paletini aç' : 'Open command palette'}
            >
              <Command size={13} aria-hidden="true" />
              <span>⌘K</span>
            </button>
          )}

          <div
            className="uxu-apple-docs__lang-switch"
            role="tablist"
            aria-label={t('lang.switcherAriaLabel')}
            onKeyDown={handleLangKeyDown}
          >
            {LOCALES.map((code) => {
              const active = locale === code;
              return (
                <button
                  key={code}
                  ref={(el) => {
                    langBtnRefs.current[code] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  className={`uxu-apple-docs__lang-btn${active ? ' is-active' : ''}`}
                  onClick={() => onLocaleChange(code)}
                >
                  {code === 'tr' ? t('lang.trLabel') : t('lang.enLabel')}
                </button>
              );
            })}
          </div>

          <QualityModeToggle
            locale={locale}
            className="uxu-apple-docs__quality-btn"
            data-testid="docs-quality-toggle"
          />

          <button
            type="button"
            className="uxu-apple-docs__icon-btn"
            onClick={() => theme?.toggleMode()}
            aria-label={
              resolvedMode === 'dark'
                ? isTR
                  ? 'Açık temaya geç'
                  : 'Switch to light theme'
                : isTR
                ? 'Koyu temaya geç'
                : 'Switch to dark theme'
            }
          >
            {resolvedMode === 'dark' ? (
              <Sun size={15} aria-hidden="true" />
            ) : (
              <Moon size={15} aria-hidden="true" />
            )}
          </button>

          {standalone && onOpenThemeStudio && (
            <button
              type="button"
              className="uxu-apple-docs__icon-btn"
              onClick={onOpenThemeStudio}
              aria-label={isTR ? 'Tema Stüdyosunu aç' : 'Open Theme Studio'}
            >
              <Palette size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
