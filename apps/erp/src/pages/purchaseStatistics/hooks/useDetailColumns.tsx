import { useOpenTaxRate } from '@/store/system';
import { Flex, GoodsImage, type TableColumnType } from '@slt/base-ui';
import { type QueryFormListItem } from '@slt/biz-ui';
import { type ResponsePurchaseDetailStatisticsData } from '@slt/services';
import {
  DistributionTypeEnum,
  enumToOptions,
  TenantQueryNamePrintingType,
} from '@slt/utils';
import { useMemo } from 'react';
import { GoodsQueryType } from '../types';
import { GoodsGroupTag } from '@/components/base';

// NOTE:因为详情页面可能会重复进入，所以数据的获取（manual）不能再是手动的
export const useDetailColumns = () => {
  const openTaxRate = useOpenTaxRate();

  const tableColumns: TableColumnType<ResponsePurchaseDetailStatisticsData>[] =
    useMemo(
      () => [
        {
          width: 'time',
          title: '单据日期',
          key: 'billDateTime',
        },
        {
          width: 'billNo',
          title: '单据编号',
          key: 'billNo',
        },
        {
          title: '单据类型',
          key: 'billTypeDesc',
        },
        {
          title: '供应商',
          key: 'supplierName',
        },
        {
          title: '仓库',
          key: 'warehouseName',
        },
        {
          title: '图片',
          key: 'imgPath',
          render: (url: string) => <GoodsImage src={url} size="small" />,
        },
        {
          title: '商品名称',
          key: 'goodsName',
          render: (
            text: string,
            record: ResponsePurchaseDetailStatisticsData,
          ) => {
            const { isBom } = record;
            if (isBom) {
              return (
                <Flex>
                  <GoodsGroupTag />
                  {text}
                </Flex>
              );
            } else {
              return text;
            }
          },
        },
        {
          title: '商品编码',
          key: 'goodsNo',
        },
        {
          title: '规格名称',
          key: 'skuName',
        },
        {
          title: '规格编码',
          key: 'skuNo',
        },
        {
          width: 'number',
          title: '数量',
          key: 'qty',
        },
        {
          width: 'number',
          title: openTaxRate ? '含税单价' : '折前单价',
          key: 'costAmount',
        },
        {
          width: 'number',
          title: openTaxRate ? '含税金额' : '折前金额',
          key: 'totalAmount',
        },
        {
          width: 'number',
          title: '折扣',
          key: 'discount',
        },
        {
          width: 'number',
          title: openTaxRate ? '折后含税单价' : '折后单价',
          key: 'discountCostAmount',
        },
        {
          width: 'number',
          title: openTaxRate ? '折后含税金额' : '折后金额',
          key: 'discountTotalAmount',
        },
        ...(openTaxRate
          ? [
              {
                width: 'number',
                title: '税率',
                key: 'tax',
              },
              {
                width: 'number',
                title: '税额',
                key: 'taxAmount',
              },
              {
                width: 'number',
                title: '折后不含税单价',
                key: 'taxDiscountCostAmount',
              },
              {
                width: 'number',
                title: '折后不含税金额',
                key: 'taxDiscountTotalAmount',
              },
            ]
          : []),

        {
          title: '业务员',
          key: 'salesManName',
        },
        {
          title: '部门',
          key: 'departmentName',
        },
        {
          width: 'remark',
          title: '明细备注',
          key: 'remark',
        },
      ],
      [openTaxRate],
    );

  const searchColumns: QueryFormListItem[] = useMemo(
    () => [
      {
        type: 'rangePicker',
        key: 'inquiryTimeRange',
        formItemProps: {
          label: '查询时间',
          name: 'inquiryTimeRange',
        },
        fieldProps: {
          needMinDate: true,
          placeholder: '请选择时间范围',
          format: 'YYYY-MM-DD HH:mm:ss',
          allowClear: true,
          showTime: true,
          fieldNames: {
            start: 'startTime',
            end: 'endTime',
          },
        },
      },
      {
        type: 'input',
        key: 'billNo',
        formItemProps: {
          label: '单据编号',
          name: 'billNo',
        },
        fieldProps: {
          placeholder: '输入单据编号',
        },
      },
      {
        type: 'goodsTableSelect',
        key: 'skuIds',
        fieldProps: {
          showDisabled: true,
          labelInValue: true,
          extraQueryGoodsParams: {
            distributionType: DistributionTypeEnum.Owned,
          },
        },
        formItemProps: { label: '商品', name: 'skuIds' },
      },
      {
        type: 'select',
        key: 'billTypes',
        formItemProps: {
          label: '单据类型',
          name: 'billTypes',
        },
        fieldProps: {
          allowClear: true,
          maxTagCount: 'responsive',
          mode: 'multiple',
          options: [
            { label: '采购入库单', value: 'CG1000' },
            { label: '采购退货单', value: 'CT2000' },
          ],
        },
      },
      {
        key: 'warehouseId',
        type: 'warehouseTableSelect',
        formItemProps: {
          label: '仓库',
          name: 'warehouseId',
        },
        fieldProps: {
          labelInValue: true,
          placeholder: '请选择仓库',
        },
      },
      {
        type: 'supplierTableSelect',
        key: 'supplierId',
        formItemProps: {
          label: '供应商',
          name: 'supplierId',
        },
        fieldProps: {
          labelInValue: true,
          placeholder: '请选择供应商',
          params: {
            merchantSupplierTypeList: [
              TenantQueryNamePrintingType.普通供应商,
              TenantQueryNamePrintingType.出版社,
            ],
          },
        },
      },
      {
        type: 'select',
        key: 'goodsQueryType',
        formItemProps: {
          label: '组合统计方式',
          name: 'goodsQueryType',
        },
        fieldProps: {
          options: enumToOptions(GoodsQueryType),
          allowClear: false,
        },
      },
    ],
    [],
  );

  return {
    searchColumns,
    tableColumns,
  };
};
