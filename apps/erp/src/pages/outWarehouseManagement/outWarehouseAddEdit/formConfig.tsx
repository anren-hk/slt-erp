import {
  inputNumberProps,
  Typography,
  type FormItemConfigDTO,
  type NewFormInstance,
} from '@slt/base-ui';
import {
  callNumberRegexp,
  mobileRegexp,
  retainNumberTwoDecimal,
  type CommonRecord,
} from '@slt/base-utils';
import { AddressCascader, type AddressCascaderRef } from '@slt/biz-ui';
import {
  billQuerySaleBusinessTypes,
  distributorMerchantSelectInputMore,
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
  iacUserSelectInputMore,
  tmsUserLogisticsSearchInputMore,
  type DepartmentListAllDTO,
} from '@slt/services';
import {
  BillBusinessType,
  maxInputDecimal,
  maxInputDecimalValidator,
} from '@slt/utils';
import dayjs from 'dayjs';
import { isNil } from 'lodash-es';
import type { Ref } from 'react';
import { defaultBusinessType } from '../constants';
import type { FinanceInfoConfigsType, OutWarehouseFormValues } from '../types';

const commonFormItemProps = {
  rules: [
    {
      validator: maxInputDecimalValidator,
    },
  ],
};

/**基本信息 */
export const getBaseInfoConfigs = (props: {
  billNoRepeatRef: React.RefObject<string | null>;
  departmentOptions: DepartmentListAllDTO[];
  isDetail: boolean;
  isEdit: boolean;
  isQimenOrder: boolean;
  businessType: BillBusinessType;
  getWarehouseIsCloud: (v: string) => Promise<void>;
}): FormItemConfigDTO[] => {
  const {
    billNoRepeatRef,
    departmentOptions,
    isDetail,
    isEdit,
    isQimenOrder,
    businessType,
    getWarehouseIsCloud,
  } = props;
  // 编辑的时候，奇门的单据限制部分字段不可编辑，undefined不影响其他情况
  const qimenOrderDisabled = isQimenOrder && isEdit ? true : undefined;
  return [
    {
      key: 'businessType',
      type: 'apiSelect',
      fieldProps: {
        disabled: true,
        request: billQuerySaleBusinessTypes,
      },
      formItemProps: {
        label: '业务类型',
        name: 'businessType',
        rules: [{ required: true, message: '请选择业务类型' }],
        initialValue: defaultBusinessType,
      },
    },
    {
      key: 'billNo',
      type: 'input',
      fieldProps: {
        maxLength: 50,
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
      key: 'shopId',
      type: 'shopSelect',
      fieldProps: {
        allowClear: true,
        labelInValue: true,
        placeholder: '请选择店铺',
        params: {
          enable: true,
          permission: !isDetail,
        },
      },
      formItemProps: {
        label: '店铺',
        name: 'shopId',
        rules: [{ required: true, message: '请选择店铺' }],
      },
    },
    {
      key: 'consumerId',
      type: 'clientSelect',
      fieldProps: {
        placeholder: '请选择客户',
        allowClear: true,
        labelInValue: true,
        fieldNames: { label: 'label', value: 'value' },
        request: distributorMerchantSelectInputMore,
        params: {
          enable: true,
          permission: !isDetail,
        },
      },
      formItemProps: {
        label: '客户',
        name: 'consumerId',
        rules: [{ required: true, message: '请选择客户' }],
      },
    },
    ...(businessType === BillBusinessType.出库印刷协同 && isDetail
      ? [
          {
            type: 'input',
            key: 'bizUserName',
            formItemProps: {
              label: '业务对象',
              name: 'bizUserName',
            },
          },
        ]
      : []),
    {
      key: 'settlementTime',
      type: 'datePicker',
      formItemProps: {
        label: '还款到期时间',
        name: 'settlementTime',
      },
      fieldProps: {
        needMinDate: true,
      },
    },
    {
      key: 'warehouseId',
      type: 'warehouseSelect',
      fieldProps: {
        placeholder: '请选择仓库',
        allowClear: true,
        labelInValue: true,
        disabled: qimenOrderDisabled,
        params: {
          enable: true,
          permission: !isDetail,
          filterOwnerEnableAndNormalWarehouse: true,
        },
        onChange: (v: CommonRecord, option: CommonRecord) => {
          void getWarehouseIsCloud?.(v?.value);
        },
        fieldNames: { label: 'label', value: 'value' },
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
      key: 'buyerAccount',
      type: 'input',
      formItemProps: {
        label: '买家账号',
        name: 'buyerAccount',
      },
      fieldProps: {
        maxLength: 20,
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
        params: {
          enable: true,
        },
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
      },
      fieldProps: {
        maxLength: 50,
      },
    },
    ...(isDetail &&
    [BillBusinessType.销售出库单分销, BillBusinessType.销售出库单代销].includes(
      businessType,
    )
      ? [
          {
            key: 'supplier',
            type: 'select',
            formItemProps: {
              label: '供应商',
              name: 'supplier',
            },
            fieldProps: {
              placeholder: '请选择供应商',
              labelInValue: true,
            },
          },
        ]
      : []),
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

/**收货信息 */
export const getExpressInfoConfigs = (props: {
  form: NewFormInstance<OutWarehouseFormValues>;
  addressCascaderRef: Ref<AddressCascaderRef>;
}): FormItemConfigDTO[] => {
  const { form, addressCascaderRef } = props;
  return [
    {
      key: 'consigneeName',
      type: 'input',
      fieldProps: {
        maxLength: 50,
      },
      formItemProps: {
        label: '收货人名称',
        name: 'consigneeName',
        rules: [{ required: true, message: '请输入收货人名称' }],
      },
    },
    {
      key: 'consigneePhone',
      type: 'input',
      formItemProps: {
        label: '手机号',
        name: 'consigneePhone',
        rules: [
          {
            pattern: mobileRegexp,
            message: '手机号格式不正确',
          },
          {
            validator: async (_, value: number) => {
              //电话
              const { consigneeTelephone } = form.getFieldsValue();
              if (!value && !consigneeTelephone) {
                return Promise.reject(new Error('请输入手机号或电话'));
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'consigneeTelephone',
      type: 'input',
      formItemProps: {
        label: '电话',
        name: 'consigneeTelephone',
        rules: [
          {
            pattern: callNumberRegexp,
            message: '电话号格式不正确',
          },
          {
            validator: async (_, value: number) => {
              //手机号
              const { consigneePhone } = form.getFieldsValue();
              if (!value && !consigneePhone) {
                return Promise.reject(new Error('请输入手机号或电话'));
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'consigneeAddressId',
      colProps: { span: 12 },
      formItemProps: {
        label: '地址',
        name: 'consigneeAddressId',
        rules: [
          {
            required: true,
            message: '请选择地址',
          },
        ],
      },
      renderFormItem: () => (
        <AddressCascader
          placeholder="请选择地址"
          allowClear
          labelInValue
          ref={addressCascaderRef}
        />
      ),
    },
    {
      key: 'consigneeDetailAddress',
      type: 'input',
      colProps: { span: 12 },
      fieldProps: {
        maxLength: 200,
        placeholder: '请输入详细地址',
      },
      formItemProps: {
        wrapperCol: { span: 24 },
        name: 'consigneeDetailAddress',
        rules: [
          {
            required: true,
            message: '请输入详细地址',
          },
        ],
      },
    },
  ];
};

/**财务信息 */
export const getFinanceInfoConfigs = (props: {
  /**仅预览 */
  isDetail: boolean;
  form: NewFormInstance<OutWarehouseFormValues>;
  businessType: BillBusinessType;
  openTaxRate?: boolean;
  /**一键分摊 */
  handleQuickShare: () => void;
}): FormItemConfigDTO[] => {
  const { isDetail, form, businessType, openTaxRate, handleQuickShare } = props;

  const addPrepaidPayment = () => {
    if (
      [
        BillBusinessType['销售出库单代销'],
        BillBusinessType['销售出库单供销'],
      ].includes(businessType) &&
      isDetail
    ) {
      return [
        {
          key: 'prepaidPayment',
          type: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            label: '使用预收',
            name: 'prepaidPayment',
            initialValue: 0,
            tooltip:
              '订单发货后生成销售出库单时会自动扣减预收款抵扣客户的应收款',
          },
        },
      ];
    } else {
      return [];
    }
  };

  const freightCostForm = () => {
    if (isDetail) {
      return [
        {
          key: 'freightCostAmount',
          type: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            label: '运费成本',
            name: 'freightCostAmount',
            initialValue: 0,
          },
        },
      ];
    } else {
      return [];
    }
  };

  const addAdvancePaymentForm = () => {
    if (
      [
        BillBusinessType['销售出库单代销'],
        BillBusinessType['销售出库单分销'],
      ].includes(businessType) &&
      isDetail
    ) {
      return [
        {
          key: 'advancePayment',
          type: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            label: '使用预付',
            name: 'advancePayment',
            initialValue: 0,
            tooltip:
              '分销/代销业务类型的订单发货后生成销售出库单时会自动扣减预付款抵扣供应商的应付款',
          },
        },
      ];
    } else {
      return [];
    }
  };

  return [
    {
      key: 'discountAmount',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        label: '优惠金额',
        name: 'discountAmount',
        initialValue: 0,
        extra: !isDetail ? (
          <Typography.Link onClick={handleQuickShare}>一键分摊</Typography.Link>
        ) : null,
        ...commonFormItemProps,
      },
    },
    {
      key: 'freightAmount',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        label: '运费收入',
        name: 'freightAmount',
        initialValue: 0,
      },
    },
    {
      key: 'discountTotalAmount',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
        disabled: true,
        placeholder: '',
      },
      formItemProps: {
        label: '本单应收',
        name: 'discountTotalAmount',
        initialValue: 0,
        tooltip: `本单应收=折后${openTaxRate ? '含税' : ''}金额合计值+运费收入`,
        ...commonFormItemProps,
      },
    },
    {
      key: 'receivedAmount',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        label: '收款金额',
        name: 'receivedAmount',
        initialValue: 0,
        rules: [
          {
            validator: async (_, value: number) => {
              /**本单应收金额 */
              const { discountTotalAmount } = form.getFieldsValue();
              /**使用预收款金额 */
              const { prepaidPayment = 0 } = form.getFieldsValue();
              if (!isNil(value) && !isNil(discountTotalAmount)) {
                const total = retainNumberTwoDecimal(
                  Number(value) + Number(prepaidPayment),
                );
                if (total > discountTotalAmount) {
                  return Promise.reject(
                    new Error(
                      '收款金额和使用预收款金额总和不得大于本单应收金额',
                    ),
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
      key: 'receivedAccountId',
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
        name: 'receivedAccountId',
        rules: [
          {
            validator: async (_, value) => {
              /**收款金额 */
              const { receivedAmount = 0 } = form.getFieldsValue();
              if (Number(receivedAmount) > 0 && !value) {
                return Promise.reject(new Error('请选择收款账户'));
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    ...addPrepaidPayment(),
    {
      key: 'receivedSettlementType',
      type: 'settlementMethodSelect',
      fieldProps: {
        placeholder: '请选择结算方式',
        allowClear: true,
        request: financeSettleTypeConfigSelectInput,
      },
      formItemProps: {
        label: '结算方式',
        name: 'receivedSettlementType',
      },
    },
    {
      key: 'receivedArrears',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
        disabled: true,
        placeholder: '',
      },
      formItemProps: {
        label: '本单欠款',
        name: 'receivedArrears',
        initialValue: 0,
        tooltip: `本单欠款=本单应收-收款金额${isDetail ? '-使用预收' : ''}`,
        ...commonFormItemProps,
      },
    },
    ...freightCostForm(),
    ...addAdvancePaymentForm(),
  ];
};
