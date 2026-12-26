import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const readRepoFile = (relPath: string): string =>
  readFileSync(resolve(__dirname, '..', relPath), 'utf8');

describe('uxiGL single viewport scrollbar guard', () => {
  it('locks html, body, and #root overflow only when .uxu-app-frame is mounted', () => {
    const css = readRepoFile('src/styles/uxu/layout-topbar-shell.css');

    expect(css).toContain('html:has(.uxu-app-frame)');
    expect(css).toContain('body:has(.uxu-app-frame)');
    expect(css).toContain('#root:has(.uxu-app-frame)');
    expect(css).toMatch(/\.uxu-app-frame\s*\{[^}]*position:\s*fixed;[^}]*inset:\s*0;[^}]*height:\s*100%;/s);
    expect(css).toMatch(/\.uxu-app-body\s*\{[^}]*height:\s*100%;/s);
    expect(css).toMatch(/\.uxu-workspace-viewport\s*\{[^}]*height:\s*100%;/s);
    expect(css).not.toContain('height: 100vh;');
  });

  it('uses height: 100% and zoom-aware sticky sidebar height in Apple docs layout', () => {
    const css = readRepoFile('src/features/docs/styles/apple-docs-layout.css');

    expect(css).toMatch(/\.uxu-docs-standalone-root\s*\{[^}]*height:\s*100%;/s);
    expect(css).toMatch(/\.uxu-apple-docs--standalone\s*\{[^}]*min-height:\s*100%;/s);
    expect(css).toContain('calc(100vh / var(--uxu-display-scale, 1) - 56px)');
  });

  it('does not use height: 100vh on inner scroll wrappers inside App.tsx', () => {
    const appSrc = readRepoFile('src/App.tsx');

    expect(appSrc).not.toContain("height: '100vh'");
  });
});
