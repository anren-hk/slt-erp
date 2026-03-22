/*
 * @description: 批量修改固定成本价
 */
import React, { useState, useMemo } from 'react';
import { Form, Typography, Modal, Radio, msgInfo, Flex } from '@slt/base-ui';
import { useMaterialEnums } from '@/pages/goodsStoreInfo/hooks/useMaterialEnums';
import {
  CalculatePriceInput,
  CalculatePriceInputBasicPrice,
  CalculatePriceInputBasicPriceAll,
} from '@slt/biz-ui';
import type { CalculatePrice } from '@slt/biz-ui';
import { type BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import {
  CombinationGoodsPriceSource,
  basicGoodBatchUpdateReferenceCost,
  basicGoodsBatchUpdatePriceCheck,
  type BasicGoodBatchUpdateReferenceCostParams,
  type BatchOperationResultVO,
  type CalMaterialAmount,
} from '@slt/services';
import {
  GoodsCombineType,
  DistributionTypeEnum,
  enumToOptions,
  GoodsInfoStatisticsDimension,
  ASYNC_API_SUCCESS_TIPS,
} from '@slt/utils';
import { useMutation, type NetQueryDataType } from '@slt/net-query';
import { goodsBatchOperationResult } from '@/utils/goods';

// 定义表单值的接口
interface FormValues {
  priceFormula?: CalculatePrice;
}

// 定义过滤项的接口
interface FilteredItem {
  id: string;
  code: string;
  name: string;
  imageUrl?: string;
}

// 定义响应数据的接口
interface ResponseData {
  emptyResults: FilteredItem[];
}

type Props = {
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  /** 分销类型：'ownCombination' 自有，'distributionCombination' 分销 */
  activeKey: string;
};

const customizeHeaderContent = (
  <Flex
    className="border-t border-solid border-border-secondary px-lg py-xs text-base font-strong"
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

const MSG_DURATION = 5;

const BatchUpdateFixedCost: React.FC<Props> = (props: Props) => {
  const { tableRef, activeKey } = props;
  const { operator: operatorList } = useMaterialEnums();
  const [form] = Form.useForm<FormValues>();
  const isOwnCombination = activeKey === 'ownCombination';
  const [costMethod, setCostMethod] = useState<'detail' | 'manual'>(
    isOwnCombination ? 'detail' : 'manual',
  );
  const { mutate: mutateBasicGoodsCombinationModifyMaterialPrice, isMutating } =
    useMutation(basicGoodBatchUpdateReferenceCost);
  const { mutate: mutateBasicGoodsBatchUpdatePriceCheck } = useMutation(
    basicGoodsBatchUpdatePriceCheck,
  );

  const handleInit = () => {
    form.resetFields();
    const selectedRowKeys =
      tableRef?.current?.getSelectedRows()?.selectedRowKeys || [];
    if (selectedRowKeys?.length === 0) {
      msgInfo('请先勾选数据');
      return false;
    }

    setCostMethod(isOwnCombination ? 'detail' : 'manual');
    return true;
  };

  const handleUpdatePriceCheck = async (
    selectedRowKeys: string[],
    materialAmount: CalMaterialAmount,
  ) => {
    const updateList = selectedRowKeys.map((r) => ({
      id: r,
      ...materialAmount,
    }));

    const res = await mutateBasicGoodsBatchUpdatePriceCheck({
      // 组合品固定传1
      dimension: GoodsInfoStatisticsDimension.SPU,
      type: GoodsCombineType.组合,
      updateList,
    });
    return res;
  };

  const handleCheckResult = ({
    close,
    res,
    requestParams,
  }: {
    close: () => void;
    res: NetQueryDataType<BatchOperationResultVO>;
    requestParams: BasicGoodBatchUpdateReferenceCostParams;
  }) => {
    // 关闭弹窗
    close();
    goodsBatchOperationResult({
      tableId: 'combinationGoods' + CalculatePriceInputBasicPriceAll.成本价,
      res,
      reload: () => tableRef.current?.reload(),
      msgText: ASYNC_API_SUCCESS_TIPS,
      isCombination: true,
      customizeHeaderContent,
      continueCallback: async () => {
        const res =
          await mutateBasicGoodsCombinationModifyMaterialPrice(requestParams);
        if (res.success) {
          msgInfo(ASYNC_API_SUCCESS_TIPS, MSG_DURATION);
          tableRef.current?.reload();
        }
      },
    });
  };

  const handleSubmit = async (cb: () => void) => {
    try {
      const values = await form.validateFields();
      const params: Record<string, any> = {};
      // 处理固定成本价的取值方式

      if (
        (costMethod === 'manual' && values.priceFormula) ||
        (!isOwnCombination && values.priceFormula)
      ) {
        params.amountType = values.priceFormula.basicPrice;
        params.operator = values.priceFormula.operator;
        params.percent = values.priceFormula.percentage;
        params.amount = values.priceFormula.fixedValue;
        params.modifyPriceType = CalculatePriceInputBasicPriceAll.成本价;
      }

      // 获取选中的行
      const selectedRowKeys =
        tableRef?.current?.getSelectedRows()?.selectedRowKeys || [];
      if (selectedRowKeys.length === 0) {
        msgInfo('请先勾选数据');
        return;
      }

      const requestParams: BasicGoodBatchUpdateReferenceCostParams = {
        filterContinue: true,
        formula:
          Object.keys(params).length > 0
            ? (params as CalMaterialAmount)
            : undefined,
        spuIdList: selectedRowKeys,
        type: GoodsCombineType.组合,
        distributionType: isOwnCombination
          ? DistributionTypeEnum.Owned
          : DistributionTypeEnum.Distribution,
        referenceCostSource:
          costMethod === 'manual'
            ? CombinationGoodsPriceSource.手动
            : CombinationGoodsPriceSource.明细,
      };

      if (costMethod === 'manual') {
        const materialAmount = {
          amountType: values.priceFormula?.basicPrice,
          operator: values.priceFormula?.operator,
          percent: values.priceFormula?.percentage,
          amount: values.priceFormula?.fixedValue,
          modifyPriceType: CalculatePriceInputBasicPriceAll.成本价,
        };
        const res = await handleUpdatePriceCheck(
          selectedRowKeys,
          materialAmount as CalMaterialAmount,
        );

        if (res.success) {
          handleCheckResult({
            close: cb,
            res,
            requestParams,
          });
        }
        return;
      }

      // 取明细固定成本
      const response = await mutateBasicGoodsCombinationModifyMaterialPrice({
        ...requestParams,
        filterContinue: false,
      });

      if (response.success) {
        handleCheckResult({
          close: cb,
          res: response,
          requestParams,
        });
        return true;
      }
      return false;
    } catch (error) {
      console.error('表单验证失败', error);
      return false;
    }
  };

  const initialValue = useMemo(() => {
    return {
      basicPrice: CalculatePriceInputBasicPrice.定价,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
    };
  }, []);

  return (
    <>
      <Modal
        title="修改固定成本价"
        type="edit"
        size="m"
        trigger={<Typography.Text authId="793">修改固定成本价</Typography.Text>}
        onBeforeTrigger={handleInit}
        onOk={handleSubmit}
        confirmLoading={isMutating}
      >
        <Form
          form={form}
          layout="horizontal"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          enableUnsavedWarning={false}
        >
          {isOwnCombination ? (
            <Form.Item label="取值方式">
              <Radio.Group
                value={costMethod}
                onChange={(e) => setCostMethod(e.target.value)}
              >
                <Radio value="detail">取明细固定成本</Radio>
                <Radio value="manual">手动录入</Radio>
              </Radio.Group>
            </Form.Item>
          ) : null}
          {costMethod === 'detail' ? (
            <Typography.Text type="secondary" style={{ marginLeft: '24%' }}>
              取组合明细固定成本价*数量之和，如果明细固定成本变化组合跟随变化
            </Typography.Text>
          ) : null}
          {!isOwnCombination || costMethod === 'manual' ? (
            <>
              <Form.Item
                label="固定成本价"
                name="priceFormula"
                initialValue={initialValue}
              >
                <CalculatePriceInput
                  priceTypeOptions={enumToOptions(
                    CalculatePriceInputBasicPrice,
                  ).filter(
                    (r) =>
                      r.value !== CalculatePriceInputBasicPrice['成本价'] &&
                      r.value !== CalculatePriceInputBasicPrice['分销价'],
                  )}
                  calculateOptions={operatorList}
                  inputPricePrecision={4}
                />
              </Form.Item>
              <Typography.Text type="secondary" style={{ marginLeft: '24%' }}>
                注：最终价格会自动四舍五入，保留4位小数
              </Typography.Text>
            </>
          ) : null}
        </Form>
      </Modal>
    </>
  );
};

export default BatchUpdateFixedCost;
