import React from 'react';
import { useDocsI18n } from '../i18n';
import { AdvancedThemeSettingsCard } from './theming/AdvancedThemeSettingsCard';
import { DesignTypesCard } from './theming/DesignTypesCard';
import { ShellScopingConfigCard } from './theming/ShellScopingConfigCard';
import { ThemeSelectionCard } from './theming/ThemeSelectionCard';

export interface ThemingDesignTypesSectionProps {
  /** Optional override for standalone usage; defaults to `useDocsI18n().isTR`. */
  isTR?: boolean;
}

const ThemingDesignTypesSectionView: React.FC<{ isTR: boolean }> = ({
  isTR,
}) => (
  <div className="uxu-stack-md">
    <DesignTypesCard isTR={isTR} />
    <ThemeSelectionCard isTR={isTR} />
    <AdvancedThemeSettingsCard isTR={isTR} />
    <ShellScopingConfigCard isTR={isTR} />
  </div>
);

const ThemingDesignTypesSectionWithI18n: React.FC = () => {
  const { isTR } = useDocsI18n();
  return <ThemingDesignTypesSectionView isTR={isTR} />;
};

export const ThemingDesignTypesSection: React.FC<
  ThemingDesignTypesSectionProps
> = ({ isTR }) =>
  isTR === undefined ? (
    <ThemingDesignTypesSectionWithI18n />
  ) : (
    <ThemingDesignTypesSectionView isTR={isTR} />
  );
