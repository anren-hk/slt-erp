import type {
  BaseSelectRef,
  CheckboxChangeEvent,
  RequestRefResetRequestType,
} from '@slt/base-ui';
import { useRef, useState } from 'react';

type UseEnableOperationOptions = {
  /**
   * enable类型
   * 处理自定义接口，enable类型值不同的情况
   * @default 'boolean'
   */
  enableType?: 'number' | 'boolean';
};

export const useEnableOperation = (options?: UseEnableOperationOptions) => {
  const { enableType = 'boolean' } = options || {};
  const selectRef = useRef<BaseSelectRef>(null);
  const requestRef = useRef<RequestRefResetRequestType>();
  const [enable, setEnable] = useState<boolean>(false);

  const handleEnable = (e: CheckboxChangeEvent) => {
    selectRef.current?.focus();
    const value = enableType === 'boolean' ? true : 1;
    const enableValue = e.target.checked ? undefined : value;
    const { resetRequest } = requestRef.current || {};

    setEnable(e.target.checked);
    void resetRequest?.({ enable: enableValue });
  };

  return {
    selectRef,
    requestRef,
    enable,
    setEnable,
    handleEnable,
  };
};
