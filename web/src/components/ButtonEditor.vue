<script setup lang="ts">
// Edits one radial button: icon, label, color role, tap and optional hold action.
import { computed } from 'vue';
import Icon from '@beedywool/kit/components/Icon.vue';
import IconPicker from './IconPicker.vue';
import TextField from './TextField.vue';
import ActionEditor from './ActionEditor.vue';
import M3Switch from '@beedywool/kit/components/M3Switch.vue';
import ShapePicker from './ShapePicker.vue';
import { COLOR_ROLES, LIMITS, SHAPE_LABELS, defaultShape } from '@/lib/model';
import { buttonPath, type ButtonShape } from '@/lib/buttonShapes';
import type { Action, Button, ColorRole, Page, Palette } from '@/lib/types';

const model = defineModel<Button>({ required: true });
const props = defineProps<{ pages: Page[]; palette: Palette; center: boolean; index: number; count: number }>();
const emit = defineEmits<{ remove: []; move: [d: number]; close: [] }>();

function set<K extends keyof Button>(k: K, v: Button[K]) {
    model.value = { ...model.value, [k]: v };
}
const hasHold = computed({
    get: () => !!model.value.hold,
    set: (on: boolean) => {
        const { hold: _drop, ...rest } = model.value;
        model.value = on ? { ...rest, hold: { type: 'keys', keys: '' } } : rest;
    },
});

// Unset means the position's default: circle on the ring, rounded square in the center
const fallbackShape = computed(() => defaultShape(props.center));
const shape = computed(() => model.value.shape ?? fallbackShape.value);
function pickShape(s: ButtonShape) {
    const { shape: _drop, ...rest } = model.value;
    model.value = s === fallbackShape.value ? rest : { ...rest, shape: s };
}

function swatch(c: ColorRole): [string, string] {
    const p = props.palette;
    return {
        primary: [p.primaryContainer, p.onPrimaryContainer],
        secondary: [p.secondaryContainer, p.onSecondaryContainer],
        tertiary: [p.tertiaryContainer, p.onTertiaryContainer],
        error: [p.errorContainer, p.onErrorContainer],
        surface: [p.surfaceContainerHighest, p.onSurface],
    }[c] as [string, string];
}
</script>

<template>
    <div class="be">
        <div class="be-head">
            <h2>{{ center ? 'Center button' : `Button ${index + 1}` }}</h2>
            <template v-if="!center">
                <button
                    v-tip="'Move back on the ring'"
                    class="icon-btn st"
                    type="button"
                    :disabled="index === 0"
                    @click="emit('move', -1)"
                >
                    <Icon name="back" :size="20" />
                </button>
                <button
                    v-tip="'Move forward on the ring'"
                    class="icon-btn st"
                    type="button"
                    :disabled="index >= count - 1"
                    @click="emit('move', 1)"
                >
                    <Icon name="back" :size="20" style="rotate: 180deg" />
                </button>
            </template>
            <button
                v-tip="
                    center ? 'Remove the center button' : count <= 1 ? 'A page needs one button' : 'Remove this button'
                "
                class="icon-btn st"
                type="button"
                :disabled="!center && count <= 1"
                @click="emit('remove')"
            >
                <Icon name="remove" :size="20" />
            </button>
            <button class="icon-btn st close" type="button" aria-label="Close" @click="emit('close')">
                <Icon name="close" :size="20" />
            </button>
        </div>

        <div class="form">
            <IconPicker :model-value="model.icon" @update:model-value="set('icon', $event)" />
            <TextField
                :model-value="model.label"
                label="Label"
                :max="LIMITS.label"
                placeholder="Shown under the button when touched"
                :error="model.label.length > LIMITS.label ? `At most ${LIMITS.label} characters` : null"
                @update:model-value="set('label', $event)"
            />
            <div>
                <p class="section-label">Color</p>
                <div class="colors" role="radiogroup" aria-label="Color">
                    <button
                        v-for="c in COLOR_ROLES"
                        :key="c.value"
                        type="button"
                        role="radio"
                        class="color st"
                        :class="{ on: model.color === c.value }"
                        :aria-checked="model.color === c.value"
                        @click="set('color', c.value)"
                    >
                        <svg width="40" height="40" viewBox="0 0 100 100" aria-hidden="true">
                            <path :d="buttonPath(shape, 50, 50, 92)" :fill="swatch(c.value)[0]" />
                            <circle v-if="model.color === c.value" cx="50" cy="50" r="13" :fill="swatch(c.value)[1]" />
                        </svg>
                        <span>{{ c.label }}</span>
                    </button>
                </div>
            </div>

            <div>
                <p class="section-label">Shape</p>
                <ShapePicker
                    :model-value="shape"
                    :fallback="fallbackShape"
                    :fill="swatch(model.color)[0]"
                    label="Shape"
                    @update:model-value="pickShape"
                />
                <p class="tf-help" style="margin-left: 0">
                    {{ model.shape ? '' : `Default: ${SHAPE_LABELS[fallbackShape].toLowerCase()}. ` }}Pressing only
                    squishes the button; the shape stays.
                </p>
            </div>

            <p class="section-label"><Icon name="touchApp" :size="18" /> Tap</p>
            <ActionEditor :model-value="model.tap" :pages="pages" @update:model-value="set('tap', $event as Action)" />

            <div class="hold-row">
                <div class="grow">
                    <div>Long press</div>
                    <div class="muted small">A second action when the button is held</div>
                </div>
                <M3Switch v-model="hasHold" label="Long press action" />
            </div>
            <ActionEditor
                v-if="model.hold"
                :model-value="model.hold"
                :pages="pages"
                @update:model-value="set('hold', $event as Action)"
            />
        </div>
    </div>
</template>

<style scoped>
.be {
    display: flex;
    flex-direction: column;
    gap: 12px;
}
.be-head {
    display: flex;
    align-items: center;
    gap: 6px;
}
.be-head h2 {
    flex: 1;
    font-size: 20px;
}
.be-head .icon-btn {
    border: none;
}
.close {
    display: none;
}
.colors {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 6px;
}
.color {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    width: 72px;
    padding: 8px 0 6px;
    border: none;
    border-radius: 16px;
    background: transparent;
    color: var(--on-sv);
    font-size: 12px;
    font-weight: 500;
}
.color.on {
    color: var(--on-surface);
    background: var(--sch);
}

.section-label {
    display: flex;
    align-items: center;
    gap: 6px;
}
.hold-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-top: 10px;
    border-top: 1px solid var(--sch);
}
@media (max-width: 1100px) {
    .close {
        display: inline-grid;
    }
}
</style>
