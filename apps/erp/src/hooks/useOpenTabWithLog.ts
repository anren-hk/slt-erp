import { useCallback } from 'react';
import { logRecordMenuClick } from '@slt/services';
import { net } from '@slt/net';
import { OperateTerminalType, SystemLogType } from '@slt/utils';
import { useOpenTab } from './useOpenTab';

/**
 * 带日志记录的 tab 打开 hook
 * 用于操作指南等页面，在打开 tab 时记录菜单点击日志
 */
export const useOpenTabWithLog = () => {
  const { openTab } = useOpenTab();

  /**
   * 打开 tab 并记录日志
   * @param route 路由地址
   * @param menuName 菜单名称（用于日志记录，可选）
   * @param options tab 打开选项
   */
  const handleOpenTab = useCallback(
    (
      route: string,
      menuName?: string,
      options?: Parameters<typeof openTab>[1],
    ) => {
      // 记录菜单点击日志
      if (menuName) {
        const params = {
          menuName,
          logType: SystemLogType.ERP,
          operateTerminal: OperateTerminalType.PC,
        };
        void net.fetch(logRecordMenuClick(params));
      }

      openTab(route, options);
    },
    [openTab],
  );

  /**
   * 创建带日志记录的跳转函数（用于 Flowchart 组件的 customNavigate）
   * @param route 路由地址
   * @param menuName 菜单名称（用于日志记录）
   * @returns 返回一个函数，可用于 FlowchartNodeProps 的 customNavigate
   */
  const createNavigateWithLog = useCallback(
    (
      route: string,
      menuName: string,
      options?: Parameters<typeof openTab>[1],
    ) => {
      return () => {
        handleOpenTab(route, menuName, options);
      };
    },
    [handleOpenTab],
  );

  return {
    createNavigateWithLog,
  };
};
