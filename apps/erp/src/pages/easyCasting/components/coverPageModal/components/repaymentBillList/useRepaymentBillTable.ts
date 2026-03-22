import { useOpenTab } from '@/hooks/useOpenTab';
import {
  allBillStatus,
  RepaymentBillTabsType,
  RepayStatus,
  waitRepaymentBillStatus,
} from './data';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { PaymentConfirmTipsModalRef } from '../paymentConfirmTipsModal/PaymentConfirmTipsModal.types';
import type { BizTableRef } from '@slt/biz-ui';
import {
  fundFinanceEasyInvestAssignPlanRepay,
  fundFinanceEasyInvestPageRepayPlanStatistical,
  type FinanceEasyInvestPageRepayPlanDTO,
  type FinanceEasyInvestPageRepayPlanParams,
  type FinanceEasyInvestPageRepayPlanStatisticalDTO,
} from '@slt/services';
import { getDateTimeRangesMap } from '@slt/utils';
import { formatDateAndTime, retainNumberTwoDecimalV2 } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { msgInfo, msgWarn } from '@slt/base-ui';
import { routerMap } from '@/router/routerMap';
import dayjs from 'dayjs';

export type RepaymentBillTableProps = {
  tableId: string;
  type: RepaymentBillTabsType;
};

export const useRepaymentBillTable = (props: RepaymentBillTableProps) => {
  const { tableId, type } = props;
  const { openTab } = useOpenTab();

  const [statisticInfo, setStatisticInfo] =
    useState<FinanceEasyInvestPageRepayPlanStatisticalDTO>();
  const [selectedRows, setSelectedRows] = useState<
    FinanceEasyInvestPageRepayPlanDTO[]
  >([]);

  const tipsModalRef = useRef<PaymentConfirmTipsModalRef>(null);
  const tableRef = useRef<BizTableRef<FinanceEasyInvestPageRepayPlanDTO>>(null);

  const { mutate: queryStatisticsAsync } = useMutation(
    fundFinanceEasyInvestPageRepayPlanStatistical,
  );
  const { mutate: checkBillsAsync } = useMutation(
    fundFinanceEasyInvestAssignPlanRepay,
  );

  const extraParams = useMemo(() => {
    switch (type) {
      case RepaymentBillTabsType['全部待还']: {
        return {
          repayStatuses: waitRepaymentBillStatus,
        };
      }
      case RepaymentBillTabsType['近7日待还']: {
        // 易投流近7日待还=今天开始后的7天
        const today = dayjs().startOf('day');
        const later7Days = dayjs().add(6, 'days').endOf('day');
        return {
          repayStatuses: waitRepaymentBillStatus,
          billingDateStart: formatDateAndTime(today),
          billingDateEnd: formatDateAndTime(later7Days),
        };
      }
      case RepaymentBillTabsType['逾期']: {
        return {
          repayStatuses: [RepayStatus['已逾期']],
        };
      }
      case RepaymentBillTabsType['全部']: {
        return {
          repayStatuses: allBillStatus,
        };
      }
    }
  }, [type]);

  /** 勾选账单总待还金额 */
  const totalRemainAmount = useMemo(() => {
    if (!selectedRows.length) {
      return 0;
    }

    const price = selectedRows.reduce((total, item) => {
      const amount = Number(item.remainderRepayAmount) || 0;
      return total + amount;
    }, 0);

    return retainNumberTwoDecimalV2(price);
  }, [selectedRows]);

  const handleReload = useCallback(() => {
    tableRef.current?.reload();
  }, []);

  /** 统计数据 */
  const handleQueryStatistics = useCallback(
    async (params: FinanceEasyInvestPageRepayPlanParams) => {
      const res = await queryStatisticsAsync({ ...params, ...extraParams });
      if (res.success && res.data) {
        setStatisticInfo(res.data);
      }
    },
    [extraParams, queryStatisticsAsync],
  );

  /** 点击立即还款 */
  const handleClickRepayment = useCallback(async () => {
    const selectedKeys =
      tableRef.current?.getSelectedRows().selectedRowKeys || [];
    if (!selectedKeys.length) {
      msgInfo('请先勾选数据');
      return;
    }

    const params = {
      ids: selectedKeys,
      totalRemainAmount,
    };
    const res = await checkBillsAsync(params);
    const { success, data } = res;
    if (success && data) {
      const { ids = [] } = data;
      if (!ids.length) {
        msgWarn('暂无交易id，请稍后重试');
        return;
      }

      tipsModalRef.current?.showModal();
      openTab?.(routerMap.easyCastingCheckStand.route, {
        tabSearch: { tradeOrderIds: ids },
      });
    }
  }, [checkBillsAsync, openTab, totalRemainAmount]);

  return {
    tableId,
    tipsModalRef,
    tableRef,
    extraParams,
    statisticInfo,
    totalRemainAmount,
    setSelectedRows,
    handleReload,
    handleQueryStatistics,
    handleClickRepayment,
  };
};
