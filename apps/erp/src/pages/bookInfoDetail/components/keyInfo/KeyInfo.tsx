import {
  ApiSelect,
  Col,
  DatePicker,
  Flex,
  Form,
  Input,
  InputNumber,
  Row,
  Typography,
} from '@slt/base-ui';
import { bossBookPublisherSelectInput } from '@slt/services';
import {
  FormItemKey,
  formValidatorWithDefaultPropertyCode,
  maxInputPrice,
} from '@slt/utils';
import { createStyles } from 'antd-style';
import { gutter } from '../../constants/gutter';

type Props = {
  type: 'add' | 'edit' | 'view';
  handleIsbnRepeat: (value: string) => Promise<{
    success: boolean;
    message?: string;
  }>;
};

export const KeyInfo = (props: Props) => {
  const { type, handleIsbnRepeat } = props;

  const { styles } = useStyles();

  const disabled = type === 'view';

  return (
    <Flex vertical id="keyInfo" className={styles.container}>
      <Flex align="center" gap="small">
        <Typography.Title level={4}>关键属性</Typography.Title>
      </Flex>
      <Row gutter={gutter}>
        <Col span={6}>
          <Form.Item
            label="ISBN"
            name="isbn"
            required
            rules={[
              {
                required: true,
                message: '请输入ISBN',
              },
              {
                validator: async (_, value) => {
                  if (value) {
                    const repeatInfo = await handleIsbnRepeat(value);
                    if (repeatInfo.success) {
                      return Promise.resolve();
                    } else {
                      return Promise.reject(repeatInfo.message);
                    }
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              placeholder="请输入"
              showCount
              maxLength={20}
              disabled={disabled}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label="图书名称"
            name="bookName"
            required
            rules={[
              {
                required: true,
                message: '请输入图书名称',
              },
              {
                validator: (_, value) =>
                  formValidatorWithDefaultPropertyCode(
                    FormItemKey.图书名称,
                    value,
                    'string',
                  ),
              },
            ]}
          >
            <Input
              placeholder="请输入"
              showCount
              maxLength={50}
              disabled={disabled}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label="定价"
            name="price"
            required
            rules={[
              {
                required: true,
                message: '请输入定价',
              },
              {
                validator: (_, value) =>
                  formValidatorWithDefaultPropertyCode(
                    FormItemKey.定价,
                    value,
                    'number',
                  ),
              },
            ]}
          >
            <InputNumber
              placeholder="请输入"
              min={0}
              precision={2}
              max={maxInputPrice}
              className={styles.inputNumber}
              disabled={disabled}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label="出版时间"
            name="publishDate"
            required
            rules={[
              {
                required: true,
                message: '请选择出版时间',
              },
              {
                validator: (_, value) =>
                  formValidatorWithDefaultPropertyCode(
                    FormItemKey.出版时间,
                    value,
                    'date',
                  ),
              },
            ]}
          >
            <DatePicker
              placeholder="请选择"
              className={styles.dataPicker}
              picker="month"
              disabled={disabled}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label="出版社"
            name="publisher"
            required
            rules={[
              {
                required: true,
                message: '请选择出版社',
              },
              {
                validator: (_, value) =>
                  formValidatorWithDefaultPropertyCode(
                    FormItemKey.出版社,
                    value,
                    'select',
                  ),
              },
            ]}
          >
            <ApiSelect
              placeholder="请选择"
              labelInValue
              request={bossBookPublisherSelectInput}
              disabled={disabled}
            />
          </Form.Item>
        </Col>
        <Col span={6}>
          <Form.Item
            label="作者"
            name="author"
            rules={[
              {
                validator: (_, value) =>
                  formValidatorWithDefaultPropertyCode(
                    FormItemKey.作者,
                    value,
                    'string',
                  ),
              },
            ]}
          >
            <Input
              placeholder="请输入"
              showCount
              maxLength={50}
              disabled={disabled}
            />
          </Form.Item>
        </Col>
      </Row>
    </Flex>
  );
};

const useStyles = createStyles(({ token }) => ({
  container: {
    padding: `${token.paddingXS}px ${token.paddingMD}px `,
    backgroundColor: token.colorWhite,
  },
  inputNumber: {
    width: '100%',
  },
  dataPicker: {
    width: '100%',
  },
}));
