// token first: it clears `#t=…` from the URL before the router reads the hash.
import { token, mockMode } from './lib/token';
import { createApp } from 'vue';
import { kit } from '@beedywool/kit';
import '@beedywool/kit/styles.css';
import './styles.css';
import App from './App.vue';
import { router } from './router';
import { APP, MARK, THEME } from './app';
import { ICONS } from './icons';
import { setUnauthorizedHandler } from './lib/api';
import { authProblem } from './lib/session';
import { loadAll, startLive } from './lib/store';
import { UPDATES } from './lib/updates';

// The kit's install: identity, mark, icons, then the theme (the first paint already has the device's
// last seed), tooltips and stale-chunk reloads. No service worker: the Go service serves the page
// on 127.0.0.1 for one session (About opens the releases instead, lib/updates.ts). Roundbar keeps its own API client (lib/api.ts, the Go server's
// token protocol), so the kit's `api` isn't configured.
const app = createApp(App)
    .use(router)
    .use(kit, {
        app: APP,
        mark: MARK,
        icons: ICONS,
        router,
        theme: THEME,
        pwa: false,
        updates: UPDATES,
        // No sign-in, no installing from the browser, and the colors follow the device's theme
        settings: { auth: false, appCard: false, seed: false },
    });

setUnauthorizedHandler(() => (authProblem.value = 'expired'));
if (!token && !mockMode) authProblem.value = 'missing';
else {
    loadAll();
    startLive();
}
app.mount('#app');
