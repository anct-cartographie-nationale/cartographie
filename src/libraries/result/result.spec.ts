import { describe, expect, it } from 'vitest';
import { success } from './result';

describe('result', () => {
  it('should carry the decision of a success', () => {
    expect(success('envoyé')).toStrictEqual({ success: true, data: 'envoyé' });
  });
});
