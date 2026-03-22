import {
  MediaUpload,
  NoImageSpace,
  Typography,
  UploadTypeEnum,
  ValidTimeRangePicker,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import type { AuthStatusTypeEnum } from './type';
import type { ResponseCustomerAuthenticationInfoData } from '@slt/services';
import { defaultDateFormat } from '@slt/base-utils';
import { enumToOptions, VerificationTypeEnum } from '@slt/utils';
import { AuthTypeEnum } from './constants';
import type { RealNameAuthIdCardValue } from '../realNameAuthentication/components/authenticationContent/AuthenticationContent.types';
import { isNil } from 'lodash-es';
import { PersonCardUpload } from '@slt/biz-ui';

const { Text } = Typography;

export const baseInfoList: FormItemConfigDTO[] = [
  {
    key: 'tenantName',
    type: 'input',
    formItemProps: {
      label: '公司名称',
      name: 'tenantName',
      rules: [{ required: true, message: '请输入公司名称' }],
    },
    fieldProps: {
      maxLength: 50,
    },
  },
  {
    key: 'contacts',
    type: 'input',
    formItemProps: {
      label: '联系人',
      name: 'contacts',
    },
    fieldProps: {
      maxLength: 20,
    },
  },
  {
    key: 'gmtCreate',
    type: 'datePicker',
    formItemProps: {
      label: '注册时间',
      name: 'gmtCreate',
    },
    fieldProps: {
      showTime: true,
      format: defaultDateFormat.time,
      suffixIcon: false,
      disabled: true,
    },
  },
  {
    key: 'tenantLogo',
    type: 'mediaUpload',
    colProps: { span: 24 },
    formItemProps: {
      label: (
        <Text>
          公司logo
          <Typography.Text type="secondary" className="ml-sm text-description">
            图片支持上传png、jpeg、jpg格式；不超过5M
          </Typography.Text>
        </Text>
      ),
      name: 'tenantLogo',
      layout: 'vertical',
    },
    fieldProps: {
      maxCount: 1,
      maxSingleSize: 5,
      uploadType: [UploadTypeEnum.Image],
    },
  },
];

export const getCertificationInfoList = ({
  getAuthTagInfo,
  authenticationInfo,
}: {
  getAuthTagInfo: (
    status: AuthStatusTypeEnum | undefined,
    authId: string | undefined,
    authType: number,
  ) => JSX.Element | null;
  authenticationInfo?: ResponseCustomerAuthenticationInfoData;
}) => {
  const list: FormItemConfigDTO[] = [
    {
      formItemProps: {
        label: '企业实名：',
        name: 'enterpriseCertification',
      },
      renderFormItem: () =>
        getAuthTagInfo(
          authenticationInfo?.companyAuthenticationStatus,
          authenticationInfo?.companyAuthenticationId,
          1,
        ),
    },
    {
      formItemProps: {
        label: '平台供货：',
        name: 'platformSupply',
      },
      renderFormItem: () =>
        getAuthTagInfo(
          authenticationInfo?.platformSupplierStatus,
          authenticationInfo?.platformSupplierId,
          2,
        ),
    },
  ];
  return list;
};

/** 企业信息 */
export const getCommonAuthCompanyInfo = (options: {
  businessLicense?: string[];
  bookLicense?: string[];
  operationType?: string;
  pageType: VerificationTypeEnum;
}) => {
  const { businessLicense, bookLicense, operationType, pageType } = options;
  const noBusinessLicense =
    (!businessLicense || businessLicense.length === 0) &&
    operationType === 'view';
  const noBookLicense =
    (!bookLicense || bookLicense.length === 0) && operationType === 'view';
  const list: FormItemConfigDTO[] = [
    {
      key: 'authenticationType',
      type: 'select',
      formItemProps: {
        label: '认证类型',
        name: 'authenticationType',
        rules: [{ required: true, message: '请选择认证类型' }],
      },
      fieldProps: {
        disabled: true,
        options: enumToOptions(AuthTypeEnum),
      },
    },
    {
      key: 'companyName',
      type: 'input',
      formItemProps: {
        label: '企业名称',
        name: 'companyName',
        rules: [{ required: true, message: '请输入企业名称' }],
      },
      fieldProps: {
        maxLength: 50,
      },
    },
    {
      key: 'unifiedSocialCreditNo',
      type: 'input',
      formItemProps: {
        labelCol: { span: 7 },
        label: '统一社会信用代码',
        name: 'unifiedSocialCreditNo',
        rules: [{ required: true, message: '请输入统一社会信用代码' }],
      },
      fieldProps: {
        maxLength: 20,
      },
    },
    {
      formItemProps: {
        label: (
          <Text className="text-center">
            营业执照
            <Text className="ml-sm text-description">
              支持jpg，png，大小不超过5M
            </Text>
          </Text>
        ),
        name: 'businessLicense',
        layout: 'vertical',
        rules: [{ required: true, message: '请上传营业执照' }],
      },
      colProps: {
        span: 24,
      },
      renderFormItem: () => (
        <>
          {noBusinessLicense ? <NoImageSpace /> : null}
          <MediaUpload
            readonly={operationType === 'view'}
            maxCount={1}
            maxSingleSize={5}
            customUploadType={{
              'image/*': ['.png', '.jpg'],
            }}
          />
        </>
      ),
    },
    {
      formItemProps: {
        label: (
          <Text className="text-center">
            图书许可证
            <Text className="ml-sm text-description">
              支持jpg，png，大小不超过5M
              {pageType === VerificationTypeEnum.企业实名 ? (
                <Text>
                  ，
                  <Text className="text-warning">
                    上传后将同时申请平台供货认证
                  </Text>
                </Text>
              ) : (
                ''
              )}
            </Text>
          </Text>
        ),
        name: 'bookLicense',
        layout: 'vertical',
        rules: [
          {
            required: pageType === VerificationTypeEnum.平台供货,
            message: '请上传图书许可证',
          },
        ],
      },
      colProps: {
        span: 24,
      },
      renderFormItem: () => (
        <>
          {noBookLicense ? <NoImageSpace /> : null}
          <MediaUpload
            readonly={operationType === 'view'}
            maxCount={1}
            maxSingleSize={5}
            customUploadType={{
              'image/*': ['.png', '.jpg'],
            }}
          />
        </>
      ),
    },
  ];
  return list;
};

/** 法人信息 */
export const getCommonAuthLegalPersonInfo = (options: {
  operationType?: string;
}) => {
  const { operationType } = options;
  const list: FormItemConfigDTO[] = [
    {
      key: 'legalPersonName',
      type: 'input',
      formItemProps: {
        label: '法人姓名',
        name: 'legalPersonName',
        rules: [{ required: true, message: '请输入法人姓名' }],
      },
      fieldProps: {
        maxLength: 20,
      },
    },
    {
      key: 'legalPersonId',
      type: 'input',
      formItemProps: {
        label: '法人身份证号',
        labelCol: { span: 6 },
        name: 'legalPersonId',
        rules: [{ required: true, message: '请输入法人身份证号' }],
      },
      fieldProps: {
        maxLength: 20,
      },
    },
    {
      formItemProps: {
        label: '证件有效期',
        name: 'idCardValidity',
        rules: [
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
        ],
      },
      renderFormItem: () => (
        <ValidTimeRangePicker
          needTime={false}
          disabled={operationType === 'view'}
        />
      ),
    },
    {
      formItemProps: {
        label: '身份证照',
        name: 'idCard',
        rules: [
          {
            validator: (_, value: Partial<RealNameAuthIdCardValue>) => {
              const { front, back } = value || {};
              if (isNil(front) || isNil(back)) {
                return Promise.reject(new Error('请上传身份证照'));
              }

              return Promise.resolve();
            },
          },
        ],
      },
      renderFormItem: () => (
        <PersonCardUpload disabled={operationType === 'view'} />
      ),
    },
  ];
  return list;
};
