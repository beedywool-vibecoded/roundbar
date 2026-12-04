// The device's own palette: the same Material You tonal-spot scheme as the configurator's (the kit's
// lib/theme.ts), from the device's or a profile's seed, in the device's own mode. The configurator
// itself follows the device's seed through the kit's `seed` (lib/store.ts).
import { MaterialDynamicColors as C } from '@material/material-color-utilities';
import { SEEDS as KIT_SEEDS, isHex, schemeFor, tone } from '@beedywool/kit/lib/theme';
import type { Palette, PaletteRole, ThemeMode } from './types';

/** The kit's ten seeds (violet first): the device and profile color choices */
export const SEEDS = KIT_SEEDS;
export const DEFAULT_SEED = KIT_SEEDS[0]!.hex;
export const validHex = (s: string): boolean => isHex(s);

// Device palette roles, exactly the names of spec section 1.
const DEVICE_ROLES: Record<PaletteRole, unknown> = {
    surface: C.surface,
    surfaceContainer: C.surfaceContainer,
    surfaceContainerHigh: C.surfaceContainerHigh,
    surfaceContainerHighest: C.surfaceContainerHighest,
    onSurface: C.onSurface,
    onSurfaceVariant: C.onSurfaceVariant,
    primary: C.primary,
    onPrimary: C.onPrimary,
    primaryContainer: C.primaryContainer,
    onPrimaryContainer: C.onPrimaryContainer,
    secondaryContainer: C.secondaryContainer,
    onSecondaryContainer: C.onSecondaryContainer,
    tertiary: C.tertiary,
    tertiaryContainer: C.tertiaryContainer,
    onTertiaryContainer: C.onTertiaryContainer,
    error: C.error,
    errorContainer: C.errorContainer,
    onErrorContainer: C.onErrorContainer,
    outline: C.outline,
    outlineVariant: C.outlineVariant,
};

// The full palette the device reads, as uppercase #RRGGBB strings.
export function devicePalette(hex: string, mode: ThemeMode): Palette {
    const s = schemeFor(isHex(hex) ? hex : DEFAULT_SEED, mode === 'dark');
    const out = {} as Palette;
    for (const [name, r] of Object.entries(DEVICE_ROLES) as [PaletteRole, unknown][]) {
        out[name] = tone(s, r).toUpperCase();
    }
    return out;
}
