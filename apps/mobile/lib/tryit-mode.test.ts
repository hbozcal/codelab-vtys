import { describe, expect, it } from 'vitest';
import { resolveTryItScreenMode } from './tryit-mode';

describe('resolveTryItScreenMode', () => {
  it('uses native default when no params', () => {
    expect(resolveTryItScreenMode({})).toEqual({ kind: 'native', reason: 'default' });
  });

  it('routes SQL tracks to sql playground', () => {
    expect(resolveTryItScreenMode({ track: 'postgresql', slug: 'intro' })).toEqual({
      kind: 'sql',
      track: 'postgresql',
      slug: 'intro',
      tryIt: undefined,
    });
  });

  it('loads snippets natively', () => {
    expect(resolveTryItScreenMode({ s: 'abc123' })).toEqual({
      kind: 'native',
      reason: 'snippet',
    });
  });

  it('uses native playground when lesson tryIt is html/css/js', () => {
    const tryIt = { lang: 'html' as const, code: '<h1>Hi</h1>' };
    expect(
      resolveTryItScreenMode({ track: 'html', slug: 'intro', lessonTryIt: tryIt })
    ).toEqual({ kind: 'native', reason: 'lesson', tryIt });
  });

  it('routes lesson sql tryIt to sql playground', () => {
    const tryIt = { lang: 'sql' as const, code: 'SELECT 1;', seedSql: 'CREATE TABLE t(id INT);' };
    expect(
      resolveTryItScreenMode({ track: 'css', slug: 'x', lessonTryIt: tryIt })
    ).toEqual({
      kind: 'sql',
      track: 'css',
      slug: 'x',
      tryIt,
    });
  });

  it('falls back to webview for lesson deep links without tryIt', () => {
    expect(resolveTryItScreenMode({ track: 'html', slug: 'intro' })).toEqual({
      kind: 'webview',
      reason: 'lesson',
    });
  });
});
