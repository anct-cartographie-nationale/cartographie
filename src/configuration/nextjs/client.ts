'use client';

import type { ServerActionError, ServerActionResult, ServerActionSuccess } from '@arckit/nextjs/action';
import { createClientBinder, createUseServerAction } from '@arckit/nextjs/client/bindings';
import { inject, provideLazy } from '@/libraries/injection';
import { ERROR_REPORTER } from '../telemetry/error-reporter/error-reporter.key';
import { actionSansRejet } from './action-sans-rejet';

const useActionSansRejet = createUseServerAction(inject);

const signalerUnEnvoiPerdu = (error: Error): void => {
  inject(ERROR_REPORTER).captureException({ error, attributes: { event: 'server-action.unreachable' } });
};

type Reactions<TData, TError extends string> = {
  onSuccess?: (succes: ServerActionSuccess<TData>) => void;
  onError?: (echec: ServerActionError<TError | 'internal-error'>) => void;
};

export const ClientBinder = createClientBinder(provideLazy);

export const useServerAction = <TInput, TData, TError extends string>(
  action: (input: TInput) => Promise<ServerActionResult<TData, TError>>,
  reactions?: Reactions<TData, TError>
) => useActionSansRejet(actionSansRejet(signalerUnEnvoiPerdu)<TInput, TData, TError>(action), reactions);
