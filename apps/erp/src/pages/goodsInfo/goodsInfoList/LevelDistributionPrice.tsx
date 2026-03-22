import { useMemo } from 'react';
import { Flex, Form, message, Modal, msgInfo, Typography } from '@slt/base-ui';

import {
  ASYNC_API_SUCCESS_TIPS,
  DistributionLevel,
  GoodsCombineType,
  DistributionTypeEnum,
  defaultEmptySelectMessage,
  GoodsInfoStatisticsDimension,
} from '@slt/utils';
import { useMutation } from '@slt/net-query';
import {
  basicGoodsBatchUpdatePriceCheck,
  basicGoodsModifyMaterialGradePriceSku,
  basicGoodsModifyOneToFourMaterialPrice,
  type BasicGoodsPageSkuDTO,
  type CalMaterialAmount,
  type GoodsBatchUpdateInfo,
} from '@slt/services';

import { MSG_DURATION, SelectedDimension } from '../constants';
import { useMaterialEnums } from '@/pages/goodsStoreInfo/hooks/useMaterialEnums';
import {
  CalculatePriceOtherBasicPrice,
  CalculatePriceInput,
  CalculatePriceInputBasicPrice,
  type BizTableRef,
} from '@slt/biz-ui';
import { goodsBatchOperationResult } from '@/utils/goods';

type Props = {
  authId: string;
  type: SelectedDimension;
  tableRef: React.RefObject<BizTableRef<BasicGoodsPageSkuDTO>>;
  sceneType?: GoodsCombineType;
  distributionType?: DistributionTypeEnum;
  filterPriceTypes?: CalculatePriceInputBasicPrice[];
};

type LevelMaterialAmountType = Omit<CalMaterialAmount, 'modifyPriceType'> & {
  modifyPriceType?: number;
  extensionKey: DistributionLevel;
};

type ExtensionsType = {
  extensionKey: DistributionLevel;
  calMaterialAmount: Omit<LevelMaterialAmountType, 'extensionKey'>;
};

type LevelValueType = {
  basicPrice: number;
  percentage: number;
  operator: number;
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

export const LevelDistributionPrice = (props: Props) => {
  const {
    type = SelectedDimension.按商品,
    authId,
    tableRef,
    sceneType = GoodsCombineType.普通,
    distributionType = DistributionTypeEnum.Owned,
    filterPriceTypes,
  } = props;

  const [form] = Form.useForm<{
    L1: LevelValueType;
    L2: LevelValueType;
    L3: LevelValueType;
    L4: LevelValueType;
    L5: LevelValueType;
  }>();

  const { priceTypes, operator: operatorList } = useMaterialEnums();

  /** 商品信息 修改1-5级分销价 公式不展示成本价 */
  const priceTypeOptions = useMemo(() => {
    const defaultOptions = priceTypes.filter(
      (r) => r.value !== CalculatePriceInputBasicPrice['成本价'],
    );
    if (!filterPriceTypes?.length) {
      return defaultOptions;
    }
    return defaultOptions.filter((r) => !filterPriceTypes?.includes(r.value));
  }, [priceTypes, filterPriceTypes]);

  const initialValue = useMemo(() => {
    return {
      basicPrice: 1,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
    };
  }, []);

  const onBeforeTrigger = () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys?.length) {
      msgInfo(defaultEmptySelectMessage);
      return false;
    }

    form.resetFields();

    return true;
  };

  const { mutate: mutateBasicGoodsModifyMaterialPrice } = useMutation(
    basicGoodsModifyOneToFourMaterialPrice,
  );
  const { mutate: mutateBasicGoodsModifyMaterialGradePrice } = useMutation(
    basicGoodsModifyMaterialGradePriceSku,
  );
  const { mutate: mutateBasicGoodsBatchUpdatePriceCheck } = useMutation(
    basicGoodsBatchUpdatePriceCheck,
  );

  const handleUpdatePriceCheck = async (
    selectedRowKeys: string[],
    extensions: ExtensionsType[],
  ) => {
    const updateList: GoodsBatchUpdateInfo[] = [];
    selectedRowKeys.forEach((r) => {
      extensions.forEach((item) => {
        const { extensionKey, calMaterialAmount } = item;
        updateList.push({
          id: r,
          extensionKey,
          modifyPriceType: CalculatePriceOtherBasicPrice['1到5级分销价'],
          ...calMaterialAmount,
        });
      });
    });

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

  const onOk = async (cb: () => void) => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;

    if (selectedRowKeys?.length) {
      const { L1, L2, L3, L4, L5 } = form.getFieldsValue();

      const extensions: ExtensionsType[] = [
        {
          extensionKey: DistributionLevel.L1,
          calMaterialAmount: {
            amountType: L1.basicPrice,
            percent: L1.percentage,
            operator: L1.operator,
            amount: L1.fixedValue,
          },
        },
        {
          extensionKey: DistributionLevel.L2,
          calMaterialAmount: {
            amountType: L2.basicPrice,
            percent: L2.percentage,
            operator: L2.operator,
            amount: L2.fixedValue,
          },
        },
        {
          extensionKey: DistributionLevel.L3,
          calMaterialAmount: {
            amountType: L3.basicPrice,
            percent: L3.percentage,
            operator: L3.operator,
            amount: L3.fixedValue,
          },
        },
        {
          extensionKey: DistributionLevel.L4,
          calMaterialAmount: {
            amountType: L4.basicPrice,
            percent: L4.percentage,
            operator: L4.operator,
            amount: L4.fixedValue,
          },
        },
        {
          extensionKey: DistributionLevel.L5,
          calMaterialAmount: {
            amountType: L5.basicPrice,
            percent: L5.percentage,
            operator: L5.operator,
            amount: L5.fixedValue,
          },
        },
      ];
      const reload = tableRef.current?.reload;
      if (type === SelectedDimension.按商品) {
        const res = await handleUpdatePriceCheck(selectedRowKeys, extensions);
        if (res.success) {
          cb();
          goodsBatchOperationResult({
            tableId:
              'goodsInfoList' + CalculatePriceOtherBasicPrice['1到5级分销价'],
            res,
            reload,
            msgText: ASYNC_API_SUCCESS_TIPS,
            needSkuColumns: sceneType === GoodsCombineType.普通 ? true : false,
            isCombination: sceneType === GoodsCombineType.组合,
            customizeHeaderContent,
            continueCallback: async () => {
              const res = await mutateBasicGoodsModifyMaterialPrice({
                ids: selectedRowKeys,
                extensions,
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
        const res = await handleUpdatePriceCheck(selectedRowKeys, extensions);

        if (res.success) {
          cb();
          goodsBatchOperationResult({
            tableId:
              'goodsInfoList' + CalculatePriceOtherBasicPrice['1到5级分销价'],
            res,
            reload,
            msgText: ASYNC_API_SUCCESS_TIPS,
            needSkuColumns: sceneType === GoodsCombineType.普通 ? true : false,
            isCombination: sceneType === GoodsCombineType.组合,
            continueCallback: async () => {
              const res = await mutateBasicGoodsModifyMaterialGradePrice({
                ids: selectedRowKeys,
                extensions,
              });
              if (res.success) {
                msgInfo(ASYNC_API_SUCCESS_TIPS, MSG_DURATION);
                reload?.();
              }
            },
          });
        }
      }
    }
  };

  return (
    <Modal
      type="edit"
      size="m"
      title="修改1~5级分销价"
      trigger={
        <Typography.Text authId={authId}>修改1~5级分销价</Typography.Text>
      }
      onBeforeTrigger={onBeforeTrigger}
      onOk={onOk}
    >
      <Form form={form} enableUnsavedWarning={false}>
        <Form.Item
          label="1级分销价="
          name={DistributionLevel.L1}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypeOptions={priceTypeOptions}
            calculateOptions={operatorList}
          />
        </Form.Item>
        <Form.Item
          label="2级分销价="
          name={DistributionLevel.L2}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypeOptions={priceTypeOptions}
            calculateOptions={operatorList}
          />
        </Form.Item>
        <Form.Item
          label="3级分销价="
          name={DistributionLevel.L3}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypeOptions={priceTypeOptions}
            calculateOptions={operatorList}
          />
        </Form.Item>
        <Form.Item
          label="4级分销价="
          name={DistributionLevel.L4}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypeOptions={priceTypeOptions}
            calculateOptions={operatorList}
          />
        </Form.Item>
        <Form.Item
          label="5级分销价="
          name={DistributionLevel.L5}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypeOptions={priceTypeOptions}
            calculateOptions={operatorList}
          />
        </Form.Item>
      </Form>
      <Typography.Text className="text-description">
        注：最终价格会自动四舍五入，保留2位小数
      </Typography.Text>
    </Modal>
  );
};
