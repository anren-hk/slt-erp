import { useCallback, useMemo, useState } from 'react';
import {
  Button,
  Checkbox,
  Flex,
  Form,
  Modal,
  msgSuccess,
  msgWarn,
  Space,
  Typography,
  type CheckboxProps,
} from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import {
  cloudWarehouseDockingList,
  cloudWarehouseMappingProductBatchConfirmAsync,
  type BasicGoodsPageSkuDTO,
} from '@slt/services';
import { useMutation, useQuery } from '@slt/net-query';
import { AppKeyConfigTypeEnum } from '@/pages/cloudWarehouseConsole/utils';
import { useOpenTab } from '@/hooks/useOpenTab';
import { routerMap } from '@/router/routerMap';

type Props = {
  /** 是否是商品维度 */
  isGoodsDimension: boolean;
  tableRef: React.RefObject<BizTableRef<BasicGoodsPageSkuDTO>>;
};

type FormValuesProps = {
  cloudWarehouseIdList: string[];
};

/**推送至云仓 */
export const PushToCloudWarehouse = (props: Props) => {
  const { isGoodsDimension, tableRef } = props;
  const [visible, setVisible] = useState(false);
  const [form] = Form.useForm<FormValuesProps>();

  const { mutate: CloudWarehouseMappingProductBatchConfirmAsync } = useMutation(
    cloudWarehouseMappingProductBatchConfirmAsync,
  );
  const { data } = useQuery(
    cloudWarehouseDockingList({
      appKeyConfigType: AppKeyConfigTypeEnum.WMS,
      enable: true,
    }),
    {
      queryOptions: {
        enabled: visible,
      },
    },
  );

  const { openTab } = useOpenTab();

  const checkedList = Form.useWatch('cloudWarehouseIdList', form);

  const warehouseList = useMemo(() => {
    return (
      data?.map((item) => {
        return {
          label: item.warehouseName,
          value: item.id,
        };
      }) || []
    );
  }, [data]);

  const checkAll = useMemo(
    () => warehouseList.length === checkedList?.length,
    [checkedList?.length, warehouseList.length],
  );
  const indeterminate = useMemo(
    () => checkedList?.length > 0 && checkedList?.length < warehouseList.length,
    [checkedList?.length, warehouseList.length],
  );

  const onCheckAllChange: CheckboxProps['onChange'] = (e) => {
    form.setFieldsValue({
      cloudWarehouseIdList: e.target.checked
        ? warehouseList?.map((item) => item.value)
        : undefined,
    });
  };

  const showModal = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows;
    if (!selectedRows?.length) {
      msgWarn('请先勾选数据');
      return;
    }

    setVisible(true);
  }, [tableRef]);

  const handleCancel = useCallback(() => {
    form.resetFields();
    setVisible(false);
  }, [form]);

  const handleOk = useCallback(() => {
    void form.validateFields().then(async (values: FormValuesProps) => {
      const selectedRows =
        tableRef.current?.getSelectedRows()?.selectedRows ?? [];
      const params = {
        [isGoodsDimension ? 'spuIdList' : 'skuIdList']: selectedRows.map(
          (row) => row.id,
        ),
        ...values,
      };
      const res = await CloudWarehouseMappingProductBatchConfirmAsync(params);
      if (res.success) {
        msgSuccess(
          <>
            推送正在执行，稍后您可以在【
            <Typography.Link onClick={() => openTab(routerMap.qimenLog.route)}>
              系统-奇门日志
            </Typography.Link>
            】中查询执行情况
          </>,
          3,
        );
        tableRef.current?.reload();
        handleCancel();
      }
    });
  }, [
    CloudWarehouseMappingProductBatchConfirmAsync,
    form,
    handleCancel,
    openTab,
    tableRef,
  ]);

  const renderFooter = useCallback(
    () => (
      <Flex justify="space-between">
        <Flex>
          本次选中推送商品数量：
          <span className="text-primary">
            {tableRef.current?.getSelectedRows()?.selectedRows?.length}
          </span>
        </Flex>
        <Space>
          <Button onClick={handleCancel}>取消</Button>
          <Button type="primary" onClick={handleOk}>
            确定
          </Button>
        </Space>
      </Flex>
    ),
    [handleCancel, handleOk, tableRef],
  );

  return (
    <>
      <Typography.Link onClick={showModal}>推送至云仓</Typography.Link>
      <Modal
        title="推送至云仓"
        type="edit"
        destroyOnClose
        open={visible}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={renderFooter}
      >
        <Flex className="pb-xs">请选择仓库</Flex>
        <Checkbox
          indeterminate={indeterminate}
          onChange={onCheckAllChange}
          checked={checkAll}
          className="pb-xxs"
        >
          全选
        </Checkbox>
        <Form
          id="1766192708"
          enableUnsavedWarning={false}
          autoFocusField={false}
          form={form}
        >
          <Form.Item
            label=""
            name="cloudWarehouseIdList"
            rules={[
              {
                required: true,
                message: '请选择仓库',
              },
            ]}
          >
            {warehouseList?.length ? (
              <Checkbox.Group options={warehouseList} />
            ) : (
              <Typography.Text className="text-description">
                暂无数据
              </Typography.Text>
            )}
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
