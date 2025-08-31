/**
 * Use this function when asynchronous action has to run without blocking its
 * parent.
 */
export function drop(promise: Promise<unknown> | undefined): void {
    void promise;
}
