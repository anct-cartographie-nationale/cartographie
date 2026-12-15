import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { courrielEnHtml } from './courriel-en-html';

describe('courrielEnHtml', () => {
  it('should give the rendered HTML of the email to the story loader', async () => {
    const { html } = await courrielEnHtml(() => createElement('p', null, 'Bonjour Camille'))();

    expect(html).toContain('<p>Bonjour Camille</p>');
  });
});
