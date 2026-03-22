import { Flex, Form, Modal, msgSuccess, Radio } from '@slt/base-ui';
import { batchOperationConfirm } from '@slt/biz-ui';
import type { ActionConditionIProps } from './type';
import { useMemo, useState } from 'react';
import { net } from '@slt/net';
import type { BatchOperationResultVO } from '@slt/services';
import type { NetQueryDataType } from '@slt/net-query';
import { ASYNC_API_SUCCESS_TIPS } from '@slt/utils';
import type { CommonRecord } from '@slt/base-utils';

interface FormProps {
  orderRangeType?: string;
}

export const TableActionCondition = <T extends CommonRecord>(
  props: ActionConditionIProps<T>,
) => {
  const {
    selectedRowKeys,
    trigger,
    title,
    tableRef,
    queryParams,
    isAsync = false,
    request,
    onReload,
  } = props;
  const [innerSelectRowKeys, setInnerSelectRowKeys] = useState<string[]>(
    selectedRowKeys ?? [],
  );
  const [form] = Form.useForm<FormProps>();
  const hasSelectRowsZero = useMemo(() => {
    return innerSelectRowKeys?.length === 0 || !innerSelectRowKeys;
  }, [innerSelectRowKeys]);

  const onFinish = async (onCancel?: () => void) => {
    if (!request) {
      return;
    }

    const { orderRangeType } = form.getFieldsValue();
    const response = await net?.fetch(
      request?.({
        ...(orderRangeType === '1'
          ? { saleOrderIdList: innerSelectRowKeys }
          : {}),
        ...(orderRangeType === '2' ? queryParams : {}),
      }),
    );

    if (!response.success) {
      return;
    }

    if (isAsync && response.success) {
      // 异步操作，接口返回之后直接提示
      msgSuccess(ASYNC_API_SUCCESS_TIPS);
      onCancel?.();
      onReload?.();
      return;
    }

    if (response?.data?.failList?.length === 0 || !response.data) {
      msgSuccess(`系统正在进行${title}操作，请稍后查看结果`);
      onCancel?.();
      onReload?.();
    } else {
      batchOperationConfirm({
        response: response as NetQueryDataType<BatchOperationResultVO>,
        tableId: 'orderDetailsWarehouseInfo',
        optName: '操作结果',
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
  };
  return (
    <Modal
      type="edit"
      trigger={trigger}
      onBeforeTrigger={() => {
        if (selectedRowKeys?.length) {
          setInnerSelectRowKeys(selectedRowKeys);
          if (selectedRowKeys?.length) {
            form?.setFieldValue('orderRangeType', '1');
          } else {
            form?.setFieldValue('orderRangeType', '2');
          }
        }
        if (tableRef) {
          setInnerSelectRowKeys(
            tableRef?.current?.getSelectedRows()?.selectedRowKeys || [],
          );
          if (tableRef?.current?.getSelectedRows()?.selectedRowKeys?.length) {
            form?.setFieldValue('orderRangeType', '1');
          } else {
            form?.setFieldValue('orderRangeType', '2');
          }
        }
        return true;
      }}
      title={title}
      onOk={(oncancel) => {
        void form.validateFields().then((res: FormProps) => {
          const { orderRangeType } = res;
          if (orderRangeType === '2') {
            Modal.confirm({
              title: `系统将对符合查询条件的单据执行${title},是否确认执行？`,
              onOk: () => {
                void onFinish(oncancel);
              },
            });
          } else {
            void onFinish(oncancel);
          }
        });
      }}
    >
      <Form
        enableUnsavedWarning={false}
        name="editWarehouse"
        form={form}
        initialValues={{
          orderRangeType:
            innerSelectRowKeys?.length === 0 || !innerSelectRowKeys ? '2' : '1',
        }}
      >
        <Form.Item className="mb-0">
          <Flex className="text-base text-text-tertiary">
            请选择需要执行{title}的订单范围：
          </Flex>
        </Form.Item>
        <Form.Item
          label="订单范围"
          name="orderRangeType"
          rules={[{ required: true, message: '请选择订单范围' }]}
        >
          <Radio.Group>
            <Radio value="1" disabled={hasSelectRowsZero}>
              选中的订单（
              <span className="text-error">
                {innerSelectRowKeys?.length || 0}
              </span>
              ）
            </Radio>
            <Radio value="2">符合当前查询条件的订单</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    </Modal>
  );
};
