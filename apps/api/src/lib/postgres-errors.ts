const EXCLUSION_VIOLATION = '23P01';
const UNIQUE_VIOLATION = '23505';

function codeOf(error: unknown): unknown {
  if (!(error instanceof Error)) return undefined;
  return 'code' in error ? error.code : codeOf(error.cause);
}

export const isOverlapError = (error: unknown) => codeOf(error) === EXCLUSION_VIOLATION;
export const isDuplicateError = (error: unknown) => codeOf(error) === UNIQUE_VIOLATION;
