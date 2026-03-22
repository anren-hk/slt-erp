import { Alert, Flex, Image, Progress, Typography } from '@slt/base-ui';
import { inManualRecalculate } from '@slt/utils';
import { useCallback, useEffect } from 'react';
import { CalculationStatus } from '../../ManualRecalculateCost.types';
import { useUserInfo } from '@/store/system';
import { useManualRecalculateCostTask } from '@/hooks/bizHooks/useManualRecalculateCostTask';
import type { RecalculationTaskManualDTO } from '@slt/services';

type Props = {
  newTaskInfo?: RecalculationTaskManualDTO;
  setStatus: (status: CalculationStatus) => void;
};

export const ManualRecalculating = (props: Props) => {
  const { newTaskInfo, setStatus } = props;
  const { tenantId = 0, userId = 0, showName = '' } = useUserInfo() || {};

  const onSuccess = useCallback(() => {
    setStatus(CalculationStatus.Finished);
  }, [setStatus]);

  const { progress, handleInit } = useManualRecalculateCostTask({
    tenantId,
    userId,
    showName,
    isProjectInit: false,
    onSuccess,
  });

  useEffect(() => {
    handleInit(newTaskInfo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Alert
        showIcon
        type="info"
        className="m-sm"
        message="成本一旦开始核算则不支持中断，【关闭】页面后，后台也会继续执行该成本核算任务，执行完成后会在当前系统右下角给予弹窗提示"
      />
      <Flex
        gap={24}
        vertical
        justify="center"
        align="center"
        className="h-full"
      >
        <Image preview={false} src={inManualRecalculate} height={185} />
        <div className="w-[800px]">
          <Progress percent={progress} type="line" />
          <Typography.Text type="secondary" className="mt-xs">
            正在进行成本核算
          </Typography.Text>
        </div>
      </Flex>
    </>
  );
};
