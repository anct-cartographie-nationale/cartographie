import { createWithErrorHandler } from '@arckit/nextjs/route';
import { withErrorReporter as createWithErrorReporter } from '@arckit/nextjs/telemetry';
import { captureRequestError, init, withScope } from '@sentry/nextjs';
import { clientEnv } from '@/env.client';
import { errorReporter } from './report-error';
import { baseSentryOptions } from './sentry-options';

export const register = (): void => {
  if (!clientEnv.NEXT_PUBLIC_SENTRY_DSN) {
    return;
  }
  init({ dsn: clientEnv.NEXT_PUBLIC_SENTRY_DSN, ...baseSentryOptions });
};

export const onRequestError = (...[error, request, errorContext]: Parameters<typeof captureRequestError>): void => {
  const requestId = request.headers['x-request-id'];
  withScope((scope) => {
    if (typeof requestId === 'string') {
      scope.setTag('request_id', requestId);
    }
    captureRequestError(error, request, errorContext);
  });
};

export const withErrorReporter = createWithErrorReporter(errorReporter);

export const withErrorHandler = createWithErrorHandler(errorReporter);
