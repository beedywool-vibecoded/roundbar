<script setup lang="ts">
// Settings: the kit's page (General only: no sign-in, nothing else app-wide to put in a tab).
// Appearance: light, dark or system for the configurator; its colors follow the device's theme, set
// on the Appearance page (lib/store.ts), so the kit's seed color is left out. App: how Roundbar
// runs here, and the setup wizard (also on the Device page). About: the version and the releases
// (lib/updates.ts). The device and the profiles stay on their own pages. About's version is the one
// the Go service was built from (GET /api/version); a development build falls back to this page's
// (web/package.json, bumped with each release).
import { onMounted, ref } from 'vue';
import Icon from '@beedywool/kit/components/Icon.vue';
import SettingsPage from '@beedywool/kit/components/SettingsPage.vue';
import { api } from '@/lib/api';

const version = ref<string>();
onMounted(async () => {
    try {
        version.value = (await api.version()).version || undefined;
    } catch {
        // an older service without /api/version: the page's own version stays
    }
});
</script>

<template>
    <SettingsPage :version="version">
        <template #appearance>
            <div class="setting">
                <div class="grow">
                    <div>Colors</div>
                    <div class="muted small">They follow the device's theme</div>
                </div>
                <RouterLink to="/appearance" class="btn btn-tonal st"
                    ><Icon name="palette" :size="18" /> Device theme</RouterLink
                >
            </div>
        </template>
        <template #general>
            <section class="card">
                <div class="card-head">
                    <Icon name="desktopWindows" />
                    <h2>App</h2>
                </div>
                <div class="setting">
                    <div class="grow">
                        <div>On this computer</div>
                        <div class="muted small">
                            The Roundbar service opens this page on 127.0.0.1 for one session. New versions come with
                            Roundbar's releases.
                        </div>
                    </div>
                </div>
                <div class="setting">
                    <div class="grow">
                        <div>Setup</div>
                        <div class="muted small">
                            Finds the board, updates its firmware, checks your keyboard layout and offers profiles
                        </div>
                    </div>
                    <RouterLink to="/setup" class="btn btn-tonal st"
                        ><Icon name="restartAlt" :size="18" /> Run setup again</RouterLink
                    >
                </div>
            </section>
        </template>
    </SettingsPage>
</template>

<style scoped>
.setting {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 0;
    border-top: 1px solid var(--sch);
    flex-wrap: wrap;
}
.card-head + .setting {
    border-top: none;
    padding-top: 4px;
}
.setting > .grow {
    flex: 1 1 240px;
}
</style>
