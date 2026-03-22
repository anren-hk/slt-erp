import { uploadComponentName } from '@/hooks';
import type { FormItemConfigDTO } from '@slt/base-ui';
import { MediaUpload } from '@slt/base-ui';
import type { UploadFile } from '@slt/upload-core';
import { commonRegExp } from '@slt/utils';
import { AuthType, platformLogoUrlName } from '../constants';
import type { Options } from '../types';

export const getBaseInfoConfigs = (props: {
  dockingTypeList: Options[];
  onInputBlur: (e: React.FocusEvent<HTMLInputElement>) => void;
  onUploadChange: (list: UploadFile[]) => void;
}): FormItemConfigDTO[] => {
  const { dockingTypeList, onInputBlur, onUploadChange } = props;
  return [
    {
      key: 'platformName',
      type: 'input',
      formItemProps: {
        label: '平台名称',
        name: 'platformName',
        rules: [{ required: true, message: '请输入平台名称' }],
      },
      fieldProps: {
        maxLength: 30,
      },
    },
    {
      key: 'platformCode',
      type: 'input',
      formItemProps: {
        label: '平台代码',
        name: 'platformCode',
        rules: [
          { required: true, message: '请输入平台代码' },
          {
            pattern: commonRegExp.platformCode,
            message: '平台代码仅支持字母、数字、-',
          },
        ],
      },
      fieldProps: {
        maxLength: 30,
      },
    },
    {
      key: 'sortIndex',
      type: 'inputNumber',
      formItemProps: {
        label: '排序',
        name: 'sortIndex',
        rules: [{ required: true, message: '请输入排序' }],
      },
      fieldProps: {
        min: 0,
        max: 999,
        precision: 0,
        placeholder: '数字越小，排序越靠前',
        style: { width: '100%' },
      },
    },
    {
      key: 'dockingType',
      type: 'select',
      formItemProps: {
        label: '对接类型',
        name: 'dockingType',
        rules: [{ required: true, message: '请选择对接类型' }],
      },
      fieldProps: {
        placeholder: '请选择对接类型',
        options: dockingTypeList,
        fieldNames: {
          label: 'key',
        },
      },
    },
    {
      key: platformLogoUrlName,
      type: 'input',
      formItemProps: {
        label: '平台LOGO',
        name: platformLogoUrlName,
        rules: [
          { required: true, message: '请输入平台LOGO' },
          {
            pattern: commonRegExp.imageUrl,
            message: '请输入正确的图片链接',
          },
        ],
      },
      fieldProps: {
        onBlur: onInputBlur,
      },
      colProps: {
        span: 12,
      },
    },
    {
      key: uploadComponentName,
      formItemProps: {
        label: ' ',
        name: uploadComponentName,
        extra: '建议上传图片比例为1:1，大小2M以内',
      },
      colProps: {
        span: 24,
      },
      renderFormItem: () => (
        <MediaUpload
          showPasteArea={false}
          maxSingleSize={2}
          onChange={onUploadChange}
        />
      ),
    },
  ];
};

export const getAuthInfoConfigs = (props: {
  authTypeList: Options[];
}): FormItemConfigDTO[] => {
  const { authTypeList } = props;
  const itemUpdateConfig = {
    showCondition: [
      {
        fieldKey: 'authType',
        fieldValue: [AuthType.OrderServicesAuth],
      },
    ],
  };
  return [
    {
      key: 'authType',
      type: 'select',
      formItemProps: {
        label: '授权类型',
        name: 'authType',
        rules: [{ required: true, message: '请选择授权类型' }],
      },
      fieldProps: {
        placeholder: '请选择授权类型',
        options: authTypeList,
        fieldNames: {
          label: 'key',
        },
      },
    },
    {
      key: 'orderingFee',
      type: 'inputNumber',
      formItemProps: {
        label: '服务订购费用',
        name: 'orderingFee',
        rules: [{ required: true, message: '请输入服务订购费用' }],
      },
      fieldProps: {
        placeholder: '请输入服务订购费用',
        min: 0,
        max: 100000,
        precision: 2,
      },
      itemUpdateConfig,
    },
    {
      key: 'rate',
      type: 'inputNumber',
      formItemProps: {
        label: '平台服务费率',
        name: 'rate',
        rules: [{ required: true, message: '请输入平台服务费率' }],
      },
      fieldProps: {
        placeholder: '请输入平台服务费率',
        min: 0,
        precision: 2,
        max: 100,
        addonAfter: '%',
      },
      itemUpdateConfig,
    },
    {
      key: 'refundFee',
      type: 'inputNumber',
      formItemProps: {
        label: '服务返款费用',
        name: 'refundFee',
        rules: [{ required: true, message: '请输入服务返款费用' }],
      },
      fieldProps: {
        placeholder: '请输入服务返款费用',
        min: 0,
        max: 100000,
        precision: 2,
      },
      itemUpdateConfig,
    },
    {
      key: 'serviceOrderingUrl',
      type: 'input',
      formItemProps: {
        label: '服务订购链接',
        name: 'serviceOrderingUrl',
        rules: [
          {
            pattern: commonRegExp.url,
            message: '请输入正确的链接',
          },
        ],
      },
      colProps: {
        span: 24,
      },
      itemUpdateConfig,
    },
    {
      key: 'platformRuleUrl',
      type: 'input',
      formItemProps: {
        label: '平台规则文档',
        name: 'platformRuleUrl',
        rules: [
          {
            pattern: commonRegExp.url,
            message: '请输入正确的链接',
          },
        ],
      },
      colProps: {
        span: 24,
      },
      itemUpdateConfig,
    },
    {
      key: 'authDescUrl',
      type: 'input',
      formItemProps: {
        label: '授权说明文档',
        name: 'authDescUrl',
        rules: [
          {
            pattern: commonRegExp.url,
            message: '请输入正确的链接',
          },
        ],
      },
      colProps: {
        span: 24,
      },
      itemUpdateConfig: {
        // shouldUpdateKey: 'authType',
        showCondition: [
          {
            fieldKey: 'authType',
            fieldValue: [
              AuthType.InputAuth,
              AuthType.OrderServicesAuth,
              AuthType.DirectAuth,
              AuthType.NotRequireAuth,
            ],
          },
        ],
      },
    },
  ];
};
