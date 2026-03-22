import { Modal, Select, type FormInstance, type IOption } from '@slt/base-ui';
import { useCallback } from 'react';
import type { BaseBillFormValues } from '../../BaseBillDetail.types';
import {
  expensePurposeOptions,
  ExpensePurposeType,
} from '@/constants/billTypeAndBusinessTypeOptions';
import { MerchantType } from '@slt/utils';

type ExpenseSelectConfirmProps = {
  form: FormInstance<BaseBillFormValues>;
  isView: boolean;
  customer?: IOption;
  customerType?: MerchantType;
  value?: ExpensePurposeType;
  onChange?: (value: ExpensePurposeType) => void;
  setHasClearApportionDetail: React.Dispatch<React.SetStateAction<boolean>>;
};

export const ExpenseSelectConfirm = (props: ExpenseSelectConfirmProps) => {
  const {
    form,
    isView,
    customer,
    customerType,
    value,
    onChange,
    setHasClearApportionDetail,
  } = props;

  const handleChangeApportionDetailByExpenseSheet = useCallback(
    (hasReset: boolean, selectValue: ExpensePurposeType) => {
      if (customer && customerType === MerchantType.SUPPLIER) {
        onChange?.(selectValue);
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

        onChange?.(selectValue);
        return;
      }
      if (hasReset) {
        Modal.confirm({
          title: '提示',
          content: '切换费用用途将清空当前所填写的分摊明细，确认是否继续',
          onOk: () => {
            onChange?.(selectValue);
            form.resetFields(['shareConfigInfo']);
            setHasClearApportionDetail(true);
          },
        });
      } else {
        onChange?.(selectValue);
        setHasClearApportionDetail(false);
      }
    },
    [form, setHasClearApportionDetail, onChange, customer, customerType],
  );

  const handleExpensePurposeChange = useCallback(
    (value: ExpensePurposeType) => {
      const hasReset =
        value === ExpensePurposeType['采购费用'] ||
        value === ExpensePurposeType['库存费用'];
      handleChangeApportionDetailByExpenseSheet(hasReset, value);
    },
    [handleChangeApportionDetailByExpenseSheet],
  );

  return (
    <Select
      options={expensePurposeOptions}
      disabled={isView}
      value={value}
      onChange={(value: ExpensePurposeType) =>
        handleExpensePurposeChange(value)
      }
    />
  );
};
