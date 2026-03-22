import type { FormItemConfigDTO } from '@slt/base-ui';
import { mobileRegexp, numberUpperLowerCaseRegexp } from '@slt/base-utils';
import { AddressCascader, type AddressCascaderRef } from '@slt/biz-ui';
import {
  distributorMerchantSelectInputMore,
  iacUserSelectInputMore,
  tmsUserLogisticsSearchInputMore,
  type DepartmentListAllDTO,
} from '@slt/services';
import dayjs from 'dayjs';
import type { LegacyRef } from 'react';

// 表单配置
export const getBaseInfoConfigs = (props: {
  isEdit: boolean;
  isQimenOrder: boolean;
  billNoRepeatRef: React.RefObject<string | null>;
  departmentOptions: DepartmentListAllDTO[];
  getWarehouseIsCloud: (v: string) => Promise<void>;
}): FormItemConfigDTO[] => {
  const {
    isEdit,
    isQimenOrder,
    billNoRepeatRef,
    departmentOptions,
    getWarehouseIsCloud,
  } = props;
  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  return [
    {
      key: 'billNo',
      type: 'input',
      fieldProps: {
        maxLength: 20,
        disabled: qimenOrderDisabled,
      },
      formItemProps: {
        label: '单据编号',
        name: 'billNo',
        rules: [
          { required: true, message: '请输入单据编号' },
          () => ({
            validator(_, value) {
              if (!value || !billNoRepeatRef.current) {
                return Promise.resolve();
              }
              return Promise.reject(new Error(billNoRepeatRef.current));
            },
          }),
        ],
      },
    },
    {
      key: 'billDateTime',
      type: 'datePicker',
      fieldProps: {
        showTime: true,
        needMinDate: true,
      },
      formItemProps: {
        label: '单据日期',
        name: 'billDateTime',
        rules: [{ required: true, message: '请选择单据日期' }],
        initialValue: dayjs(),
      },
    },

    {
      key: 'outWarehouseId',
      type: 'warehouseSelect',
      fieldProps: {
        labelInValue: true,
        disabled: qimenOrderDisabled,
        fieldNames: { label: 'label', value: 'value' },
        params: {
          enable: true,
        },
        onChange: (v: any, option: any) => {
          getWarehouseIsCloud(v?.value);
        },
      },
      formItemProps: {
        label: '仓库',
        name: 'outWarehouseId',
        rules: [{ required: true, message: '请选择仓库' }],
      },
    },
    {
      key: 'customerId',
      type: 'clientSelect',
      fieldProps: {
        allowClear: true,
        labelInValue: true,
        params: {
          enable: true,
        },
        placeholder: '请选择客户',
        fieldNames: { label: 'label', value: 'value' },
        request: distributorMerchantSelectInputMore,
      },
      formItemProps: {
        label: '客户',
        name: 'customerId',
      },
    },
    {
      key: 'salesManId',
      type: 'staffSelect',
      fieldProps: {
        allowClear: true,
        labelInValue: true,
        params: {
          enable: true,
        },
        placeholder: '请选择业务员',
        fieldNames: { label: 'label', value: 'value' },
        request: iacUserSelectInputMore,
      },
      formItemProps: {
        label: '业务员',
        name: 'salesManId',
      },
    },
    {
      key: 'departmentId',
      type: 'cascader',
      fieldProps: {
        placeholder: '请选择部门',
        allowClear: true,
        changeOnSelect: true,
        labelInValue: true,
        fieldNames: { label: 'title', value: 'key' },
        options: departmentOptions,
      },
      formItemProps: {
        label: '部门',
        name: 'departmentId',
      },
    },
    {
      key: 'logisticsCompanyId',
      type: 'logisticsCompanySelect',
      fieldProps: {
        placeholder: '请选择物流公司',
        allowClear: true,
        labelInValue: true,
        fieldNames: { label: 'label', value: 'value' },
        request: tmsUserLogisticsSearchInputMore,
        params: { enable: true },
      },
      formItemProps: {
        label: '物流公司',
        name: 'logisticsCompanyId',
      },
    },
    {
      key: 'logisticsNo',
      type: 'input',
      formItemProps: {
        label: '物流单号',
        name: 'logisticsNo',
        rules: [
          {
            pattern: numberUpperLowerCaseRegexp,
            message: '请输入正确格式的物流单号',
          },
        ],
      },
      fieldProps: {
        maxLength: 50,
      },
    },
    {
      key: 'remark',
      type: 'textarea',
      formItemProps: {
        label: '单据备注',
        name: 'remark',
      },
      fieldProps: {
        maxLength: 200,
      },
    },
  ];
};

export const formTakeDeliveryColumns = (props: {
  addressReceiverCascaderRef: LegacyRef<AddressCascaderRef>;
}) => {
  const { addressReceiverCascaderRef } = props;
  return [
    {
      key: 'receiverUserName',
      type: 'input',
      formItemProps: {
        label: '收货人姓名',
        name: 'receiverUserName',
      },
      fieldProps: {
        maxLength: 20,
      },
    },
    {
      key: 'receiverUserTel',
      type: 'input',
      formItemProps: {
        label: '手机号',
        name: 'receiverUserTel',
        rules: [
          {
            pattern: mobileRegexp,
            message: '手机号格式不正确',
          },
        ],
      },
      fieldProps: {
        maxLength: 20,
      },
    },

    {
      key: 'receiverAddressId',
      colProps: { span: 12 },
      formItemProps: {
        label: '省市区',
        name: 'receiverAddressId',
      },
      renderFormItem: () => (
        <AddressCascader
          placeholder="请选择地址"
          allowClear
          labelInValue
          ref={addressReceiverCascaderRef}
        />
      ),
    },
    {
      key: 'receiverUserAddress',
      type: 'input',
      formItemProps: {
        label: '详细地址',
        name: 'receiverUserAddress',
      },
      fieldProps: {
        maxLength: 200,
      },
    },
  ];
};
