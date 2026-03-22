import {
  inputNumberProps,
  type FormInstance,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import {
  mobileRegexp,
  numberUpperLowerCaseRegexp,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import { AddressCascader } from '@slt/biz-ui';
import {
  basicSupplierMerchantSelectInputMore,
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
  iacUserSelectInputMore,
  tmsUserLogisticsSelectList,
  type DepartmentListAllDTO,
} from '@slt/services';
import { maxInputDecimal, maxInputDecimalValidator } from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import { useMemo } from 'react';
import type { PurchaseReturnBillDetailInfo } from './types';

const commonFormItemProps = {
  rules: [
    {
      validator: maxInputDecimalValidator,
    },
  ],
};

/**基本信息 */
export const useGetBaseInfoConfigs = (props: {
  isEdit: boolean;
  isQimenOrder: boolean;
  billNoRepeatRef: React.RefObject<string | null>;
  departmentOptions: DepartmentListAllDTO[];
  getWarehouseIsCloud: (v: string) => Promise<void>;
}): FormItemConfigDTO[] => {
  const {
    billNoRepeatRef,
    departmentOptions,
    isEdit,
    isQimenOrder,
    getWarehouseIsCloud,
  } = props;
  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  return useMemo(
    () => [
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
          // disabledDate: (current: any) =>
          //   current && current < dayjs().startOf('day'),
        },
        formItemProps: {
          label: '单据日期',
          name: 'billDateTime',
          rules: [{ required: true, message: '请选择单据日期' }],
          initialValue: dayjs(),
        },
      },
      {
        key: 'supplierId',
        type: 'supplierSelect',
        fieldProps: {
          placeholder: '请选择供应商',
          allowClear: false,
          labelInValue: true,
          fieldNames: { label: 'label', value: 'value' },
          request: basicSupplierMerchantSelectInputMore,
          params: {
            enable: true,
          },
        },
        formItemProps: {
          label: '供应商',
          name: 'supplierId',
          rules: [{ required: true, message: '请选择供应商' }],
        },
      },
      {
        key: 'warehouseId',
        type: 'warehouseSelect',
        fieldProps: {
          labelInValue: true,
          placeholder: '请选择仓库',
          allowClear: true,
          params: {
            enable: true,
          },
          fieldNames: { label: 'label', value: 'value' },
          disabled: qimenOrderDisabled,
          onChange: (v: CommonRecord, option: CommonRecord) => {
            getWarehouseIsCloud(v?.value);
          },
        },
        formItemProps: {
          label: '仓库',
          name: 'warehouseId',
          rules: [{ required: true, message: '请选择仓库' }],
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
          request: tmsUserLogisticsSelectList,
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
          showCount: true,
        },
      },
    ],
    [billNoRepeatRef, departmentOptions, qimenOrderDisabled],
  );
};

/**财务信息 */
export const getFinanceInfoConfigs = (props: {
  /**仅详情 */
  isDetail: boolean;
  form: FormInstance<PurchaseReturnBillDetailInfo>;
}): FormItemConfigDTO[] => {
  const { form } = props;
  return [
    {
      key: 'discountTotalAmount',
      type: 'inputNumberWithAuth',
      fieldProps: {
        disabled: true,
        ...inputNumberProps.price,
      },
      formItemProps: {
        label: '本单应付',
        name: 'discountTotalAmount',
        initialValue: 0,
        ...commonFormItemProps,
      },
    },
    {
      key: 'paymentAccount',
      type: 'bankAccountSelect',
      fieldProps: {
        placeholder: '请选择收款账户',
        allowClear: true,
        request: financeSettleAccountSelectInput,
        params: {
          enable: true,
        },
      },
      formItemProps: {
        label: '收款账户',
        name: 'paymentAccount',
        rules: [
          {
            validator: async (_, value) => {
              /** 收款金额 */
              const { paymentAmount = 0 } = form.getFieldsValue();
              if (Number(paymentAmount) > 0 && !value) {
                return Promise.reject(new Error('请选择收款账户'));
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'settlementType',
      type: 'settlementMethodSelect',
      fieldProps: {
        placeholder: '请选择结算方式',
        allowClear: true,
        request: financeSettleTypeConfigSelectInput,
      },
      formItemProps: {
        label: '结算方式',
        name: 'settlementType',
        // rules: [
        //   {
        //     validator: async (_, value) => {
        //       /** 收款金额 */
        //       const paymentAmount = form.getFieldValue('paymentAmount');
        //       if (!isNil(paymentAmount) && !value) {
        //         return Promise.reject('请选择结算方式');
        //       }
        //       return Promise.resolve();
        //     },
        //   },
        // ],
      },
    },
    {
      key: 'paymentAmount',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        label: '收款金额',
        name: 'paymentAmount',
        initialValue: 0,
        rules: [
          {
            validator: async (_, value: number) => {
              /** 本单应付金额 */
              const discountTotalAmount = Math.abs(
                form.getFieldsValue().discountTotalAmount || 0,
              );
              if (!isNil(value) && !isNil(discountTotalAmount)) {
                const total = retainNumberTwoDecimal(Number(value));
                if (total > discountTotalAmount) {
                  return Promise.reject(
                    new Error('收款金额不得大于本单应付金额'),
                  );
                }
              }

              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'billArrears',
      type: 'inputNumberWithAuth',
      fieldProps: {
        disabled: true,
        ...inputNumberProps.price,
      },
      formItemProps: {
        label: '本单欠款',
        name: 'billArrears',
        initialValue: 0,
        ...commonFormItemProps,
      },
    },
  ];
};

/** 收货信息 */
export const getReceiveInfoConfigs = (props: {
  isDetail: boolean;
  isCloudWarehouse: boolean;
}): FormItemConfigDTO[] => {
  const { isCloudWarehouse } = props;
  return [
    {
      key: 'receiveContacts',
      type: 'input',
      fieldProps: {},
      formItemProps: {
        label: '收货人姓名',
        name: 'receiveContacts',
        rules: [
          ...(isCloudWarehouse
            ? [{ required: true, message: '请输入收货人姓名' }]
            : []),
        ],
      },
    },
    {
      key: 'receiveMobile',
      type: 'input',
      fieldProps: {},
      formItemProps: {
        label: '手机号',
        name: 'receiveMobile',
        rules: [
          ...(isCloudWarehouse
            ? [{ required: true, message: '请输入手机号' }]
            : []),
          {
            pattern: mobileRegexp,
            message: '手机号格式不正确',
          },
        ],
      },
    },
    {
      key: 'region',
      colProps: { span: 6 },
      formItemProps: {
        label: '省市区',
        name: ['receiveAddressInfo', 'region'],
        rules: isCloudWarehouse
          ? [{ required: true, message: '请选择地址' }]
          : [],
      },
      renderFormItem: () => (
        <AddressCascader
          allowClear={false}
          placeholder="请选择发件人地址"
          labelInValue
        />
      ),
    },
    {
      key: 'detailAddress',
      colProps: { span: 6 },
      type: 'input',
      formItemProps: {
        wrapperCol: { span: 24 },
        name: ['receiveAddressInfo', 'detailAddress'],
        rules: isCloudWarehouse
          ? [{ required: true, message: '请输入详细地址' }]
          : [],
      },
      fieldProps: {
        maxLength: 200,
        showCount: true,
        placeholder: '请输入详细地址',
      },
    },
  ];
};
