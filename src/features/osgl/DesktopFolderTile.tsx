import React, { useEffect, useRef, useState } from 'react';
import { useOptionalTheme } from '../../providers/ThemeProvider';
import { FolderOpen } from 'lucide-react';
import { GoogleIcon } from '../../components/primitives';
import {
  resolveIconSurface,
  type DesktopFolder,
  type IconBgStyle,
  type OSWorkspaceApp,
} from './types';

export function DesktopFolderTile({
  folder,
  folderApps,
  slotIdx,
  isRenaming,
  isSelected,
  isDragged,
  isDropHighlight,
  iconBoxSize,
  iconGlyphScale = 56,
  barTextColor,
  effectiveIsLightBg,
  isDark,
  primaryColor,
  iconBgStyle,
  iconBgColor,
  iconGradColor1,
  iconGradColor2,
  iconColor,
  onOpenFolder,
  onCommitRename,
  onContextMenu,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  tileRef,
}: {
  folder: DesktopFolder;
  folderApps: OSWorkspaceApp[];
  slotIdx: number;
  isRenaming: boolean;
  isSelected: boolean;
  isDragged: boolean;
  isDropHighlight: boolean;
  iconBoxSize: number;
  iconGlyphScale?: number;
  barTextColor: string;
  effectiveIsLightBg: boolean;
  isDark: boolean;
  primaryColor: string;
  iconBgStyle: IconBgStyle;
  iconBgColor: string;
  iconGradColor1: string;
  iconGradColor2: string;
  iconColor: string;
  onOpenFolder: () => void;
  onCommitRename: (nextName: string) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnd: () => void;
  tileRef?: (el: HTMLDivElement | null) => void;
}) {
  const theme = useOptionalTheme();
  const [draftName, setDraftName] = useState(folder.name);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const accent = folder.color || primaryColor;
  const rawFontScale = (theme?.preferences as { fontScale?: number } | undefined)?.fontScale ?? 1;
  const labelFontScale = rawFontScale > 3 ? rawFontScale / 100 : rawFontScale;
  const labelFontSize = Math.max(9, Math.min(20, Math.round(12 * labelFontScale)));

  useEffect(() => {
    setDraftName(folder.name);
  }, [folder.name]);

  useEffect(() => {
    if (isRenaming && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isRenaming]);

  const previewApps = folderApps.slice(0, 4);
  const miniSize = Math.max(16, Math.floor((iconBoxSize - 18) / 2));
  const glyphRatio = Math.max(36, Math.min(78, iconGlyphScale)) / 100;
  const miniGlyphSize = Math.max(8, Math.round(miniSize * glyphRatio));
  const folderIconSurf = folder.iconNode
    ? resolveIconSurface(
        {
          gradient:
            folder.gradient ||
            `linear-gradient(135deg, ${accent}, color-mix(in srgb, ${accent} 65%, #0f172a))`,
        } as OSWorkspaceApp,
        iconBgStyle,
        accent,
        isDark,
        iconColor,
        iconBgColor,
        iconGradColor1,
        iconGradColor2
      )
    : null;

  return (
    <div
      ref={tileRef}
      key={`folder-${folder.id}-${slotIdx}`}
      role="button"
      tabIndex={0}
      aria-label={`${folder.name} Klasörü`}
      aria-pressed={isSelected}
      data-osgl-folder-id={folder.id}
      data-osgl-selected={isSelected ? 'true' : 'false'}
      draggable={!isRenaming}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      onContextMenu={onContextMenu}
      onClick={(e) => {
        if (isRenaming) return;
        e.stopPropagation();
        onOpenFolder();
      }}
      onKeyDown={(e) => {
        if (isRenaming || e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          onOpenFolder();
        }
      }}
      className="macosgl-app-btn"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 6,
        border: isDropHighlight
          ? `2px solid ${accent}`
          : isSelected
            ? '1.5px solid rgba(96, 165, 250, 0.85)'
            : '1.5px solid transparent',
        background: isDropHighlight
          ? `color-mix(in srgb, ${accent} 26%, rgba(255,255,255,0.16))`
          : isSelected
            ? 'rgba(59, 130, 246, 0.24)'
            : 'transparent',
        borderRadius: 16,
        padding: '6px 4px',
        cursor: 'pointer',
        opacity: isDragged ? 0.45 : 1,
        transform: isDropHighlight ? 'scale(1.06)' : undefined,
        transition: 'transform 0.14s ease, background 0.14s ease, border-color 0.14s ease',
      }}
    >
      <div
        className="macosgl-app-icon-box"
        style={{
          position: 'relative',
          width: iconBoxSize,
          height: iconBoxSize,
          borderRadius: Math.round(iconBoxSize * 0.26),
          background: folderIconSurf
            ? folderIconSurf.background
            : isDark
              ? `linear-gradient(145deg, color-mix(in srgb, ${accent} 28%, rgba(30,41,59,0.78)), rgba(15,23,42,0.72))`
              : `linear-gradient(145deg, color-mix(in srgb, ${accent} 22%, rgba(255,255,255,0.82)), rgba(255,255,255,0.62))`,
          border: folderIconSurf?.border
            ? folderIconSurf.border
            : isDark
              ? '1px solid rgba(255, 255, 255, 0.20)'
              : '1px solid rgba(255, 255, 255, 0.55)',
          backdropFilter: folderIconSurf?.backdropFilter ?? 'blur(16px) saturate(165%)',
          WebkitBackdropFilter: folderIconSurf?.backdropFilter ?? 'blur(16px) saturate(165%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: folder.iconNode ? 0 : 6,
          boxShadow:
            '0 12px 26px rgba(0, 0, 0, 0.30), inset 0 1px 0 rgba(255, 255, 255, 0.45)',
          color: folderIconSurf?.color,
        }}
      >
        {folder.iconNode ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: Math.round(iconBoxSize * 0.58),
              height: Math.round(iconBoxSize * 0.58),
              color: folderIconSurf?.color ?? '#ffffff',
            }}
          >
            {folder.iconNode}
          </span>
        ) : previewApps.length === 0 ? (
          <FolderOpen size={Math.round(iconBoxSize * 0.46)} style={{ color: accent }} />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gridTemplateRows: '1fr 1fr',
              gap: 4,
              width: '100%',
              height: '100%',
              placeItems: 'center',
            }}
          >
            {previewApps.map((app) => {
              const surf = resolveIconSurface(
                app, iconBgStyle, primaryColor, isDark,
                iconColor, iconBgColor, iconGradColor1, iconGradColor2
              );
              return (
                <span
                  key={app.id}
                  style={{
                    width: miniSize,
                    height: miniSize,
                    borderRadius: Math.max(5, Math.round(miniSize * 0.28)),
                    background: surf.background,
                    color: surf.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.22)',
                  }}
                >
                  <span
                    className="osgl-folder-mini-glyph"
                    style={{
                      width: miniGlyphSize,
                      height: miniGlyphSize,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {React.isValidElement(app.iconNode)
                      ? React.cloneElement(
                          app.iconNode as React.ReactElement<{ size?: number; style?: React.CSSProperties }>,
                          {
                            size: miniGlyphSize,
                            style: {
                              ...((app.iconNode as React.ReactElement<{ style?: React.CSSProperties }>).props?.style),
                              width: miniGlyphSize,
                              height: miniGlyphSize,
                            },
                          }
                        )
                      : app.iconNode ?? <GoogleIcon name={app.googleIcon} size={miniGlyphSize} />}
                  </span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {isRenaming ? (
        <input
          ref={inputRef}
          type="text"
          aria-label="Klasör Adı"
          value={draftName}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => setDraftName(e.target.value)}
          onBlur={() => onCommitRename(draftName || folder.name)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter') onCommitRename(draftName || folder.name);
            if (e.key === 'Escape') onCommitRename(folder.name);
          }}
          style={{
            width: iconBoxSize + 32,
            padding: '2px 6px',
            borderRadius: 6,
            border: `1.5px solid ${accent}`,
            background: isDark ? 'rgba(15,23,42,0.92)' : '#ffffff',
            color: isDark ? '#f8fafc' : '#0f172a',
            fontSize: 11.5,
            fontWeight: 700,
            textAlign: 'center',
            outline: 'none',
          }}
        />
      ) : (
        <span
          style={{
            fontSize: labelFontSize,
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: '#ffffff',
            textShadow: '0 1px 4px rgba(0, 0, 0, 0.55), 0 2px 10px rgba(0, 0, 0, 0.25)',
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            textRendering: 'optimizeLegibility',
            textAlign: 'center',
            lineHeight: 1.25,
            padding: '4px 8px',
            margin: '-4px -8px',
            maxWidth: iconBoxSize + 48,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {folder.name}
        </span>
      )}
    </div>
  );
}
