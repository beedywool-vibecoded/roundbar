<script setup lang="ts">
// The kit's shell (rail, phone bottom bar, top bar) with what the configurator adds to its top bar:
// the device's status and the focused window next to the brand; issues, Undo / Redo, Discard and
// Save at the end, sticky so Save stays in reach while editing.
import { computed, onBeforeUnmount, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppShell from '@beedywool/kit/components/AppShell.vue';
import AppSnackbar from '@beedywool/kit/components/AppSnackbar.vue';
import ConfirmDialog from '@beedywool/kit/components/ConfirmDialog.vue';
import ShapeLoader from '@beedywool/kit/components/ShapeLoader.vue';
import M3Shape from '@beedywool/kit/components/M3Shape.vue';
import Icon from '@beedywool/kit/components/Icon.vue';
import { pageKey as keyOf } from '@beedywool/kit/lib/settingsTabs';
import { NAV } from './app';
import { confirm } from './lib/ask';
import { authProblem } from './lib/session';
import {
    canRedo,
    canUndo,
    config,
    daemonUp,
    dirty,
    discard,
    issues,
    live,
    loadAll,
    loadError,
    redo,
    save,
    saving,
    uiState,
    undo,
} from './lib/store';

const route = useRoute();
const router = useRouter();
const ready = computed(() => route.matched.length > 0);
// First start: open the setup once the config is in, unless a link asked for a given page.
const stopFirstRun = watch(
    () => [config.value, uiState.value, ready.value] as const,
    ([c, ui, r]) => {
        if (!c || !ui || !r) return;
        stopFirstRun();
        if (!ui.setupDone && route.path === '/') void router.replace('/setup');
    }
);
// The page editor keeps its state while switching buttons; it changes key per page. The settings
// tabs share one page (meta.tabs).
const pageKey = computed(() => keyOf(route));

const device = computed(() => {
    if (!live.connected && !live.status) return { tone: 'idle', text: 'Connecting…' };
    if (!live.connected) return { tone: 'bad', text: 'Configurator offline' };
    if (!live.status) return { tone: 'idle', text: 'Connecting…' };
    if (!daemonUp.value) return { tone: 'warn', text: 'Daemon not running' };
    if (!live.status.device?.connected) return { tone: 'idle', text: 'No device' };
    return { tone: 'ok', text: live.status.device.port ?? 'Connected' };
});

async function revert() {
    const ok = await confirm({
        title: 'Discard changes?',
        body: 'Every edit since the last save is lost.',
        action: 'Discard',
        danger: true,
    });
    if (ok) discard();
}

// Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y undo and redo config edits, except while typing in a text
// field, where the browser's own undo of the text wins.
const TEXT_INPUTS = new Set(['text', 'search', 'url', 'tel', 'email', 'password', 'number']);
function typing(t: EventTarget | null): boolean {
    if (!(t instanceof HTMLElement)) return false;
    if (t.isContentEditable || t instanceof HTMLTextAreaElement) return true;
    return t instanceof HTMLInputElement && TEXT_INPUTS.has(t.type);
}
function onKey(e: KeyboardEvent) {
    if (e.defaultPrevented || !(e.ctrlKey || e.metaKey) || e.altKey || !config.value || saving.value) return;
    if (typing(e.target) || document.querySelector('dialog[open]')) return;
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
    } else if ((k === 'z' && e.shiftKey) || (k === 'y' && !e.shiftKey)) {
        e.preventDefault();
        redo();
    }
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl+';
</script>

<template>
    <div v-if="authProblem" class="gate">
        <M3Shape kind="cookie" :size="96" fill="var(--ec)" />
        <h1>{{ authProblem === 'missing' ? 'Open the configurator from the terminal' : 'This session has ended' }}</h1>
        <p class="muted">
            Run <code>roundbar config</code>: it starts the configurator and opens it with a one-time key in the
            address.
            {{ authProblem === 'expired' ? 'This tab’s key expired: the configurator was restarted.' : '' }}
        </p>
    </div>
    <AppShell v-else-if="ready" :nav="NAV" topbar sticky-topbar>
        <template #topbar>
            <RouterLink to="/device" class="server" :class="device.tone">
                <span class="dot" aria-hidden="true" />
                <span class="ellipsis">{{ device.text }}</span>
            </RouterLink>
            <span v-if="live.status?.focus" v-tip="'Focused window'" class="chip chip-outline focus">
                <Icon name="desktopWindows" :size="16" /> {{ live.status.focus.id }}
            </span>
        </template>
        <template v-if="config" #topbar-end>
            <span
                v-if="dirty && issues.length"
                v-tip="issues[0] ? `${issues[0].message} (${issues[0].path})` : ''"
                class="chip issues"
            >
                <Icon name="alert" :size="16" /> {{ issues.length }} to fix
            </span>
            <span class="history">
                <button
                    v-tip="`Undo (${mod}Z)`"
                    class="icon-btn st"
                    type="button"
                    aria-label="Undo"
                    :disabled="!canUndo || saving"
                    @click="undo"
                >
                    <Icon name="undo" :size="20" />
                </button>
                <button
                    v-tip="`Redo (${mod}Shift+Z)`"
                    class="icon-btn st"
                    type="button"
                    aria-label="Redo"
                    :disabled="!canRedo || saving"
                    @click="redo"
                >
                    <Icon name="redo" :size="20" />
                </button>
            </span>
            <button v-if="dirty" class="btn btn-text st" type="button" :disabled="saving" @click="revert">
                Discard
            </button>
            <button class="btn btn-filled st save" type="button" :disabled="!dirty || saving" @click="save">
                <ShapeLoader v-if="saving" small label="Saving" />
                <Icon v-else name="save" :size="18" />
                {{ dirty ? 'Save' : 'Saved' }}
            </button>
        </template>

        <div v-if="loadError && !config" class="card empty">
            <Icon name="error" :size="32" />
            <h2>Could not load the config</h2>
            <p class="muted" style="margin: 0">{{ loadError }}</p>
            <button class="btn btn-filled st" type="button" @click="loadAll">Try again</button>
        </div>
        <div v-else-if="!config" class="loading-block"><ShapeLoader /></div>
        <RouterView v-else v-slot="{ Component }">
            <Transition name="page" mode="out-in">
                <component :is="Component" :key="pageKey" />
            </Transition>
        </RouterView>
    </AppShell>
    <AppSnackbar />
    <ConfirmDialog />
</template>

<style scoped>
.gate {
    min-height: 100vh;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 16px;
    padding: 24px;
    text-align: center;
}
.gate h1 {
    font-size: 28px;
}
.gate p {
    max-width: 520px;
    margin: 0;
}
/* The device's status: a link to Device, its dot in the status colors */
.server {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    max-width: 320px;
    height: 40px;
    padding: 0 16px 0 14px;
    border-radius: 20px;
    border: 1px solid var(--outline-v);
    color: var(--on-surface);
    font-size: 14px;
    text-decoration: none;
}
.dot {
    width: 8px;
    height: 8px;
    border-radius: 4px;
    background: var(--on-sv);
    flex-shrink: 0;
}
.server.ok .dot {
    background: var(--ok);
}
.server.warn .dot {
    background: var(--warn);
}
.server.bad .dot {
    background: var(--bad);
}
.focus {
    max-width: 260px;
    overflow: hidden;
    text-overflow: ellipsis;
}
.issues {
    background: var(--ec);
    color: var(--on-ec);
}
.save {
    min-width: 112px;
}
.history {
    display: inline-flex;
    gap: 2px;
}
@media (max-width: 760px) {
    .focus {
        display: none;
    }
    .server {
        max-width: 50%;
    }
}
</style>
