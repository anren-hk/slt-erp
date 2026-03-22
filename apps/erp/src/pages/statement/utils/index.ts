import type {
  GoodsReceivableCollectVOSummary,
  GoodsReceivableStatisticsVO,
  GoodsReceivableVOSummary,
  GoodsReceivableWithDetailVOSummary,
  OtherReceivableStatisticsVO,
  OtherReceivableVOSummary,
  StatementQueryPageParams,
} from '@slt/services';
import {
  StatementCollectionStatusType,
  StatementPaymentStatusType,
  StatementTypeEnum,
  type StatementType,
} from '../types';
import {
  DEFAULT_AMOUNT,
  DEFAULT_COUNT,
  FILE_SUFFIX_TYPE_MAP,
} from '@slt/utils';
import type { UploadFile } from '@slt/base-ui';
import type { StatisticsItemProps } from '@/components/biz/StatisticsItem';
import { UploadStatus } from '@slt/upload-core';

/** 将年月日附加上时分秒 */
export const transformTime = (params: StatementQueryPageParams) => {
  const {
    statementStartTime,
    statementEndTime,
    repayStartTime,
    repayEndTime,
    finishStartTime,
    finishEndTime,
  } = params;
  if (statementStartTime) {
    params.statementStartTime = `${statementStartTime} 00:00:00`;
  }
  if (statementEndTime) {
    params.statementEndTime = `${statementEndTime} 23:59:59`;
  }
  if (repayStartTime) {
    params.repayStartTime = `${repayStartTime} 00:00:00`;
  }
  if (repayEndTime) {
    params.repayEndTime = `${repayEndTime} 23:59:59`;
  }
  if (finishStartTime) {
    params.finishStartTime = `${finishStartTime} 00:00:00`;
  }
  if (finishEndTime) {
    params.finishEndTime = `${finishEndTime} 23:59:59`;
  }
};

/**
 * @Desc: 根据值获取tag信息
 * @return {*}
 * @param {number} amount 合计付/收款金额
 * @param {number} totalAmount 合计应付/收
 */
export const getTagInfo = (
  type: StatementType,
  receiveStatus?: StatementCollectionStatusType | StatementPaymentStatusType,
) => {
  if (receiveStatus === undefined) {
    return;
  }
  if (type === StatementTypeEnum.客户) {
    switch (receiveStatus) {
      case StatementCollectionStatusType.未收款: {
        return {
          text: StatementCollectionStatusType[1],
          color: 'warning',
        };
      }
      case StatementCollectionStatusType.部分收款: {
        return {
          text: StatementCollectionStatusType[2],
          color: 'processing',
        };
      }
      case StatementCollectionStatusType.已收款: {
        return {
          text: StatementCollectionStatusType[3],
          color: 'success',
        };
      }
    }
  }

  switch (receiveStatus) {
    case StatementPaymentStatusType.未付款: {
      return {
        text: StatementPaymentStatusType[1],
        color: 'warning',
      };
    }
    case StatementPaymentStatusType.部分付款: {
      return {
        text: StatementPaymentStatusType[2],
        color: 'processing',
      };
    }
    case StatementPaymentStatusType.已付款: {
      return {
        text: StatementPaymentStatusType[3],
        color: 'success',
      };
    }
  }
};

/** 将responseAllData的值转为StatisticsItem需要的格式，主要用于对账单详情中商品应收的表头统计 */
export const transformResponseData = (
  data: GoodsReceivableStatisticsVO | undefined,
  type: StatementType,
) => {
  const {
    // 单据数
    billCount = DEFAULT_COUNT,
    // 商品种类数
    goodsSpuKindCount = DEFAULT_COUNT,
    // 销售出库数量
    saleBillCount = DEFAULT_COUNT,
    // 销售退货数量
    saleReturnBillCount = DEFAULT_COUNT,
    // 合计销售数量
    saleQuality = DEFAULT_COUNT,
    // 销售出库金额
    saleAmount = DEFAULT_AMOUNT,
    // 销售退货金额
    saleReturnAmount = DEFAULT_AMOUNT,
    // 合计销售金额
    totalSaleAmount = DEFAULT_AMOUNT,
    // 商品运费收入
    freightAmount = DEFAULT_AMOUNT,
    // 商品合计应收
    totalReceivableAmount = DEFAULT_AMOUNT,
    // 已收金额
    receivedAmount = DEFAULT_AMOUNT,
    // 待收金额
    arrearsAmount = DEFAULT_AMOUNT,
  } = data || {};
  const headerStatistics: StatisticsItemProps[] = [
    {
      label: '单据数',
      value: billCount,
      valueClassName: 'text-primary',
    },
    {
      label: '商品种类数',
      value: goodsSpuKindCount,
      valueClassName: 'text-primary',
    },
    {
      label: type === StatementTypeEnum.客户 ? '销售出库数量' : '采购入库数量',
      value: saleBillCount,
      valueClassName: 'text-primary',
    },

    {
      label: type === StatementTypeEnum.客户 ? '销售退货数量' : '采购退货数量',
      value: saleReturnBillCount,
      valueClassName: 'text-primary',
    },
    {
      label: type === StatementTypeEnum.客户 ? '合计销售数量' : '合计采购数量',
      value: saleQuality,
      valueClassName: 'text-primary',
      tooltip:
        type === StatementTypeEnum.客户
          ? '合计销售数量=销售出库数量-销售退货数量'
          : '合计采购数量=采购入库数量-采购退货数量',
    },
    {
      label: type === StatementTypeEnum.客户 ? '销售出库金额' : '采购入库金额',
      value: saleAmount,
      valueClassName: 'text-orange-5',
    },
    {
      label: type === StatementTypeEnum.客户 ? '销售退货金额' : '采购退货金额',
      value: saleReturnAmount,
      valueClassName: 'text-orange-5',
    },
    {
      label: type === StatementTypeEnum.客户 ? '合计销售金额' : '合计采购金额',
      value: totalSaleAmount,
      valueClassName: 'text-orange-5',
      tooltip:
        type === StatementTypeEnum.客户
          ? '合计销售金额=销售出库金额-销售退货金额'
          : '合计采购金额=采购入库金额-采购退货金额',
    },
    {
      label: type === StatementTypeEnum.客户 ? '商品运费收入' : '商品运费成本',
      value: freightAmount,
      valueClassName: 'text-orange-5',
    },
    {
      label: type === StatementTypeEnum.客户 ? '商品合计应收' : '商品合计应付',
      value: totalReceivableAmount,
      valueClassName: 'text-error',
      tooltip:
        type === StatementTypeEnum.客户
          ? '商品合计应收=合计销售金额+商品运费收入'
          : '商品合计应付=合计采购金额+商品运费成本',
    },
    {
      label: type === StatementTypeEnum.客户 ? '已收金额' : '已付金额',
      value: receivedAmount,
      valueClassName: 'text-error',
      tooltip:
        type === StatementTypeEnum.客户
          ? '下面列表所有商品的已收金额字段合计值'
          : '下面列表所有商品的已付金额字段合计值',
    },
    {
      label: type === StatementTypeEnum.客户 ? '待收金额' : '待付金额',
      value: arrearsAmount,
      valueClassName: 'text-error',
    },
  ];
  return headerStatistics;
};
/** 将responseAllData的值转为StatisticsItem需要的格式，主要用于对账单详情中其他应收的表头统计 */
export const transformOtherResponseData = (
  data: OtherReceivableStatisticsVO | undefined,
  type: StatementType,
) => {
  const {
    // 单据数量
    billCount = DEFAULT_COUNT,
    // 其他应收金额
    otherReceivableAmount = DEFAULT_AMOUNT,
    // 调账金额
    adjustAmount = DEFAULT_AMOUNT,
    // 合计应收金额
    receivableAmount = DEFAULT_AMOUNT,
    // 已收金额
    receivedAmount = DEFAULT_AMOUNT,
    // 待收金额
    arrearsAmount = DEFAULT_AMOUNT,
  } = data || {};
  const headerStatistics: StatisticsItemProps[] = [
    {
      label: '单据数',
      value: billCount,
      valueClassName: 'text-primary',
    },

    {
      label: type === StatementTypeEnum.客户 ? '其他应收' : '其他应付',
      value: otherReceivableAmount,
      valueClassName: 'text-error',
      tooltip:
        type === StatementTypeEnum.客户
          ? '下面列表中除开调账单外的所有单据的应收金额合计'
          : '下面列表中除开调账单外的所有单据的应付金额合计',
    },
    {
      label: '调账金额',
      value: adjustAmount,
      valueClassName: 'text-error',
      tooltip:
        type === StatementTypeEnum.客户
          ? '下面列表中所有调账单的应收金额合计'
          : '下面列表中所有调账单的应付金额合计',
    },
    {
      label: type === StatementTypeEnum.客户 ? '合计应收' : '合计应付',
      value: receivableAmount,
      valueClassName: 'text-error',
      tooltip:
        type === StatementTypeEnum.客户
          ? '合计应收=其他应收+调账金额'
          : '合计应付=其他应付+调账金额',
    },
    {
      label: type === StatementTypeEnum.客户 ? '已收金额' : '已付金额',
      value: receivedAmount,
      valueClassName: 'text-error',
      tooltip:
        type === StatementTypeEnum.客户
          ? '下面列表中所有单据的已收金额合计'
          : '下面列表中所有单据的已付金额合计',
    },
    {
      label: type === StatementTypeEnum.客户 ? '待收金额' : '待付金额',
      value: arrearsAmount,
      valueClassName: 'text-error',
      tooltip:
        type === StatementTypeEnum.客户
          ? '待收金额=其他应收+调账金额-已收金额'
          : '待付金额=其他应付+调账金额-已付金额',
    },
  ];
  return headerStatistics;
};

/**
 * 将url地址转为AttachmentUpload需要的格式
 * v2版本：解决需要回显上传时文件名的问题
 */
export const transformAttachmentV2 = (
  url: string,
  urlName: string,
  index: number,
): UploadFile => {
  const fileNameWithExtension = url.split('/').pop() || '';
  const parts = fileNameWithExtension.split('.');
  const fileName = urlName;
  const fileExtension = parts.pop();

  return {
    uid: index + '',
    name: fileName,
    url,
    type: fileExtension
      ? (FILE_SUFFIX_TYPE_MAP[fileExtension] as string)
      : fileExtension,
    status: UploadStatus.Done,
  };
};

/** 将url地址转为AttachmentUpload需要的格式 */
export const transformAttachmentV1 = (
  url: string,
  index: number,
): UploadFile => {
  const fileNameWithExtension = url.split('/').pop() || '';
  const parts = fileNameWithExtension.split('.');
  const fileName = parts.slice(0, -1).join('.');
  const fileExtension = parts.pop();

  return {
    uid: index + '',
    name: fileName,
    url,
    type: fileExtension
      ? (FILE_SUFFIX_TYPE_MAP[fileExtension] as string)
      : fileExtension,
    status: UploadStatus.Done,
  };
};

function splitUrlFromEnd(str: string, delimiter = '-http') {
  const lastIndex = str.lastIndexOf(delimiter);
  if (lastIndex === -1) {
    return str;
  }

  const before = str.substring(0, lastIndex);
  const after = str.substring(lastIndex + delimiter.length);
  return [before, 'http' + after];
}

/** 将发票附件的url地址转为AttachmentUpload需要的格式 */
export const transformInvoiceAttachment = (urlStr?: string): UploadFile[] => {
  if (!urlStr) {
    return [];
  }

  const attachmentUrlList = urlStr.split(';');
  const attachmentList = attachmentUrlList.map((urlInfo, index) => {
    const url = splitUrlFromEnd(urlInfo);
    if (typeof url === 'string') {
      return transformAttachmentV1(url, index);
    } else {
      return transformAttachmentV2(url[1], url[0], index);
    }
  });

  return attachmentList;
};

/** 商品应收-商品汇总表尾合计处理 */
export const getGoodsCollectSummary = (
  responseAllData: GoodsReceivableCollectVOSummary,
) => {
  const {
    // 销售出库数量
    outQuantity = DEFAULT_COUNT,
    // 销售退货数量
    returnQuantity = DEFAULT_COUNT,
    // 合计销售数量
    totalQuantity = DEFAULT_COUNT,
    // 销售出库金额
    outAmount = DEFAULT_AMOUNT,
    // 销售退货金额
    returnAmount = DEFAULT_AMOUNT,
    // 合计销售金额
    totalAmount = DEFAULT_AMOUNT,
    // 销售成本金额
    saleCostAmount = DEFAULT_AMOUNT,
    // 销售退回成本
    returnCostAmount = DEFAULT_AMOUNT,
    // 合计销售成本
    totalCostAmount = DEFAULT_AMOUNT,
    // 销售毛利
    netProfitAmount = DEFAULT_AMOUNT,
    // 商品运费收入
    freightAmount = DEFAULT_AMOUNT,
    // 应收金额
    receivableAmount = DEFAULT_AMOUNT,
    // 已收金额
    receivedAmount = DEFAULT_AMOUNT,
    // 待收金额
    arrearsAmount = DEFAULT_AMOUNT,
    // 费用分摊
    shareAmount = DEFAULT_AMOUNT,
    // 销售收入
    taxTotalAmount = DEFAULT_AMOUNT,
  } = responseAllData;
  return {
    outQuantity,
    returnQuantity,
    totalQuantity,
    outAmount,
    returnAmount,
    totalAmount,
    saleCostAmount,
    returnCostAmount,
    totalCostAmount,
    netProfitAmount,
    freightAmount,
    receivableAmount,
    receivedAmount,
    arrearsAmount,
    shareAmount,
    taxTotalAmount,
  };
};

/** 商品应收-商品销售及退货明细表尾合计处理 */
export const getGoodReturnDetailSummary = (
  responseAllData: GoodsReceivableWithDetailVOSummary,
) => {
  const {
    totalQuantity = DEFAULT_COUNT,
    totalAmount = DEFAULT_AMOUNT,
    freightAmount = DEFAULT_AMOUNT,
    receivableAmount = DEFAULT_AMOUNT,
    receivedAmount = DEFAULT_AMOUNT,
    arrearsAmount = DEFAULT_AMOUNT,
    // 销售成本
    stockTotalAmount = DEFAULT_AMOUNT,
    netProfitAmount = DEFAULT_AMOUNT,
    shareAmount = DEFAULT_AMOUNT,
    // 销售收入
    taxTotalAmount = DEFAULT_AMOUNT,
  } = responseAllData;
  return {
    totalQuantity,
    totalAmount,
    netProfitAmount,
    freightAmount,
    receivableAmount,
    receivedAmount,
    arrearsAmount,
    stockTotalAmount,
    shareAmount,
    taxTotalAmount,
  };
};

/** 商品应收-单据明细表尾合计处理 */
export const getGoodBillDetailSummary = (
  responseAllData: GoodsReceivableVOSummary,
) => {
  const {
    totalQuantity = DEFAULT_COUNT,
    totalAmount = DEFAULT_AMOUNT,
    freightAmount = DEFAULT_AMOUNT,
    receivableAmount = DEFAULT_AMOUNT,
    receivedAmount = DEFAULT_AMOUNT,
    arrearsAmount = DEFAULT_AMOUNT,
    // 销售成本
    stockTotalAmount = DEFAULT_AMOUNT,
    netProfitAmount = DEFAULT_AMOUNT,
    shareAmount = DEFAULT_AMOUNT,
    // 销售收入
    taxTotalAmount = DEFAULT_AMOUNT,
  } = responseAllData;
  return {
    totalQuantity,
    totalAmount,
    netProfitAmount,
    freightAmount,
    receivableAmount,
    receivedAmount,
    arrearsAmount,
    stockTotalAmount,
    shareAmount,
    taxTotalAmount,
  };
};

/** 其他应收表尾合计处理 */
export const getGoodOtherSummary = (
  responseAllData: OtherReceivableVOSummary,
) => {
  const {
    tailReceivableAmount = DEFAULT_AMOUNT,
    tailReceivedAmount = DEFAULT_AMOUNT,
    tailArrearsAmount = DEFAULT_AMOUNT,
  } = responseAllData;
  return {
    receivableAmount: tailReceivableAmount,
    receivedAmount: tailReceivedAmount,
    arrearsAmount: tailArrearsAmount,
  };
};
