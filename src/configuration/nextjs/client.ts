'use client';

import type { ServerActionError, ServerActionResult, ServerActionSuccess } from '@arckit/nextjs/action';
import { createClientBinder, createUseServerAction } from '@arckit/nextjs/client/bindings';
import { unstable_isUnrecognizedActionError } from 'next/navigation';
import { inject, provideLazy } from '@/libraries/injection';
import { ERROR_REPORTER } from '../telemetry/error-reporter/error-reporter.key';
import { actionSansRejet } from './action-sans-rejet';
import { rechargerUneFois } from './recharger-une-fois';

const useActionSansRejet = createUseServerAction(inject);

const signalerUnEnvoiPerdu = (error: Error): void => {
  inject(ERROR_REPORTER).captureException({ error, attributes: { event: 'server-action.unreachable' } });
};

const reactionsAuxEchecs = {
  signaler: signalerUnEnvoiPerdu,
  estUneActionInconnue: unstable_isUnrecognizedActionError,
  rechargement: rechargerUneFois(
    () => window.sessionStorage,
    () => window.location.reload()
  )
};

type Reactions<TData, TError extends string> = {
  onSuccess?: (succes: ServerActionSuccess<TData>) => void;
  onError?: (echec: ServerActionError<TError | 'internal-error'>) => void;
};

export const ClientBinder = createClientBinder(provideLazy);

export const useServerAction = <TInput, TData, TError extends string>(
  action: (input: TInput) => Promise<ServerActionResult<TData, TError>>,
  reactions?: Reactions<TData, TError>
) => useActionSansRejet(actionSansRejet(reactionsAuxEchecs)<TInput, TData, TError>(action), reactions);
