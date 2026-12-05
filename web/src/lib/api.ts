// Client for the configurator API (docs/spec.md section 4). Every call carries the
// bearer token from the URL the configurator was opened with.
import { mockMode, token } from './token';
import type {
    Action,
    AssetInfo,
    Config,
    FirmwareInfo,
    FirmwareRelease,
    FlashEvent,
    InstalledApps,
    Status,
    UIState,
    VesktopInfo,
} from './types';

export class ApiError extends Error {
    constructor(
        message: string,
        readonly status: number,
        readonly path?: string
    ) {
        super(message);
    }
}

let onUnauthorized: () => void = () => {};
export function setUnauthorizedHandler(fn: () => void) {
    onUnauthorized = fn;
}

type Handler = (method: string, path: string, body?: unknown) => Promise<unknown>;
let mock: Handler | null = null;
async function mockHandler(): Promise<Handler> {
    if (!mock) mock = (await import('./mock')).handle;
    return mock;
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    return (await requestFull<T>(method, path, body)).data;
}

// A Blob body (file upload) is sent raw with its own Content-Type, anything else as JSON.
async function send(method: string, path: string, body?: unknown): Promise<Response> {
    const raw = body instanceof Blob;
    let res: Response;
    try {
        res = await fetch(path, {
            method,
            headers: {
                Authorization: `Bearer ${token}`,
                ...(raw
                    ? { 'Content-Type': body.type || 'application/octet-stream' }
                    : body !== undefined
                      ? { 'Content-Type': 'application/json' }
                      : {}),
            },
            body: raw ? body : body !== undefined ? JSON.stringify(body) : undefined,
            cache: 'no-store',
        });
    } catch {
        throw new ApiError('The configurator server is not reachable. Run `roundbar config` again.', 0);
    }
    if (!res.ok) await fail(res);
    return res;
}

async function fail(res: Response): Promise<never> {
    if (res.status === 401) onUnauthorized();
    const text = await res.text().catch(() => '');
    let d: { error?: string; path?: string } = {};
    try {
        d = (text ? JSON.parse(text) : {}) ?? {};
    } catch {
        // not JSON
    }
    const fallback = res.status === 413 ? 'The file is too large (20 MB at most)' : `${res.status} ${res.statusText}`;
    throw new ApiError(d.error || (text.trim().startsWith('<') ? '' : text.trim()) || fallback, res.status, d.path);
}

// Same, with the response headers.
export async function requestFull<T>(
    method: string,
    path: string,
    body?: unknown
): Promise<{ data: T; headers: Headers }> {
    if (mockMode) return { data: (await (await mockHandler())(method, path, body)) as T, headers: new Headers() };
    const res = await send(method, path, body);
    const text = await res.text();
    let data: unknown;
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = null;
    }
    return { data: data as T, headers: res.headers };
}

export const api = {
    // X-Config-Error: the file on disk was invalid and the body holds the defaults instead.
    config: async () => {
        const r = await requestFull<Config | null>('GET', '/api/config');
        return { config: r.data, fileError: r.headers.get('X-Config-Error') ?? '' };
    },
    // 200 returns the config as saved
    saveConfig: (c: Config) => request<Config | null>('PUT', '/api/config', c),
    status: () => request<Status>('GET', '/api/status'),
    icons: () => request<Record<string, number>>('GET', '/api/icons'),
    show: (profile: string, page: string) => request<unknown>('POST', '/api/show', { profile, page }),
    run: (action: Action) => request<unknown>('POST', '/api/run', { action }),
    // The raw file, converted by the server for the device
    uploadAsset: (file: Blob) => request<AssetInfo>('POST', '/api/assets', file),
    firmware: () => request<FirmwareInfo>('GET', '/api/firmware'),
    // Asks GitHub for the latest release (cached by the server for 10 minutes unless refresh)
    release: (refresh = false) =>
        request<FirmwareRelease>('GET', `/api/firmware/release${refresh ? '?refresh=1' : ''}`),
    // Installs the latest release, or builds and flashes this PC's checkout; progress
    // arrives as `flash` events (onFlash)
    updateFirmware: (source: 'release' | 'build' = 'release') =>
        request<unknown>('POST', '/api/firmware/update', { source }),
    // Stored by the daemon in ~/.config/roundbar/discord.json, never in the config
    connectDiscord: (clientId: string, clientSecret: string) =>
        request<unknown>('POST', '/api/discord', { clientId, clientSecret }),
    // Stored by the daemon in ~/.config/roundbar/obs.json, never in the config
    connectObs: (host: string, port: number, password: string) =>
        request<unknown>('POST', '/api/obs', { host, port, password }),
    // The Roundbar release this service was built from, "" for a development build
    version: () => request<{ version: string }>('GET', '/api/version'),
    // This PC's configurator state (~/.config/roundbar/ui.json); PUT merges the fields sent
    ui: () => request<UIState>('GET', '/api/ui'),
    saveUI: (s: Partial<UIState>) => request<UIState>('PUT', '/api/ui', s),
    // Installs the udev rule through pkexec (a password prompt on the desktop)
    installUdev: () => request<{ ok: boolean; already?: boolean }>('POST', '/api/udev'),
    // Installed apps, for ready-made profiles
    apps: () => request<InstalledApps>('GET', '/api/apps'),
    // Vesktop's DevTools port flag (live Discord voice), opt-in
    vesktop: () => request<VesktopInfo>('GET', '/api/vesktop'),
    setVesktop: (enable: boolean) => request<VesktopInfo & { changed: boolean }>('POST', '/api/vesktop', { enable }),
    // A zip of config.json and every asset
    backup: async (): Promise<Blob> => {
        if (mockMode) return (await (await mockHandler())('GET', '/api/backup')) as Blob;
        return (await send('GET', '/api/backup')).blob();
    },
    // Replaces the config and assets with the zip's; reload the config afterwards
    restore: (zip: Blob) =>
        request<unknown>(
            'POST',
            '/api/restore',
            zip.type === 'application/zip' ? zip : new Blob([zip], { type: 'application/zip' })
        ),
    // The converted file, for thumbnails and previews
    asset: async (id: string): Promise<Blob> => {
        const path = `/api/assets/${encodeURIComponent(id)}`;
        if (mockMode) return (await (await mockHandler())('GET', path)) as Blob;
        return (await send('GET', path)).blob();
    },
};

// An app icon URL from /api/apps, with the token: <img> can't send the header.
export function appIconUrl(icon: string | undefined): string {
    if (!icon || mockMode) return '';
    return `${icon}${icon.includes('?') ? '&' : '?'}t=${encodeURIComponent(token)}`;
}

// `flash` events from the same stream, for whoever is showing the update log.
const flashListeners = new Set<(e: FlashEvent) => void>();
export function onFlash(fn: (e: FlashEvent) => void): () => void {
    flashListeners.add(fn);
    return () => flashListeners.delete(fn);
}
export function emitFlash(e: FlashEvent) {
    flashListeners.forEach((fn) => fn(e));
}

// Status over server-sent events. The open stream is also what keeps `roundbar config`
// running, so it reconnects whenever it drops. EventSource can't send headers: the token
// goes in the query string. Returns a function that closes the stream for good.
export function streamStatus(on: { status: (s: Status) => void; connected: (up: boolean) => void }): () => void {
    if (mockMode) {
        let stop = () => {};
        import('./mock').then((m) => (stop = m.streamStatus(on.status)));
        on.connected(true);
        return () => stop();
    }
    let es: EventSource | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let delay = 1000;
    let closed = false;

    const open = () => {
        es = new EventSource(`/api/events?t=${encodeURIComponent(token)}`);
        es.onopen = () => {
            delay = 1000;
            on.connected(true);
        };
        const handle = (e: MessageEvent) => {
            try {
                on.status(JSON.parse(e.data) as Status);
            } catch {
                // ignore a malformed event
            }
        };
        es.addEventListener('status', handle as EventListener);
        es.addEventListener('flash', ((e: MessageEvent) => {
            try {
                emitFlash(JSON.parse(e.data) as FlashEvent);
            } catch {
                // ignore a malformed event
            }
        }) as EventListener);
        es.onmessage = handle;
        es.onerror = () => {
            on.connected(false);
            // The browser retries by itself while CONNECTING; after an HTTP error it gives up.
            // Reconnecting quickly matters: the server exits 10 s after the last client leaves.
            if (es?.readyState === EventSource.CLOSED && !closed) {
                es.close();
                clearTimeout(retry);
                retry = setTimeout(open, delay);
                delay = Math.min(delay * 2, 3000);
            }
        };
    };
    open();
    return () => {
        closed = true;
        clearTimeout(retry);
        es?.close();
    };
}
