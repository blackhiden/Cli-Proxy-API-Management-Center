import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'bun:test';

const read = (path: string) => readFileSync(path, 'utf8');

const locales = ['en', 'zh-CN', 'zh-TW', 'ru', 'vi', 'ko', 'tr'];

describe('Retired navigation entry', () => {
  test('is absent from the router and sidebar', () => {
    const routes = read('src/router/MainRoutes.tsx');
    const layout = read('src/components/layout/MainLayout.tsx');

    expect(routes).not.toContain("'/skills'");
    expect(routes).not.toContain('SkillsPage');
    expect(layout).not.toContain("path: '/skills'");
    expect(layout).not.toContain('nav.skills');
    expect(layout).not.toContain('nav_meta.skills');
  });

  test('is absent from every locale and the feature tree', () => {
    for (const locale of locales) {
      const messages = JSON.parse(read(`src/i18n/locales/${locale}.json`)) as Record<
        string,
        unknown
      >;
      const nav = messages.nav as Record<string, unknown> | undefined;
      const navMeta = messages.nav_meta as Record<string, unknown> | undefined;

      expect(messages).not.toHaveProperty('skills');
      expect(nav).not.toHaveProperty('skills');
      expect(navMeta).not.toHaveProperty('skills');
    }

    expect(existsSync('src/features/skills')).toBe(false);
  });
});

describe('Removed usage analytics page', () => {
  test('is absent from the router, sidebar, icon set, and dependencies', () => {
    const routes = read('src/router/MainRoutes.tsx');
    const layout = read('src/components/layout/MainLayout.tsx');
    const icons = read('src/components/ui/icons.tsx');
    const pkg = JSON.parse(read('package.json')) as {
      dependencies?: Record<string, string>;
    };

    expect(routes).not.toContain("'/usage'");
    expect(routes).not.toContain('UsagePage');
    expect(layout).not.toContain("path: '/usage'");
    expect(layout).not.toContain('IconSidebarUsage');
    expect(layout).not.toContain('nav.usage');
    expect(layout).not.toContain('nav_meta.usage');
    expect(icons).not.toContain('IconSidebarUsage');
    expect(pkg.dependencies).not.toHaveProperty('reactflow');
  });

  test('is absent from every locale and the feature tree', () => {
    for (const locale of locales) {
      const messages = JSON.parse(read(`src/i18n/locales/${locale}.json`)) as Record<
        string,
        unknown
      >;
      const nav = messages.nav as Record<string, unknown> | undefined;
      const navMeta = messages.nav_meta as Record<string, unknown> | undefined;

      expect(nav).not.toHaveProperty('usage');
      expect(navMeta).not.toHaveProperty('usage');
    }

    expect(existsSync('src/features/usage')).toBe(false);
  });
});
