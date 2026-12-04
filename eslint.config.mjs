// The kit's ESLint config (flat, ESLint 10), shared by every app: @beedywool/kit/eslint. It covers
// the whole repo (web/, the GNOME extension, the site, tools).
import config from '@beedywool/kit/eslint';

export default [
    ...config(),
    {
        // The page editors edit the page object they're given in place: it belongs to the config
        // being edited (lib/store.ts, with undo and the save check). Replacing the prop itself stays an error.
        files: ['web/src/**/*.vue'],
        rules: { 'vue/no-mutating-props': ['error', { shallowOnly: true }] },
    },
];
