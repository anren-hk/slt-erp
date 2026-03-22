import { Form, message, Modal, msgInfo, Typography } from '@slt/base-ui';
import { CalculatePriceInput } from './CalculatePriceInput';
import { useMemo } from 'react';
import { useGoodsStoreInfoContext } from '../context/PageContext';
import type { GoodsStoreInfoType } from '../type';
import { useMutation } from '@slt/net-query';
import {
  basicDistributionModifyMaterialPrice,
  basicDistributionModifyMaterialPriceSku,
  type CalMaterialAmount,
} from '@slt/services';
import { useMaterialEnums } from '../hooks/useMaterialEnums';
import { goodsStoreInfoBatchOperationResult } from '@/utils/goods';
import { defaultEmptySelectMessage } from '@slt/utils';

interface Props {
  authId: string;
  title: string;
  basePrice: number;
  type: GoodsStoreInfoType;
}

export const EditPrice = (props: Props) => {
  const { authId, title, basePrice: propsBasePrice, type } = props;

  const [form] = Form.useForm<any>();

  const { tableRef } = useGoodsStoreInfoContext();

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

  const initialValue = useMemo(() => {
    return {
      basicPrice: propsBasePrice,
      percentage: 100,
      operator: 1,
      fixedValue: 0,
    };
  }, [propsBasePrice]);

  const { mutate: modifyMaterialPrice } = useMutation(
    basicDistributionModifyMaterialPrice,
  );
  const { mutate: modifyMaterialPriceSku } = useMutation(
    basicDistributionModifyMaterialPriceSku,
  );

  const onOk = async (cb: () => void) => {
    const selectedRowKeys = tableRef.current?.getSelectedRows().selectedRowKeys;

    if (selectedRowKeys?.length) {
      const { price } = form.getFieldsValue();
      const { basicPrice, percentage, operator, fixedValue } = price;

      const materialAmount: CalMaterialAmount = {
        modifyPriceType: propsBasePrice,
        amountType: basicPrice,
        percent: percentage,
        operator,
        amount: fixedValue,
      };
      const reload = tableRef.current?.reload;

      if (type === 'material') {
        const res = await modifyMaterialPrice({
          ids: selectedRowKeys,
          materialAmount,
        });

        if (res.success && res.data) {
          cb();
          goodsStoreInfoBatchOperationResult({
            tableId: 'goodsStoreInfo' + propsBasePrice,
            res,
            reload,
          });
        }
      } else {
        const res = await modifyMaterialPriceSku({
          ids: selectedRowKeys,
          materialAmount,
        });

        if (res.success && res.data) {
          cb();
          goodsStoreInfoBatchOperationResult({
            tableId: 'goodsStoreInfo' + propsBasePrice,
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
