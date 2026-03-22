import {
  Flex,
  Form,
  Modal,
  Radio,
  SysTooltip,
  useAuthProps,
  type FormProps,
} from '@slt/base-ui';
import {
  ContainReceiverInfoValue,
  ShareConfigTypeEnum,
  type ShareConfigModalProps,
} from '../../types';
import {
  ExportCheck,
  type ExportCheckRef,
} from '@/pages/order/orderManagement/orderList/components/exportOrder/ExportCheck';
import { useUserInfo } from '@/store/system';
import { useCallback, useRef } from 'react';
import { useMutation } from '@slt/net-query';
import { statementSmsVerify } from '@slt/services';
import { SmsCodeSceneType } from '@slt/utils';
import { useRefreshUserInfo } from '@/hooks/useRefreshUserInfo';

type FieldType = {
  /** 导出是否包含收货信息 */
  containReceiverInfo: ContainReceiverInfoValue;
};

/** 账单配置弹窗 */
export const BillConfigModal = (props: ShareConfigModalProps) => {
  const {
    configType = ShareConfigTypeEnum.分享,
    title = '分享账单配置',
    modalVisible,
    setModalVisible,
    cb,
  } = props;
  const [form] = Form.useForm<FieldType>();
  const exportCheckRef = useRef<ExportCheckRef>(null);
  const userInfo = useUserInfo();
  const { mutate: mutateStatementSmsVerify } = useMutation(statementSmsVerify);
  const { hasAuth } = useAuthProps({
    authId: '2301', //导出收件人信息
  });
  const { refreshUserInfo } = useRefreshUserInfo();

  const handleOk: FormProps<FieldType>['onFinish'] = (values) => {
    const { containReceiverInfo } = values;
    setModalVisible(false);
    /**直接导出无需验证码校验情况：
     * 1、不包含收货信息
     * 2、包含收货信息，且已校验过的
     */
    if (
      containReceiverInfo === ContainReceiverInfoValue.不包含收货信息 ||
      (containReceiverInfo === ContainReceiverInfoValue.包含收货信息 &&
        userInfo?.allowExport)
    ) {
      cb(containReceiverInfo);
    } else {
      exportCheckRef.current?.showExportCheckModal();
    }
  };

  /**导出手机号验证校验回调 */
  const handleCheckCallback = useCallback(
    async (code: string) => {
      const params = {
        code,
        mobile: userInfo?.adminMobile,
        verificationType: 1, //短信验证固定传1
        smsCodeScene: SmsCodeSceneType['数据导出'],
      };
      const res = await mutateStatementSmsVerify(params);
      if (res.success && res.data) {
        refreshUserInfo();
        cb(ContainReceiverInfoValue.包含收货信息);
      }
    },
    [cb, mutateStatementSmsVerify, userInfo?.adminMobile, refreshUserInfo],
  );

  const handleClose = () => {
    setModalVisible(false);
    form.resetFields();
  };

  return (
    <>
      <Modal
        title={title}
        type="edit"
        open={modalVisible}
        onOk={() => form.submit()}
        onCancel={handleClose}
      >
        <Flex vertical>
          <Form
            enableUnsavedWarning={false}
            form={form}
            onFinish={handleOk}
            autoComplete="off"
            initialValues={{
              containReceiverInfo: ContainReceiverInfoValue.不包含收货信息,
            }}
          >
            <Form.Item label="收货信息" name="containReceiverInfo">
              <Radio.Group>
                <Radio value={0}>
                  不包含收货信息
                  {ShareConfigTypeEnum[configType]}
                </Radio>
                <Radio value={1} disabled={!hasAuth}>
                  包含收货信息{ShareConfigTypeEnum[configType]}
                  {!hasAuth ? (
                    <SysTooltip
                      title={`无${ShareConfigTypeEnum[configType]}收件人信息权限`}
                    />
                  ) : null}
                </Radio>
              </Radio.Group>
            </Form.Item>
          </Form>
        </Flex>
      </Modal>
      <ExportCheck
        ref={exportCheckRef}
        mobile={userInfo?.adminMobile as string}
        callback={handleCheckCallback}
        title={
          configType === ShareConfigTypeEnum.分享
            ? '分享账单（包含收件人信息）'
            : '下载账单（包含收件人信息）'
        }
        okText={
          configType === ShareConfigTypeEnum.分享 ? '确认分享' : '确认下载'
        }
      />
    </>
  );
};
