import { Button, Condition, Flex } from '@slt/base-ui';
import { RecalculateInitStatus } from './components/recalculateInitStatus/RecalculateInitStatus';
import { useMemo } from 'react';
import { CalculationStatus } from './ManualRecalculateCost.types';
import { CheckErrorTips } from './components/checkErrorTips/CheckErrorTips';
import { ManualRecalculating } from './components/manualRecalculating/ManualRecalculating';
import { RecalculateFinish } from './components/RecalculateFinish/RecalculateFinish';
import { useManualRecalculateCost } from './useManualRecalculateCost';

/** 手工核算成本 */
const ManualRecalculateCost = () => {
  const {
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
  } = useManualRecalculateCost();

  const isCheckError = useMemo(
    () => status === CalculationStatus.CheckError,
    [status],
  );

  return (
    <Flex vertical className="h-full w-full">
      <div className="h-full flex-1 bg-white">
        <Condition visible={status === CalculationStatus.Init}>
          <RecalculateInitStatus />
        </Condition>
        <Condition visible={isCheckError}>
          <CheckErrorTips checkResult={checkResult} />
        </Condition>
        <Condition visible={status === CalculationStatus.Calculating}>
          <ManualRecalculating
            newTaskInfo={newTaskInfo}
            setStatus={setStatus}
          />
        </Condition>
        <Condition visible={status === CalculationStatus.Finished}>
          <RecalculateFinish />
        </Condition>
      </div>
      <Flex
        gap={8}
        justify="flex-end"
        className="border-t border-solid border-split bg-white p-sm"
      >
        <Button size="large" onClick={() => closeActiveTab()}>
          关闭
        </Button>
        <Condition visible={status === CalculationStatus.Init}>
          <Button
            type="primary"
            size="large"
            authId="2262"
            loading={checkLoading || createLoading}
            onClick={handleStartCheck}
          >
            开始核算成本
          </Button>
        </Condition>
        <Condition visible={isCheckError}>
          <Button type="default" size="large" onClick={handleBackToLastStep}>
            上一步
          </Button>
        </Condition>
        <Condition visible={isCheckError}>
          <Button
            type="primary"
            size="large"
            authId="2262"
            loading={createLoading}
            onClick={handleCreateNewTask}
          >
            继续核算
          </Button>
        </Condition>
      </Flex>
    </Flex>
  );
};

export default ManualRecalculateCost;
