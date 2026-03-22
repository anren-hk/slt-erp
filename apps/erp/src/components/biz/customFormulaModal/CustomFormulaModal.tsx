import {
  Divider,
  Flex,
  Form,
  Input,
  Modal,
  msgError,
  msgSuccess,
  Radio,
} from '@slt/base-ui';
import { FormulaArea } from './FormulaArea';
import { FormulaSymbol } from './FormulaSymbol';
import { FieldArea } from './FieldArea';
import type { CustomFormulaForm } from './type';
import { CustomValue } from './CustomValue';
import {
  formatFormulaDetail,
  formatFormulaParams,
  validateFormula,
} from './utils';
import {
  customFormulaCalculateFactors,
  customFormulaDetail,
  CustomFormulaRoundType,
  customFormulaSave,
} from '@slt/services';
import { useMutation } from '@slt/net-query';
import { useRequest } from 'ahooks';
import { net } from '@slt/net';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  id?: string;
  trigger: React.ReactNode;
  columnConfig?: { key: string; title: string }[];
  onBeforeTrigger?: () => Promise<boolean> | boolean;
  onSuccess?: () => Promise<void> | void;
}

export const CustomFormulaModal = (props: Props) => {
  const { id, trigger, columnConfig = [], onBeforeTrigger, onSuccess } = props;

  const [fieldList, setFieldList] = useState<
    { uid: string; id: string; label: string }[]
  >([]);

  const { runAsync: runCalculateFactors } = useRequest(
    () => net.fetch(customFormulaCalculateFactors()),
    {
      manual: true,
    },
  );

  const { runAsync: runDetail } = useRequest(
    () => net.fetch(customFormulaDetail({ id: id! })),
    {
      manual: true,
    },
  );

  const { mutate: mutateSave } = useMutation(customFormulaSave);

  const [form] = Form.useForm<CustomFormulaForm>();

  const handleBeforeTrigger = async () => {
    const res = (await onBeforeTrigger?.()) ?? true;
    if (!res) {
      return false;
    }

    const { data: calculateFactors = [] } = await runCalculateFactors();

    const fieldList = calculateFactors.map((item) => ({
      uid: uuidv4(),
      id: item.key,
      label: item.value,
    }));

    setFieldList(fieldList);

    if (id) {
      const { data: detail } = await runDetail();

      if (detail) {
        const formValues = formatFormulaDetail(detail, calculateFactors);
        form.setFieldsValue(formValues);
      } else {
        form.resetFields();
      }
    }

    return true;
  };

  const handleOk = async (close: () => void) => {
    try {
      const values = await form.validateFields();

      if (!values.calculationFormula.length) {
        msgError('公式不能为空');
        return;
      }

      if (!validateFormula(values.calculationFormula)) {
        msgError('公式有误，请检查');
        return;
      }

      const params = formatFormulaParams(values, id);

      const { success } = await mutateSave(params);

      if (success) {
        await onSuccess?.();
        msgSuccess('保存成功');
        close();
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Modal
      type="edit"
      size="xl"
      title="设置自定义公式列"
      trigger={trigger}
      onBeforeTrigger={handleBeforeTrigger}
      onOk={handleOk}
      afterClose={() => {
        form.resetFields();
      }}
    >
      <Form enableUnsavedWarning={false} labelWidth={84} form={form}>
        <Form.Item
          label="自定义列名"
          name="formulaName"
          className="w-[350px]"
          required
          rules={[
            {
              validator: (_, value?: string) => {
                const formatValue = value?.trim() ?? '';

                if (!formatValue) {
                  return Promise.reject(new Error('请输入自定义列名'));
                }

                if (columnConfig.some((item) => item.title === formatValue)) {
                  return Promise.reject(new Error('列名称不能重复'));
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input showCount maxLength={12} allowClear placeholder="请输入" />
        </Form.Item>
        <Form.Item
          label="计算公式"
          name="calculationFormula"
          initialValue={[]}
          extra="鼠标移入可拖动或删除字段"
        >
          <FormulaArea />
        </Form.Item>
        <Form.Item
          label="计算结果"
          name="roundType"
          initialValue={CustomFormulaRoundType.四舍五入}
        >
          <Radio.Group
            options={[
              {
                label: '四舍五入保留四位小数',
                value: CustomFormulaRoundType.四舍五入,
              },
              {
                label: '向上取整',
                value: CustomFormulaRoundType.向上取整,
              },
              {
                label: '向下取整',
                value: CustomFormulaRoundType.向下取整,
              },
            ]}
          />
        </Form.Item>
        <Form.Item label="计算字段">
          <Flex className="h-[310px]">
            <Flex flex={4}>
              <FieldArea fieldList={fieldList} />
            </Flex>
            <Flex>
              <Divider type="vertical" className="mx-base h-full" />
            </Flex>
            <Flex flex={1} vertical gap={16}>
              <FormulaSymbol />
              <CustomValue />
            </Flex>
          </Flex>
        </Form.Item>
      </Form>
    </Modal>
  );
};
