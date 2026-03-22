import { GoodsGiftTag } from '@/components/base';
import type {
  EditableTableProps,
  NewFormInstance,
  TableColumnType,
} from '@slt/base-ui';
import {
  Flex,
  Form,
  InputNumber,
  inputNumberProps,
  TableOperationGroup,
  Typography,
  TypographyV2,
} from '@slt/base-ui';
import { maxInputDecimal, PLACEHOLDER, BillTypeEnum } from '@slt/utils';
import { billTypeOptions } from '../constants';
import { getBillFormItemProps } from '@/utils/bill';
import type { PurchaseBillGoodsDTO } from '@slt/services';
import {
  BatchModifyModal,
  type PriceCalculateType,
  BillGetCalculatePriceType,
} from '@slt/biz-ui';
import { GoodsHistoricalPrice } from '@/components/biz';
import { useOpenTaxRate } from '@/store/system';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import { useMemo } from 'react';
import type { PurchaseInWarehouseBillDetailInfo } from '../types';
import { CostAuthTableCell } from '@/components/biz/costAuthTableCell/CostAuthTableCell';

/** 组合品不支持修改 */
const isBomDisabledFunc = (record: { isBom?: boolean }) => !!record?.isBom;

type ColumnsType = EditableTableProps<PurchaseBillGoodsDTO>['columns'];

export const useGetColumns = (props: {
  /**仅预览 */
  isDetail: boolean;
  isEdit: boolean;
  expandColumn: Omit<TableColumnType<PurchaseBillGoodsDTO>, 'width'>;
  form: NewFormInstance<PurchaseInWarehouseBillDetailInfo>;
  handleDelete: (row: PurchaseBillGoodsDTO) => void;
  handleMarkGift: (value: boolean, row: PurchaseBillGoodsDTO) => void;
  isQimenOrder?: boolean;
  goPriorityOfPriceValue: () => void;
  handleBatchModify: (name: string, value?: number) => void;
  getPriceByFormula: (
    value: PriceCalculateType,
    fieldName: string,
  ) => Promise<void>;
}) => {
  const {
    isDetail,
    isEdit,
    expandColumn,
    form,
    handleDelete,
    handleMarkGift,
    isQimenOrder,
    goPriorityOfPriceValue,
    handleBatchModify,
    getPriceByFormula,
  } = props;

  const openTaxRate = useOpenTaxRate();

  const { costVisible } = useCostAuthContext();

  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  /** 折前单价字段文案 */
  const costAmountText = openTaxRate ? '含税单价' : '折前单价';
  const warehouseId = Form.useWatch('warehouseId', form);
  const supplierId = Form.useWatch('supplierId', form);
  const columns = useMemo<ColumnsType>(() => {
    return [
      {
        ...expandColumn,
      } as ColumnsType[0],
      {
        width: 150,
        title: '商品名称',
        dataIndex: 'goodsName',
        key: 'goodsName',
        editable: false,
        render: (record) => {
          const { isGift = false, goodsName } = record || {};
          return (
            <Flex align="center" className="truncate">
              {isGift ? <GoodsGiftTag /> : null}
              <Typography.Text className="truncate" title={goodsName}>
                {goodsName}
              </Typography.Text>
            </Flex>
          );
        },
      },
      {
        width: 120,
        title: '商品编码',
        dataIndex: 'goodsCode',
        key: 'goodsCode',
        editable: false,
      },
      {
        width: 120,
        title: '规格编码',
        dataIndex: 'skuCode',
        key: 'skuCode',
        editable: false,
      },
      {
        width: 150,
        title: '规格名称',
        dataIndex: 'skuName',
        key: 'skuName',
        editable: false,
      },
      {
        width: 'number',
        title: '重量（kg）',
        key: 'weight',
        editable: false,
      },
      {
        width: 'number',
        title: '实际库存',
        key: 'stock',
        editable: false,
      },
      {
        width: 'number',
        title: '总重量（kg）',
        key: 'totalWeight',
        editable: false,
      },
      {
        width: 150,
        title: '数量',
        batchModify: !isDetail,
        dataIndex: 'purchaseQty',
        key: 'purchaseQty',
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
            return record?.isChild || false; //组合品-子商品数量不支持修改
          },
        },
      },
      {
        width: 150,
        title: costAmountText,
        dataIndex: 'costAmount',
        key: 'costAmount',
        valueType: 'inputNumberWithAuth',
        fieldProps: { min: 0, max: maxInputDecimal, scene: 'unitPrice' },
        formItemProps: {
          ...getBillFormItemProps({
            title: costAmountText,
          }),
          disabledFunc: isBomDisabledFunc,
        },
        titleRender: (text: string) => {
          return (
            <BatchModifyModal
              name={costAmountText}
              billType={BillTypeEnum.采购入库单}
              tooltip={
                <div>
                  价格取值优先级：
                  <TypographyV2.Link onClick={goPriorityOfPriceValue}>
                    前往查看
                  </TypographyV2.Link>
                </div>
              }
              getPriceByInput={(price) => {
                handleBatchModify('costAmount', price);
              }}
              getPriceByFormula={(value) =>
                getPriceByFormula(value, 'costAmount')
              }
              showBatchInput={!isDetail}
              filterPriceCalculateType={[BillGetCalculatePriceType.客户价格]}
              warehouseId={warehouseId?.value}
              supplierId={supplierId?.value}
            >
              {text}
            </BatchModifyModal>
          );
        },
      },
      {
        width: 150,
        title: openTaxRate ? '含税金额' : '折前金额',
        batchModify: !isDetail,
        dataIndex: 'totalAmount',
        key: 'totalAmount',
        valueType: 'inputNumberWithAuth',
        fieldProps: {
          min: 0,
          max: maxInputDecimal,
          scene: 'price',
        },
        formItemProps: {
          ...getBillFormItemProps({
            title: openTaxRate ? '含税金额' : '折前金额',
          }),
          disabledFunc: isBomDisabledFunc,
        },
      },
      {
        width: 160,
        title: '折扣(0.9代表9折)',
        batchModify: !isDetail,
        tooltips: {
          title: (
            <div>
              折扣取值优先级：
              <TypographyV2.Link onClick={goPriorityOfPriceValue}>
                前往查看
              </TypographyV2.Link>
            </div>
          ),
        },
        dataIndex: 'discount',
        key: 'discount',
        valueType: 'inputNumber',
        fieldProps: {
          precision: 2,
          min: 0,
          step: 0.01,
          max: 10,
        },
        formItemProps: {
          ...getBillFormItemProps({ title: '折扣', needMaxRule: false }),
          disabledFunc: isBomDisabledFunc,
        },
      },
      {
        width: 150,
        title: openTaxRate ? '折后含税单价' : '折后单价',
        dataIndex: 'discountCostAmount',
        key: 'discountCostAmount',
        valueType: 'inputNumberWithAuth',
        fieldProps: {
          min: 0,
          max: maxInputDecimal,
          scene: 'unitPrice',
        },
        formItemProps: {
          ...getBillFormItemProps({
            title: openTaxRate ? '折后含税单价' : '折后单价',
          }),
          disabledFunc: isBomDisabledFunc,
        },
        titleRender: (text: string) => {
          return (
            <BatchModifyModal
              name="折后单价"
              billType={BillTypeEnum.采购入库单}
              getPriceByInput={(price) => {
                handleBatchModify('discountCostAmount', price);
              }}
              getPriceByFormula={(value) =>
                getPriceByFormula(value, 'discountCostAmount')
              }
              showBatchInput={!isDetail}
              filterPriceCalculateType={[BillGetCalculatePriceType.客户价格]}
              warehouseId={warehouseId?.value}
              supplierId={supplierId?.value}
            >
              {text}
            </BatchModifyModal>
          );
        },
      },
      {
        width: 150,
        title: openTaxRate ? '折后含税金额' : '折后金额',
        batchModify: !isDetail,
        dataIndex: 'discountTotalAmount',
        key: 'discountTotalAmount',
        valueType: 'inputNumberWithAuth',
        fieldProps: {
          min: 0,
          max: maxInputDecimal,
          scene: 'price',
        },
        formItemProps: {
          ...getBillFormItemProps({
            title: openTaxRate ? '折后含税金额' : '折后金额',
          }),
          disabledFunc: isBomDisabledFunc,
        },
      },
      ...(openTaxRate
        ? ([
            {
              width: 150,
              title: '税率',
              tooltips: '默认取值逻辑：供应商采购税率>商品税率',
              batchModify: !isDetail,
              key: 'tax',
              fieldProps: inputNumberProps.taxRate,
              renderFormItem: (record) => {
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
              width: 150,
              title: '税额',
              key: 'taxAmount',
              valueType: 'inputNumber',
              editable: false,
            },
            {
              width: 150,
              title: '折后不含税单价',
              key: 'taxDiscountCostAmount',
              valueType: 'inputNumberUnitPrice',
              editable: false,
              render: (record) => {
                return (
                  <CostAuthTableCell
                    value={record?.taxDiscountCostAmount}
                    rowKey={record?.uid ?? ''}
                  />
                );
              },
            },
            {
              width: 150,
              title: '折后不含税金额',
              key: 'taxDiscountTotalAmount',
              valueType: 'inputNumberPrice',
              editable: false,
              render: (record) => {
                return (
                  <CostAuthTableCell
                    value={record?.taxDiscountTotalAmount}
                    rowKey={record?.uid ?? ''}
                  />
                );
              },
            },
          ] as ColumnsType[0][])
        : ([] as ColumnsType[0][])),
      {
        width: 'number',
        title: '箱规',
        key: 'boxSpecs',
        editable: false,
      },
      {
        width: 'number',
        title: '整箱数',
        key: 'boxNum',
        editable: false,
      },
      {
        width: 'number',
        title: '散件数',
        key: 'partNum',
        editable: false,
      },
      {
        width: 'action',
        title: '关联原单',
        dataIndex: 'resourceNo',
        key: 'resourceNo',
        editable: false,
        render: (record) => {
          const { resourceType, resourceNo } = record || {};
          const billTypeItem = billTypeOptions.find(
            (item) => item?.value === resourceType,
          );
          if (!resourceNo) {
            return <Typography.Text>{PLACEHOLDER}</Typography.Text>;
          }

          const label = billTypeItem?.label ? `${billTypeItem?.label}：` : '';
          const text = `${label}${resourceNo}`;
          return <Typography.Text title={text}>{text}</Typography.Text>;
        },
      },
      {
        width: 150,
        title: '明细备注',
        dataIndex: 'remark',
        key: 'remark',
        valueType: 'input',
        fieldProps: {
          maxLength: 200,
        },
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
        width: 150,
        title: '定价',
        dataIndex: 'pricingPrice',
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
      ...((!isDetail
        ? [
            {
              fixed: 'right',
              width: 'action',
              title: '操作',
              key: 'actions',
              render: (record: PurchaseBillGoodsDTO) => {
                const {
                  isChild,
                  isGift = false,
                  skuId,
                  skuCode,
                  goodsName,
                } = record || {};
                const { supplierId } = form.getFieldsValue();
                return (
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
                        show: true,
                      },
                      {
                        label: (
                          <GoodsHistoricalPrice
                            skuId={skuId}
                            skuCode={skuCode}
                            goodsName={goodsName}
                            supplierId={supplierId?.value}
                          />
                        ),
                        key: '历史价格',
                        show: true,
                      },
                    ]}
                  />
                );
              },
            },
          ]
        : []) as ColumnsType),
    ];
  }, [
    costAmountText,
    costVisible,
    expandColumn,
    form,
    getPriceByFormula,
    goPriorityOfPriceValue,
    handleBatchModify,
    handleDelete,
    handleMarkGift,
    isDetail,
    openTaxRate,
    qimenOrderDisabled,
    supplierId?.value,
    warehouseId?.value,
  ]);

  return { columns };
};
