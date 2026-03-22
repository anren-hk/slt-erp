import { useActions, useTabSearchParams, useUserInfo } from '@/store/system';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalculationStatus,
  CheckLimitedResultType,
} from './ManualRecalculateCost.types';
import { useMutation } from '@slt/net-query';
import {
  stockInventoryRecalculationTaskCheckManualRecalculation,
  stockInventoryRecalculationTaskManualRecalculation,
  type CheckResultDTO,
  type RecalculationTaskManualDTO,
} from '@slt/services';
import { parseJSON } from '@slt/base-utils';
import {
  BASIC_MANUAL_CALC_TASK_KEY,
  type ManualCalcCostTaskInfoDTO,
} from '@/store/useManualCalculateCostTaskStore';
import { Flex, Modal, Typography, msgError } from '@slt/base-ui';

type LocalStorageTaskDTO = {
  state: {
    taskInfo: ManualCalcCostTaskInfoDTO[];
  };
};

const compareLoginAccountWithTaskAccount = ({
  currentTenantId,
  currentUserId,
}: {
  currentTenantId?: number;
  currentUserId?: number;
}) => {
  const taskStr = localStorage.getItem(BASIC_MANUAL_CALC_TASK_KEY);
  const { state } = parseJSON<LocalStorageTaskDTO>(taskStr) || {};
  const currentTenantTask = state?.taskInfo?.find(
    (r) => r.tenantId === currentTenantId,
  );
  const {
    seq,
    progress = 0,
    userId,
    showName = '',
  } = currentTenantTask?.info || {};
  const existUnfinishedTask = seq && progress < 100;

  if (existUnfinishedTask) {
    if (currentUserId === userId) {
      // 存在当前账号创建的未核算完的任务，则直接进入核算状态
      return {
        status: CalculationStatus.Calculating,
        continues: true,
      };
    } else {
      // 存在同租户不同账号创建的未核算完的任务，点击开始核算时需弹窗阻止
      return {
        status: CalculationStatus.Init,
        continues: false,
        showName,
      };
    }
  }

  return {
    status: CalculationStatus.Init,
    continues: true,
  };
};

export const useManualRecalculateCost = () => {
  const { closeActiveTab, updateGlobalTabAttrById } = useActions();
  const { tenantId, userId } = useUserInfo() || {};
  const searchParams = useTabSearchParams();
  const searchStatus = searchParams.get('status') || '';

  const { mutate: checkBeforeCreate, isMutating: checkLoading } = useMutation(
    stockInventoryRecalculationTaskCheckManualRecalculation,
  );
  const { mutate: createTask, isMutating: createLoading } = useMutation(
    stockInventoryRecalculationTaskManualRecalculation,
  );

  const initStatus = useMemo(() => {
    if (searchStatus === CalculationStatus.Finished) {
      return CalculationStatus.Finished;
    }

    const { status } = compareLoginAccountWithTaskAccount({
      currentTenantId: tenantId,
      currentUserId: userId,
    });

    return status;
  }, [tenantId, userId, searchStatus]);

  const [status, setStatus] = useState<CalculationStatus>(initStatus);
  const [checkResult, setCheckResult] = useState<CheckResultDTO[]>([]);
  const [newTaskInfo, setNewTaskInfo] = useState<RecalculationTaskManualDTO>();

  const handleBackToLastStep = useCallback(() => {
    setCheckResult([]);
    setStatus(CalculationStatus.Init);
  }, [setStatus]);

  const handleExistTaskTips = useCallback((tips: string) => {
    Modal.info({
      title: '提示',
      content: tips,
      okText: '确定',
    });
  }, []);

  /** 创建核算任务 */
  const handleCreateNewTask = useCallback(async () => {
    const res = await createTask();
    if (res.success && res.data) {
      const { seq, totalTaskNum, failReason, success } = res.data;
      if (!success && failReason) {
        handleExistTaskTips(failReason);
        return;
      }

      if (seq && totalTaskNum) {
        setNewTaskInfo(res.data);
        setStatus(CalculationStatus.Calculating);
      }
    }
  }, [createTask, handleExistTaskTips]);

  /** 核算前检查 */
  const handleCheckBeforeRecalculate = useCallback(async () => {
    const res = await checkBeforeCreate();
    const { success, data } = res;
    if (success && data) {
      const {
        continues,
        limitedResultList = [],
        continuesResultList = [],
      } = data;

      if (limitedResultList.length) {
        const { errorData, type } = limitedResultList[0] || {};
        const errorMsg = errorData?.errorMsg || '核算检查失败';
        if (type === CheckLimitedResultType['存在重算任务']) {
          // 存在正在执行的手工核算任务时，需要弹窗提示
          handleExistTaskTips(errorMsg);
        } else {
          msgError(errorMsg);
        }
        return;
      }

      const needErrorTips = continuesResultList.some(
        (r) => !!r.errorData.failCount,
      );
      if (continues) {
        if (needErrorTips) {
          // 检查提示错误
          setCheckResult(continuesResultList);
          setStatus(CalculationStatus.CheckError);
        } else {
          // 检查后无错误，直接创建任务
          handleCreateNewTask();
        }
      }
    }
  }, [checkBeforeCreate, handleCreateNewTask, handleExistTaskTips]);

  /** 点击开始核算成本 */
  const handleStartCheck = useCallback(() => {
    const { continues, showName = '' } = compareLoginAccountWithTaskAccount({
      currentTenantId: tenantId,
      currentUserId: userId,
    });
    if (!continues) {
      handleExistTaskTips(
        `当前租户有正在执行的成本核算任务(该任务由${showName}创建)，不支持同时创建多个成本核算任务。等该任务执行完后请再创建`,
      );
      return;
    }

    handleCheckBeforeRecalculate();
  }, [tenantId, userId, handleCheckBeforeRecalculate, handleExistTaskTips]);

  const handleCloseTab = useCallback(() => {
    return new Promise((resolve) => {
      if (status === CalculationStatus.Calculating) {
        // 核算中点击关闭需要提示
        Modal.confirm({
          title: '提示',
          content: (
            <Flex vertical>
              <Typography.Text>确定要关闭当前核算页面吗？</Typography.Text>
              <Typography.Text type="warning">
                注：关闭后，后台会继续执行该成本核算任务，核算完成后会在系统右下角给予提示
              </Typography.Text>
            </Flex>
          ),
          onOk: () => {
            resolve(true);
          },
          onCancel: () => {
            resolve(false);
          },
        });
      } else {
        resolve(true);
      }
    });
  }, [status]);

  useEffect(() => {
    // 给tab注入自定义的关闭tab判断逻辑
    updateGlobalTabAttrById('b8b3e0d090a47acf', {
      beforeClose: handleCloseTab,
    });
  }, [handleCloseTab, updateGlobalTabAttrById]);

  return {
    checkResult,
    newTaskInfo,
    createLoading,
    checkLoading,
    status,
    setStatus,
    closeActiveTab,
    handleStartCheck,
    handleCreateNewTask,
    handleBackToLastStep,
  };
};
