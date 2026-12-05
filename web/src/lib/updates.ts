// Settings › About's update line (the kit's `updates` at install). The configurator has no service
// worker: it is the Roundbar app's own page, served by its service, so a new version comes with a
// new Roundbar release (the installer, the AUR package, `roundbar install`). The page doesn't know
// which Roundbar version serves it, so it can't compare: About says so and opens the releases.
import type { AppUpdater } from '@beedywool/kit';

export const RELEASES = 'https://github.com/beedywool-vibecoded/roundbar/releases/latest';

export const UPDATES: AppUpdater = {
    check: async () => ({ state: 'unreachable', page: RELEASES }),
    install: async (found) => void window.open(found.page ?? RELEASES, '_blank', 'noopener'),
};
