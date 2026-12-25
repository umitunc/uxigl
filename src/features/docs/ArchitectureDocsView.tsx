import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { PageTemplateId } from '../showcase/PageTemplatesShowcaseView';
import { AppleDocSidebar } from './components/AppleDocSidebar';
import { AppleDocTopbar } from './components/AppleDocTopbar';
import { ComponentDocCard } from './components/ComponentDocCard';
import { DocsChapterFooter } from './components/DocsChapterFooter';
import {
  DOCS_OVERVIEW_META,
  DOCS_SIDEBAR_CATEGORIES,
  FLAT_DOCS_NAV_ITEMS,
  LEGACY_TOPIC_ALIAS,
} from './data/docsSidebarCatalog';
import { ATOMIC_GUIDE_BY_ID } from './guides';
import { DocsI18nProvider, useDocsI18n } from './i18n';
import { useDocsSeo } from './seo';
import { CliShortcutsSection } from './sections/CliShortcutsSection';
import { GettingStartedSection } from './sections/GettingStartedSection';
import { LayoutShellSection } from './sections/LayoutShellSection';
import { OSGLWorkspaceSection } from './sections/OSGLWorkspaceSection';
import { PageTemplatesSection } from './sections/PageTemplatesSection';
import { ThemingDesignTypesSection } from './sections/ThemingDesignTypesSection';
import { ThemingTokensFontsSection } from './sections/ThemingTokensFontsSection';
import type { ArchitectureDocsViewProps, DocsTopicId } from './types';
import './styles/apple-docs-layout.css';
import './styles/apple-docs-article.css';

export type { ArchitectureDocsViewProps, DocsTopicId } from './types';

interface OverviewHeroProps {
  topicId: DocsTopicId;
  isTR: boolean;
}

const OverviewHero: React.FC<OverviewHeroProps> = ({ topicId, isTR }) => {
  const meta = DOCS_OVERVIEW_META[topicId];
  if (!meta) return null;
  return (
    <header className="uxu-doc-hero">
      <span className="uxu-doc-eyebrow">
        {isTR ? meta.eyebrowTr : meta.eyebrowEn}
      </span>
      <h1 className="uxu-doc-title">{isTR ? meta.titleTr : meta.titleEn}</h1>
      <p className="uxu-doc-lead">{isTR ? meta.leadTr : meta.leadEn}</p>
    </header>
  );
};

interface DocsTopicContentProps {
  topicId: DocsTopicId;
  isTR: boolean;
  docsPageTemplate: PageTemplateId;
  onTemplateChange: (template: PageTemplateId) => void;
  onSelectComponent?: (componentId: string) => void;
  onOpenCommandPalette?: () => void;
}

const DocsTopicContent: React.FC<DocsTopicContentProps> = ({
  topicId,
  isTR,
  docsPageTemplate,
  onTemplateChange,
  onSelectComponent,
  onOpenCommandPalette,
}) => {
  const guide = ATOMIC_GUIDE_BY_ID[topicId];
  if (guide) {
    return (
      <ComponentDocCard
        key={guide.id}
        guide={guide}
        isTR={isTR}
        onOpenPlayground={onSelectComponent}
      />
    );
  }

  return (
    <div className="uxu-doc-article">
      <OverviewHero topicId={topicId} isTR={isTR} />
      {topicId === 'getting-started' && <GettingStartedSection isTR={isTR} />}
      {topicId === 'theming-tokens' && (
        <div className="uxu-stack-md">
          <ThemingDesignTypesSection isTR={isTR} />
          <ThemingTokensFontsSection isTR={isTR} />
        </div>
      )}
      {topicId === 'layout-shell' && <LayoutShellSection isTR={isTR} />}
      {topicId === 'page-templates' && (
        <PageTemplatesSection
          isTR={isTR}
          activeTemplate={docsPageTemplate}
          onTemplateChange={onTemplateChange}
        />
      )}
      {topicId === 'cli-shortcuts' && (
        <CliShortcutsSection
          isTR={isTR}
          onOpenCommandPalette={onOpenCommandPalette}
        />
      )}
      {topicId === 'osgl-workspace' && <OSGLWorkspaceSection isTR={isTR} />}
    </div>
  );
};

const ArchitectureDocsViewContent: React.FC<ArchitectureDocsViewProps> = ({
  activeTopic,
  onTopicChange,
  onSelectComponent,
  onOpenCommandPalette,
  standalone = false,
  onNavigate,
  onOpenThemeStudio,
}) => {
  const { locale, isTR, setLocale } = useDocsI18n();
  const [internalTopic, setInternalTopic] = useState<DocsTopicId>('getting-started');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [docsPageTemplate, setDocsPageTemplate] = useState<PageTemplateId>('page-login');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const rawTopic: DocsTopicId = activeTopic ?? internalTopic;
  const resolvedTopic: DocsTopicId = LEGACY_TOPIC_ALIAS[rawTopic] ?? rawTopic;
  useDocsSeo(resolvedTopic, locale);

  const currentIdx = FLAT_DOCS_NAV_ITEMS.findIndex((i) => i.id === resolvedTopic);
  const prevNav = currentIdx > 0 ? FLAT_DOCS_NAV_ITEMS[currentIdx - 1] : null;
  const nextNav =
    currentIdx >= 0 && currentIdx < FLAT_DOCS_NAV_ITEMS.length - 1
      ? FLAT_DOCS_NAV_ITEMS[currentIdx + 1]
      : null;

  const prevItem = useMemo(
    () =>
      prevNav
        ? { id: prevNav.id, label: isTR ? prevNav.labelTr : prevNav.labelEn }
        : null,
    [prevNav, isTR]
  );
  const nextItem = useMemo(
    () =>
      nextNav
        ? { id: nextNav.id, label: isTR ? nextNav.labelTr : nextNav.labelEn }
        : null,
    [nextNav, isTR]
  );

  useEffect(() => {
    const scroller = scrollContainerRef.current?.closest('.uxu-docs-standalone-root');
    if (scroller && typeof scroller.scrollTo === 'function') {
      scroller.scrollTo({ top: 0, behavior: 'auto' });
    } else if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [resolvedTopic]);

  const handleTopicSelect = (topic: DocsTopicId) => {
    setInternalTopic(topic);
    setMobileOpen(false);
    onTopicChange?.(topic);
  };

  return (
    <div
      ref={scrollContainerRef}
      className={`uxu-apple-docs${standalone ? ' uxu-apple-docs--standalone' : ''}`}
    >
      <AppleDocTopbar
        standalone={standalone}
        locale={locale}
        onLocaleChange={setLocale}
        onToggleMobileMenu={() => setMobileOpen((prev) => !prev)}
        onNavigate={onNavigate}
        onOpenCommandPalette={onOpenCommandPalette}
        onOpenThemeStudio={onOpenThemeStudio}
      />

      <div className="uxu-apple-docs__container">
        <AppleDocSidebar
          categories={DOCS_SIDEBAR_CATEGORIES}
          activeId={resolvedTopic}
          searchQuery={searchQuery}
          isTR={isTR}
          mobileOpen={mobileOpen}
          onSearchChange={setSearchQuery}
          onSelectTopic={handleTopicSelect}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <main className="uxu-apple-docs__main">
          <DocsTopicContent
            topicId={resolvedTopic}
            isTR={isTR}
            docsPageTemplate={docsPageTemplate}
            onTemplateChange={setDocsPageTemplate}
            onSelectComponent={onSelectComponent}
            onOpenCommandPalette={onOpenCommandPalette}
          />

          <DocsChapterFooter
            prevItem={prevItem}
            nextItem={nextItem}
            isTR={isTR}
            onTopicSelect={handleTopicSelect}
            onSelectComponent={onSelectComponent}
          />
        </main>
      </div>
    </div>
  );
};

export const ArchitectureDocsView: React.FC<ArchitectureDocsViewProps> = (props) => (
  <DocsI18nProvider>
    <ArchitectureDocsViewContent {...props} />
  </DocsI18nProvider>
);
