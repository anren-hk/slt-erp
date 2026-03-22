import type { ButtonProps } from 'antd';
import type { ReactElement } from 'react';
import type { ModalFuncProps } from '../modal/antdModal/types';

export type ConfirmButtonProps = Omit<ButtonProps, 'type' | 'children'> & {
  children: (onClick: () => void) => ReactElement;
  modalProps: ModalFuncProps;
  /** 展示Modal之前的确认（返回true则展示Modal） */
  beforeCheck?: () => boolean;
};
