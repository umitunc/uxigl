// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  (globalThis as unknown as { __UXIGL_VERSION__: string }).__UXIGL_VERSION__ =
    '3.6.7';
});

import { ArchitectureDocsView } from '../../../src/features/docs/ArchitectureDocsView';
import type { DocsTopicId } from '../../../src/features/docs/types';
import { ThemeProvider } from '../../../src/providers/ThemeProvider';
import { ToastProvider } from '../../../src/providers/ToastProvider';

function renderDocs(activeTopic: DocsTopicId = 'getting-started', standalone = false) {
  return render(
    <ThemeProvider defaultMode="dark">
      <ToastProvider>
        <ArchitectureDocsView activeTopic={activeTopic} standalone={standalone} />
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('AppleDocsArchitecture — centered shell, short sidebar, dual-theme & vertical flow', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, '', '/docs/getting-started');
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders centered container, sticky sidebar, and vertical main reading column', () => {
    const { container } = renderDocs('getting-started', true);

    expect(container.querySelector('.uxu-apple-docs__topbar')).toBeInTheDocument();
    expect(container.querySelector('.uxu-apple-docs__container')).toBeInTheDocument();
    expect(container.querySelector('.uxu-apple-docs__sidebar')).toBeInTheDocument();
    expect(container.querySelector('.uxu-apple-docs__main')).toBeInTheDocument();
  });

  it('enforces concise icon-equipped sidebar taxonomy without numbers or ampersands', () => {
    renderDocs('getting-started');

    const nav = screen.getByRole('navigation', { name: /Dokümantasyon navigasyonu/i });
    const links = within(nav).getAllByRole('link');
    expect(links.length).toBeGreaterThanOrEqual(45);

    const expectedLabels = [
      'Button',
      'Input',
      'Password',
      'Slider',
      'Carousel',
      'Switch',
      'Modal',
      'SheetGL',
      'FileManGL',
      'OSGL',
    ];
    for (const label of expectedLabels) {
      expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
    }

    for (const link of links) {
      const text = (link.textContent ?? '').trim();
      expect(text.length, `Sidebar label too long: "${text}"`).toBeLessThanOrEqual(16);
      expect(text, `Sidebar label must not contain "&": "${text}"`).not.toContain('&');
      expect(text, `Sidebar label must not start with number: "${text}"`).not.toMatch(/^\d+\./);
      expect(link.querySelector('svg'), `Sidebar item missing icon: "${text}"`).not.toBeNull();
    }
  });

  it('filters sidebar links by bilingual keywords (karusel, password, slider)', async () => {
    const user = userEvent.setup();
    renderDocs('getting-started');

    const sidebar = document.querySelector('.uxu-apple-docs__sidebar') as HTMLElement;
    const searchInput = within(sidebar).getByRole('searchbox');

    await user.type(searchInput, 'karusel');
    const nav = screen.getByRole('navigation', { name: /Dokümantasyon navigasyonu/i });
    expect(within(nav).getByRole('link', { name: 'Carousel' })).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'password');
    expect(within(nav).getByRole('link', { name: 'Password' })).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'slider');
    expect(within(nav).getByRole('link', { name: 'Slider' })).toBeInTheDocument();
  });

  it('renders dedicated atomic pages with preview stage, import bar, code, and props table', () => {
    const cases: Array<{ id: DocsTopicId; heading: string; importMatch: RegExp }> = [
      { id: 'slider', heading: 'Slider', importMatch: /import \{ Slider \} from 'truncgil-uxigl'/i },
      { id: 'carousel', heading: 'Carousel', importMatch: /import \{ Carousel \} from 'truncgil-uxigl'/i },
      { id: 'input', heading: 'Input', importMatch: /import \{ Input \} from 'truncgil-uxigl'/i },
      { id: 'password', heading: 'Password', importMatch: /import \{ PasswordInput \} from 'truncgil-uxigl'/i },
    ];

    for (const c of cases) {
      const { container, unmount } = renderDocs(c.id);
      expect(screen.getByRole('heading', { level: 1, name: c.heading })).toBeInTheDocument();
      expect(container.querySelector('.uxu-doc-import-bar')?.textContent).toMatch(c.importMatch);
      expect(container.querySelector('.uxu-doc-preview')).toBeInTheDocument();
      expect(container.querySelector('.uxu-code-panel-wrapper')).toBeInTheDocument();
      expect(container.querySelector('.uxu-props-table')).toBeInTheDocument();
      unmount();
    }
  });

  it('switches the preview stage independently between Light and Dark modes', async () => {
    const user = userEvent.setup();
    const { container } = renderDocs('slider');

    const previewStage = container.querySelector('.uxu-doc-preview__stage') as HTMLElement;
    expect(previewStage).toHaveAttribute('data-theme', 'dark');

    const previewBar = container.querySelector('.uxu-doc-preview__bar') as HTMLElement;
    await user.click(within(previewBar).getByRole('button', { name: /Light|Açık/i }));
    expect(previewStage).toHaveAttribute('data-theme', 'light');

    await user.click(within(previewBar).getByRole('button', { name: /Dark|Koyu/i }));
    expect(previewStage).toHaveAttribute('data-theme', 'dark');
  });

  it('maintains zero side-by-side .uxu-stage-grid-2 blocks across overview and atomic docs pages', () => {
    const topics: DocsTopicId[] = [
      'getting-started',
      'theming-tokens',
      'layout-shell',
      'cli-shortcuts',
      'osgl-workspace',
      'slider',
      'carousel',
      'password',
      'input',
    ];

    for (const topic of topics) {
      const { container, unmount } = renderDocs(topic);
      const grids = container.querySelectorAll('.uxu-apple-docs__main .uxu-stage-grid-2');
      expect(grids.length, `Found side-by-side .uxu-stage-grid-2 on topic "${topic}"`).toBe(0);
      unmount();
    }
  });

  it('renders clean TR/EN topbar tabs without duplicate flags and toggles Liquid Glass quality mode', async () => {
    const user = userEvent.setup();
    renderDocs('getting-started', true);

    const langGroup = screen.getByRole('tablist', { name: /Dokümantasyon dili/i });
    const trTab = within(langGroup).getByRole('tab', { name: 'TR' });
    const enTab = within(langGroup).getByRole('tab', { name: 'EN' });
    expect(trTab).toHaveTextContent(/^TR$/);
    expect(enTab).toHaveTextContent(/^EN$/);
    await user.click(enTab);
    expect(enTab).toHaveAttribute('aria-selected', 'true');

    const qualityBtn = screen.getByTestId('docs-quality-toggle');
    expect(qualityBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(qualityBtn);
    expect(qualityBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.getAttribute('data-webgl')).toBe('true');
    await user.click(qualityBtn);
    expect(qualityBtn).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement.getAttribute('data-webgl')).toBe('false');
  });
});
