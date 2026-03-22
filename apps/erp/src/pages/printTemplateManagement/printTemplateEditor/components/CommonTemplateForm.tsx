import {
  Col,
  Form,
  Input,
  Row,
  InputNumber,
  LocalSearchSelect,
  type FormInstance,
} from '@slt/base-ui';
import { commonInputNumberProps } from '@/pages/printTemplateManagement/printTemplateList/constants';
import { type Printers } from '@/hooks/bizHooks/print/useLocalPrinterList';
import type { FormValues, TemplateInfo } from '../types';

export type TemplateType = 'logisticsTemplate' | 'customTemplate';

type Props = {
  type: TemplateType;
  form: FormInstance<FormValues> | undefined;
  templateInfo: TemplateInfo;
  printerList?: Printers[];
  onRefreshPrinter: () => void;
  onValuesChange: (obj: FormValues) => void;
};

export const CommonTemplateForm = (props: Props) => {
  const {
    type,
    form,
    templateInfo,
    printerList = [],
    onRefreshPrinter,
    onValuesChange,
  } = props;
  const {
    customWidth = 0,
    customHeight = 0,
    standardWidth = 0,
    standardHeight = 0,
  } = templateInfo ?? {};

  return (
    <div>
      <Form
        enableUnsavedWarning={false}
        name="template_form"
        form={form}
        onValuesChange={onValuesChange}
      >
        <Row gutter={24}>
          <Col span={6}>
            <Form.Item
              label="模板名称"
              name="templateName"
              rules={[
                {
                  required: true,
                  message: '请输入模板名称',
                },
              ]}
            >
              <Input placeholder="请输入模板名称" maxLength={50} />
            </Form.Item>
          </Col>
          {type === 'logisticsTemplate' ? (
            <>
              <div className="relative right-[-12px] top-[6px]">
                自定义区域尺寸：
              </div>
              <Col span={4}>
                <Form.Item
                  label="宽度"
                  name="width"
                  rules={[{ required: true, message: '请输入宽度' }]}
                >
                  <InputNumber
                    value={Number(customWidth) || 0}
                    {...commonInputNumberProps}
                    max={Number(standardWidth)}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item
                  label="高度"
                  name="height"
                  rules={[{ required: true, message: '请输入高度' }]}
                >
                  <InputNumber
                    value={Number(customHeight) || 0}
                    {...commonInputNumberProps}
                    max={Number(standardHeight)}
                  />
                </Form.Item>
              </Col>
            </>
          ) : (
            <>
              <div className="relative right-[-12px] top-[6px]">模板尺寸：</div>
              <Col span={4}>
                <Form.Item
                  label="宽度"
                  name="width"
                  rules={[{ required: true, message: '请输入宽度' }]}
                >
                  <InputNumber
                    value={Number(customWidth) || 0}
                    {...commonInputNumberProps}
                  />
                </Form.Item>
              </Col>
              <Col span={4}>
                <Form.Item
                  label="高度"
                  name="height"
                  rules={[{ required: true, message: '请输入高度' }]}
                >
                  <InputNumber
                    value={Number(customHeight) || 0}
                    {...commonInputNumberProps}
                  />
                </Form.Item>
              </Col>
            </>
          )}
          <Col span={6}>
            <Form.Item
              label="打印机"
              name="printer"
              rules={[
                {
                  required: true,
                  message: '请选择打印机',
                },
              ]}
            >
              <LocalSearchSelect
                placeholder="请选择打印机"
                options={printerList}
                onDropdownVisibleChange={(value) => {
                  value && onRefreshPrinter();
                }}
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </div>
  );
};
