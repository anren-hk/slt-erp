import { StaffSelect } from '@/components/biz';
import { Checkbox, Flex, Form, Select, type FormInstance } from '@slt/base-ui';
import type { CommonRecord } from '@slt/base-utils';
import { iacUserSelectInputMore } from '@slt/services';
import { defaultPromptSound, promptSoundOptions } from '../../constants';

type Props = {
  form: FormInstance;
  onValuesChange: (values: CommonRecord) => void;
};

export const WeighSetting = (props: Props) => {
  const { form, onValuesChange } = props;

  //录入打包员
  const isEnter = Form.useWatch('isEnter', form);

  return (
    <>
      <Form
        form={form}
        enableUnsavedWarning={false}
        onValuesChange={onValuesChange}
      >
        <Form.Item
          label="称重通过提示音"
          name="promptSound"
          initialValue={defaultPromptSound}
        >
          <Select placeholder="请选择" options={promptSoundOptions} />
        </Form.Item>
        <Flex>
          <Form.Item name="isEnter" valuePropName="checked">
            <Checkbox>录入打包员</Checkbox>
          </Form.Item>
          <Form.Item
            name="userInfo"
            className="flex-1"
            rules={[{ required: isEnter, message: '请选择' }]}
          >
            <StaffSelect
              labelInValue
              placeholder="请选择打包员"
              disabled={!isEnter}
              allowClear={false}
              fieldNames={{
                label: 'label',
                value: 'value',
              }}
              params={{
                enable: true,
              }}
              request={iacUserSelectInputMore}
            />
          </Form.Item>
        </Flex>
        {/* <Flex>
          <Form.Item name="isPlay" valuePropName="checked" className="mb-0">
            <Checkbox>播报物流公司提示音</Checkbox>
          </Form.Item>
          <Form.Item className="mb-0">
            <LogisticsSoundSetting />
          </Form.Item>
        </Flex> */}
      </Form>
    </>
  );
};
