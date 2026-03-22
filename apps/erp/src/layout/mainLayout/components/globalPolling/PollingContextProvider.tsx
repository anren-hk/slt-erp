import React, { useEffect } from 'react';
import {
  globalResultHandlerRegistry,
  type ModalStaticFunctions,
} from './registry';
import { notification, Modal } from '@slt/base-ui';
import { useOpenTab } from '@/hooks/useOpenTab';

// 创建上下文持有者组件，用于在通知、modal等静态方法中支持React Query等上下文
export const PollingContextProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [notificationApi, contextHolder] = notification.useNotification();
  const [modal, modalContextHolder] = Modal.useModal() as [
    ModalStaticFunctions,
    React.ReactNode,
  ];
  const { openTab } = useOpenTab();
  // 将contextHolder和notificationApi添加到全局注册表中，供处理器或外部使用
  useEffect(() => {
    // 提供上下文持有者和api给所有处理器使用
    globalResultHandlerRegistry.setContextHolder(
      contextHolder,
      modalContextHolder,
      modal,
      notificationApi,
      openTab,
    );
    // 清理函数
    return () => {
      globalResultHandlerRegistry.setContextHolder(
        null,
        null,
        null,
        null,
        openTab,
      );
    };
  }, [contextHolder, modalContextHolder, modal, notificationApi, openTab]);

  return (
    <>
      {children}
      {contextHolder}
      {modalContextHolder}
    </>
  );
};
