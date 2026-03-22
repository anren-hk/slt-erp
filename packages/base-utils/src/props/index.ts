export type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

/**
 * 属性只能是T或者U中的一个
 */
export type XOR<T, U> = T | U extends object
  ? (Without<T, U> & U) | (Without<U, T> & T)
  : T | U;

/**
 * 属性只能是T或者U或者V中的一个
 */
export type TOR<T, U, V> = T | U | V extends object
  ?
      | (Without<T, V> & Without<U, V> & V)
      | (Without<T, U> & Without<V, U> & U)
      | (Without<U, T> & Without<V, T> & T)
  : T | U | V;
