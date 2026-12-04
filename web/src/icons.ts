// Roundbar's own icon names, on top of the kit's (lib/icons.ts in the kit). Each is a ligature of the
// self-hosted Material Symbols subset (src/assets/fonts), built by `npm run icons`: the kit's names,
// these, and every glyph the device can draw (../shared/icons.json, passed as ICON_NAMES), since the
// icon picker, page types and presets show those as data (`<Icon :symbol="…" />`).
import type { IconMap } from '@beedywool/kit';

export const ICONS = {
    arrowDownward: 'arrow_downward',
    arrowForward: 'arrow_forward',
    arrowUpward: 'arrow_upward',
    autoAwesome: 'auto_awesome',
    block: 'block',
    build: 'build',
    cast: 'cast',
    circle: 'circle',
    contentPaste: 'content_paste',
    desktopWindows: 'desktop_windows',
    layers: 'layers',
    linkOff: 'link_off',
    locationOn: 'location_on',
    lockOpen: 'lock_open',
    partlyCloudyDay: 'partly_cloudy_day',
    radioButtonChecked: 'radio_button_checked',
    redo: 'redo',
    restartAlt: 'restart_alt',
    restore: 'restore',
    rocketLaunch: 'rocket_launch',
    save: 'save',
    stop: 'stop',
    textFields: 'text_fields',
    touchApp: 'touch_app',
    undo: 'undo',
    usb: 'usb',
    visibility: 'visibility',
    visibilityOff: 'visibility_off',
} as const satisfies IconMap;

declare module '@beedywool/kit/lib/icons' {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface IconRegistry extends Record<keyof typeof ICONS, true> {}
}
