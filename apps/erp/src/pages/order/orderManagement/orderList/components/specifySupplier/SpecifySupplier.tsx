import { useCallback, useRef, useState } from 'react';
import { Form, Modal, Tabs, Typography } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import { SpecifyByOrder } from './components/SpecifyByOrder';
import { useSpecifySupplier } from './useSpecifySupplier';
import { type SpecifyByGoodsRef } from './components/SpecifyByGoods';
import type { OmsSaleOrderPointMerchantParams } from '@slt/services';

export const SpecifySupplier = () => {
  const [activeKey, setActiveKey] = useState<string>('1');
  const [form] = Form.useForm<{
    merchantId: string;
  }>();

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
        const values = await form.validateFields();
        const { merchantId } = values;
        params = {
          ...params,
          merchantId,
        };
      }
      // else if (activeKey === '2') {
      //   const { dataSource, enableAutoAddDistributionStrategy } =
      //     specifyByGoodsRef?.current?.getSpecifyByGoodsData?.() ?? {};

      //   const merchantDetails = dataSource?.map((item) => ({
      //     skuNo: item.skuNo,
      //     pointedMerchantId: item.pointedMerchantId,
      //     selfDelivery: item.selfDelivery || false,
      //     goodsNum: item.goodsNum,
      //   }));

      //   // 校验
      //   if (
      //     merchantDetails.some(
      //       (item) => !item.pointedMerchantId && !item.selfDelivery,
      //     )
      //   ) {
      //     msgWarn('自己发货或指定供应商请至少选择1项');
      //     return;
      //   }

      //   params = {
      //     ...params,
      //     merchantDetails,
      //     enableAutoAddDistributionStrategy,
      //   };
      // }

      const res = await specifySupplierRequest(params);
      if (res.success) {
        closeModal();
        batchOperationConfirm({
          response: res,
          tableId: 'batchOperateResultList',
          copyKey: 'key',
          reload: onReload,
          getTableColumns: () => [
            {
              title: '订单号',
              key: 'key',
              dataIndex: 'key',
              width: 100,
            },
            {
              title: '失败原因',
              key: 'failReason',
              dataIndex: 'failReason',
              width: 100,
            },
          ],
        });
      }
    },
    [activeKey, selectedOrdersIds, specifySupplierRequest, form, onReload],
  );

  return (
    <Modal
      size="l"
      type="edit"
      title="指定供货商发货"
      trigger={<Typography.Link authId="2062">指定供货商发货</Typography.Link>}
      destroyOnClose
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
          // {
          //   label: '按商品指定',
          //   key: '2',
          //   children: (
          //     <SpecifyByGoods
          //       ref={specifyByGoodsRef}
          //       saleOrderDetailVoList={merchantDetails}
          //     />
          //   ),
          // },
        ]}
      />
    </Modal>
  );
};
