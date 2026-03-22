import {
  Alert,
  Col,
  Flex,
  Form,
  FullSpin,
  Input,
  ValidTimeRangePicker,
  MediaUpload,
  NoImageSpace,
  Row,
  Select,
  type NewFormInstance,
} from '@slt/base-ui';
import { transformFileUploadData, VerificationTypeEnum } from '@slt/utils';
import { useEffect } from 'react';
import { AuthStatusEnum } from '../type';
import {
  bossCustomerAuthenticationAuditQuery,
  type ResponseCustomerAuthenticationAuditPage,
} from '@slt/services';
import { useQuery } from '@slt/net-query';
import type { CommonRecord } from '@slt/base-utils';

type CommonAuthProps = {
  record: ResponseCustomerAuthenticationAuditPage;
  /** 操作类型 */
  operationType: 'edit' | 'view';
  form: NewFormInstance<unknown>;
  /** 详情数据 */
  detailDataRef?: React.MutableRefObject<CommonRecord | null>;
};

/** 只提供数据的展示和编辑，具体的操作逻辑由外部确定 */
function CommonAuthInfo(props: CommonAuthProps) {
  const { form, record, operationType, detailDataRef } = props;

  const { data: formData, isLoading } = useQuery(
    bossCustomerAuthenticationAuditQuery({
      id: record.id,
    }),
    {
      noCache: true,
    },
  );

  useEffect(() => {
    if (formData) {
      const data = {
        ...formData,
      };

      const formInitialValues = transformFileUploadData(data, [
        'businessLicense',
        'bookLicense',
        'idCardNationalEmblem',
        'idCardFace',
      ]);
      if (detailDataRef) {
        detailDataRef.current = formData;
      }

      form.setFieldsValue(formInitialValues);
    }
  }, [formData, form, detailDataRef]);

  return (
    <Flex className="h-full w-full bg-container" vertical>
      <FullSpin spinning={isLoading} />
      {!isLoading ? (
        <>
          {formData?.authenticationStatus === AuthStatusEnum.审核不通过 ? (
            <Alert
              className="mx-sm mb-sm"
              message={`审核不通过，拒绝原因：${formData?.rejectReason || ''}`}
              type="warning"
              showIcon
            />
          ) : null}
          <Form
            disabled={operationType === 'view'}
            form={form}
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 18 }}
            className="w-full"
            enableUnsavedWarning={false}
          >
            <Form.Item
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 18 }}
              label="认证类型"
              name="authenticationType"
              rules={[{ required: true, message: '请选择认证类型' }]}
            >
              <Select disabled>
                <Select.Option value={1}>企业实名</Select.Option>
                <Select.Option value={2}>平台供货</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 18 }}
              label="企业名称"
              name="companyName"
              rules={[{ required: true, message: '请输入企业名称' }]}
            >
              <Input maxLength={50} />
            </Form.Item>
            <Form.Item
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 18 }}
              label="统一社会信用代码"
              name="unifiedSocialCreditNo"
              rules={[{ required: true, message: '请输入统一社会信用代码' }]}
            >
              <Input maxLength={20} />
            </Form.Item>
            <Form.Item wrapperCol={{ span: 24 }}>
              <Row>
                <Col span={12}>
                  <Form.Item
                    labelCol={{ span: 8 }}
                    label="营业执照"
                    name="businessLicense"
                    rules={[{ required: true, message: '请上传营业执照' }]}
                  >
                    {!formData?.businessLicense && operationType === 'view' ? (
                      <NoImageSpace />
                    ) : null}
                    <MediaUpload
                      readonly={operationType === 'view'}
                      maxCount={1}
                      maxSingleSize={5}
                      customUploadType={{
                        'image/*': ['.png', '.jpg'],
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    labelCol={{ span: 6 }}
                    label="图书许可证"
                    name="bookLicense"
                    rules={
                      record.authenticationType ===
                      VerificationTypeEnum.平台供货
                        ? [{ required: true, message: '请上传营业执照' }]
                        : undefined
                    }
                  >
                    {!formData?.bookLicense && operationType === 'view' ? (
                      <NoImageSpace />
                    ) : null}
                    <MediaUpload
                      readonly={operationType === 'view'}
                      maxCount={1}
                      maxSingleSize={5}
                      customUploadType={{
                        'image/*': ['.png', '.jpg'],
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form.Item>
            <Form.Item
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 18 }}
              label="法人姓名"
              name="legalPersonName"
              rules={[{ required: true, message: '请输入法人姓名' }]}
            >
              <Input maxLength={20} />
            </Form.Item>
            <Form.Item
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 18 }}
              label="法人身份证号"
              name="legalPersonId"
              rules={[{ required: true, message: '请输入法人身份证号' }]}
            >
              <Input maxLength={20} />
            </Form.Item>
            <Form.Item wrapperCol={{ span: 24 }}>
              <Row>
                <Col span={12}>
                  <Form.Item
                    labelCol={{ span: 8 }}
                    label="身份证国徽面"
                    name="idCardNationalEmblem"
                  >
                    {!formData?.idCardNationalEmblem &&
                    operationType === 'view' ? (
                      <NoImageSpace />
                    ) : null}
                    <MediaUpload
                      readonly={operationType === 'view'}
                      maxCount={1}
                      maxSingleSize={5}
                      customUploadType={{
                        'image/*': ['.png', '.jpg'],
                      }}
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    labelCol={{ span: 6 }}
                    label="身份证人像面"
                    name="idCardFace"
                  >
                    {!formData?.idCardFace && operationType === 'view' ? (
                      <NoImageSpace />
                    ) : null}
                    <MediaUpload
                      readonly={operationType === 'view'}
                      maxCount={1}
                      maxSingleSize={5}
                      customUploadType={{
                        'image/*': ['.png', '.jpg'],
                      }}
                    />
                  </Form.Item>
                </Col>
              </Row>
            </Form.Item>
            <Form.Item
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 14 }}
              label="证件有效期"
              name="idCardValidity"
              rules={[
                {
                  required: false,
                },
                () => ({
                  validator(_, value) {
                    if (!value) {
                      return Promise.resolve();
                    }

                    const isEmptyObject =
                      Object.getOwnPropertyNames(value).length === 0;
                    if (isEmptyObject) {
                      return Promise.resolve();
                    }
                    if (value.startTime && value.noExpiration) {
                      return Promise.resolve();
                    }
                    if (value.startTime && value.endTime) {
                      return Promise.resolve();
                    }
                    if (
                      value.startTime === '' &&
                      value.endTime === '' &&
                      (value.noExpiration === false ||
                        value.noExpiration === undefined)
                    ) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('请选择完整的证件有效期'));
                  },
                }),
              ]}
            >
              <ValidTimeRangePicker needTime={false} />
            </Form.Item>
          </Form>
        </>
      ) : null}
    </Flex>
  );
}

export default CommonAuthInfo;
