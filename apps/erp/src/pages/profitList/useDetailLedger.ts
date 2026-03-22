import { bigNumberCalc, type CommonRecord } from '@slt/base-utils';
import type { CategoryRecordDetailVO } from '@slt/services';
import {
  DEFAULT_AMOUNT,
  getSumToKeyByArray,
  NO_GLOBAL_COST_AUTH_TEXT,
} from '@slt/utils';
import { useCallback, useState } from 'react';

export const useDetailLedger = () => {
  const [headerData, setHeaderData] = useState<{ beforeAmount: string }>();
  const [summaryData, setSummaryData] = useState<CommonRecord>({});

  const handleBeforeListData = useCallback(
    (
      data: CategoryRecordDetailVO[],
      pageVO: unknown,
      allData: CommonRecord,
    ) => {
      const {
        // 此前余额
        beforeAmount = DEFAULT_AMOUNT,
        // 前一页发生额
        pageBeforeAmount = DEFAULT_AMOUNT,
        // 合计发生额
        totalAmount = DEFAULT_AMOUNT,
      } = allData as {
        beforeAmount: string;
        pageBeforeAmount: string;
        totalAmount: string;
      };
      setHeaderData({
        beforeAmount,
      });
      setSummaryData({
        amount: totalAmount,
      });

      if (data.length < 1) {
        return data;
      }

      // 存在无成本权限数据，则remainingSum字段显示为无权限字符串
      // 区分可以正常显示的情况
      if (
        [beforeAmount, pageBeforeAmount, totalAmount].some(
          (item) => item === NO_GLOBAL_COST_AUTH_TEXT,
        )
      ) {
        return data.map((item) => ({
          ...item,
          remainingSum: NO_GLOBAL_COST_AUTH_TEXT,
        }));
      }

      const initValue = bigNumberCalc(`${beforeAmount} + ${pageBeforeAmount}`);

      const newData = getSumToKeyByArray(initValue, data, 'remainingSum', [
        'amount',
      ]);
      return newData;
    },
    [],
  );

  return { headerData, summaryData, handleBeforeListData };
};
