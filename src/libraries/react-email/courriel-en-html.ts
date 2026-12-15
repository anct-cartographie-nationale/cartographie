import type { ReactElement } from 'react';
import { render } from 'react-email';

export const courrielEnHtml = (courriel: () => ReactElement) => async () => ({ html: await render(courriel()) });
