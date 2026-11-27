import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DesktopFolderTile } from './DesktopFolderTile';
import { DesktopIconTile } from './DesktopIconTile';
import {
  buildDesktopGridOccupants,
  computePreviewDropSlots,
  reorderDesktopGridOnDrop,
  resolveMovingSelectionKeys,
  shouldDropAppsIntoFolder,
} from './desktopGridUtils';
import type { DesktopFolder, FloatingWindowState, IconBgStyle, OSWorkspaceApp } from './types';

export interface DesktopGridProps {
  apps: OSWorkspaceApp[];
  folders?: DesktopFolder[];
  renamingFolderId?: string | null;
  isDark: boolean;
  barTextColor: string;
  effectiveIsLightBg: boolean;
  primaryColor: string;
  iconBgStyle: IconBgStyle;
  iconBgColor: string;
  iconGradColor1: string;
  iconGradColor2: string;
  iconColor: string;
  iconSizePx: number;
  viewportSize: { w: number; h: number };
  iconSlots: Record<string, number>;
  setIconSlots: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  selectedAppIds: string[];
  setSelectedAppIds: React.Dispatch<React.SetStateAction<string[]>>;
  windows: FloatingWindowState[];
  onOpenApp: (id: string) => void;
  onOpenFolder?: (folderId: string) => void;
  onCommitRenameFolder?: (folderId: string, nextName: string) => void;
  onDropAppsIntoFolder?: (folderId: string, appIds: string[]) => void;
  onOpenItemContextMenu?: (e: React.MouseEvent, kind: 'app' | 'folder', targetId: string) => void;
  children?: React.ReactNode;
}

export function DesktopGrid({
  apps, folders = [], renamingFolderId = null, isDark, barTextColor, effectiveIsLightBg,
  primaryColor, iconBgStyle, iconBgColor, iconGradColor1, iconGradColor2, iconColor, iconSizePx,
  viewportSize, iconSlots, setIconSlots, selectedAppIds, setSelectedAppIds, windows,
  onOpenApp, onOpenFolder, onCommitRenameFolder, onDropAppsIntoFolder, onOpenItemContextMenu, children,
}: DesktopGridProps) {
  const [draggedSlotKey, setDraggedSlotKey] = useState<string | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);
  const [selectionBox, setSelectionBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  const gridRootRef = useRef<HTMLDivElement | null>(null);
  const gridCellsRef = useRef<HTMLDivElement | null>(null);
  const marqueeRef = useRef<{ startX: number; startY: number; active: boolean } | null>(null);
  const desktopIconRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const clearMarquee = () => {
      if (marqueeRef.current) {
        marqueeRef.current.active = false;
        marqueeRef.current = null;
      }
      setSelectionBox(null);
    };
    window.addEventListener('pointerup', clearMarquee);
    window.addEventListener('pointercancel', clearMarquee);
    window.addEventListener('blur', clearMarquee);
    window.addEventListener('dragstart', clearMarquee);
    return () => {
      window.removeEventListener('pointerup', clearMarquee);
      window.removeEventListener('pointercancel', clearMarquee);
      window.removeEventListener('blur', clearMarquee);
      window.removeEventListener('dragstart', clearMarquee);
    };
  }, []);

  const iconBoxSize = Math.max(44, Math.min(84, iconSizePx));
  const iconGlyphSize = Math.round(iconBoxSize * 0.56);
  const cellHeight = iconBoxSize + 52;
  const cellWidth = iconBoxSize + 40;
  const availableGridHeight = Math.max(cellHeight, viewportSize.h - 156);
  const rowsPerColumn = Math.max(1, Math.floor((availableGridHeight + 8) / (cellHeight + 8)));
  const colsCount = Math.max(4, Math.floor((viewportSize.w - 36) / (cellWidth + 12)));
  const totalGridSlots = Math.max(apps.length + folders.length, rowsPerColumn * colsCount);

  const slotToOccupant = useMemo(
    () => buildDesktopGridOccupants({ apps, folders, iconSlots, totalGridSlots }),
    [apps, folders, iconSlots, totalGridSlots]
  );

  const previewSlots = useMemo(
    () => computePreviewDropSlots({
      occupantMap: slotToOccupant, draggedSlotKey, targetSlot: dragOverSlot,
      selectedAppIds, rowsPerColumn, colsCount,
    }),
    [slotToOccupant, draggedSlotKey, dragOverSlot, selectedAppIds, rowsPerColumn, colsCount]
  );

  const resolveNearestSlot = (clientX: number, clientY: number): number | null => {
    const gridEl = gridCellsRef.current;
    if (!gridEl) return null;
    const rect = gridEl.getBoundingClientRect();
    const col = Math.max(0, Math.min(colsCount - 1, Math.floor((clientX - rect.left - 4) / (cellWidth + 12))));
    const row = Math.max(0, Math.min(rowsPerColumn - 1, Math.floor((clientY - rect.top - 6) / (cellHeight + 8))));
    return col * rowsPerColumn + row;
  };

  const handleDropOnSlot = (targetSlot: number) => {
    if (!draggedSlotKey) { setDragOverSlot(null); return; }
    const targetOcc = slotToOccupant.get(targetSlot);

    if (
      onDropAppsIntoFolder &&
      targetOcc?.kind === 'folder' &&
      shouldDropAppsIntoFolder({ draggedSlotKey, selectedAppIds, targetOccupant: targetOcc })
    ) {
      const movingApps = resolveMovingSelectionKeys(draggedSlotKey, selectedAppIds);
      onDropAppsIntoFolder(targetOcc.folder.id, movingApps);
      setSelectedAppIds([]);
      setDraggedSlotKey(null);
      setDragOverSlot(null);
      return;
    }

    setIconSlots((prev) => reorderDesktopGridOnDrop({
      apps, folders, prevSlots: prev, draggedSlotKey, targetSlot, selectedAppIds, rowsPerColumn, colsCount,
    }));
    setDraggedSlotKey(null);
    setDragOverSlot(null);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest(
      'button, input, [data-osgl-folder-id], [data-macos-window="true"], [data-macos-dock="true"], [data-macos-context="true"], [data-desktop-widget]'
    )) return;
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {
      // Synthetic pointer events in unit tests may lack active browser pointerId
    }
    if (!(e.ctrlKey || e.metaKey || e.shiftKey)) setSelectedAppIds([]);
    marqueeRef.current = { startX: e.clientX, startY: e.clientY, active: true };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const m = marqueeRef.current;
    if (!m || !m.active) return;
    if (e.nativeEvent.isTrusted && e.pointerType === 'mouse' && e.buttons === 0) {
      m.active = false;
      marqueeRef.current = null;
      setSelectionBox(null);
      return;
    }
    const vpLeft = Math.min(m.startX, e.clientX);
    const vpTop = Math.min(m.startY, e.clientY);
    const width = Math.abs(e.clientX - m.startX);
    const height = Math.abs(e.clientY - m.startY);
    if (width < 4 && height < 4) return;
    const rootRect = gridRootRef.current?.getBoundingClientRect();
    setSelectionBox({
      left: vpLeft - (rootRect?.left ?? 0),
      top: vpTop - (rootRect?.top ?? 0),
      width,
      height,
    });
    const activeKeys = new Set<string>();
    slotToOccupant.forEach((occ) => activeKeys.add(occ.slotKey));
    const hits: string[] = [];
    Object.entries(desktopIconRefs.current).forEach(([id, el]) => {
      if (!el || !activeKeys.has(id)) return;
      const r = el.getBoundingClientRect();
      if (!(r.right < vpLeft || r.left > vpLeft + width || r.bottom < vpTop || r.top > vpTop + height)) {
        hits.push(id);
      }
    });
    setSelectedAppIds(hits);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (marqueeRef.current) {
      try {
        if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore synthetic release errors
      }
      marqueeRef.current.active = false;
      marqueeRef.current = null;
    }
    setSelectionBox(null);
  };

  const handleSurfaceDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (!draggedSlotKey) return;
    if ((e.target as HTMLElement).closest('[data-macos-dock="true"], [data-macos-window="true"], [data-desktop-widget]')) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    const nearest = resolveNearestSlot(e.clientX, e.clientY);
    if (nearest !== null && dragOverSlot !== nearest) setDragOverSlot(nearest);
  };

  const handleSurfaceDrop = (e: React.DragEvent<HTMLDivElement>) => {
    if (!draggedSlotKey) return;
    if ((e.target as HTMLElement).closest('[data-macos-dock="true"], [data-macos-window="true"], [data-desktop-widget]')) return;
    e.preventDefault();
    const nearest = resolveNearestSlot(e.clientX, e.clientY);
    if (nearest !== null) handleDropOnSlot(nearest);
  };

  return (
    <div
      ref={gridRootRef}
      data-testid="osgl-desktop-grid"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDragOver={handleSurfaceDragOver}
      onDrop={handleSurfaceDrop}
      style={{
        position: 'relative', flex: 1, padding: '14px 24px 96px',
        overflow: 'hidden', userSelect: 'none', WebkitUserSelect: 'none',
      }}
    >
      <div
        ref={gridCellsRef}
        className="macosgl-scroll"
        style={{
          display: 'grid', gridAutoFlow: 'column',
          gridTemplateRows: `repeat(${rowsPerColumn}, ${cellHeight}px)`,
          gridTemplateColumns: `repeat(${colsCount}, ${cellWidth}px)`,
          gap: '8px 12px', padding: '6px 4px', width: '100%',
          height: availableGridHeight + 12, overflow: 'hidden', transform: 'translateZ(0)',
        }}
      >
        {Array.from({ length: rowsPerColumn * colsCount }, (_, slotIdx) => {
          const occ = slotToOccupant.get(slotIdx);
          const isDropHighlight = draggedSlotKey !== null && previewSlots.has(slotIdx);

          if (!occ) {
            return (
              <div
                key={`slot-${slotIdx}`}
                data-osgl-slot={slotIdx}
                onDragOver={(e) => {
                  if (!draggedSlotKey) return;
                  e.preventDefault();
                  e.stopPropagation();
                  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
                  if (dragOverSlot !== slotIdx) setDragOverSlot(slotIdx);
                }}
                onDragLeave={() => { if (dragOverSlot === slotIdx) setDragOverSlot(null); }}
                onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleDropOnSlot(slotIdx); }}
                style={{
                  width: cellWidth, height: cellHeight, borderRadius: 16,
                  border: isDropHighlight ? '1.5px dashed rgba(255,255,255,0.72)' : '1.5px solid transparent',
                  backgroundColor: isDropHighlight ? 'rgba(255,255,255,0.14)' : 'transparent',
                }}
              />
            );
          }

          if (occ.kind === 'folder') {
            const folderApps = occ.folder.appIds
              .map((id) => apps.find((a) => a.id === id))
              .filter((a): a is OSWorkspaceApp => Boolean(a));
            const isPartOfFolderDrag = draggedSlotKey === occ.slotKey ||
              (draggedSlotKey !== null && selectedAppIds.length > 1 && selectedAppIds.includes(draggedSlotKey) && selectedAppIds.includes(occ.slotKey));
            return (
              <DesktopFolderTile
                key={occ.slotKey} folder={occ.folder} folderApps={folderApps} slotIdx={slotIdx}
                tileRef={(el) => {
                  if (el) desktopIconRefs.current[occ.slotKey] = el;
                  else delete desktopIconRefs.current[occ.slotKey];
                }}
                isRenaming={renamingFolderId === occ.folder.id}
                isSelected={selectedAppIds.includes(occ.slotKey)}
                isDragged={isPartOfFolderDrag}
                isDropHighlight={isDropHighlight && draggedSlotKey !== occ.slotKey}
                iconBoxSize={iconBoxSize} barTextColor={barTextColor}
                effectiveIsLightBg={effectiveIsLightBg} isDark={isDark} primaryColor={primaryColor}
                iconBgStyle={iconBgStyle} iconBgColor={iconBgColor}
                iconGradColor1={iconGradColor1} iconGradColor2={iconGradColor2} iconColor={iconColor}
                onOpenFolder={() => { setSelectedAppIds([occ.slotKey]); onOpenFolder?.(occ.folder.id); }}
                onToggleSelect={() => {
                  setSelectedAppIds((prev) => prev.includes(occ.slotKey) ? prev.filter((id) => id !== occ.slotKey) : [...prev, occ.slotKey]);
                }}
                onCommitRename={(nextName) => onCommitRenameFolder?.(occ.folder.id, nextName)}
                onContextMenu={(e) => {
                  e.preventDefault(); e.stopPropagation();
                  if (!selectedAppIds.includes(occ.slotKey)) setSelectedAppIds([occ.slotKey]);
                  onOpenItemContextMenu?.(e, 'folder', occ.folder.id);
                }}
                onDragStart={(e) => {
                  if (e.dataTransfer) {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/osgl-slot-key', occ.slotKey);
                  }
                  if (!selectedAppIds.includes(occ.slotKey)) setSelectedAppIds([occ.slotKey]);
                  setDraggedSlotKey(occ.slotKey);
                }}
                onDragOver={(e) => {
                  e.preventDefault(); e.stopPropagation();
                  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
                  if (dragOverSlot !== slotIdx) setDragOverSlot(slotIdx);
                }}
                onDragLeave={() => { if (dragOverSlot === slotIdx) setDragOverSlot(null); }}
                onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleDropOnSlot(slotIdx); }}
                onDragEnd={() => { setDraggedSlotKey(null); setDragOverSlot(null); }}
              />
            );
          }

          const app = occ.app;
          const isPartOfDrag = draggedSlotKey === app.id ||
            (draggedSlotKey !== null && selectedAppIds.length > 1 && selectedAppIds.includes(draggedSlotKey) && selectedAppIds.includes(app.id));

          return (
            <DesktopIconTile
              key={app.id} app={app} slotIdx={slotIdx}
              buttonRef={(el) => {
                if (el) desktopIconRefs.current[app.id] = el;
                else delete desktopIconRefs.current[app.id];
              }}
              isOpen={windows.some((w) => w.appId === app.id)}
              isSelected={selectedAppIds.includes(app.id)}
              isDragged={isPartOfDrag}
              isDropHighlight={isDropHighlight && !isPartOfDrag}
              iconBoxSize={iconBoxSize} iconGlyphSize={iconGlyphSize}
              barTextColor={barTextColor} effectiveIsLightBg={effectiveIsLightBg}
              isDark={isDark} primaryColor={primaryColor} iconBgStyle={iconBgStyle}
              iconBgColor={iconBgColor} iconGradColor1={iconGradColor1}
              iconGradColor2={iconGradColor2} iconColor={iconColor}
              onDragStart={(e) => {
                if (e.dataTransfer) {
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/osgl-app-id', app.id);
                }
                if (!selectedAppIds.includes(app.id)) setSelectedAppIds([app.id]);
                setDraggedSlotKey(app.id);
              }}
              onDragOver={(e) => {
                e.preventDefault(); e.stopPropagation();
                if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
                if (dragOverSlot !== slotIdx) setDragOverSlot(slotIdx);
              }}
              onDragLeave={() => { if (dragOverSlot === slotIdx) setDragOverSlot(null); }}
              onDrop={(e) => { e.preventDefault(); e.stopPropagation(); handleDropOnSlot(slotIdx); }}
              onDragEnd={() => { setDraggedSlotKey(null); setDragOverSlot(null); }}
              onContextMenu={(e) => {
                e.preventDefault(); e.stopPropagation();
                if (!selectedAppIds.includes(app.id)) setSelectedAppIds([app.id]);
                onOpenItemContextMenu?.(e, 'app', app.id);
              }}
              onClick={(e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey) {
                  e.stopPropagation();
                  setSelectedAppIds((prev) => prev.includes(app.id) ? prev.filter((id) => id !== app.id) : [...prev, app.id]);
                  return;
                }
                setSelectedAppIds([app.id]);
                onOpenApp(app.id);
              }}
            />
          );
        })}
      </div>

      {selectionBox && (
        <div
          data-testid="osgl-marquee-box"
          aria-hidden="true"
          style={{
            position: 'absolute', left: selectionBox.left, top: selectionBox.top,
            width: selectionBox.width, height: selectionBox.height,
            backgroundColor: 'rgba(59, 130, 246, 0.16)', border: '1px solid rgba(96, 165, 250, 0.78)',
            borderRadius: 5, pointerEvents: 'none', zIndex: 90,
          }}
        />
      )}

      {children}
    </div>
  );
}
