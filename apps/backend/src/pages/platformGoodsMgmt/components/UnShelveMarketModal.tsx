import {
  Alert,
  Button,
  Checkbox,
  Col,
  Form,
  Input,
  Modal,
  msgSuccess,
  Row,
} from '@slt/base-ui';
import { enumToOptions } from '@slt/utils';
import { useCallback, useEffect, useRef } from 'react';
import {
  basicDistributionDeListing,
  type BasicDistributionDeListingParams,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import type { CommonRecord } from '@slt/base-utils';
import type { BizTableRef } from '@slt/biz-ui';
import { AbnormalReasonEnum } from '../constants';
import type { Timeout } from 'ahooks/lib/useRequest/src/types';

type UnShelveMarketModalProps = {
  reloadTable: () => void;
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  onBeforeTrigger: () => Promise<boolean> | boolean;
};

export const UnShelveMarketModal = ({
  tableRef,
  reloadTable,
  onBeforeTrigger,
}: UnShelveMarketModalProps) => {
  const [form] = Form.useForm<BasicDistributionDeListingParams>();
  const timeoutRef = useRef<Timeout | null>(null);

  const { mutate: onDeListing, isMutating } = useMutation(
    basicDistributionDeListing,
  );

  const beforeTrigger = useCallback(() => {
    form.resetFields();
    return onBeforeTrigger?.() ?? true;
  }, [form, onBeforeTrigger]);

  const onSubmit = useCallback(
    async (onCancel: () => void) => {
      const selectedRowKeys = tableRef.current
        ?.getSelectedRows()
        .selectedRows.map((item) => item.platformDistributionSpuId);

      form.validateFields().then(async (values) => {
        const res = await onDeListing({
          ...values,
          goodsDistributionSpuIdList: selectedRowKeys as string[],
        });
        if (res.success && res.data) {
          msgSuccess('下架成功');
          onCancel();
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }

          timeoutRef.current = setTimeout(() => {
            reloadTable();
          }, 300);
        }
      });
    },
    [form, onDeListing, reloadTable, tableRef],
  );
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <Modal
      title="下架选品市场"
      type="edit"
      size="m"
      onBeforeTrigger={beforeTrigger}
      confirmLoading={isMutating}
      onOk={onSubmit}
      trigger={
        <Button authId="861" type="primary">
          下架选品市场
        </Button>
      }
    >
      <Alert
        type="info"
        showIcon
        message="商品下架后，将通过短信通知到对应供应商"
      />
      <Form
        form={form}
        enableUnsavedWarning={false}
        className="mt-base w-full overflow-hidden"
      >
        <Form.Item
          label="下架原因"
          rules={[{ required: true, message: '请选择下架原因' }]}
          name="deListingReasonIdList"
        >
          <Checkbox.Group>
            <Row gutter={[8, 12]} className="pt-[6px]">
              {enumToOptions(AbnormalReasonEnum, [
                AbnormalReasonEnum['分销价 < 成本价（可能亏损）'],
              ]).map((item) => (
                <Col span={8} key={item?.value}>
                  <Checkbox value={item?.value}>{item?.label}</Checkbox>
                </Col>
              ))}
            </Row>
          </Checkbox.Group>
        </Form.Item>
        <Form.Item
          noStyle
          shouldUpdate={(prevValues, currentValues) =>
            prevValues.deListingReasonIdList !==
            currentValues.deListingReasonIdList
          }
        >
          {({ getFieldValue }) =>
            getFieldValue('deListingReasonIdList')?.includes(
              AbnormalReasonEnum['其他'],
            ) ? (
              <Form.Item
                name="offlineMessage"
                label="其他原因"
                rules={[{ required: true, message: '请输入其他原因' }]}
              >
                <Input maxLength={50} />
              </Form.Item>
            ) : null
          }
        </Form.Item>
      </Form>
    </Modal>
  );
};
