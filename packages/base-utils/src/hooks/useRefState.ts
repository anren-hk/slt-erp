import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import { useCallback, useRef, useState } from 'react';

export function isValueType<T>(object: any): object is T {
  return typeof object !== 'function';
}

export function useRefState<S>(
  initialState: S | (() => S),
): [S, Dispatch<SetStateAction<S>>, MutableRefObject<S | undefined>] {
  const ins = useRef<S>();
  const [state, setState] = useState<S>(() => {
    // 初始化
    const value = isValueType<S>(initialState) ? initialState : initialState();
    ins.current = value;
    return value;
  });

  const setValue = useCallback((value: SetStateAction<S>) => {
    if (typeof value === 'function') {
      // 使用 ins.current 而不是 state 来计算新值
      const prevState = ins.current;
      const nextState = (value as (prevState: S) => S)(prevState as S);
      ins.current = nextState; // 立即更新引用
      setState(nextState); // 更新状态
    } else {
      ins.current = value; // 立即更新引用
      setState(value); // 更新状态
    }
  }, []);

  return [state, setValue, ins];
}
