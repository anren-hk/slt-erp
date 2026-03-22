import {
  businessTypeOptions,
  expensePurposeOptions,
  ExpensePurposeType,
} from '@/constants/billTypeAndBusinessTypeOptions';
import {
  Form,
  Modal,
  type FormInstance,
  type FormItemConfigDTO,
  type IOption,
  type StrOption,
} from '@slt/base-ui';
import {
  defaultDateFormat,
  formatDateAndTime,
  parseJSON,
} from '@slt/base-utils';
import { useDepartments } from '@slt/biz-ui';
import {
  basicBillCalculateExpireTime,
  basicMerchantBaseInfoSelectInput,
  userLikeName,
  type ContrastRecordRespVO,
} from '@slt/services';
import { BillTypeEnum, MerchantType } from '@slt/utils';

import { useMutation } from '@slt/net-query';
import dayjs from 'dayjs';
import { useCallback, useMemo, type MutableRefObject } from 'react';
import { type BaseBillFormValues } from '../BaseBillDetail.types';
import { CustomerSelectConfirm } from '../components/customerSelectConfirm/CustomerSelectConfirm';
import { ExpenseSelectConfirm } from '../components/expenseSelectConfirm/ExpenseSelectConfirm';
import { ShopSelectConfirm } from '../components/shopSelectConfirm/ShopSelectConfirm';

type Props = {
  billType: BillTypeEnum;
  type: 'add' | 'edit' | 'view';
  form: FormInstance<BaseBillFormValues>;
  billNoRepeatRef: MutableRefObject<string | null>;
  showExpireTime: boolean;
  expensePurpose?: ExpensePurposeType;
  customer?: IOption;
  customerType?: MerchantType;
  setCustomerType: React.Dispatch<
    React.SetStateAction<MerchantType | undefined>
  >;
  setShowExpireTime: (value: boolean) => void;
  setHasClearApportionDetail: React.Dispatch<React.SetStateAction<boolean>>;
};

type CustomerOptionExtra = { merchantType?: MerchantType };

export const useBaseInfoFormList = (props: Props) => {
  const {
    billType,
    type,
    form,
    billNoRepeatRef,
    showExpireTime,
    expensePurpose,
    customer,
    customerType,
    setCustomerType,
    setShowExpireTime,
    setHasClearApportionDetail,
  } = props;

  const isView = type === 'view';
  const isOtherIncomeBill = billType === BillTypeEnum['其他收入单'];
  const isExpenseBill = billType === BillTypeEnum['费用单'];

  const { mutate: calcExpireTimeAsync } = useMutation(
    basicBillCalculateExpireTime,
  );

  // 获取到期时间
  const handleGetExpireTime = useCallback(
    async (params: {
      billDateTime?: dayjs.Dayjs;
      customerId?: string | number;
    }) => {
      const { billDateTime, customerId } = params;
      if (!billDateTime || !customerId) {
        return;
      }

      const res = await calcExpireTimeAsync({
        billDateTime: formatDateAndTime(billDateTime),
        customerId,
      });
      if (res.success) {
        const { expireTime } = res.data || {};
        // 设置到期时间
        form.setFieldValue(
          'settlementTime',
          expireTime ? dayjs(expireTime) : undefined,
        );
      }
    },
    [calcExpireTimeAsync, form],
  );

  const handleChangeApportionDetailByExpenseSheet = useCallback(
    (hasReset: boolean) => {
      if (billType !== BillTypeEnum['费用单']) {
        return;
      }

      const { shareConfigInfo } = form.getFieldsValue();
      const { autoCondition, manualShareData } = shareConfigInfo || {};
      const { shareBillAmountList, shareShopAmountList } =
        manualShareData || {};
      const { shopIds, billTypeList, businessTypeList } = autoCondition || {};
      const apportionDetailHasData =
        shareBillAmountList?.length ||
        shareShopAmountList?.length ||
        shopIds?.length ||
        billTypeList?.length ||
        businessTypeList?.length;

      if (!apportionDetailHasData) {
        if (hasReset) {
          setHasClearApportionDetail(true);
        } else {
          setHasClearApportionDetail(false);
        }
        return;
      }
      if (hasReset) {
        Modal.confirm({
          title: '提示',
          content: '切换费用用途将清空当前所填写的分摊明细，确认是否继续',
          onOk: () => {
            form.resetFields(['shareConfigInfo']);
            setHasClearApportionDetail(true);
          },
        });
      } else {
        setHasClearApportionDetail(false);
      }
    },
    [billType, form, setHasClearApportionDetail],
  );

  // 选择结算单位
  const handleCustomerChange = useCallback(
    (option?: StrOption) => {
      const merchantType = option?.extra
        ? parseJSON<CustomerOptionExtra>(option.extra, 'object')?.merchantType
        : undefined;

      if (!isOtherIncomeBill) {
        setCustomerType(merchantType);
        handleChangeApportionDetailByExpenseSheet(
          merchantType === MerchantType.SUPPLIER,
        );
        return;
      }

      if (option && merchantType === MerchantType.DISTRIBUTOR) {
        // 其他收入单，选择的结算单位为客户类型，展示并获取到期时间
        setShowExpireTime(true);
        const { billDateTime } = form.getFieldsValue();
        void handleGetExpireTime({ customerId: option.value, billDateTime });
      } else {
        // 清空并隐藏到期时间
        form.setFieldsValue({ settlementTime: undefined });
        setShowExpireTime(false);
      }
    },
    [
      isOtherIncomeBill,
      form,
      handleGetExpireTime,
      setShowExpireTime,
      handleChangeApportionDetailByExpenseSheet,
      setCustomerType,
    ],
  );

  const handleExpensePurposeChange = useCallback(
    (value: ExpensePurposeType) => {
      const hasReset =
        value === ExpensePurposeType['采购费用'] ||
        value === ExpensePurposeType['库存费用'];
      handleChangeApportionDetailByExpenseSheet(hasReset);
    },
    [handleChangeApportionDetailByExpenseSheet],
  );

  // 单据日期变化
  const handleBillDateTimeChange = useCallback(
    (value?: dayjs.Dayjs) => {
      if (!isOtherIncomeBill) {
        return;
      }

      if (value) {
        const { customer } = form.getFieldsValue();
        void handleGetExpireTime({
          customerId: customer?.value,
          billDateTime: value,
        });
      } else {
        // 清空单据日期，到期时间也清空
        form.setFieldsValue({ settlementTime: undefined });
      }
    },
    [isOtherIncomeBill, form, handleGetExpireTime],
  );

  const expenseColumn = useMemo((): FormItemConfigDTO[] => {
    switch (billType) {
      case BillTypeEnum['费用单']:
        return [
          {
            // type: 'select',
            key: 'expensePurpose',
            fieldProps: {
              disabled: isView,
              options: expensePurposeOptions,
              onChange: (value: ExpensePurposeType) =>
                handleExpensePurposeChange(value),
            },
            formItemProps: {
              name: 'expensePurpose',
              label: '费用用途',
              rules: [{ required: true, message: '请选择' }],
              initialValue: ExpensePurposeType['销售费用'],
            },
            renderFormItem: () => (
              <ExpenseSelectConfirm
                form={form}
                isView={isView}
                customer={customer}
                customerType={customerType}
                setHasClearApportionDetail={setHasClearApportionDetail}
              />
            ),
          },
        ];
      default:
        return [];
    }
  }, [
    billType,
    isView,
    customer,
    customerType,
    handleExpensePurposeChange,
    form,
    setHasClearApportionDetail,
  ]);

  const customerColumn = useMemo((): FormItemConfigDTO[] => {
    const commonProps = {
      formItemProps: {
        name: 'customer',
      },
      key: 'customer',
      type: 'apiSelect',
      fieldProps: {
        disabled: isView,
        labelInValue: true,
        onChange: (_: IOption, item?: StrOption) => handleCustomerChange(item),
      },
    };
    switch (billType) {
      case BillTypeEnum['费用单']:
        return [
          {
            formItemProps: { name: 'customer', label: '结算单位' },
            renderFormItem: () => (
              <CustomerSelectConfirm
                form={form}
                isView={isView}
                expensePurpose={expensePurpose}
                setCustomerType={setCustomerType}
                setHasClearApportionDetail={setHasClearApportionDetail}
              />
            ),
          } as FormItemConfigDTO,
        ];
      case BillTypeEnum['其他收入单']:
        return [
          {
            ...commonProps,
            formItemProps: { ...commonProps.formItemProps, label: '结算单位' },
            fieldProps: {
              ...commonProps.fieldProps,
              placeholder: '请选择结算单位',
              params: {
                enable: true,
              },
              request: basicMerchantBaseInfoSelectInput,
            },
          } as FormItemConfigDTO,
        ];
      default:
        return [];
    }
  }, [
    isView,
    billType,
    expensePurpose,
    handleCustomerChange,
    form,
    setCustomerType,
    setHasClearApportionDetail,
  ]);

  const businessTypeDefaultValue = useMemo(() => {
    switch (billType) {
      case BillTypeEnum['其他收入单']:
        return '24'; // 默认[往来收入]
      case BillTypeEnum['费用单']:
        return '22'; // 默认[往来费用]
      default:
        return undefined;
    }
  }, [billType]);

  const { departmentOptions } = useDepartments();

  const onBillNoChange = useCallback(() => {
    billNoRepeatRef.current = null;
  }, [billNoRepeatRef]);

  // 其他收入单-到期时间
  const expireTimeColumns = useMemo((): FormItemConfigDTO[] => {
    if (isOtherIncomeBill && showExpireTime) {
      return [
        {
          key: 'settlementTime',
          type: 'datePicker',
          formItemProps: {
            label: '还款到期时间',
            name: 'settlementTime',
          },
          fieldProps: {
            needMinDate: true,
            placeholder: '请选择还款到期时间',
            disabled: isView,
            allowClear: true,
          },
        },
      ];
    }
    return [];
  }, [isOtherIncomeBill, isView, showExpireTime]);

  const baseInfoFormList = useMemo((): FormItemConfigDTO[] => {
    return [
      {
        key: 'billNo',
        type: 'input',
        fieldProps: {
          disabled: isView,
          placeholder: '请输入',
          maxLength: 20,
          onChange: onBillNoChange,
        },
        formItemProps: {
          label: '单据编号',
          name: 'billNo',
          rules: [
            { required: true, message: '请输入' },
            {
              validator(_, value) {
                if (!value || !billNoRepeatRef.current) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error(billNoRepeatRef.current));
              },
            },
          ],
        },
      },
      {
        key: 'billDateTime',
        type: 'datePicker',
        fieldProps: {
          showTime: true,
          needMinDate: true,
          disabled: isView,
          format: defaultDateFormat.time,
          onChange: handleBillDateTimeChange,
        },
        formItemProps: {
          label: '单据日期',
          name: 'billDateTime',
          initialValue: dayjs(),
          rules: [{ required: true, message: '请选择' }],
        },
      },
      ...(isView
        ? [
            {
              type: 'select',
              key: 'businessType',
              fieldProps: {
                disabled: isView,
                options:
                  businessTypeOptions[
                    billType as keyof typeof businessTypeOptions
                  ],
                defaultValue: businessTypeDefaultValue,
              },
              formItemProps: {
                name: 'businessType',
                label: '业务类型',
                initialValue: businessTypeDefaultValue,
              },
            },
          ]
        : []),
      ...expenseColumn,
      ...(isExpenseBill
        ? [
            {
              // type: 'shopSelect',
              fieldProps: {
                disabled: isView,
                params: {
                  enable: true,
                },
                labelInValue: true,
              },
              formItemProps: {
                label: '店铺',
                name: 'shopId',
              },
              renderFormItem: () => (
                <ShopSelectConfirm form={form} isView={isView} />
              ),
            },
          ]
        : []),
      ...customerColumn,
      ...expireTimeColumns,
      {
        key: 'salesMan',
        type: 'staffSelect',
        fieldProps: {
          placeholder: '请选择',
          labelInValue: true,
          disabled: isView,
          allowClean: true,
          request: userLikeName,
        },
        formItemProps: {
          label: '业务员',
          name: 'salesMan',
        },
      },
      {
        key: 'departmentIdList',
        type: 'cascader',
        fieldProps: {
          placeholder: '请选择',
          disabled: isView,
          options: departmentOptions,
          changeOnSelect: true,
          fieldNames: {
            label: 'title',
            value: 'key',
            children: 'children',
          },
        },
        formItemProps: {
          label: '部门',
          name: 'departmentIdList',
        },
      },
      {
        key: 'remark',
        type: 'input',
        fieldProps: {
          placeholder: '请输入',
          disabled: isView,
          maxLength: 200,
        },
        formItemProps: {
          label: '单据备注',
          name: 'remark',
        },
      },
    ];
  }, [
    isView,
    onBillNoChange,
    handleBillDateTimeChange,
    billType,
    businessTypeDefaultValue,
    expenseColumn,
    customerColumn,
    expireTimeColumns,
    departmentOptions,
    billNoRepeatRef,
    isExpenseBill,
    form,
  ]);

  return { baseInfoFormList };
};
