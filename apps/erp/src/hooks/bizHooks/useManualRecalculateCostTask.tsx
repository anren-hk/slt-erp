import { routerMap } from '@/router/routerMap';
import { useManualCalculateCostTaskStore } from '@/store/useManualCalculateCostTaskStore';
import { Flex, Progress, Typography, notification } from '@slt/base-ui';
import { useMutation } from '@slt/net-query';
import {
  stockInventoryRecalculationTaskQueryRecalculationProgress,
  type RecalculationTaskManualDTO,
} from '@slt/services';
import { useCallback, useMemo } from 'react';
import { useOpenTab } from '../useOpenTab';

type Props = {
  tenantId: number;
  userId: number;
  showName: string;
  isProjectInit: boolean;
  onSuccess?: () => void;
};

/** 手工核算成本任务 */
export const useManualRecalculateCostTask = (props: Props) => {
  const {
    isProjectInit,
    tenantId: propsTenantId,
    userId,
    showName,
    onSuccess,
  } = props;
  const { openTab } = useOpenTab();

  const {
    taskInfo = [],
    setTaskInfo,
    startManualCalcTaskPolling,
    stopManualCalcTaskPolling,
  } = useManualCalculateCostTaskStore();

  const currentTenantTaskInfo = useMemo(
    () => taskInfo.find((item) => item.tenantId === propsTenantId),
    [taskInfo, propsTenantId],
  );

  const {
    seq: currentTenantTaskSeq,
    progress = 0,
    totalTaskNum = 0,
  } = currentTenantTaskInfo?.info || {};

  const { mutate: queryTaskProgress } = useMutation(
    stockInventoryRecalculationTaskQueryRecalculationProgress,
  );

  const handleStartPolling = useCallback(
    async (seq: string) => {
      const res = await queryTaskProgress({ seq, tenantId: propsTenantId });
      if (res.success && res.data) {
        const { completeTaskNum = 0 } = res.data;
        return completeTaskNum;
      } else {
        return undefined;
      }
    },
    [queryTaskProgress, propsTenantId],
  );

  const toManualRecalculateCostPage = useCallback(() => {
    notification.destroy();
    openTab(routerMap.manualRecalculateCost.route, {
      search: { status: 'finished' },
    });
  }, [openTab]);

  const handleNotification = useCallback(() => {
    if (location.pathname === routerMap.manualRecalculateCost.route) {
      return;
    }

    notification.destroy();
    notification.open({
      duration: null,
      style: { width: 240, paddingBottom: 12 },
      message: (
        <Typography.Text className="text-sm font-strong">
          手工核算成本
        </Typography.Text>
      ),
      placement: 'bottomRight',
      description: (
        <Flex vertical gap={8}>
          <Typography.Text className="text-sm">
            手工核算成本已完成
          </Typography.Text>
          <Progress percent={100} />
          <Typography.Text className="text-center">
            <Typography.Link
              className="text-sm"
              onClick={toManualRecalculateCostPage}
            >
              查看详情
            </Typography.Link>
          </Typography.Text>
        </Flex>
      ),
    });
  }, [toManualRecalculateCostPage]);

  const handleSuccess = useCallback(() => {
    // 核算任务完成，清除本地保存的任务信息
    handleNotification();
    onSuccess?.();
  }, [handleNotification, onSuccess]);

  const handleStartTask = useCallback(
    async (params: RecalculationTaskManualDTO) => {
      const { seq: currentSeq, totalTaskNum: currentTotalNum = 0 } = params;
      if (currentSeq && currentTotalNum) {
        const newItem = {
          tenantId: propsTenantId,
          info: {
            seq: currentSeq,
            totalTaskNum: currentTotalNum,
            completeTaskNum: 0,
            progress: 0,
            userId,
            showName,
          },
        };
        const newTaskInfo = [...taskInfo];
        const taskIdx = taskInfo.findIndex((r) => r.tenantId === propsTenantId);
        if (taskIdx > -1) {
          newTaskInfo[taskIdx] = newItem;
        } else {
          newTaskInfo.push(newItem);
        }

        setTaskInfo(newTaskInfo);
        setTimeout(() => {
          startManualCalcTaskPolling(
            propsTenantId,
            () => handleStartPolling(currentSeq),
            handleSuccess,
          );
        }, 300);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [taskInfo, propsTenantId, handleSuccess, handleStartPolling],
  );

  const handleInit = useCallback(
    (params?: RecalculationTaskManualDTO) => {
      const existTask = !!(currentTenantTaskSeq && totalTaskNum);
      if (existTask && progress < 100) {
        // 已存在核算成本任务，继续轮询获取任务进度
        startManualCalcTaskPolling(
          propsTenantId,
          () => handleStartPolling(currentTenantTaskSeq),
          handleSuccess,
        );
      } else {
        if (!isProjectInit && params?.seq) {
          // 开始新核算任务
          handleStartTask(params);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      currentTenantTaskSeq,
      isProjectInit,
      propsTenantId,
      handleSuccess,
      handleStartPolling,
      handleStartTask,
    ],
  );

  return {
    progress,
    handleInit,
  };
};
