import {
  Modal,
  Typography,
  Spin,
  Form,
  Alert,
  Flex,
  msgSuccess,
} from '@slt/base-ui';
import { useCallback } from 'react';
import { VerifyCodeInput } from '@slt/biz-ui';
import { useUserInfo } from '@/store/system';
import { SmsCodeSceneType } from '@slt/utils';
import { basicClearAuthorize } from '@slt/services';
import { useMutation } from '@slt/net-query';

type UnBindShopFormValues = {
  mobile: string;
  smsCode: string;
};

interface IProps {
  shopId: string;
  onReload?: () => void;
}

export const UnBindShopModal = (props: IProps) => {
  const { shopId, onReload } = props;
  const userInfo = useUserInfo();
  const [form] = Form.useForm<UnBindShopFormValues>();
  const { mutate: unBindShop } = useMutation(basicClearAuthorize);
  const hideMiddleDigitsOfPhone = useCallback((): string | undefined => {
    const phone = userInfo?.adminMobile || userInfo?.mobile;
    if (!phone || phone === undefined) {
      return phone; // 如果电话号码为空，则直接返回
    }

    const length = phone.length;

    if (length === 11) {
      // 手机号，隐藏中间4位
      return phone.slice(0, 3) + '****' + phone.slice(7);
    } else if (length >= 7 && length <= 11) {
      // 座机号，隐藏中间3到5位
      const start = Math.floor(length / 2) - 1;
      const end = Math.ceil(length / 2) + 2;
      return phone.slice(0, start) + '***' + phone.slice(end);
    } else {
      // 其他情况，直接返回原号码
      return phone;
    }
  }, [userInfo]);
  return (
    <Modal
      title="解绑店铺"
      type="edit"
      size="xl"
      trigger={<Typography.Link>解绑</Typography.Link>}
      onOk={(cb: () => void) => {
        void form.validateFields().then(async (values) => {
          const mobile =
            values.mobile ||
            userInfo?.adminMobile ||
            (userInfo?.mobile as string);
          const res = await unBindShop({
            shopId,
            mobile,
            verificationCode: values?.smsCode,
          });
          if (res.success) {
            msgSuccess('解绑成功');
            onReload?.();
            cb();
          }
        });
      }}
    >
      <Spin spinning={false}>
        <Flex vertical gap={8}>
          <Alert
            type="error"
            message={<>解绑店铺为敏感操作，请确认您已知晓下述风险</>}
            description={
              <>
                <Typography.Paragraph>
                  1、解绑店铺后，店铺下所有待发货状态的订单都将自动调整为异常状态
                </Typography.Paragraph>
                <Typography.Paragraph>
                  2、解绑后店铺将自动禁用，不会再执行下载订单、同步发货、同步库存等操作
                </Typography.Paragraph>
                <Typography.Paragraph className="text-error">
                  3、解绑后的店铺重新授权到当前账号，将可能导致订单重复下载（高风险）
                </Typography.Paragraph>
              </>
            }
          />

          <Form form={form} enableUnsavedWarning={false}>
            <Form.Item className="m-0">
              <Typography.Paragraph>
                当前操作需要
                <Typography.Text type="warning">管理员</Typography.Text>
                进行手机验证，手机号为
                {hideMiddleDigitsOfPhone() || '-'}
              </Typography.Paragraph>
            </Form.Item>
            <Form.Item
              name="mobile"
              className="hidden"
              initialValue={userInfo?.adminMobile || userInfo?.mobile}
            >
              <input type="hidden" />
            </Form.Item>
            <Form.Item className="w-[30%]">
              <VerifyCodeInput
                formItemProps={{ name: 'smsCode', label: '验证码' }}
                sceneCode={SmsCodeSceneType.解绑店铺}
              />
            </Form.Item>
          </Form>
        </Flex>
      </Spin>
    </Modal>
  );
};
