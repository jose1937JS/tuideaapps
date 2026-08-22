import { getCollection } from 'astro:content';
import siteConfig from '@/config/site.config';
import { defaultLocale, localizedPath } from '@/i18n';
import { getProjectUrl } from '@/lib/projects';

export function getRssUrl(locale: string = defaultLocale): string {
  return localizedPath('/rss.xml', locale);
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatRfc822Date(date: Date): string {
  return date.toUTCString();
}

interface BuildFeedOptions {
  /** The locale this feed is for. Decides the items, the links and the language. */
  locale?: string;
  /** The site's own address, from `Astro.site` where available. */
  site?: string;
  /** Path this feed is served at, for the self-referencing atom:link. */
  feedPath?: string;
}

export async function buildRssFeed({
  locale = defaultLocale,
  site,
  feedPath = '/rss.xml',
}: BuildFeedOptions = {}): Promise<string> {
  const projects = await getCollection('projects', ({ data }) => data.locale === locale && !data.draft);

  const sortedProjects = projects.sort(
    (a, b) => (a.data.order ?? 99) - (b.data.order ?? 99)
  );

  const base = (site ?? siteConfig.url).replace(/\/$/, '');

  const items = sortedProjects
    .map((project) => {
      const link = `${base}${getProjectUrl(project.id, locale)}/`;
      const categories = project.data.tags
        .map((tag) => `<category>${escapeXml(tag)}</category>`)
        .join('\n        ');

      return `    <item>
      <title>${escapeXml(project.data.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description>${escapeXml(project.data.description)}</description>
      <pubDate>${formatRfc822Date(new Date())}</pubDate>
      ${categories}
    </item>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteConfig.name)}</title>
    <description>${escapeXml(siteConfig.description)}</description>
    <link>${base}</link>
    <atom:link href="${base}${feedPath}" rel="self" type="application/rss+xml"/>
    <language>${locale}</language>
    <lastBuildDate>${formatRfc822Date(new Date())}</lastBuildDate>
${items}
  </channel>
</rss>`;
}

