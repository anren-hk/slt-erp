import {
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  Tabs,
  Typography,
} from '@slt/base-ui';
import { useCallback, useRef, useState } from 'react';
import { SpecifyByOrder } from './components/SpecifyByOrder';
import { useSpecifySupplier } from './useSpecifySupplier';
import {
  SpecifyByGoods,
  type SpecifyByGoodsRef,
} from './components/SpecifyByGoods';
import type { OmsSaleOrderPointMerchantParams } from '@slt/services';

export const SpecifySupplier = () => {
  const [activeKey, setActiveKey] = useState<'1' | '2'>('1');
  const [form] = Form.useForm();

  const {
    specifySupplierRequest,
    loading,
    selectedOrdersIds,
    merchantDetails,
    onReload,
    handleBeforeTrigger,
  } = useSpecifySupplier();

  const specifyByGoodsRef = useRef<SpecifyByGoodsRef | undefined>(undefined);

  const handleOk = useCallback(
    async (closeModal: () => void) => {
      let params: OmsSaleOrderPointMerchantParams = {
        type: activeKey,
        saleOrderIds: selectedOrdersIds,
      };

      if (activeKey === '1') {
        const { merchantId, enableAutoAddDistributionSpu } =
          form.getFieldsValue();
        params = {
          ...params,
          merchantId,
          enableAutoAddDistributionSpu,
        };
      } else if (activeKey === '2') {
        const { dataSource, enableAutoAddDistributionStrategy } =
          specifyByGoodsRef?.current?.getSpecifyByGoodsData?.() ?? {};

        const merchantDetails = dataSource?.map((item) => ({
          skuNo: item.skuNo,
          pointedMerchantId: item.pointedMerchantId,
          selfDelivery: item.selfDelivery || false,
          goodsNum: item.goodsNum,
        }));

        // 校验
        if (
          merchantDetails.some(
            (item) => !item.pointedMerchantId && !item.selfDelivery,
          )
        ) {
          msgWarn('自己发货或指定供应商请至少选择1项');
          return;
        }

        params = {
          ...params,
          merchantDetails,
          enableAutoAddDistributionStrategy,
        };
      }

      const res = await specifySupplierRequest(params);
      if (res.success) {
        msgSuccess('指定供货商成功');
        closeModal();
        onReload();
      }
    },
    [activeKey, selectedOrdersIds, specifySupplierRequest, form, onReload],
  );

  return (
    <Modal
      size="l"
      type="edit"
      title="指定供货商发货"
      trigger={<Typography.Link>指定供货商发货</Typography.Link>}
      onOk={handleOk}
      onBeforeTrigger={handleBeforeTrigger}
      afterClose={() => {
        form.resetFields();
        specifyByGoodsRef.current?.reset();
      }}
      okButtonProps={{ loading }}
    >
      <Tabs
        activeKey={activeKey}
        onChange={(key) => setActiveKey(key)}
        items={[
          {
            label: '按订单指定',
            key: '1',
            children: <SpecifyByOrder form={form} />,
          },
          {
            label: '按商品指定',
            key: '2',
            children: (
              <SpecifyByGoods
                ref={specifyByGoodsRef}
                saleOrderDetailVoList={merchantDetails}
              />
            ),
          },
        ]}
      />
    </Modal>
  );
};
