import type { LegacyRef } from 'react';
import { useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Condition,
  EditableTable,
  Flex,
  Form,
  LinkButton,
  msgWarn,
  Typography,
  type EditableTableRef,
  type RcTableReference,
} from '@slt/base-ui';
import { usePriceCalculationLogic } from './usePriceCalculationLogic';
import { useGoodsInfoColumns } from './useGoodsInfoColumns';
import type {
  BasicGoodsPageSkuDTO,
  SaleOrderDetailRequest,
} from '@slt/services';

import { batchOperationConfirm, BillGetCalculatePriceType } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { basicPriceRetrievalLevelConfigQueryGoodsSpecialPrice } from '@slt/services';
import {
  CreateBusinessType,
  EnableGoodsEnum,
  GoodsCombineType,
} from '@slt/utils';
import { AddGoodsSkuModal, GoodsSkuDistributionType } from '@/components/biz';
import { usePreferentialAllocation } from './usePreferentialAllocation';
import { debounce, isNaN, isNil } from 'lodash-es';
import { useOrderStrategy } from './useOrderStrategy';
import type { SalesOrderAddFormProps, SalesTotalCalcTypes } from '../type';
import { retainNumberTwoDecimal } from '@slt/base-utils';
import { useFilterRepeatGoods } from '../useFilterRepeatGoods';

import type { PriceCalculateType } from '@slt/biz-ui';

type ValidFieldName = 'price' | 'originalPrice';
interface Props {
  value?: SaleOrderDetailRequest[];
  onChange?: (value: SaleOrderDetailRequest[]) => void;
  id: string;
  storeMerchantId?: string | null;
  editableTableRef: React.RefObject<EditableTableRef>;
  isDisabledPostAmount: boolean;
  isCalcFreighting?: boolean;
  merchantIdRef?: React.RefObject<string | null | undefined> | undefined;
  total?: SalesTotalCalcTypes;
}

const formatPrice = (value?: number | string) => {
  if (isNaN(Number(value))) {
    return 0;
  }

  return Number(value);
};

export const GoodsInfoTable = (props: Props) => {
  const {
    id,
    value = [],
    onChange,
    editableTableRef,
    storeMerchantId,
    isCalcFreighting,
    total,
  } = props;
  const form = Form.useFormInstance<SalesOrderAddFormProps>();
  const createBusinessType = Form.useWatch('createBusinessType', form);
  const supplierId = Form.useWatch('supplierId', form);
  const { setNewDiscounts } = usePreferentialAllocation(form);
  const { setNewStrategyDiscounts, newStrategyDiscountLoading } =
    useOrderStrategy(storeMerchantId, onChange);
  const { mutate: mutatePriceRetrievalLevelConfigQueryGoodsSpecialPrice } =
    useMutation(basicPriceRetrievalLevelConfigQueryGoodsSpecialPrice);

  const { onFilterRepeatGoods } = useFilterRepeatGoods();

  const handleDelete = (record: SaleOrderDetailRequest) => {
    /**保留删除 */
    const reserveDeleteValue = value?.map((item) => {
      return {
        ...item,
        goodsNum: item.uid === record.uid ? 0 : item.goodsNum,
      };
    });
    // 当前删除商品是否有促销策略，有则需要调用接口重新计算价格
    if (record.promotionFlag) {
      void setNewStrategyDiscounts(
        value?.filter((item) => item.uid === record.uid),
        reserveDeleteValue,
        'delete',
      );
    } else {
      onChange?.(value?.filter((item) => item.uid !== record.uid));
    }

    setTimeout(() => {
      void editableTableRef?.current?.validateFields();
      setNewDiscounts();
    }, 20);
  };

  const { onCalculate, onBatchModifyReCalculate, onBatchMapReCalculate } =
    usePriceCalculationLogic(form);

  // 格式化商品信息 字段关联
  const formatGoodsItem = useCallback(
    (skuCell: BasicGoodsPageSkuDTO, index: number) => {
      const {
        specPicUrlList,
        uid,
        id,
        goodsNo,
        goodsSkuName,
        goodsSkuNo,
        purchasePrice = 0,
        price,
        standardPrice,
        combine,
        quantityNo,
        supplierStock,
      } = skuCell;
      const [specPicUrl] = specPicUrlList || [];

      const newStandardPrice = formatPrice(standardPrice);
      const newPurchasePrice = formatPrice(purchasePrice);

      return {
        ...skuCell,
        index: index + 1,
        skuId: id,
        spec: goodsSkuName,
        goodsPic:
          skuCell?.type === GoodsCombineType['组合']
            ? skuCell?.firstMainPicUrl
            : specPicUrl?.url,
        goodsCode: goodsNo,
        skuName: goodsSkuName,
        combine,
        skuCode: goodsSkuNo,
        quantityNo:
          createBusinessType === CreateBusinessType.分销 ||
          createBusinessType === CreateBusinessType.代销
            ? supplierStock
            : quantityNo,
        originalPrice: newStandardPrice, // 折前单价
        price: newStandardPrice, // 折后单价
        goodsAmount: newStandardPrice, // 折后金额 = 折后单价 * 1
        purchasePrice: newPurchasePrice, // 采购单价
        purchaseAmount: retainNumberTwoDecimal(newPurchasePrice), // 采购金额 = 采购单价 * 1
        goodsNum: 1, // 数量
        discountRate: 1, // 折扣
        pricingPrice: price, // 商品选择弹窗里的定价
        uid: uid ?? uuidv4(),
      };
    },
    [createBusinessType],
  );

  const onSelectedGoods = useCallback(
    async (list: BasicGoodsPageSkuDTO[]) => {
      const formatList = list.map((sku, idx) => {
        const item = formatGoodsItem(sku, idx);
        return {
          ...item,
          goodsId: item.goodsId ?? '',
        } as SaleOrderDetailRequest;
      });

      /**不允许添加重复商品，赠品可以重复 */
      const newFormatList = onFilterRepeatGoods(value, formatList);
      const newList = [...value, ...newFormatList];
      onChange?.(newList);
      await setNewStrategyDiscounts(newFormatList, newList);
      void editableTableRef?.current?.validateFields();
    },
    [
      onFilterRepeatGoods,
      value,
      onChange,
      setNewStrategyDiscounts,
      editableTableRef,
      formatGoodsItem,
    ],
  );

  // 添加赠品
  const onSelectedGiftGoods = useCallback(
    (list: BasicGoodsPageSkuDTO[]) => {
      const formatList = list.map(formatGoodsItem).map((item) => ({
        ...item,
        price: 0,
        discountRate: 1,
        goodsAmount: 0,
        purchasePrice: 0,
        giftFlag: true,
      }));
      onChange?.([...value, ...formatList] as SaleOrderDetailRequest[]);
    },
    [formatGoodsItem, onChange, value],
  );

  const handleDeleteRow = () => {
    onChange?.([]);
  };

  const handleSave = useCallback(
    async (
      record: SaleOrderDetailRequest | undefined,
      dataSource: SaleOrderDetailRequest[] | undefined,
      changed: SaleOrderDetailRequest | undefined,
    ) => {
      const newDataSource = onCalculate(record, dataSource, changed);

      if (
        changed?.goodsNum &&
        changed?.goodsNum >= 0 &&
        !record?.giftFlag &&
        record?.type !== GoodsCombineType['组合'] &&
        record?.promotionFlag // 有策略的商品才重新计算价格
      ) {
        await setNewStrategyDiscounts([record], newDataSource ?? []);
      } else {
        onChange?.(newDataSource || []);
      }

      setTimeout(() => {
        void editableTableRef?.current?.validateFields();
      }, 20);
    },
    [editableTableRef, onCalculate, onChange, setNewStrategyDiscounts],
  );

  const handleBatchModify = useCallback(
    async (
      key: string,
      updateValue?: number,
      list?: SaleOrderDetailRequest[],
      isNotValAutoCalc?: boolean,
    ) => {
      if (isNil(updateValue) || !value.length) {
        return;
      }

      const newList = onBatchModifyReCalculate(
        key,
        value,
        updateValue,
        isNotValAutoCalc,
      );
      const filterList = newList.filter((item) => {
        const { giftFlag, type, promotionFlag } = item;
        return promotionFlag && !giftFlag && type !== GoodsCombineType['组合'];
      });
      if (key === 'goodsNum' && filterList.length) {
        // 修改商品数量，有策略的商品才重新计算价格
        await setNewStrategyDiscounts(filterList, newList);
      } else {
        onChange?.(newList);
      }

      setTimeout(() => {
        void editableTableRef?.current?.validateFields();
      }, 20);
    },
    [
      value,
      onBatchModifyReCalculate,
      setNewStrategyDiscounts,
      onChange,
      editableTableRef,
    ],
  );

  const getPriceByFormula = useCallback(
    async (
      data: PriceCalculateType,
      fieldName: keyof SaleOrderDetailRequest,
      customerId?: string | null,
    ) => {
      const skuIdList =
        value?.map((v) => v.skuId).filter((skuId) => skuId !== undefined) || [];
      const { warehouseId: warehouse, supplierId: supplier } =
        form.getFieldsValue();
      const {
        basicPrice,
        percentage,
        operator,
        fixedValue,
        isNumberCustomFiled,
      } = data;
      const priceMap: Map<string | undefined, number | undefined> = new Map();
      const res = await mutatePriceRetrievalLevelConfigQueryGoodsSpecialPrice({
        skuIdList,
        id: isNumberCustomFiled
          ? BillGetCalculatePriceType.自定义数值字段
          : basicPrice,
        warehouseId: warehouse?.value as string,
        supplierId: supplier?.value as string,
        definedFieldCode: isNumberCustomFiled ? basicPrice : undefined,
        calculateType: operator,
        calculateValue: fixedValue,
        percent: percentage,
        customerId: customerId ?? undefined,
      });
      if (res.data?.failList && res.data?.failList?.length > 0 && res.success) {
        const codeToIndicesMap: Map<string, number[]> = new Map();
        value.forEach((item, index) => {
          const code = item?.skuCode || '';
          if (!codeToIndicesMap.has(code)) {
            codeToIndicesMap.set(code, []);
          }

          // 将行号（index）存入数组，这样同一编码的商品就有多个行号
          codeToIndicesMap.get(code)?.push(index);
        });
        // 2. 为失败列表分配行号，保持与后端返回顺序一致
        // 假设后端返回的 failList 顺序已与 list 中的某种逻辑顺序对应（例如按首次出现顺序）
        // 我们按顺序消费 map 中存储的行号
        res.data.failList.forEach((el, failIndex) => {
          const indices = codeToIndicesMap.get(el.code);
          if (indices && indices.length > 0) {
            // 取第一个可用的行号，并移除
            el.index = indices.shift()! + 1; // +1 是因为行号通常从1开始显示
            // 可选：如果后端顺序与前端顺序不同，可能需要更复杂的匹配逻辑
          } else {
            // 如果没有找到，可以用一个默认值或保持 undefined
            el.index = 0;
          }
        });
        batchOperationConfirm({
          response: res,
          tableId: 'priceGetResult',
          copyKey: 'code',
          showIndex: false,
          getTableColumns: () => [
            {
              key: 'index',
              dataIndex: 'index',
              title: '行号',
              width: 50,
            },
            {
              key: 'code',
              dataIndex: 'code',
              title: '规格编码',
            },
            {
              key: 'name',
              dataIndex: 'name',
              title: '商品名称',
            },
            {
              key: 'failureReason',
              dataIndex: 'failureReason',
              title: '失败原因',
            },
          ],
        });
      }
      if (res.success && res.data) {
        const { detailList = [] } = res.data;
        detailList.forEach((item) => {
          if (item.price) {
            priceMap.set(item.skuId, item.price);
          } else {
            priceMap.set(item.skuId, undefined);
          }
        });

        const newDataSource = onBatchMapReCalculate(fieldName, value, priceMap);

        onChange?.(newDataSource);
      }
    },
    [
      value,
      form,
      mutatePriceRetrievalLevelConfigQueryGoodsSpecialPrice,
      onChange,
      onBatchMapReCalculate,
    ],
  );

  const { columns } = useGoodsInfoColumns({
    createBusinessType,
    handleDelete,
    handleBatchModify,
    getPriceByFormula,
    storeMerchantId,
  });
  const addGiftButton = useMemo(() => {
    return (
      <AddGoodsSkuModal
        title="商品选择"
        distributionTypes={[
          GoodsSkuDistributionType.商品,
          GoodsSkuDistributionType.组合,
        ]}
        extraParams={{
          enable: EnableGoodsEnum.启用,
        }}
        tableId="addOrderGift"
        selectionType="checkbox"
        trigger={(onClick) => {
          return (
            <LinkButton sceneType="add" onClick={onClick}>
              添加赠品
            </LinkButton>
          );
        }}
        onOk={onSelectedGiftGoods}
      />
    );
  }, [onSelectedGiftGoods]);

  const renderTableAction = useCallback(() => {
    switch (createBusinessType) {
      case CreateBusinessType['普通']:
      case CreateBusinessType['供销']:
        return (
          <Flex gap={12}>
            <AddGoodsSkuModal
              title="商品选择"
              tableId={
                createBusinessType === CreateBusinessType['普通']
                  ? 'addOrderNormal'
                  : 'addOrderSupply'
              }
              distributionTypes={[
                GoodsSkuDistributionType.商品,
                GoodsSkuDistributionType.组合,
              ]}
              extraParams={{
                enable: EnableGoodsEnum.启用,
              }}
              selectionType="checkbox"
              trigger={(onClick) => {
                return (
                  <LinkButton sceneType="add" onClick={onClick}>
                    添加商品
                  </LinkButton>
                );
              }}
              onOk={onSelectedGoods}
            />
            {addGiftButton}
          </Flex>
        );
      case CreateBusinessType['分销']:
      case CreateBusinessType['代销']:
        return (
          <>
            <AddGoodsSkuModal
              title="商品选择"
              tableId="addOrderDistribution"
              distributionTypes={[GoodsSkuDistributionType.分销]}
              initialDistributionType={GoodsSkuDistributionType.分销}
              showSupplierSearchColumns={false}
              selectionType="checkbox"
              extraParams={{
                enable: EnableGoodsEnum.启用,
                supplierIds: supplierId?.value
                  ? [supplierId?.value]
                  : undefined,
              }}
              trigger={(onClick) => {
                const onClickWithSupplier = () => {
                  if (!supplierId) {
                    msgWarn('请先选择供应商，再添加商品');
                    return;
                  }

                  onClick();
                };
                return (
                  <LinkButton sceneType="add" onClick={onClickWithSupplier}>
                    添加分销商品
                  </LinkButton>
                );
              }}
              onOk={onSelectedGoods}
            />
            <Condition
              visible={createBusinessType === CreateBusinessType['代销']}
            >
              {addGiftButton}
            </Condition>
          </>
        );
    }
  }, [createBusinessType, addGiftButton, onSelectedGoods, supplierId]);

  return (
    <Flex vertical className="w-full gap-xs pt-xxs">
      <Flex className="w-full gap-sm" justify="space-between">
        <Flex gap={12}>
          {renderTableAction()}
          <LinkButton sceneType="delete" onClick={handleDeleteRow}>
            清空
          </LinkButton>
          {/* 后端接口不支持 先去掉 */}
          {/* <Flex>{renderQuickInput()}</Flex> */}
        </Flex>
        <Flex align="center">
          <Typography.Text type="secondary">商品总件数：</Typography.Text>
          <Typography.Text>
            {value
              ? value?.reduce(
                  (sum, item) => sum + (Number(item.goodsNum) || 0),
                  0,
                )
              : 0}
          </Typography.Text>
        </Flex>
      </Flex>
      <EditableTable
        columnsSetting
        resizableHeader
        showIndex
        id={id}
        rowKey="uid"
        loading={newStrategyDiscountLoading || isCalcFreighting}
        ref={editableTableRef as unknown as LegacyRef<RcTableReference>}
        columns={columns}
        dataSource={value}
        summaryData={total}
        pagination={false}
        scroll={{ y: 300, x: '100%' }}
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        handleSave={debounce(handleSave, 200)}
        onBatchModify={handleBatchModify}
      />
    </Flex>
  );
};
