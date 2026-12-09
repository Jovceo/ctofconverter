import migratedRoutes from '../config/migrated-routes.json';

const SITE_ORIGIN = 'https://ctofconverter.com';
const migratedHtmlRouteSet = new Set(migratedRoutes.htmlRoutes);
const migratedIndexHtmlRouteSet = new Set(migratedRoutes.indexHtmlRoutes);
// 被合并进 hub 的旧页（301 目标）也必须解析到最终地址，否则组件会把
// 一条 301 链路当成正常内链渲染出去。
const htmlRedirectMap: Record<string, string> = migratedRoutes.htmlRedirects || {};

export function normalizeMigratedUrl(url: string) {
  try {
    const parsed = new URL(
      /^https?:\/\//.test(url) ? url : url.startsWith('/') ? url : `/${url}`,
      SITE_ORIGIN
    );

    if (parsed.origin !== SITE_ORIGIN) {
      return url;
    }

    const { pathname, search, hash } = parsed;

    if (pathname.endsWith('/index.html')) {
      const slug = pathname.slice(1, -'/index.html'.length);
      if (migratedIndexHtmlRouteSet.has(slug)) {
        return `/${slug}`;
      }
    }

    if (pathname.endsWith('.html')) {
      const slug = pathname.slice(1, -'.html'.length);
      if (migratedHtmlRouteSet.has(slug)) {
        return `/${slug}`;
      }
      if (htmlRedirectMap[slug]) {
        return htmlRedirectMap[slug];
      }
    }

    return `${pathname}${search}${hash}`;
  } catch {
    return url;
  }
}
