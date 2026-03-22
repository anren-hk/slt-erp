import {
  Button,
  Condition,
  ConfigForm,
  Flex,
  Form,
  MediaUpload,
  Partition,
  Typography,
} from '@slt/base-ui';
import { SubmitConfirmModal } from '../submitConfirmModal/SubmitConfirmModal';
import { SubscribeWeEasyManagementModal } from '@/pages/accountCenter/components/subscribeWeEasyManagementModal/SubscribeWeEasyManagementModal';
import { useAuthenticationContent } from './useAuthenticationContent';
import type {
  AuthenticationContentProps,
  RealNameAuthIdCardValue,
} from './AuthenticationContent.types';
import { cx } from 'antd-style';
import { PersonCardUpload } from '@slt/biz-ui';
import { isNil } from 'lodash-es';
import { PersonSexEnum } from '@slt/utils';

export const AuthenticationContent = (props: AuthenticationContentProps) => {
  const {
    form,
    confirmModalRef,
    weEasyMgmtModalRef,
    confirmLoading,
    userId,
    memberVerificationId,
    needLogin,
    containerRef,
    alreadySubmit,
    handleClose,
    handleSubmit,
    handleConfirmSubmit,
    handleWeEasyFailed,
    handleWeEasyClose,
    handleOcrIdentificationSuccess,
    handleEnterpriseLicensePicChange,
  } = useAuthenticationContent(props);

  return (
    <>
      <Form
        enableUnsavedWarning={false}
        className="h-full w-full"
        labelCol={{ span: 5 }}
        form={form}
        disabled={alreadySubmit}
      >
        <Flex
          vertical
          className="h-full w-full overflow-y-auto"
          ref={containerRef}
        >
          <Partition id="licenseInfo" title="上传执照" className="mb-xs">
            <Flex vertical>
              <Typography.Text className="mb-xs">
                <Typography.Text type="danger" className="mr-xxs">
                  *
                </Typography.Text>
                上传营业执照照片
                <Typography.Text type="warning" className="ml-sm">
                  请确保证照四边完整，避免反光、不清晰、明显折痕；不可上传扫描件、复印件、截图或翻拍
                </Typography.Text>
              </Typography.Text>
              <Form.Item
                name="enterpriseLicensePic"
                rules={[{ required: true, message: '请上传营业执照照片' }]}
              >
                <MediaUpload
                  maxCount={1}
                  readonly={alreadySubmit}
                  customUploadType={{
                    'image/*': ['.png', '.jpg', '.jpeg'],
                  }}
                  onChange={handleEnterpriseLicensePicChange}
                />
              </Form.Item>
            </Flex>

            <Flex vertical>
              <Typography.Text className="mb-xs">
                <Typography.Text type="danger" className="mr-xxs">
                  *
                </Typography.Text>
                上传出版物经营许可证
              </Typography.Text>
              <Form.Item
                name="publicationLicensePic"
                rules={[{ required: true, message: '请上传出版物经营许可证' }]}
              >
                <MediaUpload
                  maxCount={1}
                  readonly={alreadySubmit}
                  customUploadType={{
                    'image/*': ['.png', '.jpg', '.jpeg'],
                  }}
                />
              </Form.Item>
            </Flex>

            <Flex vertical>
              <Typography.Text className="mb-xs">
                <Typography.Text type="danger" className="mr-xxs">
                  *
                </Typography.Text>
                上传身份证照
                <Typography.Text type="warning" className="ml-sm">
                  请确保证照四边完整，避免反光、不清晰、明显折痕；不可上传扫描件、复印件、截图或翻拍
                </Typography.Text>
              </Typography.Text>
              <Form.Item
                name="idCard"
                rules={[
                  {
                    validator: (_, value: Partial<RealNameAuthIdCardValue>) => {
                      const { front, back } = value || {};
                      if (isNil(front) || isNil(back)) {
                        return Promise.reject(new Error('请上传身份证照'));
                      }

                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <PersonCardUpload
                  disabled={alreadySubmit}
                  onOcrSuccess={handleOcrIdentificationSuccess}
                />
              </Form.Item>
            </Flex>
          </Partition>
          <Partition id="enterpriseInfo" title="企业基本信息" className="mb-xs">
            <ConfigForm
              proportion={2}
              list={[
                {
                  type: 'input',
                  formItemProps: {
                    label: '企业名称',
                    name: 'enterpriseName',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
                {
                  type: 'input',
                  formItemProps: {
                    label: '营业执照号',
                    name: 'enterpriseLicenseCode',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
                {
                  type: 'lifespanRangePicker',
                  formItemProps: {
                    label: '执照有效期',
                    name: 'licenseDate',
                    rules: [{ required: true, message: '请选择执照有效期' }],
                  },
                  fieldProps: {
                    needMinDate: true,
                    needTime: false,
                    singleSideEditable: true,
                    format: 'YYYY-MM-DD',
                    fieldNames: {
                      start: 'start',
                      end: 'end',
                      longValid: 'longValid',
                    },
                  },
                },
                {
                  type: 'input',
                  formItemProps: {
                    label: '企业地址',
                    name: 'enterpriseLicenseAddress',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
                {
                  type: 'textarea',
                  formItemProps: {
                    label: '经营范围',
                    name: 'enterpriseLicenseContent',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                    maxLength: 1000,
                    showCount: true,
                  },
                },
              ]}
            />
          </Partition>
          <Partition id="legalPersonInfo" title="法人信息" className="mb-xs">
            <ConfigForm
              proportion={2}
              list={[
                {
                  type: 'input',
                  formItemProps: {
                    label: '法人真实名称',
                    name: 'legalPersonRealName',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
                {
                  type: 'input',
                  formItemProps: {
                    label: '法人身份证号',
                    name: 'legalPersonCardNo',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
                {
                  type: 'select',
                  formItemProps: {
                    label: '法人性别',
                    name: 'legalPersonSex',
                    rules: [{ required: true, message: '请选择法人性别' }],
                  },
                  fieldProps: {
                    placeholder: '请选择',
                    options: [
                      { label: '女', value: PersonSexEnum.女 },
                      { label: '男', value: PersonSexEnum.男 },
                    ],
                  },
                },
                {
                  type: 'input',
                  formItemProps: {
                    label: '签发机关',
                    name: 'legalPersonCardSignOrganization',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
                {
                  type: 'lifespanRangePicker',
                  formItemProps: {
                    label: '身份证有效期',
                    name: 'idCardDate',
                    rules: [{ required: true, message: '请选择身份证有效期' }],
                  },
                  fieldProps: {
                    needMinDate: true,
                    needTime: false,
                    singleSideEditable: true,
                    format: 'YYYY-MM-DD',
                    fieldNames: {
                      start: 'start',
                      end: 'end',
                      longValid: 'longValid',
                    },
                  },
                },
                {
                  type: 'input',
                  formItemProps: {
                    label: '法人地址',
                    name: 'legalPersonAddress',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
              ]}
            />
          </Partition>
          <Partition id="beneficiaryInfo" title="受益人信息" className="mb-xs">
            <ConfigForm
              proportion={2}
              list={[
                {
                  type: 'input',
                  formItemProps: {
                    label: '受益所有人',
                    name: 'beneficiary',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
              ]}
            />
          </Partition>
          <Partition id="depositAccount" title="基本存款帐户编号">
            <ConfigForm
              proportion={2}
              list={[
                {
                  type: 'input',
                  formItemProps: {
                    label: '基本存款帐户编号',
                    name: 'savingAccountCode',
                    tooltip: '开户许可证左上角核准号',
                    rules: [{ required: true }],
                  },
                  fieldProps: {
                    placeholder: '请输入',
                  },
                },
              ]}
            />
          </Partition>
        </Flex>
      </Form>

      <Flex
        className={cx(
          'fixed bottom-0 right-0 z-50 border-t border-solid border-fill bg-white px-base py-sm',
          needLogin ? 'left-[60px]' : 'left-0',
        )}
        justify="flex-end"
        gap={8}
      >
        <Condition visible={needLogin}>
          <Button size="large" onClick={handleClose}>
            取消
          </Button>
        </Condition>
        <Button
          size="large"
          type="primary"
          loading={confirmLoading}
          onClick={handleSubmit}
        >
          提交
        </Button>
      </Flex>

      <SubmitConfirmModal
        ref={confirmModalRef}
        pageForm={form}
        onSubmitConfirm={handleConfirmSubmit}
      />

      <SubscribeWeEasyManagementModal
        ref={weEasyMgmtModalRef}
        userId={userId}
        memberVerificationId={memberVerificationId}
        onFailed={handleWeEasyFailed}
        onClose={handleWeEasyClose}
      />
    </>
  );
};
