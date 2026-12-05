// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, within, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

vi.hoisted(() => {
  (globalThis as unknown as { __UXIGL_VERSION__: string }).__UXIGL_VERSION__ = '3.0.8';
});

import { ThemeProvider, useTheme } from '../../src/providers/ThemeProvider';
import { ThemeStudioDrawer } from '../../src/features/theme-studio/ThemeStudioDrawer';
import { WorkspaceShellGallery } from '../../src/features/theme-studio/WorkspaceShellGallery';
import {
  OSThemeStudioPanel,
  type OSThemeStudioProps,
} from '../../src/features/osgl/OSThemeStudioPanel';
import type { WorkspaceShellPreset } from '../../src/core/contracts/ThemeContract';

function OSThemeStudioHarness() {
  const theme = useTheme();
  const props: OSThemeStudioProps = {
    theme,
    wallpaper: 'sequoia',
    setWallpaper: vi.fn(),
    bgMode: 'aurora',
    setBgMode: vi.fn(),
    solidBgColor: '#0f172a',
    setSolidBgColor: vi.fn(),
    bgGradColor1: '#1d4ed8',
    setBgGradColor2: vi.fn(),
    bgGradColor2: '#06b6d4',
    setBgGradColor1: vi.fn(),
    customBgUrl: '',
    setCustomBgUrl: vi.fn(),
    uploadedBgDataUrl: '',
    setUploadedBgDataUrl: vi.fn(),
    qualityMode: 'quality',
    setQualityMode: vi.fn(),
    dockVisible: true,
    setDockVisible: vi.fn(),
    widgetsVisible: true,
    setWidgetsVisible: vi.fn(),
    windowAnimation: true,
    setWindowAnimation: vi.fn(),
    windowControlsSide: 'right',
    setWindowControlsSide: vi.fn(),
    iconBgStyle: 'vivid',
    setIconBgStyle: vi.fn(),
    iconSizePx: 54,
    setIconSizePx: vi.fn(),
  };

  return <OSThemeStudioPanel {...props} />;
}

describe('Theme Studio & OS Theme Studio — WAI-ARIA & Keyboard Navigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('ThemeStudioDrawer: renders modal dialog and wires vertical tablist, roving tabIndex, and tabpanel semantics', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <ThemeProvider>
        <ThemeStudioDrawer open={false} onClose={onClose} />
      </ThemeProvider>
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <ThemeProvider>
        <ThemeStudioDrawer open={true} onClose={onClose} />
      </ThemeProvider>
    );

    const dialog = screen.getByRole('dialog', {
      name: 'uxiGL Tema & Görünüm Stüdyosu',
    });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const tablist = screen.getByRole('tablist', {
      name: 'Tema Stüdyosu Kategorileri',
    });
    expect(tablist).toHaveAttribute('aria-orientation', 'vertical');

    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs).toHaveLength(4);
    expect(tabs[0]).toHaveTextContent('Kabuk & Görünüm');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[0]).toHaveAttribute('tabindex', '0');

    for (let i = 1; i < tabs.length; i++) {
      expect(tabs[i]).toHaveAttribute('aria-selected', 'false');
      expect(tabs[i]).toHaveAttribute('tabindex', '-1');
    }

    const panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', tabs[0].getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('aria-labelledby', tabs[0].getAttribute('id'));
  });

  it('ThemeStudioDrawer: navigates vertical tabs via ArrowDown, ArrowUp wrap-around, End, Home, and closes on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <ThemeProvider>
        <ThemeStudioDrawer open={true} onClose={onClose} />
      </ThemeProvider>
    );

    const tablist = screen.getByRole('tablist', {
      name: 'Tema Stüdyosu Kategorileri',
    });
    const tabs = within(tablist).getAllByRole('tab');
    tabs[0].focus();
    expect(tabs[0]).toHaveFocus();

    // ArrowDown -> moves to second tab ('Renkler & Kenarlık')
    await user.keyboard('{ArrowDown}');
    expect(tabs[1]).toHaveFocus();
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[1]).toHaveAttribute('tabindex', '0');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'false');
    expect(tabs[0]).toHaveAttribute('tabindex', '-1');
    let panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', tabs[1].getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('aria-labelledby', tabs[1].getAttribute('id'));

    // ArrowUp -> returns to first tab, then another ArrowUp wraps to last tab ('Efektler & Dışa Aktar')
    await user.keyboard('{ArrowUp}');
    expect(tabs[0]).toHaveFocus();
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowUp}');
    expect(tabs[3]).toHaveFocus();
    expect(tabs[3]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[3]).toHaveAttribute('tabindex', '0');
    panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', tabs[3].getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('aria-labelledby', tabs[3].getAttribute('id'));

    // Home -> jumps to first tab
    await user.keyboard('{Home}');
    expect(tabs[0]).toHaveFocus();
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');

    // End -> jumps to last tab
    await user.keyboard('{End}');
    expect(tabs[3]).toHaveFocus();
    expect(tabs[3]).toHaveAttribute('aria-selected', 'true');

    // Escape -> invokes onClose
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('WorkspaceShellGallery: reflects aria-pressed on Role Default and shell preset cards when switching selections', async () => {
    const user = userEvent.setup();
    const onChangeSpy = vi.fn();

    function StatefulGalleryHarness() {
      const [shell, setShell] = useState<WorkspaceShellPreset>('auto');
      return (
        <WorkspaceShellGallery
          value={shell}
          defaultRoleShell="enterprisegl"
          onChange={(next) => {
            onChangeSpy(next);
            setShell(next);
          }}
        />
      );
    }

    render(<StatefulGalleryHarness />);

    const autoBtn = screen.getByTestId('uxigl-shell-card-auto');
    const enterpriseCard = screen.getByTestId('uxigl-shell-card-enterprisegl');
    const osglCard = screen.getByTestId('uxigl-shell-card-osgl');
    const flowCard = screen.getByTestId('uxigl-shell-card-flowgl');

    // Initial 'auto' state with defaultRoleShell='enterprisegl'
    expect(autoBtn).toHaveAttribute('aria-pressed', 'true');
    expect(enterpriseCard).toHaveAttribute('aria-pressed', 'true');
    expect(osglCard).toHaveAttribute('aria-pressed', 'false');
    expect(flowCard).toHaveAttribute('aria-pressed', 'false');

    // Selecting a concrete preset ('osgl') updates aria-pressed accordingly
    await user.click(osglCard);
    expect(onChangeSpy).toHaveBeenLastCalledWith('osgl');
    expect(osglCard).toHaveAttribute('aria-pressed', 'true');
    expect(autoBtn).toHaveAttribute('aria-pressed', 'false');
    expect(enterpriseCard).toHaveAttribute('aria-pressed', 'false');

    // Clicking Role Default switches back to 'auto'
    await user.click(autoBtn);
    expect(onChangeSpy).toHaveBeenLastCalledWith('auto');
    expect(autoBtn).toHaveAttribute('aria-pressed', 'true');
    expect(enterpriseCard).toHaveAttribute('aria-pressed', 'true');
    expect(osglCard).toHaveAttribute('aria-pressed', 'false');
  });

  it('OSThemeStudioPanel: wires vertical tablist/tabpanel semantics and supports ArrowDown, ArrowUp wrap-around, End, and Home keyboard navigation', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <OSThemeStudioHarness />
      </ThemeProvider>
    );

    const tablist = screen.getByRole('tablist', {
      name: 'OS Tema Stüdyosu Kategorileri',
    });
    expect(tablist).toHaveAttribute('aria-orientation', 'vertical');

    const tabs = within(tablist).getAllByRole('tab');
    expect(tabs).toHaveLength(6);
    expect(tabs[0]).toHaveTextContent('Görünüm');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[0]).toHaveAttribute('tabindex', '0');

    for (let i = 1; i < tabs.length; i++) {
      expect(tabs[i]).toHaveAttribute('aria-selected', 'false');
      expect(tabs[i]).toHaveAttribute('tabindex', '-1');
    }

    let panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', tabs[0].getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('aria-labelledby', tabs[0].getAttribute('id'));
    expect(
      screen.getByRole('heading', { name: 'Görünüm' })
    ).toBeInTheDocument();

    // Focus first tab and navigate with ArrowDown -> 'Duvar Kağıdı'
    tabs[0].focus();
    expect(tabs[0]).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(tabs[1]).toHaveFocus();
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[1]).toHaveAttribute('tabindex', '0');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'false');
    expect(tabs[0]).toHaveAttribute('tabindex', '-1');
    panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', tabs[1].getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('aria-labelledby', tabs[1].getAttribute('id'));
    expect(
      screen.getByRole('heading', { name: 'Duvar Kağıdı' })
    ).toBeInTheDocument();

    // ArrowUp to first tab, then ArrowUp wraps to last tab ('Performans & Sıfırla')
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(tabs[5]).toHaveFocus();
    expect(tabs[5]).toHaveAttribute('aria-selected', 'true');
    expect(tabs[5]).toHaveAttribute('tabindex', '0');
    panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', tabs[5].getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('aria-labelledby', tabs[5].getAttribute('id'));
    expect(
      screen.getByRole('heading', { name: 'Performans & Sıfırla' })
    ).toBeInTheDocument();

    // Home -> jumps to first tab ('Görünüm')
    await user.keyboard('{Home}');
    expect(tabs[0]).toHaveFocus();
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByRole('heading', { name: 'Görünüm' })
    ).toBeInTheDocument();

    // End -> jumps to last tab ('Performans & Sıfırla')
    await user.keyboard('{End}');
    expect(tabs[5]).toHaveFocus();
    expect(tabs[5]).toHaveAttribute('aria-selected', 'true');
    panel = screen.getByRole('tabpanel');
    expect(panel).toHaveAttribute('id', tabs[5].getAttribute('aria-controls'));
    expect(panel).toHaveAttribute('aria-labelledby', tabs[5].getAttribute('id'));
  });
});
