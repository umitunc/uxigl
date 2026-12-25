import React from 'react';
import { Check, Copy } from 'lucide-react';
import { useCopyToClipboard } from '../../../hooks/useCopyToClipboard';
import { useOptionalToast } from '../../../providers/ToastProvider';
import type { ComponentDocCardProps } from '../types';
import { AppleDocPreviewStage } from './AppleDocPreviewStage';
import { DocsCodeBox } from './DocsCodeBox';

export const ComponentDocCard: React.FC<ComponentDocCardProps> = ({
  guide,
  isTR,
  onOpenPlayground,
}) => {
  const toast = useOptionalToast();
  const { copiedText, copy } = useCopyToClipboard();
  const isImportCopied = copiedText === guide.importStatement;
  const guidelines = isTR ? guide.guidelinesTr : guide.guidelinesEn;

  const handleCopyImport = () => {
    copy(guide.importStatement);
    toast?.notify({
      title: isTR ? 'Import Kopyalandı' : 'Import Copied',
      description: guide.importStatement,
      tone: 'success',
    });
  };

  return (
    <article id={`doc-comp-${guide.id}`} className="uxu-doc-article">
      <header className="uxu-doc-hero">
        <span className="uxu-doc-eyebrow">
          {isTR ? guide.categoryLabelTr : guide.categoryLabelEn}
        </span>
        <h1 className="uxu-doc-title">
          {isTR ? guide.titleTr : guide.titleEn}
        </h1>
        <p className="uxu-doc-lead">
          {isTR ? guide.summaryTr : guide.summaryEn}
        </p>

        <div className="uxu-doc-import-bar">
          <code>{guide.importStatement}</code>
          <button
            type="button"
            className="uxu-doc-import-copy"
            onClick={handleCopyImport}
            aria-label={isTR ? 'Import kodunu kopyala' : 'Copy import statement'}
          >
            {isImportCopied ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <section
        className="uxu-doc-section"
        aria-label={isTR ? 'Canlı önizleme' : 'Live preview'}
      >
        <AppleDocPreviewStage
          isTR={isTR}
          playgroundId={guide.playgroundId}
          wide={guide.wideDemo}
          onOpenPlayground={onOpenPlayground}
        >
          {guide.renderLiveDemo()}
        </AppleDocPreviewStage>
      </section>

      <section className="uxu-doc-section">
        <h2 className="uxu-doc-section__title">
          {isTR ? 'Kullanım' : 'Usage'}
        </h2>
        <DocsCodeBox
          title={isTR ? `${guide.tag} Örnek (TSX)` : `${guide.tag} Usage (TSX)`}
          code={guide.code}
          isTR={isTR}
        />
      </section>

      <section className="uxu-doc-section">
        <h2 className="uxu-doc-section__title">Props</h2>
        <div className="uxu-props-table-scroll">
          <table className="uxu-props-table">
            <thead>
              <tr>
                <th>Prop</th>
                <th>{isTR ? 'Tip' : 'Type'}</th>
                <th>{isTR ? 'Varsayılan' : 'Default'}</th>
                <th>{isTR ? 'Açıklama' : 'Description'}</th>
              </tr>
            </thead>
            <tbody>
              {guide.propsTable.map((row) => (
                <tr key={row.name}>
                  <td>
                    <code className="uxu-prop-name">{row.name}</code>
                    {row.required && <span className="uxu-prop-req">*</span>}
                  </td>
                  <td>
                    <code className="uxu-prop-type">{row.type}</code>
                  </td>
                  <td>
                    <code className="uxu-prop-default">{row.defaultValue}</code>
                  </td>
                  <td>{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {guidelines && guidelines.length > 0 && (
        <section className="uxu-doc-section">
          <h2 className="uxu-doc-section__title">
            {isTR ? 'Tasarım İlkeleri' : 'Guidelines'}
          </h2>
          <ul className="uxu-doc-guidelines">
            {guidelines.map((line, idx) => (
              <li key={idx}>{line}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
};
