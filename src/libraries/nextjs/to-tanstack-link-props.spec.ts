import { describe, expect, it } from 'vitest';
import { toTanStackLinkProps } from './to-tanstack-link-props';

describe('to TanStack link props', () => {
  it('splits the href into a path and search values', () => {
    expect(toTanStackLinkProps({ href: '/lieux?source=coop' })).toEqual({ to: '/lieux', search: { source: 'coop' } });
  });

  it('keeps the target of the link', () => {
    expect(toTanStackLinkProps({ href: '/lieux', target: '_blank' })).toEqual({ to: '/lieux', search: {}, target: '_blank' });
  });

  it('drops the scroll option of Next.js', () => {
    expect(toTanStackLinkProps({ href: '/lieux', scroll: false })).toEqual({ to: '/lieux', search: {} });
  });

  it('drops the prefetch option of Next.js, unknown to the anchor tag', () => {
    expect(toTanStackLinkProps({ href: '/lieux', prefetch: false })).toEqual({ to: '/lieux', search: {} });
  });
});
