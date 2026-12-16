type Success<T> = { readonly success: true; readonly data: T };

type Failure<E> = { readonly success: false; readonly error: E };

export type Result<T, E> = [E] extends [never] ? Success<T> : Success<T> | Failure<E>;

export const success = <T>(data: T): Success<T> => ({ success: true, data });
