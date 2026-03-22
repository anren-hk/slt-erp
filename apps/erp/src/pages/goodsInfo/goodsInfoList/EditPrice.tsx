import { Flex, Form, Modal, msgInfo, Typography } from '@slt/base-ui';
import { useMemo } from 'react';
import { useMutation } from '@slt/net-query';
import {
  basicGoodBatchUpdateReferenceCost,
  basicGoodsBatchUpdatePriceCheck,
  basicGoodsModifyMaterialGradePrice,
  basicGoodsModifyMaterialPrice,
  type BasicGoodsPageSkuDTO,
  type CalMaterialAmount,
} from '@slt/services';
import { useMaterialEnums } from '@/pages/goodsStoreInfo/hooks/useMaterialEnums';
import {
  CalculatePriceInput,
  CalculatePriceInputBasicPrice,
  type OperatorTypeEnum,
  type BizTableRef,
} from '@slt/biz-ui';
import { MSG_DURATION, SelectedDimension } from '../constants';
import type { CommonRecord } from '@slt/base-utils';
import {
  GoodsCombineType,
  DistributionTypeEnum,
  ASYNC_API_SUCCESS_TIPS,
  defaultEmptySelectMessage,
  AMOUNT_DECIMALS,
  GoodsInfoStatisticsDimension,
} from '@slt/utils';
import { globalResultHandlerRegistry } from '@/layout/mainLayout/components/globalPolling/registry';
import { goodsBatchOperationResult } from '@/utils/goods';

type Props = {
  authId: string;
  title: string;
  /** 参与计算的基本价格类型 */
  basePrice: number;
  /** 需要修改的价格类型 */
  modifyPriceType: CalculatePriceInputBasicPrice;
  type?: SelectedDimension;
  sceneType?: GoodsCombineType;
  distributionType?: DistributionTypeEnum;
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  /** 需要过滤的priceTypes */
  filterPriceTypes?: CalculatePriceInputBasicPrice[];
  /** 传入该值会在确认前对结果进行校验 */
  priceType?: CalculatePriceInputBasicPrice;
  /** 输入金额位数，默认2 */
  inputPricePrecision?: number;
};

type PriceFieldValue = {
  /** 基础价格类型 */
  basicPrice: CalculatePriceInputBasicPrice;
  /** 百分比 */
  percentage: number;
  /** 操作符 */
  operator: OperatorTypeEnum;
  /** 固定值 */
  fixedValue: number;
};

const customizeHeaderContent = (
  <Flex
    className="border-t border-solid border-border-secondary px-lg pt-xs text-base font-strong"
    vertical
  >
    <Typography.Text>
      校验到以下数据不支持做批量操作，是否继续？
    </Typography.Text>
    <Typography.Text>
      继续将自动过滤掉下列数据，将剩余数据执行批量操作
    </Typography.Text>
  </Flex>
);

export const EditPrice = (props: Props) => {
  const {
    authId,
    title,
    basePrice: propsBasePrice,
    type = SelectedDimension.按商品,
    distributionType = DistributionTypeEnum.Owned,
    sceneType = GoodsCombineType.普通,
    tableRef,
    filterPriceTypes,
    inputPricePrecision = AMOUNT_DECIMALS,
    modifyPriceType,
  } = props;

  const [form] = Form.useForm<{ price: PriceFieldValue }>();
  const { priceTypes, operator: operatorList } = useMaterialEnums();

  const onBeforeTrigger = () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys?.length) {
      msgInfo(defaultEmptySelectMessage);
      return false;
    }

    form.resetFields();
    return true;
  };

  const priceTypeOptions = useMemo(() => {
    const defaultOptions = priceTypes.filter(
      (r) => r.value !== CalculatePriceInputBasicPrice['成本价'],
    );
    if (!filterPriceTypes?.length) {
      return defaultOptions;
    }
    return defaultOptions.filter((r) => !filterPriceTypes?.includes(r.value));
  }, [filterPriceTypes, priceTypes]);

  const initialValue = useMemo(() => {
    return {
      basicPrice: propsBasePrice,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
    };
  }, [propsBasePrice]);

  const { mutate: mutateBasicGoodsModifyMaterialPrice } = useMutation(
    basicGoodsModifyMaterialPrice,
  );
  const { mutate: mutateBasicGoodsModifyMaterialGradePrice } = useMutation(
    basicGoodsModifyMaterialGradePrice,
  );
  const { mutate: mutateBasicGoodBatchUpdateReferenceCost } = useMutation(
    basicGoodBatchUpdateReferenceCost,
  );
  const { mutate: mutateBasicGoodsBatchUpdatePriceCheck } = useMutation(
    basicGoodsBatchUpdatePriceCheck,
  );

  const handleUpdatePriceCheck = async (
    selectedRowKeys: string[],
    materialAmount: CalMaterialAmount,
  ) => {
    const updateList = selectedRowKeys.map((r) => ({
      id: r,
      ...materialAmount,
    }));

    const res = await mutateBasicGoodsBatchUpdatePriceCheck({
      dimension:
        type === SelectedDimension.按商品
          ? GoodsInfoStatisticsDimension.SPU
          : GoodsInfoStatisticsDimension.SKU,
      type: sceneType,
      updateList,
    });
    return res;
  };

  /** 校验固定成本价，返回undefined表示不需要校验 */
  // const validateCostPrice = (
  //   selectedRows: BasicGoodsPageSkuDTO[],
  //   price: PriceFieldValue,
  // ) => {
  //   const { basicPrice } = price;
  //   switch (basicPrice) {
  //     case CalculatePriceInputBasicPrice.定价: {
  //       // 过滤定价不存在的数据
  //       return selectedRows.reduce<{
  //         validatePassRows: BasicGoodsPageSkuDTO[];
  //         validateFailRows: BasicGoodsPageSkuDTO[];
  //       }>(
  //         (result, selectedRow) => {
  //           const selectPrice = selectedRow?.price
  //             ? Number(selectedRow?.price)
  //             : selectedRow?.price;
  //           const costPrice = calcPriceByBasic({
  //             ...price,
  //             basicPrice: selectPrice,
  //           });
  //           if (isNil(selectPrice) || isNil(costPrice) || costPrice < 0) {
  //             result.validateFailRows.push(selectedRow);
  //           } else {
  //             result.validatePassRows.push(selectedRow);
  //           }
  //           return result;
  //         },
  //         { validatePassRows: [], validateFailRows: [] },
  //       );
  //     }

  //     case CalculatePriceInputBasicPrice.固定值:
  //       return;
  //     default:
  //       return;
  //   }
  // };

  // const handleBeforeOkValidate = (
  //   selectedRows: BasicGoodsPageSkuDTO[],
  //   price: PriceFieldValue,
  // ) => {
  //   if (!priceType) {
  //     return { validatePassRows: selectedRows, validateFailRows: [] };
  //   }
  //   switch (priceType) {
  //     // NOTE:目前只有设置固定成本价才需要
  //     case CalculatePriceInputBasicPrice.成本价: {
  //       const result = validateCostPrice(selectedRows, price);
  //       if (!result) {
  //         // 不需要校验，直接返回
  //         return { validatePassRows: selectedRows, validateFailRows: [] };
  //       }
  //       return result;
  //     }
  //     default:
  //       return { validatePassRows: selectedRows, validateFailRows: [] };
  //   }
  // };

  const handleEditPrice = async (
    validatePassRows: BasicGoodsPageSkuDTO[],
    price: PriceFieldValue,
    closeModal: () => void,
  ) => {
    const { basicPrice, percentage, operator, fixedValue } = price;
    const selectedRowKeys = validatePassRows.map((r) => r.id);
    const materialAmount: CalMaterialAmount = {
      modifyPriceType,
      amountType: basicPrice,
      percent: percentage,
      operator,
      amount: fixedValue,
    };
    const reload = tableRef.current?.reload;

    if (modifyPriceType === CalculatePriceInputBasicPrice.成本价) {
      const res = await handleUpdatePriceCheck(selectedRowKeys, materialAmount);
      const spuIdList =
        type === SelectedDimension.按商品
          ? selectedRowKeys
          : validatePassRows.map((r) => r.goodsId);
      if (res.success) {
        closeModal();
        goodsBatchOperationResult({
          tableId: 'goodsInfoList' + propsBasePrice,
          res,
          reload,
          msgText: ASYNC_API_SUCCESS_TIPS,
          isCombination: sceneType === GoodsCombineType.组合,
          customizeHeaderContent,
          continueCallback: async () => {
            const res = await mutateBasicGoodBatchUpdateReferenceCost({
              spuIdList: spuIdList,
              formula: materialAmount,
            });
            if (res.success) {
              msgInfo(ASYNC_API_SUCCESS_TIPS, MSG_DURATION);
              reload?.();
            }
          },
        });
      }
      return;
    }

    if (type === SelectedDimension.按商品) {
      const res = await handleUpdatePriceCheck(selectedRowKeys, materialAmount);
      if (res.success) {
        closeModal();
        goodsBatchOperationResult({
          tableId: 'goodsInfoList' + propsBasePrice,
          res,
          reload,
          needSkuColumns: sceneType === GoodsCombineType.普通 ? true : false,
          msgText: ASYNC_API_SUCCESS_TIPS,
          isCombination: sceneType === GoodsCombineType.组合,
          customizeHeaderContent,
          continueCallback: async () => {
            const res = await mutateBasicGoodsModifyMaterialPrice({
              ids: selectedRowKeys,
              materialAmount,
              ...(sceneType === GoodsCombineType.组合
                ? {
                    type: GoodsCombineType.组合,
                    distributionType: distributionType,
                  }
                : {}),
            });
            if (res.success) {
              msgInfo(ASYNC_API_SUCCESS_TIPS, MSG_DURATION);
              reload?.();
            }
          },
        });
      }
    } else {
      const res = await handleUpdatePriceCheck(selectedRowKeys, materialAmount);
      if (res.success) {
        closeModal();
        goodsBatchOperationResult({
          tableId: 'goodsInfoList' + propsBasePrice,
          res,
          reload,
          msgText: ASYNC_API_SUCCESS_TIPS,
          isCombination: sceneType === GoodsCombineType.组合,
          needSkuColumns: sceneType === GoodsCombineType.普通 ? true : false,
          customizeHeaderContent,
          continueCallback: async () => {
            const res = await mutateBasicGoodsModifyMaterialGradePrice({
              ids: selectedRowKeys,
              materialAmount,
            });
            if (res.success) {
              msgInfo(ASYNC_API_SUCCESS_TIPS, MSG_DURATION);
              reload?.();
            }
          },
        });
      }
    }
  };

  const onOk = (closeModal: () => void) => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;

    if (selectedRows?.length) {
      const { price } = form.getFieldsValue();
      // const { validatePassRows } = handleBeforeOkValidate(
      //   selectedRows as BasicGoodsPageSkuDTO[],
      //   price,
      // );
      void handleEditPrice(
        selectedRows as BasicGoodsPageSkuDTO[],
        price,
        closeModal,
      );
      // if (validateFailRows.length && priceType) {
      //   modalInstance?.confirm({
      //     icon: null,
      //     title: '提示',
      //     width: '800px',
      //     centered: true,
      //     okText: '过滤并保存',
      //     content: (
      //       <EditPriceValidateModalContent
      //         priceTypeText="固定成本价"
      //         priceType={priceType}
      //         type={type}
      //         validateFailRows={validateFailRows}
      //       />
      //     ),
      //     onOk: () => {
      //       void handleEditPrice(validatePassRows, price, closeModal);
      //     },
      //   });
      // } else {
      //   void handleEditPrice(validatePassRows, price, closeModal);
      // }
    }
  };

  return (
    <Modal
      type="edit"
      size="m"
      title={`修改${title}`}
      trigger={
        <Typography.Text authId={authId}>{`修改${title}`}</Typography.Text>
      }
      onBeforeTrigger={onBeforeTrigger}
      onOk={onOk}
    >
      <Form form={form} enableUnsavedWarning={false}>
        <Form.Item label={`${title}=`} name="price" initialValue={initialValue}>
          <CalculatePriceInput
            priceTypeOptions={priceTypeOptions}
            calculateOptions={operatorList}
            inputPricePrecision={inputPricePrecision}
          />
        </Form.Item>
      </Form>
      <Typography.Text className="text-description">
        注：最终价格会自动四舍五入，保留{inputPricePrecision}位小数
      </Typography.Text>
    </Modal>
  );
};
