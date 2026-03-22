import { authIdsMap } from '@/constants/authIds';
import {
  Alert,
  Button,
  Flex,
  Form,
  Modal,
  msgSuccess,
  RangeInputNumber,
  Typography,
  type ModalRef,
} from '@slt/base-ui';
import type { BizTableRef } from '@slt/biz-ui';
import { useMutation } from '@slt/net-query';
import {
  stockPlatformStatementErrorRangeConfig,
  stockPlatformStatementErrorRangeConfigUpdate,
  type PlatformStatementPageDataDTO,
} from '@slt/services';
import { maxInputPrice } from '@slt/utils';
import { isNil } from 'lodash-es';
import { useCallback, useRef, type RefObject } from 'react';

type FormValues = {
  range: {
    start?: number;
    end?: number;
  };
};

type Props = {
  tableRef: RefObject<BizTableRef<PlatformStatementPageDataDTO>>;
};

/** 误差范围设置 */
export const DifferencesRangeSetModal = (props: Props) => {
  const { tableRef } = props;

  const modalRef = useRef<ModalRef>(null);
  const [form] = Form.useForm<FormValues>();

  const { mutate: echoAsync } = useMutation(
    stockPlatformStatementErrorRangeConfig,
  );
  const { mutate: saveAsync, isMutating: loading } = useMutation(
    stockPlatformStatementErrorRangeConfigUpdate,
  );

  const handleInit = useCallback(async () => {
    form.resetFields();
    const res = await echoAsync();
    if (res.success && res.data) {
      const { amountErrorRangeMax, amountErrorRangeMin } = res.data;
      form.setFieldsValue({
        range: {
          start: amountErrorRangeMin,
          end: amountErrorRangeMax,
        },
      });
    }
  }, [echoAsync, form]);

  const handleFinish = useCallback(
    async (values: FormValues) => {
      const { start, end } = values?.range || {};
      const res = await saveAsync({
        amountErrorRangeMin: start,
        amountErrorRangeMax: end,
      });
      if (res.success) {
        msgSuccess('设置成功');
        modalRef.current?.onClose();
        tableRef.current?.reload();
      }
    },
    [saveAsync, tableRef],
  );

  return (
    <Modal
      type="edit"
      title="误差范围设置"
      ref={modalRef}
      confirmLoading={loading}
      trigger={
        <Button
          authId={authIdsMap.platformOrderSettlement.setRange}
          onClick={handleInit}
        >
          误差范围设置
        </Button>
      }
      onOk={() => form.submit()}
    >
      <Alert
        type="info"
        message={
          <Flex vertical>
            <Typography.Text>金额差异在误差范围内自动对账成功</Typography.Text>
            <Typography.Text>
              修改后将于下次计算开始生效（9:00或13:00）
            </Typography.Text>
          </Flex>
        }
      />
      <Form
        enableUnsavedWarning={false}
        form={form}
        className="mt-ms"
        onFinish={handleFinish}
      >
        <Form.Item
          label="请填写误差范围"
          name="range"
          rules={[
            {
              validator: (_, value: FormValues['range']) => {
                const { start, end } = value || {};
                if (isNil(start) && isNil(end)) {
                  return Promise.reject(new Error('请填写误差范围'));
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <RangeInputNumber precision={2} min={0} max={maxInputPrice} />
        </Form.Item>
      </Form>
    </Modal>
  );
};
