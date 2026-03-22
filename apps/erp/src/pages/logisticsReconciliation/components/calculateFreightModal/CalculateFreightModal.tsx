import {
  Alert,
  Button,
  Form,
  Modal,
  Radio,
  Typography,
  msgSuccess,
  type FormInstance,
  type ModalRef,
} from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import { omsSaleOrderSettleLogisticsCheckCalculate } from '@slt/services';
import { useCallback, useRef, useState, type RefObject } from 'react';
import { formatSearchTimeParams } from '../../columns';
import type { LogisticsReconciliationSearchTimeType } from '../../data';

enum CalculateType {
  Selected = '1',
  All = '2',
}

type Props = {
  searchForm: FormInstance<CommonRecord>;
  tableRef: RefObject<BizTableRef<CommonRecord>>;
  timeFormItemName: LogisticsReconciliationSearchTimeType;
  onReload: () => void;
};

type FormValues = {
  type: CalculateType;
};

/**
 * @name 财务-对账-物流对账-计算运费
 */
export const CalculateFreightModal = (props: Props) => {
  const { tableRef, searchForm, timeFormItemName } = props;
  const [selectedNum, setSelectedNum] = useState(0);
  const modalRef = useRef<ModalRef>(null);

  const { mutate: calcAsync, isMutating } = useMutation(
    omsSaleOrderSettleLogisticsCheckCalculate,
  );

  const [form] = Form.useForm<FormValues>();

  const handleClick = useCallback(() => {
    const selectedRows = tableRef.current?.getSelectedRows().selectedRows || [];
    setSelectedNum(selectedRows.length);
    form.setFieldsValue({
      type: selectedRows.length ? CalculateType.Selected : CalculateType.All,
    });
  }, [form, tableRef]);

  const handleCancel = useCallback(() => {
    form.resetFields();
  }, [form]);

  const handleOk = useCallback(() => {
    form.submit();
  }, [form]);

  const handleFinish = useCallback(
    async (values: FormValues) => {
      const calcSelectedData = values?.type === CalculateType.Selected;
      const searchParams = searchForm.getFieldsValue();
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys || [];

      const params = calcSelectedData
        ? { saleOrderIdList: selectedRowKeys }
        : formatSearchTimeParams(timeFormItemName, searchParams);

      const res = await calcAsync(params);
      if (res.success && res.data) {
        msgSuccess(res.data);
        modalRef.current?.onClose();
      }
    },
    [searchForm, tableRef, timeFormItemName, calcAsync],
  );

  return (
    <Modal
      ref={modalRef}
      type="edit"
      title="计算运费"
      confirmLoading={isMutating}
      onCancel={handleCancel}
      onOk={handleOk}
      trigger={
        <Button authId="2138" onClick={handleClick}>
          计算运费
        </Button>
      }
    >
      <Alert
        showIcon
        type="warning"
        className="mb-base"
        message="此操作所需时间较长，请耐心等待1~5分钟后查看计算结果"
      />
      <Form
        enableUnsavedWarning={false}
        form={form}
        layout="vertical"
        onFinish={handleFinish}
      >
        <Form.Item
          label="是否确认使用最新的运费模板和订单数据，重新计算订单运费？"
          name="type"
        >
          <Radio.Group
            options={[
              {
                value: CalculateType.Selected,
                label: (
                  <Typography.Text>
                    选中的物流单号（
                    <span className="text-red-5">{selectedNum}</span>）
                  </Typography.Text>
                ),
                disabled: selectedNum === 0,
              },
              {
                value: CalculateType.All,
                label: '符合当前查询条件的所有物流单号',
              },
            ]}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
