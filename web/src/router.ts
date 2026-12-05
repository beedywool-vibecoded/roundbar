import { createRouter, createWebHashHistory } from 'vue-router';
import { pageKey } from '@beedywool/kit/lib/settingsTabs';
import { config, dirty } from './lib/store';

// Hash history: the Go server only has to serve index.html at `/`, and the token arrives
// in the hash anyway (lib/token.ts clears it first).
export const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: '/', name: 'profiles', component: () => import('./views/ProfilesView.vue') },
        { path: '/profiles/:pid', name: 'profile', component: () => import('./views/ProfileView.vue'), props: true },
        {
            path: '/profiles/:pid/pages/:page',
            name: 'page',
            component: () => import('./views/PageEditorView.vue'),
            // The view has a `page` of its own (the page object): the id comes in as `pageId`
            props: (r) => ({ pid: r.params.pid, pageId: r.params.page }),
        },
        { path: '/appearance', name: 'appearance', component: () => import('./views/AppearanceView.vue') },
        { path: '/device', name: 'device', component: () => import('./views/DeviceView.vue') },
        { path: '/setup', name: 'setup', component: () => import('./views/SetupView.vue') },
        // The configurator's own settings (General); meta.tabs: one page whatever its tab, see pageKey
        {
            path: '/settings/:tab?',
            name: 'settings',
            component: () => import('./views/SettingsView.vue'),
            meta: { tabs: true },
        },
        { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
    // Another tab of the same page keeps the scroll (TabPanels glides it)
    scrollBehavior: (to, from) => (pageKey(to) === pageKey(from) ? undefined : { top: 0 }),
});

// Closing the tab with unsaved edits asks first. Moving between views keeps them.
window.addEventListener('beforeunload', (e) => {
    if (config.value && dirty.value) {
        e.preventDefault();
        e.returnValue = '';
    }
});
