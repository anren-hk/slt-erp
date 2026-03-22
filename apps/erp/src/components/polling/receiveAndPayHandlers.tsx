import { Button, Flex, Typography } from '@slt/base-ui';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';

import { GlobalPollingTaskEnum, type PollingMsgConfig } from '@/store/type';
import { PollingTaskStatusEnum, type AsyncTaskProgressVO } from '@slt/services';
import { OperationStatusNotification } from '@/components/biz';
import { routerMap } from '@/router/routerMap';
import loadingLottie from '@/assets/animation/loading-green.json';
import Lottie from 'lottie-react';

export const receiveAndPaKey = 'receiveAndPaKey';

class ReceiveAndPayHandlers {
  taskType = GlobalPollingTaskEnum.RECEIVEANDPAY;

  onSuccess = (
    data: AsyncTaskProgressVO,
    taskId: string,
    msgConfig?: PollingMsgConfig,
  ) => {
    // 获取全局contextHolder
    const api = globalResultHandlerRegistry.notificationInstance;

    const { taskStatus, customerName, failReason, billNoList } = data;
    const { operateType } = msgConfig || {};
    const typeText =
      msgConfig?.openDetailTabs?.to === routerMap.receivedBill.route
        ? '收'
        : '付';

    const handleToTransaction = () => {
      if (msgConfig?.openDetailTabs?.to) {
        globalResultHandlerRegistry.openTabInstance?.(
          msgConfig?.openDetailTabs?.to,
          {
            tabSearch: {
              billNoList: billNoList,
            },
          },
        );
      }
    };

    const showErrorMessage = () => {
      const { limitedResultList = [] } = failReason || {};

      if (limitedResultList.length) {
        return limitedResultList.map((v, index) => (
          <div key={index} className="w-full">
            {index + 1}、{v.errorData.errorMsg}
          </div>
        ));
      }
    };

    // 提取公共配置
    const baseConfig = {
      key: receiveAndPaKey,
      className: '!pb-base',
      message: (
        <Typography.Text className="text-lg font-strong">提示</Typography.Text>
      ),
      duration: 0,
    };

    const inProgressMsg =
      (msgConfig?.extraConfig?.inProgressMsg as string) ||
      '正在创建对账单，请稍后';

    switch (true) {
      case taskStatus === PollingTaskStatusEnum.执行中:
        api?.open({
          ...baseConfig,
          description: (
            <OperationStatusNotification
              statusText={inProgressMsg}
              customContent={
                <Flex vertical className="w-full">
                  <Typography.Text>{inProgressMsg}</Typography.Text>
                  <Flex align="center" justify="center">
                    <Lottie
                      animationData={loadingLottie}
                      style={{ width: 56, height: 56 }}
                    />
                  </Flex>
                  <Flex justify="flex-end" align="center" className="w-full">
                    <Button className="ml-base" onClick={() => api?.destroy()}>
                      关闭
                    </Button>
                  </Flex>
                </Flex>
              }
            />
          ),
          placement:
            (msgConfig?.extraConfig?.notificationPlacement as string) ||
            'topRight',
        });

        break;
      case taskStatus === PollingTaskStatusEnum['完成'] &&
        operateType === 'save':
        api?.open({
          ...baseConfig,
          description: (
            <OperationStatusNotification
              statusText={`${customerName}的${typeText}款单生成成功`}
              primaryBtnText="查看单据"
              handlePrimary={handleToTransaction}
            />
          ),
          placement: 'bottomRight',
        });
        break;
      /**
       * 1、目前异步任务生成收付单据的情况
       * 2、成功下有异常，异常直接展示成功图标、右下角直接展示异常文案
       * 3、直接生成失败
       */
      case taskStatus === PollingTaskStatusEnum['失败'] &&
        operateType === 'save' &&
        billNoList &&
        billNoList?.length !== 0:
        api?.open({
          ...baseConfig,
          description: (
            <OperationStatusNotification
              status="success"
              statusText={`${customerName}的${typeText}款单生成成功，但存在以下异常,会造成财务及对账问题,请删除该单重新生成`}
              primaryBtnText="查看单据"
              errorMessage={showErrorMessage()}
              handlePrimary={handleToTransaction}
            />
          ),
          placement: 'bottomRight',
        });
        break;

      case taskStatus === PollingTaskStatusEnum['失败'] &&
        operateType === 'save' &&
        (!billNoList || billNoList.length === 0):
        api?.open({
          className: '!pb-base',
          message: (
            <Typography.Text className="text-lg font-strong">
              提示
            </Typography.Text>
          ),
          duration: 0,
          description: (
            <OperationStatusNotification
              status="error"
              statusText={`${customerName}的${typeText}款单生成失败，请重新做单`}
              primaryBtnText="查看失败原因"
              failedReasonData={failReason}
            />
          ),
          placement: 'bottomRight',
        });
        break;

      case taskStatus === PollingTaskStatusEnum['完成'] &&
        operateType === 'delete':
        api?.open({
          ...baseConfig,
          description: (
            <OperationStatusNotification
              statusText={`${customerName}的${typeText}款单删除成功`}
            />
          ),
          placement: 'bottomRight',
        });
        break;

      case taskStatus === PollingTaskStatusEnum['失败'] &&
        operateType === 'delete':
        api?.open({
          ...baseConfig,
          description: (
            <OperationStatusNotification
              status="error"
              statusText={`${customerName}的${typeText}款单删除失败`}
              defaultBtnText="查看失败原因"
              primaryBtnText="查看单据"
              handlePrimary={handleToTransaction}
              failedReasonData={failReason}
            />
          ),
          placement: 'bottomRight',
        });
        break;

      case taskStatus === PollingTaskStatusEnum['完成'] &&
        operateType === 'examine':
        api?.open({
          ...baseConfig,
          description: (
            <OperationStatusNotification
              status="success"
              statusText={`${customerName}的${typeText}款单审核成功`}
              primaryBtnText="查看单据"
              handlePrimary={handleToTransaction}
            />
          ),
          placement: 'bottomRight',
        });
        break;

      case taskStatus === PollingTaskStatusEnum['失败'] &&
        operateType === 'examine' &&
        billNoList &&
        billNoList?.length !== 0:
        api?.open({
          ...baseConfig,
          description: (
            <OperationStatusNotification
              status="success"
              statusText={`${customerName}的${typeText}款单审核失败，但存在以下异常,会造成财务及对账问题,请删除该单重新生成`}
              errorMessage={showErrorMessage()}
              primaryBtnText="查看单据"
              handlePrimary={handleToTransaction}
            />
          ),
          placement: 'bottomRight',
        });
        break;

      case taskStatus === PollingTaskStatusEnum['失败'] &&
        operateType === 'examine' &&
        (!billNoList || billNoList.length === 0):
        api?.open({
          className: '!pb-base',
          message: (
            <Typography.Text className="text-lg font-strong">
              提示
            </Typography.Text>
          ),
          duration: 0,
          description: (
            <OperationStatusNotification
              status="error"
              statusText={`${customerName}的${typeText}款审核失败，请重新审核`}
              primaryBtnText="查看失败原因"
              failedReasonData={failReason}
            />
          ),
          placement: 'bottomRight',
        });
        break;

      default:
        break;
    }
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
export const receiveAndPayHandlers = new ReceiveAndPayHandlers();

globalResultHandlerRegistry.register(receiveAndPayHandlers);
