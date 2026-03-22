import { routerMap } from '@/router/routerMap';
import type { FormRule } from '@slt/base-ui';
import {
  BillBusinessType,
  BillSourceType,
  BillTypeEnum,
  enumToOptions,
  maxInputDecimal,
  type BillTypeDataValue,
  type CommonSelectEnum,
  type CommonSelectEnumString,
} from '@slt/utils';
import { toNumber } from '@slt/base-utils';
import type {
  CommonBill,
  FormatLabelInValueEchoParams,
  FormatLabelInValueSaveParams,
} from './types';

/** 所有单据来源下拉项 */
export const allSourceTypes = enumToOptions(BillSourceType);

/**
 * 不同单据类型所对应的详情页面。
 * v1.1版本只有销售出库单、收款单、预收款单
 */
export const BillTypePageMap: CommonBill = {
  [BillTypeEnum.销售出库单]: routerMap.outWarehouseDetail.route,
  [BillTypeEnum.收款单]: routerMap.receivedBillView.route,
  [BillTypeEnum.预付款单]: routerMap.advancePaymentBillDetail.route,
  [BillTypeEnum.预收款单]: routerMap.advanceReceivedBillDetail.route,
  [BillTypeEnum.费用单]: routerMap.expenseSheetView.route,
  [BillTypeEnum.其他收入单]: routerMap.otherIncomeSheetView.route,
  [BillTypeEnum.采购入库单]: routerMap.inWarehouseDetail.route,
  [BillTypeEnum.采购退货单]: routerMap.procurementReturnDetail.route,
  [BillTypeEnum.销售退货单]: routerMap.salesReturnedDetail.route,
  [BillTypeEnum.付款单]: routerMap.payBillView.route,
  [BillTypeEnum.报溢单]: routerMap.inventoryReportOverFlowDetail.route,
  [BillTypeEnum.报损单]: routerMap.inventoryReportLossDetail.route,
  [BillTypeEnum.调拨入库单]: routerMap.inventoryAllotInDetail.route,
  [BillTypeEnum.调拨出库单]: routerMap.inventoryAllotOutDetail.route,
  [BillTypeEnum.调账单]: routerMap.adjustmentBillDetail.route,
  [BillTypeEnum.库存调价单]:
    routerMap.inventoryGoodsPriceAdjustmentDetail.route,
  [BillTypeEnum.其他入库单]: routerMap.otherInWarehouseDetail.route,
  [BillTypeEnum.其他出库单]: routerMap.otherOutWarehouseDetail.route,
};
/**
 * @Desc: 根据单据类型返回对应的详情页面route
 * @return {string | undefined} route 路由路径
 * @param {BillType} billType 单据类型
 */
export const getPageRouteByBillType = (
  billType: string,
): string | undefined => {
  return BillTypePageMap[billType];
};

type IncludeBusinessValue = {
  /** 单据类型名称 */
  label: string;
  /** 需要的业务类型的value值 */
  value: string[];
};

/**
 * @Desc: 根据已选择的单据类型返回单据下的业务类型
 * @return {CommonSelectEnumString[]} 业务类型数组
 * @param {BillTypeDataValue[]} billData 单据类型数组
 * @param {string[]} keys 单据类型数组中的key
 * @param {string} childrenKey 子数组key，默认为children
 * @param {IncludeBusinessValue[]} businessValueList 只需要的业务类型名称
 * @param {string[]} filterBillDetailValueList 单据类型数组中的key
 */
export const getBusinessDataByBillData = (
  keys: string[],
  billData: BillTypeDataValue[],
  childrenKey = 'children',
  businessValueList?: IncludeBusinessValue[],
  filterBillDetailValueList?: BillBusinessType[],
) => {
  if (billData.length === 0 || keys.length === 0) {
    return [];
  }

  const selectedBillTypes = keys
    .map((key) => billData.find((item) => item.value === key))
    .filter((item) => item !== undefined);

  const businessTypes = selectedBillTypes
    .map((item) => {
      const businessList = item[
        childrenKey
      ] as CommonSelectEnum<BillBusinessType>[];
      if (!businessValueList) {
        return businessList;
      }

      // 获取businessNameList中需要的label
      const businessValue = businessValueList.find(
        (i) => i.label === item.label,
      );
      if (!businessValue) {
        return businessList;
      }
      // 从businessList中找到label是businessName.value的项
      return businessList.filter((i) => businessValue.value.includes(i.value));
    })
    .flat();
  if (filterBillDetailValueList?.length) {
    return businessTypes?.filter(
      (el) => !filterBillDetailValueList.includes(el.value),
    );
  }
  return businessTypes;
};

/**
 * @Desc: 根据已选择的单据类型返回单据下的单据来源
 * @return {CommonSelectEnumString[]} 业务类型数组
 * @param {BillTypeDataValue[]} billData 单据类型数组
 * @param {string[]} keys 单据类型数组中的key
 * @param {string} childrenKey 子数组key，默认为children
 */
export const getSourceDataByBillData = (
  keys: string[],
  billData: BillTypeDataValue[],
  childrenKey = 'children',
) => {
  if (billData.length === 0 || keys.length === 0) {
    return [];
  }

  const selectedBillTypes = keys
    .map((key) => billData.find((item) => item.value === key))
    .filter((item) => item !== undefined);
  const sourceTypeList = selectedBillTypes
    .map((item) => item[childrenKey])
    .flat();
  // 去除sourceTypeList中value重复的值，返回item
  const sourceTypeValues = Array.from(
    new Set(sourceTypeList.map((item) => item.value)),
  );
  // 从allSourceTypes中找到value在sourceTypeValues中的项
  return allSourceTypes.filter((item) =>
    sourceTypeValues.includes((item as CommonSelectEnumString).value),
  ) as CommonSelectEnumString[];
};

/**处理单据下拉框(labelInValue)字段表单回显
 * 供应商：supplierId、supplierName
 * 客户：consumerId、consumerName
 * 仓库：warehouseId、warehouseName
 * 业务员：salesManId、salesManName
 * 物流公司：logisticsCompanyId、logisticsCompanyName
 * 店铺：shopId、shopName
 * 盘点人:takeUserId、takeUserName
 * 调入仓库：inWarehouseId、inWarehouseName
 * 调出仓库：outWarehouseId、outWarehouseName
 */
export const formatLabelInValueEchoParams = (
  values: FormatLabelInValueEchoParams,
) => {
  const {
    supplierId,
    supplierName = '',
    consumerId,
    consumerName = '',
    customerId,
    customerName = '',
    warehouseId,
    warehouseName = '',
    salesManId,
    salesManName = '',
    logisticsCompanyId,
    logisticsCompanyName = '',
    shopId,
    shopName = '',
    takeUserId,
    takeUserName = '',
    inWarehouseId,
    inWarehouseName,
    outWarehouseId,
    outWarehouseName,
  } = values || {};
  return {
    supplierId: supplierId
      ? { key: supplierName, label: supplierName, value: supplierId }
      : undefined,
    consumerId: consumerId
      ? { key: consumerName, label: consumerName, value: consumerId }
      : undefined,
    customerId: customerId
      ? { key: customerName, label: customerName, value: customerId }
      : undefined,
    warehouseId: warehouseId
      ? { key: warehouseName, label: warehouseName, value: warehouseId }
      : undefined,
    salesManId: salesManId
      ? { key: salesManName, label: salesManName, value: salesManId }
      : undefined,
    logisticsCompanyId: logisticsCompanyId
      ? {
          key: logisticsCompanyName,
          label: logisticsCompanyName,
          value: logisticsCompanyId,
        }
      : undefined,
    shopId: shopId
      ? { key: shopName, label: shopName, value: shopId }
      : undefined,
    takeUserId: takeUserId
      ? { key: takeUserName, label: takeUserName, value: takeUserId }
      : undefined,
    inWarehouseId: inWarehouseId
      ? { key: inWarehouseName, label: inWarehouseName, value: inWarehouseId }
      : undefined,
    outWarehouseId: outWarehouseId
      ? {
          key: outWarehouseName,
          label: outWarehouseName,
          value: outWarehouseId,
        }
      : undefined,
  };
};

/**处理单据下拉框(labelInValue)字段传参
 * 供应商：supplierId、supplierName
 * 客户：consumerId、consumerName
 * 仓库：warehouseId、warehouseName
 * 业务员：salesManId、salesManName
 * 物流公司：logisticsCompanyId、logisticsCompanyName
 * 店铺：shopId、shopName
 * 盘点人:takeUserId、takeUserName
 * 调入仓库：inWarehouseId、inWarehouseName
 * 调出仓库：outWarehouseId、outWarehouseName
 */
export const formatLabelInValueSaveParams = (
  values: FormatLabelInValueSaveParams,
) => {
  const {
    supplierId,
    consumerId,
    customerId,
    warehouseId,
    salesManId,
    logisticsCompanyId,
    shopId,
    takeUserId,
    inWarehouseId,
    outWarehouseId,
  } = values || {};
  return {
    supplierId: supplierId?.value || supplierId?.key,
    consumerId: consumerId?.value || consumerId?.key,
    customerId: customerId?.value || customerId?.key,
    warehouseId: warehouseId?.value || warehouseId?.key,
    salesManId: salesManId?.value || salesManId?.key,
    logisticsCompanyId: logisticsCompanyId?.value || logisticsCompanyId?.key,
    shopId: shopId?.value || shopId?.key,
    takeUserId: takeUserId?.value || takeUserId?.key,
    inWarehouseId: inWarehouseId?.value || inWarehouseId?.key,
    outWarehouseId: outWarehouseId?.value || outWarehouseId?.key,
  };
};

/** 包含业务类型、单据来源的单据的类型 */
export const billTypeMap = [
  {
    label: '销售出库单',
    value: BillTypeEnum.销售出库单,
    businessTypes: [
      {
        label: '网店直营业务',
        value: BillBusinessType.销售出库单网店直营,
      },
      {
        label: '网店售后业务',
        value: BillBusinessType.销售出库单网店售后,
      },
      {
        label: '线下业务',
        value: BillBusinessType.销售出库单线下,
      },
      {
        label: '供销业务',
        value: BillBusinessType.销售出库单供销,
      },
      {
        label: '分销业务',
        value: BillBusinessType.销售出库单分销,
      },
      {
        label: '代销业务',
        value: BillBusinessType.销售出库单代销,
      },
      // NOTE:暂时需要去掉印刷协同
      // {
      //   label: '印刷协同',
      //   value: BillBusinessType.出库印刷协同,
      // },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '订单生成', value: BillSourceType.订单生成 },
      // NOTE:暂时需要去掉印刷协同
      // {
      //   label: '印刷生成',
      //   value: BillSourceType.印刷生成,
      // },
    ],
  },
  {
    label: '销售退货单',
    value: BillTypeEnum.销售退货单,
    businessTypes: [
      {
        label: '直营退货业务',
        value: BillBusinessType.销售退货单直营退货,
      },
      {
        label: '供销退货业务',
        value: BillBusinessType.销售退货单供销退货,
      },
      {
        label: '分销退货业务',
        value: BillBusinessType.销售退货单分销退货,
      },
      {
        label: '代销退货业务',
        value: BillBusinessType.销售退货单代销退货,
      },
      {
        label: '线下退货业务',
        value: BillBusinessType.销售退货单线下退货,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '售后生成', value: BillSourceType.售后生成 },
    ],
  },
  {
    label: '采购入库单',
    value: BillTypeEnum.采购入库单,
    businessTypes: [
      {
        label: '线下采购',
        value: BillBusinessType.采购入库单采购,
      },
      // NOTE:暂时需要去掉印刷协同
      // {
      //   label: '印刷协同',
      //   value: BillBusinessType.入库印刷协同,
      // },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '奇门推送', value: BillSourceType.奇门推送 },
      {
        label: '印刷申请单生成采购入库单',
        value: BillSourceType.印刷申请单生成采购入库单,
      },
    ],
  },
  {
    label: '采购退货单',
    value: BillTypeEnum.采购退货单,
    businessTypes: [
      {
        label: '线下采购',
        value: BillBusinessType.采购退货单采购,
      },
    ],
    sourceTypes: [{ label: '手动创建', value: BillSourceType.手动创建 }],
  },
  {
    label: '期初预收单',
    value: BillTypeEnum.期初预付单,
    businessTypes: [
      {
        label: '期初预收',
        value: BillBusinessType.期初预收,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '协同创建', value: BillSourceType.协同创建 },
    ],
  },
  {
    label: '期初预付单',
    value: BillTypeEnum.期初预付单,
    businessTypes: [
      {
        label: '期初预付',
        value: BillBusinessType.期初预付,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '协同创建', value: BillSourceType.协同创建 },
    ],
  },
  {
    label: '收款单',
    value: BillTypeEnum.收款单,
    businessTypes: [
      {
        label: '收款',
        value: BillBusinessType.收款单收款,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '协同创建', value: BillSourceType.协同创建 },
    ],
  },
  {
    label: '付款单',
    value: BillTypeEnum.付款单,
    businessTypes: [
      {
        label: '付款',
        value: BillBusinessType.付款单付款,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '协同创建', value: BillSourceType.协同创建 },
    ],
  },
  {
    label: '其他收入单',
    value: BillTypeEnum.其他收入单,
    businessTypes: [
      {
        label: '往来收入',
        value: BillBusinessType.其他收入单往来收入,
      },
      {
        label: '现金收入',
        value: BillBusinessType.其他收入单现金收入,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '售后创建', value: BillSourceType.售后创建 },
    ],
  },
  {
    label: '费用单',
    value: BillTypeEnum.费用单,
    businessTypes: [
      {
        label: '往来费用',
        value: BillBusinessType.费用单往来费用,
      },
      {
        label: '现金费用',
        value: BillBusinessType.费用单现金费用,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '售后创建', value: BillSourceType.售后创建 },
      { label: '物流对账结算创建', value: BillSourceType.物流对账结算创建 },
    ],
  },
  {
    label: '期初应收单',
    value: BillTypeEnum.期初应收单,
    businessTypes: [
      {
        label: '期初应收',
        value: BillBusinessType.期初应收,
      },
    ],
    sourceTypes: [{ label: '手动创建', value: BillSourceType.手动创建 }],
  },
  {
    label: '期初应付单',
    value: BillTypeEnum.期初应付单,
    businessTypes: [
      {
        label: '期初应付',
        value: BillBusinessType.期初应付,
      },
    ],
    sourceTypes: [{ label: '手动创建', value: BillSourceType.手动创建 }],
  },
  {
    label: '调账单',
    value: BillTypeEnum.调账单,
    businessTypes: [
      {
        label: '应收调账',
        value: BillBusinessType.应收调账,
      },
      {
        label: '应付调账',
        value: BillBusinessType.应付调账,
      },
    ],
    sourceTypes: [{ label: '手动创建', value: BillSourceType.手动创建 }],
  },
  {
    label: '报损单',
    value: BillTypeEnum.报损单,
    businessTypes: [
      {
        label: '报损业务',
        value: BillBusinessType.报损单报损,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '盘点生成', value: BillSourceType.盘点生成 },
    ],
  },
  {
    label: '报溢单',
    value: BillTypeEnum.报溢单,
    businessTypes: [
      {
        label: '报溢业务',
        value: BillBusinessType.报溢单报溢,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '盘点生成', value: BillSourceType.盘点生成 },
    ],
  },
  {
    label: '调拨出库单',
    value: BillTypeEnum.调拨出库单,
    businessTypes: [
      {
        label: '出库业务',
        value: BillBusinessType.调拨单出库,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '奇门推送', value: BillSourceType.奇门推送 },
    ],
  },
  {
    label: '调拨入库单',
    value: BillTypeEnum.调拨入库单,
    businessTypes: [
      {
        label: '入库业务',
        value: BillBusinessType.调拨单入库,
      },
    ],
    sourceTypes: [
      { label: '手动创建', value: BillSourceType.手动创建 },
      { label: '奇门推送', value: BillSourceType.奇门推送 },
    ],
  },
  {
    label: '其他出库单',
    value: BillTypeEnum.其他出库单,
    businessTypes: [
      {
        label: '其他出库业务',
        value: BillBusinessType.其他出库单其他出库,
      },
    ],
    sourceTypes: [{ label: '手动创建', value: BillSourceType.手动创建 }],
  },
  {
    label: '其他入库单',
    value: BillTypeEnum.其他入库单,
    businessTypes: [
      {
        label: '其他入库业务',
        value: BillBusinessType.其他入库单其他入库,
      },
    ],
    sourceTypes: [{ label: '手动创建', value: BillSourceType.手动创建 }],
  },
  {
    label: '库存调价单',
    value: BillTypeEnum.库存调价单,
    businessTypes: [
      {
        label: '库存调价业务',
        value: BillBusinessType.库存调价单库存调价,
      },
    ],
    sourceTypes: [{ label: '手动创建', value: BillSourceType.手动创建 }],
  },
];

/**
 * @Desc: 根据单据类型名称获取下拉options
 * @return {*}
 * @param {string} billNameList 单据类型名称列表
 */
export const getBillTypeOptions = (billNameList: string[]) => {
  const totalBillTypeOptions = billTypeMap.filter((item) =>
    billNameList.includes(item.label),
  );
  return totalBillTypeOptions;
};
/**
 * @Desc: 根据业务类型名称获取下拉options
 * @return {*}
 * @param {string} businessTypeNameList 业务类型名称列表
 * @param {BillTypeDataValue[]} businessList 业务类型列表
 */
export const getBusinessTypeOptions = (
  businessTypeNameList: string[],
  businessList: BillTypeDataValue[],
) => {
  return businessList.filter((item) =>
    businessTypeNameList.includes(item.label),
  );
};

/**
 * @Desc: 根据单据名称返回单据来源
 * @param bill 单据名称
 * @returns 指定单据的单据来源
 */
export const getSourceTypesByBill = (bill: string) => {
  return billTypeMap.find((item) => item.label === bill)?.sourceTypes;
};

export const getBillFormItemProps = (obj: {
  title: string;
  needMaxRule?: boolean;
  max?: number;
}) => {
  const { title, needMaxRule = true, max = maxInputDecimal } = obj;

  let maxRule: FormRule[] = [];
  if (needMaxRule) {
    maxRule = [
      {
        type: 'number',
        max,
        message: `${title}超过系统范围`,
        transform: (value?: string | number) => toNumber(value),
      },
    ];
  }

  return {
    rules: [{ required: true, message: `请输入${title}` }, ...maxRule],
    validateTrigger: ['onChange', 'onBlur'],
  };
};
