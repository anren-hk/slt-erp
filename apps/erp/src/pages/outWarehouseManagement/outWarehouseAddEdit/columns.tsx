import { GoodsGiftTag } from '@/components/base';
import type { EditableTableColumnType, TableColumnType } from '@slt/base-ui';
import {
  ColumnWidth,
  InputNumber,
  inputNumberProps,
  TableOperationGroup,
  Typography,
  Form,
  type NewFormInstance,
} from '@slt/base-ui';
import { toNumber } from '@slt/base-utils';
import type { SaleBillDetailDTO, OutWarehouseFormValues } from '../types';
import {
  BillBusinessType,
  maxInputDecimal,
  PLACEHOLDER,
  BillTypeEnum,
} from '@slt/utils';
import { billTypeOptions } from '@/pages/inWarehouseManagement/constants';
import { getBillFormItemProps } from '@/utils/bill';
import {
  BatchModifyModal,
  type PriceCalculateType,
  BillGetCalculatePriceType,
} from '@slt/biz-ui';

/**组合品--子商品不支持修改 */
const isSubDisabledFunc = (record: SaleBillDetailDTO) => !!record?.isChild;

export const useGetColumns = (props: {
  /**仅预览 */
  isDetail: boolean;
  isEdit: boolean;
  isQimenOrder: boolean;
  expandColumn: TableColumnType<SaleBillDetailDTO>; //
  handleDelete: (row: SaleBillDetailDTO) => void;
  handleMarkGift: (value: boolean, row: SaleBillDetailDTO) => void;
  businessType: BillBusinessType;
  openTaxRate?: boolean;
  handleBatchModify: (name: string, value: number) => void;
  form: NewFormInstance<OutWarehouseFormValues>;
  getPriceByFormula: (
    value: PriceCalculateType,
    fieldName: string,
  ) => Promise<void>;
}): EditableTableColumnType<SaleBillDetailDTO>[] => {
  const {
    isDetail,
    isEdit,
    isQimenOrder,
    expandColumn,
    handleDelete,
    handleMarkGift,
    businessType,
    openTaxRate,
    handleBatchModify,
    form,
    getPriceByFormula,
  } = props;
  const costAmountText = openTaxRate ? '含税单价' : '折前单价';
  const disCountCostAmountText = openTaxRate ? '折后含税单价' : '折后单价';
  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  const warehouseId = Form.useWatch('warehouseId', form);
  const supplier = Form.useWatch('supplier', form);
  const consumerId = Form.useWatch('consumerId', form);
  /** 分销、代销业务类型-商品明细列表 */
  const addColumnsByBusinessType: EditableTableColumnType<SaleBillDetailDTO>[] =
    [
      BillBusinessType['销售出库单代销'],
      BillBusinessType['销售出库单分销'],
    ].includes(businessType) && isDetail
      ? [
          {
            width: 'remark',
            title: '供应商',
            key: 'supplierName',
            editable: false,
          },
          {
            width: 'remark',
            title: '采购单价',
            key: 'purchaseCostAmount',
            editable: false,
          },
          {
            width: 'remark',
            title: '采购金额',
            key: 'purchaseTotalAmount',
            editable: false,
          },
        ]
      : [];

  const columns: EditableTableColumnType<SaleBillDetailDTO>[] = [
    {
      ...expandColumn,
    } as EditableTableColumnType<SaleBillDetailDTO>,
    {
      width: 'remark',
      title: '商品名称',
      key: 'goodsName',
      editable: false,
      render: (record) => {
        const { isGift = false, goodsName } = record || {};
        return (
          <Typography.Text className="truncate" title={goodsName}>
            {isGift ? <GoodsGiftTag /> : null}
            {goodsName}
          </Typography.Text>
        );
      },
    },
    {
      width: 'remark',
      title: '商品编码',
      key: 'goodsCode',
      editable: false,
    },
    {
      width: 'remark',
      title: '规格编码',
      key: 'skuCode',
      editable: false,
    },
    {
      width: 'remark',
      title: '规格名称',
      key: 'skuName',
      editable: false,
    },
    {
      title: 'ISBN',
      key: 'isbn',
      dataIndex: 'isbn',
      width: 120,
      editable: false,
    },
    {
      title: '出版社',
      key: 'publisherName',
      dataIndex: 'publisherName',
      width: 120,
      editable: false,
    },
    {
      width: 'remark',
      title: '定价',
      key: 'pricingPrice',
      editable: false,
    },
    {
      title: '品牌',
      key: 'brandName',
      dataIndex: 'brandName',
      width: 120,
      editable: false,
    },
    {
      width: 'remark',
      title: '数量',
      batchModify: !isDetail,
      key: 'saleQty',
      valueType: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.int,
        min: 1,
        max: maxInputDecimal,
        disabled: qimenOrderDisabled,
      },
      formItemProps: {
        ...getBillFormItemProps({ title: '数量' }),
        disabledFunc: (record) => {
          return !!record?.isChild; //组合品-子商品数量不支持修改
        },
      },
    },
    {
      width: 'remark',
      title: costAmountText,
      key: 'costAmount',
      valueType: 'inputNumberUnitPrice',
      tooltips: `默认取值逻辑为：促销规则-打包促销价>分销价格设置-分销特殊价>商品信息-商品等级价>分销价格设置-分销等级价>商品信息-基础分销价`,
      fieldProps: {
        min: 0,
        max: maxInputDecimal,
      },
      titleRender: (text: string) => {
        return (
          <BatchModifyModal
            name={costAmountText}
            billType={BillTypeEnum.销售出库单}
            getPriceByInput={(price) => {
              handleBatchModify('costAmount', price);
            }}
            getPriceByFormula={(value) =>
              getPriceByFormula(value, 'costAmount')
            }
            filterPriceCalculateType={[BillGetCalculatePriceType.供应商价格]}
            warehouseId={warehouseId?.value}
            supplierId={supplier?.value}
            consumerId={consumerId?.value}
          >
            {text}
          </BatchModifyModal>
        );
      },
      formItemProps: {
        ...getBillFormItemProps({
          title: costAmountText,
        }),
        disabledFunc: isSubDisabledFunc,
      },
    },
    {
      width: 'remark',
      title: openTaxRate ? '含税金额' : '折前金额',
      batchModify: !isDetail,
      key: 'totalAmount',
      valueType: 'inputNumberPrice',
      fieldProps: {
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        ...getBillFormItemProps({
          title: openTaxRate ? '含税金额' : '折前金额',
        }),
        disabledFunc: isSubDisabledFunc,
      },
    },
    {
      width: 140,
      title: '折扣(0.9代表9折)',
      batchModify: !isDetail,
      key: 'discount',
      valueType: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.discount,
        min: 0,
        max: 10,
      },
      formItemProps: {
        ...getBillFormItemProps({ title: '折扣', needMaxRule: false }),
        disabledFunc: isSubDisabledFunc,
      },
    },
    {
      width: 'remark',
      title: disCountCostAmountText,
      key: 'discountCostAmount',
      valueType: 'inputNumberUnitPrice',
      fieldProps: {
        min: 0,
        max: maxInputDecimal,
      },
      titleRender: (text: string) => {
        return (
          <BatchModifyModal
            name={disCountCostAmountText}
            billType={BillTypeEnum.销售出库单}
            getPriceByInput={(price) => {
              handleBatchModify('discountCostAmount', price);
            }}
            getPriceByFormula={(value) =>
              getPriceByFormula(value, 'discountCostAmount')
            }
            filterPriceCalculateType={[BillGetCalculatePriceType.供应商价格]}
            warehouseId={warehouseId?.value}
            supplierId={supplier?.value}
            consumerId={consumerId?.value}
          >
            {text}
          </BatchModifyModal>
        );
      },
      formItemProps: {
        ...getBillFormItemProps({
          title: disCountCostAmountText,
        }),
        disabledFunc: isSubDisabledFunc,
      },
    },
    {
      width: 'remark',
      title: openTaxRate ? '折后含税金额' : '折后金额',
      batchModify: !isDetail,
      key: 'discountTotalAmount',
      valueType: 'inputNumberPrice',
      fieldProps: {
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        ...getBillFormItemProps({
          title: openTaxRate ? '折后含税金额' : '折后金额',
        }),
        disabledFunc: isSubDisabledFunc,
      },
    },
    ...(openTaxRate
      ? [
          {
            width: ColumnWidth.Remark,
            title: '税率',
            valueType: 'inputNumber',
            tooltips: '默认取值逻辑：客户销售税率>商品税率',
            batchModify: !isDetail,
            key: 'tax',
            fieldProps: inputNumberProps.taxRate,
            renderFormItem: (record: SaleBillDetailDTO) => {
              const { isBom = false } = record || {};
              if (isBom) {
                return <span>{PLACEHOLDER}</span>;
              } else {
                return (
                  <InputNumber
                    size="small"
                    disabled={isDetail}
                    placeholder="请输入"
                    {...inputNumberProps.taxRate}
                  />
                );
              }
            },
          },
          {
            width: ColumnWidth.Remark,
            title: '税额',
            key: 'taxAmount',
            valueType: 'inputNumber',
            editable: false,
          },
          {
            width: ColumnWidth.Remark,
            title: '折后不含税单价',
            key: 'taxDiscountCostAmount',
            valueType: 'inputNumberUnitPrice',
            editable: false,
          },
          {
            width: ColumnWidth.Remark,
            title: '折后不含税金额',
            key: 'taxDiscountTotalAmount',
            valueType: 'inputNumberPrice',
            editable: false,
          },
        ]
      : []),
    {
      width: 'remark',
      title: '优惠分摊金额',
      batchModify: !isDetail,
      key: 'discountAmount',
      valueType: 'inputNumberPrice',
      fieldProps: {
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        rules: [
          {
            type: 'number',
            max: maxInputDecimal,
            message: '优惠分摊金额超过系统范围',
            transform: (value?: string | number) => toNumber(value),
          },
        ],
        validateTrigger: ['onChange', 'onBlur'],
        disabledFunc: isSubDisabledFunc,
      },
    },
    ...addColumnsByBusinessType,
    {
      width: 'remark',
      title: '明细备注',
      key: 'remark',
      valueType: 'input',
      fieldProps: {
        maxLength: 200,
      },
    },
    ...(businessType === BillBusinessType.出库印刷协同
      ? ([
          {
            width: 'billNo',
            title: '关联原单',
            key: 'resourceNo',
            editable: false,
            render: (record: SaleBillDetailDTO) => {
              const { resourceType, resourceNo } = record || {};
              const billTypeItem = billTypeOptions.find(
                (item) => item?.value === resourceType,
              );
              if (!resourceNo) {
                return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
              }

              const label = billTypeItem?.label
                ? `${billTypeItem?.label}：`
                : '';
              const text = `${label}${resourceNo}`;
              return <Typography.Text title={text}>{text}</Typography.Text>;
            },
          },
        ] as EditableTableColumnType<SaleBillDetailDTO>[])
      : []),
    {
      width: 'remark',
      fixed: 'right',
      title: '操作',
      key: 'actions',
      render: (record: SaleBillDetailDTO) => {
        const { isChild, isGift = false } = record || {};
        return !isDetail ? (
          <TableOperationGroup
            operationList={[
              {
                label: (
                  <a
                    onClick={() => {
                      handleDelete(record);
                    }}
                  >
                    删除
                  </a>
                ),
                key: 'edit',
                show: !(isChild || qimenOrderDisabled),
              },
              {
                label: (
                  <a
                    onClick={() => {
                      handleMarkGift(!isGift, record);
                    }}
                  >
                    {isGift ? '取消标记赠品' : '标记赠品'}
                  </a>
                ),
                key: 'del',
                show: !isChild,
              },
            ]}
          />
        ) : null;
      },
    },
  ];

  return columns;
};
