import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search, X } from 'lucide-react';
import { RouteService } from '../../../core/services/RouteService';
import type { DocsSidebarCategory, DocsTopicId } from '../types';

export interface AppleDocSidebarProps {
  categories: DocsSidebarCategory[];
  activeId: DocsTopicId;
  searchQuery: string;
  isTR: boolean;
  mobileOpen: boolean;
  onSearchChange: (query: string) => void;
  onSelectTopic: (id: DocsTopicId) => void;
  onCloseMobile: () => void;
}

function normalizeQuery(text: string): string {
  return text.toLocaleLowerCase('tr').trim();
}

export const AppleDocSidebar: React.FC<AppleDocSidebarProps> = ({
  categories,
  activeId,
  searchQuery,
  isTR,
  mobileOpen,
  onSearchChange,
  onSelectTopic,
  onCloseMobile,
}) => {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen, onCloseMobile]);

  const filteredCategories = useMemo(() => {
    const q = normalizeQuery(searchQuery);
    if (!q) return categories;
    return categories
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => {
          const haystacks = [
            item.id,
            item.labelTr,
            item.labelEn,
            ...(item.keywords ?? []),
          ];
          return haystacks.some((h) => normalizeQuery(h).includes(q));
        }),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, searchQuery]);

  const toggleGroup = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderNavBody = (isMobile: boolean) => (
    <>
      <div className="uxu-apple-docs__search-wrap">
        <Search
          size={14}
          className="uxu-apple-docs__search-icon"
          aria-hidden="true"
        />
        <input
          type="search"
          className="uxu-apple-docs__search-input"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={isTR ? 'Bileşen veya konu ara...' : 'Search docs...'}
          aria-label={isTR ? 'Dokümantasyonda ara' : 'Search documentation'}
        />
      </div>

      {filteredCategories.length === 0 ? (
        <div className="uxu-apple-docs__empty">
          {isTR ? 'Eşleşen sonuç bulunamadı.' : 'No matching results.'}
        </div>
      ) : (
        <nav
          aria-label={
            isTR ? 'Dokümantasyon navigasyonu' : 'Documentation navigation'
          }
        >
          {filteredCategories.map((cat) => {
            const isExpanded = searchQuery.trim()
              ? true
              : !collapsed[cat.id];
            const groupId = `${isMobile ? 'm-' : 'd-'}docs-grp-${cat.id}`;
            return (
              <div key={cat.id} className="uxu-apple-docs__sidebar-group">
                <button
                  type="button"
                  className="uxu-apple-docs__group-btn"
                  aria-expanded={isExpanded}
                  aria-controls={groupId}
                  onClick={() => toggleGroup(cat.id)}
                >
                  <span>{isTR ? cat.labelTr : cat.labelEn}</span>
                  {isExpanded ? (
                    <ChevronDown size={13} aria-hidden="true" />
                  ) : (
                    <ChevronRight size={13} aria-hidden="true" />
                  )}
                </button>
                {isExpanded && (
                  <div id={groupId} className="uxu-apple-docs__group-list">
                    {cat.items.map((item) => {
                      const isActive = item.id === activeId;
                      const href = `/docs/${item.id}?lang=${isTR ? 'tr' : 'en'}`;
                      return (
                        <a
                          key={item.id}
                          href={href}
                          aria-current={isActive ? 'page' : undefined}
                          className={`uxu-apple-docs__nav-link${
                            isActive ? ' is-active' : ''
                          }`}
                          onClick={(e) => {
                            if (RouteService.isModifiedClick(e)) return;
                            e.preventDefault();
                            onSelectTopic(item.id);
                            if (isMobile) onCloseMobile();
                          }}
                        >
                          {item.icon && (
                            <span
                              className="uxu-apple-docs__nav-icon"
                              aria-hidden="true"
                            >
                              {item.icon}
                            </span>
                          )}
                          <span>{isTR ? item.labelTr : item.labelEn}</span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      )}
    </>
  );

  return (
    <>
      <aside className="uxu-apple-docs__sidebar">{renderNavBody(false)}</aside>

      {mobileOpen && (
        <div
          className="uxu-apple-docs__drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={isTR ? 'Dokümantasyon menüsü' : 'Documentation menu'}
          onClick={onCloseMobile}
        >
          <div
            className="uxu-apple-docs__drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="uxu-apple-docs__drawer-head">
              <span>{isTR ? 'Dokümantasyon' : 'Documentation'}</span>
              <button
                type="button"
                className="uxu-apple-docs__icon-btn"
                onClick={onCloseMobile}
                aria-label={isTR ? 'Menüyü kapat' : 'Close menu'}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
            {renderNavBody(true)}
          </div>
        </div>
      )}
    </>
  );
};
