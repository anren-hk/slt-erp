import { useMemo } from 'react';
import { Alert, Modal, Table } from '@slt/base-ui';
import { useShopAuthExpiredRemind } from './useShopAuthExpiredRemind';
import { getColumns } from './columns';

/**店铺授权过期提醒 */
export const ShopAuthExpiredRemindModal = () => {
  const {
    visible,
    dataSource,
    onCloseModal,
    handleOrderService,
    handleReAuth,
    handleCancelRemind,
  } = useShopAuthExpiredRemind();

  const columns = useMemo(
    () =>
      getColumns({
        handleOrderService,
        handleReAuth,
        handleCancelRemind,
      }),
    [handleCancelRemind, handleOrderService, handleReAuth],
  );

  return visible ? (
    <Modal
      type="edit"
      size="xl"
      title="店铺授权过期提醒"
      destroyOnClose
      open={visible}
      onCancel={onCloseModal}
      footer={false}
    >
      <Alert
        className="mb-sm"
        type="warning"
        showIcon
        message={
          <>
            <div>
              店铺授权过期后将不能同步商品、订单、售后单等数据，也不能上传发货和获取电子面单;
            </div>
            <div>
              淘宝、抖音等平台授权需要先去服务市场订购服务，服务订购成功后再点击【重新授权】
            </div>
          </>
        }
      />
      <Table
        id="1745573987"
        columns={columns}
        dataSource={dataSource}
        scroll={{
          y: 300,
        }}
        pagination={false}
      />
    </Modal>
  ) : null;
};
