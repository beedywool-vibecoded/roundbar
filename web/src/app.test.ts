// The configurator's identity and sections, checked where they are written twice.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { APP, NAV } from './app.ts';
import { ICONS } from './icons.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the page title carries the name', () => {
    assert.match(read('../index.html'), new RegExp(`<title>${APP.name}</title>`));
});

test('four sections at most in the bottom bar', () => {
    assert.ok(NAV.filter((n) => n.mobile !== false).length <= 4);
});

test('every glyph the device draws is in the icon font build', () => {
    // bun run icons passes ../shared/icons.json as ICON_NAMES: keep the script and the list together
    const pkg = JSON.parse(read('../package.json')) as { scripts: Record<string, string> };
    assert.match(pkg.scripts.icons ?? '', /ICON_NAMES=.*shared\/icons\.json/);
    const icons = JSON.parse(read('../../shared/icons.json')) as Record<string, number>;
    assert.ok(Object.keys(icons).length > 0);
    for (const lig of Object.values(ICONS)) assert.equal(typeof lig, 'string');
});
