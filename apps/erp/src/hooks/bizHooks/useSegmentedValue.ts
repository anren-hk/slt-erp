import { useUserInfo } from '@/store/system';
import { parseJSON } from '@slt/base-utils';
import { useCallback, useEffect, useMemo, useState } from 'react';

type Props<T> = {
  /** 列表模块(唯一标识) */
  module: string;
  /** 初始默认查看维度值 */
  initValue: T;
  /** 强制使用初始值
   * @default false
   */
  forceUseInitValue?: boolean;
};

type ModuleSegmentedValueDTO<T> = {
  /** module_userId */
  [key: string]: T;
};

const SEGMENTED_VALUES_ITEM = 'segmentedValues';

const getAllSegmentedValues = <T extends string>() => {
  const valueStr = localStorage.getItem(SEGMENTED_VALUES_ITEM);
  return parseJSON<ModuleSegmentedValueDTO<T>>(valueStr) || {};
};

/**
 * 列表[查看维度]筛选项数据, 初始化回显上一次选中的值
 */
export const useSegmentedValue = <T extends string>(props: Props<T>) => {
  const { module, initValue, forceUseInitValue = false } = props;
  const { userId } = useUserInfo() || {};

  /**  */
  const key = useMemo(() => `${module}_${userId}`, [module, userId]);
  /** 上一次选中值 */
  const lastValue = useMemo(() => getAllSegmentedValues<T>()?.[key], [key]);
  /** 使用initValue */
  const useInitValue = useMemo(
    () => forceUseInitValue || !lastValue,
    [forceUseInitValue, lastValue],
  );

  const [initFinished, setInitFinished] = useState(false);
  const [segmentedValue, setSegmentedValue] = useState<T>(
    useInitValue && !initFinished ? initValue : lastValue,
  );

  const onSaveSegmentedValue = useCallback(
    (value: T) => {
      const allValues = getAllSegmentedValues<T>();
      const newValues = { ...allValues, [key]: value };
      localStorage.setItem(SEGMENTED_VALUES_ITEM, JSON.stringify(newValues));
    },
    [key],
  );

  /** 切换当前查看维度 */
  const onSegmentedValueChange = useCallback(
    (value: T) => {
      setSegmentedValue(value);
      onSaveSegmentedValue(value);
    },
    [onSaveSegmentedValue],
  );

  useEffect(() => {
    if (useInitValue && !initFinished) {
      setInitFinished(true);
      onSaveSegmentedValue(initValue);
    }
  }, [initValue, useInitValue, initFinished, onSaveSegmentedValue]);

  return {
    segmentedValue,
    onSegmentedValueChange,
  };
};
