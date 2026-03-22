import {
  Checkbox,
  Col,
  Form,
  Input,
  Modal,
  msgError,
  msgSuccess,
  Radio,
  Row,
} from '@slt/base-ui';
import { enumToOptions } from '@slt/utils';
import { useCallback, useState } from 'react';
import type { BizTableRef } from '@slt/biz-ui';
import type { CommonRecord } from '@slt/base-utils';
import { useMutation } from '@slt/net-query';
import { AbnormalReasonEnum } from '../constants';
import { bmsMarketGoodsSpuBatchUpdateException } from '@slt/services';

type ModifyAbnormalModalProps = {
  trigger: JSX.Element;
  value?: {
    abnormalReason: number;
    offlineStatusList: string[];
    offlineMessage?: string;
  };
  record?: CommonRecord;
  tableRef: React.RefObject<BizTableRef<CommonRecord>>;
  reloadTable: () => void;
  onBeforeTrigger?: () => Promise<boolean> | boolean;
};

export const ModifyAbnormalModal = ({
  trigger,
  record,
  tableRef,
  reloadTable,
  onBeforeTrigger,
  value,
}: ModifyAbnormalModalProps) => {
  const [form] = Form.useForm<{
    offlineMessage: string;
    abnormalReason: number;
  }>();

  const { mutate: onUpdateException, isMutating: isUpdateExceptionMutating } =
    useMutation(bmsMarketGoodsSpuBatchUpdateException);
  const [isAbnormalReason, setAbnormalReason] = useState<number>(
    value?.abnormalReason || 0,
  );
  const beforeTrigger = useCallback(() => {
    form.resetFields();
    return onBeforeTrigger?.() ?? true;
  }, [form, onBeforeTrigger]);

  const onSubmit = useCallback(
    async (cb: () => void) => {
      const selectedRowKeys =
        tableRef.current?.getSelectedRows().selectedRowKeys;
      form.validateFields().then(async (values) => {
        const { abnormalReason } = values;
        if (abnormalReason === undefined) {
          msgError('请选择是否有异常');
          return;
        }

        const res = await onUpdateException({
          ...(abnormalReason ? values : {}),
          idList: record?.id ? [record.id] : (selectedRowKeys as string[]),
        });
        if (res.success) {
          msgSuccess('操作成功');
          reloadTable();
          cb?.();
        }
      });
    },
    [form, onUpdateException, record?.id, reloadTable, tableRef],
  );

  return (
    <Modal
      title="修改异常"
      onBeforeTrigger={beforeTrigger}
      type="edit"
      size="m"
      confirmLoading={isUpdateExceptionMutating}
      trigger={trigger}
      onOk={onSubmit}
    >
      <Form
        form={form}
        enableUnsavedWarning={false}
        initialValues={value}
        autoFocusField
        className="mt-base w-full overflow-hidden"
      >
        <Form.Item label={null} name="abnormalReason">
          <Radio.Group onChange={(e) => setAbnormalReason(e.target.value)}>
            <Radio value={1}>有异常</Radio>
            <Radio value={0}>无异常</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item
          noStyle
          shouldUpdate={(prevValues, currentValues) =>
            prevValues.abnormalReason !== currentValues.abnormalReason
          }
        >
          {({ getFieldValue }) =>
            getFieldValue('abnormalReason') ? (
              <Form.Item
                label={null}
                rules={[{ required: true, message: '请选择异常原因' }]}
                name="offlineStatusList"
              >
                <Checkbox.Group>
                  <Row gutter={[8, 12]}>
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
            ) : null
          }
        </Form.Item>
        {isAbnormalReason === 1 ? (
          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.offlineStatusList !== currentValues.offlineStatusList
            }
          >
            {({ getFieldValue }) =>
              getFieldValue('offlineStatusList')?.includes(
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
        ) : null}
      </Form>
    </Modal>
  );
};
