import tinyInvariant from 'tiny-invariant';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function invariant(condition: any, code: string, message?: string) {
  if (condition) return;

  const devMessage = message || code;
  const errMessage = process.env.NODE_ENV === 'production' ? code : devMessage;

  // const err = new CriticalError(errMessage);

  // reportError(err);

  tinyInvariant(condition, errMessage);
}
