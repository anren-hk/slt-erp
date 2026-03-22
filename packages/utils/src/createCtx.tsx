import type { MutableRefObject, ProviderProps } from 'react';
import { createContext, createRef, useContext } from 'react';

export function createCtx<A>(initContext?: A) {
  const initialValue = initContext ?? ({} as A);
  const ctx = createContext<A>(initialValue);
  const ctxValue = createRef<A>() as MutableRefObject<A>;
  ctxValue.current = initialValue;
  const Provider = ctx.Provider;

  function useCtx() {
    return useContext(ctx);
  }

  function ProviderHoc(props: ProviderProps<A>) {
    ctxValue.current = props.value;
    return <Provider {...props} />;
  }

  return [useCtx, ProviderHoc, ctxValue] as const; // 'as const' makes TypeScript infer a tuple
}
