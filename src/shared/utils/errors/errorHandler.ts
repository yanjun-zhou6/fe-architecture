import { reportError } from './errorReporter';
import { CriticalError, NetworkError, UserError } from './errorTypes';
import { showToast } from './toast';

/**
 * Handles a function (sync or async), logs errors, and shows user-friendly messages.
 */
export async function runWithErrorHandling<T>(
  fn: () => T | Promise<T>,
): Promise<T | undefined> {
  try {
    return await fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    reportError(err);

    if (err instanceof UserError) {
      showToast(err.userMessage);
    } else if (err instanceof NetworkError) {
      showToast('Network error, please try again.');
    } else if (err instanceof CriticalError) {
      showToast('Unexpected error occurred. Please contact support.');
    } else {
      showToast('Unknown error occurred');
    }

    return undefined;
  }
}

/**
 * Synchronous version
 */
export function runWithErrorHandlingSync<T>(fn: () => T): T | undefined {
  try {
    return fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    reportError(err);

    if (err instanceof UserError) {
      showToast(err.userMessage);
    } else if (err instanceof NetworkError) {
      showToast('Network error, please try again.');
    } else if (err instanceof CriticalError) {
      showToast('Unexpected error occurred. Please contact support.');
    } else {
      showToast('Unknown error occurred');
    }

    return undefined;
  }
}
