import {
  Button,
  Flex,
  Form,
  Input,
  MediaUpload,
  Select,
  Typography,
  UploadTypeEnum,
  type UploadFile,
  message,
} from '@slt/base-ui';
import { DemandFeedbackOrigin, commonRegExp } from '@slt/utils';
import { UploadStatus } from '@slt/upload-core';
import { useMutation, useQuery } from '@slt/net-query';
import {
  bossDemandFeedbackAdd,
  bossDemandFeedbackDemandModuleSelect,
  type BossDemandFeedbackAddParams,
} from '@slt/services';
import { useUserInfo } from '@/store/system';
import { useEffect } from 'react';

const DemandFeedback = () => {
  const [form] = Form.useForm<any>();
  const userInfo = useUserInfo();
  const { mutate: bossDemandFeedbackAddMutate } = useMutation(
    bossDemandFeedbackAdd,
  );

  const { data: bossDemandFeedbackDemandModuleOptions } = useQuery(
    bossDemandFeedbackDemandModuleSelect(),
  );

  useEffect(() => {
    form.setFieldsValue({
      mobile: userInfo?.mobile ?? '',
    });
  }, [form, userInfo?.mobile]);

  const onFormFinish = (values: BossDemandFeedbackAddParams | undefined) => {
    if (!values) {
      return;
    }

    bossDemandFeedbackAddMutate({
      ...values,
      attachments: values.attachments?.map((val) => val.url),
      feedbackSource: DemandFeedbackOrigin.用户首页反馈,
    }).then(({ data }) => {
      if (data) {
        message.success('反馈成功');
        form.resetFields();
      }
    });
  };

  return (
    <>
      <Flex justify="space-between" align="center" gap="small">
        <Typography.Title level={4}>需求反馈</Typography.Title>
      </Flex>
      <Form
        enableUnsavedWarning={false}
        id="staffAddBaseForm"
        form={form}
        onFinish={onFormFinish}
        className="mt-[12px]"
      >
        <Form.Item
          rules={[
            {
              required: true,
              message: '请输入反馈内容',
            },
            {
              min: 5,
              message: '请尽量准确描述诉求，5-200字以内',
            },
          ]}
          label=""
          name="demandDescription"
          style={{ marginBottom: 12 }}
        >
          <Input.TextArea
            placeholder="请输入需求、改进意见、反馈程序缺陷等、200字以内"
            maxLength={200}
            allowClear
            autoSize={{ minRows: 2, maxRows: 4 }}
          />
        </Form.Item>
        <Form.Item
          label=""
          name="mobile"
          rules={[
            {
              pattern: commonRegExp.landlineAndMobile,
              message: '请输入正确的号码',
            },
          ]}
          style={{ marginBottom: 12 }}
        >
          <Input placeholder="请输入联系电话" maxLength={11} />
        </Form.Item>
        <Form.Item
          label=""
          name="demandModule"
          style={{ paddingBottom: 0, marginBottom: 12 }}
        >
          <Select
            mode="multiple"
            allowClear
            fieldNames={{
              label: 'key',
              value: 'value',
            }}
            placeholder="请选择模块"
            options={bossDemandFeedbackDemandModuleOptions}
          />
        </Form.Item>

        <Form.Item
          name="attachments"
          extra="请复制粘贴图片或点击上传,仅支持上传图片,最多三张,单张不超过5M"
          rules={[
            {
              validateTrigger: 'onBlur',
              validator: (_, value: UploadFile[]) => {
                if (!value) {
                  return Promise.resolve();
                }

                const isAllSuccess = value.every(
                  (file) => file.status === UploadStatus.Done,
                );

                if (!isAllSuccess) {
                  return Promise.reject(new Error('存在图片没有上传成功'));
                }
                return Promise.resolve();
              },
            },
          ]}
          style={{ marginBottom: 12 }}
        >
          <MediaUpload
            maxCount={3}
            maxSingleSize={5}
            uploadPlaceholder="点击上传"
            uploadType={[UploadTypeEnum.Image]}
          />
        </Form.Item>

        <Form.Item style={{ marginBottom: 0 }}>
          <Button style={{ width: '100%' }} type="primary" htmlType="submit">
            立即提交
          </Button>
        </Form.Item>
      </Form>
    </>
  );
};

export default DemandFeedback;
