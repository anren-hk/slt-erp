import { useMemo } from 'react';
import {
  Flex,
  InputNumber,
  inputNumberProps,
  Typography,
  GoodsImage,
  TypographyV2,
  Form,
  type EditableTableProps,
} from '@slt/base-ui';
import { CombinedGoodsModal } from '@/components/biz';
import {
  BillTypeEnum,
  CreateBusinessType,
  GoodsCombineType,
  maxInputDecimal,
} from '@slt/utils';
import type { SaleOrderDetailRequest } from '@slt/services';
import { GoodsGiftTag } from '@/components/base';
import { getBillFormItemProps } from '@/utils/bill';
import { InputNumberWithAuth } from '@/components/biz/appConfigForm/formComponents/InputNumberWithAuth';
import { useCostAuthContext } from '@/components/context/CostAuthContextProvider';
import {
  BatchModifyModal,
  type PriceCalculateType,
  BillGetCalculatePriceType,
} from '@slt/biz-ui';
import type { SalesOrderAddFormProps } from '../type';
import { createCostAuthColumn } from '@/utils/globalAuth';
import { CostAuthTableCell } from '@/components/biz/costAuthTableCell/CostAuthTableCell';

export const useGoodsInfoColumns = (props: {
  createBusinessType: CreateBusinessType;
  handleDelete: (record: SaleOrderDetailRequest) => void;
  getPriceByFormula: (
    value: PriceCalculateType,
    fieldName: string,
    consumerId?: string | number,
  ) => Promise<void>;
  handleBatchModify: (key: string, updateValue?: number) => Promise<void>;
  storeMerchantId?: string | null;
}) => {
  const {
    createBusinessType,
    handleDelete,
    handleBatchModify,
    getPriceByFormula,
    storeMerchantId,
  } = props;

  const isSubDisabledFunc = (record: SaleOrderDetailRequest) =>
    !!record?.giftFlag;

  const form = Form.useFormInstance<SalesOrderAddFormProps>();
  const { costVisible } = useCostAuthContext();
  const warehouseId = Form.useWatch('warehouseId', form);
  const supplierId = Form.useWatch('supplierId', form);

  const distributorId = Form.useWatch('distributorId', form);
  const consumerId = useMemo(
    () =>
      createBusinessType === CreateBusinessType.代销 ||
        createBusinessType === CreateBusinessType.供销
        ? distributorId?.value
        : storeMerchantId || undefined,
    [createBusinessType, storeMerchantId, distributorId?.value],
  );
  const columns: EditableTableProps<SaleOrderDetailRequest>['columns'] =
    useMemo(() => {
      return [
        {
          title: '商品名称',
          dataIndex: 'goodsName',
          key: 'goodsName',
          width: 'remark',
          editable: false,
          render: (record) => {
            const { giftFlag, type, goodsId, combine } = record || {};
            return (
              <Flex className="truncate" title={record?.goodsName}>
                {type === GoodsCombineType['组合'] || combine ? (
                  <CombinedGoodsModal id={goodsId} />
                ) : null}
                {giftFlag ? <GoodsGiftTag /> : null}
                {/* // TODO: situ 20260109 - 使用TypographyV2?? */}
                <Typography.Text className="truncate">
                  {record?.goodsName}
                </Typography.Text>
              </Flex>
            );
          },
        },
        {
          title: '图片',
          dataIndex: 'goodsPic',
          key: 'goodsPic',
          width: 60,
          renderFormItem: (record) => {
            return (
              <GoodsImage
                preview={false}
                width={24}
                height={24}
                src={record?.goodsPic || ''}
                className="!rounded-lg !border-none"
              />
            );
          },
        },
        {
          title: '商品编码',
          key: 'goodsCode',
          dataIndex: 'goodsCode',
          editable: false,
          width: 120,
        },
        {
          title: '规格',
          key: 'skuName',
          editable: false,
          dataIndex: 'skuName',
          width: 120,
        },
        {
          title: '规格编码',
          key: 'skuCode',
          editable: false,
          dataIndex: 'skuCode',
          width: 120,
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
          title: '定价',
          key: 'pricingPrice',
          dataIndex: 'pricingPrice',
          valueType: 'plainText',
          width: 120,
        },
        {
          title: '品牌',
          key: 'brandName',
          dataIndex: 'brandName',
          width: 120,
          editable: false,
        },
        {
          title: '折前单价',
          key: 'originalPrice',
          dataIndex: 'originalPrice',
          fieldProps: {
            ...inputNumberProps.unitPrice,
            min: 0,
            max: maxInputDecimal,
          },
          width: 120,
          formItemProps: {
            rules: [{ required: true, message: '请输入折前单价' }],
          },
          titleRender: (text: string) => {
            return (
              <BatchModifyModal
                name="折前单价"
                billType={BillTypeEnum.销售订单}
                getPriceByInput={(price) => {
                  void handleBatchModify?.('originalPrice', price);
                }}
                getPriceByFormula={(value) =>
                  getPriceByFormula(value, 'originalPrice', consumerId)
                }
                filterPriceCalculateType={[
                  BillGetCalculatePriceType.供应商价格,
                ]}
                warehouseId={warehouseId?.value}
                supplierId={supplierId?.value}
                consumerId={consumerId}
              >
                {text}
              </BatchModifyModal>
            );
          },
          renderFormItem: (record) => {
            const { giftFlag } = record || {};
            return (
              <InputNumber
                placeholder="请输入"
                min={0}
                max={maxInputDecimal}
                size="small"
                {...inputNumberProps.unitPrice}
                disabled={giftFlag}
              />
            );
          },
        },
        {
          width: 140,
          title: '折扣(0.9代表9折)',
          batchModify: true,
          key: 'discountRate',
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
          title: '数量',
          batchModify: true,
          key: 'goodsNum',
          dataIndex: 'goodsNum',
          valueType: 'inputNumberInt',
          fieldProps: {
            placeholder: '请输入',
            ...inputNumberProps.int,
            min: 1,
            max: maxInputDecimal,
          },
          formItemProps: {
            rules: [{ required: true, message: '请输入数量' }],
          },
          width: 120,
        },
        {
          title: '折后单价',
          key: 'price',
          dataIndex: 'price',
          width: 120,
          fieldProps: {
            ...inputNumberProps.unitPrice,
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            rules: [{ required: true, message: '请输入折后单价' }],
          },
          titleRender: (text: string) => {
            return (
              <BatchModifyModal
                name="折后单价"
                billType={BillTypeEnum.销售订单}
                getPriceByInput={(price) => {
                  void handleBatchModify?.('price', price);
                }}
                getPriceByFormula={(value) =>
                  getPriceByFormula(value, 'price', consumerId)
                }
                filterPriceCalculateType={[
                  BillGetCalculatePriceType.供应商价格,
                ]}
                warehouseId={warehouseId?.value}
                supplierId={supplierId?.value}
                consumerId={consumerId}
              >
                {text}
              </BatchModifyModal>
            );
          },
          renderFormItem: (record) => {
            const { giftFlag } = record || {};
            return (
              <InputNumber
                placeholder="请输入"
                min={0}
                max={maxInputDecimal}
                size="small"
                {...inputNumberProps.unitPrice}
                disabled={giftFlag}
              />
            );
          },
        },
        {
          title: '优惠分摊',
          key: 'discountedAllocationAmount',
          dataIndex: 'discountedAllocationAmount',
          valueType: 'plainText',
          width: 80,
        },
        {
          title: '折后金额',
          batchModify: true,
          key: 'goodsAmount',
          dataIndex: 'goodsAmount',
          formItemProps: {
            rules: [{ required: true, message: '请输入折后金额' }],
          },
          fieldProps: {
            placeholder: '请输入',
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          },
          width: 120,
          renderFormItem: (record) => {
            const { giftFlag } = record || {};
            return (
              <InputNumber
                placeholder="请输入"
                min={0}
                max={maxInputDecimal}
                size="small"
                {...inputNumberProps.price}
                disabled={giftFlag}
              />
            );
          },
        },
        {
          title: '采购单价',
          key: 'purchasePrice',
          dataIndex: 'purchasePrice',
          valueType: 'inputNumberWithAuth',
          formItemProps: {
            rules: [{ required: true, message: '请输入采购单价' }],
          },
          width: 120,
          fieldProps: {
            ...inputNumberProps.unitPrice,
            min: 0,
            max: maxInputDecimal,
          },
          hidden: [
            CreateBusinessType['普通'],
            CreateBusinessType['供销'],
          ].includes(createBusinessType),
          renderFormItem: (record) => {
            const { giftFlag, uid } = record || {};
            return (
              <InputNumberWithAuth
                rowKey={uid ?? ''}
                scene="unitPrice"
                placeholder="请输入"
                min={0}
                max={maxInputDecimal}
                size="small"
                disabled={giftFlag}
              />
            );
          },
        },
        {
          title: '采购金额',
          key: 'purchaseAmount',
          dataIndex: 'purchaseAmount',
          valueType: 'plainText',
          width: 120,
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          },
          hidden: [
            CreateBusinessType['普通'],
            CreateBusinessType['供销'],
          ].includes(createBusinessType),
          render: (record) => {
            return (
              <CostAuthTableCell
                value={record?.purchaseAmount}
                rowKey={record?.uid}
              />
            );
          },
        },
        {
          title: '可用库存',
          key: 'quantityNo',
          dataIndex: 'quantityNo',
          valueType: 'plainText',
          width: 80,
        },
        {
          title: '操作',
          key: 'action',
          width: 80,
          fixed: 'right',
          render: (record) => (
            // TODO: situ 20260109 - 使用TypographyV2??
            <Typography.Link onClick={() => handleDelete(record)}>
              删除
            </Typography.Link>
          ),
        },
      ];
    }, [
      createBusinessType,
      warehouseId?.value,
      supplierId?.value,
      consumerId,
      handleBatchModify,
      getPriceByFormula,
      handleDelete,
    ]);

  return {
    columns,
  };
};
