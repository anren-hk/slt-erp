import { BusinessPurpose, SetMerchantTag } from '@/components/biz';
import type { FormItemConfigDTO } from '@slt/base-ui';
import { Flex, Form, inputNumberProps, Switch } from '@slt/base-ui';
import { SelectTagModalUseCase } from '@slt/biz-ui';
import {
  BasicTagType,
  userLikeName,
  type CooperationDetailList,
} from '@slt/services';
import {
  BusinessPurposeType,
  CustomerType,
  DistributorLevelEnum,
  enumToOptions,
} from '@slt/utils';

export function getSupplierBaseInfoConfigs({
  mode,
  showCooperationDetail,
  openTaxRate,
  onMerchantNameBlur,
  onOpenInviteModal,
  cooperationDetailList,
  merchantSupplierOptions,
  showCooperationDetailList,
}: {
  mode: 'add' | 'edit';
  showCooperationDetail?: boolean;
  openTaxRate?: boolean;
  onMerchantNameBlur: () => void;
  onOpenInviteModal?: () => void;
  cooperationDetailList?: CooperationDetailList[];
  merchantSupplierOptions?: (
    | {
        label: string;
        value: string | number;
      }
    | undefined
  )[];
  showCooperationDetailList?: () => void;
}) {
  const supplierBaseInfoConfigs: FormItemConfigDTO[] = [
    {
      key: 'merchantCustomName',
      type: 'input',
      fieldProps: {
        maxLength: 50,
        onBlur: onMerchantNameBlur,
      },
      formItemProps: {
        label: '供应商名称',
        name: 'merchantCustomName',
        rules: [{ required: true, message: '供应商名称不能为空' }],
      },
    },
    {
      key: 'merchantNo',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '供应商编码',
        name: 'merchantNo',
        rules: [{ required: true, message: '供应商编码不能为空' }],
      },
    },
    {
      key: 'merchantSupplierType',
      type: 'select',
      fieldProps: {
        labelInValue: true,
        allowClear: true,
        options: merchantSupplierOptions,
        disabled: mode === 'edit',
        onChange: showCooperationDetailList,
      },
      formItemProps: {
        label: '供应商类型',
        name: 'merchantSupplierType',
        initialValue: { value: 1, label: '普通供应商' },
        rules: [{ required: true, message: '供应商类型不能为空' }],
      },
    },
    ...(openTaxRate
      ? [
          {
            key: 'tax',
            type: 'inputNumber',
            formItemProps: {
              label: '采购税率(%)',
              name: 'tax',
            },
            fieldProps: {
              placeholder: '请输入',
              ...inputNumberProps.taxRate,
            },
          },
        ]
      : []),
    {
      key: 'merchantShortName',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '简称',
        name: 'merchantShortName',
      },
    },
    {
      key: 'spellCode',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '拼音码',
        name: 'spellCode',
      },
    },
    {
      key: 'tagList',
      renderFormItem: () => (
        <SetMerchantTag
          useCase={SelectTagModalUseCase['供应商']}
          tagType={BasicTagType['供应商标签']}
        />
      ),
      formItemProps: {
        label: '供应商标签',
        name: 'tagList',
      },
    },
    {
      key: 'sales',
      type: 'staffSelect',
      fieldProps: {
        labelInValue: true,
        request: userLikeName,
      },
      formItemProps: {
        label: '所属销售',
        name: 'sales',
      },
    },
    {
      key: 'purchaseDiscount',
      type: 'inputNumber',
      fieldProps: {
        min: 0,
        max: 10,
        precision: 2,
        step: 0.01,
      },
      formItemProps: {
        label: '采购折扣',
        name: 'purchaseDiscount',
      },
    },

    ...(showCooperationDetail
      ? [
          {
            key: 'cooperationDetailList',
            formItemProps: {
              label: '业务用途',
              name: 'cooperationDetailList',
            },
            renderFormItem: () => (
              <BusinessPurpose
                id="cooperationDetailList"
                type="supplier"
                mode={mode}
                showOnlineDistribution={cooperationDetailList?.some(
                  (item) =>
                    item.businessPurpose ===
                    BusinessPurposeType.OnlineDistribution,
                )}
                showOfflinePurchase={cooperationDetailList?.some(
                  (item) =>
                    item.businessPurpose ===
                    BusinessPurposeType.OfflinePurchase,
                )}
              />
            ),
            colProps: {
              span: 24,
            },
          },
        ]
      : []),
    {
      key: 'remark',
      type: 'textarea',
      formItemProps: {
        label: '备注',
        name: 'remark',
      },
      fieldProps: {
        maxLength: 255,
      },
      colProps: {
        span: 12,
      },
    },
  ];

  return supplierBaseInfoConfigs;
}

export function getDistributorBaseInfoConfigs({
  mode,
  onMerchantNameBlur,
  cooperationDetailList,
  hiddenFields = [], // 接受一个字段名数组来动态控制哪些字段不展示
  openTaxRate,
}: {
  mode: 'add' | 'edit';
  onMerchantNameBlur: () => void;
  cooperationDetailList?: CooperationDetailList[];
  hiddenFields?: string[]; // 需要隐藏的字段 key 数组
  openTaxRate?: boolean;
}) {
  const distributorBaseInfoConfigs: FormItemConfigDTO[] = [
    {
      key: 'merchantCustomName',
      type: 'input',
      fieldProps: {
        maxLength: 50,
        onBlur: onMerchantNameBlur,
      },
      formItemProps: {
        label: '客户名称',
        name: 'merchantCustomName',
        rules: [{ required: true, message: '客户名称不能为空' }],
      },
    },
    {
      key: 'merchantNo',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '客户编码',
        name: 'merchantNo',
        rules: [{ required: true, message: '客户编码不能为空' }],
      },
    },

    {
      key: 'merchantCustomerType',
      type: 'select',
      fieldProps: {
        options: enumToOptions(CustomerType),
      },
      formItemProps: {
        label: '客户类型',
        name: 'merchantCustomerType',
        initialValue: CustomerType['分销'],
        rules: [{ required: true, message: '客户类型不能为空' }],
      },
    },
    {
      key: 'distributorLevel',
      type: 'select',
      fieldProps: {
        options: enumToOptions(DistributorLevelEnum),
      },
      formItemProps: {
        label: '折扣等级',
        name: 'distributorLevel',
        rules: [{ required: true, message: '折扣等级不能为空' }],
      },
    },
    ...(openTaxRate
      ? [
          {
            key: 'tax',
            type: 'inputNumber',
            formItemProps: {
              label: '销售税率(%)',
              name: 'tax',
            },
            fieldProps: {
              placeholder: '请输入',
              ...inputNumberProps.taxRate,
            },
          },
        ]
      : []),
    {
      key: 'merchantShortName',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '简称',
        name: 'merchantShortName',
      },
    },
    {
      key: 'spellCode',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '拼音码',
        name: 'spellCode',
      },
    },
    {
      key: 'sales',
      type: 'staffSelect',
      fieldProps: {
        labelInValue: true,
        request: userLikeName,
      },
      formItemProps: {
        label: '所属销售',
        name: 'sales',
      },
    },
    {
      key: 'tagList',
      renderFormItem: () => (
        <SetMerchantTag
          useCase={SelectTagModalUseCase['客户']}
          tagType={BasicTagType['客户标签']}
        />
      ),
      formItemProps: {
        label: '客户标签',
        name: 'tagList',
      },
    },

    {
      key: 'cooperationDetailList',
      formItemProps: {
        label: '业务用途',
        name: 'cooperationDetailList',
        // extra:
        //   mode === 'add' ? null : (
        //     <Text type="secondary">机器人收单和线上分销不可同时开启</Text>
        //   ),
      },
      renderFormItem: () => (
        <BusinessPurpose
          id="cooperationDetailList"
          type="distributor"
          mode={mode}
          showOnlineDistribution={cooperationDetailList?.some(
            (item) =>
              item.businessPurpose === BusinessPurposeType.OnlineDistribution,
          )}
        />
      ),
      colProps: {
        span: 24,
      },
    },

    {
      key: 'remark',
      type: 'textarea',
      formItemProps: {
        label: '备注',
        name: 'remark',
      },
      fieldProps: {
        maxLength: 255,
      },
      colProps: {
        span: 16,
      },
    },
  ];

  // 遍历 distributorBaseInfoConfigs，去除在 hiddenFields 中的字段
  return distributorBaseInfoConfigs.filter(
    (config) => config.key && !hiddenFields.includes(config.key),
  );
}

export const getSynergyConfigs = (
  handleSwitchChange: (val: boolean) => void,
) => {
  const configs: FormItemConfigDTO[] = [
    {
      key: 'billSynergy',
      needFormItemWrap: false,
      renderFormItem: () => (
        <Flex align="center">
          <Form.Item
            label="财务单据协同"
            name="billSynergy"
            valuePropName="checked"
            className="mb-0 w-[150px]"
          >
            <Switch
              onChange={(val) => {
                handleSwitchChange(val);
              }}
            />
          </Form.Item>
          <span className="text-description">
            开启后，支持此用户推送财务单据到我的账号中（收付款单/预收预付款单）。
          </span>
        </Flex>
      ),
    },
    {
      key: 'allowGetAccountInfo',
      type: 'checkbox',
      formItemProps: {
        label: ' ',
        name: 'allowGetAccountInfo',
        valuePropName: 'checked',
      },
      fieldProps: {
        children: (
          <span className="text-description">
            允许对方获取我的账户信息（启用状态的账户名称及编码），便于财务打款协同。
          </span>
        ),
      },
      itemUpdateConfig: {
        showCondition: [{ fieldKey: 'billSynergy', fieldValue: [true] }],
      },
    },
  ];
  return configs;
};
