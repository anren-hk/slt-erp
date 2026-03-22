import { bigNumberCalc } from '@slt/base-utils';
import { EOperation } from './types';
import { ExportBusinessType } from '@slt/biz-ui';
import type {
  ResponseHeaderStatisticsData,
  ResponseReconciliationTotalData,
} from '@slt/services';
import type { StatisticsItemProps } from '@/components/biz/StatisticsItem';

export const detailExportConfigMap = {
  [`${EOperation.应付明细}`]: {
    businessType: ExportBusinessType.应付账款明细导出,
    authId: '2237',
  },
  [`${EOperation.预付明细}`]: {
    businessType: ExportBusinessType.预付账款明细导出,
    authId: '2238',
  },
  [`${EOperation.应收明细}`]: {
    businessType: ExportBusinessType.应收账款明细导出,
    authId: '2235',
  },
  [`${EOperation.预收明细}`]: {
    businessType: ExportBusinessType.预收账款明细导出,
    authId: '2236',
  },
} as const;

export const getStatisticsItemInfo = (
  data: ResponseHeaderStatisticsData | undefined,
  receiveText: string,
) => {
  const {
    billCount,
    receivableAmount,
    receivedAmount,
    arrearsAmount,
    beforeArrearsAmount,
  } = data || {};
  const headerStatistics: StatisticsItemProps[] = [
    {
      // icon: <IconFont type="icon-jiaoyi" className="mr-xxs text-lg" />,
      label: '单据数',
      value: billCount,
      valueClassName: 'text-primary',
    },
    {
      // icon: <IconFont type="icon-yingshou" className="mr-xxs text-lg" />,
      label: `应${receiveText}`,
      value: receivableAmount,
      valueClassName: 'text-primary',
    },
    {
      // icon: <IconFont type="icon-yishou" className="mr-xxs text-lg" />,
      label: `已${receiveText}`,
      value: receivedAmount,
      valueClassName: 'text-primary',
    },
    {
      // icon: <IconFont type="icon-daishou" className="mr-xxs text-lg" />,
      label: `待${receiveText}`,
      value: arrearsAmount,
      valueClassName: 'text-primary',
    },
    {
      // icon: <IconFont type="icon-yingshou2" className="mr-xxs text-lg" />,
      label: '历史欠款',
      value: beforeArrearsAmount,
      valueClassName: 'text-error',
      tooltip:
        receiveText === '收'
          ? '历史欠款指截止到对账开始时间前该客户的欠款金额'
          : '历史欠款指截止到对账开始时间前该供应商的欠款金额',
    },
  ];
  return headerStatistics;
};

/** 获取客户/供应商对账的表尾合计数据 */
export const getReconciliationSummary = (
  allData: ResponseReconciliationTotalData,
) => {
  const {
    totalQuantity,
    goodsTotalAmount,
    totalFreightAmount,
    receivableAmount,
    receivedAmount,
    arrearsAmount,
  } = allData;
  return {
    totalQuantity,
    goodsTotalAmount,
    freightAmount: totalFreightAmount,
    receivableAmount,
    receivedAmount,
    arrearsAmount,
  };
};
