import { DistributionTypeEnum, FieldCustomFieldType } from '@slt/utils';
import { useMemo } from 'react';
import type { GoodsInfoFieldCustomSetting } from '@slt/services';

/**
 * 组合商品导出配置Hook
 * 根据商品类型返回相应的导出配置
 * @param type 组合商品类型
 * @returns 导出配置数组
 */
export const useCombinationExportColumns = (
  type: DistributionTypeEnum,
  fieldCustomColumns: Array<{
    exportColumn: string;
    exportShowName: string;
  }>,
  customerFieldData: GoodsInfoFieldCustomSetting[],
) => {
  const getCustomerFiledValue = useMemo(() => {
    //找到数值类型
    const numberFiledCodes = customerFieldData
      ?.filter((el) => el?.fieldType === FieldCustomFieldType.数值)
      ?.map((el) => el.fieldCode);
    const customFiledExportColumns: Array<{
      exportColumn: string;
      exportShowName: string;
    }> = [];
    fieldCustomColumns.forEach((el) => {
      if (
        numberFiledCodes.includes(el.exportColumn) &&
        type === DistributionTypeEnum.Owned
      ) {
        customFiledExportColumns.push({
          exportColumn: `${el.exportColumn}ValueSourceDesc`,
          exportShowName: `${el.exportShowName}取值方式`,
        });
      }

      customFiledExportColumns.push(el);
    });
    return customFiledExportColumns;
  }, [customerFieldData, fieldCustomColumns, type]);
  return useMemo(() => {
    // 基础通用字段
    const baseColumns = [
      { exportColumn: 'bookCategoryName', exportShowName: '选品市场分类' },
      { exportColumn: 'categoryCodeName', exportShowName: '商家自建分类' },
      { exportColumn: 'goodsNo', exportShowName: '组合编码' },
      { exportColumn: 'goodsName', exportShowName: '组合名称' },
      { exportColumn: 'sourceGoodsNo', exportShowName: '商品编码' },
      { exportColumn: 'sourceGoodsName', exportShowName: '商品名称' },
      { exportColumn: 'goodsSkuNo', exportShowName: '规格编码' },
      { exportColumn: 'goodsSkuName', exportShowName: '规格名称' },
      { exportColumn: 'unitPriceTypeDesc', exportShowName: '单价取值方式' },
      { exportColumn: 'unitPrice', exportShowName: '单价' },
      { exportColumn: 'goodsNum', exportShowName: '数量' },
      { exportColumn: 'apportionmentRatio', exportShowName: '分摊比例(%)' },
      { exportColumn: 'gift', exportShowName: '是否赠品' },
      { exportColumn: 'barcode', exportShowName: '组合条码' },
      { exportColumn: 'printTypeString', exportShowName: '组合打印方式' },
      ...(type === DistributionTypeEnum.Owned
        ? [
            {
              exportColumn: 'orderDisplayTypeString',
              exportShowName: '订单展示方式',
            },
          ]
        : []),
      ...(type === DistributionTypeEnum.Distribution
        ? [
            {
              exportColumn: 'supplierName',
              exportShowName: '明细供应商名称',
            },
          ]
        : []),
      {
        exportColumn: 'pricingPriceSourceDesc',
        exportShowName: '定价取值方式',
      },
      { exportColumn: 'pricingPrice', exportShowName: '定价' },
      ...(type === DistributionTypeEnum.Owned
        ? [
            {
              exportColumn: 'referenceCostSourceDesc',
              exportShowName: '固定成本价取值方式',
            },
          ]
        : []),
      { exportColumn: 'referenceCost', exportShowName: '固定成本价' },
      { exportColumn: 'tagInfoList', exportShowName: '组合标签' },
      ...(type === DistributionTypeEnum.Owned
        ? [
            {
              exportColumn: 'stockSyncString',
              exportShowName: '库存同步',
            },
          ]
        : []),
      { exportColumn: 'weightSourceDesc', exportShowName: '重量取值方式' },
      { exportColumn: 'weight', exportShowName: '重量(kg)' },
      {
        exportColumn: 'standardPriceSourceDesc',
        exportShowName: '标准售价取值方式',
      },
      { exportColumn: 'standardPrice', exportShowName: '标准售价' },
      { exportColumn: 'minimumPrice', exportShowName: '最低售价' },
      { exportColumn: 'basicDistributionPrice', exportShowName: '基础分销价' },
      { exportColumn: 'l1LevelDistributionPrice', exportShowName: '1级分销价' },
      { exportColumn: 'l2LevelDistributionPrice', exportShowName: '2级分销价' },
      { exportColumn: 'l3LevelDistributionPrice', exportShowName: '3级分销价' },
      { exportColumn: 'l4LevelDistributionPrice', exportShowName: '4级分销价' },
      { exportColumn: 'l5LevelDistributionPrice', exportShowName: '5级分销价' },
      { exportColumn: 'babyLink', exportShowName: '宝贝链接抓图' },
      { exportColumn: 'mainUrlList', exportShowName: '主图URL' },
      { exportColumn: 'detailUrlList', exportShowName: '详情图URL' },
      ...getCustomerFiledValue,
    ];

    return baseColumns;
  }, [type, getCustomerFiledValue]);
};
