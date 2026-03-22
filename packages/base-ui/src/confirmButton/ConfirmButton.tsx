import Modal from 'antd/es/modal';
import { Fragment, useCallback } from 'react';
import type { ConfirmButtonProps } from './ConfirmButton.type';

/**
 * 附带二次确认操作的按扭
 * @author anye
 * @date 2023/5/31
 */
export const ConfirmButton = (props: ConfirmButtonProps) => {
  const { modalProps, children, beforeCheck } = props;

  const onClick = useCallback(() => {
    const checked = beforeCheck?.();
    if (checked === false) {
      return;
    }

    Modal.confirm({ centered: true, ...modalProps });
  }, [beforeCheck, modalProps]);

  return <Fragment>{children?.(onClick)}</Fragment>;
};
