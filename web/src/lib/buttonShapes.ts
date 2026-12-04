// Button shapes on the device (Button.shape, docs/spec.md section 1): the kit's M3 Expressive shapes
// (polar formula), plus a circle and a squircle.
import { SHAPES, shapePath } from '@beedywool/kit/lib/shapes';

export const BUTTON_SHAPES = ['circle', 'square', 'cookie', 'clover', 'sunny', 'flower', 'burst'] as const;
export type ButtonShape = (typeof BUTTON_SHAPES)[number];

// Squircle |x|^4 + |y|^4 = r^4
export function squirclePath(cx: number, cy: number, r: number, steps = 96): string {
    const pts: string[] = [];
    for (let i = 0; i < steps; i++) {
        const t = (2 * Math.PI * i) / steps;
        const c = Math.cos(t);
        const s = Math.sin(t);
        const x = cx + r * Math.sign(c) * Math.sqrt(Math.abs(c));
        const y = cy + r * Math.sign(s) * Math.sqrt(Math.abs(s));
        pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
    }
    return `M${pts.join(' L')} Z`;
}

// Outline of a button of `size` px centered on (cx, cy). Lobed shapes are scaled so their
// outermost points stay inside the size, like a circle of the same size.
export function buttonPath(shape: ButtonShape, cx: number, cy: number, size: number): string {
    const r = size / 2;
    if (shape === 'circle') return `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
    if (shape === 'square') return squirclePath(cx, cy, r);
    const [, depth] = SHAPES[shape];
    return shapePath(shape, cx, cy, r / (1 + depth), 144);
}
