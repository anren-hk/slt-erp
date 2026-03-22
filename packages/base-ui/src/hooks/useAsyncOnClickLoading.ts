import type React from 'react';
import { useCallback, useState } from 'react';

function isThenable<T>(thing?: PromiseLike<T> | any): boolean {
  return !!thing?.then;
}

type Props<T> = {
  /** 点击事件 */
  onCustomClick?: (e: T) => void; // MouseEventHandler<HTMLAnchorElement>
  /** 加载完成后执行的操作 */
  onLoadingEnded?: () => void;
};

/**
 * @description 判断传入的点击事件是否为异步函数，并处理异步函数loading状态
 */
export const useAsyncOnClickLoading = <T = React.MouseEvent<HTMLAnchorElement>>(
  props: Props<T>,
) => {
  const { onLoadingEnded, onCustomClick } = props;
  const [loading, setLoading] = useState(false);

  const handlePromiseOnOk = useCallback(
    (returnValueOfOnOk?: PromiseLike<any> | any) => {
      if (!isThenable(returnValueOfOnOk)) {
        return;
      }

      setLoading(true);
      returnValueOfOnOk?.then(
        (...args: any[]) => {
          setLoading(false);
          onLoadingEnded?.();
        },
        (e: Error) => {
          setLoading(false);
          return Promise.reject(e);
        },
      );
    },
    [onLoadingEnded],
  );

  const handleClick = useCallback(
    (e: T) => {
      if (onCustomClick) {
        const returnValueOfOnOk = onCustomClick(e);
        handlePromiseOnOk(returnValueOfOnOk);
      }
    },
    [onCustomClick, handlePromiseOnOk],
  );

  return {
    loading,
    onClick: handleClick,
  };
};
