import { useEffect, useState, useCallback } from 'react';
import { Alert, Form, Input, type FormInstance } from '@slt/base-ui';

type Props = {
  title: string;
  form: FormInstance;
};

/**重复打印提示 */
export const PrintRepeatInfo = (props: Props) => {
  const { title, form } = props;
  const [randomNum, setRandomNum] = useState<number | null>();

  /**生成校验随机数 */
  const createRandomNum = useCallback(() => {
    const num = Math.floor(Math.random() * 90) + 10;
    setRandomNum(num);
    form?.setFieldsValue({ randomNum: num });
  }, [form]);

  useEffect(() => {
    createRandomNum();
  }, [createRandomNum, form]);

  return (
    <>
      <Alert
        type="warning"
        message={
          <>
            您选中的订单中包含【
            <span className="text-orange-6">已打印{title}</span>
            】的订单，是否继续打印？
          </>
        }
        className="my-sm"
      />
      <Form
        enableUnsavedWarning={false}
        form={form}
        name="printRepeatInfo"
        autoComplete="off"
        layout="inline"
      >
        <Form.Item label="" name="randomNum">
          <div>继续打印请输入 ”{randomNum}” 确认</div>
        </Form.Item>
        <Form.Item
          label=""
          name="checkRandomNum"
          rules={[
            // { required: true, message: '请输入数字校验码' },
            {
              validator: (_, value) => {
                return Number(value) === Number(randomNum)
                  ? Promise.resolve()
                  : Promise.reject(new Error('请输入正确的数字校验码'));
              },
            },
          ]}
        >
          <Input placeholder="请输入数字校验码" />
        </Form.Item>
      </Form>
    </>
  );
};
