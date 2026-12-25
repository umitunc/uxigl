import React from 'react';
import type {
  DocChapterMeta,
  DocsNavFooterTarget,
  DocsTopicId,
} from '../types';

export interface DocsChapterFooterProps {
  prevChapter?: DocChapterMeta | null;
  nextChapter?: DocChapterMeta | null;
  prevItem?: DocsNavFooterTarget | null;
  nextItem?: DocsNavFooterTarget | null;
  isTR: boolean;
  onTopicSelect: (topic: DocsTopicId) => void;
  onSelectComponent?: (componentId: string) => void;
}

function resolveTarget(
  chapter: DocChapterMeta | null | undefined,
  item: DocsNavFooterTarget | null | undefined,
  isTR: boolean
): DocsNavFooterTarget | null {
  if (item) return item;
  if (!chapter) return null;
  return {
    id: chapter.id,
    label: isTR ? chapter.titleTr : chapter.titleEn,
    category: isTR ? chapter.badgeTr : chapter.badgeEn,
  };
}

export const DocsChapterFooter: React.FC<DocsChapterFooterProps> = ({
  prevChapter,
  nextChapter,
  prevItem,
  nextItem,
  isTR,
  onTopicSelect,
}) => {
  const prev = resolveTarget(prevChapter, prevItem, isTR);
  const next = resolveTarget(nextChapter, nextItem, isTR);

  if (!prev && !next) return null;

  return (
    <nav
      className="uxu-doc-nav-footer"
      aria-label={isTR ? 'Bölüm gezintisi' : 'Chapter navigation'}
    >
      {prev ? (
        <button
          type="button"
          className="uxu-doc-nav-card"
          onClick={() => onTopicSelect(prev.id)}
        >
          <span className="uxu-doc-nav-card__meta">
            ← {isTR ? 'Önceki' : 'Previous'}
          </span>
          <span className="uxu-doc-nav-card__label">{prev.label}</span>
        </button>
      ) : (
        <span />
      )}

      {next && (
        <button
          type="button"
          className="uxu-doc-nav-card uxu-doc-nav-card--next"
          onClick={() => onTopicSelect(next.id)}
        >
          <span className="uxu-doc-nav-card__meta">
            {isTR ? 'Sonraki' : 'Next'} →
          </span>
          <span className="uxu-doc-nav-card__label">{next.label}</span>
        </button>
      )}
    </nav>
  );
};
