import {
  Checkbox,
  Condition,
  Flex,
  Form,
  Input,
  Radio,
  Typography,
} from '@slt/base-ui';
import { enumToOptions } from '@slt/utils';

import { ByKeyword, GoodsJSTInfoFieldTypeEnum } from '../constants';
import { useCaptureProductConfigurationContext } from '../contexts';
import { getValidKeywordLength } from '../utils';

const GeneralSettings = () => {
  const { generalSettingForm } = useCaptureProductConfigurationContext();
  const keywordType = Form.useWatch<ByKeyword>(
    'keywordType',
    generalSettingForm,
  );

  return (
    <Flex vertical>
      <Typography.Title level={4}>通用设置</Typography.Title>
      <Form
        id="staffAddBaseForm"
        className="w-[53%]"
        enableUnsavedWarning={false}
        form={generalSettingForm}
        initialValues={{
          includeItemType: [GoodsJSTInfoFieldTypeEnum.成品],
          keywordType: ByKeyword.不设置关键字,
        }}
      >
        <Form.Item
          label="抓取商品属性："
          name="includeItemType"
          className="mb-[12px]"
        >
          <Checkbox.Group options={enumToOptions(GoodsJSTInfoFieldTypeEnum)} />
        </Form.Item>
        <Form.Item
          label="按关键字抓取："
          name="keywordType"
          className="mb-[8px]"
        >
          <Radio.Group>
            <Radio value={ByKeyword['不设置关键字']}>不设置关键字</Radio>
            <Radio value={ByKeyword['仅抓取商品名称包含关键字的商品']}>
              仅抓取商品名称
              <Typography.Text type="warning">包含</Typography.Text>
              关键字的商品
            </Radio>
            <Radio value={ByKeyword['仅抓取商品名称不包含关键字的商品']}>
              仅抓取商品名称
              <Typography.Text type="warning">不包含</Typography.Text>
              关键字的商品
            </Radio>
          </Radio.Group>
        </Form.Item>
        <Condition visible={keywordType !== ByKeyword.不设置关键字}>
          <Form.Item
            label=" "
            name="keywordList"
            className="mb-[12px] ml-[85px]"
            rules={[
              {
                validator: (_, value) => {
                  if (!value) {
                    return Promise.reject(new Error('请输入关键字'));
                  }

                  if (getValidKeywordLength(value) > 20) {
                    return Promise.reject(new Error('最多输入20个关键字'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input.TextArea
              placeholder="请输入关键字，多个关键字请用英文逗号隔开，或回车换行输入，最多支持20个关键字，超过后系统将不会读取"
              rows={4}
              className="w-[100%] [@media(min-width:1560px)]:w-[75%]"
            />
          </Form.Item>
        </Condition>
      </Form>
    </Flex>
  );
};

export default GeneralSettings;
