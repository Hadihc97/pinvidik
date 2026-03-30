/** Firestore codes that often succeed on retry (cold start, flaky network). */
const RETRY_CODES = new Set([
  'unavailable',
  'deadline-exceeded',
  'resource-exhausted',
  'aborted',
]);

export async function withFirestoreRetry(fn, { maxAttempts = 4 } = {}) {
  let lastErr;
  for (let i = 0; i < maxAttempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!RETRY_CODES.has(err?.code) || i === maxAttempts - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 350 * 2 ** i));
    }
  }
  throw lastErr;
}
