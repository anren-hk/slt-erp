import { useCallback, useState } from 'react';
import {
  Flex,
  Form,
  Modal,
  msgWarn,
  Radio,
  Space,
  Typography,
} from '@slt/base-ui';
import {
  basicWarehouseSelectInput,
  omsOrderModifyWarehouse,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { useOrderContext } from '../../../context/PageContext';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';
import { OrderStrategyType } from '@/components/biz/strategyForm/configs';
import { batchOperationConfirm } from '@slt/biz-ui';

type EditWarehouseFormValues = {
  orderRangeType: number;
  modifyType: number;
};

/**批量修改仓库 */
export const EditWarehouse = () => {
  const [visible, setVisible] = useState(false);
  const [selectedNum, setSelectedNum] = useState(0);

  const { mutate: changeWarehouse, isMutating } = useMutation(
    omsOrderModifyWarehouse,
  );
  const { data: warehouseList = [] } = useQuery(
    basicWarehouseSelectInput({ permission: false }),
    {
      queryOptions: {
        enabled: visible,
      },
    },
  );

  const [form] = Form.useForm<EditWarehouseFormValues>();

  const { queryParams, tableRef, onReload } = useOrderContext();
  const { openTab } = useOpenTab();

  const showModal = () => {
    const { selectedRowKeys = [] } = tableRef?.current?.getSelectedRows() || {};
    setVisible(true);
    setSelectedNum(selectedRowKeys?.length || 0);
  };

  const handleCancel = () => {
    form.resetFields();
    setVisible(false);
    setSelectedNum(0);
  };

  const handleOk = () => {
    void form.validateFields().then(async (values) => {
      const { orderRangeType, modifyType } = values;
      const { selectedRowKeys = [] } =
        tableRef?.current?.getSelectedRows() || {};

      if (orderRangeType === 1 && !selectedRowKeys?.length) {
        msgWarn('请先勾选订单');
        return;
      }

      const params = {
        orderRangeType,
        saleOrderIdList: orderRangeType === 1 ? selectedRowKeys : undefined,
        pageQuery:
          orderRangeType === 2
            ? { ...queryParams, page: undefined, pageSize: undefined }
            : undefined,
        modifyType: modifyType === 1 ? 1 : 2, //1:按照智能分仓策略重算分仓，其他则是指定仓库
        warehouseId: modifyType !== 1 ? modifyType : undefined,
      };
      const res = await changeWarehouse(params);
      if (res.success) {
        handleCancel();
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
      }
    });
  };

  const linkToOrderStrategy = useCallback(() => {
    openTab(routerMap.orderStrategy.route, {
      search: {
        activeKey: OrderStrategyType['智能分仓策略'],
      },
    });
  }, [openTab]);

  const linkToWarehouseAdd = useCallback(() => {
    openTab(routerMap.warehouseAdd.route);
  }, [openTab]);

  return (
    <>
      <Typography.Link onClick={showModal} authId="764">
        修改仓库
      </Typography.Link>
      <Modal
        type="edit"
        size="s"
        title="修改仓库"
        open={visible}
        confirmLoading={isMutating}
        destroyOnClose
        onCancel={handleCancel}
        onOk={handleOk}
      >
        <Form
          enableUnsavedWarning={false}
          name="editWarehouse"
          form={form}
          className="min-h-[260px]"
          layout="vertical"
        >
          <Form.Item
            label="订单范围"
            name="orderRangeType"
            rules={[{ required: true, message: '请选择订单范围' }]}
            initialValue={1}
            className="mb-sm"
          >
            <Radio.Group>
              <Radio value={1}>
                选中的订单（
                <span className="text-error">{selectedNum}</span>）
              </Radio>
              <Radio value={2}>符合当前查询条件的订单</Radio>
            </Radio.Group>
          </Form.Item>
          <Form.Item
            label="操作类型"
            name="modifyType"
            rules={[{ required: true, message: '请选择' }]}
            initialValue={1}
          >
            <Radio.Group>
              <Radio value={1}>
                按照
                <Typography.Link onClick={linkToOrderStrategy}>
                  智能分仓策略
                </Typography.Link>
                重算仓库
              </Radio>
              <Flex className="my-sm">
                <Typography.Text>手动选择指定仓库</Typography.Text>
                <Typography.Link className="ml-sm" onClick={linkToWarehouseAdd}>
                  新增仓库
                </Typography.Link>
              </Flex>
              <Space wrap>
                {warehouseList?.length > 0
                  ? warehouseList?.map(
                      (item: { key: string; value: string }) => {
                        return (
                          <Radio key={item.value} value={item.value}>
                            {item.key}
                          </Radio>
                        );
                      },
                    )
                  : null}
              </Space>
            </Radio.Group>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
