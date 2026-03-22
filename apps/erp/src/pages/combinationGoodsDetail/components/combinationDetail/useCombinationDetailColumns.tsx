import { useFieldCustom } from '@/components/biz';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import {
  ColumnWidth,
  Flex,
  Form,
  type EditableTableColumnType,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  FieldCustomBusinessType,
  maxInputInt,
  maxInputPrice,
} from '@slt/utils';
import { useMemo } from 'react';
import type { PriceTypeEnum } from '../../types';
import { type CombinationGoodsDTO } from '../../types';
import { PriceTypeSelect } from './priceTypeSelect';
import { createCostAuthColumn } from '@/utils/globalAuth';
import { CostAuthTableCell } from '@/components/biz/costAuthTableCell/CostAuthTableCell';

export const useCombinationDetailColumns = (params: {
  isViewMode: boolean;
  distributionType: string;
  priceType?: PriceTypeEnum;
  onPriceTypeChange?: (priceType: PriceTypeEnum) => void;
}) => {
  const { editColumns: customFiledColumns } = useFieldCustom<
    CommonRecord,
    CombinationGoodsDTO
  >(FieldCustomBusinessType.商品);
  const {
    isViewMode,
    distributionType,
    priceType = 'unitPrice' as PriceTypeEnum,
    onPriceTypeChange,
  } = params;
  const { costVisible } = useCostAuthContext();

  const columns = useMemo<
    EditableTableColumnType<CombinationGoodsDTO>[]
  >(() => {
    return [
      {
        title: '商品编码',
        dataIndex: 'goodsNo',
        key: 'goodsNo',
        width: ColumnWidth.Remark,
        editable: false,
        ellipsis: true,
      },
      {
        title: '商品名称',
        dataIndex: 'goodsName',
        key: 'goodsName',
        width: ColumnWidth.Remark,
        editable: false,
        ellipsis: true,
      },
      {
        title: '规格编码',
        dataIndex: 'goodsSkuNo',
        key: 'goodsSkuNo',
        width: ColumnWidth.Remark,
        editable: false,
        ellipsis: true,
        columnSettingConfig: {
          disableVisible: true,
        },
      },
      {
        title: '规格名称',
        dataIndex: 'goodsSkuName',
        key: 'goodsSkuName',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
        columnSettingConfig: {
          disableVisible: true,
        },
      },
      {
        title: '供应商',
        dataIndex: 'skuSupplierInfoList',
        key: 'skuSupplierInfoList',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
        render: (record: { skuSupplierInfoList?: any[] }) => {
          if (!record?.skuSupplierInfoList?.length) {
            return '-';
          }
          return record?.skuSupplierInfoList
            ?.map((item) => item.supplierName)
            .join(',');
        },
      },
      {
        title: '数量',
        dataIndex: 'goodsNum',
        key: 'goodsNum',
        valueType: 'inputNumber',
        width: ColumnWidth.Time,
        columnSettingConfig: {
          disableVisible: true,
        },
        fieldProps: {
          min: 1,
          max: maxInputInt,
          precision: 0,
          disabled: isViewMode,
        },
        formItemProps: {
          rules: [{ required: true, message: '请输入数量' }],
        },
      },
      {
        title: '单价',
        columnSettingConfig: {
          disableVisible: true,
        },
        titleRender: () => {
          return (
            <Form.Item name="priceType" className="mb-0">
              <PriceTypeSelect
                distributionType={distributionType}
                value={priceType}
                onChange={onPriceTypeChange}
                disabled={isViewMode}
              />
            </Form.Item>
          );
        },
        dataIndex: 'unitPrice',
        key: 'unitPrice',
        valueType: 'inputNumberWithAuth',
        width: ColumnWidth.Time,
        fieldProps: {
          min: 0,
          max: maxInputPrice,
          precision: 2,
          disabled: isViewMode,
        },
        formItemProps: {
          disabledFunc: (record: { gift?: boolean }) => {
            return !!record.gift;
          },
        },
      },
      {
        title: '金额',
        dataIndex: 'amount',
        key: 'amount',
        columnSettingConfig: {
          disableVisible: true,
        },
        valueType: 'inputNumber',
        width: ColumnWidth.Time,
        fieldProps: {
          min: 0,
          precision: 2,
          disabled: isViewMode,
        },
        formItemProps: {
          disabledFunc: () => {
            return true;
          },
        },
        render: (record: { amount: number; tempId: string }) => {
          return (
            <CostAuthTableCell rowKey={record?.tempId} value={record?.amount} />
          );
        },
      },
      {
        title: '分摊比例（%）',
        tooltips: {
          title: () => (
            <Flex vertical>
              <span>
                1、分摊比例的核心作用：销售订单
                /销售出库单中组合品销售金额确定后，系统会按该比例自动计算各明细商品的销售金额，进而反算出明细商品的销售单价。
              </span>
              <span>
                2、支持选择明细商品的指定价格自动计算 “明细商品销售金额”
                在“组合品销售金额”
                中的分摊比例，该价格不作为明细商品的直接售价。
              </span>
              <span>3、所有组合商品分摊比例总和必须等于100'</span>
            </Flex>
          ),
        },
        dataIndex: 'apportionmentRatio',
        key: 'apportionmentRatio',
        columnSettingConfig: {
          disableVisible: true,
        },
        valueType: 'inputNumber',
        width: ColumnWidth.Time,
        fieldProps: {
          min: 0,
          max: 100,
          step: 0.01,
          precision: 2,
          disabled: isViewMode,
        },
        formItemProps: {
          disabledFunc: (record: { gift?: boolean }) => {
            return !!record.gift;
          },
        },
      },
      {
        title: '是否赠品',
        dataIndex: 'gift',
        key: 'gift',
        valueType: 'switch',
        columnSettingConfig: {
          disableVisible: true,
        },
        width: ColumnWidth.Common,
        fieldProps: {
          disabled: isViewMode,
        },
      },
      {
        title: '实际库存',
        dataIndex: 'quantityNo',
        key: 'quantityNo',
        width: ColumnWidth.Common,
        hidden: distributionType === '2',
        editable: false,
      },
      {
        title: '供应商库存',
        dataIndex: 'supplierStock',
        key: 'supplierStock',
        width: ColumnWidth.Common,
        hidden: distributionType === '1',
        editable: false,
      },
      {
        title: 'ISBN',
        dataIndex: 'isbn',
        key: 'isbn',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '图书名称',
        dataIndex: 'bookName',
        key: 'bookName',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '出版社',
        dataIndex: 'publisherName',
        key: 'publisherName',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '作者',
        dataIndex: 'author',
        key: 'author',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '定价',
        dataIndex: 'price',
        key: 'price',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '重量',
        dataIndex: 'weight',
        key: 'weight',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      createCostAuthColumn(
        {
          title: '固定成本价',
          dataIndex: 'referenceCost',
          key: 'referenceCost',
          editable: false,
          width: ColumnWidth.Remark,
          ellipsis: true,
          hidden: distributionType === '2',
        },
        costVisible,
      ),
      createCostAuthColumn(
        {
          title: '分销价',
          dataIndex: 'purchasePrice',
          key: 'purchasePrice',
          editable: false,
          width: ColumnWidth.Remark,
          ellipsis: true,
          hidden: distributionType === '1',
        },
        costVisible,
      ),
      {
        title: '最低售价',
        dataIndex: 'lowestPrice',
        key: 'lowestPrice',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '标准售价',
        dataIndex: 'standardPrice',
        key: 'standardPrice',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      {
        title: '基础分销价',
        dataIndex: 'basicDistributionPrice',
        key: 'basicDistributionPrice',
        editable: false,
        width: ColumnWidth.Remark,
        ellipsis: true,
      },
      ...(distributionType === '2' ? [] : customFiledColumns),
    ].filter((col) => !('hidden' in col) || !col.hidden);
  }, [
    isViewMode,
    distributionType,
    customFiledColumns,
    priceType,
    onPriceTypeChange,
    costVisible,
  ]);

  return { columns };
};
