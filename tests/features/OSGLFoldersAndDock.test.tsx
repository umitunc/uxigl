// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, within, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

vi.hoisted(() => {
  (globalThis as unknown as { __UXIGL_VERSION__: string }).__UXIGL_VERSION__ = '3.1.9';
});

import { DesktopFolderTile } from '../../src/features/osgl/DesktopFolderTile';
import { DesktopFolderPopoverModal } from '../../src/features/osgl/DesktopFolderPopoverModal';
import { FolderAppCatalogEditor } from '../../src/features/osgl/FolderAppCatalogEditor';
import { Dock } from '../../src/features/osgl/Dock';
import { DockCustomizerPopover } from '../../src/features/osgl/DockCustomizerPopover';
import { FOLDER_COLOR_PRESETS } from '../../src/features/osgl/desktopFoldersAndDock';
import type { DesktopFolder, OSWorkspaceApp } from '../../src/features/osgl/types';

const SAMPLE_APPS: OSWorkspaceApp[] = [
  {
    id: 'finance',
    label: 'Finans Yönetimi',
    shortLabel: 'Finans',
    googleIcon: 'account_balance',
    category: 'Muhasebe',
    gradient: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
  },
  {
    id: 'crm',
    label: 'Müşteri İlişkileri',
    shortLabel: 'CRM',
    googleIcon: 'groups',
    category: 'Satış',
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
  },
  {
    id: 'inventory',
    label: 'Stok Takibi',
    shortLabel: 'Stok',
    googleIcon: 'inventory_2',
    category: 'Lojistik',
    gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
  },
  {
    id: 'analytics',
    label: 'Analitik Raporlar',
    shortLabel: 'Analitik',
    googleIcon: 'bar_chart',
    category: 'Raporlama',
    gradient: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
  },
];

const BASE_FOLDER: DesktopFolder = {
  id: 'folder-ops',
  name: 'Operasyonlar',
  appIds: ['finance', 'crm'],
  color: FOLDER_COLOR_PRESETS[0],
};

describe('OSGL Desktop Folders & Dock — WAI-ARIA & Keyboard Support', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('DesktopFolderTile: exposes button semantics, aria-pressed selection state, and activates on Enter/Space except while renaming', async () => {
    const user = userEvent.setup();
    const onOpenFolder = vi.fn();
    const onCommitRename = vi.fn();

    const baseProps = {
      folder: BASE_FOLDER,
      folderApps: SAMPLE_APPS.slice(0, 2),
      slotIdx: 0,
      isRenaming: false,
      isSelected: true,
      isDragged: false,
      isDropHighlight: false,
      iconBoxSize: 56,
      barTextColor: '#ffffff',
      effectiveIsLightBg: false,
      isDark: false,
      primaryColor: '#2563eb',
      iconBgStyle: 'vivid' as const,
      iconBgColor: '',
      iconGradColor1: '#2563eb',
      iconGradColor2: '#06b6d4',
      iconColor: '',
      onOpenFolder,
      onCommitRename,
      onContextMenu: vi.fn(),
      onDragStart: vi.fn(),
      onDragOver: vi.fn(),
      onDragLeave: vi.fn(),
      onDrop: vi.fn(),
      onDragEnd: vi.fn(),
    };

    const { rerender } = render(<DesktopFolderTile {...baseProps} />);

    const folderBtn = screen.getByRole('button', { name: 'Operasyonlar Klasörü' });
    expect(folderBtn).toHaveAttribute('tabindex', '0');
    expect(folderBtn).toHaveAttribute('aria-pressed', 'true');

    // Focus and activate with Enter and Space
    folderBtn.focus();
    expect(folderBtn).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onOpenFolder).toHaveBeenCalledTimes(1);

    await user.keyboard(' ');
    expect(onOpenFolder).toHaveBeenCalledTimes(2);

    // Unselected state reflects aria-pressed="false"
    rerender(<DesktopFolderTile {...baseProps} isSelected={false} />);
    expect(folderBtn).toHaveAttribute('aria-pressed', 'false');

    // While renaming, Enter/Space inside rename input MUST NOT invoke onOpenFolder
    rerender(<DesktopFolderTile {...baseProps} isRenaming={true} isSelected={false} />);
    const renameInput = screen.getByRole('textbox', { name: 'Klasör Adı' });
    expect(renameInput).toHaveFocus();
    await user.keyboard(' Yeni{Enter}');
    expect(onOpenFolder).toHaveBeenCalledTimes(2);
    expect(onCommitRename).toHaveBeenCalled();
  });

  it('DesktopFolderPopoverModal & FolderAppCatalogEditor: wires dialog, accessible app launch buttons, settings aria-expanded/aria-pressed, catalog filtering, and Escape dismissal', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onOpenApp = vi.fn();
    const onRecolorSpy = vi.fn();
    const onSetAppsSpy = vi.fn();

    function StatefulFolderPopoverHarness() {
      const [folder, setFolder] = useState<DesktopFolder>(BASE_FOLDER);
      return (
        <DesktopFolderPopoverModal
          folder={folder}
          allDesktopApps={SAMPLE_APPS}
          isDark={false}
          primaryColor="#2563eb"
          iconBgStyle="vivid"
          iconBgColor=""
          iconGradColor1="#2563eb"
          iconGradColor2="#06b6d4"
          iconColor=""
          onClose={onClose}
          onOpenApp={onOpenApp}
          onRenameFolder={(_id, nextName) => setFolder((prev) => ({ ...prev, name: nextName }))}
          onRecolorFolder={(id, color) => {
            onRecolorSpy(id, color);
            setFolder((prev) => ({ ...prev, color }));
          }}
          onSetFolderApps={(id, nextAppIds) => {
            onSetAppsSpy(id, nextAppIds);
            setFolder((prev) => ({ ...prev, appIds: nextAppIds }));
          }}
          onRemoveAppFromFolder={vi.fn()}
          onDissolveFolder={vi.fn()}
        />
      );
    }

    render(<StatefulFolderPopoverHarness />);

    const dialog = screen.getByRole('dialog', { name: 'Operasyonlar Klasörü' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    // App launch button inside grid is queryable by accessible aria-label
    const financeLaunchBtn = screen.getByRole('button', { name: 'Finans Yönetimi' });
    await user.click(financeLaunchBtn);
    expect(onOpenApp).toHaveBeenCalledWith('finance');
    expect(onClose).toHaveBeenCalledTimes(1);

    // Settings toggle updates aria-expanded
    const settingsBtn = screen.getByRole('button', { name: 'Klasör Ayarları' });
    expect(settingsBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(settingsBtn);
    expect(settingsBtn).toHaveAttribute('aria-expanded', 'true');

    // Accent color presets expose aria-pressed accurately
    expect(
      screen.getByRole('button', { name: `Klasör rengi ${FOLDER_COLOR_PRESETS[0]}` })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: `Klasör rengi ${FOLDER_COLOR_PRESETS[1]}` })
    ).toHaveAttribute('aria-pressed', 'false');

    await user.click(
      screen.getByRole('button', { name: `Klasör rengi ${FOLDER_COLOR_PRESETS[1]}` })
    );
    expect(onRecolorSpy).toHaveBeenCalledWith(BASE_FOLDER.id, FOLDER_COLOR_PRESETS[1]);

    // Re-open settings bar (updating folder reference resets settings panel) and confirm updated aria-pressed
    await user.click(screen.getByRole('button', { name: 'Klasör Ayarları' }));
    expect(
      screen.getByRole('button', { name: `Klasör rengi ${FOLDER_COLOR_PRESETS[1]}` })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: `Klasör rengi ${FOLDER_COLOR_PRESETS[0]}` })
    ).toHaveAttribute('aria-pressed', 'false');

    // Edit apps toggle updates aria-pressed and mounts FolderAppCatalogEditor
    const editAppsBtn = screen.getByRole('button', { name: /Ekle \/ Çıkar/i });
    expect(editAppsBtn).toHaveAttribute('aria-pressed', 'false');
    await user.click(editAppsBtn);
    expect(screen.getByRole('button', { name: /Bitti/i })).toHaveAttribute('aria-pressed', 'true');

    // Inside mounted FolderAppCatalogEditor: verify initial aria-pressed, search filtering, and toggle callback
    expect(screen.getByRole('button', { name: 'Finans Yönetimi' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    const catalogSearch = screen.getByRole('searchbox', {
      name: 'Klasöre eklenecek modülü ara',
    });
    await user.type(catalogSearch, 'Stok');

    const inventoryToggle = screen.getByRole('button', { name: 'Stok Takibi' });
    expect(inventoryToggle).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByRole('button', { name: 'Finans Yönetimi' })).not.toBeInTheDocument();

    await user.click(inventoryToggle);
    expect(onSetAppsSpy).toHaveBeenCalledWith(BASE_FOLDER.id, ['finance', 'crm', 'inventory']);

    // Pressing Escape invokes onClose
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('FolderAppCatalogEditor: filters apps via accessible search input and toggles aria-pressed cleanly', async () => {
    const user = userEvent.setup();

    function StatefulCatalogHarness() {
      const [folder, setFolder] = useState<DesktopFolder>(BASE_FOLDER);
      const [filterText, setFilterText] = useState('');
      const q = filterText.trim().toLocaleLowerCase('tr-TR');
      const filteredCatalog = q
        ? SAMPLE_APPS.filter(
            (a) =>
              a.label.toLocaleLowerCase('tr-TR').includes(q) ||
              a.category.toLocaleLowerCase('tr-TR').includes(q)
          )
        : SAMPLE_APPS;

      return (
        <FolderAppCatalogEditor
          folder={folder}
          filteredCatalog={filteredCatalog}
          filterText={filterText}
          setFilterText={setFilterText}
          isDark={false}
          accent={FOLDER_COLOR_PRESETS[0]}
          onSetFolderApps={(_id, nextAppIds) =>
            setFolder((prev) => ({ ...prev, appIds: nextAppIds }))
          }
        />
      );
    }

    render(<StatefulCatalogHarness />);

    const searchInput = screen.getByRole('searchbox', {
      name: 'Klasöre eklenecek modülü ara',
    });
    const inventoryBtn = screen.getByRole('button', { name: 'Stok Takibi' });
    expect(inventoryBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Finans Yönetimi' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    await user.type(searchInput, 'Stok');
    expect(screen.queryByRole('button', { name: 'Finans Yönetimi' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Stok Takibi' }));
    expect(screen.getByRole('button', { name: 'Stok Takibi' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    await user.click(screen.getByRole('button', { name: 'Stok Takibi' }));
    expect(screen.getByRole('button', { name: 'Stok Takibi' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  it('Dock: exposes toolbar semantics, customizer aria-haspopup="dialog", overflow menu/menuitem roles, and Escape dismissal', async () => {
    const user = userEvent.setup();
    const onOpenApp = vi.fn();
    const onOpenDockCustomizer = vi.fn();

    render(
      <Dock
        dockApps={SAMPLE_APPS}
        allApps={SAMPLE_APPS}
        isDark={false}
        glassBlur={16}
        windows={[]}
        iconBgStyle="vivid"
        iconBgColor=""
        iconGradColor1="#2563eb"
        iconGradColor2="#06b6d4"
        iconColor=""
        primaryColor="#2563eb"
        onOpenApp={onOpenApp}
        onOpenDockCustomizer={onOpenDockCustomizer}
        onArrangeSideBySide={vi.fn()}
        onArrangeGrid={vi.fn()}
        onCloseAll={vi.fn()}
        maxVisibleApps={2}
      />
    );

    const toolbar = screen.getByRole('toolbar', { name: 'Uygulama Dock Çubuğu' });
    expect(toolbar).toBeInTheDocument();

    const customizerBtn = screen.getByRole('button', {
      name: 'Dock Simgelerini Özelleştir',
    });
    expect(customizerBtn).toHaveAttribute('aria-haspopup', 'dialog');

    // Overflow button toggles aria-expanded and opens role="menu" with role="menuitem" items
    const overflowBtn = screen.getByRole('button', { name: 'Diğer 2 uygulama' });
    expect(overflowBtn).toHaveAttribute('aria-haspopup', 'menu');
    expect(overflowBtn).toHaveAttribute('aria-expanded', 'false');

    await user.click(overflowBtn);
    expect(overflowBtn).toHaveAttribute('aria-expanded', 'true');

    const overflowMenu = screen.getByRole('menu', { name: 'Diğer uygulamalar' });
    const menuItems = within(overflowMenu).getAllByRole('menuitem');
    expect(menuItems).toHaveLength(2);
    expect(menuItems[0]).toHaveTextContent('Stok Takibi');
    expect(menuItems[1]).toHaveTextContent('Analitik Raporlar');

    // Pressing Escape closes the overflow menu cleanly
    await user.keyboard('{Escape}');
    expect(overflowBtn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('menu', { name: 'Diğer uygulamalar' })).not.toBeInTheDocument();
  });

  it('DockCustomizerPopover: renders modal dialog, filters via accessible searchbox, toggles aria-pressed pin states, and closes on Escape', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onTogglePinSpy = vi.fn();

    function StatefulDockCustomizerHarness() {
      const [dockIds, setDockIds] = useState<string[]>(['finance', 'crm']);
      return (
        <DockCustomizerPopover
          open={true}
          allDesktopApps={SAMPLE_APPS}
          effectiveDockIds={dockIds}
          isDark={false}
          primaryColor="#2563eb"
          iconBgStyle="vivid"
          iconBgColor=""
          iconGradColor1="#2563eb"
          iconGradColor2="#06b6d4"
          iconColor=""
          onTogglePinToDock={(appId) => {
            onTogglePinSpy(appId);
            setDockIds((prev) =>
              prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
            );
          }}
          onReorderDock={vi.fn()}
          onResetDockToDefault={vi.fn()}
          onClose={onClose}
        />
      );
    }

    render(<StatefulDockCustomizerHarness />);

    const dialog = screen.getByRole('dialog', {
      name: 'Alt Dock Simgelerini Özelleştir',
    });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    // Initial aria-pressed states reflect pinned vs unpinned apps
    const financeToggle = screen.getByRole('button', { name: 'Finans Yönetimi' });
    const inventoryToggle = screen.getByRole('button', { name: 'Stok Takibi' });
    expect(financeToggle).toHaveAttribute('aria-pressed', 'true');
    expect(inventoryToggle).toHaveAttribute('aria-pressed', 'false');

    // Filter apps via accessible searchbox
    const searchInput = screen.getByRole('searchbox', { name: 'Modül ara' });
    await user.type(searchInput, 'Stok');
    expect(screen.queryByRole('button', { name: 'Finans Yönetimi' })).not.toBeInTheDocument();

    // Toggling pin updates aria-pressed and invokes callback
    const filteredInventoryToggle = screen.getByRole('button', { name: 'Stok Takibi' });
    await user.click(filteredInventoryToggle);
    expect(onTogglePinSpy).toHaveBeenCalledWith('inventory');
    expect(filteredInventoryToggle).toHaveAttribute('aria-pressed', 'true');

    // Pressing Escape invokes onClose
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
