import { describe, expect, it } from 'vitest';
import { toSafeHtml } from './to-safe-html';

describe('to safe html', () => {
  it('should keep formatting, lists and paragraphs', () => {
    const html = '<p>Les <strong>bibliothèques</strong><br />de <em>Vienne</em></p><ul><li><p>Wifi</p></li></ul>';

    expect(toSafeHtml(html)).toBe(html);
  });

  it('should keep plain text with its line breaks', () => {
    expect(toSafeHtml('Accueil sans rendez-vous\nle lundi')).toBe('Accueil sans rendez-vous\nle lundi');
  });

  it('should escape special characters of plain text', () => {
    expect(toSafeHtml('Moins de 5 < 10 & plus')).toBe('Moins de 5 &lt; 10 &amp; plus');
  });

  it('should turn headings into the level below the section heading', () => {
    expect(toSafeHtml('<h1>Horaires</h1><h2>Tarifs</h2>')).toBe('<h3>Horaires</h3><h3>Tarifs</h3>');
  });

  it('should open links in a new tab without giving them access to the page', () => {
    expect(toSafeHtml('<a href="https://example.org" onclick="alert(1)">Site</a>')).toBe(
      '<a href="https://example.org" target="_blank" rel="noopener noreferrer nofollow">Site</a>'
    );
  });

  it('should remove javascript links', () => {
    expect(toSafeHtml('<a href="javascript:alert(1)">Site</a>')).not.toContain('javascript');
  });

  it('should remove scripts, styles, images and attributes', () => {
    expect(
      toSafeHtml('<script>alert(1)</script><p style="color:red" onclick="x()">Texte<img src=x onerror=alert(1)></p>')
    ).toBe('<p>Texte</p>');
  });

  it('should remove empty paragraphs', () => {
    expect(toSafeHtml('<p>Texte</p><p></p><p>&nbsp;</p>')).toBe('<p>Texte</p>');
  });

  it('should be empty without any text', () => {
    expect(toSafeHtml('<p></p>')).toBe('');
  });
});
