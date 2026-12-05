// The configurator's identity, handed to the kit once in main.ts (`app.use(kit, { app: APP, mark: MARK… })`)
// and read here by its own pages.
import type { KitApp, KitMark, ThemeConfig } from '@beedywool/kit';
import type { NavItem } from '@beedywool/kit/components/AppShell.vue';
import {
    MaterialDynamicColors as C,
    SchemeTonalSpot,
    Hct,
    argbFromHex,
    hexFromArgb,
    type DynamicScheme,
} from '@material/material-color-utilities';
import { h } from 'vue';

export const APP = {
    name: 'Roundbar',
    brand: 'ROUNDBAR',
    /** Prefixes what is kept in localStorage: the seed stays under "roundbar.seed" */
    id: 'roundbar',
} as const satisfies KitApp;

// Ring of dots on the cookie: the round controller (SVG in the shape's 100 × 100 box)
const DOTS = Array.from({ length: 6 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 3;
    return { cx: 50 + 24 * Math.cos(a), cy: 50 + 24 * Math.sin(a) };
});

export const MARK: KitMark = {
    draw: {
        render: () => [
            ...DOTS.map((d) => h('circle', { cx: d.cx, cy: d.cy, r: 6, fill: 'var(--on-pc)' })),
            h('circle', { cx: 50, cy: 50, r: 9, fill: 'var(--on-pc)' }),
        ],
    },
};

/** Four sections: the rail on a computer, the bottom bar on a phone (no hub) */
export const NAV: NavItem[] = [
    { to: '/', label: 'Profiles', icon: 'layers', also: ['/profiles'] },
    { to: '/appearance', label: 'Appearance', icon: 'palette' },
    { to: '/device', label: 'Device', icon: 'devices' },
    { to: '/settings', label: 'Settings', icon: 'settings' },
];

// One role's color in a scheme (the kit's `tone`, kept here so node tests load this file alone)
const tone = (s: DynamicScheme, role: { getArgb(s: DynamicScheme): number }) => hexFromArgb(role.getArgb(s));

/**
 * The theme follows the device's seed (lib/store.ts sets `seed`), in the system's mode: the
 * configurator has no mode choice. Key names and commands use a dark surface in light mode too.
 * No notifications: nothing to announce to the Launcher.
 */
export const THEME: ThemeConfig = {
    defaultMode: 'system',
    extraRoles: (scheme, dark, seed) => {
        const night = dark ? scheme : new SchemeTonalSpot(Hct.fromInt(argbFromHex(seed)), true, 0);
        return {
            '--code-bg': tone(night, C.surfaceContainerLowest),
            '--code-fg': tone(night, C.onSurface),
            '--code-border': tone(night, C.outlineVariant),
        };
    },
};
