import {
  inputNumberProps,
  Typography,
  type FormInstance,
  type FormItemConfigDTO,
} from '@slt/base-ui';
import {
  callNumberRegexp,
  mobileRegexp,
  type CommonRecord,
} from '@slt/base-utils';
import { AddressCascader, type AddressCascaderRef } from '@slt/biz-ui';
import {
  billSalesReturnBusinessType,
  distributorMerchantSelectInputMore,
  financeSettleAccountSelectInput,
  financeSettleTypeConfigSelectInput,
  iacUserSelectInputMore,
  tmsUserLogisticsSearchInputMore,
  type DepartmentListAllDTO,
} from '@slt/services';
import { BillBusinessType } from '@slt/utils';
import {
  BillTypeEnum,
  maxInputDecimal,
  maxInputDecimalValidator,
} from '@slt/utils';

import dayjs from 'dayjs';
import type { Ref } from 'react';
import { defaultBusinessType } from '../constants';
import type { SalesReturnedFormFields } from '../types';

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
      key: 'businessType',
      type: 'apiSelect',
      fieldProps: {
        disabled: true,
        request: billSalesReturnBusinessType,
        params: { billType: BillTypeEnum.销售退货单 },
      },
      formItemProps: {
        label: '业务类型',
        name: 'businessType',
        rules: [{ required: true, message: '请选择业务类型' }],
        initialValue: defaultBusinessType,
      },
    },
    {
      key: 'shopId',
      type: 'shopSelect',
      fieldProps: {
        allowClear: true,
        labelInValue: true,
        placeholder: '请选择店铺',
        params: { enable: true, permission: !isDetail },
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
        allowClear: false,
        labelInValue: true,
        fieldNames: { label: 'label', value: 'value' },
        request: distributorMerchantSelectInputMore,
        params: {
          enable: true,
          permission: !isDetail,
        },
      },
      formItemProps: {
        label: '退货客户',
        name: 'consumerId',
        rules: [{ required: true, message: '请选择客户' }],
      },
    },
    {
      key: 'warehouseId',
      type: 'warehouseSelect',
      fieldProps: {
        placeholder: '请选择退回仓库',
        allowClear: false,
        labelInValue: true,
        fieldNames: { label: 'label', value: 'value' },
        disabled: qimenOrderDisabled,
        onChange: (v: CommonRecord, option: CommonRecord) => {
          void getWarehouseIsCloud(v?.value);
        },
        params: {
          enable: true,
          permission: !isDetail,
          filterOwnerEnableAndNormalWarehouse: true,
        },
      },
      formItemProps: {
        label: '退回仓库',
        name: 'warehouseId',
        rules: [{ required: true, message: '请选择退回仓库' }],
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
        placeholder: '请选择退货物流',
        allowClear: true,
        labelInValue: true,
        fieldNames: { label: 'label', value: 'value' },
        request: tmsUserLogisticsSearchInputMore,
        params: {
          enable: true,
        },
      },
      formItemProps: {
        label: '退货物流',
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
    [
      BillBusinessType.销售退货单分销退货,
      BillBusinessType.销售退货单代销退货,
    ].includes(businessType)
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
  form: FormInstance;
  addressCascaderRef: Ref<AddressCascaderRef>;
  isDetail: boolean;
}): FormItemConfigDTO[] => {
  const { form, addressCascaderRef, isDetail } = props;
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
        ],
      },
    },
    {
      key: 'consigneeAddressId',
      colProps: { span: 12 },
      formItemProps: {
        label: '地址',
        name: 'consigneeAddressId',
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
      },
    },
  ];
};

/**财务信息 */
export const getFinanceInfoConfigs = (props: {
  /**仅预览 */
  isDetail: boolean;
  form: FormInstance<SalesReturnedFormFields>;
  /**供应商可用预付款总额 */
  accountAdvanceAmount: number;
  /**剩余可用预付款总额 */
  restAdvancePayment: number;
  /** 是否开启管税 */
  openTaxRate?: boolean;
  /**一键分摊 */
  handleQuickShare: () => void;
}): FormItemConfigDTO[] => {
  const {
    isDetail,
    form,
    accountAdvanceAmount,
    restAdvancePayment,
    openTaxRate,
    handleQuickShare,
  } = props;

  const returnFreightIncomeAmount = isDetail
    ? [
        {
          key: 'returnFreightIncomeAmount',
          type: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            label: '退运费收入',
            name: 'returnFreightIncomeAmount',
            initialValue: 0,
          },
        },
      ]
    : [];

  const returnFreightCostAmount = isDetail
    ? [
        {
          key: 'freightCostAmount',
          type: 'inputNumber',
          fieldProps: {
            ...inputNumberProps.price,
            min: 0,
            max: maxInputDecimal,
          },
          formItemProps: {
            label: '退运费成本',
            name: 'freightCostAmount',
            initialValue: 0,
          },
        },
      ]
    : [];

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
    ...returnFreightIncomeAmount,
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
        ...commonFormItemProps,
        tooltip: `本单应收=-（折后${openTaxRate ? '含税' : ''}金额合计值+退运费收入）`,
      },
    },
    {
      key: 'payableAmount',
      type: 'inputNumber',
      fieldProps: {
        ...inputNumberProps.price,
        min: 0,
        max: maxInputDecimal,
      },
      formItemProps: {
        label: '付款金额',
        name: 'payableAmount',
        initialValue: 0,
      },
    },
    {
      key: 'payableAccountId',
      type: 'bankAccountSelect',
      fieldProps: {
        placeholder: '请选择付款账户',
        allowClear: true,
        request: financeSettleAccountSelectInput,
        params: {
          enable: true,
        },
      },
      formItemProps: {
        label: '付款账户',
        name: 'payableAccountId',
        rules: [
          {
            validator: async (_, value) => {
              /** 付款金额 */
              const { payableAmount = 0 } = form.getFieldsValue();
              if (Number(payableAmount) > 0 && !value) {
                return Promise.reject(new Error('请选择付款账户'));
              }
              return Promise.resolve();
            },
          },
        ],
      },
    },
    {
      key: 'payableSettlementType',
      type: 'settlementMethodSelect',
      fieldProps: {
        placeholder: '请选择结算方式',
        allowClear: true,
        request: financeSettleTypeConfigSelectInput,
      },
      formItemProps: {
        label: '结算方式',
        name: 'payableSettlementType',
      },
    },
    {
      key: 'payableArrears',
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
        name: 'payableArrears',
        initialValue: 0,
        ...commonFormItemProps,
        tooltip: '本单欠款=本单应收+付款金额',
      },
    },
    ...returnFreightCostAmount,
    // {
    //   key: 'preReceivableAmount',
    //   type: 'inputNumber',
    //   fieldProps: {
    //     ...inputNumberProps.price,
    //     min: 0,
    //     max: maxInputDecimal,
    //     disabled: true,
    //     placeholder: '',
    //   },
    //   formItemProps: {
    //     label: '此前应收',
    //     name: 'preReceivableAmount',
    //     initialValue: 0,
    //     ...commonFormItemProps,
    //     hidden: isDetail,
    //   },
    // },
    // {
    //   key: 'totalReceivableAmount',
    //   type: 'inputNumber',
    //   fieldProps: {
    //     ...inputNumberProps.price,
    //     min: 0,
    //     max: maxInputDecimal,
    //     disabled: true,
    //     placeholder: '',
    //   },
    //   formItemProps: {
    //     label: '合计应收',
    //     name: 'totalReceivableAmount',
    //     initialValue: 0,
    //     hidden: isDetail,
    //     ...commonFormItemProps,
    //   },
    // },
  ];
};
