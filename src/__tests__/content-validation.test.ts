import { describe, it, expect } from 'vitest';
import {
  collectSlugRecords,
  findSlugCollisions,
  formatSlugCollisions,
  type SlugRecord,
} from '@/lib/content-validation';

const item = (id: string, locale = 'en') => ({ id, data: { locale } });

describe('collectSlugRecords', () => {
  it('maps projects to /projects/<slug>, stripping the locale prefix', () => {
    const records = collectSlugRecords([], [], [item('en/my-project')]);
    expect(records).toEqual([
      { source: 'projects: en/my-project', locale: 'en', path: '/projects/my-project' },
    ]);
  });

  it('maps pages to /<slug> at the site root', () => {
    const records = collectSlugRecords([], [item('en/about')]);
    expect(records).toEqual([
      { source: 'pages: en/about', locale: 'en', path: '/about' },
    ]);
  });
});

describe('findSlugCollisions', () => {
  it('returns nothing when every path is unique within its locale', () => {
    const records: SlugRecord[] = [
      { source: 'projects: en/a', locale: 'en', path: '/projects/a' },
      { source: 'projects: en/b', locale: 'en', path: '/projects/b' },
    ];
    expect(findSlugCollisions(records)).toEqual([]);
  });

  it('does not flag the same path across different locales', () => {
    const records: SlugRecord[] = [
      { source: 'projects: en/a', locale: 'en', path: '/projects/a' },
      { source: 'projects: es/a', locale: 'es', path: '/projects/a' },
    ];
    expect(findSlugCollisions(records)).toEqual([]);
  });

  it('flags two entries that resolve to the same path in one locale', () => {
    const records: SlugRecord[] = [
      { source: 'projects: en/a', locale: 'en', path: '/projects/a' },
      { source: 'projects: en/sub/a', locale: 'en', path: '/projects/a' },
    ];
    const collisions = findSlugCollisions(records);
    expect(collisions).toHaveLength(1);
    expect(collisions[0]).toMatchObject({ locale: 'en', path: '/projects/a' });
    expect(collisions[0].sources).toEqual(['projects: en/a', 'projects: en/sub/a']);
  });

  it('does collide when two pages share a slug', () => {
    const records = collectSlugRecords([], [item('en/about'), item('about')]);
    const collisions = findSlugCollisions(records);
    expect(collisions).toHaveLength(1);
    expect(collisions[0].path).toBe('/about');
  });
});

describe('formatSlugCollisions', () => {
  it('produces a readable, actionable message listing every source', () => {
    const message = formatSlugCollisions([
      { locale: 'en', path: '/projects/a', sources: ['projects: en/a', 'projects: en/sub/a'] },
    ]);
    expect(message).toContain('Duplicate slugs detected');
    expect(message).toContain('[en] /projects/a');
    expect(message).toContain('projects: en/a');
    expect(message).toContain('projects: en/sub/a');
  });
});
