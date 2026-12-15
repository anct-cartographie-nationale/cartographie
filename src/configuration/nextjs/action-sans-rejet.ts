import type { ServerActionResult } from '@arckit/nextjs/action';

export const actionSansRejet =
  <TInput, TData, TError extends string>(action: (input: TInput) => Promise<ServerActionResult<TData, TError>>) =>
  (input: TInput): Promise<ServerActionResult<TData, TError | 'internal-error'>> =>
    action(input).catch(() => ({ success: false, error: 'internal-error' }));
