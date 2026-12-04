// The configurator's confirmations, on the kit's shared dialog (ConfirmDialog in App.vue): a red
// button for what deletes, a normal one otherwise.
import { confirmAction, confirmDelete } from '@beedywool/kit/lib/confirm';

export interface ConfirmRequest {
    title: string;
    body: string;
    action: string;
    danger?: boolean;
}

export function confirm(req: ConfirmRequest): Promise<boolean> {
    return req.danger
        ? confirmDelete({ title: req.title }, req.body, req.action)
        : confirmAction(req.title, req.body, req.action);
}
