import {
  Form,
  Input,
  Flex,
  Typography,
  DeleteOutlined,
  msgWarn,
  PlusOutlined,
} from '@slt/base-ui';
import { mobileRegexp } from '@slt/base-utils';

type ContactFormListProps = {
  name: string;
};

export const ContactFormList = (props: ContactFormListProps) => {
  const { name } = props;

  return (
    <Form.List name={name}>
      {(fields, { add, remove }, { errors }) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {fields.map((field, index) => (
            <Form.Item
              label={`联系人${index + 1}`}
              className={index === fields.length - 1 ? 'mb-xs' : ''}
              required
              key={field.key}
            >
              <Flex gap={12}>
                <Form.Item
                  noStyle
                  name={[field.name, 'name']}
                  rules={[
                    { required: true, whitespace: true, message: '姓名必填' },
                  ]}
                >
                  <Input placeholder="请输入姓名" maxLength={20} />
                </Form.Item>
                <Form.Item
                  noStyle
                  name={[field.name, 'contact']}
                  rules={[
                    { required: true, message: '联系方式必填' },
                    { pattern: mobileRegexp, message: '请输入正确的手机号' },
                  ]}
                >
                  <Input placeholder="请输入联系方式" />
                </Form.Item>
                <DeleteOutlined
                  className="text-lg text-primary"
                  style={{
                    visibility: fields.length > 1 ? 'visible' : 'hidden',
                  }}
                  onClick={() => {
                    remove(field.name);
                  }}
                />
              </Flex>
            </Form.Item>
          ))}
          <Flex className="mb-lg ml-[100px]" gap={24}>
            <Typography.Link
              onClick={() => {
                if (fields.length === 5) {
                  msgWarn('最多添加5个联系人');
                  return;
                }

                add();
              }}
            >
              <PlusOutlined className="mr-xxs" />
              添加联系人
            </Typography.Link>
            <Typography.Text type="secondary">
              添加多个联系方式，避免有合作意向的客户找不到您；最多添加5个
            </Typography.Text>
          </Flex>
          <Form.ErrorList errors={errors} />
        </div>
      )}
    </Form.List>
  );
};
