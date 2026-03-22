import React, { useMemo, useCallback, useState } from 'react';
import {
  Modal,
  Button,
  Typography,
  Flex,
  msgWarn,
  InfoCircleFilled,
  Tooltip,
} from '@slt/base-ui';
import type { ConfirmReceiveProps } from './types';
import { ReturnedStatus } from '@/pages/afterSaleOrderManagement/afterSaleOrderDetail/type';
import type { CommonRecord } from '@slt/base-utils';
import { hasOverlap } from '@slt/base-utils';
import { omsAfterSalesBillConfirmReceiveGoods } from '@slt/services';
import { useMutation } from '@slt/net-query';
import { batchOperationConfirm } from '@slt/biz-ui';

const { Paragraph, Text, Link } = Typography;

const ConfirmReceive: React.FC<ConfirmReceiveProps> = ({
  tableRef = null,
  authId,
}) => {
  // 选中的售后单
  const [selectedRows, setSelectedRows] = useState<CommonRecord[]>([]);
  const { mutate: confirmReceive, isMutating: confirmReceiveLoading } =
    useMutation(omsAfterSalesBillConfirmReceiveGoods);
  const handleBeforeTrigger = useCallback(() => {
    const rows = tableRef?.current?.getSelectedRows?.()?.selectedRows || [];
    if (!rows || rows.length === 0) {
      msgWarn('请选择订单');
      return false;
    }

    const rowStatus = rows.map((item: CommonRecord) => item.returnStatus);
    if (!hasOverlap([ReturnedStatus.SellerNotGoods], rowStatus)) {
      msgWarn('您选中的订单不是【未收货】状态，请重新选择');
      return false;
    }

    setSelectedRows(rows);
    return true;
  }, [tableRef]);

  // 云仓售后单
  const selectedRowCloudWarehouseAfterSaleOrder = useMemo(
    () => selectedRows.filter((item) => item.cloudWarehouseAfterSaleOrderFlag),
    [selectedRows],
  );
  //非云仓售后单
  const selectedRowNonCloudWarehouseAfterSaleOrder = useMemo(
    () => selectedRows.filter((item) => !item.cloudWarehouseAfterSaleOrderFlag),
    [selectedRows],
  );

  const DescriptionNode = useMemo(
    () => (
      <>
        <Paragraph className="mb-0">
          即将对符合条件数据进行确认收货操作，确定吗?
        </Paragraph>
        <Paragraph className="mb-0">确认收货后库存将会增加</Paragraph>
        {selectedRowCloudWarehouseAfterSaleOrder.length > 0 ? (
          <>
            <Paragraph className="mt-2 font-bold mb-0">
              本次勾选包含以下云仓售后单
            </Paragraph>
            <Flex
              vertical
              className="mt-2 border-text-quaternary bg-gray-50 max-h-[100px] overflow-y-auto rounded border p-base"
            >
              {selectedRowCloudWarehouseAfterSaleOrder.map((item) => (
                <Text key={item.id} copyable={{ text: item.id }}>
                  {item.id}
                </Text>
              ))}
            </Flex>
          </>
        ) : null}
      </>
    ),
    [selectedRowCloudWarehouseAfterSaleOrder],
  );

  const handleOk = useCallback(
    async (close: () => void, isNotCloudWarehouse?: boolean) => {
      const list = isNotCloudWarehouse
        ? selectedRowNonCloudWarehouseAfterSaleOrder
        : selectedRows;
      const response = await confirmReceive({
        afterSaleOrderIdList: list.map((item) => item.id),
      });
      if (response.success) {
        batchOperationConfirm({
          response: response,
          tableId: 'originalOrder',
          copyKey: 'key',
          reload: tableRef?.current?.reload,
          getTableColumns: () => [
            {
              title: '售后订单号',
              key: 'key',
              dataIndex: 'key',
              width: '40%',
            },
            {
              title: '失败原因',
              key: 'failReason',
              dataIndex: 'failReason',
              width: '50%',
            },
          ],
        });
        close();
      }
    },
    [
      selectedRows,
      selectedRowNonCloudWarehouseAfterSaleOrder,
      confirmReceive,
      tableRef,
    ],
  );

  const renderFooter = useCallback(
    (close: () => void) => {
      if (selectedRowCloudWarehouseAfterSaleOrder.length > 0) {
        return (
          <Flex justify="end" gap={8}>
            <Button
              loading={confirmReceiveLoading}
              onClick={() => handleOk(close, true)}
            >
              非云仓单收货
              <Tooltip
                className="!text-blue-6"
                title="所勾选的云仓售后单不收货，勾选的其他售后单执行收货操作"
              >
                <InfoCircleFilled />
              </Tooltip>
            </Button>
            <Button
              type="primary"
              loading={confirmReceiveLoading}
              onClick={() => handleOk(close)}
            >
              全部确认收货
            </Button>
            <Button onClick={close}>取消</Button>
          </Flex>
        );
      }
      return (
        <Flex justify="end" gap={8}>
          <Button onClick={close}>取消</Button>
          <Button
            type="primary"
            loading={confirmReceiveLoading}
            onClick={() => handleOk(close)}
          >
            确认
          </Button>
        </Flex>
      );
    },
    [
      selectedRowCloudWarehouseAfterSaleOrder.length,
      handleOk,
      confirmReceiveLoading,
    ],
  );

  return (
    <Modal
      type="edit"
      title="确认收货"
      trigger={<Link authId={authId}>确认收货</Link>}
      footer={renderFooter}
      confirmLoading={confirmReceiveLoading}
      onBeforeTrigger={handleBeforeTrigger}
    >
      <Flex vertical>{DescriptionNode}</Flex>
    </Modal>
  );
};

export default ConfirmReceive;
