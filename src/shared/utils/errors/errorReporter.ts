import * as Sentry from '@sentry/browser';
import LogRocket from 'logrocket';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function reportError(err: Error, context?: Record<string, any>) {
  if (process.env.NODE_ENV !== 'production') {
    console.error('[ErrorReporter]', err, context);
  }

  Sentry.captureException(err, { extra: context });

  if (LogRocket && LogRocket.log) {
    LogRocket.log(err.message, { extra: context, stack: err.stack });
  }
}
