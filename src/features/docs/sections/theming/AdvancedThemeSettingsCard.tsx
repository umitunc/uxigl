import React from 'react';
import { RotateCcw, Sliders } from 'lucide-react';
import { Button, Slider, Switch } from '../../../../components/primitives';
import { Card, SegmentedControl } from '../../../../components/composites';
import type {
  RadiusScale,
  UIDensity,
  WebGLShaderPreset,
} from '../../../../core/contracts/ThemeContract';
import { useTheme } from '../../../../providers/ThemeProvider';

export interface AdvancedThemeSettingsCardProps {
  isTR: boolean;
}

const WebglPresetControls: React.FC<{
  isTR: boolean;
  preset: WebGLShaderPreset;
  intensity: number;
  onPresetChange: (preset: WebGLShaderPreset) => void;
  onIntensityChange: (intensity: number) => void;
}> = ({ isTR, preset, intensity, onPresetChange, onIntensityChange }) => (
  <div className="uxu-stack-sm">
    <SegmentedControl<WebGLShaderPreset>
      size="sm"
      fullWidth
      label={isTR ? 'WebGL Shader Ön Ayarı' : 'WebGL Shader Preset'}
      aria-label={isTR ? 'WebGL Shader Ön Ayarı' : 'WebGL Shader Preset'}
      value={preset}
      onChange={onPresetChange}
      options={[
        { value: 'aurora-borealis', label: 'Aurora' },
        { value: 'spatial-nebula', label: 'Nebula' },
        { value: 'material-lava', label: 'Lava' },
        { value: 'cyber-horizon', label: 'Cyber' },
      ]}
    />
    <Slider
      label={isTR ? 'WebGL Parlaklık' : 'WebGL Intensity'}
      value={intensity}
      min={15}
      max={100}
      step={5}
      valueSuffix="%"
      onChange={onIntensityChange}
    />
  </div>
);

const ThemeSlidersBlock: React.FC<{ isTR: boolean }> = ({ isTR }) => {
  const {
    preferences,
    setCustomRadiusPx,
    setFontScale,
    setGlassIntensity,
    setSidebarWidth,
  } = useTheme();

  return (
    <>
      <Slider
        label={isTR ? 'Hassas Köşe Yarıçapı (customRadiusPx)' : 'Exact Radius (customRadiusPx)'}
        value={preferences.customRadiusPx ?? 12}
        min={0}
        max={32}
        step={1}
        valueSuffix="px"
        onChange={setCustomRadiusPx}
      />
      <Slider
        label={isTR ? 'Yazı Boyutu Ölçeği (fontScale)' : 'Font Scale'}
        value={preferences.fontScale ?? 100}
        min={80}
        max={125}
        step={5}
        showTicks
        valueSuffix="%"
        onChange={setFontScale}
      />
      <Slider
        label={isTR ? 'Liquid Glass Yoğunluğu' : 'Glass Intensity'}
        value={preferences.glassIntensity}
        min={15}
        max={100}
        step={5}
        valueSuffix="%"
        onChange={setGlassIntensity}
      />
      {setSidebarWidth && (
        <Slider
          label={isTR ? 'Kenar Çubuğu Genişliği (sidebarWidth)' : 'Sidebar Width'}
          value={preferences.sidebarWidth ?? 256}
          min={200}
          max={380}
          step={4}
          valueSuffix="px"
          onChange={setSidebarWidth}
        />
      )}
    </>
  );
};

export const AdvancedThemeSettingsCard: React.FC<
  AdvancedThemeSettingsCardProps
> = ({ isTR }) => {
  const {
    preferences,
    setRadiusScale,
    setDensity,
    setReducedMotion,
    setWebglEnabled,
    setWebglPreset,
    setWebglIntensity,
    resetPreferences,
  } = useTheme();

  return (
    <Card
      id="doc-sec-theme-settings"
      variant="glass"
      title={isTR ? 'Gelişmiş Tema Ayarları & WebGL' : 'Advanced Theme Settings & WebGL'}
      subtitle={isTR ? 'ThemeStudioDrawer ile aynı canlı tercih motoru' : 'Same live preferences engine as ThemeStudioDrawer'}
      headerIcon={<Sliders size={19} aria-hidden="true" />}
      headerAction={
        <Button
          variant="ghost"
          size="xs"
          leadingIcon={<RotateCcw size={13} aria-hidden="true" />}
          onClick={resetPreferences}
        >
          {isTR ? 'Sıfırla' : 'Reset'}
        </Button>
      }
    >
      <div className="uxu-stack-md">
        <div className="uxu-stack-md">
          <SegmentedControl<RadiusScale>
            label={isTR ? 'Köşe Ölçeği' : 'Radius Scale'}
            value={preferences.radiusScale}
            onChange={setRadiusScale}
            size="sm"
            fullWidth
            options={[
              { value: 'sharp', label: isTR ? 'Keskin' : 'Sharp' },
              { value: 'squircle', label: 'Squircle' },
              { value: 'pill', label: isTR ? 'Kapsül' : 'Pill' },
            ]}
          />
          <SegmentedControl<UIDensity>
            label={isTR ? 'Arayüz Yoğunluğu' : 'UI Density'}
            value={preferences.density}
            onChange={setDensity}
            size="sm"
            fullWidth
            options={[
              { value: 'compact', label: isTR ? 'Kompakt' : 'Compact' },
              { value: 'comfortable', label: isTR ? 'Standart' : 'Standard' },
              { value: 'spacious', label: isTR ? 'Geniş' : 'Spacious' },
            ]}
          />
        </div>
        <ThemeSlidersBlock isTR={isTR} />
        <Switch
          size="sm"
          label={isTR ? 'Azaltılmış Hareket (reducedMotion)' : 'Reduced Motion'}
          value={preferences.reducedMotion}
          onChange={setReducedMotion}
        />
        <Switch
          size="sm"
          label={isTR ? 'WebGL Uzamsal Shader Arka Planı' : 'WebGL Spatial Shader'}
          value={preferences.webglEnabled ?? false}
          onChange={setWebglEnabled}
        />
        {preferences.webglEnabled && (
          <WebglPresetControls
            isTR={isTR}
            preset={preferences.webglPreset}
            intensity={preferences.webglIntensity}
            onPresetChange={setWebglPreset}
            onIntensityChange={setWebglIntensity}
          />
        )}
      </div>
    </Card>
  );
};
