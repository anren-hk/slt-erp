import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';

import { Typography, Flex, Progress } from '@slt/base-ui';
import { GlobalPollingTaskEnum, type PollingMsgConfig } from '@/store/type';
import { OperationStatusNotification } from '@/components/biz';

/**
 * 订单详情轮询结果处理器
 * 当订单详情轮询成功时，自动打开订单详情弹窗
 */
class DefaultPollingHandler {
  taskType = GlobalPollingTaskEnum.DATAMOVE;

  onSuccess = (data: any, taskId: string, msgConfig?: PollingMsgConfig) => {
    // 获取全局contextHolder
    const api = globalResultHandlerRegistry.notificationInstance;

    const handleDetail = () => {
      if (msgConfig?.openDetailTabs?.to) {
        globalResultHandlerRegistry.openTabInstance?.(
          msgConfig?.openDetailTabs?.to,
        );
      }

      api?.destroy();
    };

    // 轮询成功后，显示通知
    api?.open({
      className: '!pb-base',
      message: (
        <Typography.Text className="text-lg font-strong">提示</Typography.Text>
      ),
      duration: 0,
      description: (
        <OperationStatusNotification
          statusText="一键搬移完成"
          primaryBtnText="查看详情"
          handlePrimary={handleDetail}
        />
      ),
      placement: 'bottomRight',
    });
  };

  onError = (error: any, taskId: string, msgConfig?: PollingMsgConfig) => {
    const api = globalResultHandlerRegistry.notificationInstance; // 获取api

    // 轮询失败时的处理
    api?.error({
      message: msgConfig ? `${msgConfig?.title}任务失败` : '任务失败',
      description: (
        <Flex vertical gap={8}>
          <Flex>{msgConfig?.description || '任务执行过程中发生错误'}</Flex>
        </Flex>
      ),
      placement: 'bottomRight',
    });
  };
}

// 注册处理器
export const defaultPollingHandler = new DefaultPollingHandler();

globalResultHandlerRegistry.register(defaultPollingHandler);
