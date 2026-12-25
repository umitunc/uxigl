import React from 'react';
import { Monitor, Moon, Palette, Pipette, Sun } from 'lucide-react';
import { Button } from '../../../../components/primitives';
import { Card, SegmentedControl } from '../../../../components/composites';
import type { ThemeMode } from '../../../../core/contracts/ThemeContract';
import { useTheme } from '../../../../providers/ThemeProvider';
import {
  BRAND_HEX_SWATCHES,
  getSwatchButtonStyle,
  themingSectionStyles,
} from './themingSection.styles';

export interface ThemeSelectionCardProps {
  isTR: boolean;
}

const BrandHexSwatches: React.FC<{
  isTR: boolean;
  activeHex?: string;
  onSelect: (hex: string | undefined) => void;
}> = ({ isTR, activeHex, onSelect }) => (
  <div>
    <div className="uxu-field__label" style={themingSectionStyles.hexLabelRow}>
      <Pipette size={14} aria-hidden="true" />
      <span>
        {isTR ? '3. Özel Marka HEX Rengi (Dinamik Türetme):' : '3. Custom Brand HEX:'}
      </span>
    </div>
    <div className="uxu-stage-row" style={themingSectionStyles.swatchRow}>
      {BRAND_HEX_SWATCHES.map((hex) => {
        const isActive = activeHex === hex;
        return (
          <button
            key={hex}
            type="button"
            aria-label={isTR ? `Özel marka rengi ${hex}` : `Custom brand color ${hex}`}
            aria-pressed={isActive}
            onClick={() => onSelect(hex)}
            style={getSwatchButtonStyle(hex, isActive)}
            title={hex}
          />
        );
      })}
      {activeHex && (
        <Button variant="ghost" size="xs" onClick={() => onSelect(undefined)}>
          {isTR ? 'Temizle' : 'Clear'}
        </Button>
      )}
    </div>
  </div>
);

export const ThemeSelectionCard: React.FC<ThemeSelectionCardProps> = ({ isTR }) => {
  const {
    preferences,
    resolvedMode,
    availablePalettes,
    setMode,
    setSeedPalette,
    setCustomPrimaryHex,
  } = useTheme();

  return (
    <Card
      id="doc-sec-theme-selection"
      variant="glass"
      title={isTR ? 'Tema Seçimi, Mod & Özel Marka Rengi' : 'Theme Selection, Mode & Custom Brand Color'}
      subtitle={isTR ? '6 hazır palet veya özel HEX marka rengi seçin' : 'Choose from 6 seed palettes or custom brand HEX'}
      headerIcon={<Palette size={19} aria-hidden="true" />}
    >
      <div className="uxu-stack-md">
        <SegmentedControl<ThemeMode>
          label={isTR ? '1. Görünüm Modu (Dark / Light / System)' : '1. Appearance Mode'}
          value={preferences.mode}
          onChange={setMode}
          fullWidth
          size="sm"
          options={[
            { value: 'dark', label: 'Dark', icon: <Moon size={14} aria-hidden="true" /> },
            { value: 'light', label: 'Light', icon: <Sun size={14} aria-hidden="true" /> },
            { value: 'system', label: 'System', icon: <Monitor size={14} aria-hidden="true" /> },
          ]}
        />

        <div>
          <div className="uxu-field__label" style={themingSectionStyles.fieldLabel}>
            {isTR ? '2. Tohum Renk Paleti (6 Hazır Tema):' : '2. Seed Color Palette (6 Themes):'}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {availablePalettes.map((p) => {
              const isSelected = p.id === preferences.seedPalette && !preferences.customPrimaryHex;
              const preview = resolvedMode === 'dark' ? p.dark : p.light;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`uxu-palette-card ${isSelected ? 'uxu-palette-card--active' : ''}`}
                  onClick={() => {
                    setCustomPrimaryHex(undefined);
                    setSeedPalette(p.id);
                  }}
                >
                  <div className="uxu-palette-card__swatches">
                    <span style={{ background: preview.primary }} />
                    <span style={{ background: preview.secondary }} />
                    <span style={{ background: preview.primaryContainer }} />
                  </div>
                  <div className="uxu-palette-card__info">
                    <strong>{p.name}</strong>
                    <small>{p.inspiration}</small>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <BrandHexSwatches
          isTR={isTR}
          activeHex={preferences.customPrimaryHex}
          onSelect={setCustomPrimaryHex}
        />
      </div>
    </Card>
  );
};
