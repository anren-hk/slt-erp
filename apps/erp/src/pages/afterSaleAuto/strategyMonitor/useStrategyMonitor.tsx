import { Form } from '@slt/base-ui';
import { useState, useEffect, useCallback } from 'react';
import { defaultDateFormat } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import {
  omsAfterSaleStrategyMonitor,
  type AfterSaleStrategyExecuteRecordStatisticsVO,
} from '@slt/services';
import type { StrategyMonitorFormType } from './type';
export const useStrategyMonitor = () => {
  const [form] = Form.useForm<StrategyMonitorFormType>();
  const { mutate: omsAfterSaleStrategyMonitorMutate } = useMutation(
    omsAfterSaleStrategyMonitor,
  );
  const [statisticsData, setStatisticsData] =
    useState<AfterSaleStrategyExecuteRecordStatisticsVO>({});
  /***数据概览查询 */
  const onFieldsChange = useCallback(async () => {
    const values = form?.getFieldsValue();
    let postData = { ...values };
    if (values?.strategyRangeDate) {
      const [startTime, endTime] =
        values?.strategyRangeDate?.map((item) =>
          item.format(defaultDateFormat.time),
        ) ?? [];
      postData = {
        ...values,
        statisticsTimeStart: startTime,
        statisticsTimeEnd: endTime,
      };
    }

    const res = await omsAfterSaleStrategyMonitorMutate(postData);
    if (res.success) {
      setStatisticsData(res?.data ?? {});
    }
  }, [form, omsAfterSaleStrategyMonitorMutate]);

  useEffect(() => {
    onFieldsChange();
  }, []);
  return {
    form,
    onFieldsChange,
    statisticsData,
  };
};
