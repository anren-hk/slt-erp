import { ConfigProvider } from 'antd';
import { default as zhCN } from 'antd/locale/zh_CN';
import { useFormManagementActions } from '../form/store/actions';
import type { INetworking } from '@slt/net';
import { NetQueryProvider, type NetQueryDataType } from '@slt/net-query';
import { YTUploadConfig } from '@slt/upload-core';
import { createCtx } from '@slt/utils';
import type { PropsWithChildren } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import 'dayjs/locale/zh-cn';
import type { FormItemConfigDTO } from '../form/configForm/ConfigForm.types';
import type { CommonRecord } from '@slt/base-utils';

export type DynamicState = {
  authIds?: string[];
  openTab?: (
    to: string,
    options?: {
      replace?: boolean;
      name?: string;
      search?: Record<string, any>;
      tabSearch?: Record<string, any>;
      refresh?: boolean;
      canBack?: boolean;
    },
  ) => void;
};

type ProviderProps = {
  net: INetworking;
  userId?: number;
};

/**
 * 自定义 valueType 的配置项
 */
export type CustomValueTypeConfig = {
  /** 渲染表单项 */
  renderFormItem?: ((props: FormItemConfigDTO) => JSX.Element) | undefined;
  /**
   * 获取单元格 title 显示值的 Hook
   * @description 用于可编辑表格单元格的 tooltip 显示
   * @returns 返回一个函数，该函数接收 value 并返回 title 字符串或 undefined
   */
  useGetDisplayTitle?: () => (value: unknown) => string | undefined;
};

type BizAppContext = Pick<ProviderProps, 'userId' | 'net'> & {
  /** 自定义app级别的valueType */
  valueTypeMap?: Record<string, CustomValueTypeConfig>;
  /**
   * 动态注入context数据的方法
   *
   * 防止一些依赖了其他数据的状态未更新问题
   */
  setDynamicState?: (state: DynamicState) => void;
  handleExportTask?: (data: NetQueryDataType<CommonRecord>) => void;
  handleTaskSuccessByType?: (type: number) => void;
} & DynamicState;

const [useContext, Provider] = createCtx<BizAppContext>();

export { useContext as useAppContext };

/**
 * 统一封装的App级别的Provider，将net,logger等放入Provider中，方便子组件使用
 */
export const BizAppProvider = ({
  value: valueFromProps,
  children,
}: PropsWithChildren<{ value: ProviderProps }>) => {
  const { hasUnsavedChanges } = useFormManagementActions();

  const [dynamicState, setDynamicState] = useState<DynamicState | undefined>(
    undefined,
  );

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (hasUnsavedChanges()) {
        event.preventDefault();
        event.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handler);

    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedChanges]);

  const handleSetDynamicState = useCallback((state: DynamicState) => {
    setDynamicState((prev) => ({ ...prev, ...state }));
  }, []);

  const value = useMemo(
    () => ({
      ...valueFromProps,
      ...dynamicState,
      setDynamicState: handleSetDynamicState,
    }),
    [dynamicState, handleSetDynamicState, valueFromProps],
  );

  return (
    <Provider value={value}>
      <ConfigProvider locale={zhCN}>
        <NetQueryProvider net={value.net}>
          <YTUploadConfig net={value.net} userId={value?.userId}>
            {children}
          </YTUploadConfig>
        </NetQueryProvider>
      </ConfigProvider>
    </Provider>
  );
};
