import type { PropsWithChildren } from 'react';
import React from 'react';
import type { YTUploadContextValue } from './types';
import { YTUploadContext } from './types';

interface Props extends YTUploadContextValue {}

/**
 * 上传配置,需要包裹 App 组件，并传入 logger 实例
 */
export const YTUploadConfig: React.FC<PropsWithChildren<Props>> = (
  props: PropsWithChildren<Props>,
) => {
  const {
    children,
    logger,
    uploadErrorEventCode,
    userId,
    net,
    store,
    baseUrl,
    manager,
  } = props;
  return (
    <YTUploadContext.Provider
      value={{
        logger,
        uploadErrorEventCode,
        userId,
        net,
        store,
        baseUrl,
        manager,
      }}
    >
      {children}
    </YTUploadContext.Provider>
  );
};
