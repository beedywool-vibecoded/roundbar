// The kit's formatting rules (@beedywool/kit/oxfmt), and what this app keeps as it is.
import kit from '@beedywool/kit/oxfmt' with { type: 'json' };

export default {
    ...kit,
    ignorePatterns: [...kit.ignorePatterns, 'internal/desktop/kwin/', 'web/src/lib/layouts.gen.ts'],
};
