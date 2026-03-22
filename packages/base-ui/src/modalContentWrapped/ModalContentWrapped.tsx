import type { Dispatch, SetStateAction } from 'react';
import React, { useRef } from 'react';
import type { ContentDataType } from './useModalContentScrollY';
import { useModalContentScrollY } from './useModalContentScrollY';

type DataType = {
  scrollY: string | number;
  toggle: boolean;
  setToggle: Dispatch<SetStateAction<boolean>>;
};

type Props = {
  children: (data: DataType) => React.ReactNode;
  contentData?: ContentDataType;
};

/**
 * - 用于包裹可内滚内容的外层容器组件，返回内容的最大高度
 */
export const ModalContentWrapped = (props: Props) => {
  const { contentData, children } = props;
  const modalWrappedRef = useRef<HTMLDivElement | null>(null);

  const { scrollY, toggle, setToggle } = useModalContentScrollY(
    modalWrappedRef,
    contentData,
  );

  return (
    <div ref={modalWrappedRef}>{children({ scrollY, toggle, setToggle })}</div>
  );
};
