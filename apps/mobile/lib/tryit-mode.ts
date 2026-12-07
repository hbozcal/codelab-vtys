import type { LessonTryIt } from '@/lib/catalog';

const SQL_TRACKS = new Set(['sql', 'mysql', 'postgresql']);

export type TryItRouteParams = {
  track?: string;
  slug?: string;
  s?: string;
  lang?: string;
  /** From local catalog when track+slug point at a lesson with tryIt frontmatter. */
  lessonTryIt?: LessonTryIt | null;
};

export type TryItScreenMode =
  | { kind: 'native'; reason: 'default' | 'lang' | 'snippet' | 'lesson'; tryIt?: LessonTryIt }
  | { kind: 'sql'; track?: string; slug?: string; tryIt?: LessonTryIt }
  | { kind: 'webview'; reason: 'lesson' };

export function resolveTryItScreenMode(params: TryItRouteParams): TryItScreenMode {
  const lang = params.lang?.trim().toLowerCase();
  if (lang === 'sql') {
    return { kind: 'sql' };
  }
  if (params.track && SQL_TRACKS.has(params.track)) {
    return {
      kind: 'sql',
      track: params.track,
      slug: params.slug,
      tryIt: params.lessonTryIt ?? undefined,
    };
  }
  if (params.s?.trim()) {
    return { kind: 'native', reason: 'snippet' };
  }
  if (lang === 'html' || lang === 'css' || lang === 'javascript') {
    return { kind: 'native', reason: 'lang' };
  }
  if (params.track && params.slug) {
    const tryIt = params.lessonTryIt;
    if (tryIt?.lang === 'sql') {
      return {
        kind: 'sql',
        track: params.track,
        slug: params.slug,
        tryIt,
      };
    }
    if (
      tryIt &&
      (tryIt.lang === 'html' || tryIt.lang === 'css' || tryIt.lang === 'javascript')
    ) {
      return { kind: 'native', reason: 'lesson', tryIt };
    }
    return { kind: 'webview', reason: 'lesson' };
  }
  return { kind: 'native', reason: 'default' };
}

export function parseLangParam(
  lang: string | undefined
): 'html' | 'css' | 'javascript' | undefined {
  const v = lang?.trim().toLowerCase();
  if (v === 'html' || v === 'css' || v === 'javascript') return v;
  return undefined;
}
