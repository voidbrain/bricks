/**
 * F-006-T11: a load that runs once and is shared while it runs or after it succeeds; a failed load (a lazy chunk that
 * did not arrive) is forgotten, so the next call tries again.
 */
export function loadOnce<T>(load: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | undefined;
  return () =>
    (pending ??= load().catch((error: unknown) => {
      pending = undefined;
      throw error;
    }));
}
