// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  (globalThis as unknown as { __UXIGL_VERSION__: string }).__UXIGL_VERSION__ =
    '3.4.8';
});

import { ArchitectureDocsView } from '../../../src/features/docs/ArchitectureDocsView';
import { trDictionary } from '../../../src/features/docs/i18n';
import { ToastProvider } from '../../../src/providers/ToastProvider';

function resetEnvironment(): void {
  localStorage.clear();
  document.documentElement.lang = '';
  window.history.replaceState({}, '', '/docs/getting-started');
}

describe('ArchitectureDocsView — streamlined layout without portal header', () => {
  beforeEach(() => {
    resetEnvironment();
  });

  afterEach(() => {
    cleanup();
    resetEnvironment();
    vi.restoreAllMocks();
  });

  it('omits the redundant DocsPortalHeader banner and top chapter pill navigation', () => {
    render(
      <ToastProvider>
        <ArchitectureDocsView />
      </ToastProvider>
    );

    expect(
      screen.queryByText(trDictionary['portal.eyebrow'])
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(trDictionary['portal.title'])
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', {
        name: trDictionary['nav.chaptersAriaLabel'],
      })
    ).not.toBeInTheDocument();
  });

  it('keeps the TR/EN language switcher in the chapter header and switches locale', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ArchitectureDocsView />
      </ToastProvider>
    );

    expect(
      screen.getByRole('heading', { name: /^Kurulum$/i })
    ).toBeInTheDocument();

    const switcher = screen.getByRole('tablist', {
      name: trDictionary['lang.switcherAriaLabel'],
    });
    const enTab = within(switcher).getByRole('tab', {
      name: trDictionary['lang.enLabel'],
    });
    await user.click(enTab);

    expect(
      screen.getByRole('heading', { name: /^Quickstart$/i })
    ).toBeInTheDocument();
  });
});
