import { useMemo } from 'react';
import { Form, message, Modal, Typography } from '@slt/base-ui';
import { CalculatePriceInput } from './CalculatePriceInput';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import { DistributionLevel } from '@slt/utils';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionModifyMaterialGradePrice,
  basicDistributionModifyMaterialGradePriceSku,
} from '@slt/services';
import type { GoodsStoreInfoType } from '../type';
import { useMaterialEnums } from '../hooks/useMaterialEnums';
import { goodsStoreInfoBatchOperationResult } from '@/utils/goods';
import { CalculatePriceOtherBasicPrice } from '@slt/biz-ui';

interface Props {
  type: GoodsStoreInfoType;
  authId: string;
}

export const LevelDistributionPrice = (props: Props) => {
  const { type, authId } = props;

  const [form] = Form.useForm<any>();

  const { priceTypes, operator: operatorList } = useMaterialEnums();

  const initialValue = useMemo(() => {
    return {
      basicPrice: 1,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
    };
  }, []);

  const { tableRef } = useGoodsStoreInfoContext();

  const onBeforeTrigger = () => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;
    if (!selectedRowKeys?.length) {
      message.info('请先勾选数据');
      return false;
    }

    form.resetFields();

    return true;
  };

  const { mutate: modifyMaterialGradePrice } = useMutation(
    basicDistributionModifyMaterialGradePrice,
  );

  const { mutate: modifyMaterialGradePriceSku } = useMutation(
    basicDistributionModifyMaterialGradePriceSku,
  );

  const onOk = async (cb: () => void) => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;

    if (selectedRowKeys?.length) {
      const { L1, L2, L3, L4, L5 } = form.getFieldsValue();

      const extensions = [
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

      if (type === 'material') {
        const res = await modifyMaterialGradePrice({
          ids: selectedRowKeys,
          extensions,
        });

        if (res.success && res.data) {
          cb();
          goodsStoreInfoBatchOperationResult({
            tableId:
              'goodsStoreInfo' + CalculatePriceOtherBasicPrice['1到5级分销价'],
            res,
            reload,
          });
        }
      } else {
        const res = await modifyMaterialGradePriceSku({
          ids: selectedRowKeys,
          extensions,
        });

        if (res.success && res.data) {
          cb();
          goodsStoreInfoBatchOperationResult({
            tableId:
              'goodsStoreInfo' + CalculatePriceOtherBasicPrice['1到5级分销价'],
            res,
            reload,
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
            priceTypes={priceTypes}
            operatorList={operatorList}
          />
        </Form.Item>
        <Form.Item
          label="2级分销价="
          name={DistributionLevel.L2}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypes={priceTypes}
            operatorList={operatorList}
          />
        </Form.Item>
        <Form.Item
          label="3级分销价="
          name={DistributionLevel.L3}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypes={priceTypes}
            operatorList={operatorList}
          />
        </Form.Item>
        <Form.Item
          label="4级分销价="
          name={DistributionLevel.L4}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypes={priceTypes}
            operatorList={operatorList}
          />
        </Form.Item>
        <Form.Item
          label="5级分销价="
          name={DistributionLevel.L5}
          initialValue={initialValue}
        >
          <CalculatePriceInput
            priceTypes={priceTypes}
            operatorList={operatorList}
          />
        </Form.Item>
      </Form>
      <Typography.Text className="text-description">
        注：最终价格会自动四舍五入，保留2位小数
      </Typography.Text>
    </Modal>
  );
};
